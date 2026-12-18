// Input: mouse click a card to play it, END TURN button, keys 1-5 play hand
// slots, Space ends turn, H help, P/Esc pause, R restart, M mute, and
// arrows+Enter move a keyboard focus ring over hand cards (real keyboard play).

import { pointInRect, playerHandLayout, endTurnButtonRect } from './handFan.js';
import { rivalCardRects } from './titleScreen.js';
import { resultButtons } from './resultsScreens.js';

export function attachInput(canvas, app) {
  function toViewCoords(event) {
    // The renderer letterboxes the 1280x800 view into the window; input
    // must undo the same letterbox or clicks land offset on wide/tall screens.
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1280, rect.height / 800);
    const offsetX = rect.left + (rect.width - 1280 * scale) / 2;
    const offsetY = rect.top + (rect.height - 800 * scale) / 2;
    return {
      x: (event.clientX - offsetX) / scale,
      y: (event.clientY - offsetY) / scale,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toViewCoords(event);
    app.hover = { x, y };
    app.hoverIndex = handIndexAt(app, x, y);
    app.hoverRival = rivalIndexAt(app, x, y);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toViewCoords(event);
    app.unlockAudio();
    if (app.overlay === 'help') { app.overlay = null; return; }
    if (app.overlay === 'pause') { app.overlay = null; return; }

    if (app.screen === 'title') {
      const idx = rivalIndexAt(app, x, y);
      if (idx >= 0) app.startDuel(idx);
      return;
    }
    if (app.screen === 'duel' && app.duel && !app.duel.over) {
      const handIdx = handIndexAt(app, x, y);
      if (handIdx >= 0) { app.focusIndex = handIdx; app.playHandCard(handIdx); return; }
      if (pointInRect(x, y, endTurnButtonRect())) { app.endTurn(); return; }
      if (pointInRect(x, y, { x: 1086, y: 654, w: 80, h: 46 })) { app.overlay = 'help'; return; }
      if (pointInRect(x, y, { x: 1174, y: 654, w: 80, h: 46 })) { app.toggleMute(); return; }
      return;
    }
    if ((app.screen === 'win' || app.screen === 'loss') && app.duel) {
      const hasNext = app.duel.rivalIndex + 1 < 5;
      for (const button of resultButtons(app.duel.won, hasNext)) {
        if (pointInRect(x, y, button.rect)) { app.resultAction(button.id); return; }
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    app.unlockAudio();
    if (key === 'h' || key === 'H') {
      app.overlay = app.overlay === 'help' ? null : 'help';
      return;
    }
    if (app.overlay === 'help') { if (key === 'Escape') app.overlay = null; return; }
    if (key === 'm' || key === 'M') { app.toggleMute(); return; }

    if (app.screen === 'title') {
      const n = Number(key);
      if (n >= 1 && n <= 5) app.startDuel(n - 1);
      return;
    }
    if (app.screen === 'win' || app.screen === 'loss') {
      if (key === 'Enter' || key === ' ') app.resultAction(app.duel.won && app.duel.rivalIndex + 1 < 5 ? 'next' : 'rematch');
      if (key === 'b' || key === 'B' || key === 'Escape') app.resultAction('board');
      if (key === 'r' || key === 'R') app.resultAction('rematch');
      return;
    }
    // duel screen
    if (key === 'p' || key === 'P' || key === 'Escape') {
      if (key === 'Escape' && app.overlay === 'pause') app.overlay = null;
      else if (key === 'Escape' && app.focusIndex >= 0) app.focusIndex = -1;
      else app.overlay = app.overlay === 'pause' ? null : 'pause';
      return;
    }
    if (app.overlay === 'pause') {
      if (key === 'r' || key === 'R') { app.overlay = null; app.restartDuel(); }
      if (key === 'b' || key === 'B') { app.overlay = null; app.toBoard(); }
      return;
    }
    if (key === 'r' || key === 'R') { app.restartDuel(); return; }
    if (key === 'b' || key === 'B') { app.toBoard(); return; }
    if (key === ' ' || key === 'Spacebar') { event.preventDefault(); app.endTurn(); return; }
    const n = Number(key);
    if (n >= 1 && n <= 5) { app.focusIndex = n - 1; app.playHandCard(n - 1); return; }
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const count = app.duel ? app.duel.player.hand.length : 0;
      if (count === 0) return;
      const dir = key === 'ArrowLeft' ? -1 : 1;
      app.focusIndex = app.focusIndex < 0 ? 0 : (app.focusIndex + dir + count) % count;
      event.preventDefault();
      return;
    }
    if (key === 'Enter' && app.focusIndex >= 0) { app.playHandCard(app.focusIndex); }
  });
}

export function handIndexAt(app, x, y) {
  if (!app.duel || app.screen !== 'duel') return -1;
  const slots = playerHandLayout(app.duel.player.hand.length);
  for (let i = slots.length - 1; i >= 0; i--) {
    const s = slots[i];
    if (pointInRect(x, y, { x: s.x, y: s.y - 18, w: s.w, h: s.h + 18 })) return i;
  }
  return -1;
}

export function rivalIndexAt(app, x, y) {
  if (app.screen !== 'title') return -1;
  const rects = rivalCardRects();
  for (const rect of rects) {
    if (pointInRect(x, y, rect) && rect.index < app.campaign.unlocked) return rect.index;
  }
  return -1;
}
