// Title screen + campaign board in one frame: big title, the five named
// rivals with life totals, table rules, grades/locked, the combo legend
// strip, and honest footer counts (5 RIVALS · 24 CARDS · 4 SUITS · 4 COMBOS).

import { drawNightMarket, drawPaperLantern, drawRivalMedallion, drawBrassButton } from './tableRenderer.js';
import { roundRect, drawSuitShape } from './cardRenderer.js';
import { RIVALS } from './campaignBoard.js';
import { COMBO_LEGEND } from './comboRules.js';
import { SUITS, SUIT_IDS } from './suitAndCost.js';
import { catalogueCounts } from './cardCatalog.js';

export function rivalCardRects() {
  const w = 232; const h = 318; const gap = 16;
  const total = RIVALS.length * w + (RIVALS.length - 1) * gap;
  const startX = (1280 - total) / 2;
  return RIVALS.map((_, i) => ({ x: startX + i * (w + gap), y: 268, w, h, index: i }));
}

export function drawTitleAndBoard(ctx, campaign, clock, hoverIndex = -1) {
  drawNightMarket(ctx, 1280, 800, clock);
  ctx.save();
  ctx.textAlign = 'center';

  // Title with lantern glow
  ctx.shadowColor = 'rgba(255,150,50,0.8)';
  ctx.shadowBlur = 34;
  ctx.fillStyle = '#fff3d0';
  ctx.font = '900 92px Georgia, serif';
  ctx.fillText('EMBERFALL DUEL', 640, 118);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText('a lantern card duel at the night market — read the intent, counter it, combo your lanterns', 640, 156);

  // suit shapes row: colour + shape, never text alone
  SUIT_IDS.forEach((id, i) => {
    const suit = SUITS[id];
    const x = 460 + i * 120;
    drawSuitShape(ctx, suit, x, 196, 17, suit.color);
    ctx.fillStyle = '#ffe9c4';
    ctx.font = '900 16px Georgia, serif';
    ctx.fillText(suit.name.toUpperCase(), x, 230);
  });

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 21px Georgia, serif';
  ctx.fillText('CHOOSE YOUR TABLE — beat a rival to unlock the next', 640, 262);

  // Rival cards
  const rects = rivalCardRects();
  RIVALS.forEach((rival, i) => {
    const r = rects[i];
    const unlocked = i < campaign.unlocked;
    const grade = campaign.grades[i];
    const best = campaign.best[i];
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 7;
    const grad = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    grad.addColorStop(0, unlocked ? '#3a1e52' : '#241631');
    grad.addColorStop(1, unlocked ? '#241031' : '#170d24');
    roundRect(ctx, r.x, r.y, r.w, r.h, 18);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    roundRect(ctx, r.x, r.y, r.w, r.h, 18);
    ctx.strokeStyle = hoverIndex === i && unlocked ? '#ffe45c' : rival.hue;
    ctx.lineWidth = hoverIndex === i && unlocked ? 5 : 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd98a';
    ctx.font = '900 17px Georgia, serif';
    ctx.fillText(`TABLE ${i + 1}`, r.x + r.w / 2, r.y + 30);
    drawRivalMedallion(ctx, rival, r.x + r.w / 2, r.y + 96, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 19px Georgia, serif';
    wrapCentered(ctx, rival.name, r.x + r.w / 2, r.y + 172, r.w - 22, 21);
    ctx.font = '900 26px Georgia, serif';
    ctx.fillStyle = rival.hue;
    ctx.fillText(`LIFE ${rival.life}`, r.x + r.w / 2, r.y + 222);
    ctx.font = '700 13.5px Georgia, serif';
    ctx.fillStyle = '#ffe9c4';
    wrapCentered(ctx, rival.rule.replace('Table rule: ', ''), r.x + r.w / 2, r.y + 244, r.w - 24, 17);
    if (!unlocked) {
      ctx.fillStyle = 'rgba(10,5,18,0.55)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 18);
      ctx.fill();
      ctx.fillStyle = '#cbb8e8';
      ctx.font = '900 26px Georgia, serif';
      ctx.fillText('LOCKED', r.x + r.w / 2, r.y + r.h - 24);
    } else if (grade) {
      ctx.fillStyle = '#ffd23c';
      ctx.font = '900 20px Georgia, serif';
      ctx.fillText(`GRADE ${grade} · BEST ${best}`, r.x + r.w / 2, r.y + r.h - 22);
    } else {
      ctx.fillStyle = '#8ef0c8';
      ctx.font = '900 20px Georgia, serif';
      ctx.fillText('DUEL NOW', r.x + r.w / 2, r.y + r.h - 22);
    }
    ctx.restore();
  });

  // Combo legend strip
  const stripY = 606;
  roundRect(ctx, 56, stripY, 1168, 86, 16);
  ctx.fillStyle = 'rgba(26,12,34,0.9)';
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '900 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('COMBOS — cards combine four ways:', 80, stripY + 30);
  COMBO_LEGEND.forEach((combo, i) => {
    const x = 80 + i * 292;
    ctx.fillStyle = '#ffd23c';
    ctx.font = '900 18px Georgia, serif';
    ctx.fillText(combo.name, x, stripY + 58);
    ctx.fillStyle = '#ffe9c4';
    ctx.font = '700 13.5px Georgia, serif';
    ctx.fillText(combo.bonus, x, stripY + 78);
  });

  const counts = catalogueCounts();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 21px Georgia, serif';
  ctx.fillText(`${RIVALS.length} RIVALS  ·  ${counts.cards} CARDS  ·  ${counts.suits} SUITS  ·  ${counts.combos} COMBOS  ·  12 TURNS A DUEL`, 640, 736);
  ctx.font = '700 16px Georgia, serif';
  ctx.fillStyle = 'rgba(255,233,196,0.85)';
  ctx.fillText('Click a table or press 1-5 · in a duel: click / 1-5 play a card · Space end turn · H help · M mute', 640, 766);
  drawPaperLantern(ctx, 92, 120, 26, '#ff9a4c');
  drawPaperLantern(ctx, 1188, 120, 26, '#b78cff');
  ctx.restore();
  return rects;
}

function wrapCentered(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, cx, y + i * lineHeight));
  return lines.length;
}

