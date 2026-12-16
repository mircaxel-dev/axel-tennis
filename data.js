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
  { id: 1, name: 'Open d\'Australie', place: 'Melbourne Park, Melbourne', date: '2027-01-18', category: 'Grand Chelem', type: 'Simple, Double, Mixte', status: 'À venir' },
  { id: 2, name: 'BNP Paribas Open (Indian Wells)', place: 'Indian Wells, Californie', date: '2027-03-10', category: 'Masters 1000', type: 'Simple, Double', status: 'À venir' },
  { id: 3, name: 'Miami Open', place: 'Miami Gardens, Floride', date: '2027-03-24', category: 'Masters 1000', type: 'Simple, Double', status: 'À venir' },
  { id: 4, name: 'Monte-Carlo Masters', place: 'Roquebrune-Cap-Martin, Monaco', date: '2027-04-11', category: 'Masters 1000', type: 'Simple, Double', status: 'À venir' },
  { id: 5, name: 'Interclubs Nationaux', place: 'Clubs de France (FFT)', date: '2027-01-24', category: 'Championnat par équipes', type: 'Équipes (simple et double)', status: 'Inscriptions ouvertes' },
  { id: 6, name: 'Championnats de France individuels', place: 'Longchamp, Paris (FFT)', date: '2027-08-18', category: 'Championnat individuel', type: 'Simple, Double, Mixte', status: 'Inscriptions ouvertes' },
  { id: 7, name: 'Roland-Garros', place: 'Stade Roland-Garros, Paris', date: '2027-05-24', category: 'Grand Chelem', type: 'Simple, Double, Mixte', status: 'À venir' },
  { id: 8, name: 'Wimbledon', place: 'All England Club, Londres', date: '2027-06-28', category: 'Grand Chelem', type: 'Simple, Double, Mixte', status: 'À venir' },
  { id: 9, name: 'US Open', place: 'USTA Billie Jean King Center, New York', date: '2027-08-30', category: 'Grand Chelem', type: 'Simple, Double, Mixte', status: 'À venir' },
  { id: 10, name: 'Coupe Davis — phase finale', place: 'Site à définir (ITF)', date: '2027-09-14', category: 'Compétition par équipes', type: 'Équipes (simple et double)', status: 'À venir' },
  { id: 11, name: 'Billie Jean King Cup — phase finale', place: 'Site à définir (ITF)', date: '2027-11-08', category: 'Compétition par équipes', type: 'Équipes (simple et double)', status: 'À venir' },
  { id: 12, name: 'ATP Finals', place: 'Pala Alpitour, Turin', date: '2027-11-14', category: 'Masters (finale de saison)', type: 'Simple, Double', status: 'À venir' },
];

const courts = [
  { id: 1, name: 'Stade Roland-Garros', address: '2 avenue Gordon Bennett, 75016 Paris', surface: 'Terre battue', indoor: false, count: 22, lat: 48.8468, lon: 2.2502 },
  { id: 2, name: 'All England Lawn Tennis Club (Wimbledon)', address: 'Church Road, Londres, Royaume-Uni', surface: 'Gazon', indoor: false, count: 39, lat: 51.4340, lon: -0.2144 },
  { id: 3, name: 'USTA Billie Jean King National Tennis Center (US Open)', address: 'Flushing Meadows, New York, États-Unis', surface: 'Dur (Laykold)', indoor: false, count: 33, lat: 40.7505, lon: -73.8459 },
  { id: 4, name: 'Melbourne Park (Open d\'Australie)', address: 'Olympic Boulevard, Melbourne, Australie', surface: 'Dur (GreenSet)', indoor: false, count: 33, lat: -37.8206, lon: 144.9833 },
  { id: 5, name: 'Monte-Carlo Country Club', address: '155 avenue Princesse Grace, Roquebrune-Cap-Martin', surface: 'Terre battue', indoor: false, count: 24, lat: 43.7516, lon: 7.4368 },
  { id: 6, name: 'La Caja Mágica (Mutua Madrid Open)', address: 'Camino de Perales, Madrid, Espagne', surface: 'Terre battue', indoor: false, count: 17, lat: 40.3828, lon: -3.6855 },
  { id: 7, name: 'Foro Italico (Internazionali d\'Italia)', address: 'Viale de Gladiatori, Rome, Italie', surface: 'Terre battue', indoor: false, count: 11, lat: 41.9295, lon: 12.4664 },
  { id: 8, name: 'Courts Suzanne Lenglen', address: '2 rue Louis Armand, 75015 Paris', surface: 'Terre battue', indoor: false, count: 10, lat: 48.8309, lon: 2.2749 },
];

module.exports = { players, tournaments, courts };
