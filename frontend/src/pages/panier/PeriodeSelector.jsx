import { useContext, useEffect, useState } from 'react';
import api, { messageErreur } from '../../api/client';
import { CartContext } from '../../context/CartContext';

function normaliserDateInput(valeur) {
  if (!valeur) return '';
  return String(valeur).slice(0, 10);
}

function PeriodeSelector() {
  const { periode, setPeriode } = useContext(CartContext);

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
  }, []);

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

  return (
    <div className="mb-4">
      <form
        onSubmit={gererSoumission}
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm"
      >
        <div className="flex flex-1 flex-nowrap items-center divide-x divide-slate-200">
          <div className="flex flex-1 items-center justify-between gap-2 px-3 py-1">
            <label
              htmlFor="periode-event"
              className="whitespace-nowrap text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Event
            </label>
            <select
              id="periode-event"
              value={selectedEventId}
              disabled={chargementEvents}
              onChange={gererChangementEvent}
              className="border-0 bg-transparent text-sm font-medium text-slate-900 focus:outline-none"
            >
              <option value="">Choisir un event</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.nom}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-1 items-center justify-between gap-2 px-3 py-1">
            <label
              htmlFor="periode-debut"
              className="whitespace-nowrap text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Début
            </label>
            <input
              id="periode-debut"
              type="date"
              value={dateDebut}
              disabled={modeEventActif}
              onChange={(e) => setDateDebut(e.target.value)}
              className="border-0 bg-transparent text-sm font-medium text-slate-900 focus:outline-none disabled:opacity-50"
            />
          </div>

          <div className="flex flex-1 items-center justify-between gap-2 px-3 py-1">
            <label
              htmlFor="periode-fin"
              className="whitespace-nowrap text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Fin
            </label>
            <input
              id="periode-fin"
              type="date"
              value={dateFin}
              disabled={modeEventActif}
              onChange={(e) => setDateFin(e.target.value)}
              className="border-0 bg-transparent text-sm font-medium text-slate-900 focus:outline-none disabled:opacity-50"
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 px-1">
          <button
            type="submit"
            className="whitespace-nowrap rounded-lg bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Appliquer
          </button>

          {periode && (
            <button
              type="button"
              onClick={reinitialiserPeriode}
              className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Effacer
            </button>
          )}
        </div>
      </form>

      {erreurEvents && (
        <p
          role="alert"
          className="mt-2 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700"
        >
          {erreurEvents}
        </p>
      )}

      {erreur && (
        <p
          role="alert"
          className="mt-2 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700"
        >
          {erreur}
        </p>
      )}

      {message && !erreur && (
        <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
          {message}
        </p>
      )}
    </div>
  );
}

export default PeriodeSelector;