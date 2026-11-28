// Hands Feastbreak in. Copies game/ and screenshots/ to the output directory and writes
// dossier.json with the kit library. Node 22, standard library only. Two runs, same bytes.
// MAKEFUN_OUTPUT_DIR stands in for /output outside the grader.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

export function handIn(outputDir: string) {
  if (!existsSync(join(root, 'game', 'index.html'))) throw new Error('game/index.html is missing');
  if (!existsSync(join(root, 'screenshots'))) throw new Error('screenshots/ is missing');
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(root, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  cpSync(join(root, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
}

handIn(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