export function drawHelpOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,5,18,0.78)';
  ctx.fillRect(0, 0, 1280, 800);
  roundRect(ctx, 240, 92, 800, 616, 22);
  ctx.fillStyle = '#241031';
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd23c';
  ctx.font = '900 38px Georgia, serif';
  ctx.fillText('HOW TO DUEL', 290, 152);
  const lines = [
    'Each turn the rival telegraphs an INTENT card face-up,',
    'plus 2 face-down follow-ups that also land at END TURN.',
    'Play lantern cards with ember (3 a turn, costs 0-3), then END TURN',
    'and the intent lands — unless you countered it.',
    '',
    'COUNTERS: Quench cancels STRIKE/BURN · Snuff halves · Mirror reflects.',
    'COMBOS: SUIT SURGE same suit +2 each extra · LADDER run of 3 values',
    '        +4 and draw 1 · TWIN LANTERNS equal values repeat ·',
    '        PARRY SPARK shield then strike +3.',
    '',
    'Shield absorbs damage and burn. Burn ticks every end of turn.',
    'Reduce the rival to 0 life, or lead after 12 turns.',
    '',
    'CONTROLS: click a card or keys 1-5 · arrows + Enter focus/play',
    'Space end turn · H help · P pause · R restart · M mute · Esc back',
  ];
  ctx.font = '700 21px Georgia, serif';
  ctx.fillStyle = '#ffe9c4';
  lines.forEach((line, i) => ctx.fillText(line, 290, 202 + i * 32));
  drawBrassButton(ctx, { x: 540, y: 636, w: 200, h: 52 }, 'CLOSE (H)', { primary: true, fontSize: 20 });
  ctx.restore();
}

export function drawPauseOverlay(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,5,18,0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d0';
  ctx.font = '900 64px Georgia, serif';
  ctx.fillText('PAUSED', 640, 360);
  ctx.font = '700 22px Georgia, serif';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('The lanterns wait. P or Esc to resume · R restart duel · B back to board', 640, 404);
  ctx.restore();
}
