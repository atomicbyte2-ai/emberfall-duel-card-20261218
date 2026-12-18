// Turn engine: play a card (pay ember, apply effect, fire combos), end the
// turn (intent resolves, burn ticks, hands refill, next intent telegraphs),
// and finish the duel (life to 0, or the leader after turn 12).

import { drawCards, refillHand, refreshScore } from './gameState.js';
import { applyDamage, gainShield, healLife, applyBurn, tickBurn } from './shieldAndBurn.js';
import { combosTriggeredBy, registerCombos } from './comboRules.js';
import { applyCounterToIntent } from './counterPlay.js';
import { telegraphIntent, resolveIntent } from './rivalIntent.js';
import { emberCostToPlay } from './suitAndCost.js';
import { EMBER_PER_TURN, EMBER_CAP } from './campaignBoard.js';

export function startDuel(duel) {
  telegraphIntent(duel);
  duel.message = `${duel.rival.short} shows an intent. Counter it, or out-race it.`;
  refreshScore(duel);
  return duel;
}

function pushFloat(duel, text, kind, x = 0.5, y = 0.42) {
  duel.floats.push({ text, kind, x, y, born: duel.floatClock || 0 });
}

// Apply one card's printed effect for the player. scale<1 is Twin Lanterns'
// repeat. Returns event lines. Combo bonus damage is added by playCard.
export function applyPlayerCardEffect(duel, card, scale = 1) {
  const events = [];
  const v = Math.max(1, Math.round(card.value * scale));
  switch (card.kind) {
    case 'strike': {
      let dmg = v;
      if (duel.player.doubleNext && scale === 1) { dmg *= 2; duel.player.doubleNext = false; events.push({ kind: 'double', text: 'DOUBLED!' }); }
      const hit = applyDamage(duel, 'foe', dmg, 'strike');
      events.push({ kind: 'damage', text: `-${dmg}`, amount: dmg, absorbed: hit.absorbed });
      if (card.bonusShield) { gainShield(duel, 'player', card.bonusShield); events.push({ kind: 'shield', text: `SHIELD +${card.bonusShield}` }); }
      if (card.bonusDraw) { drawCards(duel, 'player', card.bonusDraw); events.push({ kind: 'draw', text: `DRAW ${card.bonusDraw}` }); }
      break;
    }
    case 'shield':
      gainShield(duel, 'player', v);
      events.push({ kind: 'shield', text: `SHIELD +${v}`, amount: v });
      break;
    case 'heal': {
      const healed = healLife(duel, 'player', v);
      events.push({ kind: 'heal', text: `HEAL +${healed}`, amount: healed });
      if (card.bonusShield) gainShield(duel, 'player', card.bonusShield);
      if (card.bonusDraw) drawCards(duel, 'player', card.bonusDraw);
      break;
    }
    case 'draw': {
      const drawn = drawCards(duel, 'player', v);
      events.push({ kind: 'draw', text: `DRAW ${drawn.length}`, amount: drawn.length });
      if (card.bonusEmber) {
        duel.player.ember = Math.min(EMBER_CAP, duel.player.ember + card.bonusEmber);
        events.push({ kind: 'ember', text: `+${card.bonusEmber} EMBER` });
      }
      break;
    }
    case 'burn': {
      const turns = card.value >= 3 ? 2 : 3;
      applyBurn(duel, 'foe', v, turns);
      events.push({ kind: 'burn', text: `BURN ${v} x${turns}`, amount: v });
      break;
    }
    case 'steal': {
      const hit = applyDamage(duel, 'foe', v, 'strike');
      const gain = 1 + (card.bonusEmber || 0);
      duel.player.ember = Math.min(EMBER_CAP, duel.player.ember + gain);
      events.push({ kind: 'damage', text: `-${v}`, amount: v, absorbed: hit.absorbed });
      events.push({ kind: 'ember', text: `+${gain} EMBER` });
      break;
    }
    case 'counter': {
      const report = applyCounterToIntent(duel, card);
      if (report.shield) gainShield(duel, 'player', report.shield);
      events.push({ kind: report.matched ? 'countered' : 'shield', text: report.label, amount: card.value });
      break;
    }
    case 'double':
      duel.player.doubleNext = true;
      events.push({ kind: 'double', text: 'NEXT STRIKE x2' });
      break;
    default:
      break;
  }
  return events;
}

