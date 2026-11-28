import { createContext, useEffect, useState } from 'react';
import api from '../api/client';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [chargement, setChargement] = useState(true);

  // Vérification du token au démarrage
  useEffect(() => {
    if (!token) {
      setChargement(false);
      return;
    }
    api.get('/auth/me')
      .then((reponse) => setUser(reponse.data.user))
      .catch(() => {
        localStorage.removeItem('token');
        setToken(null);
      })
      .finally(() => setChargement(false));
  }, []);

  // Enregistrement de la session
  function ouvrirSession(data) {
    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);
  }

  // Connexion
  async function login(email, password) {
    const reponse = await api.post('/auth/login', { email, password });
    ouvrirSession(reponse.data);
  }

  // Inscription
  async function register(donnees) {
    const reponse = await api.post('/auth/register', donnees);
    ouvrirSession(reponse.data);
  }

  // Déconnexion
  function logout() {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, chargement, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
