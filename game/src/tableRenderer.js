// The table: a brass-and-teak night-market stall under paper lanterns.
// One unified art direction — deep violet night, warm lantern glow, teak
// planks, brass trim — drawn entirely in code, no image assets.

import { roundRect, drawCardBack } from './cardRenderer.js';

export function drawNightMarket(ctx, width, height, clock, dimmed = false) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#1b0f30');
  sky.addColorStop(0.45, '#2c1440');
  sky.addColorStop(1, '#170b24');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // distant stall silhouettes + tiny window lights
  ctx.save();
  ctx.fillStyle = 'rgba(12,6,22,0.85)';
  for (let i = 0; i < 7; i++) {
    const x = i * 196 - 30;
    const h = 90 + ((i * 53) % 70);
    ctx.fillRect(x, 210 - h, 170, h);
    ctx.beginPath(); // awning roof
    ctx.moveTo(x - 12, 210 - h);
    ctx.lineTo(x + 85, 178 - h);
    ctx.lineTo(x + 182, 210 - h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,190,100,0.75)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % width;
    const y = 60 + ((i * 97) % 130);
    ctx.fillRect(x, y, 5, 7);
  }
  ctx.restore();

  // hanging paper lanterns on strings
  const lanternColors = ['#ff9a4c', '#ffd23c', '#ff7a8a', '#8ef0c8', '#b78cff'];
  for (let row = 0; row < 2; row++) {
    const baseY = row === 0 ? 26 : 58;
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 32) {
      const y = baseY + Math.sin((x / width) * Math.PI * 3 + row) * 12;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    const count = row === 0 ? 9 : 7;
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5) / count) * width + (row ? 40 : 0);
      const y = baseY + Math.sin((x / width) * Math.PI * 3 + row) * 12;
      const sway = Math.sin(clock * 1.3 + i * 1.7 + row * 2) * 3;
      drawPaperLantern(ctx, x + sway, y + 26, row === 0 ? 17 : 13, lanternColors[(i + row * 2) % lanternColors.length], dimmed);
    }
  }

  if (dimmed) {
    ctx.fillStyle = 'rgba(8,4,16,0.55)';
    ctx.fillRect(0, 0, width, height);
  }
}

export function drawPaperLantern(ctx, cx, cy, r, color, dimmed = false) {
  ctx.save();
  const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, r * 2.6);
  glow.addColorStop(0, dimmed ? 'rgba(255,190,110,0.18)' : 'rgba(255,205,120,0.55)');
  glow.addColorStop(1, 'rgba(255,160,70,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r - 14);
  ctx.lineTo(cx, cy - r * 0.92);
  ctx.stroke();
  const body = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 1, cx, cy, r * 1.15);
  body.addColorStop(0, '#fff3d0');
  body.addColorStop(0.55, color);
  body.addColorStop(1, dimmed ? '#6a4a3a' : '#a84a18');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,50,16,0.55)';
  ctx.lineWidth = 1.2;
  for (const f of [0.35, 0.7]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * f, r * 0.92, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a1c';
  ctx.fillRect(cx - r * 0.34, cy - r * 0.98, r * 0.68, 4);
  ctx.fillRect(cx - r * 0.34, cy + r * 0.92 - 2, r * 0.68, 4);
  ctx.restore();
}

