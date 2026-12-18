# Emberfall Duel

[![Bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Rank](https://make.fun/badge/best-card-game-20261218-0000/atomicbyte2-ai/emberfall-duel-card-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![Reward](https://make.fun/badge/best-card-game-20261218-0000/atomicbyte2-ai/emberfall-duel-card-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A lantern card duel at the night market. Five rival duelists wait at five
brass-and-teak tables under paper lanterns. Every card is a little lantern
with a big value, an ember cost, and a suit told by colour and shape:
Ember (orange triangle), Tide (blue droplet), Thorn (green diamond),
Moon (violet crescent). 24 named cards, 4 suits, 4 combos, 12 turns a duel.

## How to play

Each turn the rival telegraphs an **INTENT** card face-up — `INTENT: STRIKE 6`,
`INTENT: BURN 2 x3`, `INTENT: SHIELD +5` — plus two face-down follow-ups.
You play lantern cards with ember (3 a turn, costs 0-3, draw 2 a turn), then
press END TURN and the intent lands — unless you countered it: **Quench**
cancels a strike/burn intent, **Snuff** halves it, **Mirror** reflects a
strike back at the rival. The rival AI is readable on purpose: ahead it
presses, behind it shields and heals, and it burns you when you are
unshielded. Reduce the rival to 0 life, or lead after 12 turns.

Cards combine four ways:

- **SUIT SURGE** — 2+ cards of one suit in a turn: +2 per extra card
- **LADDER** — a rising run of values (2-3-4): +4 damage and draw 1
- **TWIN LANTERNS** — a pair of equal values: repeat the smaller effect
- **PARRY SPARK** — shield then strike in one turn: that strike +3

Shield absorbs damage and burn; burn ticks every end of turn. Each rival
table has a rule (for example, Thorn cards cost 1 less at the Thorn
Broker's table) and beating a rival unlocks the next, with best score and
grade (S/A/B/C) kept on the board.

## Controls

- Mouse: click a table to duel, click a card to play it, click END TURN
- Keys 1-5: play hand slots · Arrows + Enter: move focus ring, play card
- Space: end turn · H: help · P/Esc: pause · R: restart duel · M: mute
- B: back to the board · `?seed=N` replays a deterministic duel

Illegal plays explain themselves ("Need 3 ember — you have 1").

## Features

- Complete game: title/campaign board, duel table with both hands,
  telegraphed intent + follow-ups, win and loss screens with stats tables
- 5 named rivals with portrait medallions, life totals, deck flavour and
  table rules; 24-card catalogue (strike, shield, heal, draw, burn,
  steal-ember, counter, double-next)
- Cards slide, snap and glow; damage floats, combo callouts, shield
  bubbles, burn flames, lantern-burst win flourish, dimmed-lantern loss
- WebAudio bleeps generated in code (deal, snap, combo chime, counter
  thunk, win fanfare) — no audio files, no image assets, no libraries
- Plain static files under `game/`; serve with any static server, e.g.
  `node dev/serve.mjs` then open http://127.0.0.1:8123
- Headless checks: `node dev/playtestBot.mjs` (balance over seeds per
  rival) and `node dev/browserTest.mjs` (real clicks/keys in Chromium)
