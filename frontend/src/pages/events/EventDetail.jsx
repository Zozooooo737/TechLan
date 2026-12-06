import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../api/client';
import ConfirmModal from '../../components/common/ConfirmModal';

function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [actionEnCours, setActionEnCours] = useState(false);
  const [modale, setModale] = useState({
    ouvert: false,
    type: null,
  });

  async function chargerDetails() {
    setChargement(true);
    setErreur('');
    try {
      const [resEvent, resReservations] = await Promise.all([
        api.get(`/events/${id}`),
        api.get(`/events/${id}/reservations`),
      ]);
      setEvent(resEvent.data.event);
      setReservations(resReservations.data.reservations || []);
    } catch (err) {
      setErreur(
        err.response?.data?.message || "Impossible de charger le détail de l'event."
      );
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    chargerDetails();
  }, [id]);

  function ouvrirConfirmation(type) {
    setModale({ ouvert: true, type });
  }

  function fermerConfirmation() {
    if (actionEnCours) return;
    setModale({ ouvert: false, type: null });
  }

  async function confirmerAction() {
    if (!modale.type) return;
    setActionEnCours(true);
    setErreur('');

    try {
      if (modale.type === 'cancel') {
        await api.patch(`/events/${id}/cancel`);
        fermerConfirmation();
        await chargerDetails();
      } else if (modale.type === 'delete') {
        await api.delete(`/events/${id}`);
        fermerConfirmation();
        navigate('/events');
      }
    } catch (err) {
      setErreur(err.response?.data?.message || "L'action a échoué.");
      fermerConfirmation();
    } finally {
      setActionEnCours(false);
    }
  }

  if (chargement) {
    return <p>Chargement de l'event...</p>;
  }

  if (!event) {
    return (
      <div>
        <h1>Event n°{id}</h1>
        {erreur && <p role="alert">{erreur}</p>}
        <Link to="/events">Retour à Mes events</Link>
      </div>
    );
  }

  const estAnnule = event.statut === 'annule';
  const estTermine = event.statutCalcule === 'termine';
  const estAnnulation = modale.type === 'cancel';

  return (
    <div>
      <div>
        <Link to="/events">Retour à Mes events</Link>
        <h1>{event.nom}</h1>
      </div>

      {erreur && <p role="alert">{erreur}</p>}

      <div>
        <p>
          <strong>Statut :</strong> {event.statutCalcule || event.statut}
        </p>
        <p>
          <strong>Dates :</strong> {event.dateDebut} au {event.dateFin}
        </p>
        <p>
          <strong>Lieu :</strong> {event.lieu || '-'}
        </p>
        <p>
          <strong>Participants :</strong> {event.nbParticipants ?? '-'}
        </p>
        {event.organisateur && (
          <p>
            <strong>Organisateur :</strong> {event.organisateur.prenom}{' '}
            {event.organisateur.nom} ({event.organisateur.email})
          </p>
        )}
        <p>
          <strong>Description :</strong> {event.description || 'Aucune description.'}
        </p>
      </div>

      <div>
        {!estAnnule && !estTermine && (
          <>
            <Link to={`/events/${event.id}/modifier`}>Modifier</Link>{' '}
            <button type="button" onClick={() => ouvrirConfirmation('cancel')}>
              Annuler l'event
            </button>{' '}
          </>
        )}
        <button type="button" onClick={() => ouvrirConfirmation('delete')}>
          Supprimer
        </button>
      </div>

      <h2>Réservations liées</h2>

      {reservations.length === 0 ? (
        <p>Aucune réservation liée à cet event.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Matériel</th>
              <th>Catégorie</th>
              <th>Utilisateur</th>
              <th>Quantité</th>
              <th>Dates</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((resa) => (
              <tr key={resa.id}>
                <td>{resa.Equipment?.nom || `#${resa.equipmentId}`}</td>
                <td>{resa.Equipment?.categorie || '-'}</td>
                <td>
                  {resa.User
                    ? `${resa.User.prenom} ${resa.User.nom}`
                    : `#${resa.userId}`}
                </td>
                <td>{resa.quantite}</td>
                <td>
                  {resa.dateDebut} au {resa.dateFin}
                </td>
                <td>{resa.statut}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <ConfirmModal
        ouvert={modale.ouvert}
        titre={estAnnulation ? "Annuler l'event" : "Supprimer l'event"}
        message={
          estAnnulation
            ? `Confirmer l'annulation de "${event.nom}" ? Les réservations confirmées liées seront annulées.`
            : `Confirmer la suppression définitive de "${event.nom}" ?`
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

export default EventDetail;