import axios from 'axios';

// Instance axios vers l'API
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
});

// Ajout du token à chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Message d'erreur à afficher à l'utilisateur
export function messageErreur(erreur) {
  const data = erreur.response?.data;
  if (erreur.response?.status === 400 && data?.erreurs) {
    return data.erreurs.map((e) => e.message).join(' ');
  }
  if (data?.message) {
    return data.message;
  }
  return 'Impossible de contacter le serveur';
}

export default api;
