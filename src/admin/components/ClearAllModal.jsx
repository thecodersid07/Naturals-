import { useState } from 'react';

function ClearAllModal({ title, description, confirmLabel, isClearing, onCancel, onConfirm }) {
  const [confirmation, setConfirmation] = useState('');
  const isConfirmed = confirmation === 'DELETE';

  return (
    <div
      className="admin-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isClearing) onCancel();
      }}
    >
      <section
        className="admin-modal admin-confirm-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="clear-all-title"
        aria-describedby="clear-all-description"
      >
        <h2 id="clear-all-title">{title}</h2>
        <p id="clear-all-description">{description}</p>
        <label className="admin-confirm-input">
          <span>Type <strong>DELETE</strong> to confirm</span>
          <input
            type="text"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            autoComplete="off"
            disabled={isClearing}
            autoFocus
          />
        </label>
        <div className="admin-modal-actions">
          <button type="button" className="admin-button-secondary" onClick={onCancel} disabled={isClearing}>Cancel</button>
          <button type="button" className="admin-button-danger" onClick={onConfirm} disabled={!isConfirmed || isClearing}>
            {isClearing ? 'Clearing…' : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}

export default ClearAllModal;
