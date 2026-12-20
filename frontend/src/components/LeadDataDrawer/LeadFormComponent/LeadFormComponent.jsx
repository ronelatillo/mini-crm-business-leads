import { useState } from 'react';
import '../LeadDataDrawer.css';
import externalIcon from '../../../assets/open.png';

const STATUSES = ['New', 'Contacted', 'Interested'];

function toHref(url) {
  if (!url) return null;
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

export default function LeadForm({ lead, saving, onCancel, onSave }) {
  const [form, setForm] = useState(lead);

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSave(form);
  }

  function input(key, { type = 'text', placeholder = '—', required } = {}) {
    return (
      <input
        id={`lead-${key}`}
        type={type}
        value={form[key] ?? ''}
        placeholder={placeholder}
        required={required}
        onChange={(e) => updateField(key, e.target.value)}
      />
    );
  }

  const websiteHref = toHref(form.website);
  const sourceHref = toHref(form.sourceUrl);

  return (
    <form className="lead-drawer-form" onSubmit={handleSubmit}>
      <div className="lead-drawer-body">
        <section className="lead-drawer-section">
          <h3 className="lead-drawer-section-title">Lead Status</h3>
          <div className="lead-status-picker" role="radiogroup" aria-label="Lead status">
            {STATUSES.map((status) => (
              <button
                key={status}
                type="button"
                role="radio"
                aria-checked={form.status === status}
                className={`lead-status-option lead-status-option--${status.toLowerCase()}${
                  form.status === status ? ' is-selected' : ''
                }`}
                onClick={() => updateField('status', status)}
              >
                <span className="lead-status-option-dot" aria-hidden="true" />
                {status}
              </button>
            ))}
          </div>
        </section>

        <section className="lead-drawer-section">
          <h3 className="lead-drawer-section-title">Contact Details</h3>

          <div className="lead-drawer-field">
            <label htmlFor="lead-name">
              Business Name <span className="lead-drawer-required">*</span>
            </label>
            {input('name', { placeholder: 'Business name', required: true })}
          </div>

          <div className="lead-drawer-grid">
            <div className="lead-drawer-field">
              <label htmlFor="lead-phone">Phone Number</label>
              {input('phone', { type: 'tel' })}
            </div>
            <div className="lead-drawer-field">
              <label htmlFor="lead-email">Email</label>
              {input('email', { type: 'email' })}
            </div>
          </div>

          <div className="lead-drawer-field">
            <div className="lead-drawer-label-row">
              <label htmlFor="lead-website">Website</label>
              {websiteHref && (
                <a href={websiteHref} target="_blank" rel="noreferrer">Open 
                <span className="lead-drawer-link-icon" aria-hidden="true" /></a>
              )}
            </div>
            {input('website', { placeholder: 'Add website...' })}
          </div>
        </section>

        <section className="lead-drawer-section">
          <h3 className="lead-drawer-section-title">Location &amp; Source</h3>

          <div className="lead-drawer-grid">
            <div className="lead-drawer-field">
              <label htmlFor="lead-city">City</label>
              {input('city')}
            </div>
            <div className="lead-drawer-field">
              <label htmlFor="lead-address">Address</label>
              {input('address')}
            </div>
          </div>

          <div className="lead-drawer-field">
            <div className="lead-drawer-label-row">
              <label htmlFor="lead-sourceUrl">Source URL</label>
              {sourceHref && (
                <a href={sourceHref} target="_blank" rel="noreferrer">View on map 
                <span className="lead-drawer-link-icon" aria-hidden="true" /></a>
              )}
            </div>
            {input('sourceUrl')}
          </div>
        </section>

        <section className="lead-drawer-section">
          <h3 className="lead-drawer-section-title">Notes</h3>
          <textarea
            className="lead-drawer-notes"
            rows={5}
            maxLength={2000}
            value={form.notes ?? ''}
            placeholder="Add call outcomes, contact person, or follow-up notes..."
            aria-label="Notes"
            onChange={(e) => updateField('notes', e.target.value)}
          />
        </section>
      </div>

      <footer className="lead-drawer-actions">
        <button type="button" onClick={onCancel} disabled={saving}>Cancel</button>
        <button type="submit" className="is-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </footer>
    </form>
  );
}