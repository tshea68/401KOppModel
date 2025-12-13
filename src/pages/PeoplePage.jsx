// src/pages/PeoplePage.jsx
import React, { useEffect, useMemo } from "react";

/**
 * The People
 * - Same deck UI as Pilot
 * - Content rewritten in plain language
 */

export default function PeoplePage() {
  // Page-level snap (identical to Overview / Pilot)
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
        title:
          "Hire people who make the system work — not people who just do more work",
        bullets: [
          "AI can handle the first draft of most work: intake, summaries, paperwork, follow-ups",
          "Humans are there to build trust and handle edge cases",
          "Outbound-heavy teams become a fixed-cost problem in a capture-led model",
          "The goal is fewer touches with higher conversion — not more activity",
        ],
        stat:
          "If a role’s success is measured by activity volume, it’s probably the wrong role.",
      },
      {
        title: "Don’t build, buy, or partner with this",
        bullets: [
          "Don’t build or buy an outbound sales engine and hope it converts rollovers",
          "Don’t partner with firms that depend on high-touch, manual analysis",
          "Don’t outsource the core moment to a credential-heavy, advisor-per-case model",
          "Don’t assume licenses, call volume, or brand alone create scale",
        ],
        stat:
          "Those models exist because insight used to be slow and expensive. AI breaks that assumption.",
      },
      {
        title: "Build this org instead (your first hires)",
        bullets: [
          "CX / Onboarding Lead: gets separating participants to take the first step quickly",
          "Workflow Operator: keeps intake → recommendation → next step consistent",
          "Enablement / Training Lead: helps average staff perform like strong staff",
          "Add advisors later — only where humans clearly add value",
        ],
        stat:
          "Early on, you need process and consistency. Advisors come later, selectively.",
      },
      {
        title: "What the advisor role becomes",
        bullets: [
          "Explains choices in plain English",
          "Helps participants commit to a decision and complete it",
          "Handles exceptions where automation should stop",
          "Serves as the human trust layer — not the calculator",
        ],
        stat:
          "We need people who decide and explain — not people who calculate.",
      },
      {
        title: "How coverage actually works",
        bullets: [
          "Most participants move through a guided flow without a dedicated advisor",
          "Humans are pooled and used only when needed",
          "AI handles the first pass; humans handle trust moments and escalations",
          "Specialization only happens when volume proves it’s worth it",
        ],
        stat:
          "You scale by increasing throughput per person — not by adding headcount.",
      },
      {
        title: "How we know the people model is working",
        bullets: [
          "Minutes of human time per successful rollover outcome",
          "Time from participant intake to completed next step",
          "Consistency of outcomes across staff",
          "Where friction shows up in the workflow",
        ],
        stat:
          "If leverage is real, human time drops while outcomes improve.",
      },
      {
        title: "Training becomes part of the system",
        bullets: [
          "Playbooks live inside the workflow — not in PDF binders",
          "AI helps staff know what to say and do next",
          "Supervision becomes sampling and exception review",
          "New hires ramp faster because the system carries the knowledge",
        ],
        stat: "The real moat is know-how turned into software.",
      },
      {
        title: "How we avoid the wrong hires",
        bullets: [
          "Run the pilot first so the real bottleneck is visible",
          "Hire for what the pilot proves — not what you assume",
          "Start generalist, specialize later",
          "Headcount follows measured constraints, not beliefs",
        ],
        stat:
          "The pilot earns the org chart. Anything else is expensive guessing.",
      },
      {
        title: "The conclusion",
        bullets: [
          "AI shifts the org from prospecting to capture",
          "CX, workflow, and enablement become the scaling engine",
          "Advisors matter — but they are not the foundation",
          "The best teams make decisions easy and trust automatic",
        ],
        stat:
          "In the new world, winning teams make insight effortless — and trust inevitable.",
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
        <h1>The People</h1>
        <p>
          Who we hire, who we do not, and how we scale without building a sales
          army.
        </p>
      </header>

      <div className="deck" data-deck="people">
        {slides.map((s, i) => {
          const n = i + 1;
          const hasPrev = i > 0;
          const hasNext = i < total - 1;

          return (
            <section
              key={n}
              className="deck-slide"
              id={`people-${n}`}
              aria-label={`People slide ${n} of ${total}`}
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
