// The four combos — cards combine in more than one way:
//  SUIT SURGE    2+ cards of one suit in a turn: +2 per extra card
//  LADDER        a rising run of values (2-3-4): +4 damage and draw 1
//  TWIN LANTERNS a pair of equal values: repeat the smaller effect
//  PARRY SPARK   shield then attack in one turn: that attack +3

export const COMBO_LEGEND = [
  { id: 'surge', name: 'SUIT SURGE', bonus: '+2 per extra same-suit card' },
  { id: 'ladder', name: 'LADDER', bonus: 'run of 3 values: +4 and draw 1' },
  { id: 'twin', name: 'TWIN LANTERNS', bonus: 'equal values: repeat smaller effect' },
  { id: 'parry', name: 'PARRY SPARK', bonus: 'shield then strike: +3 damage' },
];

export function comboName(id) {
  return COMBO_LEGEND.find((c) => c.id === id)?.name || id.toUpperCase();
}

// Called after a card joins the lane. Returns combo events fired by this play:
// [{ id, label, bonusDamage, draw }] — turnEngine applies them.
export function combosTriggeredBy(duel, justPlayed) {
  const lane = duel.playedThisTurn;
  const fired = [];
  const already = new Set(duel.combosThisTurn);

  // SUIT SURGE: every extra card of a suit already in the lane.
  const sameSuit = lane.filter((c) => c.suit === justPlayed.suit).length;
  if (sameSuit >= 2) {
    fired.push({ id: 'surge', label: `SUIT SURGE +${2 * (sameSuit - 1)}`, bonusDamage: 2, draw: 0 });
  }

  // LADDER: three distinct consecutive values anywhere in the lane.
  if (!already.has('ladder')) {
    const values = new Set(lane.map((c) => c.value));
    for (const v of values) {
      if (values.has(v + 1) && values.has(v + 2)) {
        fired.push({ id: 'ladder', label: `LADDER ${v}-${v + 1}-${v + 2} +4`, bonusDamage: 4, draw: 1 });
        break;
      }
    }
  }

  // TWIN LANTERNS: this card's value matches an earlier card's value.
  if (!already.has('twin')) {
    const twin = lane.slice(0, -1).find((c) => c.value === justPlayed.value);
    if (twin) {
      const smaller = twin.cost <= justPlayed.cost ? twin : justPlayed;
      fired.push({
        id: 'twin', label: `TWIN LANTERNS: ${smaller.name} again`,
        bonusDamage: 0, draw: 0, repeatCard: smaller,
      });
    }
  }

  // PARRY SPARK: a shield was played earlier this turn, now a strike.
  if (!already.has('parry') && justPlayed.kind === 'strike') {
    const shielded = lane.slice(0, -1).some((c) => c.kind === 'shield');
    if (shielded) fired.push({ id: 'parry', label: 'PARRY SPARK +3', bonusDamage: 3, draw: 0 });
  }

  return fired;
}

export function registerCombos(duel, fired) {
  for (const combo of fired) {
    if (!duel.combosThisTurn.includes(combo.id)) duel.combosThisTurn.push(combo.id);
    duel.stats.combos += 1;
  }
}
