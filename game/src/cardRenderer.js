// Card rendering: every card is a little paper lantern — ribbed glow body,
// big value numeral, ember cost pips, suit told by colour AND shape, kind
// banner, name and one-line effect. Values stay readable at 300px wide.

import { suitOf } from './suitAndCost.js';
import { CARD_KINDS } from './cardCatalog.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSuitShape(ctx, suit, cx, cy, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.beginPath();
  if (suit.shape === 'triangle') {
    ctx.moveTo(cx, cy - size);
    ctx.lineTo(cx + size * 0.92, cy + size * 0.78);
    ctx.lineTo(cx - size * 0.92, cy + size * 0.78);
    ctx.closePath();
    ctx.fill();
    // inner flame notch
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.25);
    ctx.lineTo(cx + size * 0.34, cy + size * 0.62);
    ctx.lineTo(cx - size * 0.34, cy + size * 0.62);
    ctx.closePath();
    ctx.fill();
  } else if (suit.shape === 'droplet') {
    ctx.moveTo(cx, cy - size * 1.15);
    ctx.bezierCurveTo(cx + size * 0.95, cy - size * 0.1, cx + size * 0.8, cy + size * 0.85, cx, cy + size * 0.9);
    ctx.bezierCurveTo(cx - size * 0.8, cy + size * 0.85, cx - size * 0.95, cy - size * 0.1, cx, cy - size * 1.15);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.arc(cx - size * 0.3, cy + size * 0.25, size * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (suit.shape === 'diamond') {
    ctx.moveTo(cx, cy - size * 1.1);
    ctx.lineTo(cx + size * 0.78, cy);
    ctx.lineTo(cx, cy + size * 1.1);
    ctx.lineTo(cx - size * 0.78, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.55);
    ctx.lineTo(cx + size * 0.36, cy);
    ctx.lineTo(cx, cy + size * 0.55);
    ctx.lineTo(cx - size * 0.36, cy);
    ctx.closePath();
    ctx.fill();
  } else { // crescent
    ctx.arc(cx, cy, size, Math.PI * 0.32, Math.PI * 1.68, false);
    ctx.arc(cx + size * 0.55, cy, size * 0.82, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawEmberPips(ctx, x, y, cost, paidCost, scale = 1) {
  // Cost pips: filled = ember you pay, hollow ring = discount saved you one.
  for (let i = 0; i < 3; i++) {
    const cx = x + i * 17 * scale;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, y, 7 * scale, 0, Math.PI * 2);
    if (i < paidCost) {
      ctx.fillStyle = '#ffb03c';
      ctx.fill();
      ctx.strokeStyle = '#7a3c08';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#fff3d0';
      ctx.beginPath();
      ctx.arc(cx - 2 * scale, y - 2 * scale, 2.2 * scale, 0, Math.PI * 2);
      ctx.fill();
    } else if (i < cost) {
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(60,40,30,0.35)';
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = suitOf(card);
  const paid = opts.paidCost ?? card.cost;
  ctx.save();
  if (opts.angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(opts.angle);
    ctx.translate(-w / 2, -h / 2);
    x = 0; y = 0;
  }
  // shadow + lantern glow
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, '#fff6e0');
  body.addColorStop(0.55, '#ffe9c4');
  body.addColorStop(1, '#f7d9a8');
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // lantern ribs
  ctx.save();
  roundRect(ctx, x, y, w, h, 14);
  ctx.clip();
  ctx.strokeStyle = 'rgba(190,120,50,0.20)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, (w / 2) * (i / 5), h * 0.62, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // suit band across the top
  ctx.fillStyle = suit.deep;
  ctx.fillRect(x, y, w, h * 0.2);
  ctx.fillStyle = suit.color;
  ctx.fillRect(x, y + h * 0.2 - 4, w, 4);
  ctx.restore();
  // frame
  roundRect(ctx, x, y, w, h, 14);
  ctx.strokeStyle = opts.focused ? '#ffe45c' : opts.selected ? '#8ef0ff' : '#6b3a16';
  ctx.lineWidth = opts.focused || opts.selected ? 5 : 3;
  ctx.stroke();
  if (opts.glow) {
    roundRect(ctx, x - 5, y - 5, w + 10, h + 10, 18);
    ctx.strokeStyle = suit.glow;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  const s = w / 160; // design scale: hand cards are ~160 wide
  // kind banner in the suit band
  ctx.fillStyle = '#fff6e0';
  ctx.font = `900 ${Math.max(11, 15 * s)}px Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.fillText(CARD_KINDS[card.kind], x + 10 * s, y + h * 0.135);
  ctx.textAlign = 'right';
  ctx.font = `700 ${Math.max(10, 13 * s)}px Georgia, serif`;
  ctx.fillStyle = suit.glow;
  ctx.fillText(suit.name.toUpperCase(), x + w - 10 * s, y + h * 0.135);

  // big value + suit shape, the two things read at thumbnail size
  ctx.textAlign = 'center';
  ctx.fillStyle = suit.deep;
  ctx.font = `900 ${64 * s}px Georgia, serif`;
  ctx.fillText(String(card.value), x + w * 0.34, y + h * 0.52);
  drawSuitShape(ctx, suit, x + w * 0.74, y + h * 0.42, 26 * s, suit.color);
  ctx.fillStyle = 'rgba(90,50,20,0.8)';
  ctx.font = `700 ${11 * s}px Georgia, serif`;
  ctx.fillText('VALUE', x + w * 0.34, y + h * 0.585);

  // name
  ctx.fillStyle = '#3a1f08';
  ctx.font = `900 ${Math.max(12, 17 * s)}px Georgia, serif`;
  ctx.fillText(card.name, x + w / 2, y + h * 0.68);

  // effect text
  ctx.font = `${Math.max(10, 12.5 * s)}px Georgia, serif`;
  ctx.fillStyle = '#5a3a1a';
  const lines = wrapText(ctx, card.text, w - 18 * s).slice(0, 3);
  lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + h * 0.755 + i * 15 * s));

  // ember cost pips bottom-left, printed cost number bottom-right
  drawEmberPips(ctx, x + 16 * s, y + h - 16 * s, card.cost, paid, s);
  ctx.textAlign = 'right';
  ctx.font = `900 ${15 * s}px Georgia, serif`;
  ctx.fillStyle = paid < card.cost ? '#2c7a1e' : '#7a3c08';
  ctx.fillText(paid === card.cost ? `COST ${card.cost}` : `COST ${paid}`, x + w - 10 * s, y + h - 10 * s);

  if (opts.unaffordable) {
    roundRect(ctx, x, y, w, h, 14);
    ctx.fillStyle = 'rgba(30,16,40,0.45)';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd98a';
    ctx.font = `900 ${14 * s}px Georgia, serif`;
    ctx.fillText('NEED EMBER', x + w / 2, y + h * 0.5);
  }
  if (opts.keyHint) {
    ctx.fillStyle = '#241031';
    ctx.beginPath();
    ctx.arc(x + w - 14 * s, y + h * 0.2 + 14 * s, 11 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe45c';
    ctx.font = `900 ${13 * s}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(opts.keyHint, x + w - 14 * s, y + h * 0.2 + 19 * s);
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, angle = 0) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(angle);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, '#4a1e5e');
  grad.addColorStop(1, '#2a1038');
  roundRect(ctx, -w / 2, -h / 2, w, h, 12);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  roundRect(ctx, -w / 2, -h / 2, w, h, 12);
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 3;
  ctx.stroke();
  roundRect(ctx, -w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 9);
  ctx.strokeStyle = 'rgba(255,180,90,0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // one glowing lantern on the back
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, w * 0.42);
  glow.addColorStop(0, 'rgba(255,205,110,0.95)');
  glow.addColorStop(0.55, 'rgba(255,150,60,0.55)');
  glow.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffdf9e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.2, h * 0.24, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.09, h * 0.24, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(-w * 0.12, -h * 0.24 - 6, w * 0.24, 6);
  ctx.fillRect(-w * 0.12, h * 0.24, w * 0.24, 6);
  ctx.restore();
}
