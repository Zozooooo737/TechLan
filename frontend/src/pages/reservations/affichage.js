const STATUTS = {
  confirmee: 'Confirmée',
  en_cours: 'En cours',
  terminee: 'Terminée',
  annulee: 'Annulée',
};

// Libellé affiché d'un statut
export function libelleStatut(statut) {
  return STATUTS[statut] || statut;
}

// Date AAAA-MM-JJ affichée en JJ/MM/AAAA
export function formaterDate(date) {
  return date.split('-').reverse().join('/');
}

// Réservation mise à plat pour le tableau
export function ligneReservation(reservation) {
  return {
    id: reservation.id,
    materiel: reservation.Equipment.nom,
    quantite: reservation.quantite,
    periode: `${formaterDate(reservation.dateDebut)} → ${formaterDate(reservation.dateFin)}`,
    dateDebut: reservation.dateDebut,
    dateFin: reservation.dateFin,
    event: reservation.Event ? reservation.Event.nom : '',
    statut: reservation.statutCalcule,
    libelleStatut: libelleStatut(reservation.statutCalcule),
    client: `${reservation.User.prenom} ${reservation.User.nom}`,
    email: reservation.User.email,
  };
}
