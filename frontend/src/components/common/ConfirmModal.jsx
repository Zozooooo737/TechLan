import { useEffect } from 'react';
import './ConfirmModal.css';

function ConfirmModal({
  ouvert,
  titre,
  message,
  texteConfirmer = 'Confirmer',
  texteAnnuler = 'Annuler',
  onConfirm,
  onCancel,
  chargement = false,
}) {
  useEffect(() => {
    if (!ouvert) return;

    function gererTouche(e) {
      if (e.key === 'Escape' && !chargement) {
        onCancel();
      }
    }

    window.addEventListener('keydown', gererTouche);
    return () => window.removeEventListener('keydown', gererTouche);
  }, [ouvert, chargement, onCancel]);

  if (!ouvert) return null;

  function gererClicFond(e) {
    if (e.target === e.currentTarget && !chargement) {
      onCancel();
    }
  }

  return (
    <div className="confirm-modal-backdrop" onClick={gererClicFond}>
      <div className="confirm-modal-box" role="dialog" aria-modal="true">
        <h3 className="confirm-modal-title">{titre}</h3>
        <p className="confirm-modal-message">{message}</p>
        <div className="confirm-modal-actions">
          <button
            type="button"
            className="confirm-modal-btn confirm-modal-btn-cancel"
            onClick={onCancel}
            disabled={chargement}
          >
            {texteAnnuler}
          </button>
          <button
            type="button"
            className="confirm-modal-btn confirm-modal-btn-confirm"
            onClick={onConfirm}
            disabled={chargement}
          >
            {chargement ? 'En cours...' : texteConfirmer}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;