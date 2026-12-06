import { useState } from 'react';
import './DataTable.css';

// Tableau générique : colonnes configurables, recherche, pagination et actions par ligne
function DataTable({ colonnes, donnees, actions, recherche, parPage = 10 }) {
  const [texte, setTexte] = useState('');
  const [page, setPage] = useState(1);

  // Filtre des lignes selon le texte recherché
  const texteMin = texte.trim().toLowerCase();
  let lignesFiltrees = donnees;
  if (recherche && texteMin !== '') {
    lignesFiltrees = donnees.filter((ligne) =>
      recherche.some((cle) => String(ligne[cle] ?? '').toLowerCase().includes(texteMin))
    );
  }

  // Découpage des lignes de la page courante
  const nbPages = Math.max(1, Math.ceil(lignesFiltrees.length / parPage));
  const pageCourante = Math.min(page, nbPages);
  const debut = (pageCourante - 1) * parPage;
  const lignesPage = lignesFiltrees.slice(debut, debut + parPage);

  // Nouvelle recherche : retour à la page 1
  function changerTexte(event) {
    setTexte(event.target.value);
    setPage(1);
  }

  // Tableau vide
  if (donnees.length === 0) {
    return <p className="datatable-vide">Aucune donnée.</p>;
  }

  return (
    <div>
      {/* Champ de recherche */}
      {recherche && (
        <input
          type="search"
          className="datatable-recherche"
          placeholder="Rechercher..."
          value={texte}
          onChange={changerTexte}
        />
      )}

      {/* Aucune ligne ne correspond */}
      {lignesFiltrees.length === 0 ? (
        <p className="datatable-vide">Aucun résultat.</p>
      ) : (
        <table className="datatable">
          {/* En-tête */}
          <thead>
            <tr>
              {colonnes.map((colonne) => (
                <th key={colonne.cle}>{colonne.titre}</th>
              ))}
              {actions && <th>Actions</th>}
            </tr>
          </thead>

          {/* Une ligne par élément */}
          <tbody>
            {lignesPage.map((ligne) => (
              <tr key={ligne.id}>
                {colonnes.map((colonne) => (
                  <td key={colonne.cle}>
                    {colonne.rendu ? colonne.rendu(ligne) : ligne[colonne.cle]}
                  </td>
                ))}
                {actions && (
                  <td>
                    <div className="datatable-actions">{actions(ligne)}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Pagination */}
      {nbPages > 1 && (
        <div className="datatable-pagination">
          <button onClick={() => setPage(pageCourante - 1)} disabled={pageCourante === 1}>
            Précédent
          </button>
          <span>
            Page {pageCourante} / {nbPages}
          </span>
          <button onClick={() => setPage(pageCourante + 1)} disabled={pageCourante === nbPages}>
            Suivant
          </button>
        </div>
      )}
    </div>
  );
}

export default DataTable;
