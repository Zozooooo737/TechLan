import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { messageErreur } from '../../api/client';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import PeriodeSelector from '../panier/PeriodeSelector';
import { libelleCategorie } from './categories';
import './Catalogue.css';

// Page de détail d'un matériel
function EquipmentDetail() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const { periode, ajouterLigne } = useContext(CartContext);
  const [equipment, setEquipment] = useState(null);
  const [quantite, setQuantite] = useState(1);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');

  // Chargement du matériel et de sa disponibilité sur la période
  useEffect(() => {
    async function charger() {
      setChargement(true);
      setErreur('');
      try {
        const reponse = await api.get(`/equipments/${id}`, {
          params: {
            dateDebut: periode ? periode.dateDebut : undefined,
            dateFin: periode ? periode.dateFin : undefined,
          },
        });
        setEquipment(reponse.data.equipment);
      } catch (err) {
        setErreur(messageErreur(err));
      } finally {
        setChargement(false);
      }
    }
    charger();
  }, [id, periode]);

  // Ajout au panier avec la période choisie
  function ajouterAuPanier() {
    if (quantite < 1 || quantite > equipment.disponible) {
      setMessage('');
      setErreur(`Choisis une quantité entre 1 et ${equipment.disponible}.`);
      return;
    }
    setErreur('');
    ajouterLigne({
      equipmentId: equipment.id,
      nom: equipment.nom,
      quantite,
      eventId: periode.eventId,
      dateDebut: periode.dateDebut,
      dateFin: periode.dateFin,
    });
    setMessage(`${quantite} × ${equipment.nom} ajouté(s) au panier.`);
  }

  if (chargement) {
    return <p>Chargement...</p>;
  }

  // Matériel introuvable
  if (!equipment) {
    return (
      <div>
        <p className="erreur">{erreur}</p>
        <Link to="/">Retour au catalogue</Link>
      </div>
    );
  }

  return (
    <div>
      <Link to="/">← Retour au catalogue</Link>
      <PeriodeSelector />

      <div className="carte">
        {equipment.photo && <img className="detail-photo" src={equipment.photo} alt={equipment.nom} />}
        <h1>{equipment.nom}</h1>
        <p className="catalogue-categorie">{libelleCategorie(equipment.categorie)}</p>
        <p>{equipment.description}</p>

        {/* Stock */}
        <p>
          {equipment.stock} exemplaire(s) au total, dont {equipment.enMaintenance} en maintenance :{' '}
          {equipment.stock - equipment.enMaintenance} louable(s).
        </p>

        {erreur && <p className="erreur">{erreur}</p>}
        {message && <p className="succes">{message}</p>}

        {/* Réservation */}
        {!user ? (
          <p><Link to="/login">Connecte-toi pour réserver</Link></p>
        ) : !periode ? (
          <p className="catalogue-info">Choisis une période ci-dessus pour voir la disponibilité et réserver.</p>
        ) : equipment.disponible === 0 ? (
          <p className="catalogue-indispo">Indisponible du {periode.dateDebut} au {periode.dateFin}</p>
        ) : (
          <>
            <p className="catalogue-dispo">
              {equipment.disponible} disponible(s) du {periode.dateDebut} au {periode.dateFin}
            </p>
            <div className="catalogue-ajout">
              <input
                type="number"
                min="1"
                max={equipment.disponible}
                value={quantite}
                onChange={(event) => setQuantite(Number(event.target.value))}
              />
              <button onClick={ajouterAuPanier}>Ajouter au panier</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default EquipmentDetail;
