import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { messageErreur } from '../../api/client';
import { CATEGORIES } from '../catalogue/categories';
import StockMaintenance from './StockMaintenance';

// Formulaire admin d'ajout ou de modification d'un matériel
function EquipmentForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const modification = Boolean(id);

  const [form, setForm] = useState({
    nom: '',
    categorie: 'pc',
    description: '',
    photo: '',
    stock: 1,
    enMaintenance: 0,
  });
  const [chargement, setChargement] = useState(modification);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const [introuvable, setIntrouvable] = useState(false);

  // Chargement du matériel à modifier
  useEffect(() => {
    if (!modification) {
      return;
    }
    async function charger() {
      try {
        const reponse = await api.get(`/equipments/${id}`);
        const m = reponse.data.equipment;
        setForm({
          nom: m.nom,
          categorie: m.categorie,
          description: m.description,
          photo: m.photo || '',
          stock: m.stock,
          enMaintenance: m.enMaintenance,
        });
      } catch (err) {
        setErreur(messageErreur(err));
        setIntrouvable(true);
      } finally {
        setChargement(false);
      }
    }
    charger();
  }, [id]);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  // Envoi du formulaire
  async function handleSubmit(event) {
    event.preventDefault();
    setErreur('');
    setEnvoi(true);
    try {
      if (modification) {
        await api.put(`/equipments/${id}`, {
          nom: form.nom,
          categorie: form.categorie,
          description: form.description,
          photo: form.photo,
        });
      } else {
        await api.post('/equipments', {
          ...form,
          stock: Number(form.stock),
          enMaintenance: Number(form.enMaintenance),
        });
      }
      navigate('/admin/materiels');
    } catch (err) {
      setErreur(messageErreur(err));
      setEnvoi(false);
    }
  }

  if (chargement) {
    return <p>Chargement...</p>;
  }

  // Matériel à modifier introuvable
  if (introuvable) {
    return (
      <div>
        <p className="erreur">{erreur}</p>
        <Link to="/admin/materiels">Retour à la liste</Link>
      </div>
    );
  }

  return (
    <div className="formulaire">
      <p>
        <Link to="/admin/materiels">← Retour à la liste</Link>
      </p>
      <h1>{modification ? 'Modifier le matériel' : 'Nouveau matériel'}</h1>

      {erreur && <p className="erreur">{erreur}</p>}

      <form className="carte" onSubmit={handleSubmit}>
        <label>
          Nom
          <input name="nom" value={form.nom} onChange={handleChange} required />
        </label>

        <label>
          Catégorie
          <select name="categorie" value={form.categorie} onChange={handleChange}>
            {CATEGORIES.map((c) => (
              <option key={c.valeur} value={c.valeur}>{c.libelle}</option>
            ))}
          </select>
        </label>

        <label>
          Description
          <textarea name="description" rows="4" value={form.description} onChange={handleChange} required />
        </label>

        <label>
          Photo (URL, optionnelle)
          <input name="photo" type="url" value={form.photo} onChange={handleChange} />
        </label>

        {/* Stock initial à la création uniquement */}
        {!modification && (
          <>
            <label>
              Stock
              <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} required />
            </label>
            <label>
              En maintenance
              <input name="enMaintenance" type="number" min="0" value={form.enMaintenance} onChange={handleChange} />
            </label>
          </>
        )}

        <button type="submit" disabled={envoi}>
          {envoi ? 'Enregistrement...' : modification ? 'Enregistrer' : 'Ajouter le matériel'}
        </button>
      </form>

      {/* Stock et maintenance en modification uniquement */}
      {modification && (
        <StockMaintenance equipmentId={id} stockInitial={form.stock} maintenanceInitial={form.enMaintenance} />
      )}
    </div>
  );
}

export default EquipmentForm;
