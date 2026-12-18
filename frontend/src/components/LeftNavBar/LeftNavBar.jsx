import "./LeftNavBar.css";
import logo from "../../assets/cubeTech.png";
import { useState } from "react";
import b_arrow from "../../assets/left-arrow.png";
import f_arrow from "../../assets/right-arrow.png";

const NAV_ITEMS = [
  {
    id: "leads",
    label: "Leads",
    icon: (
      <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
];

export default function Sidebar({
  activeItem = "leads",
  onSelect,
}) {

  const [isCollapsed, setIsCollapsed] = useState(false);
  return (
    <aside className={`sidebar ${isCollapsed ? "sidebar-collapsed" : ""}`}>
        
          <button
          type="button"
          className="sidebar-toggle"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setIsCollapsed((collapsed) => !collapsed)}
        >
          <img className="sidebar-toggle-icon" src={isCollapsed ? f_arrow : b_arrow} alt={isCollapsed ? "Expand sidebar" : "Collapse sidebar"} />
        </button>
        <div className="sidebar-brand">
        <div className="brand-logo" aria-hidden="true">
            <img src={logo} alt="Cube CRM Logo" />
        </div>

        {isCollapsed && <h1 className="collapsed-title">CRM</h1>}
        <h1 className="brand-title">Cube CRM</h1>
        <p className="brand-subtitle">Tech Innovations</p>
        
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        <ul className="nav-list">
          {NAV_ITEMS.map((item) => {
            const isActive = activeItem === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={`nav-item ${isActive ? "active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => onSelect?.(item.id)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      
    </aside>
  );
}