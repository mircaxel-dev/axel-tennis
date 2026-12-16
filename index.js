const express = require('express');
const path = require('path');
const { players, tournaments, courts } = require('./data');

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

app.get('/health', (req, res) => {
  res.status(200).send('ok');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`axel-tennis listening on port ${PORT}`);
});
