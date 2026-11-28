import { useContext, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api, { messageErreur } from '../../api/client';

function Profil() {
  const { user, setUser } = useContext(AuthContext);
  const [infos, setInfos] = useState({ nom: user.nom, prenom: user.prenom, email: user.email });
  const [motsDePasse, setMotsDePasse] = useState({ ancienPassword: '', password: '' });
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');

  function handleInfosChange(event) {
    setInfos({ ...infos, [event.target.name]: event.target.value });
  }

  function handleMotsDePasseChange(event) {
    setMotsDePasse({ ...motsDePasse, [event.target.name]: event.target.value });
  }

  // Envoi d'une modification du profil
  async function envoyer(donnees, succes) {
    setMessage('');
    setErreur('');
    try {
      const reponse = await api.patch('/users/me', donnees);
      setUser(reponse.data.user);
      setMessage(succes);
      return true;
    } catch (err) {
      setErreur(messageErreur(err));
      return false;
    }
  }

  // Modification des informations
  async function handleInfosSubmit(event) {
    event.preventDefault();
    await envoyer(infos, 'Profil mis à jour.');
  }

  // Changement de mot de passe
  async function handleMotsDePasseSubmit(event) {
    event.preventDefault();
    const ok = await envoyer(motsDePasse, 'Mot de passe modifié.');
    if (ok) {
      setMotsDePasse({ ancienPassword: '', password: '' });
    }
  }

  return (
    <div className="page-centree">
      <h1>Mon profil</h1>
      <p>Rôle : {user.role} · Inscrit le {user.dateInscription}</p>
      {message && <p className="succes">{message}</p>}
      {erreur && <p className="erreur">{erreur}</p>}

      <div className="carte formulaire">
        <h2>Mes informations</h2>
        <form onSubmit={handleInfosSubmit}>
          <label>
            Nom
            <input type="text" name="nom" value={infos.nom} onChange={handleInfosChange} required />
          </label>
          <label>
            Prénom
            <input type="text" name="prenom" value={infos.prenom} onChange={handleInfosChange} required />
          </label>
          <label>
            Email
            <input type="email" name="email" value={infos.email} onChange={handleInfosChange} required />
          </label>
          <button type="submit">Enregistrer</button>
        </form>
      </div>

      <div className="carte formulaire">
        <h2>Changer de mot de passe</h2>
        <form onSubmit={handleMotsDePasseSubmit}>
          <label>
            Mot de passe actuel
            <input type="password" name="ancienPassword" value={motsDePasse.ancienPassword} onChange={handleMotsDePasseChange} required />
          </label>
          <label>
            Nouveau mot de passe
            <input type="password" name="password" value={motsDePasse.password} onChange={handleMotsDePasseChange} minLength={8} required />
          </label>
          <button type="submit">Changer le mot de passe</button>
        </form>
      </div>
    </div>
  );
}

export default Profil;
