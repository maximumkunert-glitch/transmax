// Gemeinsames Preislogik-Modul (aus Preiskalk extrahiert)
// Macht Funktionen unter window.KEPCalc verfügbar und nutzt gemeinsame Settings aus localStorage

(function(){
  const STORAGE_KEY = 'priceCalcSettingsV3';
  const DEFAULTS = {
    fuelPercent: 11.0, tollPercent: 8.0, vatPercent: 19.0,
    volumetricFactor: 150, currencyLocale: 'de-DE', profitMargin: 15.0,
    pkgBrackets: '5:9.45,10:10.90,20:17.05,30:22.85,40:34.50',
    pkgPrivate: 1.50, pkgIsland: 15.00, pkgBulky: 15.00,
    onBase: 21.00, onKgAbove4: 1.90, onThreshold: 3.0, onVolFactor: 167,
    onBy12: 12.50, onBy10: 17.50, onBy9: 30.00, onPrivate: 3.50,
    onXL: 8.00, onXXL: 20.00, onXXXL: 45.00, onGurt3: 10.00, onGurt4: 15.00, onGurt5: 45.00,
    sgNotBand: 25.00, sgNotStack: 75.00, sgPickup: 20.00, sgPrivate: 13.50,
    sgAppointment: 35.00, sgSperrig: 25.00, sgXL: 10.00, sgXXL: 32.50, sgXXXL: 45.00,
    sgGurt3: 10.00, sgGurt4: 15.00, sgGurt5: 45.00
  };

  function loadSettings(){
    try { const raw = localStorage.getItem(STORAGE_KEY); const s = raw ? JSON.parse(raw) : DEFAULTS; return { ...DEFAULTS, ...s }; } catch(e){ return { ...DEFAULTS }; }
  }
  let settings = loadSettings();
  function saveSettings(next){ settings = { ...settings, ...next }; localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); }

  const fmt = (v) => new Intl.NumberFormat(settings.currencyLocale || 'de-DE', { style:'currency', currency: (settings.currencyLocale==='en-US'?'USD':'EUR') }).format(v||0);
  function factorForService(service){ return service === 'ON' ? (+settings.onVolFactor || 167) : (+settings.volumetricFactor || 150); }
  function chargeableVolWeight(len,wid,hei, factor){ const L=+len||0,B=+wid||0,H=+hei||0; const volM3=(L/100)*(B/100)*(H/100); const f=factor ?? (+settings.volumetricFactor||150); return volM3 * f; }
  function gurtmass(len,wid,hei){ const L=+len||0,B=+wid||0,H=+hei||0; return L + 2*B + 2*H; }

  function parsePkgBrackets(){ return (settings.pkgBrackets||'').split(',').map(s=>s.trim()).filter(Boolean).map(s=>{ const [m,p]=s.split(':').map(q=>q.trim()); return { max:+m, price:+p }; }).sort((a,b)=>a.max-b.max); }

  function pricePaketdienst(r){
    const brackets = parsePkgBrackets();
    const weightReal = Math.ceil(+r.weight || 0);
    const weightVol  = Math.ceil(chargeableVolWeight(r.len, r.wid, r.hei));
    const w = Math.max(weightReal, weightVol);
    let base = 0; for (const b of brackets){ if (w <= b.max){ base = b.price; break; } }
    if (base === 0 && brackets.length) base = brackets[brackets.length-1].price;
    let sur = 0;
    if (r.pkgPrivate) sur += +settings.pkgPrivate || 0;
    if (r.pkgIsland)  sur += +settings.pkgIsland  || 0;
    if (r.pkgBulky)   sur += +settings.pkgBulky   || 0;
    return Math.max(0, base + sur);
  }

  function priceON(r){
    const weightReal = Math.ceil(+r.weight || 0);
    const weightVol  = Math.ceil(chargeableVolWeight(r.len, r.wid, r.hei, +settings.onVolFactor || 167));
    const w = Math.max(weightReal, weightVol);
    let price = +settings.onBase || 0;
    const thr = +settings.onThreshold || 3;
    if (w > thr) price += (w - thr) * (+settings.onKgAbove4 || 0);
    if (r.onTime === 'BY12') price += +settings.onBy12 || 0;
    if (r.onTime === 'BY10') price += +settings.onBy10 || 0;
    if (r.onTime === 'BY9')  price += +settings.onBy9  || 0;
    if (r.onPrivate) price += +settings.onPrivate || 0;

    const L = +r.len || 0, W = +r.wid || 0, H = +r.hei || 0;
    const maxDim = Math.max(L, W, H);
    if (maxDim > 350) price += +settings.onXXXL || 0;
    else if (maxDim >= 300) price += +settings.onXXL || 0;
    else if (maxDim > 249)  price += +settings.onXL  || 0;

    const gm = gurtmass(r.len, r.wid, r.hei);
    if (gm > 500)      price += +settings.onGurt5 || 0;
    else if (gm > 400) price += +settings.onGurt4 || 0;
    else if (gm > 300) price += +settings.onGurt3 || 0;
    return Math.max(0, price);
  }

  const sgBrackets = [
    { max: 3,  price: 17.50 },{ max: 4,  price: 18.37 },{ max: 5,  price: 19.24 },
    { max: 6,  price: 20.11 },{ max: 7,  price: 20.98 },{ max: 8,  price: 21.85 },
    { max: 9,  price: 22.72 },{ max: 10, price: 23.59 },{ max: 11, price: 24.46 },
    { max: 12, price: 25.33 },{ max: 13, price: 26.20 },{ max: 14, price: 27.07 },
    { max: 15, price: 27.94 },{ max: 16, price: 28.81 },{ max: 17, price: 29.68 },
    { max: 18, price: 30.55 },{ max: 19, price: 31.42 },{ max: 20, price: 32.29 },
    { max: 21, price: 33.16 },{ max: 22, price: 34.03 },{ max: 23, price: 34.90 },
    { max: 24, price: 35.77 },{ max: 25, price: 36.64 },{ max: 26, price: 37.51 },
    { max: 27, price: 38.38 },{ max: 28, price: 39.25 },{ max: 29, price: 40.12 },
    { max: 30, price: 40.99 },{ max: 31, price: 41.86 },{ max: 32, price: 42.73 },
    { max: 33, price: 43.60 },{ max: 34, price: 44.47 },{ max: 35, price: 45.34 },
    { max: 36, price: 46.21 },{ max: 37, price: 47.08 },{ max: 38, price: 47.95 },
    { max: 39, price: 48.82 },{ max: 40, price: 49.69 },
  ];
  const sgRate40To100 = 0.87, sgRate100To300 = 0.77, sgRateAbove300 = 0.67;

  function priceSGPackage(r){
    const weightReal = +r.weight || 0;
    const weightVol  = chargeableVolWeight(r.len, r.wid, r.hei);
    const w = Math.max(weightReal, weightVol);
    if (w <= 0) return 0;
    let base = 0; for (const b of sgBrackets){ if (w <= b.max){ base = b.price; break; } }
    if (base === 0){
      const price40 = sgBrackets[sgBrackets.length-1].price;
      if (w <= 100) base = price40 + (w - 40) * sgRate40To100;
      else if (w <= 300) base = price40 + (100 - 40) * sgRate40To100 + (w - 100) * sgRate100To300;
      else base = price40 + (100 - 40) * sgRate40To100 + (300 - 100) * sgRate100To300 + (w - 300) * sgRateAbove300;
    }
    let timeMul = 0; if (r.sgTime === '24') timeMul = 0.35; else if (r.sgTime === 'M12') timeMul = 2.22; else if (r.sgTime === 'T10') timeMul = 4.72; else if (r.sgTime === 'T9') timeMul = 6.72;
    base += w * timeMul;
    let sur = 0; const L=+r.len||0,W=+r.wid||0,H=+r.hei||0; const maxDim = Math.max(L, W, H); const gm=gurtmass(r.len,r.wid,r.hei);
    if (r.sgNotBand) sur += +settings.sgNotBand || 0;
    if (r.sgNotStack) sur += +settings.sgNotStack || 0;
    if (r.sgSperrig) sur += +settings.sgSperrig || 0;
    if (r.sgPickup) sur += +settings.sgPickup || 0;
    if (r.sgPrivate) sur += +settings.sgPrivate || 0;
    if (r.sgAppointment) sur += +settings.sgAppointment || 0;
    if (maxDim > 350) sur += +settings.sgXXXL || 0; else if (maxDim >= 300) sur += +settings.sgXXL || 0; else if (maxDim > 249) sur += +settings.sgXL || 0;
    if (gm > 500) sur += +settings.sgGurt5 || 0; else if (gm > 400) sur += +settings.sgGurt4 || 0; else if (gm > 300) sur += +settings.sgGurt3 || 0;
    return Math.max(0, base + sur);
  }

  function priceSGPallet(r){
    const weightReal = +r.weight || 0;
    const weightVol  = chargeableVolWeight(r.len, r.wid, r.hei);
    const w = Math.max(weightReal, weightVol);
    if (w <= 0) return 0;
    let base; let inc = 0.41; const thr = 100;
    switch (r.sgTime){ case '24': base = 107.5; break; case 'M12': base = 142.5; break; case 'T10': base = 167.5; break; case 'T9': base = 187.5; break; default: base = 84; }
    if (w > thr) base = base + (w - thr) * inc;
    let sur = 0; const L=+r.len||0,W=+r.wid||0,H=+r.hei||0; const maxDim=Math.max(L,W,H); const gm=gurtmass(r.len,r.wid,r.hei);
    if (r.sgNotBand) sur += +settings.sgNotBand || 0;
    if (r.sgNotStack) sur += +settings.sgNotStack || 0;
    if (r.sgSperrig) sur += +settings.sgSperrig || 0;
    if (r.sgPickup) sur += +settings.sgPickup || 0;
    if (r.sgPrivate) sur += +settings.sgPrivate || 0;
    if (r.sgAppointment) sur += +settings.sgAppointment || 0;
    if (maxDim > 350) sur += +settings.sgXXXL || 0; else if (maxDim >= 300) sur += +settings.sgXXL || 0; else if (maxDim > 249) sur += +settings.sgXL || 0;
    if (gm > 500) sur += +settings.sgGurt5 || 0; else if (gm > 400) sur += +settings.sgGurt4 || 0; else if (gm > 300) sur += +settings.sgGurt3 || 0;
    return Math.max(0, base + sur);
  }

  function priceRow(r){ switch(r.service){ case 'PAKET': return pricePaketdienst(r); case 'ON': return priceON(r); case 'SG_P': return priceSGPackage(r); case 'SG_L': return priceSGPallet(r); default: return 0; } }

  function fullTotals(r){
    const net = priceRow(r);
    const fuel = net * ((+settings.fuelPercent || 0) / 100);
    const toll = (r.service==='ON') ? 0 : net * ((+settings.tollPercent || 0)/100);
    const vat = (net + fuel + toll) * ((+settings.vatPercent || 0)/100);
    const gross = net + fuel + toll + vat;
    const margin = (+settings.profitMargin || 15) / 100;
    const sellNet = net * (1 + margin);
    return { net, fuel, toll, vat, gross, sellNet, fmt };
  }

  window.KEPCalc = { settings, saveSettings, fmt, factorForService, chargeableVolWeight, gurtmass, priceRow, pricePaketdienst, priceON, priceSGPackage, priceSGPallet, fullTotals };
})();