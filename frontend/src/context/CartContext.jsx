import { createContext, useState } from 'react';

export const CartContext = createContext(null);

// TODO (C) : sauvegarde dans le localStorage, vidage au logout, validation du panier
export function CartProvider({ children }) {
  const [lignes, setLignes] = useState([]);
  const [periode, setPeriode] = useState(null);

  // Ajout d'une ligne avec la période courante
  function ajouterLigne({ equipmentId, nom, quantite }) {
    setLignes([...lignes, { equipmentId, nom, quantite, ...periode }]);
  }

  // Suppression d'une ligne
  function retirerLigne(index) {
    setLignes(lignes.filter((ligne, i) => i !== index));
  }

  // Panier vidé
  function vider() {
    setLignes([]);
  }

  return (
    <CartContext.Provider value={{ lignes, periode, setPeriode, ajouterLigne, retirerLigne, vider }}>
      {children}
    </CartContext.Provider>
  );
}
