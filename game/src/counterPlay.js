// Counter play: Quench cancels, Snuff halves, Mirror reflects — but only
// against the intent kinds printed on the card. A counter played into the
// wrong intent still gives a small shield, so it is never a dead card.

export function counterMatchesIntent(card, intent) {
  return Boolean(card && intent && card.kind === 'counter'
    && Array.isArray(card.counters) && card.counters.includes(intent.card.kind));
}

// Apply a counter card to the telegraphed intent. Returns a report the UI
// prints verbatim ("COUNTERED -6", "HALVED 6 -> 3", "REFLECTED 6").
export function applyCounterToIntent(duel, card) {
  const intent = duel.intent;
  if (!counterMatchesIntent(card, intent)) {
    return { matched: false, label: `${card.name}: no matching intent, +${card.value} shield`, shield: card.value };
  }
  const incoming = intent.card.value;
  intent.counterFactor = Math.min(intent.counterFactor ?? 1, card.factor ?? 0);
  intent.counteredBy = card.name;
  if (card.reflect) intent.reflect = true;
  duel.stats.counters += 1;
  let label;
  if (card.reflect) label = `REFLECTED ${incoming} back at the rival`;
  else if (intent.counterFactor === 0) label = `COUNTERED -${incoming} (${card.name})`;
  else label = `HALVED ${incoming} -> ${Math.ceil(incoming * intent.counterFactor)} (${card.name})`;
  duel.log.push(label);
  return { matched: true, label, shield: 0 };
}

export function intentDamageAfterCounter(intent) {
  if (!intent) return 0;
  return Math.ceil(intent.card.value * (intent.counterFactor ?? 1));
}
