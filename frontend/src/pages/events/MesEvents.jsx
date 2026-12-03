import { useState } from 'react';
import ConfirmModal from '../../components/common/ConfirmModal';

function MesEvents() {
  const [ouvert, setOuvert] = useState(false);

  function confirmerTest() {
    setOuvert(false);
  }

  function annulerTest() {
    setOuvert(false);
  }

  return (
    <div>
      <h1>Mes events</h1>
      <button type="button" onClick={() => setOuvert(true)}>
        Tester ConfirmModal
      </button>
      <ConfirmModal
        ouvert={ouvert}
        titre="Confirmer l'action"
        message="Voulez-vous vraiment continuer cette action de test ?"
        texteConfirmer="Confirmer"
        texteAnnuler="Annuler"
        onConfirm={confirmerTest}
        onCancel={annulerTest}
      />
    </div>
  );
}

export default MesEvents;