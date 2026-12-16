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
  if (name === 'monclassement') initMyRanking();
}

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => showTab(btn.dataset.tab));
});

let allPlayers = [];
let playerFilter = 'all';

function playerFilterMatches(p) {
  if (playerFilter === 'ATP' || playerFilter === 'WTA') return p.circuit === playerFilter;
  if (playerFilter === 'FR') return p.country === 'France';
  if (playerFilter === 'top10') {
    const circuitRank = allPlayers
      .filter((x) => x.circuit === p.circuit)
      .sort((a, b) => b.points - a.points)
      .findIndex((x) => x.id === p.id) + 1;
    return circuitRank <= 10;
  }
  return true;
}

function renderPlayers() {
  const query = document.getElementById('player-search').value.trim().toLowerCase();
  const filtered = allPlayers
    .filter(playerFilterMatches)
    .filter((p) => !query || `${p.name} ${p.country} ${p.circuit}`.toLowerCase().includes(query))
    .sort((a, b) => b.points - a.points);
  const tbody = document.querySelector('#players-table tbody');
  tbody.innerHTML = '';
  document.getElementById('player-count').textContent =
    `${filtered.length} joueur${filtered.length > 1 ? 's' : ''} affiché${filtered.length > 1 ? 's' : ''}`;
  filtered.forEach((p, i) => {
    const rank = i + 1;
    const tr = document.createElement('tr');
    if (rank <= 3) tr.className = `rank-${rank}`;
    tr.innerHTML = `
      <td>${rank}</td>
      <td><strong>${p.name}</strong></td>
      <td>${p.flag} ${p.country}</td>
      <td><span class="badge ${p.circuit === 'ATP' ? 'green' : 'orange'}">${p.circuit}</span></td>
      <td>${p.points}</td>
      <td>${p.titles}</td>`;
    tbody.appendChild(tr);
  });
}

async function loadPlayers() {
  allPlayers = await fetchJson('/api/players');
  renderPlayers();
}

document.querySelectorAll('.chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    playerFilter = chip.dataset.filter;
    renderPlayers();
  });
});

document.getElementById('player-search-btn').addEventListener('click', renderPlayers);
document.getElementById('player-search').addEventListener('input', renderPlayers);

let myRankingInit = false;
let myCredential = null;

async function initMyRanking() {
  if (myRankingInit) return;
  myRankingInit = true;
  try {
    const cfg = await fetchJson('/api/config');
    if (!cfg.googleClientId) {
      showSigninError('La connexion Google n\'est pas encore configurée sur le serveur (variable GOOGLE_CLIENT_ID manquante).');
      return;
    }
    for (let i = 0; i < 50 && !(window.google && window.google.accounts && window.google.accounts.id); i += 1) {
      await new Promise((r) => setTimeout(r, 100));
    }
    if (!(window.google && window.google.accounts && window.google.accounts.id)) {
      showSigninError('Impossible de charger la connexion Google. Vérifie ta connexion et réessaie.');
      return;
    }
    window.google.accounts.id.initialize({
      client_id: cfg.googleClientId,
      callback: onGoogleSignIn,
    });
    window.google.accounts.id.renderButton(document.getElementById('google-btn'), {
      theme: 'outline',
      size: 'large',
      text: 'signin_with',
      shape: 'pill',
      locale: 'fr',
    });
  } catch {
    showSigninError('Erreur lors du chargement de la configuration de connexion.');
  }
}

function showSigninError(message) {
  const el = document.getElementById('signin-error');
  el.textContent = message;
  el.hidden = false;
}

function onGoogleSignIn(response) {
  myCredential = response.credential;
  loadMyRanking();
}

async function loadMyRanking() {
  try {
    const res = await fetch('/api/me/ranking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: myCredential }),
    });
    if (!res.ok) {
      myCredential = null;
      showSigninError('Connexion refusée. Réessaie avec ton compte Gmail.');
      return;
    }
    const data = await res.json();
    document.getElementById('signin-area').hidden = true;
    document.getElementById('my-ranking-area').hidden = false;
    document.getElementById('my-name').textContent = data.user.name;
    document.getElementById('my-email').textContent = data.user.email;
    const img = document.getElementById('my-picture');
    if (data.user.picture) img.src = data.user.picture;
    else img.hidden = true;
    document.getElementById('my-rank').textContent = `${data.rank}`;
    document.getElementById('my-rank-label').textContent = `sur ${data.total} au club — ${data.points} pts`;
    const tbody = document.querySelector('#club-table tbody');
    tbody.innerHTML = '';
    data.table.forEach((p) => {
      const tr = document.createElement('tr');
      if (p.you) tr.className = 'you-row';
      tr.innerHTML = `<td>${p.rank}</td><td>${p.name}${p.you ? ' (toi)' : ''}</td><td>${p.points}</td>`;
      tbody.appendChild(tr);
    });
  } catch {
    showSigninError('Erreur réseau. Réessaie.');
  }
}

