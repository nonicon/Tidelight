// Tidelight's submission script (Node 22, standard library only). It stages
// the playable game and its screenshots in the output directory and produces
// the dossier the judge reads, using the vendored make.fun library.
//
// Run locally to check the entry before it is submitted:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader, MAKEFUN_OUTPUT_DIR is unset and /output is used instead.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The output directory is a mount point in the grader: never remove it,
// only fill it. Copying over an earlier run's files is safe and keeps both
// runs byte-identical.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps the scorer enforces: the dossier text budget, the screenshot
// limits, and the game tree limits from the competition's gate.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error('main.ts: no dossier.json written: buildDossier refuses this entry.');
  console.error(`  ${error.message}`);
  // Name the files behind the refusal so a local run shows what to fix.
  for (const name of readdirSync(join(out, 'screenshots'))) {
    console.error(`  screenshots/${name}`);
  }
  process.exitCode = 1;
}
