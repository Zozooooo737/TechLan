import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import ConfirmModal from '../../components/common/ConfirmModal';

function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [actionEnCours, setActionEnCours] = useState(false);
  const [modale, setModale] = useState({
    ouvert: false,
    type: null,
    event: null,
  });

  async function chargerTousLesEvents() {
    setChargement(true);
    setErreur('');
    try {
      const res = await api.get('/events?all=true');
      setEvents(res.data.events || []);
    } catch (err) {
      setErreur(
        err.response?.data?.message ||
          'Impossible de charger la liste des events.'
      );
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    chargerTousLesEvents();
  }, []);

  function ouvrirConfirmation(type, event) {
    setModale({ ouvert: true, type, event });
  }

  function fermerConfirmation() {
    if (actionEnCours) return;
    setModale({ ouvert: false, type: null, event: null });
  }

  async function confirmerAction() {
    if (!modale.event || !modale.type) return;
    setActionEnCours(true);
    setErreur('');

    try {
      if (modale.type === 'cancel') {
        await api.patch(`/events/${modale.event.id}/cancel`);
      } else if (modale.type === 'delete') {
        await api.delete(`/events/${modale.event.id}`);
      }
      fermerConfirmation();
      await chargerTousLesEvents();
    } catch (err) {
      setErreur(err.response?.data?.message || "L'action a échoué.");
      fermerConfirmation();
    } finally {
      setActionEnCours(false);
    }
  }

  const estAnnulation = modale.type === 'cancel';

  return (
    <div>
      <h1>Administration des events</h1>

      {erreur && <p role="alert">{erreur}</p>}

      {chargement ? (
        <p>Chargement des events...</p>
      ) : events.length === 0 ? (
        <p>Aucun event enregistré.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Organisateur</th>
              <th>Dates</th>
              <th>Lieu</th>
              <th>Participants</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => {
              const estAnnule = event.statut === 'annule';
              const estTermine = event.statutCalcule === 'termine';

              return (
                <tr key={event.id}>
                  <td>
                    <Link to={`/events/${event.id}`}>{event.nom}</Link>
                  </td>
                  <td>
                    {event.organisateur
                      ? `${event.organisateur.prenom} ${event.organisateur.nom}`
                      : `#${event.organisateurId}`}
                  </td>
                  <td>
                    {event.dateDebut} au {event.dateFin}
                  </td>
                  <td>{event.lieu || '-'}</td>
                  <td>{event.nbParticipants ?? '-'}</td>
                  <td>{event.statutCalcule || event.statut}</td>
                  <td>
                    <Link to={`/events/${event.id}`}>Détail</Link>
                    {!estAnnule && !estTermine && (
                      <>
                        {' '}
                        <button
                          type="button"
                          onClick={() => ouvrirConfirmation('cancel', event)}
                        >
                          Annuler
                        </button>
                      </>
                    )}
                    {' '}
                    <button
                      type="button"
                      onClick={() => ouvrirConfirmation('delete', event)}
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <ConfirmModal
        ouvert={modale.ouvert}
        titre={estAnnulation ? "Annuler l'event" : "Supprimer l'event"}
        message={
          modale.event
            ? estAnnulation
              ? `Confirmer l'annulation de "${modale.event.nom}" ? Les réservations confirmées liées seront annulées.`
              : `Confirmer la suppression définitive de "${modale.event.nom}" ?`
            : ''
        }
        texteConfirmer={estAnnulation ? "Annuler l'event" : 'Supprimer'}
        texteAnnuler="Retour"
        onConfirm={confirmerAction}
        onCancel={fermerConfirmation}
        chargement={actionEnCours}
      />
    </div>
  );
}

export default AdminEvents; 