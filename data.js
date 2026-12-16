const players = [
  { id: 1, name: 'Axel Martin', club: 'TC Central', category: 'Senior', points: 1520, matches: 24, wins: 18 },
  { id: 2, name: 'Lucas Bernard', club: 'TC Central', category: 'Senior', points: 1445, matches: 22, wins: 15 },
  { id: 3, name: 'Emma Dubois', club: 'AS Tennis Sud', category: 'Senior', points: 1390, matches: 21, wins: 14 },
  { id: 4, name: 'Hugo Petit', club: 'Racquet Club', category: 'Senior', points: 1280, matches: 20, wins: 12 },
  { id: 5, name: 'Chloé Moreau', club: 'AS Tennis Sud', category: 'Senior', points: 1215, matches: 19, wins: 11 },
  { id: 6, name: 'Nathan Leroy', club: 'Racquet Club', category: 'Senior', points: 1130, matches: 18, wins: 9 },
  { id: 7, name: 'Léa Fontaine', club: 'TC Central', category: 'Junior', points: 1060, matches: 17, wins: 9 },
  { id: 8, name: 'Théo Girard', club: 'AS Tennis Sud', category: 'Senior', points: 985, matches: 16, wins: 7 },
  { id: 9, name: 'Manon Roux', club: 'Racquet Club', category: 'Junior', points: 920, matches: 15, wins: 6 },
  { id: 10, name: 'Enzo Blanc', club: 'TC Central', category: 'Senior', points: 840, matches: 14, wins: 5 },
];

const tournaments = [
  { id: 1, name: 'Open du Printemps', place: 'TC Central', date: '2026-04-18', category: 'Tournoi club', status: 'Inscriptions ouvertes' },
  { id: 2, name: 'Championnat Régional', place: 'Racquet Club', date: '2026-05-09', category: 'Régional', status: 'Inscriptions ouvertes' },
  { id: 3, name: 'Tournoi de Double', place: 'AS Tennis Sud', date: '2026-06-06', category: 'Tournoi club', status: 'Bientôt' },
  { id: 4, name: 'Critérium Jeunes', place: 'TC Central', date: '2026-06-20', category: 'Junior', status: 'Bientôt' },
  { id: 5, name: 'Open d\'Été', place: 'Racquet Club', date: '2026-07-11', category: 'Régional', status: 'Bientôt' },
];

const courts = [
  { id: 1, name: 'TC Central', address: '12 avenue du Sport', surface: 'Terre battue', indoor: false, count: 6, lat: 48.8566, lon: 2.3522 },
  { id: 2, name: 'Racquet Club', address: '5 rue des Champions', surface: 'Dur', indoor: true, count: 4, lat: 48.8738, lon: 2.2950 },
  { id: 3, name: 'AS Tennis Sud', address: '30 chemin du Court', surface: 'Gazon synthétique', indoor: false, count: 3, lat: 48.8330, lon: 2.3250 },
  { id: 4, name: 'Complexe Municipal Nord', address: '1 allée des Tennis', surface: 'Dur', indoor: false, count: 2, lat: 48.8990, lon: 2.3400 },
  { id: 5, name: 'Tennis Club de l\'Ouest', address: '22 boulevard Ouest', surface: 'Terre battue', indoor: false, count: 4, lat: 48.8420, lon: 2.2500 },
  { id: 6, name: 'Hall Tennis Indoor Est', address: '8 rue du Rideau', surface: 'Dur', indoor: true, count: 5, lat: 48.8620, lon: 2.4200 },
];

module.exports = { players, tournaments, courts };
