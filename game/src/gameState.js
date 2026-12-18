// Duel state: decks, hands, piles, life/shield/burn, ember, turn, stats.
// Pure logic — no DOM — so the playtest bot drives the exact same state.

import { CARD_CATALOG, cardsOfSuit } from './cardCatalog.js';
import { PLAYER_LIFE, MAX_TURNS, HAND_SIZE, EMBER_PER_TURN, rivalByIndex } from './campaignBoard.js';
import { makeRng, shuffleWithRng } from './rng.js';

let instanceCounter = 0;
export function makeCardInstance(cardDef) {
  instanceCounter += 1;
  return { ...cardDef, uid: `c${instanceCounter}` };
}

// Player deck: the full 24-card catalogue, one of each lantern.
// Rival deck: 24 cards biased toward its suit (10 of its suit, rest mixed).
export function buildPlayerDeck(rng) {
  return shuffleWithRng(CARD_CATALOG.map(makeCardInstance), rng);
}

export function buildRivalDeck(rival, rng) {
  // Rival decks lean aggressive: no counters/draws/doubles diluting intents.
  const aggressive = (c) => ['strike', 'burn', 'shield', 'heal', 'steal'].includes(c.kind);
  const biased = cardsOfSuit(rival.biasSuit).filter(aggressive);
  const others = CARD_CATALOG.filter((c) => c.suit !== rival.biasSuit && aggressive(c));
  const picks = [];
  for (let i = 0; i < 10; i++) picks.push(biased[i % biased.length]);
  for (let i = 0; i < 14; i++) picks.push(others[Math.floor(rng() * others.length)]);
  return shuffleWithRng(picks.map(makeCardInstance), rng);
}

export function emptyStats() {
  return {
    damageDealt: 0, damageTaken: 0, burnDealt: 0, burnTaken: 0,
    combos: 0, biggestHit: 0, cardsPlayed: 0, counters: 0, healed: 0,
  };
}

export function createDuel({ seed = 1, rivalIndex = 0 } = {}) {
  const rival = rivalByIndex(rivalIndex);
  const rng = makeRng(seed * 7919 + rivalIndex * 104729 + 13);
  const duel = {
    seed, rivalIndex, rival, rng,
    screen: 'duel', // duel | win | loss
    turn: 1, maxTurns: MAX_TURNS,
    player: {
      life: PLAYER_LIFE, maxLife: PLAYER_LIFE, shield: 0, burn: 0, burnTurns: 0,
      ember: EMBER_PER_TURN, hand: [], deck: buildPlayerDeck(rng), discard: [],
      doubleNext: false,
    },
    foe: {
      life: rival.life, maxLife: rival.life, shield: 0, burn: 0, burnTurns: 0,
      hand: [], deck: buildRivalDeck(rival, rng), discard: [], doubleNext: false,
    },
    intent: null,          // { card, label, counterFactor, counteredBy }
    playedThisTurn: [],    // cards in the lane, in play order
    combosThisTurn: [],    // combo ids already fired this turn
    log: [],               // last events, newest last (for HUD + tests)
    floats: [],            // damage/combo floaters for the renderer
    stats: emptyStats(),
    score: 0,
    message: '',
    over: false, won: false, endReason: '',
  };
  drawCards(duel, 'player', HAND_SIZE);
  drawCards(duel, 'foe', HAND_SIZE);
  return duel;
}

// Draw n cards; an empty deck reshuffles the discard (never deadlocks).
export function drawCards(duel, who, n) {
  const side = duel[who];
  const drawn = [];
  for (let i = 0; i < n; i++) {
    if (side.deck.length === 0 && side.discard.length > 0) {
      side.deck = shuffleWithRng(side.discard, duel.rng);
      side.discard = [];
      duel.log.push(`${who === 'player' ? 'Your' : 'Rival'} discard reshuffled into the deck`);
    }
    if (side.deck.length === 0) break;
    const card = side.deck.pop();
    side.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

export function refillHand(duel, who) {
  const missing = HAND_SIZE - duel[who].hand.length;
  if (missing > 0) drawCards(duel, who, missing);
}

export function computeScore(duel) {
  const s = duel.stats;
  return Math.max(0, s.damageDealt * 10 + s.combos * 25 + s.counters * 40
    + duel.player.life * 6 + (duel.won ? 250 : 0) - duel.turn * 5);
}

export function refreshScore(duel) {
  duel.score = computeScore(duel);
  return duel.score;
}