document.getElementById('logout-btn').addEventListener('click', () => {
  myCredential = null;
  document.getElementById('my-ranking-area').hidden = true;
  document.getElementById('signin-area').hidden = false;
});

let clubSearchTimer = null;

function clubCard(c, sourceLabel, badgeClass) {
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `
    <h3>${c.name}</h3>
    ${c.owner ? `<p class="meta">👥 ${c.owner}</p>` : ''}
    <p class="meta">📍 ${c.commune || '—'}${c.dep ? `, ${c.dep}` : ''}</p>
    <span class="badge ${badgeClass}">${sourceLabel}</span>
    <a href="https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lon}#map=17/${c.lat}/${c.lon}" target="_blank" rel="noopener">Voir sur la carte →</a>`;
  return card;
}

async function loadClubs() {
  const q = document.getElementById('club-search').value.trim();
  try {
    const res = await fetch(`/api/clubs?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    const count = document.getElementById('clubs-count');
    if (!q) {
      count.textContent = `${data.total} sites de tennis répertoriés dans le recensement officiel`;
    } else {
      count.textContent = `${data.local.length} résultat(s) dans le recensement officiel`
        + (data.osmError ? ' — recherche nationale momentanément indisponible' : ` · ${data.osm.length} lieu(x) trouvé(s) dans toute la France`);
    }
    const list = document.getElementById('clubs-list');
    list.innerHTML = '';
    data.local.slice(0, 120).forEach((c) => list.appendChild(clubCard(c, 'Officiel', 'green')));
    if (data.local.length > 120) {
      const p = document.createElement('p');
      p.className = 'meta';
      p.textContent = `… et ${data.local.length - 120} autres, précise ta recherche.`;
      list.appendChild(p);
    }
    const osmArea = document.getElementById('osm-area');
    osmArea.hidden = !data.osm.length;
    const osmList = document.getElementById('osm-list');
    osmList.innerHTML = '';
    data.osm.forEach((c) => osmList.appendChild(clubCard(c, 'OpenStreetMap', 'orange')));
  } catch {
    document.getElementById('clubs-count').textContent = 'Erreur lors de la recherche. Réessaie.';
  }
}

function onClubSearchInput() {
  clearTimeout(clubSearchTimer);
  clubSearchTimer = setTimeout(loadClubs, 350);
}

document.getElementById('club-search-btn').addEventListener('click', () => {
  clearTimeout(clubSearchTimer);
  loadClubs();
});
document.getElementById('club-search').addEventListener('input', onClubSearchInput);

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
    const badgeClass = t.category === 'Grand Chelem' ? 'orange' : 'green';
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <h3>${t.name}</h3>
      <p class="meta">📍 ${t.place}</p>
      <p class="meta">📅 ${date}</p>
      <p class="meta">👥 ${t.type}</p>
      <span class="badge ${badgeClass}">${t.category}</span>
      ${statusBadge(t.status)}`;
    list.appendChild(card);
  });
}

let map = null;
let markers = [];
let allCourts = [];

function initMap() {
  if (map) return;
  map = L.map('map').setView([20, 0], 2);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map);
  loadCourts();
}

function clearMarkers() {
  markers.forEach((m) => map.removeLayer(m));
  markers = [];
}

function courtMatches(c, query) {
  const haystack = `${c.name} ${c.address} ${c.surface} ${c.indoor ? 'indoor' : 'exterieur extérieur'}`.toLowerCase();
  return haystack.includes(query);
}

function renderCourts() {
  const query = document.getElementById('court-search').value.trim().toLowerCase();
  const filtered = query ? allCourts.filter((c) => courtMatches(c, query)) : allCourts;
  const list = document.getElementById('courts-list');
  list.innerHTML = '';
  document.getElementById('court-count').textContent =
    `${filtered.length} lieu${filtered.length > 1 ? 'x' : ''} trouvé${filtered.length > 1 ? 's' : ''}`;
  clearMarkers();
  filtered.forEach((c) => {
    if (map) {
      const marker = L.marker([c.lat, c.lon])
        .addTo(map)
        .bindPopup(`<strong>${c.name}</strong><br>${c.address}<br>${c.count} court(s) — ${c.surface}`);
      markers.push(marker);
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
  if (map) {
    if (filtered.length === 1) {
      map.setView([filtered[0].lat, filtered[0].lon], 14);
    } else if (filtered.length > 1) {
      const bounds = L.latLngBounds(filtered.map((c) => [c.lat, c.lon]));
      map.fitBounds(bounds, { padding: [40, 40] });
    } else {
      map.setView([20, 0], 2);
    }
  }
}

async function loadCourts() {
  allCourts = await fetchJson('/api/courts');
  renderCourts();
}

document.getElementById('court-search-btn').addEventListener('click', renderCourts);
document.getElementById('court-search').addEventListener('input', renderCourts);

showTab('classement');
loadPlayers();
loadTournaments();
