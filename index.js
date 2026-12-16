const express = require('express');
const path = require('path');
const { players, tournaments, courts, clubPlayers } = require('./data');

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
