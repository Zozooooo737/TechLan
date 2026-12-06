import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { messageErreur } from '../../api/client';
import DataTable from '../../components/common/DataTable';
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

  // Chargement de mes réservations
  useEffect(() => {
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
    charger();
  }, []);

  return (
    <div>
      <h1>Mes réservations</h1>

      {erreur && <p className="erreur">{erreur}</p>}

      {chargement ? (
        <p>Chargement...</p>
      ) : reservations.length === 0 && !erreur ? (
        <p>Tu n'as encore aucune réservation. <Link to="/">Parcourir le catalogue</Link></p>
      ) : (
        <DataTable
          colonnes={colonnes}
          donnees={reservations}
          recherche={['materiel', 'event', 'libelleStatut']}
        />
      )}
    </div>
  );
}

export default MesReservations;
