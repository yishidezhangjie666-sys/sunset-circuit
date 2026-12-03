// Node 22 static packaging; the unchanged kit library owns the dossier format.
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
const here = fileURLToPath(new URL('.', import.meta.url));
const out = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const source = resolve(here);
if (out === source || source.startsWith(out + sep) ||
    ['game', 'screenshots', 'vendor'].some(name => out === join(source, name) || out.startsWith(join(source, name) + sep))) {
  throw new Error('MAKEFUN_OUTPUT_DIR must be separate from the source trees.');
}
mkdirSync(out, { recursive: true });
// Replace only our generated paths: removed source files and old captures must not linger.
for (const name of ['game', 'screenshots', 'dossier.json']) rmSync(join(out, name), { recursive: true, force: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Sunset Circuit: static game and dossier ready.');
} catch (error) {
  const images = readdirSync(join(out, 'screenshots')).filter(name => !name.startsWith('.'));
  if (error instanceof DossierError && images.length === 0 && error.message.includes('holds no image')) {
    console.log('Sunset Circuit: dossier pending real screenshots; game copied.');
  } else { throw error; }
}
