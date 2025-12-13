// src/pages/MoatArchitecturePage.jsx
import React, { useEffect, useMemo } from "react";

/**
 * Moat & Architecture
 * - Matches Overview template:
 *   - page-level snap (auto, no jitter)
 *   - arrows OUTSIDE the panel (hide on first/last)
 *   - "n. Title" numbering (normal decimal)
 */

const SLIDES = [
  {
    title: "This is not a product moat",
    bullets: [
      "Products can be copied",
      "Pricing can be matched",
      "Features converge over time",
    ],
    stat:
      "Durable advantage comes from structure, not surface-level differentiation.",
  },
  {
    title: "The rollover moment is structurally asymmetric",
    bullets: [
      "Occurs once per employee, per employer change",
      "Decision window is short and emotionally loaded",
      "The first trusted option dominates outcomes",
    ],
    stat:
      "Whoever owns the moment captures the asset — not who has the best product.",
  },
  {
    title: "Distribution beats optimization",
    bullets: [
      "Access beats advice quality at the moment of decision",
      "Embedded presence outperforms outbound marketing",
      "Default pathways outperform choice-heavy funnels",
    ],
    stat:
      "Structural distribution advantages compound faster than product improvements.",
  },
  {
    title: "Architecture determines who controls the client",
    bullets: [
      "Who initiates the conversation",
      "Who frames the available options",
      "Who controls the data exhaust",
    ],
    stat: "The firm that owns the architecture owns the relationship.",
  },
  {
    title: "Partnership architectures leak value",
    bullets: [
      "Revenue share reduces long-term margins by 30–50%",
      "Data ownership is fragmented or lost",
      "Client experience is externally constrained",
    ],
    stat: "Every partner inserted between you and the client weakens the moat.",
  },
  {
    title: "Internal architecture compounds advantage",
    bullets: [
      "Each captured rollover strengthens future conversion rates",
      "Data improves personalization and timing",
      "Operational learning compounds across cycles",
    ],
    stat: "Compounding advantage emerges from repetition, not scale alone.",
  },
  {
    title: "AI widens the moat, it doesn’t commoditize it",
    bullets: [
      "Automation lowers marginal servicing cost",
      "Personalization improves with every interaction",
      "Human advisors focus only where they add leverage",
    ],
    stat: "Firms with proprietary workflows gain more from AI than late adopters.",
  },
  {
    title: "Compliance becomes a barrier, not a brake",
    bullets: [
      "Embedded compliance standardizes behavior",
      "Auditability increases with automation",
      "Risk shifts from individuals to systems",
    ],
    stat: "Well-designed systems reduce risk while increasing velocity.",
  },
  {
    title: "Moats are reinforced by time, not spend",
    bullets: [
      "Switching costs rise naturally as systems integrate",
      "Client inertia favors embedded platforms",
      "Operational knowledge becomes non-transferable",
    ],
    stat: "Time-in-market strengthens architecture-driven moats automatically.",
  },
  {
    title: "The conclusion",
    bullets: [
      "The moat is structural, not competitive",
      "Architecture determines who captures value",
      "Early ownership defines long-term dominance",
    ],
    stat:
      "The firms that build the architecture today control rollover economics tomorrow.",
  },
];

export default function MoatArchitecturePage() {
  // Page-level: force clean slide landing (below sticky header) without jitter
  useEffect(() => {
    const scroller = document.querySelector(".page-main");
    if (!scroller) return;

    const GAP = 18; // px below header
    const DEBOUNCE = 110; // ms after last scroll event (trackpad-safe)
    const CLOSE_ENOUGH = 12; // px tolerance to prevent micro-bounce

    let t = null;
    let snapping = false;

    const getHeaderOffset = () => {
      const header = scroller.querySelector(".header");
      return (header?.getBoundingClientRect().height || 0) + GAP;
    };

    const snapToNearest = () => {
      if (snapping) return;

      const slides = Array.from(scroller.querySelectorAll(".deck-slide"));
      if (!slides.length) return;

      const offset = getHeaderOffset();
      const visibleTop = scroller.scrollTop + offset;

      let best = slides[0];
      let bestDist = Infinity;

      for (const el of slides) {
        const dist = Math.abs(el.offsetTop - visibleTop);
        if (dist < bestDist) {
          bestDist = dist;
          best = el;
        }
      }

      const target = Math.max(0, best.offsetTop - offset);

      // Already aligned? Do nothing (prevents jitter)
      if (Math.abs(scroller.scrollTop - target) <= CLOSE_ENOUGH) return;

      snapping = true;

      // Jump (no smooth) to avoid overshoot/return jitter
      scroller.scrollTo({ top: target, behavior: "auto" });

      // Release lock after paint
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          snapping = false;
        });
      });
    };

    const onScroll = () => {
      if (snapping) return;
      clearTimeout(t);
      t = setTimeout(snapToNearest, DEBOUNCE);
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      clearTimeout(t);
      scroller.removeEventListener("scroll", onScroll);
    };
  }, []);

  const headerSubtitle = useMemo(
    () =>
      "Why structure, distribution, and architecture create durable advantage in rollover capture.",
    []
  );

  const total = SLIDES.length;

  const goToSlide = (index) => {
    const scroller = document.querySelector(".page-main");
    if (!scroller) return;

    const all = Array.from(scroller.querySelectorAll(".deck-slide"));
    const el = all[index];
    if (!el) return;

    const GAP = 18;
    const header = scroller.querySelector(".header");
    const offset = (header?.getBoundingClientRect().height || 0) + GAP;

    const target = Math.max(0, el.offsetTop - offset);
    scroller.scrollTo({ top: target, behavior: "smooth" });
  };

  return (
    <>
      <header className="header">
        <h1>Moat & Architecture</h1>
        <p>{headerSubtitle}</p>
      </header>

      <div className="deck" data-deck="moat">
        {SLIDES.map((s, i) => {
          const n = i + 1;
          const hasPrev = i > 0;
          const hasNext = i < total - 1;

          return (
            <section
              key={n}
              className="deck-slide"
              id={`moat-${n}`}
              aria-label={`Moat & Architecture slide ${n} of ${total}`}
            >
              <div className="slide-wrap">
                {/* paired arrows OUTSIDE the panel, at top of slide */}
                <div className="slide-nav-row" aria-label="Slide navigation">
                  <button
                    type="button"
                    className="slide-nav slide-nav--up"
                    onClick={() => goToSlide(i - 1)}
                    disabled={!hasPrev}
                    aria-label="Previous slide"
                    title="Previous slide"
                  >
                    ↑
                  </button>

                  <button
                    type="button"
                    className="slide-nav slide-nav--down"
                    onClick={() => goToSlide(i + 1)}
                    disabled={!hasNext}
                    aria-label="Next slide"
                    title="Next slide"
                  >
                    ↓
                  </button>
                </div>

                <div className="panel deck-panel">
                  <h2 className="deck-title" style={{ margin: 0 }}>
                    <span className="deck-num">{n}.</span> {s.title}
                  </h2>

                  <ul className="deck-bullets">
                    {s.bullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>

                  <div className="summary-block deck-stat">
                    <div className="deck-stat-text">{s.stat}</div>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
