// src/pages/PEODilemmaPage.jsx
import React, { useEffect, useMemo } from "react";

export default function PEODilemmaPage() {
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

  const slides = useMemo(
    () => [
      {
        title: "The PEO Dilemma: Why Providers Freeze at the Moment That Matters",
        bullets: [
          "Many providers believe participant engagement will upset the PEO or employer partner.",
          "That belief becomes a default policy: say less, do less, avoid ‘selling.’",
          "Result: the highest-intent decision moment goes unmanaged.",
        ],
        stat:
          "This isn’t an opportunity problem — it’s a perceived partner-risk problem.",
      },
      {
        title: "The Hidden Assumption: The PEO Relationship Extends Past Employment",
        bullets: [
          "Providers act like the PEO relationship governs post-termination outcomes.",
          "But separation ends the employer obligation and shifts ownership to the participant.",
          "The decision still happens — the only question is who is present for it.",
        ],
        stat:
          "At separation, participants need a workflow. Silence is not neutral — it creates drift.",
      },
      {
        title: "Why ‘Staying Silent’ Creates More Partner Risk, Not Less",
        bullets: [
          "Confused former employees escalate to HR/PEO anyway — just later and messier.",
          "External advisors win by being first and credible.",
          "Delays increase tax mistakes and frustration — which reflects back on the plan ecosystem.",
        ],
        stat: "Doing nothing doesn’t avoid risk — it externalizes it downstream.",
      },
      {
        title: "What PEOs Actually Want: Clean Exits and Fewer Escalations",
        bullets: [
          "PEOs don’t want to manage former employees — they want resolutions.",
          "A clear separation workflow reduces calls, noise, and reputational exposure.",
          "Guidance is partner-protective when it is compliant, optional, and helpful.",
        ],
        stat:
          "A structured experience reduces friction for all parties: participant, provider, and PEO.",
      },
      {
        title: "The Safe Path: Advice as Decision Support, Not Product Push",
        bullets: [
          "Frame outreach as clarity: options, taxes, timelines, and next steps.",
          "Offer a guided path with a light human-assist layer where needed.",
          "Measure in conversion %, not product penetration.",
        ],
        stat:
          "You don’t need aggressive selling — you need presence at the decision moment.",
      },
      {
        title: "Permission to Act: Engagement Completes the Lifecycle the Employer Cannot",
        bullets: [
          "Separation is the natural handoff from employer rails to personal finance decisions.",
          "You are not competing with the PEO — you’re preventing value destruction.",
          "Small % improvements here compound quickly for under-penetrated firms.",
        ],
        stat: "Reframe: This is lifecycle completion — not channel conflict.",
      },
    ],
    []
  );

  const total = slides.length;

  // Arrow navigation (same as Overview)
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
        <h1>The PEO Dilemma</h1>
        <p>
          Why providers freeze at separation, why the fear is misplaced, and how
          compliant engagement reduces partner friction while improving conversion %.
        </p>
      </header>

      <div className="deck" data-deck="peo">
        {slides.map((s, i) => {
          const n = i + 1;
          const hasPrev = i > 0;
          const hasNext = i < total - 1;

          return (
            <section
              key={n}
              className="deck-slide"
              id={`peo-${n}`}
              aria-label={`The PEO Dilemma slide ${n} of ${total}`}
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
