import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { messageErreur } from '../../api/client';

function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  // Envoi du formulaire de connexion
  async function handleSubmit(event) {
    event.preventDefault();
    setErreur('');
    setEnvoi(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="carte formulaire">
      <h1>Connexion</h1>
      {erreur && <p className="erreur">{erreur}</p>}

      <form onSubmit={handleSubmit}>
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} required />
        </label>
        <label>
          Mot de passe
          <input type="password" name="password" value={form.password} onChange={handleChange} required />
        </label>
        <button type="submit" disabled={envoi}>{envoi ? 'Connexion...' : 'Se connecter'}</button>
      </form>

      <p>Pas encore de compte ? <Link to="/register">Créer un compte</Link></p>
    </div>
  );
}

export default Login;
