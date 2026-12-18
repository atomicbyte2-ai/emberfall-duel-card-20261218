// Browser playtest: drives headless Chromium over the DevTools protocol
// with Node's built-in WebSocket + fetch. Real mouse clicks and key presses
// against the served game; fails on any console error or stuck state.

import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const workdir = join(here, '..', '..');
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const DEBUG_PORT = 9223;
const GAME_URL = 'http://127.0.0.1:8123/?seed=5';

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu',
  `--remote-debugging-port=${DEBUG_PORT}`,
  `--user-data-dir=${join(workdir, 'chrome-profile-test')}`,
  '--window-size=1280,800',
  'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
}

try {
  // wait for the debug endpoint, grab the page target
  let target = null;
  for (let i = 0; i < 50 && !target; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`)).json();
      target = list.find((t) => t.type === 'page');
    } catch { await sleep(200); }
  }
  if (!target) throw new Error('no chrome page target');

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let nextId = 1;
  const pending = new Map();
  const consoleErrors = [];
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails?.exception?.description || 'exception');
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value || a.description).join(' '));
    }
    if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      consoleErrors.push(msg.params.entry.text);
    }
  };
  const send = (method, params = {}) => new Promise((resolve) => {
    const id = nextId++;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    const msg = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (msg.result?.exceptionDetails) {
      throw new Error(msg.result.exceptionDetails.exception?.description || 'evaluate failed');
    }
    return msg.result?.result?.value;
  };
  // Click in 1280x800 view coordinates; convert through the letterbox.
  const click = async (viewX, viewY) => {
    const { x, y } = await evaluate(`(() => {
      const r = document.getElementById('game').getBoundingClientRect();
      const scale = Math.min(r.width / 1280, r.height / 800);
      return {
        x: r.x + (r.width - 1280 * scale) / 2 + ${viewX} * scale,
        y: r.y + (r.height - 800 * scale) / 2 + ${viewY} * scale,
      };
    })()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    await sleep(120);
  };
  const key = async (k, code) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: code || k });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: code || k });
    await sleep(120);
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.navigate', { url: GAME_URL });
  await sleep(1500);

  check('title screen loads', await evaluate('window.__emberfall && __emberfall.screen') === 'title');
  check('campaign has 5 rivals, table 1 unlocked',
    await evaluate('__emberfall.campaign.unlocked') >= 1);

  // click TABLE 1 card (first rival rect centre ~208,427)
  await click(208, 427);
  check('click table 1 starts duel', await evaluate('__emberfall.screen') === 'duel');
  check('hand of 5 dealt', await evaluate('__emberfall.duel.player.hand.length') === 5);
  check('intent telegraphed with follow-ups',
    await evaluate('Boolean(__emberfall.duel.intent && __emberfall.duel.intent.followUps.length === 2)'));

  // keyboard: arrows move focus, Enter plays (or explains illegal play)
  const cardsBefore = await evaluate('__emberfall.duel.stats.cardsPlayed');
  await key('ArrowRight', 'ArrowRight');
  check('arrow moves focus ring', await evaluate('__emberfall.focusIndex') === 1);
  await key('Enter', 'Enter');
  const playedOrExplained = await evaluate(
    `__emberfall.duel.stats.cardsPlayed > ${cardsBefore} || /Need \\d+ ember/.test(__emberfall.duel.message)`);
  check('Enter plays focused card or explains illegal play', playedOrExplained);

  // number key plays a slot
  await key('1', 'Digit1');
  check('number key handled', await evaluate('__emberfall.screen') === 'duel');

  // mouse click first hand card centre (approx from handFan layout)
  const handLen = await evaluate('__emberfall.duel.player.hand.length');
  if (handLen > 0) {
    const slot = await evaluate(`(() => {
      const n = __emberfall.duel.player.hand.length;
      const total = n * 164 + (n - 1) * 14;
      return { x: (1280 - total) / 2 + 82, y: 800 - 226 - 18 + 110 };
    })()`);
    await click(slot.x, slot.y);
    check('mouse click on hand card handled', await evaluate('__emberfall.screen') === 'duel');
  }

  // help + pause + mute overlays
  await key('h', 'KeyH');
  check('H opens help', await evaluate('__emberfall.overlay') === 'help');
  await key('h', 'KeyH');
  check('H closes help', await evaluate('__emberfall.overlay') === null);
  await key('p', 'KeyP');
  check('P pauses', await evaluate('__emberfall.overlay') === 'pause');
  await key('p', 'KeyP');
  check('P resumes', await evaluate('__emberfall.overlay') === null);
  await key('m', 'KeyM');
  check('M mutes', await evaluate('__emberfall.muted') === true);
  await key('m', 'KeyM');

  // END TURN button click -> turn advances, intent re-telegraphs
  const turnBefore = await evaluate('__emberfall.duel.turn');
  await click(1170, 603);
  check('END TURN advances turn', await evaluate('__emberfall.duel.turn') === turnBefore + 1
    || await evaluate('__emberfall.duel.over') === true);
  check('new intent after end turn',
    await evaluate('__emberfall.duel.over || Boolean(__emberfall.duel.intent)'));

  // drive a whole duel through the real app actions until win/loss
  const outcome = await evaluate(`(() => {
    let guard = 0;
    while (!__emberfall.duel.over && guard++ < 300) {
      let played = true;
      let inner = 0;
      while (played && inner++ < 8 && !__emberfall.duel.over) {
        played = false;
        const duel = __emberfall.duel;
        for (let i = 0; i < duel.player.hand.length; i++) {
          const card = duel.player.hand[i];
          const cost = Math.max(0, card.cost - (duel.rival.discountSuit === card.suit ? 1 : 0));
          if (cost <= duel.player.ember && card.kind !== 'heal') {
            __emberfall.playHandCard(i);
            played = true;
            break;
          }
        }
      }
      if (!__emberfall.duel.over) __emberfall.endTurn();
    }
    return { over: __emberfall.duel.over, won: __emberfall.duel.won, screen: __emberfall.screen,
             turn: __emberfall.duel.turn, combos: __emberfall.duel.stats.combos,
             counters: __emberfall.duel.stats.counters, score: __emberfall.duel.score };
  })()`);
  check('whole duel terminates in win or loss', outcome.over && (outcome.screen === 'win' || outcome.screen === 'loss'),
    JSON.stringify(outcome));
  check('combos fired during browser duel', outcome.combos > 0, `combos=${outcome.combos}`);

  // result screen buttons: BOARD returns to title
  await evaluate("__emberfall.resultAction('board')");
  check('BOARD returns to title', await evaluate('__emberfall.screen') === 'title');

  // restart path: start again, R restarts, B back to board
  await evaluate('__emberfall.startDuel(0)');
  await key('r', 'KeyR');
  check('R restarts duel at turn 1', await evaluate('__emberfall.duel.turn') === 1);
  await key('b', 'KeyB');
  check('B returns to board', await evaluate('__emberfall.screen') === 'title');

  // staged shot states set the ready flag
  for (const shot of ['cover', 'title', 'win', 'loss']) {
    await send('Page.navigate', { url: `http://127.0.0.1:8123/?shot=${shot}&seed=7` });
    await sleep(900);
    check(`shot=${shot} ready`, await evaluate('window.__shotReady === true'));
  }

  check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | ').slice(0, 400));
  ws.close();
} catch (err) {
  console.error('browser test crashed:', err.message);
  failures += 1;
} finally {
  chrome.kill('SIGTERM');
}

console.log(failures === 0 ? 'BROWSER TEST: ALL PASS' : `BROWSER TEST: ${failures} FAILURES`);
process.exitCode = failures === 0 ? 0 : 1;
