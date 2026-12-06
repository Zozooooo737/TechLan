import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { messageErreur } from '../../api/client';
import '../../components/common/DataTable.css';
import { CartContext } from '../../context/CartContext';
import { formaterDate } from '../reservations/affichage';
import './Panier.css';

function Panier() {
  const navigate = useNavigate();
  const {
    lignes,
    modifierLigne,
    retirerLigne,
    vider,
    validerPanier,
  } = useContext(CartContext);

  const [events, setEvents] = useState([]);
  const [chargementEvents, setChargementEvents] = useState(true);
  const [validationEnCours, setValidationEnCours] = useState(false);
  const [erreur, setErreur] = useState('');
  const [lignesRefusees, setLignesRefusees] = useState([]);

  // Chargement des events disponibles pour l'affectation des lignes.
  useEffect(() => {
    let actif = true;
    setChargementEvents(true);

    api
      .get('/events')
      .then((res) => {
        if (!actif) return;
        const liste = res.data.events || [];
        const disponibles = liste.filter(
          (ev) => ev.statut !== 'annule' && ev.statutCalcule !== 'termine'
        );
        setEvents(disponibles);
      })
      .catch((err) => {
        if (!actif) return;
        setErreur(messageErreur(err));
      })
      .finally(() => {
        if (actif) setChargementEvents(false);
      });

    return () => {
      actif = false;
    };
  }, []);

  function changerModeLigne(index, mode) {
    if (mode === 'event') {
      const premierEvent = events[0];
      modifierLigne(index, {
        eventId: premierEvent ? premierEvent.id : '',
        dateDebut: '',
        dateFin: '',
      });
    } else {
      modifierLigne(index, {
        eventId: null,
      });
    }
  }

  function changerEventLigne(index, valeurEventId) {
    if (!valeurEventId) {
      modifierLigne(index, { eventId: null });
      return;
    }
    const ev = events.find((item) => String(item.id) === String(valeurEventId));
    modifierLigne(index, {
      eventId: Number(valeurEventId),
      dateDebut: ev?.dateDebut ? ev.dateDebut.slice(0, 10) : '',
      dateFin: ev?.dateFin ? ev.dateFin.slice(0, 10) : '',
    });
  }

  // Validation du panier et creation des reservations.
  async function gererValidation(e) {
    e.preventDefault();
    if (lignes.length === 0) return;

    setValidationEnCours(true);
    setErreur('');
    setLignesRefusees([]);

    try {
      await validerPanier();
      navigate('/reservations');
    } catch (err) {
      const data = err.response?.data;
      setErreur(messageErreur(err));
      if (Array.isArray(data?.erreurs)) {
        setLignesRefusees(data.erreurs);
      }
    } finally {
      setValidationEnCours(false);
    }
  }

  return (
    <div>
      <div className="panier-entete">
        <h1>Mon panier</h1>
        {lignes.length > 0 && (
          <button type="button" onClick={vider} disabled={validationEnCours}>
            Vider le panier
          </button>
        )}
      </div>

      {erreur && <p className="erreur">{erreur}</p>}

      {lignesRefusees.length > 0 && (
        <div className="panier-refus" role="alert">
          <h2>Lignes refusées (disponibilité insuffisante)</h2>
          <ul>
            {lignesRefusees.map((refus, idx) => {
              const ligneCorrespondante = lignes[refus.index];
              const nomMateriel =
                ligneCorrespondante?.nom || `Matériel #${refus.equipmentId}`;
              return (
                <li key={`${refus.equipmentId}-${refus.index ?? idx}`}>
                  Ligne {(refus.index ?? idx) + 1} — <strong>{nomMateriel}</strong> :
                  demandé {refus.demande}, disponible {refus.disponible}.
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {lignes.length === 0 ? (
        <div>
          <p className="datatable-vide">Votre panier est vide.</p>
          <Link to="/">Parcourir le catalogue</Link>
        </div>
      ) : (
        <form onSubmit={gererValidation}>
          <table className="datatable">
            <thead>
              <tr>
                <th>Matériel</th>
                <th>Quantité</th>
                <th>Affectation</th>
                <th>Dates / Event</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {lignes.map((ligne, index) => {
                const utiliseEvent = Boolean(ligne.eventId);
                const eventSelectionne = events.find(
                  (ev) => Number(ev.id) === Number(ligne.eventId)
                );
                const estRefusee = lignesRefusees.some(
                  (r) => r.index === index
                );

                return (
                  <tr
                    key={`${ligne.equipmentId}-${index}`}
                    className={estRefusee ? 'panier-ligne-refusee' : undefined}
                  >
                    <td>
                      <Link to={`/materiels/${ligne.equipmentId}`}>
                        {ligne.nom || `Matériel #${ligne.equipmentId}`}
                      </Link>
                    </td>
                    <td>
                      <input
                        type="number"
                        min="1"
                        required
                        className="panier-quantite"
                        value={ligne.quantite}
                        onChange={(e) =>
                          modifierLigne(index, {
                            quantite: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                      />
                    </td>
                    <td>
                      <select
                        value={utiliseEvent ? 'event' : 'dates'}
                        disabled={chargementEvents || events.length === 0}
                        onChange={(e) => changerModeLigne(index, e.target.value)}
                      >
                        <option value="dates">Dates libres</option>
                        <option value="event">Event</option>
                      </select>
                    </td>
                    <td>
                      {utiliseEvent ? (
                        <div>
                          <select
                            required
                            value={ligne.eventId || ''}
                            onChange={(e) =>
                              changerEventLigne(index, e.target.value)
                            }
                          >
                            <option value="">-- Choisir un event --</option>
                            {events.map((ev) => (
                              <option key={ev.id} value={ev.id}>
                                {ev.nom} ({formaterDate(ev.dateDebut)} →{' '}
                                {formaterDate(ev.dateFin)})
                              </option>
                            ))}
                          </select>
                          {eventSelectionne && (
                            <p>
                              Dates imposées :{' '}
                              {formaterDate(eventSelectionne.dateDebut)} →{' '}
                              {formaterDate(eventSelectionne.dateFin)}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="panier-dates">
                          <input
                            type="date"
                            required
                            value={ligne.dateDebut || ''}
                            onChange={(e) =>
                              modifierLigne(index, { dateDebut: e.target.value })
                            }
                          />
                          <input
                            type="date"
                            required
                            value={ligne.dateFin || ''}
                            onChange={(e) =>
                              modifierLigne(index, { dateFin: e.target.value })
                            }
                          />
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="datatable-actions">
                        <button
                          type="button"
                          onClick={() => retirerLigne(index)}
                          disabled={validationEnCours}
                        >
                          Retirer
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="panier-pied">
            <button type="submit" disabled={validationEnCours}>
              {validationEnCours
                ? 'Validation en cours...'
                : 'Valider la réservation'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default Panier;