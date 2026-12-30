/* Suggestions du premier lancement. Modifie-les librement. Domaines : corps, esprit, amour, travail, argent, joie. */
export const MOTS = ['Éclore', 'Douceur', 'Audace', 'Racines', 'Élan', 'Équilibre', 'Lumière', 'Confiance'];
export const OBJECTIFS = [
  {t: 'Courir 10 km', dom: 'corps', steps: ['Choisir un plan d’entraînement', 'Courir 3 km sans pause', 'Courir 5 km', 'Courir 8 km']},
  {t: 'Retrouver un bon sommeil', dom: 'corps', steps: ['Choisir une heure de coucher', 'Poser le téléphone hors de la chambre', 'Tenir deux semaines']},
  {t: 'Lire 12 livres', dom: 'esprit', target: 12, unit: 'livres', step: 1},
  {t: 'Apprendre une langue', dom: 'esprit', steps: ['Choisir ma méthode', 'Tenir un mois', 'Avoir une première conversation']},
  {t: 'Passer du temps à deux', dom: 'amour', target: 24, unit: 'moments', step: 1},
  {t: 'Voir plus souvent mes proches', dom: 'amour', steps: ['Lister les personnes qui comptent', 'Appeler quelqu’un chaque semaine', 'Organiser un week-end ensemble']},
  {t: 'Lancer mon projet', dom: 'travail', steps: ['Décrire l’idée en une phrase', 'En parler à trois personnes', 'Créer une première version', 'La montrer au public']},
  {t: 'Changer de métier', dom: 'travail', steps: ['Lister ce qui me plaît', 'Rencontrer deux professionnels', 'Commencer une formation']},
  {t: 'Me constituer une épargne', dom: 'argent', target: 1000, unit: '€', step: 50},
  {t: 'Préparer un beau voyage', dom: 'joie', steps: ['Choisir la destination', 'Fixer un budget', 'Bloquer les dates', 'Réserver']},
  {t: 'Reprendre une activité créative', dom: 'joie', steps: ['Rassembler le matériel', 'Bloquer un créneau par semaine', 'Terminer une première pièce']},
  {t: 'Créer un petit jardin', dom: 'joie', steps: ['Repérer la lumière', 'Choisir trois plantes', 'Tout mettre en pot']},
];
export const HABITUDES = [
  {t: 'Boire assez d’eau'}, {t: 'Bouger 30 minutes', days: [1, 3, 5]}, {t: 'Lire 10 pages'}, {t: 'Sortir prendre l’air'},
  {t: 'Écrire trois lignes'}, {t: 'Une soirée sans écran', days: [0, 3]}, {t: 'Créer quelque chose', days: [6, 0]}, {t: 'Préparer ma semaine', days: [0]},
];
