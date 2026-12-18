// The duel table screen: rival hand + telegraphed intent across the top,
// your five large lantern cards along the bottom, played lane in the
// middle, deck/discard piles with counts, both life totals huge.

import { drawNightMarket, drawTeakTable, drawRivalMedallion, drawPile, drawBrassButton } from './tableRenderer.js';
import { drawCard, drawCardBack, roundRect } from './cardRenderer.js';
import { drawLifePlaque, drawEmberPipsHud, drawTurnAndScore, drawShieldBubble, drawBurnFlames } from './hudTotals.js';
import { playerHandLayout, rivalHandLayout, laneLayout, intentCardRect, endTurnButtonRect, pileRects } from './handFan.js';
import { drawFloats, drawImpactRing } from './damageFloats.js';
import { emberCostToPlay } from './suitAndCost.js';
import { intentLabel } from './rivalIntent.js';

export function drawDuelScreen(ctx, duel, view) {
  const { clock, frozen, hoverIndex, focusIndex, shake, muted } = view;
  ctx.save();
  if (shake > 0 && !frozen) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  drawNightMarket(ctx, 1280, 800, clock, duel.screen === 'loss');
  drawTeakTable(ctx, 1280, 800);

  // --- rival header: medallion, name, life plaque, turn/score ---
  drawRivalMedallion(ctx, duel.rival, 66, 44, 40);
  drawShieldBubble(ctx, 66, 44, 48, duel.foe.shield);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 21px Georgia, serif';
  ctx.fillText(duel.rival.name, 118, 34);
  ctx.font = '700 14px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(duel.rival.blurb, 118, 56);
  drawLifePlaque(ctx, 118, 64, 'RIVAL LIFE', duel.foe.life, duel.foe.maxLife, duel.foe.shield, duel.foe, duel.rival.hue);
  drawTurnAndScore(ctx, duel);
  drawBurnFlames(ctx, 252, 164, duel.foe, clock);

  // --- rival hand backs + deck ---
  const piles = pileRects();
  drawPile(ctx, piles.rivalDeck, duel.foe.deck.length, 'RIVAL DECK');
  const rivalHand = rivalHandLayout(Math.max(0, duel.foe.hand.length - (duel.intent ? 1 + (duel.intent.followUps?.length || 0) : 0)));
  rivalHand.slots.forEach((slot) => drawCardBack(ctx, slot.x, slot.y, slot.w, slot.h, slot.angle));
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,233,196,0.9)';
  ctx.font = '900 15px Georgia, serif';
  if (rivalHand.slots.length) ctx.fillText('RIVAL HAND', 402 + rivalHand.totalWidth / 2, 202);

  // --- telegraphed intent, face-up and readable ---
  const intentRect = intentCardRect();
  if (duel.intent) {
    const intent = duel.intent;
    roundRect(ctx, intentRect.x - 52, intentRect.y - 46, intentRect.w + 76, 40, 10);
    ctx.fillStyle = intent.counteredBy ? '#14506e' : '#7a1408';
    ctx.fill();
    ctx.strokeStyle = intent.counteredBy ? '#8ef0ff' : '#ff9a5c';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(intent.counteredBy ? `COUNTERED BY ${intent.counteredBy.toUpperCase()}` : intent.label, intentRect.x + intentRect.w / 2 - 14, intentRect.y - 19);
    drawCard(ctx, intent.card, intentRect.x, intentRect.y, intentRect.w, intentRect.h, {
      paidCost: intent.card.cost, glow: !intent.counteredBy,
    });
    if (intent.counteredBy) {
      ctx.save();
      ctx.translate(intentRect.x + intentRect.w / 2, intentRect.y + intentRect.h / 2);
      ctx.rotate(-0.32);
      ctx.font = '900 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(10,30,50,0.9)';
      const stamp = intent.reflect ? 'REFLECTED' : intent.counterFactor === 0 ? 'COUNTERED' : 'HALVED';
      ctx.strokeText(stamp, 0, 10);
      ctx.fillStyle = '#8ef0ff';
      ctx.fillText(stamp, 0, 10);
      ctx.restore();
    }
    ctx.font = '700 14px Georgia, serif';
    ctx.fillStyle = '#ffe9c4';
    ctx.fillText('lands at END TURN', intentRect.x + intentRect.w / 2, intentRect.y + intentRect.h + 22);
    // face-down follow-ups that also land — counter only stops the intent
    const followUps = intent.followUps || [];
    followUps.forEach((_, i) => {
      drawCardBack(ctx, intentRect.x - 92 - i * 56, intentRect.y + 34 + i * 10, 66, 92, -0.08 - i * 0.07);
    });
    if (followUps.length) {
      ctx.font = '900 15px Georgia, serif';
      ctx.fillStyle = '#ffb0a0';
      ctx.fillText(`+${followUps.length} FOLLOW-UPS`, intentRect.x - 72, intentRect.y + 158);
      ctx.font = '700 13px Georgia, serif';
      ctx.fillStyle = '#ffe9c4';
      ctx.fillText('land at END TURN', intentRect.x - 72, intentRect.y + 178);
    }
  }

  // --- table rule strip ---
  ctx.textAlign = 'center';
  roundRect(ctx, 440, 216, 400, 34, 10);
  ctx.fillStyle = 'rgba(26,12,34,0.85)';
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '900 17px Georgia, serif';
  ctx.fillText(duel.rival.rule, 640, 239);

  // --- player plaque + ember (left of the lane) ---
  drawLifePlaque(ctx, 28, 286, 'YOUR LIFE', duel.player.life, duel.player.maxLife, duel.player.shield, duel.player, '#ffb03c');
  drawEmberPipsHud(ctx, 34, 384, duel.player.ember);
  if (duel.player.doubleNext) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffb0e8';
    ctx.font = '900 18px Georgia, serif';
    ctx.fillText('NEXT STRIKE x2 READY', 34, 424);
  }
  drawBurnFlames(ctx, 150, 452, duel.player, clock);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,233,196,0.85)';
  ctx.font = '700 14px Georgia, serif';
  ctx.fillText('Counter the intent:', 34, 492);
  ctx.fillText('Quench cancels · Snuff halves', 34, 514);
  ctx.fillText('Mirror reflects a strike', 34, 536);

  // --- played lane ---
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,233,196,0.95)';
  ctx.font = '900 16px Georgia, serif';
  ctx.fillText(duel.playedThisTurn.length ? 'YOUR LANTERNS THIS TURN' : 'PLAY LANTERN CARDS — combos fire as they land', 640, 308);
  const lane = laneLayout(duel.playedThisTurn.length);
  duel.playedThisTurn.forEach((card, i) => {
    const slot = lane[i];
    // motion trail behind the just-played card
    if (i === duel.playedThisTurn.length - 1) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      drawCard(ctx, card, slot.x - 16, slot.y + 22, slot.w, slot.h, { paidCost: emberCostToPlay(card, duel) });
      ctx.globalAlpha = 0.16;
      drawCard(ctx, card, slot.x - 30, slot.y + 42, slot.w, slot.h, { paidCost: emberCostToPlay(card, duel) });
      ctx.restore();
    }
    drawCard(ctx, card, slot.x, slot.y, slot.w, slot.h, { paidCost: emberCostToPlay(card, duel), glow: i === duel.playedThisTurn.length - 1 });
    if (i === duel.playedThisTurn.length - 1) {
      drawImpactRing(ctx, slot.x + slot.w / 2, slot.y + slot.h / 2, 74, '#ffd23c', frozen ? 0.85 : 0.5 + Math.sin(clock * 6) * 0.25);
    }
  });
  if (duel.playedThisTurn.length === 0) {
    roundRect(ctx, 520, 322, 240, 144, 16);
    ctx.strokeStyle = 'rgba(255,220,150,0.4)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([9, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,233,196,0.75)';
    ctx.font = '700 17px Georgia, serif';
    ctx.fillText('empty lane', 640, 388);
    ctx.font = '700 14px Georgia, serif';
    ctx.fillText('same suit = SURGE · run = LADDER', 640, 414);
    ctx.fillText('pair = TWIN · shield+strike = PARRY', 640, 436);
  }

  // --- combo mini-legend (right of the lane) ---
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd23c';
  ctx.font = '900 16px Georgia, serif';
  ctx.fillText('COMBOS', 1022, 322);
  ctx.font = '700 14.5px Georgia, serif';
  ctx.fillStyle = 'rgba(255,233,196,0.92)';
  ctx.fillText('SUIT SURGE +2 / extra', 1022, 346);
  ctx.fillText('LADDER run: +4, draw 1', 1022, 368);
  ctx.fillText('TWIN pair: repeat effect', 1022, 390);
  ctx.fillText('PARRY shield+strike +3', 1022, 412);
  ctx.fillStyle = 'rgba(255,233,196,0.75)';
  ctx.font = '700 13.5px Georgia, serif';
  ctx.fillText('draw 2 each turn', 1022, 442);
  ctx.fillText('lead after 12 turns wins', 1022, 462);

  // --- message bar ---
  roundRect(ctx, 300, 486, 680, 40, 12);
  ctx.fillStyle = 'rgba(26,12,34,0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff6e0';
  ctx.font = '700 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(truncate(duel.message || '', 74), 640, 512);

  // --- piles, hand, end turn ---
  drawPile(ctx, piles.deck, duel.player.deck.length, 'YOUR DECK');
  drawPile(ctx, piles.discard, duel.player.discard.length, 'DISCARD');
  const hand = playerHandLayout(duel.player.hand.length);
  duel.player.hand.forEach((card, i) => {
    const slot = hand[i];
    const paid = emberCostToPlay(card, duel);
    const lifted = i === hoverIndex || i === focusIndex;
    const dealOffset = view.dealProgress < 1 ? (1 - view.dealProgress) * (120 + i * 30) : 0;
    drawCard(ctx, card, slot.x, slot.y - (lifted ? 18 : 0) + dealOffset, slot.w, slot.h, {
      paidCost: paid,
      unaffordable: paid > duel.player.ember,
      focused: i === focusIndex,
      selected: i === hoverIndex,
      keyHint: String(i + 1),
      angle: slot.angle,
    });
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,233,196,0.9)';
  ctx.font = '900 15px Georgia, serif';
  ctx.fillText('YOUR HAND — click or 1-5', 640, 548);

  const endRect = endTurnButtonRect();
  drawBrassButton(ctx, endRect, 'END TURN', { primary: true, sub: 'Space — intent lands', fontSize: 26 });
  drawBrassButton(ctx, { x: 1086, y: 654, w: 80, h: 46 }, 'HELP', { fontSize: 17 });
  drawBrassButton(ctx, { x: 1174, y: 654, w: 80, h: 46 }, muted ? 'UNMUTE' : 'MUTE', { fontSize: 15 });
  ctx.font = '700 13px Georgia, serif';
  ctx.fillStyle = 'rgba(255,233,196,0.8)';
  ctx.fillText('P pause · R restart', 1170, 726);

  drawFloats(ctx, duel, 1280, 800, clock, frozen);
  ctx.restore();
  return { hand, endRect, intentRect };
}

function truncate(text, max) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export { intentLabel };
