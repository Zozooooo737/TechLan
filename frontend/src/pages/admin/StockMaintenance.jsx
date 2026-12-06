import { useEffect, useState } from 'react';
import api, { messageErreur } from '../../api/client';

// Ajustement du stock et de la maintenance d'un matériel
function StockMaintenance({ equipmentId, stockInitial, maintenanceInitial }) {
  const [stock, setStock] = useState(stockInitial);
  const [enMaintenance, setEnMaintenance] = useState(maintenanceInitial);
  const [occupation, setOccupation] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');

  // Marge de l'admin selon les réservations à venir
  async function chargerOccupation() {
    try {
      const reponse = await api.get(`/equipments/${equipmentId}/occupation`);
      setOccupation(reponse.data);
    } catch (err) {
      setErreur(messageErreur(err));
    }
  }

  useEffect(() => {
    chargerOccupation();
  }, [equipmentId]);

  // Envoi du nouveau stock
  async function handleSubmit(event) {
    event.preventDefault();
    setErreur('');
    setMessage('');
    setEnvoi(true);
    try {
      await api.patch(`/equipments/${equipmentId}/stock`, {
        stock: Number(stock),
        enMaintenance: Number(enMaintenance),
      });
      setMessage('Stock et maintenance mis à jour.');
      await chargerOccupation();
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="carte">
      <h2>Stock et maintenance</h2>

      {occupation && (
        <ul>
          <li>Exemplaires louables : {occupation.capacite}</li>
          <li>Pic de réservations à venir : {occupation.picFutur}</li>
          <li>Retrait ou mise en maintenance possible : {occupation.reductionMax} exemplaire(s) au maximum</li>
        </ul>
      )}

      {erreur && <p className="erreur">{erreur}</p>}
      {message && <p className="succes">{message}</p>}

      <form onSubmit={handleSubmit}>
        <label>
          Stock
          <input type="number" min="0" value={stock} onChange={(event) => setStock(event.target.value)} required />
        </label>
        <label>
          En maintenance
          <input type="number" min="0" value={enMaintenance} onChange={(event) => setEnMaintenance(event.target.value)} required />
        </label>
        <button type="submit" disabled={envoi}>
          {envoi ? 'Enregistrement...' : 'Mettre à jour le stock'}
        </button>
      </form>
    </div>
  );
}

export default StockMaintenance;
