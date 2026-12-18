// Rival AI policy — readable on purpose, so the player can counter it:
//  ahead on life  -> press with strikes and burn
//  behind / hurt  -> shield and heal
//  you unshielded -> burn is worth more (it will tick through)
//  you shielded   -> strikes lose value, draw/steal/double gain value
//  late turns     -> aggression rises with the rival's temperament
// The rival always plays from its real hand; nothing is invented.

export function scoreIntentCard(duel, card) {
  const foe = duel.foe;
  const you = duel.player;
  const ahead = foe.life > you.life;
  const hurt = foe.life <= foe.maxLife * 0.4;
  const late = duel.turn >= 9;
  let score = card.value * 0.6 - card.cost * 0.4;
  switch (card.kind) {
    case 'strike':
      score += card.value * (ahead ? 1.15 : 0.9);
      if (you.shield >= 5) score -= 2.5;
      if (you.life <= card.value) score += 30; // lethal: always take it
      break;
    case 'burn':
      score += card.value * 2.2;
      if (you.shield === 0) score += 3;        // burn ticks unanswered
      if (you.burn > 0) score -= 2;            // do not stack wastefully
      break;
    case 'shield':
      score += card.value * (hurt ? 1.2 : 0.55);
      if (foe.shield >= 8) score -= 3;
      break;
    case 'heal':
      score += card.value * (hurt ? 1.5 : 0.25);
      if (foe.life >= foe.maxLife - 2) score -= 6;
      break;
    case 'draw': score += 3.2; break;
    case 'steal': score += 3.6; break;
    case 'double': score += 4.2; break;
    case 'counter': score += 1.2; break; // counters are weak as intents
    default: break;
  }
  if (late) score += duel.rival.aggression * 4 * (card.kind === 'strike' || card.kind === 'burn' ? 1 : -0.4);
  // Small deterministic jitter so identical hands do not always pick alike.
  score += duel.rng() * 1.6;
  return score;
}

export function chooseRivalIntentCard(duel) {
  if (duel.foe.hand.length === 0) return null;
  let best = null;
  let bestScore = -Infinity;
  for (const card of duel.foe.hand) {
    const s = scoreIntentCard(duel, card);
    if (s > bestScore) { bestScore = s; best = card; }
  }
  return best;
}

export function rivalPolicySummary(rival) {
  const temper = rival.aggression >= 0.7 ? 'ruthless late' : rival.aggression >= 0.5 ? 'patient, then presses' : 'cautious';
  return `${rival.name}: ${temper}; ahead = press, behind = shield/heal, burns you unshielded.`;
}
