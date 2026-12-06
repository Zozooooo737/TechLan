import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { messageErreur } from '../../api/client';
import ConfirmModal from '../../components/common/ConfirmModal';
import DataTable from '../../components/common/DataTable';
import '../reservations/Reservations.css';
import './Events.css';
import { ligneEvent } from './affichageEvents';

// Colonnes affichees dans la table des events.
const COLONNES = [
  {
    cle: 'nom',
    titre: 'Nom',
    rendu: (ligne) => <Link to={`/events/${ligne.id}`}>{ligne.nom}</Link>,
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

function MesEvents() {
  const [events, setEvents] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [actionEnCours, setActionEnCours] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  // Chargement de la liste des events de l'utilisateur.
  async function chargerEvents() {
    setChargement(true);
    setErreur('');
    try {
      const res = await api.get('/events');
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
    const peutModifierOuAnnuler =
      ligne.statut !== 'annule' && ligne.statut !== 'termine';

    return (
      <div className="datatable-actions">
        <Link to={`/events/${ligne.id}`}>Détail</Link>
        {peutModifierOuAnnuler && (
          <>
            <Link to={`/events/${ligne.id}/modifier`}>Modifier</Link>
            <button
              type="button"
              onClick={() => demanderConfirmation('annuler', ligne)}
              disabled={actionEnCours}
            >
              Annuler
            </button>
          </>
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
      <div>
        <h1>Mes events</h1>
        <Link to="/events/nouveau">Nouvel event</Link>
      </div>

      {erreur && <p className="erreur">{erreur}</p>}
      {message && <p className="succes">{message}</p>}

      {chargement ? (
        <p>Chargement...</p>
      ) : (
        <DataTable
          colonnes={COLONNES}
          donnees={events}
          recherche={['nom', 'lieu', 'libelleStatut']}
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

export default MesEvents;