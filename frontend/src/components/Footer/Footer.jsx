import './Footer.css';


export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="app-footer-credit">
        <span className="app-footer-icon" aria-hidden="true">
          <span className="app-footer-icon-img" />
        </span>

        <div>
          <p className="app-footer-title">
            Lead data ©{' '}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
              OpenStreetMap contributors
            </a>
          </p>
          <p className="app-footer-subtitle">
            Available under the Open Database License (ODbL) · Each lead links to its source record
          </p>
        </div>
      </div>

      <div className="app-footer-meta">
        <span className="app-footer-pill">Overpass API</span>
        <span className="app-footer-dot" aria-hidden="true">•</span>
        <span>Cube CRM</span>
      </div>
    </footer>
  );
}