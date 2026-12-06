import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { messageErreur } from '../../api/client';
import DataTable from '../../components/common/DataTable';
import ConfirmModal from '../../components/common/ConfirmModal';
import { libelleCategorie } from '../catalogue/categories';

// Page admin de gestion du catalogue
function AdminEquipments() {
  const [equipments, setEquipments] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [aSupprimer, setASupprimer] = useState(null);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);

  // Chargement de tous les matériels, page par page
  async function charger() {
    setChargement(true);
    try {
      const tous = [];
      let page = 1;
      let nbPages = 1;
      while (page <= nbPages) {
        const reponse = await api.get('/equipments', { params: { page, limit: 50 } });
        tous.push(...reponse.data.equipments);
        nbPages = reponse.data.nbPages;
        page++;
      }
      setEquipments(tous);
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  // Suppression confirmée dans la modale
  async function confirmerSuppression() {
    setSuppressionEnCours(true);
    setErreur('');
    setMessage('');
    try {
      await api.delete(`/equipments/${aSupprimer.id}`);
      setMessage(`« ${aSupprimer.nom} » a été supprimé du catalogue.`);
      await charger();
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setSuppressionEnCours(false);
      setASupprimer(null);
    }
  }

  // Colonnes du tableau
  const colonnes = [
    { cle: 'nom', titre: 'Nom' },
    { cle: 'categorie', titre: 'Catégorie', rendu: (m) => libelleCategorie(m.categorie) },
    { cle: 'stock', titre: 'Stock' },
    { cle: 'enMaintenance', titre: 'En maintenance' },
    { cle: 'louables', titre: 'Louables', rendu: (m) => m.stock - m.enMaintenance },
  ];

  return (
    <div>
      <h1>Administration des matériels</h1>
      <p>
        <Link to="/admin/materiels/nouveau">+ Nouveau matériel</Link>
      </p>

      {erreur && <p className="erreur">{erreur}</p>}
      {message && <p className="succes">{message}</p>}

      {chargement ? (
        <p>Chargement...</p>
      ) : (
        <DataTable
          colonnes={colonnes}
          donnees={equipments}
          recherche={['nom', 'categorie']}
          actions={(m) => (
            <>
              <Link to={`/admin/materiels/${m.id}/modifier`}>Modifier</Link>
              <button onClick={() => setASupprimer(m)}>Supprimer</button>
            </>
          )}
        />
      )}

      <ConfirmModal
        ouvert={aSupprimer !== null}
        titre="Supprimer ce matériel ?"
        message={aSupprimer ? `« ${aSupprimer.nom} » disparaîtra du catalogue. L'historique des réservations est conservé.` : ''}
        texteConfirmer="Supprimer"
        onConfirm={confirmerSuppression}
        onCancel={() => setASupprimer(null)}
        chargement={suppressionEnCours}
      />
    </div>
  );
}

export default AdminEquipments;
