// src/App.jsx
import React, { useMemo, useState, useEffect } from "react";
import "./styles.css";

import SidebarNav from "./components/SidebarNav.jsx";

import OverviewPage from "./pages/OverviewPage.jsx";
import PEODilemmaPage from "./pages/PEODilemmaPage.jsx";
import CalculatorPage from "./pages/CalculatorPage.jsx";
import StrategyBuyPartnerBuildPage from "./pages/buildBuyPartner.jsx";
import MoatArchitecturePage from "./pages/MoatArchitecturePage.jsx";
import PilotPage from "./pages/PilotPage.jsx";
import PeoplePage from "./pages/PeoplePage.jsx";
import ProofPhasePage from "./pages/ProofPhasePage.jsx";

const PAGE_TITLES = {
  overview: "Overview",
  peo: "The PEO Dilemma",
  calculator: "401(k) Wealth Management Opportunity Model",
  strategy: "Buy / Partner / Build",
  moat: "Moat & Architecture",
  pilot: "The Pilot",
  people: "The People",
  proof: "The Proof Phase",
};

export default function App() {
  const [activePage, setActivePage] = useState("overview");

  const ActiveComponent = useMemo(() => {
    const map = {
      overview: OverviewPage,
      peo: PEODilemmaPage,
      calculator: CalculatorPage,
      strategy: StrategyBuyPartnerBuildPage,
      moat: MoatArchitecturePage,
      pilot: PilotPage,
      people: PeoplePage,
      proof: ProofPhasePage,
    };
    return map[activePage] || OverviewPage;
  }, [activePage]);

  useEffect(() => {
    document.title = PAGE_TITLES[activePage] || "401(k) WM Opportunity";
  }, [activePage]);

  const handlePageChange = (pageId) => {
    setActivePage(pageId);

    requestAnimationFrame(() => {
      const scroller = document.querySelector(".page-main");
      if (scroller) scroller.scrollTo({ top: 0, behavior: "auto" });
    });
  };

  return (
    <div className="page-shell">
      <SidebarNav active={activePage} onChange={handlePageChange} />

      <main className="page-main">
        <div className="page-main-inner">
          <ActiveComponent />
        </div>
      </main>
    </div>
  );
}