// Play hand card at index. Illegal plays explain themselves and change nothing.
export function playCard(duel, handIndex) {
  if (duel.over) return { ok: false, reason: 'The duel is over.' };
  const card = duel.player.hand[handIndex];
  if (!card) return { ok: false, reason: 'No card in that slot.' };
  const cost = emberCostToPlay(card, duel);
  if (cost > duel.player.ember) {
    const reason = `Need ${cost} ember — you have ${duel.player.ember}. ${card.name} stays in hand.`;
    duel.message = reason;
    return { ok: false, reason };
  }
  duel.player.ember -= cost;
  duel.player.hand.splice(handIndex, 1);
  duel.playedThisTurn.push(card);
  duel.stats.cardsPlayed += 1;

  const events = applyPlayerCardEffect(duel, card, 1);
  const fired = combosTriggeredBy(duel, card);
  registerCombos(duel, fired);
  for (const combo of fired) {
    events.push({ kind: 'combo', text: combo.label, comboId: combo.id });
    if (combo.bonusDamage > 0) {
      applyDamage(duel, 'foe', combo.bonusDamage, 'strike');
      events.push({ kind: 'damage', text: `-${combo.bonusDamage} combo`, amount: combo.bonusDamage });
    }
    if (combo.draw > 0) drawCards(duel, 'player', combo.draw);
    if (combo.repeatCard) {
      events.push(...applyPlayerCardEffect(duel, combo.repeatCard, 0.5));
    }
    pushFloat(duel, combo.label, 'combo', 0.5, 0.36);
  }
  for (const e of events) {
    if (e.kind === 'damage') pushFloat(duel, e.text, 'damage', 0.62, 0.3);
    if (e.kind === 'countered') pushFloat(duel, e.text, 'countered', 0.5, 0.24);
  }
  duel.log.push(`You play ${card.name} (${card.kind} ${card.value})`);
  duel.message = events.map((e) => e.text).join(' · ') || card.name;
  checkDuelEnd(duel);
  refreshScore(duel);
  return { ok: true, card, events, combos: fired };
}

export function endTurn(duel) {
  if (duel.over) return { ok: false, reason: 'The duel is over.' };
  const events = [];
  // Lane cards go to your discard.
  duel.player.discard.push(...duel.playedThisTurn);
  duel.playedThisTurn = [];
  duel.combosThisTurn = [];

  events.push(...resolveIntent(duel));
  for (const e of events) pushFloat(duel, e.text, e.kind, 0.38, 0.62);

  const foeBurn = tickBurn(duel, 'foe');
  if (foeBurn) events.push({ kind: 'burn', text: `Rival burn -${foeBurn}` });
  const youBurn = tickBurn(duel, 'player');
  if (youBurn) events.push({ kind: 'burn', text: `Your burn -${youBurn}` });

  if (checkDuelEnd(duel)) { refreshScore(duel); return { ok: true, events, over: true }; }

  if (duel.turn >= duel.maxTurns) {
    finishByLifeLead(duel);
    refreshScore(duel);
    return { ok: true, events, over: true };
  }

  duel.turn += 1;
  duel.player.ember = EMBER_PER_TURN;
  // You draw 2 a turn (playing 4 lanterns empties your hand — pace matters);
  // the rival refills after spending intent + follow-up.
  if (duel.player.hand.length < 8) drawCards(duel, 'player', Math.min(2, 8 - duel.player.hand.length));
  refillHand(duel, 'foe');
  telegraphIntent(duel);
  duel.message = `Turn ${duel.turn}. ${duel.intent ? duel.intent.label : ''} — counter it or out-race it.`;
  refreshScore(duel);
  return { ok: true, events, over: false };
}

export function checkDuelEnd(duel) {
  if (duel.over) return true;
  if (duel.foe.life <= 0 && duel.player.life > 0) return finishDuel(duel, true, 'Rival lanterns snuffed out');
  if (duel.player.life <= 0) return finishDuel(duel, false, 'Your lanterns went dark');
  if (duel.foe.life <= 0) return finishDuel(duel, true, 'Rival lanterns snuffed out');
  return false;
}

export function finishByLifeLead(duel) {
  if (duel.player.life > duel.foe.life) return finishDuel(duel, true, `Ahead ${duel.player.life}-${duel.foe.life} after ${duel.maxTurns} turns`);
  if (duel.player.life < duel.foe.life) return finishDuel(duel, false, `Behind ${duel.player.life}-${duel.foe.life} after ${duel.maxTurns} turns`);
  return finishDuel(duel, false, `Dead level ${duel.player.life}-${duel.foe.life} — the house keeps the table`);
}

export function finishDuel(duel, won, reason) {
  duel.over = true;
  duel.won = won;
  duel.endReason = reason;
  duel.screen = won ? 'win' : 'loss';
  // Lane cards still count as played; file them away for honest piles.
  duel.player.discard.push(...duel.playedThisTurn);
  duel.playedThisTurn = [];
  duel.intent = null;
  refreshScore(duel);
  duel.log.push(won ? `YOU WIN — ${reason}` : `RIVAL WINS — ${reason}`);
  return true;
}

export function whatBeatYou(duel) {
  const s = duel.stats;
  if (s.burnTaken >= 6) return `Burn ticks dealt ${s.burnTaken} of the damage. Quench or Snuff the burn intent.`;
  if (s.counters === 0) return 'You never countered an intent. Quench, Snuff and Mirror are in the deck.';
  if (s.combos <= 1) return `Only ${s.combos} combo${s.combos === 1 ? '' : 's'} fired. Same-suit pairs and value runs pay.`;
  return `Biggest hit taken was too much to heal through. Shield before the strike lands.`;
}
