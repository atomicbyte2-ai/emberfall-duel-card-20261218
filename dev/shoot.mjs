// Screenshot driver: headless Chromium --screenshot of the real game in
// its ?shot= staged states, then Pillow re-encodes PNG -> JPEG q80
// (re-encode of our own renders only; content never edited).
// Usage: node dev/shoot.mjs [cover|title|win|loss|all]

import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..');
const workdir = join(repo, '..');
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const PORT = 8123;

const SHOTS = [
  { shot: 'cover', seed: 7, file: '1-emberfall-duel-cover.jpg' },
  { shot: 'title', seed: 7, file: '2-title-and-rivals.jpg' },
  { shot: 'win', seed: 11, file: '3-win-screen.jpg' },
  { shot: 'loss', seed: 13, file: '4-loss-screen.jpg' },
];

const which = process.argv[2] || 'all';
const selected = which === 'all' ? SHOTS : SHOTS.filter((s) => s.shot === which);
mkdirSync(join(repo, 'screenshots'), { recursive: true });

for (const { shot, seed, file } of selected) {
  const png = join(workdir, `shot-${shot}.png`);
  const url = `http://127.0.0.1:${PORT}/?shot=${shot}&seed=${seed}`;
  const result = spawnSync(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu',
    `--user-data-dir=${join(workdir, 'chrome-profile')}`,
    '--window-size=1280,800',
    '--virtual-time-budget=4000',
    `--screenshot=${png}`,
    url,
  ], { encoding: 'utf8', timeout: 60000 });
  if (result.status !== 0) {
    console.error(`chrome failed for ${shot}:`, result.stderr?.slice(-800));
    process.exitCode = 1;
    continue;
  }
  const jpg = join(repo, 'screenshots', file);
  execFileSync('python3', ['-c', `
from PIL import Image
import sys
im = Image.open(sys.argv[1]).convert('RGB')
print(sys.argv[2], im.size)
im.save(sys.argv[2], quality=80)
`, png, jpg]);
  console.log(`shot ${shot} -> screenshots/${file}`);
}
