// The 24-card catalogue: six lanterns per suit. Every card has a big value,
// an ember cost (0-3), a kind, and a one-line effect printed on its face.
// Kinds: strike, shield, heal, draw, burn, steal, counter, double.

export const CARD_KINDS = {
  strike: 'STRIKE', shield: 'SHIELD', heal: 'HEAL', draw: 'DRAW',
  burn: 'BURN', steal: 'STEAL', counter: 'COUNTER', double: 'DOUBLE',
};

function card(id, name, suit, cost, value, kind, text, extra = {}) {
  return { id, name, suit, cost, value, kind, text, ...extra };
}

export const CARD_CATALOG = [
  // Ember — direct fire: strikes, burn, and the big finisher.
  card('cinder-snap', 'Cinder Snap', 'ember', 0, 2, 'strike', 'Deal 2 damage.'),
  card('lantern-lash', 'Lantern Lash', 'ember', 1, 4, 'strike', 'Deal 4 damage.'),
  card('kindled-oath', 'Kindled Oath', 'ember', 1, 3, 'burn', 'Burn 2 for 3 turns.'),
  card('ember-thief', 'Ember Thief', 'ember', 1, 2, 'steal', 'Deal 2, gain 1 ember.'),
  card('snuff', 'Snuff', 'ember', 1, 3, 'counter', 'Counter: halve a BURN or STRIKE intent.', { counters: ['burn', 'strike'], factor: 0.5 }),
  card('emberfall', 'Emberfall', 'ember', 3, 9, 'strike', 'Deal 9 damage. The sky rains sparks.'),

  // Tide — quench, heal, draw, and the hard counter.
  card('splash-guard', 'Splash Guard', 'tide', 0, 3, 'shield', 'Gain 3 shield.'),
  card('quench', 'Quench', 'tide', 1, 4, 'counter', 'Counter: cancel a STRIKE or BURN intent.', { counters: ['strike', 'burn'], factor: 0 }),
  card('cool-rain', 'Cool Rain', 'tide', 1, 4, 'heal', 'Heal 4 life.'),
  card('river-ledger', 'River Ledger', 'tide', 1, 2, 'draw', 'Draw 2 cards.'),
  card('tide-spear', 'Tide Spear', 'tide', 2, 6, 'strike', 'Deal 6 damage.'),
  card('deep-well', 'Deep Well', 'tide', 2, 6, 'heal', 'Heal 6, gain 2 shield.', { bonusShield: 2 }),

  // Thorn — patient shield, thorns that punish, steady pressure.
  card('bramble-veil', 'Bramble Veil', 'thorn', 1, 5, 'shield', 'Gain 5 shield.'),
  card('thorn-prick', 'Thorn Prick', 'thorn', 0, 2, 'strike', 'Deal 2 damage.'),
  card('sap-draught', 'Sap Draught', 'thorn', 1, 3, 'heal', 'Heal 3, draw 1.', { bonusDraw: 1 }),
  card('hedge-wall', 'Hedge Wall', 'thorn', 2, 8, 'shield', 'Gain 8 shield.'),
  card('briar-burn', 'Briar Burn', 'thorn', 2, 3, 'burn', 'Burn 3 for 2 turns.'),
  card('thorn-volley', 'Thorn Volley', 'thorn', 2, 5, 'strike', 'Deal 5, gain 2 shield.', { bonusShield: 2 }),

  // Moon — mirror counters, doubling, and stolen light.
  card('mirror', 'Mirror', 'moon', 1, 5, 'counter', 'Counter: reflect a STRIKE back.', { counters: ['strike'], factor: 0, reflect: true }),
  card('moon-moth', 'Moon Moth', 'moon', 0, 2, 'draw', 'Draw 1, gain 1 ember.', { bonusEmber: 1 }),
  card('double-flame', 'Double Flame', 'moon', 1, 2, 'double', 'Your next STRIKE deals double.'),
  card('pale-dart', 'Pale Dart', 'moon', 1, 4, 'strike', 'Deal 4 damage.'),
  card('stolen-light', 'Stolen Light', 'moon', 2, 3, 'steal', 'Deal 3, gain 2 ember.', { bonusEmber: 1 }),
  card('eclipse-bell', 'Eclipse Bell', 'moon', 3, 7, 'strike', 'Deal 7, draw 1.', { bonusDraw: 1 }),
];

export const CARDS_BY_ID = Object.fromEntries(CARD_CATALOG.map((c) => [c.id, c]));

export function cardsOfSuit(suit) {
  return CARD_CATALOG.filter((c) => c.suit === suit);
}

export function catalogueCounts() {
  return { cards: CARD_CATALOG.length, suits: 4, combos: 4 };
}
