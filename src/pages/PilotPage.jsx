// src/pages/PilotPage.jsx
import React, { useEffect, useMemo } from "react";

/**
 * The Pilot
 * - Same deck UI as Overview
 * - Same JS-owned snap behavior
 * - External arrows (hidden on first / last)
 * - Simple numeric slide titles
 */

export default function PilotPage() {
  // Page-level snap (identical to Overview)
  useEffect(() => {
    const scroller = document.querySelector(".page-main");
    if (!scroller) return;

    const GAP = 18;
    const DEBOUNCE = 110;
    const CLOSE_ENOUGH = 12;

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
        title: "Why a pilot exists",
        bullets: [
          "Strategy debates stall without real data",
          "Legacy objections are usually hypothetical",
          "Small-scale proof beats theoretical consensus",
        ],
        stat: "The purpose of the pilot is not perfection — it is signal.",
      },
      {
        title: "The pilot is intentionally constrained",
        bullets: [
          "Limited population or employer segment",
          "Defined time window (60–90 days)",
          "Clear success and failure thresholds",
        ],
        stat: "Constraint is what makes the results credible.",
      },
      {
        title: "No operational disruption required",
        bullets: [
          "Runs alongside existing rollover pathways",
          "Does not replace current advisors or partners",
          "Uses existing compliance and supervision frameworks",
        ],
        stat: "The pilot adds optionality without removing anything.",
      },
      {
        title: "What the pilot actually measures",
        bullets: [
          "Engagement rate at the moment of separation",
          "Conversion lift versus status quo",
          "Advisor time per successfully retained dollar",
        ],
        stat: "You measure behavior — not opinions.",
      },
      {
        title: "Early indicators arrive quickly",
        bullets: [
          "Engagement signals within weeks",
          "Conversion deltas within 30–45 days",
          "Retention confidence before full asset transfer",
        ],
        stat: "You do not need a full year to see directional truth.",
      },
      {
        title: "Downside is capped by design",
        bullets: [
          "No permanent technology commitments",
          "No change to core recordkeeping",
          "No reputational exposure outside the pilot group",
        ],
        stat: "The worst-case outcome is learning.",
      },
      {
        title: "Upside compounds immediately",
        bullets: [
          "Captured assets stay captured after the pilot ends",
          "Advisor workflows improve permanently",
          "Data gathered informs broader rollout",
        ],
        stat: "Successful pilots create permanent advantages.",
      },
      {
        title: "Internal confidence changes fast",
        bullets: [
          "Skeptics convert when results are visible",
          "Decision velocity increases with evidence",
          "Ownership mindset replaces partnership dependence",
        ],
        stat: "Proof dissolves institutional inertia.",
      },
      {
        title: "Scaling is a choice, not a gamble",
        bullets: [
          "Expand only if economics validate",
          "Roll out in stages, not leaps",
          "Preserve optionality at every step",
        ],
        stat: "The pilot turns scale into a decision — not a bet.",
      },
      {
        title: "The conclusion",
        bullets: [
          "Pilots de-risk build decisions",
          "They surface economics early",
          "They convert belief into evidence",
        ],
        stat:
          "Firms that pilot control their future. Firms that wait inherit someone else’s.",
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

    scroller.scrollTo({
      top: Math.max(0, el.offsetTop - offset),
      behavior: "smooth",
    });
  };

  return (
    <>
      <header className="header">
        <h1>The Pilot</h1>
        <p>
          How firms validate economics, reduce risk, and convert strategy into
          evidence.
        </p>
      </header>

      <div className="deck" data-deck="pilot">
        {slides.map((s, i) => {
          const n = i + 1;
          const hasPrev = i > 0;
          const hasNext = i < total - 1;

          return (
            <section
              key={n}
              className="deck-slide"
              id={`pilot-${n}`}
              aria-label={`Pilot slide ${n} of ${total}`}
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
