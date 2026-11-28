import { Link } from 'react-router-dom';

// Page introuvable
function NotFound() {
  return (
    <div>
      <h1>Page introuvable</h1>
      <Link to="/">Retour au catalogue</Link>
    </div>
  );
}

export default NotFound;
