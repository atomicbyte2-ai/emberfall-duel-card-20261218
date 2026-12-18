// The four lantern suits: told apart by colour AND shape, never by text alone.
// Ember = orange triangle, Tide = blue droplet, Thorn = green diamond,
// Moon = violet crescent. Costs are ember pips printed on every card (0-3).

export const SUITS = {
  ember: { id: 'ember', name: 'Ember', shape: 'triangle', color: '#ff8a3c', deep: '#8a3a10', glow: '#ffc46b' },
  tide:  { id: 'tide',  name: 'Tide',  shape: 'droplet',  color: '#4db8e8', deep: '#14506e', glow: '#a8e4ff' },
  thorn: { id: 'thorn', name: 'Thorn', shape: 'diamond',  color: '#7ed957', deep: '#2c5e1e', glow: '#c8ffb0' },
  moon:  { id: 'moon',  name: 'Moon',  shape: 'crescent', color: '#b78cff', deep: '#4a2c7a', glow: '#e2ccff' },
};

export const SUIT_IDS = Object.keys(SUITS);

export function suitOf(card) {
  return SUITS[card.suit];
}

// Table rules can discount one suit; the printed cost never changes, the
// ember you actually pay does. The UI shows both when they differ.
export function emberCostToPlay(card, duel) {
  let cost = card.cost;
  if (duel && duel.rival && duel.rival.discountSuit === card.suit) cost -= 1;
  return Math.max(0, cost);
}

export function costLabel(card, duel) {
  const paid = emberCostToPlay(card, duel);
  return paid === card.cost ? `${card.cost} ember` : `${paid} ember (was ${card.cost})`;
}
