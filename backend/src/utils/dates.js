// Date du jour
function aujourdhui() {
  const date = new Date();
  const annee = date.getFullYear();
  const mois = String(date.getMonth() + 1).padStart(2, '0');
  const jour = String(date.getDate()).padStart(2, '0');
  return `${annee}-${mois}-${jour}`;
}

// Nombre de jours d'une période
function nbJours(dateDebut, dateFin) {
  const debut = new Date(dateDebut);
  const fin = new Date(dateFin);
  return Math.round((fin - debut) / (24 * 60 * 60 * 1000)) + 1;
}

// Décale une date de N jours
function ajouterJours(date, nombre) {
  const resultat = new Date(date);
  resultat.setUTCDate(resultat.getUTCDate() + nombre);
  return resultat.toISOString().slice(0, 10);
}

module.exports = { aujourdhui, nbJours, ajouterJours };
