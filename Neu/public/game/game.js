/* ==========================================================================
   TRANSMAX TYCOON – Logistik-Imperium
   Vanilla JS, keine Abhängigkeiten. Speicherstand: localStorage.
   Balance-Werte stehen gesammelt in CFG / VEHICLES / CITIES / UPGRADES.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- Config */

  const SAVE_KEY = 'transmax_tycoon_v1';
  const TICK_MS = 200;

  const CFG = {
    startCash: 1000,
    startDrivers: 2,
    hourSec: 30,        // 1 Spielstunde Fahrzeit = 30 Sekunden Echtzeit
    queueBase: 5,       // Auftrags-Slots zu Beginn
    spawnBase: 4.0,     // Sekunden zwischen neuen Aufträgen
    expiryBase: 110,    // Sekunden bis ein Auftrag verfällt
    driverWage: 18,     // € pro Minute je Fahrer (steigt mit Level)
    upkeepRate: 0.003,  // € pro Minute je € Fahrzeugwert
    payDist: 3.4,       // € je km
    payWeight: 1.35,    // € je kg
    xpPerEuro: 0.2,
    fleetLimit: 240,
    expressChance: 0.12,
    expressPay: 2.2,
    eventEvery: 95,     // Sekunden zwischen Zufallsereignissen
    ipoRequirement: 25e6
  };

  const VEHICLES = [
    { id:'bike',     name:'Fahrradkurier',    icon:'🚲', cost:250,     speed:18,  cap:25,      lvl:1  },
    { id:'scooter',  name:'E-Roller',         icon:'🛵', cost:1400,    speed:32,  cap:70,      lvl:2  },
    { id:'kombi',    name:'Kombi',            icon:'🚗', cost:7500,    speed:65,  cap:450,     lvl:4  },
    { id:'sprinter', name:'Sprinter',         icon:'🚐', cost:32000,   speed:78,  cap:1500,    lvl:6  },
    { id:'lkw',      name:'LKW 7,5 t',        icon:'🚚', cost:150000,  speed:82,  cap:5000,    lvl:9  },
    { id:'sattel',   name:'Sattelzug',        icon:'🚛', cost:800000,  speed:86,  cap:24000,   lvl:12 },
    { id:'zug',      name:'Güterzug',         icon:'🚂', cost:7.5e6,   speed:110, cap:130000,  lvl:16 },
    { id:'plane',    name:'Frachtflieger',    icon:'✈️', cost:65e6,    speed:720, cap:95000,   lvl:20 },
    { id:'ship',     name:'Containerschiff',  icon:'🚢', cost:800e6,   speed:48,  cap:2.6e6,   lvl:25 }
  ];
  const VEH = Object.fromEntries(VEHICLES.map(v => [v.id, v]));

  // Wichtig: Das Mindestgewicht einer Stadt muss von der jeweils vorherigen
  // Fahrzeugklasse noch tragbar sein – sonst blockiert man sich mit einem
  // zu früh gekauften Standort selbst.
  const CITIES = [
    { id:'berlin',    name:'Berlin',    icon:'🐻', cost:0,      dist:[3,16],       w:[5,60],           mult:1      },
    { id:'hamburg',   name:'Hamburg',   icon:'⚓', cost:9000,   dist:[90,320],     w:[40,1200],        mult:3.2    },
    { id:'muenchen',  name:'München',   icon:'🥨', cost:70000,  dist:[280,700],    w:[300,4500],       mult:11     },
    { id:'frankfurt', name:'Frankfurt', icon:'🏦', cost:550000, dist:[200,620],    w:[900,9000],       mult:42     },
    { id:'amsterdam', name:'Amsterdam', icon:'🌷', cost:4e6,    dist:[400,950],    w:[2500,22000],     mult:170    },
    { id:'wien',      name:'Wien',      icon:'🎻', cost:40e6,   dist:[500,1150],   w:[8000,60000],     mult:750    },
    { id:'paris',     name:'Paris',     icon:'🗼', cost:300e6,  dist:[700,1500],   w:[18000,150000],   mult:3400   },
    { id:'warschau',  name:'Warschau',  icon:'🏰', cost:2.5e9,  dist:[800,1800],   w:[50000,420000],   mult:16000  },
    { id:'madrid',    name:'Madrid',    icon:'☀️', cost:20e9,   dist:[1200,2600],  w:[120000,1.2e6],   mult:80000  },
    { id:'istanbul',  name:'Istanbul',  icon:'🕌', cost:180e9,  dist:[1800,3400],  w:[400000,2.6e6],   mult:450000 }
  ];
  const CITY = Object.fromEntries(CITIES.map(c => [c.id, c]));

  const UPGRADES = [
    { id:'nav',       name:'Navigations-KI',  icon:'🧭', max:25, base:900,   growth:1.36,
      desc:l => `+${(8*l)}% Tempo der gesamten Flotte`,      next:l => `+8% Tempo (dann +${8*(l+1)}%)` },
    { id:'telematik', name:'Telematik',       icon:'📡', max:25, base:1800,  growth:1.40,
      desc:l => `+${(7*l)}% Erlös pro Auftrag`,               next:l => `+7% Erlös (dann +${7*(l+1)}%)` },
    { id:'marketing', name:'Marketing',       icon:'📣', max:25, base:1400,  growth:1.38,
      desc:l => `+${(15*l)}% Auftragseingang`,                next:l => `+15% Auftragseingang` },
    { id:'werkstatt', name:'Werkstatt',       icon:'🔧', max:20, base:2500,  growth:1.42,
      desc:l => `−${Math.round(workshopCut(l)*100)}% Fixkosten`, next:l => `weniger Unterhalt & Löhne` },
    { id:'hub',       name:'Hub-Ausbau',      icon:'🏭', max:12, base:4000,  growth:1.7,
      desc:l => `+${l} Auftrags-Slots (${CFG.queueBase + l} gesamt)`, next:l => `+1 Auftrags-Slot` },
    { id:'dispatch',  name:'Auto-Disposition',icon:'🤖', max:5,  base:12000, growth:4.0,
      desc:l => l ? `automatisch, Stufe ${l}/5 · +${l*8}% Offline-Ertrag` : 'noch nicht freigeschaltet',
      next:l => l ? 'schnellere Zuweisung' : 'Aufträge automatisch zuweisen' },
    { id:'nacht',     name:'Nachtschicht',    icon:'🌙', max:8,  base:20000, growth:2.1,
      desc:l => `Offline-Ertrag bis ${4 + l*2} h`,            next:l => `+2 h Offline-Zeit` }
  ];
  const UPG = Object.fromEntries(UPGRADES.map(u => [u.id, u]));

  const ACHIEVEMENTS = [
    { id:'first',   name:'Erste Lieferung',    icon:'📦', desc:'Liefere deinen ersten Auftrag aus.',  test:s => s.stats.delivered >= 1,      reward:250 },
    { id:'d100',    name:'Hundertfach',        icon:'💯', desc:'100 Aufträge ausgeliefert.',          test:s => s.stats.delivered >= 100,    reward:5000 },
    { id:'d1000',   name:'Logistik-Maschine',  icon:'⚙️', desc:'1.000 Aufträge ausgeliefert.',        test:s => s.stats.delivered >= 1000,   reward:250000 },
    { id:'fleet10', name:'Kleine Flotte',      icon:'🚚', desc:'10 Fahrzeuge im Fuhrpark.',           test:s => s.fleet.length >= 10,        reward:3000 },
    { id:'fleet50', name:'Fuhrpark-König',     icon:'👑', desc:'50 Fahrzeuge im Fuhrpark.',           test:s => s.fleet.length >= 50,        reward:200000 },
    { id:'city3',   name:'Drei Standorte',     icon:'🗺️', desc:'3 Städte freigeschaltet.',            test:s => s.cities.length >= 3,        reward:20000 },
    { id:'city6',   name:'Europa-Netz',        icon:'🇪🇺', desc:'6 Städte freigeschaltet.',            test:s => s.cities.length >= 6,        reward:5e6 },
    { id:'cash1m',  name:'Erste Million',      icon:'💰', desc:'1 Mio. € Gesamtumsatz.',              test:s => s.lifetime >= 1e6,           reward:50000 },
    { id:'cash1b',  name:'Milliardär',         icon:'💎', desc:'1 Mrd. € Gesamtumsatz.',              test:s => s.lifetime >= 1e9,           reward:25e6 },
    { id:'rep100',  name:'Makellos',           icon:'⭐', desc:'Reputation auf 100.',                 test:s => s.rep >= 99.9,               reward:25000 },
    { id:'plane',   name:'Luftfracht',         icon:'✈️', desc:'Einen Frachtflieger kaufen.',         test:s => s.fleet.some(f => f.t === 'plane'), reward:5e6 },
    { id:'ipo1',    name:'Börsengang',         icon:'📈', desc:'Erstes IPO durchgeführt.',            test:s => s.ipos >= 1,                 reward:0 }
  ];

  /* --------------------------------------------------------------- Helpers */

  const UNITS = ['', 'Tsd', 'Mio', 'Mrd', 'Bio', 'Brd', 'Trl'];
  function fmt(n) {
    if (!isFinite(n)) return '∞';
    const neg = n < 0; n = Math.abs(n);
    if (n < 100000) return (neg ? '-' : '') + Math.round(n).toLocaleString('de-DE');
    let i = 0;
    while (n >= 1000 && i < UNITS.length - 1) { n /= 1000; i++; }
    return (neg ? '-' : '') + n.toFixed(n < 10 ? 2 : n < 100 ? 1 : 0).replace('.', ',') + ' ' + UNITS[i];
  }
  const money = n => fmt(n) + ' €';
  function kg(n) { return n >= 1000 ? fmt(n / 1000) + ' t' : Math.round(n) + ' kg'; }
  function secs(s) {
    s = Math.max(0, Math.ceil(s));
    if (s < 60) return s + 's';
    const m = Math.floor(s / 60);
    if (m < 60) return m + 'm ' + String(s % 60).padStart(2, '0') + 's';
    const h = Math.floor(m / 60);
    return h + 'h ' + String(m % 60).padStart(2, '0') + 'm';
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rndi = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
  const now = () => Date.now();
  function workshopCut(l) { return 1 - Math.pow(0.94, l); } // asymptotisch max. ~70 %

  /* ----------------------------------------------------------------- State */

  function freshState() {
    return {
      v: 1,
      cash: CFG.startCash,
      lifetime: 0,
      xp: 0,
      level: 1,
      rep: 60,
      shares: 0,
      ipos: 0,
      drivers: CFG.startDrivers,
      fleet: [],                 // {i, t, since}
      orders: [],                // {i, from, to, dist, w, pay, exp, until}
      active: [],                // {i, oid, veh, from, to, pay, exp, start, end}
      cities: ['berlin'],
      up: Object.fromEntries(UPGRADES.map(u => [u.id, 0])),
      autoOn: true,
      stats: { delivered: 0, expired: 0, earned: 0, spent: 0, bestPay: 0, playTime: 0 },
      ach: [],
      log: [],
      mods: { fuelUntil: 0, boostUntil: 0 },
      ema: 0,
      seq: 1,
      lastTick: now(),
      lastSave: now(),
      nextSpawn: 0,
      nextEvent: now() + CFG.eventEvery * 1000,
      sound: true
    };
  }

  let S = freshState();
  let tab = 'zentrale';
  let sheetView = null;      // {type, ...} – damit das Sheet mit-aktualisiert
  let winAcc = 0, winTime = 0;   // gleitendes Fenster für €/min

  function save() {
    S.lastSave = now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* Speicher voll / privat */ }
  }
  function load() {
    let raw = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { return false; }
    if (!raw) return false;
    try {
      const d = JSON.parse(raw);
      const base = freshState();
      S = Object.assign(base, d);
      S.up = Object.assign(base.up, d.up || {});
      S.stats = Object.assign(base.stats, d.stats || {});
      S.mods = Object.assign(base.mods, d.mods || {});
      S.fleet = Array.isArray(d.fleet) ? d.fleet.filter(f => VEH[f.t]) : [];
      S.cities = Array.isArray(d.cities) && d.cities.length ? d.cities.filter(c => CITY[c]) : ['berlin'];
      S.orders = []; // Warteschlange nicht konservieren – wird neu befüllt
      S.active = Array.isArray(d.active) ? d.active : [];
      return true;
    } catch (e) { return false; }
  }

  /* ------------------------------------------------------------ Multiplier */

  const repMult   = () => 0.7 + (S.rep / 100) * 0.6;
  const cityMult  = () => 1 + (S.cities.length - 1) * 0.05;
  const shareMult = () => 1 + S.shares * 0.03;
  const lvlMult   = () => 1 + (S.level - 1) * 0.01;
  const boost     = () => (now() < S.mods.boostUntil ? 2 : 1);

  function incomeMult() {
    return (1 + 0.07 * S.up.telematik) * repMult() * cityMult() * shareMult() * lvlMult() * boost();
  }
  function speedMult() {
    return (1 + 0.08 * S.up.nav) * (1 + 0.01 * S.shares);
  }
  const queueMax  = () => CFG.queueBase + S.up.hub;
  const spawnRate = () => CFG.spawnBase / (1 + 0.15 * S.up.marketing);
  const offlineCapH = () => 4 + S.up.nacht * 2;

  const wagePerDriver = () => CFG.driverWage * (1 + S.level * 0.12);
  function fixedCostPerMin() {
    let veh = 0;
    for (const f of S.fleet) veh += VEH[f.t].cost * CFG.upkeepRate;
    const wages = S.drivers * wagePerDriver();
    const fuel = now() < S.mods.fuelUntil ? 1.6 : 1;
    return (veh * fuel + wages) * (1 - workshopCut(S.up.werkstatt));
  }
  const driverCost = () => Math.floor(350 * Math.pow(1.42, S.drivers - 1));
  function vehicleCost(t) {
    const owned = S.fleet.filter(f => f.t === t).length;
    return Math.floor(VEH[t].cost * Math.pow(1.14, owned));
  }
  const upgradeCost = u => Math.floor(u.base * Math.pow(u.growth, S.up[u.id]));
  const xpNeed = l => Math.floor(80 * Math.pow(2.05, l));

  /* ------------------------------------------------------------- Aufträge */

  const fleetMaxCap = () => S.fleet.length ? Math.max.apply(null, S.fleet.map(f => VEH[f.t].cap)) : VEH.bike.cap;

  function cityWeightedPick() {
    const all = S.cities.map(id => CITY[id]);
    // Nur Städte, deren leichteste Sendung die Flotte überhaupt tragen kann –
    // sonst kann man sich mit einem zu frühen Standort selbst blockieren.
    const cap = fleetMaxCap();
    let list = all.filter(c => c.w[0] <= cap);
    if (!list.length) list = [all[0]];
    // spätere Städte bevorzugt – Fortschritt soll sich lohnen
    const weights = list.map(c => Math.pow(1.8, all.indexOf(c)));
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < list.length; i++) { r -= weights[i]; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }

  // Ziele passend zur Entfernung – „Berlin → Lissabon, 4 km“ soll es nicht geben
  const DEST_NAH  = ['Mitte','Altstadt','Hafen','Messegelände','Gewerbepark','Klinikum','Flughafen',
                     'Bahnhof','Industriegebiet','Uni-Campus','Einkaufszentrum','Logistikzentrum'];
  const DEST_LAND = ['Leipzig','Köln','Dresden','Bremen','Hannover','Nürnberg','Stuttgart','Rostock','Kiel','Essen','Erfurt','Kassel'];
  const DEST_EU   = ['Prag','Zürich','Brüssel','Kopenhagen','Wien','Amsterdam','Straßburg','Posen','Mailand','Lyon'];
  const DEST_FERN = ['Lissabon','Oslo','Athen','Helsinki','Madrid','Bukarest','Dublin','Istanbul','Reykjavík'];
  function destFor(dist) {
    if (dist < 30) return pick(DEST_NAH);
    if (dist < 400) return pick(DEST_LAND);
    if (dist < 1200) return pick(DEST_EU);
    return pick(DEST_FERN);
  }

  function makeOrder(premium) {
    const c = cityWeightedPick();
    const dist = Math.round(rnd(c.dist[0], c.dist[1]));
    let w = Math.round(rnd(c.w[0], c.w[1]));
    // Zu schwere Sendungen nur zur Hälfte durchlassen: es soll reizen,
    // größere Fahrzeuge zu kaufen, aber nicht die Warteschlange verstopfen.
    const cap = fleetMaxCap();
    if (w > cap && Math.random() < 0.6) w = Math.max(c.w[0], Math.round(cap * rnd(0.55, 1)));
    const express = premium ? true : Math.random() < CFG.expressChance;
    let pay = (dist * CFG.payDist + w * CFG.payWeight) * c.mult * incomeMult();
    if (express) pay *= CFG.expressPay;
    if (premium) pay *= 4;
    return {
      i: S.seq++,
      from: c.name, fico: c.icon,
      to: destFor(dist),
      dist, w,
      pay: Math.round(pay),
      exp: express,
      prem: !!premium,
      until: now() + (express ? CFG.expiryBase * 0.6 : CFG.expiryBase) * 1000
    };
  }

  function spawnTick(dt) {
    S.nextSpawn -= dt;
    if (S.nextSpawn > 0) return;
    S.nextSpawn = spawnRate() * rnd(0.7, 1.3);
    if (S.orders.length >= queueMax()) return;
    S.orders.push(makeOrder(false));
  }

  /* ------------------------------------------------------------- Disponieren */

  const busyVehicles = () => new Set(S.active.map(a => a.veh));
  function freeVehicles() {
    const busy = busyVehicles();
    return S.fleet.filter(f => !busy.has(f.i));
  }
  const driversFree = () => S.drivers - S.active.length;

  function travelSecs(dist, t) {
    return (dist / (VEH[t].speed * speedMult())) * CFG.hourSec;
  }

  // pool: vorberechnete Liste freier Fahrzeuge (spart Arbeit bei großen Flotten)
  function eligible(order, pool) {
    return (pool || freeVehicles())
      .filter(f => VEH[f.t].cap >= order.w)
      .sort((a, b) => travelSecs(order.dist, a.t) - travelSecs(order.dist, b.t));
  }

  function dispatch(orderId, vehId) {
    const oi = S.orders.findIndex(o => o.i === orderId);
    if (oi < 0) return false;
    const o = S.orders[oi];
    if (driversFree() <= 0) { toast('Kein Fahrer verfügbar – stelle jemanden ein!', 'bad'); return false; }
    const v = S.fleet.find(f => f.i === vehId);
    if (!v) return false;
    if (busyVehicles().has(v.i)) return false;
    if (VEH[v.t].cap < o.w) { toast('Ladekapazität zu klein.', 'bad'); return false; }

    const dur = travelSecs(o.dist, v.t) * 1000;
    S.orders.splice(oi, 1);
    S.active.push({
      i: S.seq++, oid: o.i, veh: v.i, vt: v.t,
      from: o.from, to: o.to, dist: o.dist, w: o.w,
      pay: o.pay, exp: o.exp, prem: o.prem,
      start: now(), end: now() + dur
    });
    return true;
  }

  function autoDispatch() {
    if (!S.up.dispatch || !S.autoOn) return;
    let pool = freeVehicles();
    let guard = 8 + S.up.dispatch * 4;
    while (guard-- > 0) {
      if (driversFree() <= 0 || !S.orders.length || !pool.length) return;
      // bester Ertrag pro Sekunde zuerst
      let best = null;
      for (const o of S.orders) {
        const cands = eligible(o, pool);
        if (!cands.length) continue;
        const v = cands[0];
        const rate = o.pay / travelSecs(o.dist, v.t);
        if (!best || rate > best.rate) best = { o, v, rate };
      }
      if (!best || !dispatch(best.o.i, best.v.i)) return;
      pool = pool.filter(f => f.i !== best.v.i);
    }
  }

  function completeDeliveries() {
    const t = now();
    for (let i = S.active.length - 1; i >= 0; i--) {
      const a = S.active[i];
      if (t < a.end) continue;
      S.active.splice(i, 1);
      earn(a.pay);
      S.stats.delivered++;
      S.stats.bestPay = Math.max(S.stats.bestPay, a.pay);
      S.rep = clamp(S.rep + (a.exp ? 0.3 : 0.15), 0, 100);
      addXp(a.pay * CFG.xpPerEuro);
      logLine(`${VEH[a.vt].icon} ${a.from} → ${a.to} zugestellt · +${money(a.pay)}`);
    }
  }

  function expireOrders() {
    const t = now();
    for (let i = S.orders.length - 1; i >= 0; i--) {
      if (t < S.orders[i].until) continue;
      const o = S.orders.splice(i, 1)[0];
      S.stats.expired++;
      // Fair bleiben: Reputation nur verlieren, wenn der Auftrag tatsächlich
      // zustellbar gewesen wäre (freies Fahrzeug mit Kapazität + freier Fahrer).
      const machbar = driversFree() > 0 && freeVehicles().some(f => VEH[f.t].cap >= o.w);
      if (machbar) {
        S.rep = clamp(S.rep - (o.exp ? 0.7 : 0.3), 0, 100);
        logLine(`⌛ ${o.from} → ${o.to} verfallen · Reputation −`);
      } else {
        logLine(`↩️ ${o.from} → ${o.to} abgelehnt – keine Kapazität`);
      }
    }
  }

  /* ------------------------------------------------------------ Fortschritt */

  function earn(v) {
    S.cash += v;
    S.lifetime += v;
    S.stats.earned += v;
    winAcc += v;
  }
  function spend(v) {
    if (S.cash < v) return false;
    S.cash -= v;
    S.stats.spent += v;
    return true;
  }
  function addXp(v) {
    S.xp += v;
    while (S.xp >= xpNeed(S.level)) {
      S.xp -= xpNeed(S.level);
      S.level++;
      const unlocked = VEHICLES.filter(x => x.lvl === S.level);
      toast(`⬆️ Level ${S.level}!` + (unlocked.length ? ` ${unlocked[0].icon} ${unlocked[0].name} freigeschaltet` : ''), 'good');
      logLine(`⬆️ Aufstieg auf Level ${S.level}`);
      beep(660, 0.08);
    }
  }
  function logLine(txt) {
    const d = new Date();
    S.log.unshift({ t: `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`, m: txt });
    if (S.log.length > 40) S.log.length = 40;
  }

  function checkAchievements() {
    for (const a of ACHIEVEMENTS) {
      if (S.ach.includes(a.id)) continue;
      if (!a.test(S)) continue;
      S.ach.push(a.id);
      if (a.reward) earn(a.reward);
      toast(`🏆 ${a.name}` + (a.reward ? ` · +${money(a.reward)}` : ''), 'good');
      logLine(`🏆 Erfolg freigeschaltet: ${a.name}`);
      beep(880, 0.09);
    }
  }

  /* ---------------------------------------------------------- Zufallsevents */

  const EVENTS = [
    { id:'stau', txt:'🚧 Stau auf der A2 – alle laufenden Touren verzögern sich.', run() {
        for (const a of S.active) a.end += (a.end - now()) * 0.2;
      } },
    { id:'diesel', txt:'⛽ Dieselpreis-Schock – 60 s lang 60 % höhere Fixkosten.', run() {
        S.mods.fuelUntil = now() + 60000;
      } },
    { id:'gross', txt:'🎯 Großkunde meldet sich – Sonderauftrag in der Liste!', run() {
        if (S.orders.length >= queueMax()) S.orders.pop();
        S.orders.unshift(makeOrder(true));
      } },
    { id:'presse', txt:'📰 Gute Presse – Reputation steigt deutlich.', run() {
        S.rep = clamp(S.rep + 6, 0, 100);
      } },
    { id:'boost', txt:'🔥 Hochsaison! 45 s lang doppelte Erlöse.', run() {
        S.mods.boostUntil = now() + 45000;
      } }
  ];

  function eventTick() {
    if (now() < S.nextEvent) return;
    S.nextEvent = now() + CFG.eventEvery * rnd(0.75, 1.4) * 1000;
    if (S.stats.delivered < 5) return;
    const e = pick(EVENTS);
    e.run();
    toast(e.txt, 'info');
    logLine(e.txt);
  }

  /* --------------------------------------------------------------- Offline */

  function offlineEarnings(gone) {
    if (!(gone > 0)) return;
    if (gone < 60 || S.ema <= 0) return;
    const cap = offlineCapH() * 3600;
    const t = Math.min(gone, cap);
    const eff = S.up.dispatch ? 0.35 + 0.08 * S.up.dispatch : 0.12;
    const gain = Math.floor(S.ema * t * eff);
    if (gain <= 0) return;
    earn(gain);
    const dLost = Math.max(0, gone - cap);
    openSheet(`
      <div class="grab"></div>
      <h3>🌙 Willkommen zurück!</h3>
      <p class="muted small">Deine Flotte war <b>${secs(t)}</b> ohne dich unterwegs
      ${dLost > 60 ? `<br><span class="tiny">(${secs(dLost)} gingen verloren – erweitere die Nachtschicht)</span>` : ''}</p>
      <div class="card mt10 row between"><span>Offline-Ertrag</span><span class="pay">+${money(gain)}</span></div>
      <button class="btn primary block mt10" data-act="close-sheet">Weiter geht's</button>
    `);
    logLine(`🌙 Offline-Ertrag: +${money(gain)}`);
  }

  /* ------------------------------------------------------------------ Tick */

  function tick() {
    const t = now();
    let dt = (t - S.lastTick) / 1000;
    S.lastTick = t;
    if (dt < 0) dt = 0;
    if (dt > 5) dt = 5;                 // Tab war inaktiv – Offline regelt den Rest
    S.stats.playTime += dt;

    // Fixkosten
    const cost = fixedCostPerMin() / 60 * dt;
    if (cost > 0) {
      if (S.cash >= cost) { S.cash -= cost; S.stats.spent += cost; }
      // Zahlungsunfähig: Reputation leidet, aber nur bis 25 – kein unrettbarer Ruin
      else { S.cash = 0; S.rep = clamp(S.rep - 0.15 * dt, 25, 100); }
    }

    spawnTick(dt);
    expireOrders();
    autoDispatch();
    completeDeliveries();
    eventTick();
    checkAchievements();

    // gleitender Durchschnitt für €/min & Offline-Ertrag
    winTime += dt;
    if (winTime >= 15) {
      const rate = winAcc / winTime;
      S.ema = S.ema ? S.ema * 0.8 + rate * 0.2 : rate;
      winAcc = 0; winTime = 0;
    }
  }

  /* ------------------------------------------------------------------- HUD */

  const $ = id => document.getElementById(id);

  function renderHud() {
    $('hudCash').textContent = money(Math.floor(S.cash));
    const net = S.ema * 60 - fixedCostPerMin();
    $('hudRate').textContent = (net >= 0 ? '+' : '') + fmt(net) + ' €/min';
    $('hudRate').style.color = net >= 0 ? 'var(--acc2)' : 'var(--danger)';
    $('hudRep').textContent = '⭐ ' + S.rep.toFixed(0);
    $('hudShares').textContent = '📈 ' + fmt(S.shares);
    $('hudLevel').textContent = 'Lv ' + S.level;
    const need = xpNeed(S.level);
    $('hudXp').style.width = clamp((S.xp / need) * 100, 0, 100) + '%';
    $('hudXpTxt').textContent = fmt(S.xp) + ' / ' + fmt(need);
    const dot = $('tabDot');
    dot.hidden = !(S.orders.length && driversFree() > 0);
  }

  /* ------------------------------------------------------------- Rendering */

  function progressBar(pct, warn) {
    return `<div class="bar ${warn ? 'warn' : ''}"><i style="width:${clamp(pct,0,100)}%"></i></div>`;
  }

  function viewZentrale() {
    const net = S.ema * 60 - fixedCostPerMin();
    let h = `
    <div class="kpis">
      <div class="kpi"><div class="k">Umsatz gesamt</div><div class="v">${money(S.lifetime)}</div></div>
      <div class="kpi"><div class="k">Netto / Minute</div><div class="v ${net>=0?'green':'red'}">${fmt(net)} €</div></div>
      <div class="kpi"><div class="k">Fahrzeuge</div><div class="v">${S.fleet.length}</div></div>
      <div class="kpi"><div class="k">Fahrer frei</div><div class="v">${driversFree()} / ${S.drivers}</div></div>
    </div>`;

    if (S.cash < 1 && fixedCostPerMin() > 0) {
      h += `<div class="card mt10" style="border-color:#f24b72">
        <div class="b red">⚠️ Zahlungsunfähig</div>
        <div class="small muted mt6">Die Fixkosten übersteigen deine Einnahmen. Verkaufe Fahrzeuge,
        entlasse Fahrer oder liefere schnell ein paar Aufträge aus.</div>
        <div class="btnrow mt10">
          <button class="btn sm ghost" data-act="tab" data-tab="flotte">Flotte anpassen</button>
          <button class="btn sm primary" data-act="tab" data-tab="auftraege">Aufträge</button>
        </div>
      </div>`;
    }

    if (!S.fleet.length) {
      h += `<div class="card mt10">
        <div class="b">👋 Willkommen bei Transmax!</div>
        <p class="small muted mt6">Kaufe dein erstes Fahrzeug im Reiter <b>Flotte</b>, nimm dann im Reiter
        <b>Aufträge</b> eine Sendung an und weise sie zu. Jede Zustellung bringt Geld, XP und Reputation.</p>
        <button class="btn primary block mt10" data-act="tab" data-tab="flotte">🚲 Erstes Fahrzeug kaufen</button>
      </div>`;
    }

    h += `<div class="section-title">Laufende Touren <span>${S.active.length}</span></div>`;
    if (!S.active.length) {
      h += `<div class="empty">Keine Tour unterwegs.<br><span class="small">Weise im Reiter „Aufträge" eine Sendung zu.</span></div>`;
    } else {
      const shown = S.active.slice().sort((a, b) => a.end - b.end).slice(0, 8);
      for (const a of shown) {
        const pct = ((now() - a.start) / (a.end - a.start)) * 100;
        h += `<div class="card tight">
          <div class="row between">
            <div class="grow">
              <div class="route ellipsis">${VEH[a.vt].icon} ${esc(a.from)} → ${esc(a.to)}</div>
              <div class="meta">${a.dist} km · ${kg(a.w)} ${a.exp ? '· <span class="gold">Express</span>' : ''}</div>
            </div>
            <div class="col right">
              <span class="pay">${money(a.pay)}</span>
              <span class="tiny muted">${secs((a.end - now()) / 1000)}</span>
            </div>
          </div>
          <div class="mt6">${progressBar(pct)}</div>
        </div>`;
      }
      if (S.active.length > shown.length)
        h += `<div class="tiny muted right">… und ${S.active.length - shown.length} weitere</div>`;
    }

    if (S.up.dispatch) {
      h += `<div class="card row between mt10">
        <div><div class="b">🤖 Auto-Disposition</div><div class="tiny muted">Stufe ${S.up.dispatch}/5 · weist Aufträge selbstständig zu</div></div>
        <button class="btn sm ${S.autoOn ? 'green' : 'ghost'}" data-act="toggle-auto">${S.autoOn ? 'AN' : 'AUS'}</button>
      </div>`;
    }

    h += `<div class="section-title">Live-Ticker</div><div class="card ticker">`;
    h += S.log.length
      ? S.log.map(l => `<div class="tick"><span class="t">${l.t}</span><span class="grow">${l.m}</span></div>`).join('')
      : `<div class="muted small">Noch keine Ereignisse.</div>`;
    h += `</div>`;
    return h;
  }

  function viewAuftraege() {
    const free = driversFree();
    const pool = freeVehicles();
    let h = `<div class="card tight row between">
      <div class="small"><b>${S.orders.length}/${queueMax()}</b> Aufträge · <b>${free}</b> Fahrer frei</div>
      <button class="btn sm primary" data-act="dispatch-all" ${(!S.orders.length || free <= 0) ? 'disabled' : ''}>⚡ Alle zuweisen</button>
    </div>`;

    if (free <= 0 && S.fleet.length) {
      h += `<div class="card tight row between">
        <div class="small">🚦 Alle <b>${S.drivers}</b> Fahrer sind unterwegs – mehr Fahrer = mehr Touren gleichzeitig.</div>
        <button class="btn sm green" data-act="hire" ${S.cash < driverCost() ? 'disabled' : ''}>+1 · ${money(driverCost())}</button>
      </div>`;
    }

    if (!S.orders.length) {
      h += `<div class="empty mt10">Warteschlange leer.<br><span class="small">Neue Aufträge treffen alle ${spawnRate().toFixed(1)} s ein – <b>Marketing</b> beschleunigt das.</span></div>`;
      return h;
    }

    for (const o of S.orders.slice().sort((a, b) => b.pay - a.pay)) {
      const cands = eligible(o, pool);
      const left = (o.until - now()) / 1000;
      const lifePct = (left / ((o.exp ? CFG.expiryBase * 0.6 : CFG.expiryBase))) * 100;
      const eta = cands.length ? travelSecs(o.dist, cands[0].t) : null;
      h += `<div class="card">
        <div class="row between">
          <div class="grow">
            <div class="route ellipsis">${o.fico} ${esc(o.from)} → ${esc(o.to)}</div>
            <div class="meta">${o.dist} km · ${kg(o.w)}${eta ? ' · ETA ' + secs(eta) : ''}</div>
          </div>
          <div class="col right">
            <span class="pay">${money(o.pay)}</span>
            <span class="tiny muted">läuft ab in ${secs(left)}</span>
          </div>
        </div>
        <div class="row wrap mt6" style="gap:6px">
          ${o.prem ? '<span class="tag exp">🎯 Großkunde</span>' : ''}
          ${o.exp ? '<span class="tag exp">⚡ Express</span>' : ''}
          ${!cands.length ? `<span class="tag">${S.fleet.some(f => VEH[f.t].cap >= o.w) ? 'kein Fahrzeug frei' : 'zu schwer für deine Flotte'}</span>` : ''}
        </div>
        <div class="mt6">${progressBar(lifePct, lifePct < 35)}</div>
        <div class="btnrow mt10">
          <button class="btn green" data-act="quick" data-id="${o.i}" ${(!cands.length || free <= 0) ? 'disabled' : ''}>
            ${cands.length ? VEH[cands[0].t].icon + ' Sofort losschicken' : 'nicht zustellbar'}
          </button>
          <button class="btn sm ghost" style="flex:0 0 44px" data-act="choose" data-id="${o.i}" ${!cands.length ? 'disabled' : ''}>⋯</button>
        </div>
      </div>`;
    }
    return h;
  }

  function viewFlotte() {
    const busy = busyVehicles();
    let h = `<div class="card tight">
      <div class="row between">
        <div><div class="b">👷 Fahrer</div><div class="tiny muted">${S.drivers} angestellt · ${driversFree()} frei · ${money(S.drivers * wagePerDriver())}/min Lohn</div></div>
        <button class="btn sm primary" data-act="hire" ${S.cash < driverCost() ? 'disabled' : ''}>+1 · ${money(driverCost())}</button>
      </div>
      ${S.drivers > 1 ? `<button class="btn sm ghost block mt6" data-act="fire">Fahrer entlassen</button>` : ''}
    </div>`;

    h += `<div class="section-title">Fuhrpark <span>${S.fleet.length}/${CFG.fleetLimit}</span></div>`;
    if (!S.fleet.length) {
      h += `<div class="empty">Noch keine Fahrzeuge.</div>`;
    } else {
      for (const v of VEHICLES) {
        const mine = S.fleet.filter(f => f.t === v.id);
        if (!mine.length) continue;
        const onTour = mine.filter(f => busy.has(f.i)).length;
        h += `<div class="card tight shopitem">
          <div class="veh-ico">${v.icon}</div>
          <div class="grow">
            <div class="b">${v.name} <span class="muted">×${mine.length}</span></div>
            <div class="stats">
              <span>🏃 ${Math.round(v.speed * speedMult())} km/h</span>
              <span>📦 ${kg(v.cap)}</span>
              <span>💸 ${money(v.cost * CFG.upkeepRate * mine.length)}/min</span>
            </div>
          </div>
          <div class="col right">
            <span class="tag ${onTour ? 'busy' : 'new'}">${onTour ? onTour + ' unterwegs' : 'bereit'}</span>
            <button class="btn sm ghost mt6" data-act="sell" data-t="${v.id}">verkaufen</button>
          </div>
        </div>`;
      }
    }

    h += `<div class="section-title">Fahrzeughandel</div>`;
    for (const v of VEHICLES) {
      const locked = S.level < v.lvl;
      const c = vehicleCost(v.id);
      h += `<div class="card tight shopitem ${locked ? 'locked' : ''}">
        <div class="veh-ico">${locked ? '🔒' : v.icon}</div>
        <div class="grow">
          <div class="b">${v.name}</div>
          <div class="stats">
            <span>🏃 ${v.speed} km/h</span>
            <span>📦 ${kg(v.cap)}</span>
            <span>💸 ${money(v.cost * CFG.upkeepRate)}/min</span>
          </div>
        </div>
        <button class="btn sm ${locked ? 'ghost' : 'primary'}" data-act="buy-veh" data-t="${v.id}"
          ${locked || S.cash < c || S.fleet.length >= CFG.fleetLimit ? 'disabled' : ''}>
          ${locked ? 'ab Lv ' + v.lvl : money(c)}
        </button>
      </div>`;
    }
    return h;
  }

  function viewAusbau() {
    let h = `<div class="card tight small muted">Ausbaustufen gelten dauerhaft – bis zum nächsten Börsengang.</div>`;
    for (const u of UPGRADES) {
      const l = S.up[u.id];
      const maxed = l >= u.max;
      const c = upgradeCost(u);
      h += `<div class="card">
        <div class="row between">
          <div class="grow">
            <div class="b">${u.icon} ${u.name} <span class="muted small">Stufe ${l}/${u.max}</span></div>
            <div class="tiny muted mt6">${u.desc(l)}</div>
            ${!maxed ? `<div class="tiny blue">Nächste: ${u.next(l)}</div>` : ''}
          </div>
          <button class="btn sm ${maxed ? 'ghost' : 'gold'}" data-act="buy-up" data-id="${u.id}"
            ${maxed || S.cash < c ? 'disabled' : ''}>${maxed ? 'MAX' : money(c)}</button>
        </div>
        <div class="mt6">${progressBar((l / u.max) * 100)}</div>
      </div>`;
    }
    return h;
  }

  function viewImperium() {
    const cap = fleetMaxCap();
    let h = `<div class="section-title">Standorte <span>${S.cities.length}/${CITIES.length}</span></div>`;
    CITIES.forEach((c, i) => {
      const owned = S.cities.includes(c.id);
      const prev = i === 0 || S.cities.includes(CITIES[i - 1].id);
      const zuKlein = c.w[0] > cap;
      h += `<div class="card tight ${!prev && !owned ? 'locked' : ''}">
        <div class="row between">
          <div class="grow">
            <div class="b">${c.icon} ${c.name} ${owned ? (zuKlein ? '<span class="tag exp">ruht</span>' : '<span class="tag new">aktiv</span>') : ''}</div>
            <div class="tiny muted mt6">${c.dist[0]}–${c.dist[1]} km · ${kg(c.w[0])}–${kg(c.w[1])} · Erlös ×${fmt(c.mult)}</div>
            ${zuKlein && (owned || prev) ? `<div class="tiny gold">⚠️ Braucht ein Fahrzeug ab ${kg(c.w[0])} Ladung – sonst kommen von hier keine Aufträge.</div>` : ''}
          </div>
          ${owned ? '<span class="tag">✓</span>' :
            `<button class="btn sm primary" data-act="buy-city" data-id="${c.id}"
              ${!prev || S.cash < c.cost ? 'disabled' : ''}>${money(c.cost)}</button>`}
        </div>
      </div>`;
    });

    // Börsengang
    const ready = S.lifetime >= CFG.ipoRequirement;
    const gain = ipoShares();
    h += `<div class="section-title">Börsengang</div>
    <div class="card">
      <div class="b">📈 IPO – alles auf Anfang, dauerhaft stärker</div>
      <p class="small muted mt6">Du verkaufst dein Imperium: Geld, Flotte, Ausbau, Standorte und Level werden
      zurückgesetzt. Dafür erhältst du <b>Aktien</b> – jede gibt dauerhaft <b>+3 % Erlös</b> und <b>+1 % Tempo</b>.</p>
      <div class="row between mt10">
        <span class="small">Aktuell: <b>${fmt(S.shares)}</b> Aktien · ${S.ipos} IPO${S.ipos === 1 ? '' : 's'}</span>
        <span class="small ${ready ? 'green' : 'muted'}">${ready ? '+' + fmt(gain) + ' Aktien' : 'ab ' + money(CFG.ipoRequirement) + ' Umsatz'}</span>
      </div>
      <div class="mt6">${progressBar((S.lifetime / CFG.ipoRequirement) * 100)}</div>
      <button class="btn gold block mt10" data-act="ipo" ${ready ? '' : 'disabled'}>An die Börse gehen</button>
    </div>`;

    h += `<div class="section-title">Erfolge <span>${S.ach.length}/${ACHIEVEMENTS.length}</span></div>`;
    for (const a of ACHIEVEMENTS) {
      const got = S.ach.includes(a.id);
      h += `<div class="card tight row between ${got ? '' : 'locked'}">
        <div class="grow"><div class="b">${got ? a.icon : '🔒'} ${a.name}</div><div class="tiny muted">${a.desc}</div></div>
        ${a.reward ? `<span class="tag ${got ? 'new' : ''}">${money(a.reward)}</span>` : ''}
      </div>`;
    }

    const s = S.stats;
    h += `<div class="section-title">Statistik</div>
    <div class="card tight small">
      <div class="row between"><span class="muted">Zugestellt</span><b>${fmt(s.delivered)}</b></div>
      <div class="row between mt6"><span class="muted">Verfallen</span><b>${fmt(s.expired)}</b></div>
      <div class="row between mt6"><span class="muted">Bester Auftrag</span><b>${money(s.bestPay)}</b></div>
      <div class="row between mt6"><span class="muted">Ausgaben gesamt</span><b>${money(s.spent)}</b></div>
      <div class="row between mt6"><span class="muted">Spielzeit</span><b>${secs(s.playTime)}</b></div>
      <div class="row between mt6"><span class="muted">Erlös-Multiplikator</span><b>×${incomeMult().toFixed(2)}</b></div>
      <div class="row between mt6"><span class="muted">Tempo-Multiplikator</span><b>×${speedMult().toFixed(2)}</b></div>
    </div>

    <div class="section-title">Einstellungen</div>
    <div class="card tight">
      <div class="row between"><span>🔊 Töne</span>
        <button class="btn sm ${S.sound ? 'green' : 'ghost'}" data-act="sound">${S.sound ? 'AN' : 'AUS'}</button></div>
      <div class="btnrow mt10">
        <button class="btn sm ghost" data-act="export">Spielstand kopieren</button>
        <button class="btn sm ghost" data-act="import">Laden</button>
      </div>
      <button class="btn sm danger block mt10" data-act="reset">Alles zurücksetzen</button>
      <div class="tiny muted mt10">Transmax Tycoon · lokaler Spielstand im Browser · Fortschritt wird automatisch gespeichert.</div>
    </div>`;
    return h;
  }

  const VIEWS = { zentrale: viewZentrale, auftraege: viewAuftraege, flotte: viewFlotte, ausbau: viewAusbau, imperium: viewImperium };

  function render() {
    renderHud();
    $('view').innerHTML = VIEWS[tab]();
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    renderSheet();
  }

  /* ----------------------------------------------------------------- Sheet */

  function openSheet(html) {
    $('sheet').innerHTML = html;
    $('sheetWrap').hidden = false;
  }
  function closeSheet() {
    $('sheetWrap').hidden = true;
    sheetView = null;
  }
  function renderSheet() {
    if (!sheetView) return;
    if (sheetView.type === 'choose') {
      const o = S.orders.find(x => x.i === sheetView.id);
      if (!o) { closeSheet(); return; }
      const cands = eligible(o);
      let h = `<div class="grab"></div>
        <h3>${o.fico} ${esc(o.from)} → ${esc(o.to)}</h3>
        <div class="small muted">${o.dist} km · ${kg(o.w)} · Erlös ${money(o.pay)}</div>
        <hr class="sep">`;
      if (!cands.length) {
        h += `<div class="empty">Kein passendes Fahrzeug frei.</div>`;
      } else {
        for (const v of cands.slice(0, 12)) {
          const t = travelSecs(o.dist, v.t);
          h += `<div class="card tight shopitem">
            <div class="veh-ico">${VEH[v.t].icon}</div>
            <div class="grow"><div class="b">${VEH[v.t].name}</div>
              <div class="stats"><span>⏱ ${secs(t)}</span><span>💶 ${fmt(o.pay / t * 60)} €/min</span></div></div>
            <button class="btn sm primary" data-act="dispatch" data-id="${o.i}" data-veh="${v.i}">los</button>
          </div>`;
        }
      }
      h += `<button class="btn ghost block mt10" data-act="close-sheet">Schließen</button>`;
      openSheet(h);
    }
  }

  /* ---------------------------------------------------------------- Aktionen */

  function toast(msg, kind) {
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    $('toasts').appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; }, 2200);
    setTimeout(() => el.remove(), 2600);
  }

  let audioCtx = null;
  function beep(freq, dur) {
    if (!S.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'triangle'; o.frequency.value = freq;
      g.gain.value = 0.05;
      o.connect(g); g.connect(audioCtx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
      o.stop(audioCtx.currentTime + dur);
    } catch (e) { /* Audio nicht verfügbar */ }
  }

  function ipoShares() {
    const total = Math.floor(12 * Math.sqrt(S.lifetime / CFG.ipoRequirement));
    return Math.max(0, total - S.shares);
  }

  function doIpo() {
    const gain = ipoShares();
    if (S.lifetime < CFG.ipoRequirement || gain <= 0) return;
    const keep = { shares: S.shares + gain, ipos: S.ipos + 1, ach: S.ach, sound: S.sound,
                   stats: S.stats, seq: S.seq, ema: 0 };
    S = Object.assign(freshState(), keep);
    S.lastTick = now(); S.lastSave = now();
    logLine(`📈 Börsengang! +${fmt(gain)} Aktien`);
    toast(`📈 IPO erfolgreich · +${fmt(gain)} Aktien`, 'good');
    beep(520, 0.15); setTimeout(() => beep(780, 0.2), 130);
    tab = 'zentrale';
    closeSheet();
    save();
    render();
  }

  const ACTIONS = {
    tab(d) { tab = d.tab; closeSheet(); render(); },

    quick(d) {
      const id = +d.id;
      const o = S.orders.find(x => x.i === id);
      if (!o) return;
      const cands = eligible(o);
      if (!cands.length) return;
      if (dispatch(id, cands[0].i)) { beep(440, 0.05); render(); }
    },

    choose(d) { sheetView = { type: 'choose', id: +d.id }; renderSheet(); },

    dispatch(d) {
      if (dispatch(+d.id, +d.veh)) { beep(440, 0.05); closeSheet(); render(); }
    },

    'dispatch-all'() {
      let n = 0, pool = freeVehicles();
      const list = S.orders.slice().sort((a, b) => b.pay - a.pay);
      for (const o of list) {
        if (driversFree() <= 0 || !pool.length) break;
        const c = eligible(o, pool);
        if (c.length && dispatch(o.i, c[0].i)) { n++; pool = pool.filter(f => f.i !== c[0].i); }
      }
      if (n) { toast(`${n} Auftrag${n === 1 ? '' : 'e'} unterwegs`, 'good'); beep(500, 0.06); }
      else toast('Nichts zuweisbar – Fahrzeuge oder Fahrer fehlen.', 'bad');
      render();
    },

    'toggle-auto'() { S.autoOn = !S.autoOn; render(); },

    'buy-veh'(d) {
      const v = VEH[d.t];
      if (!v || S.level < v.lvl) return;
      if (S.fleet.length >= CFG.fleetLimit) { toast('Flottenlimit erreicht.', 'bad'); return; }
      const c = vehicleCost(d.t);
      if (!spend(c)) { toast('Nicht genug Geld.', 'bad'); return; }
      S.fleet.push({ i: S.seq++, t: d.t, since: now() });
      logLine(`${v.icon} ${v.name} gekauft · −${money(c)}`);
      beep(600, 0.07);
      render();
    },

    sell(d) {
      const busy = busyVehicles();
      const idx = S.fleet.findIndex(f => f.t === d.t && !busy.has(f.i));
      if (idx < 0) { toast('Alle Fahrzeuge dieses Typs sind unterwegs.', 'bad'); return; }
      S.fleet.splice(idx, 1);
      const back = Math.floor(VEH[d.t].cost * 0.4);
      S.cash += back;
      toast(`Verkauft · +${money(back)}`, 'info');
      render();
    },

    hire() {
      const c = driverCost();
      if (!spend(c)) { toast('Nicht genug Geld.', 'bad'); return; }
      S.drivers++;
      logLine(`👷 Fahrer eingestellt · −${money(c)}`);
      beep(560, 0.06);
      render();
    },

    fire() {
      if (S.drivers <= 1) return;
      if (S.active.length >= S.drivers) { toast('Erst Touren abwarten.', 'bad'); return; }
      S.drivers--;
      render();
    },

    'buy-up'(d) {
      const u = UPG[d.id];
      if (!u || S.up[u.id] >= u.max) return;
      const c = upgradeCost(u);
      if (!spend(c)) { toast('Nicht genug Geld.', 'bad'); return; }
      S.up[u.id]++;
      logLine(`${u.icon} ${u.name} auf Stufe ${S.up[u.id]}`);
      toast(`${u.icon} ${u.name} Stufe ${S.up[u.id]}`, 'good');
      beep(700, 0.07);
      render();
    },

    'buy-city'(d) {
      const c = CITY[d.id];
      if (!c || S.cities.includes(c.id)) return;
      if (!spend(c.cost)) { toast('Nicht genug Geld.', 'bad'); return; }
      S.cities.push(c.id);
      logLine(`${c.icon} Standort ${c.name} eröffnet!`);
      toast(`${c.icon} ${c.name} eröffnet – größere Aufträge!`, 'good');
      beep(520, 0.1); setTimeout(() => beep(760, 0.12), 110);
      render();
    },

    ipo() {
      openSheet(`<div class="grab"></div>
        <h3>📈 Wirklich an die Börse?</h3>
        <p class="small muted">Du erhältst <b>+${fmt(ipoShares())} Aktien</b> (dauerhaft +${(ipoShares() * 3)} % Erlös).
        Geld, Flotte, Fahrer, Ausbau, Standorte und Level starten neu.</p>
        <div class="btnrow mt10">
          <button class="btn ghost" data-act="close-sheet">Abbrechen</button>
          <button class="btn gold" data-act="ipo-confirm">Ja, IPO!</button>
        </div>`);
    },
    'ipo-confirm'() { doIpo(); },

    sound() { S.sound = !S.sound; if (S.sound) beep(660, 0.06); render(); },

    export() {
      const data = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
      openSheet(`<div class="grab"></div><h3>Spielstand</h3>
        <p class="small muted">Kopiere den Code und bewahre ihn auf.</p>
        <input class="txt mt10" id="expBox" value="${data}" readonly>
        <button class="btn primary block mt10" data-act="copy">In Zwischenablage kopieren</button>
        <button class="btn ghost block mt6" data-act="close-sheet">Schließen</button>`);
    },
    copy() {
      const el = $('expBox');
      el.select(); el.setSelectionRange(0, 999999);
      try { navigator.clipboard ? navigator.clipboard.writeText(el.value) : document.execCommand('copy'); toast('Kopiert!', 'good'); }
      catch (e) { toast('Bitte manuell kopieren.', 'bad'); }
    },
    import() {
      openSheet(`<div class="grab"></div><h3>Spielstand laden</h3>
        <p class="small muted">Code einfügen – dein aktueller Fortschritt wird überschrieben.</p>
        <input class="txt mt10" id="impBox" placeholder="Code einfügen…">
        <button class="btn primary block mt10" data-act="import-go">Laden</button>
        <button class="btn ghost block mt6" data-act="close-sheet">Abbrechen</button>`);
    },
    'import-go'() {
      try {
        const d = JSON.parse(decodeURIComponent(escape(atob($('impBox').value.trim()))));
        if (!d || typeof d.cash !== 'number') throw new Error('bad');
        localStorage.setItem(SAVE_KEY, JSON.stringify(d));
        location.reload();
      } catch (e) { toast('Ungültiger Code.', 'bad'); }
    },

    reset() {
      openSheet(`<div class="grab"></div><h3>Wirklich alles löschen?</h3>
        <p class="small muted">Kompletter Neustart – auch Aktien und Erfolge sind weg.</p>
        <div class="btnrow mt10">
          <button class="btn ghost" data-act="close-sheet">Abbrechen</button>
          <button class="btn danger" data-act="reset-confirm">Löschen</button>
        </div>`);
    },
    'reset-confirm'() {
      try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
      location.reload();
    },

    'close-sheet'() { closeSheet(); }
  };

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const fn = ACTIONS[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el.dataset); }
  });

  /* ------------------------------------------------------------------ Boot */

  function boot() {
    const had = load();
    const away = (now() - S.lastSave) / 1000;
    S.lastTick = now();
    if (had) offlineEarnings(away);
    render();

    setInterval(() => { tick(); render(); }, TICK_MS);
    setInterval(save, 5000);
    window.addEventListener('pagehide', save);

    let hiddenAt = 0;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { hiddenAt = now(); save(); }
      else {
        const gone = hiddenAt ? (now() - hiddenAt) / 1000 : 0;
        hiddenAt = 0;
        S.lastTick = now();
        offlineEarnings(gone);
        render();
      }
    });

    // Im Web: Service Worker für Offline-Betrieb. In der Android-App (Capacitor)
    // nicht – dort liegen die Dateien ohnehin lokal, und der Cache-first-Worker
    // würde nach einem App-Update noch die alten Dateien ausliefern.
    if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !window.Capacitor) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  boot();
})();
