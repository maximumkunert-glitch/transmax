require('dotenv').config();

const express     = require('express');
const http        = require('http');
const cors        = require('cors');
const bodyParser  = require('body-parser');
const helmet      = require('helmet');
const compression = require('compression');
const morgan      = require('morgan');
const sqlite3     = require('sqlite3');
const { open }    = require('sqlite');
const path        = require('path');
const { Server }  = require('socket.io');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, { cors: { origin: true, methods: ['GET','POST'] } });

const PORT    = process.env.PORT || 3010;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'auftraege.db');

console.log('🚀 KEPSys – Neue Version Server startet...');
console.log(`📦 SQLite DB-Pfad: ${path.resolve(DB_PATH)}`);

// Security & Performance
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(morgan('tiny'));
app.use(cors({ origin: true, credentials: true }));
app.use(bodyParser.json({ limit: '1mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '1mb' }));

// Static Frontend
app.use(express.static(path.join(__dirname, 'public')));

// ====== ORS-Proxy ======
const orsProxy = require('./routes/orsProxy');
app.use('/api/ors', orsProxy);

// ====== SQLite init ======
let db;
(async () => {
  db = await open({ filename: DB_PATH, driver: sqlite3.Database });
  await db.exec('PRAGMA journal_mode = WAL;');
  await db.exec('PRAGMA foreign_keys = ON;');
  await db.exec('PRAGMA synchronous = NORMAL;');

  await db.exec(`
    CREATE TABLE IF NOT EXISTS auftraege (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      absender_name TEXT,
      absender_strasse TEXT,
      absender_ort_land TEXT,
      empfaenger_name TEXT,
      empfaenger_strasse TEXT,
      empfaenger_ort_land TEXT,
      art TEXT,
      status TEXT,
      fahrer_nummer TEXT,
      fahrzeug TEXT,
      notiz TEXT,
      abholtermin TEXT,
      liefertermin TEXT,
      intern_id INTEGER
    );
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS packstuecke (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      auftrag_id INTEGER NOT NULL,
      laenge REAL,
      breite REAL,
      hoehe REAL,
      gewicht REAL,
      FOREIGN KEY (auftrag_id) REFERENCES auftraege(id) ON DELETE CASCADE
    );
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS gps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fahrer_id TEXT,
      lat REAL,
      lng REAL,
      timestamp TEXT
    );
  `);

  await db.exec(`CREATE INDEX IF NOT EXISTS idx_pack_auftrag ON packstuecke(auftrag_id);`);
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_gps_fahrer_ts ON gps(fahrer_id, timestamp);`);

  // Ensure intern_id exists for existing databases
  try {
    const cols = await db.all(`PRAGMA table_info(auftraege)`);
    const hasIntern = cols.some(c => String(c.name).toLowerCase() === 'intern_id');
    if (!hasIntern) {
      await db.exec(`ALTER TABLE auftraege ADD COLUMN intern_id INTEGER`);
    }
  } catch (e) {
    console.warn('intern_id column check/add failed:', e);
  }
})();

// Helper: next InternID starting at 300001
async function getNextInternId(){
  try {
    const row = await db.get('SELECT MAX(intern_id) AS max FROM auftraege');
    const base = 300001;
    const maxVal = row && row.max != null ? Number(row.max) : 0;
    const next = isFinite(maxVal) && maxVal >= base ? maxVal + 1 : base;
    return next;
  } catch (e) {
    console.error('getNextInternId error', e);
    return 300001;
  }
}

// ====== socket.io ======
io.on('connection', (socket) => {
  socket.on('fahrer_login', (fahrer) => {
    if (!fahrer) return;
    socket.join(`fahrer_${fahrer}`);
  });
});
function notifyFahrer(fahrer_nummer, event, payload) {
  if (!fahrer_nummer) return;
  io.to(`fahrer_${fahrer_nummer}`).emit(event, payload);
}

// ====== Utils ======
function toNumber(n) { const v = Number(n); return Number.isFinite(v) ? v : null; }
function toISO(ts) {
  if (ts == null) return null;
  if (typeof ts === 'number') { const d = new Date(ts); return isNaN(d) ? null : d.toISOString(); }
  const d = new Date(String(ts)); return isNaN(d) ? null : d.toISOString();
}

// ====== API ======
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Next InternID
app.get('/api/internid/next', async (req, res) => {
  const next = await getNextInternId();
  res.json({ next });
});

// Aufträge CRUD
app.get('/api/alle-auftraege', async (req, res) => {
  try { const result = await db.all('SELECT * FROM auftraege'); res.json(result); }
  catch (e) { console.error(e); res.status(500).json({ error: 'Fehler beim Abrufen der Aufträge' }); }
});

app.post('/api/auftrag', async (req, res) => {
  try {
    const {
      absender_name, absender_strasse, absender_ort_land,
      empfaenger_name, empfaenger_strasse, empfaenger_ort_land,
      art, status, fahrer_nummer, fahrzeug, abholtermin, liefertermin, notiz,
      intern_id
    } = req.body;
    const internIdFinal = intern_id || await getNextInternId();
    const result = await db.run(`
      INSERT INTO auftraege (
        absender_name, absender_strasse, absender_ort_land,
        empfaenger_name, empfaenger_strasse, empfaenger_ort_land,
        art, status, fahrer_nummer, fahrzeug, notiz, abholtermin, liefertermin, intern_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      absender_name, absender_strasse, absender_ort_land,
      empfaenger_name, empfaenger_strasse, empfaenger_ort_land,
      art, status, fahrer_nummer || null, fahrzeug || null, notiz || null,
      abholtermin || null, liefertermin || null, internIdFinal
    ]);
    const auftragId = result.lastID;
    res.json({ ok: true, id: auftragId });
    if (fahrer_nummer) {
      notifyFahrer(fahrer_nummer, 'neuer_auftrag', {
        id: auftragId, absender_name, empfaenger_name, art, status, fahrer_nummer
      });
    }
  } catch (e) { console.error(e); res.status(500).json({ error: 'Fehler beim Anlegen des Auftrags' }); }
});

app.post('/api/auftrag/update', async (req, res) => {
  try {
    const {
      id, absender_name, absender_strasse, absender_ort_land,
      empfaenger_name, empfaenger_strasse, empfaenger_ort_land,
      art, status, fahrer_nummer, fahrzeug, notiz, abholtermin, liefertermin
    } = req.body;
    await db.run(`
      UPDATE auftraege SET
        absender_name = ?, absender_strasse = ?, absender_ort_land = ?,
        empfaenger_name = ?, empfaenger_strasse = ?, empfaenger_ort_land = ?,
        art = ?, status = ?, fahrer_nummer = ?, fahrzeug = ?, notiz = ?, abholtermin = ?, liefertermin = ?
      WHERE id = ?
    `, [
      absender_name, absender_strasse, absender_ort_land,
      empfaenger_name, empfaenger_strasse, empfaenger_ort_land,
      art, status, fahrer_nummer || null, fahrzeug || null, notiz || null,
      abholtermin || null, liefertermin || null, id
    ]);
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Fehler beim Ändern des Auftrags' }); }
});

app.post('/api/auftrag/delete', async (req, res) => {
  try { const { id } = req.body; await db.run('DELETE FROM auftraege WHERE id = ?', [id]); res.json({ ok: true }); }
  catch (e) { console.error(e); res.status(500).json({ error: 'Fehler beim Löschen des Auftrags' }); }
});

// Packstücke
app.get('/api/packstuecke/:auftrag_id', async (req, res) => {
  try { const result = await db.all('SELECT * FROM packstuecke WHERE auftrag_id = ?', [req.params.auftrag_id]); res.json(result); }
  catch (e) { console.error(e); res.status(500).json({ error: 'Fehler beim Laden der Packstücke' }); }
});

app.post('/api/packstuecke', async (req, res) => {
  try {
    const { auftrag_id, packstuecke } = req.body;
    if (!auftrag_id || !Array.isArray(packstuecke)) { return res.status(400).json({ error: 'Ungültige Daten' }); }
    const stmt = await db.prepare(`INSERT INTO packstuecke (auftrag_id, laenge, breite, hoehe, gewicht) VALUES (?, ?, ?, ?, ?)`);
    try {
      for (const p of packstuecke) { await stmt.run(auftrag_id, p.laenge, p.breite, p.hoehe, p.gewicht); }
    } finally { await stmt.finalize(); }
    res.json({ ok: true });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Fehler beim Anlegen der Packstücke' }); }
});

app.post('/api/packstueck/update', async (req, res) => {
  try { const { id, laenge, breite, hoehe, gewicht } = req.body; await db.run(`UPDATE packstuecke SET laenge = ?, breite = ?, hoehe = ?, gewicht = ? WHERE id = ?`, [laenge, breite, hoehe, gewicht, id]); res.json({ ok: true }); }
  catch (e) { console.error(e); res.status(500).json({ error: 'Fehler beim Ändern des Packstücks' }); }
});

app.post('/api/packstueck/delete', async (req, res) => {
  try { const { id } = req.body; await db.run('DELETE FROM packstuecke WHERE id = ?', [id]); res.json({ ok: true }); }
  catch (e) { console.error(e); res.status(500).json({ error: 'Fehler beim Löschen des Packstücks' }); }
});

// Fahrer-Aufträge
app.get('/api/auftraege', async (req, res) => {
  try {
    const f = req.query.fahrer ? String(req.query.fahrer) : null; if (!f) return res.json([]);
    const rows = await db.all('SELECT * FROM auftraege WHERE fahrer_nummer = ?', [f]);
    for (let a of rows) {
      const packstuecke = await db.all('SELECT laenge, breite, hoehe, gewicht FROM packstuecke WHERE auftrag_id = ?', [a.id]);
      a.packstuecke_daten = packstuecke; a.packstuecke = packstuecke.length; a.gewicht = packstuecke.reduce((sum, p) => sum + (Number(p.gewicht) || 0), 0);
    }
    res.json(rows);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Fehler beim Laden der Fahrer-Aufträge' }); }
});

// Status/Notiz
app.post('/api/auftrag/status', async (req, res) => {
  try { const { auftrag_id, status, notiz } = req.body; await db.run('UPDATE auftraege SET status = ?, notiz = ? WHERE id = ?', [status, notiz || null, auftrag_id]); res.json({ ok: true }); }
  catch (e) { console.error(e); res.status(500).json({ error: 'Fehler beim Ändern des Status' }); }
});

// GPS
app.post('/api/gps', async (req, res) => {
  try {
    const { fahrer_id, lat, lng, timestamp } = req.body;
    const latN = toNumber(lat), lngN = toNumber(lng), tsISO = toISO(timestamp);
    if (!fahrer_id || latN == null || lngN == null || !tsISO) { return res.status(400).json({ error: 'Ungültige GPS-Daten' }); }
    await db.run('INSERT INTO gps (fahrer_id, lat, lng, timestamp) VALUES (?, ?, ?, ?)', [String(fahrer_id), latN, lngN, tsISO]);
    res.json({ ok: true });
  } catch (e) { console.error('GPS-Insert Fehler', e); res.status(500).json({ error: 'Fehler beim Speichern der GPS-Position' }); }
});

app.get('/api/gps/alle', async (req, res) => {
  try {
    let { fahrer, von, bis } = req.query; let sql = 'SELECT * FROM gps WHERE 1=1'; let params = [];
    if (fahrer) { sql += ' AND fahrer_id = ?'; params.push(String(fahrer)); }
    if (von)    { sql += ' AND timestamp >= ?'; params.push(von); }
    if (bis)    { sql += ' AND timestamp <= ?'; params.push(bis); }
    sql += ' ORDER BY timestamp ASC'; const rows = await db.all(sql, params); res.json(rows);
  } catch (e) { console.error(e); res.status(500).json({ error: 'Fehler beim Laden der GPS-Positionen' }); }
});

// Fallback auf SPA-Index
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 KEPSys (Neue Version) läuft auf http://localhost:${PORT}`);
});