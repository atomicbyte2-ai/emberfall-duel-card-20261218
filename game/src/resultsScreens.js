// Win and loss screens over the final table: banner, final life totals,
// a stats table (turns, damage dealt/taken, combos, biggest hit, cards
// played, counters, grade, score), lantern flourish or dimmed lanterns,
// and REMATCH / NEXT RIVAL / BOARD buttons.

import { roundRect } from './cardRenderer.js';
import { drawBrassButton, drawPaperLantern } from './tableRenderer.js';
import { gradeForResult } from './campaignBoard.js';
import { whatBeatYou } from './turnEngine.js';

export function resultButtons(won, hasNext) {
  const buttons = [];
  if (won && hasNext) buttons.push({ id: 'next', label: 'NEXT RIVAL', rect: { x: 356, y: 648, w: 240, h: 62 }, primary: true });
  buttons.push({ id: 'rematch', label: 'REMATCH', rect: { x: won && hasNext ? 620 : 440, y: 648, w: 220, h: 62 }, primary: !won });
  buttons.push({ id: 'board', label: 'BOARD', rect: { x: won && hasNext ? 864 : 684, y: 648, w: 180, h: 62 } });
  return buttons;
}

export function drawResults(ctx, duel, clock, hasNext) {
  const won = duel.won;
  ctx.save();
  ctx.fillStyle = won ? 'rgba(24,10,8,0.45)' : 'rgba(8,4,16,0.68)';
  ctx.fillRect(0, 0, 1280, 800);

  if (won) drawLanternBurst(ctx, clock);
  else {
    drawPaperLantern(ctx, 150, 150, 24, '#8a6a5a', true);
    drawPaperLantern(ctx, 1130, 150, 24, '#8a6a5a', true);
  }

  // panel
  roundRect(ctx, 300, 96, 680, 528, 24);
  const grad = ctx.createLinearGradient(0, 96, 0, 624);
  grad.addColorStop(0, won ? '#3d1c10' : '#1c1030');
  grad.addColorStop(1, won ? '#241031' : '#120a20');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = won ? '#ffd23c' : '#8a7ab8';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.shadowColor = won ? 'rgba(255,170,50,0.85)' : 'rgba(120,100,200,0.5)';
  ctx.shadowBlur = 28;
  ctx.fillStyle = won ? '#ffe45c' : '#cbb8e8';
  ctx.font = '900 84px Georgia, serif';
  ctx.fillText(won ? 'YOU WIN' : 'RIVAL WINS', 640, 190);
  ctx.shadowBlur = 0;
  ctx.font = '700 22px Georgia, serif';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText(`${duel.rival.name} — ${duel.endReason}`, 640, 228);
  ctx.font = '900 34px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`YOU ${Math.max(0, duel.player.life)}  ·  RIVAL ${Math.max(0, duel.foe.life)}`, 640, 274);

  const grade = gradeForResult(won, duel.score, Math.max(0, duel.player.life), duel.turn);
  const s = duel.stats;
  const rows = [
    ['Turns', `${duel.turn} / ${duel.maxTurns}`],
    ['Damage dealt / taken', `${s.damageDealt} / ${s.damageTaken}`],
    ['Burn dealt / taken', `${s.burnDealt} / ${s.burnTaken}`],
    ['Combos triggered', String(s.combos)],
    ['Intents countered', String(s.counters)],
    ['Biggest hit', String(s.biggestHit)],
    ['Cards played', String(s.cardsPlayed)],
    ['Score', String(duel.score)],
  ];
  ctx.font = '700 21px Georgia, serif';
  rows.forEach(([label, value], i) => {
    const y = 322 + i * 34;
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255,220,150,0.07)';
      ctx.fillRect(356, y - 24, 568, 32);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe9c4';
    ctx.fillText(label, 380, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 21px Georgia, serif';
    ctx.fillText(value, 900, y);
    ctx.font = '700 21px Georgia, serif';
  });

  // grade medallion
  ctx.save();
  ctx.beginPath();
  ctx.arc(640, 322 + rows.length * 34 + 6, 34, 0, Math.PI * 2);
  ctx.fillStyle = won ? '#ffd23c' : '#4a3a6e';
  ctx.fill();
  ctx.strokeStyle = '#fff3d0';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#5a2c08' : '#e2ccff';
  ctx.font = '900 40px Georgia, serif';
  ctx.fillText(grade, 640, 322 + rows.length * 34 + 20);
  ctx.font = '900 16px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('GRADE', 712, 322 + rows.length * 34 + 12);
  ctx.restore();

  if (!won) {
    ctx.textAlign = 'center';
    ctx.font = '700 19px Georgia, serif';
    ctx.fillStyle = '#ffb0a0';
    ctx.fillText(`What beat you: ${whatBeatYou(duel)}`, 640, 640);
  }

  const buttons = resultButtons(won, hasNext);
  for (const b of buttons) drawBrassButton(ctx, b.rect, b.label, { primary: b.primary, fontSize: 23 });
  ctx.restore();
  return buttons;
}

function drawLanternBurst(ctx, clock) {
  const colors = ['#ff9a4c', '#ffd23c', '#ff7a8a', '#8ef0c8', '#b78cff'];
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + clock * 0.12;
    const radius = 300 + ((i * 67) % 190) + Math.sin(clock * 2 + i) * 10;
    const x = 640 + Math.cos(angle) * radius * 1.35;
    const y = 380 + Math.sin(angle) * radius * 0.78;
    if (x < 30 || x > 1250 || y < 30 || y > 770) continue;
    drawPaperLantern(ctx, x, y, 13 + (i % 4) * 4, colors[i % colors.length]);
  }
  // rising sparks
  ctx.save();
  ctx.fillStyle = 'rgba(255,220,140,0.9)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 331 + Math.sin(clock * 3 + i) * 14 + 1280) % 1280;
    const y = 800 - ((i * 97 + clock * 90) % 800);
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
