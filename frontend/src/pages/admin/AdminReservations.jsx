import { useEffect, useState } from 'react';
import api, { messageErreur } from '../../api/client';
import DataTable from '../../components/common/DataTable';
import ConfirmModal from '../../components/common/ConfirmModal';
import { ligneReservation } from '../reservations/affichage';
import '../reservations/Reservations.css';

// Colonnes du tableau
const colonnes = [
  { cle: 'id', titre: 'N°' },
  {
    cle: 'client',
    titre: 'Client',
    rendu: (ligne) => (
      <>
        {ligne.client}
        <br />
        <small>{ligne.email}</small>
      </>
    ),
  },
  { cle: 'materiel', titre: 'Matériel' },
  { cle: 'quantite', titre: 'Quantité' },
  { cle: 'periode', titre: 'Période' },
  { cle: 'event', titre: 'Event', rendu: (ligne) => ligne.event || '-' },
  {
    cle: 'statut',
    titre: 'Statut',
    rendu: (ligne) => <span className={`statut statut-${ligne.statut}`}>{ligne.libelleStatut}</span>,
  },
];

// Page admin de toutes les réservations
function AdminReservations() {
  const [reservations, setReservations] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [aAnnuler, setAAnnuler] = useState(null);
  const [annulationEnCours, setAnnulationEnCours] = useState(false);

  // Chargement de toutes les réservations
  async function charger() {
    try {
      const reponse = await api.get('/reservations', { params: { all: true } });
      setReservations(reponse.data.reservations.map(ligneReservation));
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  // Annulation après confirmation
  async function confirmerAnnulation() {
    setAnnulationEnCours(true);
    setErreur('');
    setMessage('');
    try {
      await api.patch(`/reservations/${aAnnuler.id}/cancel`);
      setMessage(`La réservation n°${aAnnuler.id} de ${aAnnuler.client} est annulée.`);
      await charger();
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setAnnulationEnCours(false);
      setAAnnuler(null);
    }
  }

  // Bouton d'annulation sur les réservations à venir ou en cours
  function actions(ligne) {
    if (ligne.statut !== 'confirmee' && ligne.statut !== 'en_cours') {
      return null;
    }
    return <button onClick={() => setAAnnuler(ligne)}>Annuler</button>;
  }

  return (
    <div>
      <h1>Administration des réservations</h1>

      {erreur && <p className="erreur">{erreur}</p>}
      {message && <p className="succes">{message}</p>}

      {chargement ? (
        <p>Chargement...</p>
      ) : (
        <DataTable
          colonnes={colonnes}
          donnees={reservations}
          recherche={['client', 'email', 'materiel', 'event', 'libelleStatut']}
          actions={actions}
        />
      )}

      {/* Confirmation de l'annulation */}
      <ConfirmModal
        ouvert={aAnnuler !== null}
        titre="Annuler la réservation"
        message={aAnnuler ? `Annuler la réservation n°${aAnnuler.id} de ${aAnnuler.client} : ${aAnnuler.quantite} × ${aAnnuler.materiel} (${aAnnuler.periode}) ?` : ''}
        texteConfirmer="Annuler la réservation"
        texteAnnuler="Retour"
        onConfirm={confirmerAnnulation}
        onCancel={() => setAAnnuler(null)}
        chargement={annulationEnCours}
      />
    </div>
  );
}

export default AdminReservations;
