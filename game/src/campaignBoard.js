// The campaign: five named rival tables in sequence. Each rival has a life
// total, a suit bias for its deck, a portrait medallion style, and a table
// rule printed on the board and on the duel table itself.

export const RIVALS = [
  {
    id: 'pip', name: 'PIP THE CANDLE-KID', short: 'PIP', life: 42, biasSuit: 'ember',
    discountSuit: 'ember', rule: 'Table rule: Ember cards cost 1 less',
    blurb: 'Sells candle stubs. Duels like he is late for supper.',
    hue: '#ff8a3c', medallion: 'kid', aggression: 0.35,
  },
  {
    id: 'madame-tide', name: 'MADAME TIDE', short: 'MADAME TIDE', life: 50, biasSuit: 'tide',
    discountSuit: 'tide', rule: 'Table rule: Tide cards cost 1 less',
    blurb: 'Reads fortunes in a basin. Her counters are never late.',
    hue: '#4db8e8', medallion: 'veil', aggression: 0.45,
  },
  {
    id: 'thorn-broker', name: 'THE THORN BROKER', short: 'THORN BROKER', life: 52, biasSuit: 'thorn',
    discountSuit: 'thorn', rule: 'Table rule: Thorn cards cost 1 less',
    blurb: 'Trades in hedges, literal and otherwise. Patient. Prickly.',
    hue: '#7ed957', medallion: 'broker', aggression: 0.5,
  },
  {
    id: 'moonlit-moth', name: 'MOONLIT MOTH', short: 'MOONLIT MOTH', life: 52, biasSuit: 'moon',
    discountSuit: 'moon', rule: 'Table rule: Moon cards cost 1 less',
    blurb: 'Only appears after the market bell. Mirrors everything.',
    hue: '#b78cff', medallion: 'moth', aggression: 0.6,
  },
  {
    id: 'ember-duchess', name: 'THE EMBER DUCHESS', short: 'EMBER DUCHESS', life: 52, biasSuit: 'ember',
    discountSuit: null, rule: 'Table rule: no discounts at her table',
    blurb: 'Owns the night market. Every lantern here burns for her.',
    hue: '#ffb03c', medallion: 'duchess', aggression: 0.75,
  },
];

export const PLAYER_LIFE = 30;
export const MAX_TURNS = 12;
export const HAND_SIZE = 5;
export const EMBER_PER_TURN = 3;
export const EMBER_CAP = 5;

export function rivalByIndex(index) {
  return RIVALS[Math.max(0, Math.min(RIVALS.length - 1, index))];
}

// Campaign progress: which rivals are unlocked, best score and grade each.
// Persisted by the browser shell; the pure shape lives here for the bot.
export function freshCampaign() {
  return { unlocked: 1, best: RIVALS.map(() => null), grades: RIVALS.map(() => null) };
}

export function gradeForResult(won, score, lifeLeft, turns) {
  if (!won) return 'C';
  const merit = score + lifeLeft * 12 - turns * 8;
  if (merit >= 1150) return 'S';
  if (merit >= 900) return 'A';
  if (merit >= 620) return 'B';
  return 'C';
}

export function recordResult(campaign, rivalIndex, won, score, grade) {
  if (campaign.best[rivalIndex] === null || score > campaign.best[rivalIndex]) {
    campaign.best[rivalIndex] = score;
    campaign.grades[rivalIndex] = grade;
  }
  if (won) campaign.unlocked = Math.max(campaign.unlocked, Math.min(RIVALS.length, rivalIndex + 2));
  return campaign;
}
