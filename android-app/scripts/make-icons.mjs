/**
 * Erzeugt aus den Quell-PNGs in assets/ alle Android-Ressourcen
 * (Launcher-Icons, adaptive Icons, Splash-Screens).
 *
 * Die Quell-PNGs selbst liegen im Repo und stammen aus den SVGs des Spiels;
 * neu rendern lassen sie sich mit scripts/render-source-assets.mjs.
 */
import { spawnSync } from 'node:child_process';
import { rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const RES = join(ROOT, 'android', 'app', 'src', 'main', 'res');

if (!existsSync(join(ROOT, 'assets', 'icon.png'))) {
  console.error('✘ assets/icon.png fehlt – zuerst scripts/render-source-assets.mjs ausführen.');
  process.exit(1);
}

// Alte generierte Dichten entfernen, sonst bleiben Reste liegen
for (const dir of ['drawable-', 'mipmap-']) {
  const { stdout } = spawnSync('sh', ['-c', `ls -d ${RES}/${dir}* 2>/dev/null || true`], { encoding: 'utf8' });
  for (const d of stdout.split('\n').filter(Boolean)) rmSync(d, { recursive: true, force: true });
}

const r = spawnSync('npx', ['capacitor-assets', 'generate', '--android'], { cwd: ROOT, stdio: 'inherit' });
process.exit(r.status ?? 1);
