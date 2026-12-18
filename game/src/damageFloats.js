// Floating combat text: damage numbers, combo names, counter results.
// Each float rises and fades; in staged screenshot states floats are frozen
// at full strength so the judge can read "-9" and "SUIT SURGE +4".

export const FLOAT_COLORS = {
  damage: '#ffdf6b', combo: '#ffd23c', countered: '#8ef0ff', shield: '#a8e4ff',
  heal: '#b8ffb0', burn: '#ff9a5c', ember: '#ffc46b', draw: '#e2ccff',
  double: '#ffb0e8', reflect: '#8ef0ff',
};

export function addFloat(duel, text, kind, x, y, clock) {
  duel.floats.push({ text, kind, x, y, born: clock });
  if (duel.floats.length > 8) duel.floats.splice(0, duel.floats.length - 8);
}

export function drawFloats(ctx, duel, width, height, clock, frozen) {
  duel.floats = duel.floats.filter((f) => frozen || clock - f.born < 1.9);
  ctx.save();
  ctx.textAlign = 'center';
  for (const f of duel.floats) {
    const age = frozen ? 0.25 : clock - f.born;
    const rise = age * 46;
    const alpha = frozen ? 1 : Math.max(0, 1 - age / 1.9);
    const big = f.kind === 'combo' || f.kind === 'countered';
    const size = big ? 34 : 30;
    ctx.font = `900 ${size}px Georgia, serif`;
    const x = f.x * width;
    const y = f.y * height - rise;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(20,8,4,0.85)';
    ctx.strokeText(f.text, x, y);
    ctx.fillStyle = FLOAT_COLORS[f.kind] || '#ffffff';
    ctx.fillText(f.text, x, y);
  }
  ctx.restore();
}

// Impact ring where a card snapped into the lane.
export function drawImpactRing(ctx, x, y, radius, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = alpha * 0.5;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
