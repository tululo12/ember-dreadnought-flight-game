// EMBER DREADNOUGHT entrypoint: stage the playable game and its four
// screenshots into the grader output directory, then seal the bundle
// with the make.fun dossier built by the vendored library.
import { cpSync, mkdirSync, writeFileSync, chmodSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Anchor every source path to this file's own directory. The grader may
// launch us from any working directory (including the filesystem root),
// so the launch directory must never decide where the entry lives.
const entryRoot = dirname(fileURLToPath(import.meta.url));

// The grader hands us its output directory as the first argument when it
// wants one; the platform default is /output.
const outDir = process.argv[2] ?? process.env.OUTPUT_DIR ?? '/output';

function stageTree(name: string): void {
  const from = join(entryRoot, name);
  const to = join(outDir, name);
  cpSync(from, to, { recursive: true, force: true });
}

// Make staged files readable without ever touching the output root
// itself: only the contents we just wrote, and only best-effort.
function relaxContents(dir: string): void {
  let names: string[] = [];
  try {
    names = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of names) {
    const path = join(dir, name);
    try {
      chmodSync(path, 0o644);
    } catch {
      // A read-only staged file is fine; the dossier still seals it.
    }
  }
}

mkdirSync(outDir, { recursive: true });
stageTree('game');
stageTree('screenshots');
relaxContents(join(outDir, 'game'));
relaxContents(join(outDir, 'screenshots'));

// Seal exactly what was staged, under the bounty's published caps:
// four screenshots of at most 256 KiB each and a bounded source text.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`ember-dreadnought: staged game + screenshots, dossier ${dossier.length} bytes -> ${outDir}`);
