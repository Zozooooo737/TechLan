import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';

// Barre de navigation selon le rôle
function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { lignes } = useContext(CartContext);
  const navigate = useNavigate();

  function deconnexion() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo">TechLAN</Link>

      <div className="liens">
        <Link to="/">Catalogue</Link>

        {/* Liens des utilisateurs connectés */}
        {user && (
          <>
            <Link to="/panier">Panier ({lignes.length})</Link>
            <Link to="/reservations">Mes réservations</Link>
            <Link to="/events">Mes events</Link>
          </>
        )}

        {/* Liens des administrateurs */}
        {user && user.role === 'admin' && (
          <>
            <Link to="/admin/materiels">Admin matériels</Link>
            <Link to="/admin/reservations">Admin réservations</Link>
            <Link to="/admin/events">Admin events</Link>
          </>
        )}
      </div>

      <div className="compte">
        {user ? (
          <>
            <Link to="/profil">{user.prenom} {user.nom}</Link>
            <button type="button" onClick={deconnexion}>Déconnexion</button>
          </>
        ) : (
          <>
            <Link to="/login">Connexion</Link>
            <Link to="/register">Inscription</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
