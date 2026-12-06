import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { messageErreur } from '../../api/client';
import DataTable from '../../components/common/DataTable';
import ConfirmModal from '../../components/common/ConfirmModal';
import { ligneReservation } from './affichage';
import './Reservations.css';

// Colonnes du tableau
const colonnes = [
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

// Page des réservations de l'utilisateur connecté
function MesReservations() {
  const [reservations, setReservations] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [aAnnuler, setAAnnuler] = useState(null);
  const [annulationEnCours, setAnnulationEnCours] = useState(false);

  // Chargement de mes réservations
  async function charger() {
    try {
      const reponse = await api.get('/reservations');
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
      setMessage(`La réservation de ${aAnnuler.materiel} est annulée.`);
      await charger();
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setAnnulationEnCours(false);
      setAAnnuler(null);
    }
  }

  // Bouton d'annulation tant que la réservation n'a pas commencé
  function actions(ligne) {
    if (ligne.statut !== 'confirmee') {
      return null;
    }
    return <button onClick={() => setAAnnuler(ligne)}>Annuler</button>;
  }

  return (
    <div>
      <h1>Mes réservations</h1>

      {erreur && <p className="erreur">{erreur}</p>}
      {message && <p className="succes">{message}</p>}

      {chargement ? (
        <p>Chargement...</p>
      ) : reservations.length === 0 && !erreur ? (
        <p>Tu n'as encore aucune réservation. <Link to="/">Parcourir le catalogue</Link></p>
      ) : (
        <DataTable
          colonnes={colonnes}
          donnees={reservations}
          recherche={['materiel', 'event', 'libelleStatut']}
          actions={actions}
        />
      )}

      {/* Confirmation de l'annulation */}
      <ConfirmModal
        ouvert={aAnnuler !== null}
        titre="Annuler la réservation"
        message={aAnnuler ? `Annuler la réservation de ${aAnnuler.quantite} × ${aAnnuler.materiel} (${aAnnuler.periode}) ?` : ''}
        texteConfirmer="Annuler la réservation"
        texteAnnuler="Retour"
        onConfirm={confirmerAnnulation}
        onCancel={() => setAAnnuler(null)}
        chargement={annulationEnCours}
      />
    </div>
  );
}

export default MesReservations;
