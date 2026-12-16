async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}

function showTab(name) {
  document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
  document.getElementById(name).classList.add('active');
  document.querySelector(`.nav-btn[data-tab="${name}"]`).classList.add('active');
  if (name === 'terrains') initMap();
}

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => showTab(btn.dataset.tab));
});

async function loadPlayers() {
  const players = await fetchJson('/api/players');
  const tbody = document.querySelector('#players-table tbody');
  tbody.innerHTML = '';
  players.forEach((p) => {
    const winRate = p.matches ? Math.round((p.wins / p.matches) * 100) : 0;
    const tr = document.createElement('tr');
    if (p.rank <= 3) tr.className = `rank-${p.rank}`;
    tr.innerHTML = `
      <td>${p.rank}</td>
      <td><strong>${p.name}</strong></td>
      <td>${p.club}</td>
      <td><span class="badge ${p.category === 'Junior' ? 'orange' : 'green'}">${p.category}</span></td>
      <td>${p.points}</td>
      <td>${p.matches}</td>
      <td>${p.wins}</td>
      <td>${winRate}%</td>`;
    tbody.appendChild(tr);
  });
}

function statusBadge(status) {
  if (status === 'Inscriptions ouvertes') return `<span class="badge green">${status}</span>`;
  return `<span class="badge grey">${status}</span>`;
}

async function loadTournaments() {
  const tournaments = await fetchJson('/api/tournaments');
  const list = document.getElementById('tournaments-list');
  list.innerHTML = '';
  tournaments.forEach((t) => {
    const date = new Date(t.date).toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <h3>${t.name}</h3>
      <p class="meta">📍 ${t.place}</p>
      <p class="meta">📅 ${date}</p>
      <p class="meta">🏆 ${t.category}</p>
      ${statusBadge(t.status)}`;
    list.appendChild(card);
  });
}

let map = null;

function initMap() {
  if (map) return;
  map = L.map('map').setView([48.8566, 2.3522], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map);
  loadCourts();
}

async function loadCourts() {
  const courts = await fetchJson('/api/courts');
  const list = document.getElementById('courts-list');
  list.innerHTML = '';
  courts.forEach((c) => {
    if (map) {
      L.marker([c.lat, c.lon])
        .addTo(map)
        .bindPopup(`<strong>${c.name}</strong><br>${c.address}<br>${c.count} court(s) — ${c.surface}`);
    }
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <h3>${c.name}</h3>
      <p class="meta">📍 ${c.address}</p>
      <p class="meta">🎾 ${c.count} court(s) — ${c.surface}</p>
      <p class="meta">${c.indoor ? '🏠 Indoor' : '☀️ Extérieur'}</p>
      <a href="https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lon}#map=16/${c.lat}/${c.lon}" target="_blank" rel="noopener">Voir sur la carte →</a>`;
    list.appendChild(card);
  });
}

showTab('classement');
loadPlayers();
loadTournaments();
