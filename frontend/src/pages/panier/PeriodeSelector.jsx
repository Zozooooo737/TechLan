import { useContext, useEffect, useState } from 'react';
import api, { messageErreur } from '../../api/client';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';

function normaliserDateInput(valeur) {
  if (!valeur) return '';
  return String(valeur).slice(0, 10);
}

function PeriodeSelector() {
  const { periode, setPeriode } = useContext(CartContext);
  const { user, chargement } = useContext(AuthContext);

  const [events, setEvents] = useState([]);
  const [chargementEvents, setChargementEvents] = useState(true);
  const [erreurEvents, setErreurEvents] = useState('');

  const [selectedEventId, setSelectedEventId] = useState(
    periode?.eventId ? String(periode.eventId) : ''
  );
  const [dateDebut, setDateDebut] = useState(
    normaliserDateInput(periode?.dateDebut)
  );
  const [dateFin, setDateFin] = useState(
    normaliserDateInput(periode?.dateFin)
  );
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    // Pas d'events à charger pour un visiteur
    if (chargement) return;
    if (!user) {
      setEvents([]);
      setErreurEvents('');
      setChargementEvents(false);
      return;
    }

    let actif = true;
    setChargementEvents(true);
    setErreurEvents('');

    api
      .get('/events')
      .then((res) => {
        if (!actif) return;
        const liste = Array.isArray(res.data)
          ? res.data
          : res.data?.events || [];
        const aVenir = liste.filter(
          (ev) => ev.statutCalcule === 'a_venir' && ev.statut !== 'annule'
        );
        setEvents(aVenir);
      })
      .catch((err) => {
        if (!actif) return;
        setEvents([]);
        setErreurEvents(messageErreur(err));
      })
      .finally(() => {
        if (actif) setChargementEvents(false);
      });

    return () => {
      actif = false;
    };
  }, [user, chargement]);

  useEffect(() => {
    setSelectedEventId(periode?.eventId ? String(periode.eventId) : '');
    setDateDebut(normaliserDateInput(periode?.dateDebut));
    setDateFin(normaliserDateInput(periode?.dateFin));
  }, [periode?.eventId, periode?.dateDebut, periode?.dateFin]);

  const modeEventActif = Boolean(selectedEventId);

  function gererChangementEvent(e) {
    const nouvelEventId = e.target.value;
    setSelectedEventId(nouvelEventId);
    setErreur('');
    setMessage('');

    if (!nouvelEventId) {
      setPeriode(
        dateDebut && dateFin
          ? { eventId: null, dateDebut, dateFin }
          : null
      );
      return;
    }

    const ev = events.find((item) => String(item.id) === String(nouvelEventId));
    if (!ev) return;

    const debut = normaliserDateInput(ev.dateDebut);
    const fin = normaliserDateInput(ev.dateFin);
    setDateDebut(debut);
    setDateFin(fin);
    setPeriode({
      eventId: ev.id,
      dateDebut: debut,
      dateFin: fin,
    });
    setMessage(`Période figée sur l'event : ${ev.nom}`);
  }

  function validerDatesLibres(debut, fin) {
    if (!debut || !fin) {
      return 'Veuillez renseigner une date de début et une date de fin.';
    }
    if (fin < debut) {
      return 'La date de fin doit être postérieure ou égale à la date de début.';
    }
    const msParJour = 1000 * 60 * 60 * 24;
    const diffJours =
      Math.round((new Date(fin) - new Date(debut)) / msParJour) + 1;
    if (diffJours > 30) {
      return 'La période ne peut pas dépasser 30 jours.';
    }
    return '';
  }

  function gererSoumission(e) {
    e.preventDefault();
    setMessage('');

    if (selectedEventId) {
      const ev = events.find(
        (item) => String(item.id) === String(selectedEventId)
      );
      if (!ev) {
        setErreur('Event sélectionné introuvable.');
        return;
      }
      const debut = normaliserDateInput(ev.dateDebut);
      const fin = normaliserDateInput(ev.dateFin);
      setErreur('');
      setPeriode({
        eventId: ev.id,
        dateDebut: debut,
        dateFin: fin,
      });
      setMessage(`Période figée sur l'event : ${ev.nom}`);
      return;
    }

    const errValidation = validerDatesLibres(dateDebut, dateFin);
    if (errValidation) {
      setErreur(errValidation);
      return;
    }

    setErreur('');
    setPeriode({
      eventId: null,
      dateDebut,
      dateFin,
    });
    setMessage('Période appliquée');
  }

  function reinitialiserPeriode() {
    setSelectedEventId('');
    setDateDebut('');
    setDateFin('');
    setErreur('');
    setMessage('');
    setPeriode(null);
  }

  const blocStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    whiteSpace: 'nowrap',
  };

  return (
    <div style={{ marginBottom: '16px', overflowX: 'auto' }}>
      <form
        onSubmit={gererSoumission}
        style={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'nowrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          padding: '8px 12px',
          border: '1px solid #cbd5e1',
          borderRadius: '10px',
          backgroundColor: '#ffffff',
          width: 'fit-content',
          minWidth: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            flexWrap: 'nowrap',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div style={blocStyle}>
            <label htmlFor="periode-event" style={{ fontSize: '13px', fontWeight: 600 }}>
              Event
            </label>
            <select
              id="periode-event"
              value={selectedEventId}
              disabled={chargementEvents}
              onChange={gererChangementEvent}
              style={{ padding: '4px 8px', fontSize: '13px' }}
            >
              <option value="">Choisir un event</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.nom}
                </option>
              ))}
            </select>
          </div>

          <div style={blocStyle}>
            <label htmlFor="periode-debut" style={{ fontSize: '13px', fontWeight: 600 }}>
              Début
            </label>
            <input
              id="periode-debut"
              type="date"
              value={dateDebut}
              disabled={modeEventActif}
              onChange={(e) => setDateDebut(e.target.value)}
              style={{ padding: '4px 8px', fontSize: '13px' }}
            />
          </div>

          <div style={blocStyle}>
            <label htmlFor="periode-fin" style={{ fontSize: '13px', fontWeight: 600 }}>
              Fin
            </label>
            <input
              id="periode-fin"
              type="date"
              value={dateFin}
              disabled={modeEventActif}
              onChange={(e) => setDateFin(e.target.value)}
              style={{ padding: '4px 8px', fontSize: '13px' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <button
            type="submit"
            style={{ padding: '6px 12px', fontSize: '13px', cursor: 'pointer' }}
          >
            Appliquer
          </button>

          {periode && (
            <button
              type="button"
              onClick={reinitialiserPeriode}
              style={{ padding: '6px 12px', fontSize: '13px', cursor: 'pointer' }}
            >
              Effacer
            </button>
          )}
        </div>
      </form>

      {erreurEvents && (
        <p role="alert" style={{ marginTop: '8px', color: '#b91c1c', fontSize: '13px' }}>
          {erreurEvents}
        </p>
      )}

      {erreur && (
        <p role="alert" style={{ marginTop: '8px', color: '#b91c1c', fontSize: '13px' }}>
          {erreur}
        </p>
      )}

      {message && !erreur && (
        <p style={{ marginTop: '8px', color: '#047857', fontSize: '13px' }}>
          {message}
        </p>
      )}
    </div>
  );
}

export default PeriodeSelector;