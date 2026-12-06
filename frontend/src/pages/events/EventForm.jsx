import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../api/client';

function EventForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const estModification = Boolean(id);

  const [form, setForm] = useState({
    nom: '',
    description: '',
    dateDebut: '',
    dateFin: '',
    lieu: '',
    nbParticipants: '',
  });
  const [chargement, setChargement] = useState(estModification);
  const [enregistrement, setEnregistrement] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    if (!estModification) return;

    let actif = true;
    setChargement(true);
    setErreur('');

    api
      .get(`/events/${id}`)
      .then((res) => {
        if (!actif) return;
        const ev = res.data.event;
        setForm({
          nom: ev.nom || '',
          description: ev.description || '',
          dateDebut: ev.dateDebut ? ev.dateDebut.slice(0, 10) : '',
          dateFin: ev.dateFin ? ev.dateFin.slice(0, 10) : '',
          lieu: ev.lieu || '',
          nbParticipants: ev.nbParticipants ?? '',
        });
      })
      .catch((err) => {
        if (!actif) return;
        setErreur(err.response?.data?.message || "Impossible de charger l'event.");
      })
      .finally(() => {
        if (actif) setChargement(false);
      });

    return () => {
      actif = false;
    };
  }, [id, estModification]);

  function gererChangement(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function gererSoumission(e) {
    e.preventDefault();
    setErreur('');
    setEnregistrement(true);

    const payload = {
      nom: form.nom.trim(),
      description: form.description.trim() ? form.description.trim() : null,
      dateDebut: form.dateDebut,
      dateFin: form.dateFin,
      lieu: form.lieu.trim() ? form.lieu.trim() : null,
      nbParticipants:
        form.nbParticipants === '' ? null : Number(form.nbParticipants),
    };

    try {
      if (estModification) {
        await api.put(`/events/${id}`, payload);
      } else {
        await api.post('/events', payload);
      }
      navigate('/events');
    } catch (err) {
      setErreur(
        err.response?.data?.message ||
          "Erreur lors de l'enregistrement de l'event."
      );
    } finally {
      setEnregistrement(false);
    }
  }

  if (chargement) {
    return <p>Chargement du formulaire...</p>;
  }

  return (
    <div>
      <h1>{estModification ? "Modifier l'event" : 'Nouvel event'}</h1>
      <Link to="/events">Retour à Mes events</Link>

      {erreur && <p role="alert">{erreur}</p>}

      <form onSubmit={gererSoumission}>
        <div>
          <label htmlFor="nom">Nom *</label>
          <input
            id="nom"
            name="nom"
            type="text"
            required
            value={form.nom}
            onChange={gererChangement}
          />
        </div>

        <div>
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={gererChangement}
          />
        </div>

        <div>
          <label htmlFor="dateDebut">Date de début *</label>
          <input
            id="dateDebut"
            name="dateDebut"
            type="date"
            required
            value={form.dateDebut}
            onChange={gererChangement}
          />
        </div>

        <div>
          <label htmlFor="dateFin">Date de fin *</label>
          <input
            id="dateFin"
            name="dateFin"
            type="date"
            required
            value={form.dateFin}
            onChange={gererChangement}
          />
        </div>

        <div>
          <label htmlFor="lieu">Lieu</label>
          <input
            id="lieu"
            name="lieu"
            type="text"
            value={form.lieu}
            onChange={gererChangement}
          />
        </div>

        <div>
          <label htmlFor="nbParticipants">Nombre de participants</label>
          <input
            id="nbParticipants"
            name="nbParticipants"
            type="number"
            min="1"
            value={form.nbParticipants}
            onChange={gererChangement}
          />
        </div>

        <button type="submit" disabled={enregistrement}>
          {enregistrement
            ? 'Enregistrement...'
            : estModification
              ? 'Enregistrer les modifications'
              : "Créer l'event"}
        </button>
      </form>
    </div>
  );
}

export default EventForm;