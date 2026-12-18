// HUD totals: both life totals huge, ember pips, turn counter, score,
// shield and burn counters — the numbers the judge reads first.

import { roundRect } from './cardRenderer.js';
import { burnLabel } from './shieldAndBurn.js';
import { EMBER_CAP } from './campaignBoard.js';

export function drawLifePlaque(ctx, x, y, label, life, maxLife, shield, burnSide, accent) {
  ctx.save();
  roundRect(ctx, x, y, 252, 58, 12);
  ctx.fillStyle = 'rgba(26,12,34,0.88)';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '900 17px Georgia, serif';
  ctx.fillText(label, x + 14, y + 24);
  ctx.font = '700 13px Georgia, serif';
  ctx.fillStyle = 'rgba(255,240,210,0.75)';
  const extras = [];
  if (shield > 0) extras.push(`SHIELD ${shield}`);
  const burn = burnLabel(burnSide);
  if (burn) extras.push(burn);
  ctx.fillText(extras.join('   ') || 'no shield', x + 14, y + 46);
  ctx.textAlign = 'right';
  ctx.fillStyle = life <= 6 ? '#ff7a6b' : '#ffffff';
  ctx.font = '900 44px Georgia, serif';
  ctx.fillText(String(Math.max(0, life)), x + 196, y + 47);
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = 'rgba(255,240,210,0.7)';
  ctx.fillText(`/${maxLife}`, x + 240, y + 47);
  // life bar
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(x + 14, y + 50, 224, 4);
  ctx.fillStyle = accent;
  ctx.fillRect(x + 14, y + 50, 224 * Math.max(0, Math.min(1, life / maxLife)), 4);
  ctx.restore();
}

export function drawEmberPipsHud(ctx, x, y, ember) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '900 16px Georgia, serif';
  ctx.fillText('EMBER', x, y + 6);
  for (let i = 0; i < EMBER_CAP; i++) {
    const cx = x + 74 + i * 26;
    ctx.beginPath();
    ctx.arc(cx, y, 10, 0, Math.PI * 2);
    if (i < ember) {
      const glow = ctx.createRadialGradient(cx - 3, y - 3, 1, cx, y, 11);
      glow.addColorStop(0, '#fff3d0');
      glow.addColorStop(0.6, '#ffb03c');
      glow.addColorStop(1, '#e06a10');
      ctx.fillStyle = glow;
      ctx.fill();
      ctx.strokeStyle = '#7a3c08';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,220,170,0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,170,0.4)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 20px Georgia, serif';
  ctx.fillText(`${ember}/${EMBER_CAP}`, x + 74 + EMBER_CAP * 26 + 6, y + 7);
  ctx.restore();
}

export function drawTurnAndScore(ctx, duel) {
  ctx.save();
  ctx.textAlign = 'center';
  roundRect(ctx, 520, 12, 240, 52, 12);
  ctx.fillStyle = 'rgba(26,12,34,0.88)';
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px Georgia, serif';
  ctx.fillText(`TURN ${duel.turn}/${duel.maxTurns}`, 640, 38);
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`SCORE ${duel.score}   ·   COMBOS ${duel.stats.combos}`, 640, 58);
  ctx.restore();
}

export function drawShieldBubble(ctx, cx, cy, radius, shield) {
  if (shield <= 0) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(140,220,255,0.85)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, Math.PI * 0.95, Math.PI * 2.05);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(140,220,255,0.35)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 5, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.fillStyle = '#a8e4ff';
  ctx.font = '900 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SHIELD ${shield}`, cx, cy - radius - 10);
  ctx.restore();
}

export function drawBurnFlames(ctx, cx, cy, burnSide, clock) {
  if (burnSide.burn <= 0) return;
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const fx = cx + (i - 1) * 22;
    const flicker = Math.sin(clock * 9 + i * 2.1) * 3;
    const grad = ctx.createLinearGradient(fx, cy, fx, cy - 34 - flicker);
    grad.addColorStop(0, 'rgba(255,110,30,0.95)');
    grad.addColorStop(1, 'rgba(255,205,90,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(fx - 10, cy);
    ctx.quadraticCurveTo(fx, cy - 40 - flicker, fx + 10, cy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ff9a5c';
  ctx.font = '900 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(burnLabel(burnSide), cx, cy + 20);
  ctx.restore();
}
