import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { messageErreur } from '../../api/client';
import PeriodeSelector from '../panier/PeriodeSelector';
import './Catalogue.css';

const CATEGORIES = [
  { valeur: 'pc', libelle: 'PC' },
  { valeur: 'souris', libelle: 'Souris' },
  { valeur: 'clavier', libelle: 'Clavier' },
  { valeur: 'casque', libelle: 'Casque' },
  { valeur: 'ecran', libelle: 'Écran' },
  { valeur: 'console', libelle: 'Console' },
  { valeur: 'reseau', libelle: 'Réseau' },
];

// Libellé affiché d'une catégorie
function libelleCategorie(valeur) {
  const categorie = CATEGORIES.find((c) => c.valeur === valeur);
  return categorie ? categorie.libelle : valeur;
}

// Page publique du catalogue
function Catalogue() {
  const [equipments, setEquipments] = useState([]);
  const [categorie, setCategorie] = useState('');
  const [texte, setTexte] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [nbPages, setNbPages] = useState(1);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  // Chargement des matériels à chaque changement de filtre ou de page
  useEffect(() => {
    async function charger() {
      setChargement(true);
      setErreur('');
      try {
        const reponse = await api.get('/equipments', {
          params: { categorie: categorie || undefined, search: search || undefined, page },
        });
        setEquipments(reponse.data.equipments);
        setNbPages(reponse.data.nbPages);
      } catch (err) {
        setErreur(messageErreur(err));
      } finally {
        setChargement(false);
      }
    }
    charger();
  }, [categorie, search, page]);

  // Nouvelle catégorie : retour à la page 1
  function changerCategorie(event) {
    setCategorie(event.target.value);
    setPage(1);
  }

  // Recherche lancée au clic sur le bouton
  function lancerRecherche(event) {
    event.preventDefault();
    setSearch(texte.trim());
    setPage(1);
  }

  return (
    <div>
      <PeriodeSelector />
      <h1>Catalogue</h1>

      {/* Filtres */}
      <form className="catalogue-filtres" onSubmit={lancerRecherche}>
        <select value={categorie} onChange={changerCategorie}>
          <option value="">Toutes les catégories</option>
          {CATEGORIES.map((c) => (
            <option key={c.valeur} value={c.valeur}>{c.libelle}</option>
          ))}
        </select>
        <input
          type="search"
          placeholder="Rechercher un matériel..."
          value={texte}
          onChange={(event) => setTexte(event.target.value)}
        />
        <button type="submit">Rechercher</button>
      </form>

      {erreur && <p className="erreur">{erreur}</p>}

      {/* Liste des matériels */}
      {chargement ? (
        <p>Chargement...</p>
      ) : equipments.length === 0 ? (
        <p>Aucun matériel ne correspond à ta recherche.</p>
      ) : (
        <div className="catalogue-grille">
          {equipments.map((equipment) => (
            <div key={equipment.id} className="carte catalogue-carte">
              {equipment.photo && <img src={equipment.photo} alt={equipment.nom} />}
              <h2>{equipment.nom}</h2>
              <p className="catalogue-categorie">{libelleCategorie(equipment.categorie)}</p>
              <p>{equipment.description}</p>
              <p>{equipment.stock - equipment.enMaintenance} exemplaire(s) louable(s)</p>
              <Link to={`/materiels/${equipment.id}`}>Voir le détail</Link>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {nbPages > 1 && (
        <div className="catalogue-pagination">
          <button onClick={() => setPage(page - 1)} disabled={page === 1}>Précédent</button>
          <span>Page {page} / {nbPages}</span>
          <button onClick={() => setPage(page + 1)} disabled={page === nbPages}>Suivant</button>
        </div>
      )}
    </div>
  );
}

export default Catalogue;
