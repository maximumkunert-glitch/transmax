/**
 * Kopiert das Spiel aus Neu/public/game nach android-app/www.
 * Die Web-Version bleibt damit die einzige Quelle – die App wird nie
 * separat gepflegt. Wird von `npm run sync` vor jedem Build ausgeführt.
 */
import { cp, rm, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const SRC = join(ROOT, '..', 'Neu', 'public', 'game');
const DST = join(ROOT, 'www');

// In der App überflüssig bzw. schädlich: der Service Worker würde nach einem
// App-Update noch alte Dateien aus seinem Cache ausliefern.
const SKIP = new Set(['sw.js', 'README.md']);

if (!existsSync(SRC)) {
  console.error(`✘ Quelle nicht gefunden: ${SRC}`);
  process.exit(1);
}

await rm(DST, { recursive: true, force: true });
await mkdir(DST, { recursive: true });

const files = await readdir(SRC, { withFileTypes: true });
let n = 0;
for (const f of files) {
  if (SKIP.has(f.name)) continue;
  await cp(join(SRC, f.name), join(DST, f.name), { recursive: true });
  n++;
}

// App-spezifische Ergänzungen dazulegen (Zurück-Taste, Speichern beim Wechsel
// in den Hintergrund) und in die index.html einhängen.
await cp(join(ROOT, 'native', 'app-bridge.js'), join(DST, 'app-bridge.js'));

const indexPath = join(DST, 'index.html');
let html = await readFile(indexPath, 'utf8');
// Manifest-Verweis entfernen: In der App kommt der Name aus dem Android-Manifest.
html = html.replace(/^.*rel="manifest".*\n/m, '');
html = html.replace('<script src="game.js"></script>',
                    '<script src="app-bridge.js"></script>\n<script src="game.js"></script>');
await writeFile(indexPath, html);

console.log(`✔ ${n} Einträge + app-bridge.js nach www/ kopiert (ohne ${[...SKIP].join(', ')})`);
