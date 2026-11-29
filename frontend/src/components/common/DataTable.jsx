import './DataTable.css';

// Tableau générique : colonnes configurables et actions par ligne
function DataTable({ colonnes, donnees, actions }) {
  // Tableau vide
  if (donnees.length === 0) {
    return <p className="datatable-vide">Aucune donnée.</p>;
  }

  return (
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
        {donnees.map((ligne) => (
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
  );
}

export default DataTable;
