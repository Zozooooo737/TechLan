import { useState } from 'react';
import './DataTable.css';

// Tableau générique : colonnes configurables, recherche et actions par ligne
function DataTable({ colonnes, donnees, actions, recherche }) {
  const [texte, setTexte] = useState('');

  // Filtre des lignes selon le texte recherché
  const texteMin = texte.trim().toLowerCase();
  let lignesFiltrees = donnees;
  if (recherche && texteMin !== '') {
    lignesFiltrees = donnees.filter((ligne) =>
      recherche.some((cle) => String(ligne[cle] ?? '').toLowerCase().includes(texteMin))
    );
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
          onChange={(event) => setTexte(event.target.value)}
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
            {lignesFiltrees.map((ligne) => (
              <tr key={ligne.id}>
                {colonnes.map((colonne) => (
                  <td key={colonne.cle}>
                    {colonne.rendu ? colonne.rendu(ligne) : ligne[colonne.cle]}
                  </td>
                ))}
                {actions && <td className="datatable-actions">{actions(ligne)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default DataTable;
