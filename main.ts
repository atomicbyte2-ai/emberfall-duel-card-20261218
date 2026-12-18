// Emberfall Duel hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ from beside this file (resolved from
// import.meta.url, never the CWD) to MAKEFUN_OUTPUT_DIR or /output, then
// writes dossier.json there with buildDossier from vendor/makefun-game.ts.
// It never writes next to itself, never shells out, never touches the network.
// Both grader runs produce identical bytes: the copy and the dossier are
// pure functions of the repository contents.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  try {
    const dossier = buildDossier(out, caps);
    const bytes = Buffer.byteLength(dossier);
    const maxBytes = 1572864; // 1.5 MiB gate cap
    if (bytes > maxBytes) {
      console.error(`main.ts: dossier.json would be ${bytes} bytes, over the 1.5 MiB (${maxBytes}) cap — not written`);
      process.exitCode = 1;
      return;
    }
    writeFileSync(join(out, 'dossier.json'), dossier);
    console.log(`main.ts: handed in game/ + screenshots/ + dossier.json (${bytes} bytes) to ${out}`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: dossier refused (${err.limit ?? 'rule'}): ${err.message}`);
      console.error('main.ts: check screenshots/ holds 3-4 PNG/JPEG, each at most 256 KiB, and game/index.html exists');
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

handIn();
