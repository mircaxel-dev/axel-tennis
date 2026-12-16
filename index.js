const express = require('express');
const path = require('path');
const { players, tournaments, courts, clubPlayers } = require('./data');
const franceClubs = require('./data/clubs.json');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/api/players', (req, res) => {
  const ranked = [...players]
    .sort((a, b) => b.points - a.points)
    .map((p, i) => ({ rank: i + 1, ...p }));
  res.json(ranked);
});

app.get('/api/tournaments', (req, res) => {
  res.json([...tournaments].sort((a, b) => a.date.localeCompare(b.date)));
});

app.get('/api/courts', (req, res) => {
  res.json(courts);
});

app.get('/api/config', (req, res) => {
  res.json({ googleClientId: process.env.GOOGLE_CLIENT_ID || '' });
});

const nominatimCache = new Map();

async function searchFranceTennis(query) {
  const key = query.toLowerCase().trim();
  if (nominatimCache.has(key)) return nominatimCache.get(key);
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(`tennis ${key}`)}&countrycodes=fr&format=jsonv2&limit=30`;
  const resp = await fetch(url, {
    headers: { 'User-Agent': 'axel-tennis-site/1.0 (club directory demo)', 'Accept-Language': 'fr' },
    signal: AbortSignal.timeout(15000),
  });
  if (!resp.ok) throw new Error(`nominatim ${resp.status}`);
  const raw = await resp.json();
  const results = raw
    .filter((r) => r.name && r.lat && r.lon)
    .filter((r) => !/^(all[eé]e|rue|avenue|chemin|route|impasse|place|boulevard|quai)\b/i.test(r.name))
    .filter((r) => ['pitch', 'sports_centre', 'stadium', 'recreational_ground', 'track'].includes(r.type) || /tennis|club/i.test(r.name))
    .map((r) => {
      const parts = r.display_name.split(',').map((s) => s.trim());
      return {
        name: r.name,
        owner: '',
        commune: parts.length > 5 ? parts[parts.length - 5] : (parts[1] || ''),
        dep: parts.length > 3 ? parts[parts.length - 3] : '',
        source: 'osm',
        lat: parseFloat(r.lat),
        lon: parseFloat(r.lon),
      };
    });
  nominatimCache.set(key, results);
  return results;
}

app.get('/api/clubs', async (req, res) => {
  const q = (req.query.q || '').trim();
  const needle = q.toLowerCase();
  const local = needle
    ? franceClubs.filter((c) => `${c.name} ${c.owner} ${c.commune} ${c.cp} ${c.dep}`.toLowerCase().includes(needle))
    : franceClubs;
  let osm = [];
  let osmError = false;
  if (needle) {
    try {
      osm = await searchFranceTennis(needle);
    } catch {
      osmError = true;
    }
  }
  res.json({ local, osm, osmError, total: franceClubs.length });
});

async function verifyGoogleToken(credential, clientId) {
  try {
    const url = `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`;
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const info = await resp.json();
    if (info.aud !== clientId) return null;
    if (info.email_verified !== 'true' && info.email_verified !== true) return null;
    return { sub: info.sub, email: info.email, name: info.name || info.email, picture: info.picture || '' };
  } catch {
    return null;
  }
}

function personalPoints(email) {
  let hash = 0;
  for (const ch of email.toLowerCase()) {
    hash = (hash * 31 + ch.charCodeAt(0)) % 1000003;
  }
  return 400 + (hash % 1400);
}

app.post('/api/me/ranking', express.json(), async (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    res.status(503).json({ error: 'google_not_configured' });
    return;
  }
  const credential = req.body && req.body.credential;
  if (!credential) {
    res.status(400).json({ error: 'missing_credential' });
    return;
  }
  const user = await verifyGoogleToken(credential, clientId);
  if (!user) {
    res.status(401).json({ error: 'invalid_token' });
    return;
  }
  const you = { name: user.name, you: true, points: personalPoints(user.email) };
  const table = [...clubPlayers.map((p) => ({ ...p, you: false })), you]
    .sort((a, b) => b.points - a.points)
    .map((p, i) => ({ rank: i + 1, ...p }));
  const me = table.find((p) => p.you);
  res.json({ user, points: me.points, rank: me.rank, total: table.length, table });
});

app.get('/health', (req, res) => {
  res.status(200).send('ok');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`axel-tennis listening on port ${PORT}`);
});
