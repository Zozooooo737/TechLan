import { useContext, useEffect, useState } from 'react';
import { CartContext } from '../../context/CartContext';

function PeriodeSelector() {
  const { periode, setPeriode } = useContext(CartContext);

  const [dateDebut, setDateDebut] = useState(periode?.dateDebut || '');
  const [dateFin, setDateFin] = useState(periode?.dateFin || '');
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    setDateDebut(periode?.dateDebut || '');
    setDateFin(periode?.dateFin || '');
  }, [periode?.dateDebut, periode?.dateFin]);

  function validerDates(debut, fin) {
    if (!debut || !fin) {
      return 'Veuillez renseigner une date de début et une date de fin.';
    }
    if (fin < debut) {
      return 'La date de fin doit être postérieure ou égale à la date de début.';
    }
    const msParJour = 1000 * 60 * 60 * 24;
    const diffJours = Math.round((new Date(fin) - new Date(debut)) / msParJour) + 1;
    if (diffJours > 30) {
      return 'La période ne peut pas dépasser 30 jours.';
    }
    return '';
  }

  function gererSoumission(e) {
    e.preventDefault();
    setMessage('');
    const errValidation = validerDates(dateDebut, dateFin);
    if (errValidation) {
      setErreur(errValidation);
      return;
    }
    setErreur('');
    setPeriode({ dateDebut, dateFin });
    setMessage(`Période sélectionnée : du ${dateDebut} au ${dateFin}.`);
  }

  function reinitialiserPeriode() {
    setDateDebut('');
    setDateFin('');
    setErreur('');
    setMessage('');
    setPeriode(null);
  }

  return (
    <form onSubmit={gererSoumission}>
      <div>
        <label htmlFor="periode-debut">Date de début</label>
        <input
          id="periode-debut"
          type="date"
          value={dateDebut}
          onChange={(e) => setDateDebut(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="periode-fin">Date de fin</label>
        <input
          id="periode-fin"
          type="date"
          value={dateFin}
          onChange={(e) => setDateFin(e.target.value)}
        />
      </div>

      <div>
        <button type="submit">Appliquer la période</button>
        {periode && (
          <button type="button" onClick={reinitialiserPeriode}>
            Effacer
          </button>
        )}
      </div>

      {erreur && <p role="alert">{erreur}</p>}
      {message && <p>{message}</p>}
    </form>
  );
}

export default PeriodeSelector;