import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { messageErreur } from '../../api/client';
import ConfirmModal from '../../components/common/ConfirmModal';
import DataTable from '../../components/common/DataTable';
import { ligneEvent } from '../events/affichageEvents';
import '../events/Events.css';
import '../reservations/Reservations.css';

// Colonnes affichees dans la table d'administration des events.
const COLONNES = [
  {
    cle: 'nom',
    titre: 'Nom',
    rendu: (ligne) => <Link to={`/events/${ligne.id}`}>{ligne.nom}</Link>,
  },
  {
    cle: 'organisateur',
    titre: 'Organisateur',
    rendu: (ligne) => (
      <>
        {ligne.organisateur}
        <br />
        <small>{ligne.email}</small>
      </>
    ),
  },
  { cle: 'periode', titre: 'Période' },
  { cle: 'lieu', titre: 'Lieu' },
  { cle: 'participants', titre: 'Participants' },
  {
    cle: 'libelleStatut',
    titre: 'Statut',
    rendu: (ligne) => (
      <span className={`statut statut-${ligne.statut}`}>{ligne.libelleStatut}</span>
    ),
  },
];

function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [actionEnCours, setActionEnCours] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  // Chargement de tous les events pour l'administration.
  async function chargerEvents() {
    setChargement(true);
    setErreur('');
    try {
      const res = await api.get('/events', { params: { all: true } });
      const liste = Array.isArray(res.data?.events) ? res.data.events : [];
      setEvents(liste.map(ligneEvent));
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    chargerEvents();
  }, []);

  // Action d'annulation d'un event.
  async function confirmerAnnulation(event) {
    setActionEnCours(true);
    setErreur('');
    setMessage('');
    try {
      await api.patch(`/events/${event.id}/annuler`);
      setMessage('Event annulé.');
      setConfirmation(null);
      await chargerEvents();
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setActionEnCours(false);
    }
  }

  // Action de suppression d'un event.
  async function confirmerSuppression(event) {
    setActionEnCours(true);
    setErreur('');
    setMessage('');
    try {
      await api.delete(`/events/${event.id}`);
      setMessage('Event supprimé.');
      setConfirmation(null);
      await chargerEvents();
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setActionEnCours(false);
    }
  }

  // Ouverture de la modale de confirmation.
  function demanderConfirmation(type, ligne) {
    if (type === 'annuler') {
      setConfirmation({
        type: 'annuler',
        ligne,
        titre: 'Annuler l’event',
        message:
          'Confirmer l’annulation de cet event ? Les réservations confirmées liées seront annulées.',
        texteConfirmer: 'Annuler l’event',
      });
      return;
    }

    setConfirmation({
      type: 'supprimer',
      ligne,
      titre: 'Supprimer l’event',
      message: 'Confirmer la suppression définitive de cet event ?',
      texteConfirmer: 'Supprimer',
    });
  }

  // Boutons et liens d'action par ligne.
  function rendreActions(ligne) {
    const peutAnnuler =
      ligne.statut !== 'annule' && ligne.statut !== 'termine';

    return (
      <div className="datatable-actions">
        <Link to={`/events/${ligne.id}`}>Détail</Link>
        {peutAnnuler && (
          <button
            type="button"
            onClick={() => demanderConfirmation('annuler', ligne)}
            disabled={actionEnCours}
          >
            Annuler
          </button>
        )}
        <button
          type="button"
          onClick={() => demanderConfirmation('supprimer', ligne)}
          disabled={actionEnCours}
        >
          Supprimer
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1>Administration des events</h1>

      {erreur && <p className="erreur">{erreur}</p>}
      {message && <p className="succes">{message}</p>}

      {chargement ? (
        <p>Chargement...</p>
      ) : (
        <DataTable
          colonnes={COLONNES}
          donnees={events}
          recherche={['nom', 'organisateur', 'email', 'lieu', 'libelleStatut']}
          actions={rendreActions}
        />
      )}

      {confirmation && (
        <ConfirmModal
          ouvert={Boolean(confirmation)}
          titre={confirmation.titre}
          message={confirmation.message}
          texteConfirmer={confirmation.texteConfirmer}
          texteAnnuler="Retour"
          onConfirm={() =>
            confirmation.type === 'annuler'
              ? confirmerAnnulation(confirmation.ligne)
              : confirmerSuppression(confirmation.ligne)
          }
          onCancel={() => setConfirmation(null)}
          chargement={actionEnCours}
        />
      )}
    </div>
  );
}

export default AdminEvents;