export function drawTeakTable(ctx, width, height) {
  ctx.save();
  // table surface: big rounded slab with plank seams and brass rim
  const x = 18; const y = 196; const w = width - 36; const h = height - 214;
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  const wood = ctx.createLinearGradient(0, y, 0, y + h);
  wood.addColorStop(0, '#7a4a24');
  wood.addColorStop(0.5, '#8a5a2c');
  wood.addColorStop(1, '#5e3618');
  roundRect(ctx, x, y, w, h, 36);
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.save();
  roundRect(ctx, x, y, w, h, 36);
  ctx.clip();
  ctx.strokeStyle = 'rgba(46,24,8,0.5)';
  ctx.lineWidth = 2.5;
  for (let i = 1; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y + (h / 7) * i);
    ctx.lineTo(x + w, y + (h / 7) * i);
    ctx.stroke();
  }
  // warm lantern light pools on the wood
  for (const [lx, ly, lr] of [[320, 330, 300], [960, 330, 300], [640, 560, 380]]) {
    const pool = ctx.createRadialGradient(lx, ly, 10, lx, ly, lr);
    pool.addColorStop(0, 'rgba(255,200,110,0.20)');
    pool.addColorStop(1, 'rgba(255,180,90,0)');
    ctx.fillStyle = pool;
    ctx.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
  }
  // centre inlay medallion ring
  ctx.strokeStyle = 'rgba(255,205,120,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(width / 2, 398, 330, 92, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,205,120,0.16)';
  ctx.beginPath();
  ctx.ellipse(width / 2, 398, 368, 108, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  roundRect(ctx, x, y, w, h, 36);
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 5;
  ctx.stroke();
  roundRect(ctx, x + 9, y + 9, w - 18, h - 18, 30);
  ctx.strokeStyle = 'rgba(255,220,150,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

// Portrait medallions: each rival drawn in code inside a brass ring.
export function drawRivalMedallion(ctx, rival, cx, cy, r) {
  ctx.save();
  const bg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 2, cx, cy, r);
  bg.addColorStop(0, '#3a1e52');
  bg.addColorStop(1, '#1c0e2c');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.clip();
  const skin = '#f2c79b';
  // shoulders / robe
  ctx.fillStyle = rival.hue;
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 1.05, r * 0.78, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 1.18, r * 0.78, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  // head
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.08, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  // eyes + mouth
  ctx.fillStyle = '#2a1608';
  ctx.beginPath();
  ctx.arc(cx - r * 0.16, cy - r * 0.14, r * 0.045, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.16, cy - r * 0.14, r * 0.045, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a4a2a';
  ctx.lineWidth = Math.max(1.6, r * 0.035);
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.08, r * 0.16, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  // per-rival headgear / features
  if (rival.medallion === 'kid') {
    ctx.fillStyle = '#ff8a3c';
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.34, r * 0.44, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - r * 0.5, cy - r * 0.38, r, r * 0.1);
    drawPaperLantern(ctx, cx + r * 0.62, cy + r * 0.1, r * 0.2, '#ffd23c');
  } else if (rival.medallion === 'veil') {
    ctx.fillStyle = 'rgba(120,210,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.02, r * 0.56, r * 0.72, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4db8e8';
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.52, r * 0.13, 0, Math.PI * 2);
    ctx.fill();
  } else if (rival.medallion === 'broker') {
    ctx.fillStyle = '#2c5e1e';
    ctx.fillRect(cx - r * 0.46, cy - r * 0.72, r * 0.92, r * 0.34);
    ctx.fillRect(cx - r * 0.62, cy - r * 0.42, r * 1.24, r * 0.1);
    ctx.strokeStyle = '#7ed957';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.5, cy + r * 0.5);
    ctx.quadraticCurveTo(cx, cy + r * 0.28, cx + r * 0.5, cy + r * 0.5);
    ctx.stroke();
  } else if (rival.medallion === 'moth') {
    ctx.fillStyle = 'rgba(210,180,255,0.75)';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + dir * r * 0.62, cy - r * 0.28, r * 0.4, r * 0.2, dir * -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + dir * r * 0.58, cy + r * 0.12, r * 0.34, r * 0.16, dir * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#e2ccff';
    ctx.lineWidth = 2.2;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * r * 0.1, cy - r * 0.46);
      ctx.quadraticCurveTo(cx + dir * r * 0.4, cy - r * 0.85, cx + dir * r * 0.55, cy - r * 0.78);
      ctx.stroke();
    }
  } else { // duchess
    ctx.fillStyle = '#3a1608';
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.28, r * 0.5, r * 0.42, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23c';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * r * 0.2 - r * 0.09, cy - r * 0.52);
      ctx.lineTo(cx + i * r * 0.2, cy - r * 0.86 + Math.abs(i) * r * 0.08);
      ctx.lineTo(cx + i * r * 0.2 + r * 0.09, cy - r * 0.52);
      ctx.closePath();
      ctx.fill();
    }
    drawPaperLantern(ctx, cx - r * 0.66, cy + r * 0.16, r * 0.18, '#ff9a4c');
    drawPaperLantern(ctx, cx + r * 0.66, cy + r * 0.16, r * 0.18, '#ff9a4c');
  }
  ctx.restore();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = Math.max(3, r * 0.07);
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawPile(ctx, rect, count, label, faceCard = null) {
  ctx.save();
  if (count > 0) {
    drawCardBack(ctx, rect.x + 4, rect.y + 4, rect.w, rect.h, 0.02);
    drawCardBack(ctx, rect.x, rect.y, rect.w, rect.h, -0.015);
  } else {
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.strokeStyle = 'rgba(255,220,150,0.4)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // count badge
  ctx.fillStyle = '#241031';
  ctx.beginPath();
  ctx.arc(rect.x + 6, rect.y + 8, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd23c';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(count), rect.x + 6, rect.y + 15);
  ctx.font = '900 14px Georgia, serif';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h + 20);
  ctx.restore();
}

export function drawBrassButton(ctx, rect, label, opts = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  const grad = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  if (opts.disabled) { grad.addColorStop(0, '#5a4a3a'); grad.addColorStop(1, '#3a2e22'); }
  else if (opts.primary) { grad.addColorStop(0, '#ffb03c'); grad.addColorStop(1, '#d96a10'); }
  else { grad.addColorStop(0, '#4a2c6e'); grad.addColorStop(1, '#2c1846'); }
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.strokeStyle = opts.focused ? '#ffe45c' : '#ffd98a';
  ctx.lineWidth = opts.focused ? 4 : 2.5;
  ctx.stroke();
  ctx.fillStyle = opts.disabled ? 'rgba(255,240,210,0.5)' : '#fff6e0';
  ctx.font = `900 ${opts.fontSize || 22}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + (opts.sub ? -2 : 8));
  if (opts.sub) {
    ctx.font = '700 13px Georgia, serif';
    ctx.fillStyle = 'rgba(255,246,224,0.85)';
    ctx.fillText(opts.sub, rect.x + rect.w / 2, rect.y + rect.h / 2 + 20);
  }
  ctx.restore();
}
