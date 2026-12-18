// Hand layout: your five lantern cards fanned large along the bottom, the
// rival's backs across the top, played cards snapped into the middle lane.
// Layout is pure geometry so input hit-testing uses the same rectangles.

export const VIEW = { width: 1280, height: 800 };

export function playerHandLayout(count) {
  const gap = 14;
  // Five cards at full size; a bigger hand (draw effects) squeezes to fit
  // between the piles and the END TURN button instead of overlapping them.
  const available = 876;
  const cardW = Math.min(164, Math.floor((available - (count - 1) * gap) / Math.max(1, count)));
  const cardH = 226;
  const total = count * cardW + (count - 1) * gap;
  const startX = (VIEW.width - total) / 2;
  const baseY = VIEW.height - cardH - 18;
  const slots = [];
  for (let i = 0; i < count; i++) {
    const lift = Math.abs(i - (count - 1) / 2) * -6; // gentle fan arc
    slots.push({
      x: startX + i * (cardW + gap),
      y: baseY - lift,
      w: cardW, h: cardH,
      angle: (i - (count - 1) / 2) * 0.022,
      index: i,
    });
  }
  return slots;
}

export function rivalHandLayout(count) {
  const cardW = 82;
  const cardH = 114;
  const gap = 10;
  const total = count * cardW + (count - 1) * gap;
  const startX = 402;
  const slots = [];
  for (let i = 0; i < count; i++) {
    slots.push({
      x: startX + i * (cardW + gap),
      y: 72 + Math.abs(i - (count - 1) / 2) * 5,
      w: cardW, h: cardH,
      angle: (i - (count - 1) / 2) * -0.03,
      index: i,
    });
  }
  return { slots, totalWidth: total };
}

export function laneLayout(count) {
  const cardW = 104;
  const cardH = 144;
  const gap = 12;
  const total = Math.max(1, count) * cardW + (Math.max(1, count) - 1) * gap;
  const startX = (VIEW.width - total) / 2;
  const slots = [];
  for (let i = 0; i < count; i++) {
    slots.push({ x: startX + i * (cardW + gap), y: 322, w: cardW, h: cardH, angle: 0, index: i });
  }
  return slots;
}

export function intentCardRect() {
  return { x: 1012, y: 66, w: 132, h: 182 };
}

export function endTurnButtonRect() {
  return { x: 1086, y: 566, w: 168, h: 74 };
}

export function pileRects() {
  return {
    deck: { x: 22, y: 556, w: 84, h: 118 },
    discard: { x: 114, y: 556, w: 84, h: 118 },
    rivalDeck: { x: 30, y: 140, w: 64, h: 90 },
  };
}

export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}
