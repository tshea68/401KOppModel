// src/components/SidebarNav.jsx
import React from "react";
import "../styles.css";

const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "peo", label: "The PEO Dilemma" },
  { id: "calculator", label: "Plan Opportunity Model" },
  { id: "strategy", label: "Buy / Partner / Build" },
  { id: "moat", label: "Moat & Architecture" },
  { id: "pilot", label: "The Pilot" },
  { id: "people", label: "The People" },
  { id: "proof", label: "The Proof Phase" },
];

export default function SidebarNav({ active, onChange }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-inner">
        <div className="sidebar-logo">
          <div className="sidebar-logo-mark">401(k)</div>
          <div className="sidebar-logo-text">
            <div className="sidebar-logo-title">WM Opportunity</div>
            <div className="sidebar-logo-sub">Playbook & Model</div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.id;

            return (
              <button
                key={item.id}
                className={
                  "sidebar-nav-item" + (isActive ? " sidebar-nav-item--active" : "")
                }
                type="button"
                onClick={() => onChange(item.id)}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="sidebar-nav-dot" aria-hidden="true" />
                <span className="sidebar-nav-label">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
