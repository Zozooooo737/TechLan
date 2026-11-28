import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { messageErreur } from '../../api/client';

function Register() {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', password: '' });
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  // Envoi du formulaire d'inscription
  async function handleSubmit(event) {
    event.preventDefault();
    setErreur('');
    setEnvoi(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="carte formulaire">
      <h1>Inscription</h1>
      {erreur && <p className="erreur">{erreur}</p>}

      <form onSubmit={handleSubmit}>
        <label>
          Nom
          <input type="text" name="nom" value={form.nom} onChange={handleChange} required />
        </label>
        <label>
          Prénom
          <input type="text" name="prenom" value={form.prenom} onChange={handleChange} required />
        </label>
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} required />
        </label>
        <label>
          Mot de passe
          <input type="password" name="password" value={form.password} onChange={handleChange} minLength={8} required />
        </label>
        <button type="submit" disabled={envoi}>{envoi ? 'Inscription...' : 'Créer mon compte'}</button>
      </form>

      <p>Déjà inscrit ? <Link to="/login">Se connecter</Link></p>
    </div>
  );
}

export default Register;
