// The telegraphed intent: at the start of your turn the rival's next card
// is face-up on the table ("INTENT: STRIKE 6"). You play your whole turn
// knowing exactly what lands when you press END TURN — counter it or eat it.

import { chooseRivalIntentCard } from './rivalAiPolicy.js';
import { applyDamage, gainShield, healLife, applyBurn } from './shieldAndBurn.js';
import { drawCards } from './gameState.js';

export function intentLabel(card) {
  if (!card) return 'INTENT: —';
  switch (card.kind) {
    case 'strike': return `INTENT: STRIKE ${card.value}`;
    case 'burn': return `INTENT: BURN ${card.value} x${card.value >= 3 ? 2 : 3}`;
    case 'shield': return `INTENT: SHIELD +${card.value}`;
    case 'heal': return `INTENT: HEAL ${card.value}`;
    case 'draw': return `INTENT: DRAW ${card.value}`;
    case 'steal': return `INTENT: STEAL ${card.value}`;
    case 'double': return 'INTENT: DOUBLE NEXT STRIKE';
    case 'counter': return `INTENT: GUARD +${card.value}`;
    default: return `INTENT: ${card.kind.toUpperCase()} ${card.value}`;
  }
}

export function telegraphIntent(duel) {
  const card = chooseRivalIntentCard(duel);
  // A face-down follow-up also lands at END TURN: you can counter the
  // telegraphed intent, but the follow-up keeps shield/heal honest.
  const followUpCount = [2, 2, 2, 2, 2][duel.rivalIndex] || 1;
  const followUps = [];
  if (card) {
    let rest = duel.foe.hand.filter((c) => c.uid !== card.uid);
    for (let i = 0; i < followUpCount && rest.length > 0; i++) {
      const parked = duel.foe.hand;
      duel.foe.hand = rest;
      const pick = chooseRivalIntentCard(duel);
      duel.foe.hand = parked;
      if (!pick) break;
      followUps.push(pick);
      rest = rest.filter((c) => c.uid !== pick.uid);
    }
  }
  const followUp = followUps[0] || null;
  duel.intent = card
    ? { card, followUp, followUps, label: intentLabel(card), counterFactor: 1, counteredBy: null, reflect: false }
    : null;
  if (card) duel.log.push(`${duel.rival.short} telegraphs ${card.name} (${duel.intent.label}) + follow-up`);
  return duel.intent;
}

// Resolve the intent at END TURN: telegraphed card first (counter applies),
// then the face-down follow-up at full strength. Returns event lines.
export function resolveIntent(duel) {
  const intent = duel.intent;
  if (!intent) return [];
  const events = resolveOneRivalCard(duel, intent.card, intent.counterFactor ?? 1, intent.reflect);
  for (const followUp of intent.followUps || []) {
    if (duel.player.life <= 0 || duel.foe.life <= 0) break;
    const followEvents = resolveOneRivalCard(duel, followUp, 1, false);
    for (const e of followEvents) events.push({ ...e, text: `follow-up ${e.text}` });
  }
  return events;
}

function resolveOneRivalCard(duel, card, factor, reflect) {
  const events = [];
  // The card leaves the rival's hand for its discard, whatever it does.
  const idx = duel.foe.hand.findIndex((c) => c.uid === card.uid);
  if (idx >= 0) duel.foe.hand.splice(idx, 1);
  duel.foe.discard.push(card);

  if (reflect && card.kind === 'strike') {
    const hit = applyDamage(duel, 'foe', card.value, 'strike');
    events.push({ kind: 'reflect', text: `REFLECTED -${card.value}`, amount: card.value, absorbed: hit.absorbed });
    return events;
  }
  if (factor === 0 && (card.kind === 'strike' || card.kind === 'burn')) {
    events.push({ kind: 'countered', text: `COUNTERED -${card.value}`, amount: 0 });
    return events;
  }

  switch (card.kind) {
    case 'strike': {
      let dmg = Math.ceil(card.value * factor);
      if (duel.foe.doubleNext) { dmg *= 2; duel.foe.doubleNext = false; }
      const hit = applyDamage(duel, 'player', dmg, 'strike');
      events.push({ kind: 'damage', text: `-${dmg}`, amount: dmg, absorbed: hit.absorbed });
      break;
    }
    case 'burn': {
      const per = Math.max(1, Math.ceil(card.value * factor));
      const turns = card.value >= 3 ? 2 : 3;
      applyBurn(duel, 'player', per, turns);
      events.push({ kind: 'burn', text: `BURN ${per} x${turns}`, amount: per });
      break;
    }
    case 'shield':
    case 'counter':
      gainShield(duel, 'foe', card.value);
      events.push({ kind: 'shield', text: `RIVAL SHIELD +${card.value}`, amount: card.value });
      break;
    case 'heal': {
      const healed = healLife(duel, 'foe', card.value);
      if (card.bonusShield) gainShield(duel, 'foe', card.bonusShield);
      events.push({ kind: 'heal', text: `RIVAL HEAL +${healed}`, amount: healed });
      break;
    }
    case 'draw':
      drawCards(duel, 'foe', card.value);
      events.push({ kind: 'draw', text: `RIVAL DRAWS ${card.value}`, amount: card.value });
      break;
    case 'steal': {
      const hit = applyDamage(duel, 'player', card.value, 'strike');
      events.push({ kind: 'damage', text: `-${card.value}`, amount: card.value, absorbed: hit.absorbed });
      break;
    }
    case 'double':
      duel.foe.doubleNext = true;
      events.push({ kind: 'double', text: 'RIVAL DOUBLE NEXT', amount: 0 });
      break;
    default:
      break;
  }
  return events;
}
