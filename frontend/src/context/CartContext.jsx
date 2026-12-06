import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';
import { AuthContext } from './AuthContext';

export const CartContext = createContext(null);

const STORAGE_KEY = 'techlan_cart_v1';

function lireStockage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { lignes: [], periode: null };
    const parsed = JSON.parse(raw);
    return {
      lignes: Array.isArray(parsed.lignes) ? parsed.lignes : [],
      periode: parsed.periode ?? null,
    };
  } catch {
    return { lignes: [], periode: null };
  }
}

export function CartProvider({ children }) {
  const auth = useContext(AuthContext);
  const initial = lireStockage();

  const [lignes, setLignes] = useState(initial.lignes);
  const [periode, setPeriode] = useState(initial.periode);

  // Sauvegarde automatique dans le localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ lignes, periode }));
    } catch {
      // Ignore les erreurs de quota/stockage indisponible
    }
  }, [lignes, periode]);

  // Vidage automatique lors d'une déconnexion
  useEffect(() => {
    const estDeconnecte = auth ? (!auth.chargement && !auth.user && !auth.token) : !localStorage.getItem('token');
    if (estDeconnecte) {
      setLignes([]);
      setPeriode(null);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [auth?.chargement, auth?.user, auth?.token]);

  // Ajout d'une ligne avec la période courante ou un event
  function ajouterLigne({ equipmentId, nom, quantite = 1, eventId = null, dateDebut, dateFin }) {
    const nouvelleLigne = {
      equipmentId,
      nom,
      quantite: Number(quantite) || 1,
      eventId: eventId || null,
      dateDebut: dateDebut ?? periode?.dateDebut ?? '',
      dateFin: dateFin ?? periode?.dateFin ?? '',
    };
    setLignes((prev) => [...prev, nouvelleLigne]);
  }

  // Mise à jour d'une ligne (quantité, dates ou eventId)
  function modifierLigne(index, patch) {
    setLignes((prev) =>
      prev.map((ligne, i) => (i === index ? { ...ligne, ...patch } : ligne))
    );
  }

  // Suppression d'une ligne
  function retirerLigne(index) {
    setLignes((prev) => prev.filter((_, i) => i !== index));
  }

  // Vidage complet du panier
  function vider() {
    setLignes([]);
    localStorage.removeItem(STORAGE_KEY);
  }

  // Validation du panier vers POST /api/reservations
  async function validerPanier(lignesOverride) {
    const lignesAEnvoyer = (lignesOverride ?? lignes).map((ligne) => {
      const payload = {
        equipmentId: ligne.equipmentId,
        quantite: Number(ligne.quantite),
      };
      if (ligne.eventId) {
        payload.eventId = Number(ligne.eventId);
      } else {
        payload.dateDebut = ligne.dateDebut;
        payload.dateFin = ligne.dateFin;
      }
      return payload;
    });

    const res = await api.post('/reservations', { lignes: lignesAEnvoyer });
    vider();
    return res.data;
  }

  return (
    <CartContext.Provider
      value={{
        lignes,
        periode,
        setPeriode,
        ajouterLigne,
        modifierLigne,
        retirerLigne,
        vider,
        validerPanier,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}