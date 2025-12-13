// src/pages/ProofPhasePage.jsx
import React, { useEffect, useMemo, useRef } from "react";

/**
 * The Proof Phase
 * - Same deck UI + outside arrows (like Overview)
 * - Same JS-owned snap behavior
 * - Simple "n. Title" numbering
 */

const SLIDES = [
  {
    title: "What the Proof Phase is",
    bullets: [
      "A short, controlled trial run inside your existing business",
      "Focused on one real decision: what participants do with their money when they leave",
      "Built to answer one question: does this make economic sense for us?",
      "Designed to generate real results, not theory",
    ],
    stat:
      "This is a structured test to get answers — not a science experiment and not a leap of faith.",
  },
  {
    title: "What the Proof Phase is not",
    bullets: [
      "Not building a full wealth platform",
      "Not hiring a large new team",
      "Not a permanent organizational commitment",
      "Not “betting the company”",
    ],
    stat:
      "If it works, you scale with confidence. If it doesn’t, you stop with very little sunk cost.",
  },
  {
    title: "Scope: intentionally narrow",
    bullets: [
      "Start with a specific slice of participants (one segment or channel)",
      "Limit the types of assets/cases we accept",
      "Use clear eligibility and routing rules so nothing is ambiguous",
      "Keep it narrow so the results are clean and the org stays calm",
    ],
    stat:
      "Keeping the scope tight makes the results believable — and prevents internal chaos.",
  },
  {
    title: "Team: small by design",
    bullets: [
      "1 experienced advisor to handle judgment and trust moments",
      "2–3 support staff using AI tools to do the heavy lifting",
      "Compliance and ops involved from day one (embedded, not bolted on)",
      "No heroics and no dependency on one person",
    ],
    stat:
      "Technology lets a small team behave like a much larger one — without increasing risk.",
  },
  {
    title: "Technology: leverage what you already have",
    bullets: [
      "Use current custodians, clearing, and infrastructure wherever possible",
      "Apply AI to intake, paperwork, documentation, and follow-up (not decision-making)",
      "Build only what’s required to run the test",
      "Avoid long vendor contracts and heavy integrations until the math is proven",
    ],
    stat: "We care about outcomes and economics — not how elegant the software looks.",
  },
  {
    title: "Timeline: measured in weeks, not years",
    bullets: [
      "Weeks 1–2: approvals, setup, and tooling",
      "Weeks 3–8: real participants move through the flow",
      "Weeks 9–10: analyze results and decide",
      "No waiting a year to “see how it feels”",
    ],
    stat: "Ninety days is enough time to know if this is real — or not.",
  },
  {
    title: "What we measure",
    bullets: [
      "How many participants actually engage",
      "How many keep or roll assets internally vs externally",
      "How much advisor time it takes per successful outcome",
      "Where friction shows up in the workflow",
    ],
    stat:
      "Early on, percentages and efficiency matter more than raw dollar volume.",
  },
  {
    title: "What success looks like",
    bullets: [
      "A clear lift in assets staying inside the firm",
      "Economics that work even at small scale",
      "No increase in compliance issues or participant complaints",
      "Advisors spending time where it actually adds value",
    ],
    stat: "If it works when small and constrained, it works when scaled.",
  },
  {
    title: "What failure looks like",
    bullets: [
      "Participants ignore the experience despite controlled exposure",
      "Advisor effort stays high and can’t be compressed",
      "Compliance or operations become the bottleneck",
      "The math simply doesn’t work",
    ],
    stat: "Failure is useful — it tells you what not to scale.",
  },
  {
    title: "The decision gate",
    bullets: [
      "Scale the model internally",
      "Adjust the model and re-test",
      "Or walk away with real data instead of opinions",
    ],
    stat: "The Proof Phase exists to make this decision obvious.",
  },
];

export default function ProofPhasePage() {
  const rafRef = useRef(null);

  // Same stable snap behavior as other decks
  useEffect(() => {
    const scroller = document.querySelector(".page-main");
    if (!scroller) return;

    const DEBOUNCE_MS = 110;
    const LOCK_MS = 240;
    const GAP = 18;

    let timer = null;
    let locked = false;

    const getHeaderOffset = () => {
      const header = scroller.querySelector(".header");
      const h = header?.getBoundingClientRect().height || 0;
      return h + GAP;
    };

    const snapToNearest = () => {
      if (locked) return;

      const slides = Array.from(scroller.querySelectorAll(".deck-slide"));
      if (!slides.length) return;

      const offset = getHeaderOffset();
      const targetTop = scroller.scrollTop + offset;

      let best = slides[0];
      let bestDist = Infinity;

      for (const s of slides) {
        const d = Math.abs(s.offsetTop - targetTop);
        if (d < bestDist) {
          bestDist = d;
          best = s;
        }
      }

      const finalTop = Math.max(0, best.offsetTop - offset);

      locked = true;
      scroller.scrollTo({ top: finalTop, behavior: "smooth" });

      window.setTimeout(() => {
        locked = false;
      }, LOCK_MS);
    };

    const onScroll = () => {
      if (locked) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(snapToNearest, DEBOUNCE_MS);
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.clearTimeout(timer);
      scroller.removeEventListener("scroll", onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const headerSubtitle = useMemo(
    () =>
      "A controlled way to prove internal capture economics — before committing to scale.",
    []
  );

  const total = SLIDES.length;

  // Arrow navigation (same header offset logic as Overview)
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
      <div className="header">
        <h1>The Proof Phase</h1>
        <p>{headerSubtitle}</p>
      </div>

      <div className="deck" data-deck="proof">
        {SLIDES.map((s, idx) => {
          const n = idx + 1;
          const hasPrev = idx > 0;
          const hasNext = idx < total - 1;

          return (
            <section key={n} className="deck-slide" id={`proof-${n}`}>
              {/* IMPORTANT: arrows are OUTSIDE the panel */}
              <div className="slide-wrap">
                {/* paired arrows OUTSIDE the panel, at top of slide */}
                <div className="slide-nav-row" aria-label="Slide navigation">
                  <button
                    type="button"
                    className="slide-nav slide-nav--up"
                    onClick={() => goToSlide(idx - 1)}
                    disabled={!hasPrev}
                    aria-label="Previous slide"
                    title="Previous slide"
                  >
                    ↑
                  </button>

                  <button
                    type="button"
                    className="slide-nav slide-nav--down"
                    onClick={() => goToSlide(idx + 1)}
                    disabled={!hasNext}
                    aria-label="Next slide"
                    title="Next slide"
                  >
                    ↓
                  </button>
                </div>

                <div className="panel deck-panel">
                  <h2 className="deck-title">
                    <span className="deck-num">{n}.</span> {s.title}
                  </h2>

                  <ul className="deck-bullets">
                    {s.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>

                  <div className="summary-block">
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
