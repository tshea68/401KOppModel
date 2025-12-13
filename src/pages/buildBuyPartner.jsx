// src/pages/buildBuyPartner.jsx
import React, { useEffect, useMemo } from "react";

/**
 * Build / Buy / Partner
 * - Matches Overview slide template:
 *   - page-level snap (auto, no jitter)
 *   - arrows OUTSIDE the panel (hide on first/last)
 *   - "n. Title" numbering
 */

const SLIDES = [
  {
    title: "Every firm eventually faces this choice",
    bullets: [
      "Build internal wealth management capability",
      "Buy capability through acquisition",
      "Partner and permanently share economics",
    ],
    stat:
      "This is not a technology decision — it is an ownership and margin decision.",
  },
  {
    title: "Buying looks fast until integration begins",
    bullets: [
      "Acquisitions typically price at 2–4× trailing revenue",
      "Integration adds 15–25% to total cost",
      "Execution drag persists for 12–24 months",
    ],
    stat:
      "You pay full price before retention, conversion, or cultural fit are proven.",
  },
  {
    title: "Partnerships trade speed for permanent margin loss",
    bullets: [
      "Revenue shares commonly range from 30–50%",
      "Partner controls pricing, experience, and client data",
      "Switching costs rise every year the partnership persists",
    ],
    stat: "Over time, revenue sharing often costs more than buying outright.",
  },
  {
    title: "Why firms historically avoided building",
    bullets: [
      "Specialized talent was scarce and expensive",
      "Compliance and operations scaled faster than revenue",
      "Manual workflows capped advisor productivity",
    ],
    stat: "The legacy model required scale before you could build.",
  },
  {
    title: "AI collapses the talent bottleneck",
    bullets: [
      "Junior staff execute senior workflows with AI support",
      "Training cycles compress by 50–70%",
      "Advisor productivity increases without added headcount",
    ],
    stat:
      "You no longer need elite talent everywhere — only elite systems once.",
  },
  {
    title: "Ownership multiplies lifetime value",
    bullets: [
      "No revenue sharing on internally captured assets",
      "Higher retention when advice stays in-house",
      "Cross-sell and referral economics remain fully owned",
    ],
    stat: "Owning the rollover moment can increase lifetime value 2–3×.",
  },
  {
    title: "Build no longer means slow",
    bullets: [
      "AI-assisted onboarding reduces time-to-value",
      "Modular rollout avoids irreversible bets",
      "Pilots validate economics before scaling",
    ],
    stat: "Modern builds reach scale faster than legacy acquisitions.",
  },
  {
    title: "Why experienced firms underestimate build",
    bullets: [
      "Past failures anchor expectations to obsolete constraints",
      "Compliance automation has fundamentally changed",
      "Labor leverage is no longer linear",
    ],
    stat: "“We tried that before” is no longer a valid data point.",
  },
  {
    title: "Control compounds over time",
    bullets: [
      "Control messaging at the moment of decision",
      "Control economics across the full client lifecycle",
      "Control future pricing and strategic optionality",
    ],
    stat: "Firms that build today define tomorrow’s platform economics.",
  },
  {
    title: "The conclusion",
    bullets: [
      "Buy trades speed for dilution",
      "Partner trades speed for permanent margin loss",
      "Build trades legacy assumptions for durable advantage",
    ],
    stat:
      "AI has shifted the frontier. First movers will dominate rollover economics.",
  },
];

export default function BuildBuyPartnerPage() {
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

  const headerSubtitle = useMemo(
    () =>
      "Why internal build now dominates — and why AI fundamentally changes the economics.",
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
        <h1>Build / Buy / Partner</h1>
        <p>{headerSubtitle}</p>
      </header>

      <div className="deck" data-deck="strategy">
        {SLIDES.map((s, i) => {
          const hasPrev = i > 0;
          const hasNext = i < total - 1;
          const n = i + 1;

          return (
            <section
              key={n}
              className="deck-slide"
              id={`strategy-${n}`}
              aria-label={`Build / Buy / Partner slide ${n} of ${total}`}
            >
              <div className="slide-wrap">
                {hasPrev && (
                  <button
                    type="button"
                    className="slide-nav slide-nav--up"
                    onClick={() => goToSlide(i - 1)}
                    aria-label="Previous slide"
                    title="Previous slide"
                  >
                    ↑
                  </button>
                )}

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

                {hasNext && (
                  <button
                    type="button"
                    className="slide-nav slide-nav--down"
                    onClick={() => goToSlide(i + 1)}
                    aria-label="Next slide"
                    title="Next slide"
                  >
                    ↓
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
