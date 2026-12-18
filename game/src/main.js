// Emberfall Duel — boot, screen state, campaign persistence, animation
// clock, and the actions input.js calls. The game logic itself lives in
// gameState/turnEngine/comboRules/counterPlay/rivalIntent; rendering in
// tableRenderer/cardRenderer/duelScreen/titleScreen/resultsScreens.

import { createDuel } from './gameState.js';
import { startDuel, playCard, endTurn } from './turnEngine.js';
import { freshCampaign, recordResult, gradeForResult, RIVALS } from './campaignBoard.js';
import { drawDuelScreen } from './duelScreen.js';
import { drawTitleAndBoard, drawHelpOverlay, drawPauseOverlay } from './titleScreen.js';
import { drawResults } from './resultsScreens.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import * as audio from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;
const shotName = params.get('shot');

function loadCampaign() {
  try {
    const raw = localStorage.getItem('emberfall-campaign');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.best) && parsed.best.length === RIVALS.length) return parsed;
    }
  } catch { /* private mode: play without persistence */ }
  return freshCampaign();
}

const app = {
  screen: 'title', // title | duel | win | loss
  duel: null,
  campaign: loadCampaign(),
  overlay: null, // help | pause
  hover: { x: 0, y: 0 },
  hoverIndex: -1,
  hoverRival: -1,
  focusIndex: -1,
  frozen: false,
  clock: 0,
  shake: 0,
  dealStartedAt: 0,
  muted: false,
  seed,
  duelCount: 0,

  unlockAudio() { /* first gesture creates the AudioContext inside audio.js */ },

  toggleMute() {
    this.muted = !this.muted;
    audio.setMuted(this.muted);
    announce(this.muted ? 'Sound muted' : 'Sound on');
  },

  startDuel(rivalIndex) {
    if (rivalIndex >= this.campaign.unlocked && !this.frozen) {
      announce('That table is locked. Beat the rival before it.');
      return;
    }
    this.duelCount += 1;
    this.duel = createDuel({ seed: this.seed + this.duelCount * 131, rivalIndex });
    startDuel(this.duel);
    this.screen = 'duel';
    this.overlay = null;
    this.focusIndex = 0;
    this.dealStartedAt = this.clock;
    audio.playDealSwish();
    announce(`Duel vs ${this.duel.rival.name}. ${this.duel.intent ? this.duel.intent.label : ''}`);
  },

  restartDuel() {
    if (this.duel) this.startDuel(this.duel.rivalIndex);
  },

  toBoard() {
    this.screen = 'title';
    this.duel = null;
    this.overlay = null;
  },

  playHandCard(index) {
    if (!this.duel || this.duel.over || this.overlay) return;
    const before = this.duel.foe.life;
    const result = playCard(this.duel, index);
    if (!result.ok) {
      audio.playIllegalBuzz();
      announce(result.reason);
      return;
    }
    audio.playCardSnap();
    if (result.combos.length) audio.playComboChime(result.combos.length);
    if (result.events.some((e) => e.kind === 'countered')) audio.playCounterThunk();
    if (this.duel.foe.life < before) this.shake = Math.min(10, 3 + (before - this.duel.foe.life));
    this.focusIndex = Math.min(this.focusIndex, this.duel.player.hand.length - 1);
    announce(this.duel.message);
    this.afterAction();
  },

  endTurn() {
    if (!this.duel || this.duel.over || this.overlay) return;
    const before = this.duel.player.life;
    endTurn(this.duel);
    audio.playEndTurnBell();
    if (this.duel.player.life < before) { audio.playDamageThud(); this.shake = 8; }
    this.focusIndex = this.duel.player.hand.length ? 0 : -1;
    this.dealStartedAt = this.clock;
    announce(this.duel.message);
    this.afterAction();
  },

  afterAction() {
    if (this.duel && this.duel.over) {
      this.screen = this.duel.won ? 'win' : 'loss';
      const grade = gradeForResult(this.duel.won, this.duel.score, Math.max(0, this.duel.player.life), this.duel.turn);
      recordResult(this.campaign, this.duel.rivalIndex, this.duel.won, this.duel.score, grade);
      try { localStorage.setItem('emberfall-campaign', JSON.stringify(this.campaign)); } catch { /* ignore */ }
      if (this.duel.won) audio.playWinFanfare(); else audio.playLossSigh();
      announce(this.duel.won ? `You win. Grade ${grade}, score ${this.duel.score}.` : `Rival wins. ${this.duel.endReason}`);
    }
  },

  resultAction(id) {
    if (!this.duel) { this.toBoard(); return; }
    if (id === 'next') this.startDuel(Math.min(RIVALS.length - 1, this.duel.rivalIndex + 1));
    else if (id === 'rematch') this.startDuel(this.duel.rivalIndex);
    else this.toBoard();
  },
};

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

// Staged screenshot state: real duel/board, frozen floats, ready flag.
if (shotName) {
  const staged = stageShot(shotName, seed);
  if (staged) {
    app.frozen = true;
    app.screen = staged.screen;
    if (staged.duel) app.duel = staged.duel;
    if (staged.campaign) app.campaign = staged.campaign;
    app.focusIndex = staged.screen === 'duel' ? 0 : -1;
  }
}

attachInput(canvas, app);

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!app.frozen && !app.overlay) app.clock += dt;
  if (app.duel) app.duel.floatClock = app.clock;
  app.shake = Math.max(0, app.shake - dt * 26);

  // letterbox the 1280x800 view into the window
  const scale = Math.min(canvas.width / 1280, canvas.height / 800);
  const offsetX = (canvas.width - 1280 * scale) / 2;
  const offsetY = (canvas.height - 800 * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#140d1e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);

  if (app.screen === 'title') {
    drawTitleAndBoard(ctx, app.campaign, app.clock, app.hoverRival);
  } else if (app.duel) {
    const dealProgress = app.frozen ? 1 : Math.min(1, (app.clock - app.dealStartedAt) / 0.45);
    drawDuelScreen(ctx, app.duel, {
      clock: app.clock,
      frozen: app.frozen,
      hoverIndex: app.hoverIndex,
      focusIndex: app.focusIndex,
      shake: app.shake,
      muted: app.muted,
      dealProgress,
    });
    if (app.screen === 'win' || app.screen === 'loss') {
      drawResults(ctx, app.duel, app.clock, app.duel.rivalIndex + 1 < RIVALS.length);
    }
  }
  if (app.overlay === 'help') drawHelpOverlay(ctx);
  if (app.overlay === 'pause') drawPauseOverlay(ctx);

  if (app.frozen) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hooks: the headless playtest drives the real app through these.
window.__emberfall = app;
