/**
 * Rendert die Quell-PNGs (Icon, Adaptive-Icon, Splash, Play-Store-Grafiken)
 * aus den SVGs des Spiels. Braucht einen Chromium – entweder über
 * playwright-core (`npm i -D playwright-core`) oder per CHROMIUM_PATH.
 *
 *   node scripts/render-source-assets.mjs
 *
 * Danach `npm run icons`, um daraus die Android-Ressourcen zu erzeugen.
 * Muss nur laufen, wenn sich das Logo ändert – die PNGs liegen im Repo.
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const GAME = join(ROOT, '..', 'Neu', 'public', 'game');
const OUT = join(ROOT, 'assets');
fs.mkdirSync(OUT, { recursive: true });

const svg = f => fs.readFileSync(path.join(GAME, f), 'utf8');

// Adaptive-Icon-Vordergrund: Motiv freigestellt, mittlere 2/3 (Android beschneidet die Ränder)
const FOREGROUND = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs><linearGradient id="acc" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#6da3ff"/><stop offset="1" stop-color="#29d39a"/></linearGradient></defs>
  <g transform="translate(256 256) scale(0.58) translate(-256 -262)">
    <path d="M56 392h400" stroke="#31406e" stroke-width="20" stroke-linecap="round"/>
    <path d="M96 392h48M184 392h48M272 392h48M360 392h48" stroke="#ffc94a" stroke-width="8" stroke-linecap="round"/>
    <rect x="86" y="196" width="196" height="132" rx="18" fill="url(#acc)"/>
    <path d="M290 232h64l52 60v36h-116z" fill="#5b8cff"/>
    <rect x="300" y="244" width="46" height="38" rx="8" fill="#0b0f1e" opacity=".55"/>
    <circle cx="158" cy="344" r="30" fill="#0b0f1e"/><circle cx="158" cy="344" r="13" fill="#8ea3d8"/>
    <circle cx="344" cy="344" r="30" fill="#0b0f1e"/><circle cx="344" cy="344" r="13" fill="#8ea3d8"/>
    <path d="M120 176l52-56 44 40 76-88" stroke="#ffc94a" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M244 68h56v56" stroke="#ffc94a" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;

const SPLASH = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200" width="1200" height="1200">
  <defs>

    <linearGradient id="acc" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#6da3ff"/><stop offset="1" stop-color="#29d39a"/></linearGradient>
  </defs>
  <rect width="1200" height="1200" fill="#0b0f1e"/>
  <g transform="translate(600 560) scale(1.15) translate(-256 -256)">
    <path d="M56 392h400" stroke="#31406e" stroke-width="20" stroke-linecap="round"/>
    <path d="M96 392h48M184 392h48M272 392h48M360 392h48" stroke="#ffc94a" stroke-width="8" stroke-linecap="round"/>
    <rect x="86" y="196" width="196" height="132" rx="18" fill="url(#acc)"/>
    <path d="M290 232h64l52 60v36h-116z" fill="#5b8cff"/>
    <rect x="300" y="244" width="46" height="38" rx="8" fill="#0b0f1e" opacity=".55"/>
    <circle cx="158" cy="344" r="30" fill="#0b0f1e"/><circle cx="158" cy="344" r="13" fill="#8ea3d8"/>
    <circle cx="344" cy="344" r="30" fill="#0b0f1e"/><circle cx="344" cy="344" r="13" fill="#8ea3d8"/>
    <path d="M120 176l52-56 44 40 76-88" stroke="#ffc94a" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M244 68h56v56" stroke="#ffc94a" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <text x="600" y="880" text-anchor="middle" fill="#e9edff"
        font-family="system-ui,-apple-system,Segoe UI,Roboto,Arial" font-size="76" font-weight="800">Transmax Tycoon</text>
  <text x="600" y="936" text-anchor="middle" fill="#939dc4"
        font-family="system-ui,-apple-system,Segoe UI,Roboto,Arial" font-size="34" font-weight="600">Bau dein Logistik-Imperium</text>
</svg>`;

// Play-Store-Grafik 1024×500
const FEATURE = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 500" width="1024" height="500">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1d2a5c"/><stop offset="0.6" stop-color="#101a3a"/><stop offset="1" stop-color="#0b0f1e"/>
    </linearGradient>
    <linearGradient id="acc" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#6da3ff"/><stop offset="1" stop-color="#29d39a"/></linearGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#bg)"/>
  <g transform="translate(215 250) scale(0.62) translate(-256 -256)">
    <path d="M56 392h400" stroke="#31406e" stroke-width="20" stroke-linecap="round"/>
    <path d="M96 392h48M184 392h48M272 392h48M360 392h48" stroke="#ffc94a" stroke-width="8" stroke-linecap="round"/>
    <rect x="86" y="196" width="196" height="132" rx="18" fill="url(#acc)"/>
    <path d="M290 232h64l52 60v36h-116z" fill="#5b8cff"/>
    <rect x="300" y="244" width="46" height="38" rx="8" fill="#0b0f1e" opacity=".55"/>
    <circle cx="158" cy="344" r="30" fill="#0b0f1e"/><circle cx="158" cy="344" r="13" fill="#8ea3d8"/>
    <circle cx="344" cy="344" r="30" fill="#0b0f1e"/><circle cx="344" cy="344" r="13" fill="#8ea3d8"/>
    <path d="M120 176l52-56 44 40 76-88" stroke="#ffc94a" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M244 68h56v56" stroke="#ffc94a" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <text x="410" y="230" fill="#e9edff" font-family="system-ui,-apple-system,Segoe UI,Roboto,Arial" font-size="72" font-weight="800">Transmax Tycoon</text>
  <text x="412" y="292" fill="#939dc4" font-family="system-ui,-apple-system,Segoe UI,Roboto,Arial" font-size="34" font-weight="600">Vom Fahrradkurier zum Weltkonzern</text>
  <g font-family="system-ui,-apple-system,Segoe UI,Roboto,Arial" font-size="26" font-weight="700">
    <rect x="412" y="330" width="150" height="44" rx="22" fill="#1a2344" stroke="#243059"/>
    <text x="487" y="359" text-anchor="middle" fill="#29d39a">Offline</text>
    <rect x="576" y="330" width="184" height="44" rx="22" fill="#1a2344" stroke="#243059"/>
    <text x="668" y="359" text-anchor="middle" fill="#ffc94a">10 Standorte</text>
    <rect x="774" y="330" width="184" height="44" rx="22" fill="#1a2344" stroke="#243059"/>
    <text x="866" y="359" text-anchor="middle" fill="#6da3ff">9 Fahrzeuge</text>
  </g>
</svg>`;

(async () => {
  const exe = process.env.CHROMIUM_PATH || undefined;
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  const jobs = [
    { name: 'icon.png',            svg: svg('icon.svg'),  w: 1024, h: 1024 },
    { name: 'icon-foreground.png', svg: FOREGROUND,       w: 1024, h: 1024, transparent: true },
    { name: 'icon-background.png', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1" width="1024" height="1024"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d2a5c"/><stop offset="1" stop-color="#0b0f1e"/></linearGradient></defs><rect width="1" height="1" fill="url(#g)"/></svg>`, w: 1024, h: 1024 },
    { name: 'splash.png',          svg: SPLASH,           w: 2732, h: 2732 },
    { name: 'splash-dark.png',     svg: SPLASH,           w: 2732, h: 2732 },
    { name: 'playstore-icon.png',  svg: svg('icon.svg'),  w: 512,  h: 512 },
    { name: 'feature-graphic.png', svg: FEATURE,          w: 1024, h: 500 }
  ];
  for (const j of jobs) {
    const page = await browser.newPage({ viewport: { width: j.w, height: j.h } });
    await page.setContent(
      `<style>html,body{margin:0;padding:0;background:${j.transparent ? 'transparent' : '#0b0f1e'}}
       svg{display:block;width:${j.w}px;height:${j.h}px}</style>` + j.svg);
    await page.screenshot({ path: path.join(OUT, j.name), omitBackground: !!j.transparent });
    await page.close();
    console.log('✔', j.name, `${j.w}×${j.h}`);
  }
  await browser.close();
})();
