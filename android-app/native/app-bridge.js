/**
 * Android-Anpassungen, die nur in der App gelten – die Web-Version bleibt unberührt.
 * Wird von scripts/sync-web.mjs nach www/ kopiert und in index.html eingebunden.
 *
 * Bewusst entkoppelt: Das Spiel exportiert nichts, also steuert die Bridge es
 * über dieselben Klick-Ziele wie ein Finger. Damit muss game.js nichts von
 * Capacitor wissen.
 */
(function () {
  'use strict';
  if (!window.Capacitor) return;

  const App = window.Capacitor?.Plugins?.App;
  if (!App) return;

  let letzterZurueck = 0;

  App.addListener('backButton', () => {
    // 1. Offener Dialog schließt sich
    const sheet = document.getElementById('sheetWrap');
    if (sheet && !sheet.hidden) {
      const close = document.querySelector('.sheet [data-act="close-sheet"], .sheet-bg');
      if (close) close.click();
      return;
    }

    // 2. Aus jedem Reiter zurück zur Zentrale
    const aktiv = document.querySelector('.tab.active');
    if (aktiv && aktiv.dataset.tab !== 'zentrale') {
      const zentrale = document.querySelector('.tab[data-tab="zentrale"]');
      if (zentrale) zentrale.click();
      return;
    }

    // 3. Auf der Zentrale: zweimal drücken beendet – sonst verliert man
    //    versehentlich den laufenden Spielstand aus den Augen.
    const jetzt = Date.now();
    if (jetzt - letzterZurueck < 2000) {
      App.exitApp();
    } else {
      letzterZurueck = jetzt;
      zeigeHinweis('Nochmal drücken zum Beenden');
    }
  });

  function zeigeHinweis(text) {
    const box = document.getElementById('toasts');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast info';
    el.textContent = text;
    box.appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; }, 1500);
    setTimeout(() => el.remove(), 1900);
  }

  // Beim Wechsel in den Hintergrund sofort speichern – Android kann die App
  // jederzeit aus dem Speicher werfen, ohne dass 'pagehide' noch feuert.
  App.addListener('appStateChange', ({ isActive }) => {
    if (!isActive) window.dispatchEvent(new Event('pagehide'));
  });
})();
