import { useEffect } from 'react';
import './LeadDataDrawer.css';
import LeadForm from './LeadFormComponent/LeadFormComponent.jsx';
import closeIcon from '../../assets/close.png';

export default function LeadDataDrawer({ lead, loading, saving, error, onClose, onSave }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="lead-drawer-overlay" onClick={onClose}>
      <aside
        className="lead-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-drawer-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="lead-drawer-header">
          <div>
            <div className="lead-drawer-title-row">
              <h2 id="lead-drawer-title">{lead?.name || 'Lead details'}</h2>
              {lead?.category && <span className="lead-drawer-category">{lead.category}</span>}
            </div>
            {lead && (
              <p className="lead-drawer-subtitle">
                {lead.city || 'No city'} • Lead #{lead.id}
              </p>
            )}
          </div>
          <button type="button" className="lead-drawer-close" onClick={onClose} aria-label="Close">
            <img className="lead-drawer-close-icon" src={closeIcon} alt="" />
          </button>
        </header>

        {loading && <p className="lead-drawer-message">Loading lead…</p>}
        {error && <p className="lead-drawer-message lead-drawer-error" role="alert">{error}</p>}

        {lead && (
          <LeadForm
            key={lead.id}
            lead={lead}
            saving={saving}
            onCancel={onClose}
            onSave={onSave}
          />
        )}
      </aside>
    </div>
  );
}