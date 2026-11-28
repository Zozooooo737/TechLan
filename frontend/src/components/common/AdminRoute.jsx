import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

// Page réservée aux administrateurs
function AdminRoute({ children }) {
  const { user, chargement } = useContext(AuthContext);

  if (chargement) {
    return <p>Chargement...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== 'admin') {
    return <p className="erreur">Accès réservé aux administrateurs.</p>;
  }
  return children;
}

export default AdminRoute;
