import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

// Page réservée aux utilisateurs connectés
function ProtectedRoute({ children }) {
  const { user, chargement } = useContext(AuthContext);

  if (chargement) {
    return <p>Chargement...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default ProtectedRoute;
