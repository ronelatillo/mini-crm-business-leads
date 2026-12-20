import "./LeftNavBar.css";
import logo from "../../assets/cubeTech.png";
import { useState } from "react";
import b_arrow from "../../assets/left-arrow.png";
import f_arrow from "../../assets/right-arrow.png";

import { NavLink } from "react-router-dom";
import { ROUTES } from "../../routes.jsx";

export default function Sidebar() {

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

        {isCollapsed && <h1 className="collapsed-title">Cube</h1>}
        <h1 className="brand-title">CubeTech</h1>
        <p className="brand-subtitle">Mini CRM</p>
        
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        <ul className="nav-list">
          {ROUTES.map((route) => (
            <li key={route.path}>
              <NavLink to={route.path} className="nav-item">
                <img className="nav-icon" src={route.icon} alt="" />
                <span className="nav-label">{route.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      
    </aside>
  );
}