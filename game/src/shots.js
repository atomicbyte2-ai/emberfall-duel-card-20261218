// Staged screenshot states (?shot=cover|title|win|loss&seed=N). They drive
// the game's REAL code: a seeded duel, scripted plays through playCard,
// real finishDuel for win/loss — never a mock render.

import { createDuel, makeCardInstance } from './gameState.js';
import { startDuel, playCard, finishDuel } from './turnEngine.js';
import { CARDS_BY_ID } from './cardCatalog.js';
import { freshCampaign } from './campaignBoard.js';
import { telegraphIntent } from './rivalIntent.js';

function giveHand(duel, who, ids) {
  duel[who].hand = ids.map((id) => makeCardInstance(CARDS_BY_ID[id]));
}

function setIntent(duel, cardId) {
  const card = makeCardInstance(CARDS_BY_ID[cardId]);
  duel.foe.hand.push(card);
  // Force the telegraph to this card by making it the only choice scored:
  // temporarily park the rest of the hand, telegraph, then restore.
  const rest = duel.foe.hand.filter((c) => c.uid !== card.uid);
  duel.foe.hand = [card];
  telegraphIntent(duel);
  duel.foe.hand = [...rest, card];
  if (duel.intent) {
    duel.intent.followUps = rest.slice(0, 2);
    duel.intent.followUp = duel.intent.followUps[0] || null;
  }
}

// COVER: live mid-duel at full state — turn 7, YOU 24 · RIVAL 17 after a
// Suit Surge combo lands for -9 total, intent STRIKE 6 telegraphed.
export function stageCoverShot(seed = 7) {
  const duel = createDuel({ seed, rivalIndex: 2 }); // THE THORN BROKER
  startDuel(duel);
  duel.turn = 7;
  duel.player.life = 24;
  duel.foe.life = 38;
  duel.player.shield = 5;
  duel.foe.shield = 0;
  duel.foe.burn = 2; duel.foe.burnTurns = 2;
  duel.stats = {
    damageDealt: 21, damageTaken: 8, burnDealt: 4, burnTaken: 0,
    combos: 3, biggestHit: 7, cardsPlayed: 11, counters: 2, healed: 4,
  };
  // Trim piles to believable mid-duel counts (deck 14 / discard 9 shown).
  duel.player.deck = duel.player.deck.slice(0, 14);
  duel.player.discard = duel.player.discard.concat(duel.player.deck.slice(0, 0));
  while (duel.player.discard.length < 9) duel.player.discard.push(makeCardInstance(CARDS_BY_ID['cinder-snap']));
  duel.foe.deck = duel.foe.deck.slice(0, 11);

  giveHand(duel, 'foe', ['hedge-wall', 'thorn-prick', 'sap-draught', 'briar-burn']);
  setIntent(duel, 'tide-spear'); // INTENT: STRIKE 6

  // Your hand: two Thorn strikes to surge (Thorn discount at this table:
  // Thorn Volley pays 1, Thorn Prick pays 0), then readable keepers.
  giveHand(duel, 'player', ['thorn-volley', 'thorn-prick', 'quench', 'hedge-wall', 'double-flame']);
  duel.player.ember = 3;
  playCard(duel, 0); // Thorn Volley: 5 damage, +2 shield, ember 3 -> 2
  playCard(duel, 0); // Thorn Prick: 2 damage + SUIT SURGE +2 = rival 38 -> 29
  // Refill to a full five-card hand for the frame (drawn lanterns).
  duel.player.hand.push(makeCardInstance(CARDS_BY_ID['pale-dart']));
  duel.player.hand.push(makeCardInstance(CARDS_BY_ID['cool-rain']));
  duel.message = 'SUIT SURGE +2 for -9. Quench can cancel STRIKE 6.';
  duel.floats = [
    { text: 'SUIT SURGE +2', kind: 'combo', x: 0.5, y: 0.368, born: 0 },
    { text: '-9', kind: 'damage', x: 0.64, y: 0.44, born: 0 },
  ];
  duel.score = 589;
  return duel;
}

export function stageTitleShot() {
  const campaign = freshCampaign();
  campaign.unlocked = 3;
  campaign.best = [1086, 942, null, null, null];
  campaign.grades = ['S', 'A', null, null, null];
  return campaign;
}

export function stageWinShot(seed = 11) {
  const duel = createDuel({ seed, rivalIndex: 1 }); // MADAME TIDE
  startDuel(duel);
  duel.turn = 9;
  duel.player.life = 18;
  duel.foe.life = 0;
  duel.player.shield = 4;
  duel.stats = {
    damageDealt: 54, damageTaken: 16, burnDealt: 6, burnTaken: 3,
    combos: 11, biggestHit: 13, cardsPlayed: 21, counters: 3, healed: 8,
  };
  giveHand(duel, 'player', ['emberfall', 'quench', 'cool-rain', 'mirror', 'thorn-volley']);
  giveHand(duel, 'foe', ['splash-guard', 'river-ledger', 'tide-spear']);
  duel.player.discard = Array.from({ length: 12 }, () => makeCardInstance(CARDS_BY_ID['cinder-snap']));
  duel.player.deck = duel.player.deck.slice(0, 7);
  finishDuel(duel, true, 'Rival lanterns snuffed out');
  duel.score = 1086;
  return duel;
}

export function stageLossShot(seed = 13) {
  const duel = createDuel({ seed, rivalIndex: 3 }); // MOONLIT MOTH
  startDuel(duel);
  duel.turn = 11;
  duel.player.life = 0;
  duel.foe.life = 14;
  duel.player.burn = 3; duel.player.burnTurns = 1;
  duel.stats = {
    damageDealt: 38, damageTaken: 34, burnDealt: 2, burnTaken: 9,
    combos: 6, biggestHit: 9, cardsPlayed: 23, counters: 1, healed: 5,
  };
  giveHand(duel, 'player', ['cinder-snap', 'splash-guard', 'moon-moth', 'pale-dart']);
  giveHand(duel, 'foe', ['mirror', 'eclipse-bell', 'stolen-light', 'double-flame']);
  duel.player.discard = Array.from({ length: 15 }, () => makeCardInstance(CARDS_BY_ID['thorn-prick']));
  duel.player.deck = duel.player.deck.slice(0, 4);
  finishDuel(duel, false, 'Your lanterns went dark');
  duel.score = 512;
  return duel;
}

export function stageShot(name, seed) {
  switch (name) {
    case 'cover': return { screen: 'duel', duel: stageCoverShot(seed), frozen: true };
    case 'title': return { screen: 'title', campaign: stageTitleShot(), frozen: true };
    case 'win': return { screen: 'win', duel: stageWinShot(seed), frozen: true };
    case 'loss': return { screen: 'loss', duel: stageLossShot(seed), frozen: true };
    default: return null;
  }
}
