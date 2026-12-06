export const CATEGORIES = [
  { valeur: 'pc', libelle: 'PC' },
  { valeur: 'souris', libelle: 'Souris' },
  { valeur: 'clavier', libelle: 'Clavier' },
  { valeur: 'casque', libelle: 'Casque' },
  { valeur: 'ecran', libelle: 'Écran' },
  { valeur: 'console', libelle: 'Console' },
  { valeur: 'reseau', libelle: 'Réseau' },
];

// Libellé affiché d'une catégorie
export function libelleCategorie(valeur) {
  const categorie = CATEGORIES.find((c) => c.valeur === valeur);
  return categorie ? categorie.libelle : valeur;
}
