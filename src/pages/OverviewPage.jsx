// src/pages/OverviewPage.jsx
import React, { useEffect, useMemo } from "react";

export default function OverviewPage() {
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

      if (Math.abs(scroller.scrollTop - target) <= CLOSE_ENOUGH) return;

      snapping = true;
      scroller.scrollTo({ top: target, behavior: "auto" });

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

  const slides = useMemo(
    () => [
      {
        title: "Goals of This Presentation",
        bullets: [
          "Demonstrate the importance, rarity, and economic value of the rollover opportunity.",
          "Cast aside the PEO barrier: the rollover moment is a client decision, not a vendor workflow—and must be owned by the firm with the long-term fiduciary relationship.",
          "Evaluate the alternative paths to capture this opportunity (buy / partner / build) and discuss why AI leaves building as the only logical path.",
          "Deliver detailed and executable pilot instructions based on our execution philosophy: capture first, then optimize the process, then scale the team.",
        ],
        stat: "Mantra: Capture first. Optimize second. Scale last.",
      },
      {
        title: "The Missed Moment: Participant Turnover Creates a Natural Door",
        bullets: [
          "Every job change creates a decision point: roll out, roll over, or leave assets behind.",
          "Banks and 401(k) providers that don’t engage at this moment lose the right to win later.",
          "Winning is not about market share; it’s about converting a percentage of “decision events.”",
        ],
        stat:
          "Key idea: You don’t need to be the biggest provider—just convert a higher % of turnover events than peers.",
      },
      {
        title: "Why This Is ‘Found Money’ for Underpenetrated Providers",
        bullets: [
          "If your current WM capture is near-zero, small improvements compound quickly.",
          "You already have the relationship, the payroll rails, and the data exhaust—use it.",
          "The play is improving conversion %, not building a retail branch network.",
        ],
        stat:
          "Practical framing: Measure progress as % of separating participants who take an advised action (retain/rollover/managed).",
      },
      {
        title: "Most Participants Don’t ‘Shop’—They Default",
        bullets: [
          "Inertia dominates at separation: many participants delay action and stick with the easiest path.",
          "Default outcomes benefit whoever is fastest, clearest, and most credible at the moment of need.",
          "Your advantage is distribution: you can be present when the participant actually cares.",
        ],
        stat:
          "Design principle: Reduce friction. The winner is the provider that makes the first ‘good’ decision the easiest one.",
      },
      {
        title: "The Rollover Is Not a Product Pitch—It’s a Workflow",
        bullets: [
          "Participants need clarity: options, tax implications, timelines, and next steps.",
          "Your system should route people into the right path in minutes, not weeks.",
          "Winning providers treat rollover like an operational funnel, not a brochure.",
        ],
        stat:
          "Execution KPI: % of separating participants who complete a guided workflow within 7–14 days.",
      },
      {
        title: "What Changes the Outcome: Advice + Defaults + Follow-Up",
        bullets: [
          "Advice converts confusion into action—especially for ‘do nothing’ participants.",
          "Default journeys (digital + human) outperform generic education and reminders.",
          "Follow-up is the unlock: the goal is conversion %, not email opens.",
        ],
        stat:
          "Operating model: Tiered service (digital first, human assist when needed) maximizes conversion per advisor hour.",
      },
      {
        title: "Where the Economics Come From: Small % Shifts",
        bullets: [
          "You don’t need heroic assumptions—model incremental capture as percentage points.",
          "Convert a small % of events and you can lift retained assets and WM relationships materially.",
          "Because the starting point is low, early % gains are disproportionately valuable.",
        ],
        stat:
          "Model input: Capture rate = (eligible separation events) × (% engaged) × (% converted). Keep everything in percentages.",
      },
      {
        title: "What We’re Proposing: A Simple, High-Conversion Rollover Engine",
        bullets: [
          "A separation-triggered journey with clear paths: retain, rollover, managed account, or referral.",
          "A lightweight advisor assist layer for participants who need help completing the decision.",
          "A measurement system that reports conversion % by employer, channel, and segment.",
        ],
        stat:
          "Next step: Establish baseline funnel metrics, then run 2–3 focused tests to lift conversion % over 90 days.",
      },
    ],
    []
  );

  const total = slides.length;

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
        <h1>Overview</h1>
        <p>
          Single conclusion per slide, supported by workflow logic and
          percentage-based modeling (not market share).
        </p>
      </header>

      <div className="deck">
        {slides.map((s, i) => {
          const n = i + 1; // number only
          const hasPrev = i > 0;
          const hasNext = i < total - 1;

          return (
            <section
              key={n}
              className="deck-slide"
              id={`overview-${n}`}
              aria-label={`Overview slide ${n} of ${total}`}
            >
              <div className="slide-wrap">
                {/* paired arrows OUTSIDE panel, at top of slide */}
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
                  <div className="deck-title-row">
                    <h2 className="deck-title" style={{ margin: 0 }}>
                      {n}. {s.title}
                    </h2>
                  </div>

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
