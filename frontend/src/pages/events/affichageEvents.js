import { formaterDate } from '../reservations/affichage';

const STATUTS = {
  a_venir: 'À venir',
  en_cours: 'En cours',
  termine: 'Terminé',
  annule: 'Annulé',
};

// Retourne le libelle lisible associe a un statut d'event.
export function libelleStatutEvent(statut) {
  return STATUTS[statut] || statut;
}

// Convertit un event de l'API en objet plat pour DataTable.
export function ligneEvent(event) {
  return {
    id: event.id,
    nom: event.nom,
    periode: `${formaterDate(event.dateDebut)} → ${formaterDate(event.dateFin)}`,
    lieu: event.lieu || '-',
    participants: event.nbParticipants ?? '-',
    statut: event.statutCalcule,
    libelleStatut: libelleStatutEvent(event.statutCalcule),
    organisateur: event.organisateur
      ? `${event.organisateur.prenom} ${event.organisateur.nom}`
      : '',
    email: event.organisateur ? event.organisateur.email : '',
  };
}