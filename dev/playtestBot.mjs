// Headless playtest bot: drives the PURE game logic (same modules the
// browser loads) over many seeds per rival with a greedy player policy.
// Proves duels terminate, both sides can win, combos trigger, counters
// land, and no state deadlocks (empty hand + empty deck reshuffles).

import { createDuel } from '../game/src/gameState.js';
import { startDuel, playCard, endTurn } from '../game/src/turnEngine.js';
import { RIVALS } from '../game/src/campaignBoard.js';
import { emberCostToPlay } from '../game/src/suitAndCost.js';
import { counterMatchesIntent } from '../game/src/counterPlay.js';

// Greedy player: counter a big intent, shield before strikes, then spend
// ember on the best value-per-ember, preferring same-suit for Surge and
// value runs for Ladder. Deliberately decent, not perfect.
function greedyPlayOneCard(duel) {
  const hand = duel.player.hand;
  let bestIndex = -1;
  let bestScore = -Infinity;
  hand.forEach((card, i) => {
    const cost = emberCostToPlay(card, duel);
    if (cost > duel.player.ember) return;
    let score = card.value - cost * 1.4;
    if (card.kind === 'counter') {
      score = counterMatchesIntent(card, duel.intent) ? 6 + duel.intent.card.value : 1;
    }
    if (card.kind === 'shield' && duel.intent?.card.kind === 'strike') score += 3;
    if (card.kind === 'heal' && duel.player.life > 18) score -= 4;
    if (card.kind === 'heal' && duel.player.life <= 10) score += 4;
    if (duel.playedThisTurn.some((c) => c.suit === card.suit)) score += 2.5; // Surge
    const values = new Set(duel.playedThisTurn.map((c) => c.value));
    if (values.has(card.value - 1) || values.has(card.value + 1)) score += 1.5; // Ladder setup
    if (values.has(card.value)) score += 1.5; // Twin
    if (card.kind === 'strike' && duel.playedThisTurn.some((c) => c.kind === 'shield')) score += 3; // Parry
    if (card.kind === 'double') score += hand.some((c) => c.kind === 'strike' && c.value >= 5) ? 3 : -2;
    if (score > bestScore) { bestScore = score; bestIndex = i; }
  });
  if (bestIndex < 0 || bestScore <= -1) return false;
  return playCard(duel, bestIndex).ok;
}

function playOneDuel(seed, rivalIndex) {
  const duel = createDuel({ seed, rivalIndex });
  startDuel(duel);
  let guard = 0;
  while (!duel.over && guard < 500) {
    guard += 1;
    let plays = 0;
    while (!duel.over && plays < 8 && greedyPlayOneCard(duel)) plays += 1;
    if (duel.over) break;
    // Invariants that must never lie.
    if (duel.player.ember < 0 || duel.player.ember > 5) throw new Error(`ember out of range: ${duel.player.ember}`);
    if (duel.player.hand.length > 9) throw new Error(`hand exploded: ${duel.player.hand.length}`);
    endTurn(duel);
  }
  if (!duel.over) throw new Error(`duel did not terminate (seed ${seed}, rival ${rivalIndex}, turn ${duel.turn})`);
  return duel;
}

const SEEDS = Number(process.argv[2] || 300);
let allOk = true;
console.log(`playtest bot: ${SEEDS} seeds per rival, greedy player policy`);
for (let r = 0; r < RIVALS.length; r++) {
  let wins = 0;
  let combos = 0;
  let counters = 0;
  let turns = 0;
  let reshuffles = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const duel = playOneDuel(seed, r);
    if (duel.won) wins += 1;
    combos += duel.stats.combos;
    counters += duel.stats.counters;
    turns += duel.turn;
    reshuffles += duel.log.filter((l) => l.includes('reshuffled')).length;
  }
  const winRate = ((wins / SEEDS) * 100).toFixed(1);
  console.log(
    `${RIVALS[r].name}: wins ${wins}/${SEEDS} (${winRate}%), avg turns ${(turns / SEEDS).toFixed(1)}, `
    + `combos/duel ${(combos / SEEDS).toFixed(2)}, counters/duel ${(counters / SEEDS).toFixed(2)}, reshuffles ${reshuffles}`,
  );
  if (wins === 0 || wins === SEEDS) { allOk = false; console.log('  WARNING: one side never wins'); }
  if (combos === 0) { allOk = false; console.log('  WARNING: combos never trigger'); }
}
console.log(allOk ? 'BOT RESULT: all duels terminated, both sides win, combos fire' : 'BOT RESULT: PROBLEMS FOUND');
process.exitCode = allOk ? 0 : 1;
