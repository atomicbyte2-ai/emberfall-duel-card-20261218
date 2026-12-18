// Damage, shield and burn arithmetic — the numbers both life totals obey.
// Shield absorbs first; burn ticks at end of turn and ignores nothing:
// it eats shield too, so a shield is also burn insurance.

export function applyDamage(duel, targetWho, amount, source = 'strike') {
  const target = duel[targetWho];
  let remaining = Math.max(0, Math.round(amount));
  const absorbed = Math.min(target.shield, remaining);
  target.shield -= absorbed;
  remaining -= absorbed;
  target.life -= remaining;
  if (targetWho === 'foe') {
    duel.stats.damageDealt += remaining + absorbed;
    if (source === 'burn') duel.stats.burnDealt += remaining;
    duel.stats.biggestHit = Math.max(duel.stats.biggestHit, remaining + absorbed);
  } else {
    duel.stats.damageTaken += remaining + absorbed;
    if (source === 'burn') duel.stats.burnTaken += remaining;
  }
  return { absorbed, lifeLost: remaining };
}

export function gainShield(duel, who, amount) {
  duel[who].shield = Math.min(20, duel[who].shield + amount);
  return duel[who].shield;
}

export function healLife(duel, who, amount) {
  const side = duel[who];
  const before = side.life;
  side.life = Math.min(side.maxLife, side.life + amount);
  if (who === 'player') duel.stats.healed += side.life - before;
  return side.life - before;
}

export function applyBurn(duel, targetWho, perTurn, turns) {
  const target = duel[targetWho];
  target.burn = Math.max(target.burn, perTurn);
  target.burnTurns = Math.max(target.burnTurns, turns);
  return { burn: target.burn, turns: target.burnTurns };
}

// One burn tick for a side; returns the damage dealt (0 if not burning).
export function tickBurn(duel, who) {
  const side = duel[who];
  if (side.burn <= 0 || side.burnTurns <= 0) return 0;
  const amount = side.burn;
  side.burnTurns -= 1;
  if (side.burnTurns <= 0) side.burn = 0;
  applyDamage(duel, who, amount, 'burn');
  duel.log.push(`Burn tick: ${who === 'player' ? 'you take' : 'rival takes'} ${amount}`);
  return amount;
}

export function burnLabel(side) {
  return side.burn > 0 ? `BURN ${side.burn} x${side.burnTurns}` : '';
}
