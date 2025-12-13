// src/pages/CalculatorPage.jsx
import React, { useState, useMemo } from "react";
import "../styles.css";

/* ------------ Helpers ------------ */

const formatMoney = (n) =>
  n?.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }) ?? "$0";

const formatPct0 = (n) => {
  if (n == null || Number.isNaN(Number(n))) return "—";
  return `${Number(n).toFixed(0)}%`;
};

// Hard-coded market return assumption (applies to both 401(k) and WM assets)
const MARKET_RETURN = 0.07;

/* ------------ Calculator Page ------------ */

export default function CalculatorPage() {
  const [mode, setMode] = useState("simple"); // "simple" | "custom"
  const [simpleCase, setSimpleCase] = useState("base"); // "conservative" | "base" | "aggressive"

  const [inputs, setInputs] = useState({
    // Plan size & scale
    planAssets: 7_000_000_000, // $7B
    participants: 75_000,

    // Participant structure & behavior
    activePct: 60, // % of participants who are active employees
    turnoverRate: 15, // % of active employees leaving per year
    rolloverRate: 7, // % of all participants taking distribution/rollover per year
    avgRolloverBalance: 130_000, // $

    // WM conversion & outside assets
    wmConversionRate: 10, // % of rollover events converted into WM clients
    outsideAssetMultiplier: 1.3, // x rollover AUM
    activeAdviceCaptureRate: 2, // % of active participants who become WM clients
    avgActiveAdviceAUM: 75_000, // $ per active advice client

    // Fees
    advisoryFeePct: 0.8, // % on new WM AUM
    currentKFeeBps: 30, // current all-in 401(k) fee in bps on assets
  });

  const onChange = (field) => (e) => {
    const value = Number(e.target.value);
    setInputs((prev) => ({ ...prev, [field]: value }));
  };

  /* ---------- Simple-mode scenario presets ---------- */

  const applySimpleCase = (caseKey) => {
    setSimpleCase(caseKey);

    const presets = {
      conservative: {
        activePct: 55,
        turnoverRate: 10,
        rolloverRate: 5,
        avgRolloverBalance: 110_000,
        wmConversionRate: 7,
        outsideAssetMultiplier: 1.0,
        activeAdviceCaptureRate: 1.0,
        avgActiveAdviceAUM: 60_000,
        advisoryFeePct: 0.75,
      },
      base: {
        activePct: 60,
        turnoverRate: 15,
        rolloverRate: 7,
        avgRolloverBalance: 130_000,
        wmConversionRate: 10,
        outsideAssetMultiplier: 1.3,
        activeAdviceCaptureRate: 2.0,
        avgActiveAdviceAUM: 75_000,
        advisoryFeePct: 0.8,
      },
      aggressive: {
        activePct: 65,
        turnoverRate: 20,
        rolloverRate: 9,
        avgRolloverBalance: 160_000,
        wmConversionRate: 14,
        outsideAssetMultiplier: 1.8,
        activeAdviceCaptureRate: 3.5,
        avgActiveAdviceAUM: 100_000,
        advisoryFeePct: 0.85,
      },
    };

    setInputs((prev) => ({
      ...prev,
      ...presets[caseKey],
    }));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    if (nextMode === "simple") {
      applySimpleCase(simpleCase);
    }
  };

  const simpleCaseLabel =
    {
      conservative: "Conservative",
      base: "Base case",
      aggressive: "Aggressive",
    }[simpleCase] || "Base case";

  const simpleCaseDescriptions = {
    conservative:
      "Lower turnover, lower rollover activity, and modest WM capture — useful as a downside or stress case.",
    base: "Mid-range turnover and WM capture — a reasonable default for many advisor-led plans.",
    aggressive:
      "Higher turnover, richer rollover balances, and strong WM capture — only use when supported by client data.",
  };

  /* ---------- Core calculations + 5-year projection ---------- */

  const results = useMemo(() => {
    const {
      planAssets,
      participants,
      activePct,
      turnoverRate,
      rolloverRate,
      avgRolloverBalance,
      wmConversionRate,
      outsideAssetMultiplier,
      activeAdviceCaptureRate,
      avgActiveAdviceAUM,
      advisoryFeePct,
      currentKFeeBps,
    } = inputs;

    const tpa = planAssets || 0;
    const tp = participants || 0;

    // Base participant counts
    const activeParticipants = tp * (activePct / 100);
    const termedPerYear = activeParticipants * (turnoverRate / 100);
    const rolloverEvents = tp * (rolloverRate / 100);

    // Conversion and AUM flows
    const wmConv = wmConversionRate / 100;
    const activeRate = activeAdviceCaptureRate / 100;
    const feeRateWM = advisoryFeePct / 100;
    const feeRateK = currentKFeeBps / 10_000;

    const rolloverAUMCaptured =
      rolloverEvents * wmConv * (avgRolloverBalance || 0);

    const outsideAUMFromRollovers =
      rolloverAUMCaptured * (outsideAssetMultiplier || 0);

    const activeWMClients = activeParticipants * activeRate;
    const activeAUM = activeWMClients * (avgActiveAdviceAUM || 0);

    const totalNewAUM =
      rolloverAUMCaptured + outsideAUMFromRollovers + activeAUM;

    const impliedAvgBalance = tp > 0 ? tpa / tp : 0;

    // Year 1 WM fee revenue on the new AUM generated this year
    const estAnnualFeeRevenue = totalNewAUM * feeRateWM;

    // Current 401(k) revenue (this year)
    const currentKRevenue = tpa * feeRateK;
    const perParticipantK = tp > 0 ? currentKRevenue / tp : 0;

    const totalRevenue = currentKRevenue + estAnnualFeeRevenue;

    const newAUMPerRollover =
      rolloverEvents > 0 ? totalNewAUM / rolloverEvents : 0;
    const newAUMPerTermed =
      termedPerYear > 0 ? totalNewAUM / termedPerYear : 0;

    // -------- 5-year projection with 7% market return --------
    // Note: This is *not* net-flow modeling for 401(k). It’s market growth only on existing plan assets.
    const projectionYears = [1, 2, 3, 4, 5];

    let planAUM = tpa;
    let wmAUM = 0;

    const kRevenueSeries = [];
    const wmRevenueSeries = [];
    const wmAUMSeries = [];

    projectionYears.forEach(() => {
      // Apply market return to existing assets
      planAUM = planAUM * (1 + MARKET_RETURN);
      wmAUM = wmAUM * (1 + MARKET_RETURN);

      // Add the annual new WM AUM cohort
      wmAUM += totalNewAUM;

      // Revenue each year
      const kYearRev = planAUM * feeRateK;
      const wmYearRev = wmAUM * feeRateWM;

      kRevenueSeries.push(kYearRev);
      wmRevenueSeries.push(wmYearRev);
      wmAUMSeries.push(wmAUM);
    });

    return {
      impliedAvgBalance,
      activeParticipants,
      termedPerYear,
      rolloverEvents,
      rolloverAUMCaptured,
      outsideAUMFromRollovers,
      activeWMClients,
      activeAUM,
      totalNewAUM,
      estAnnualFeeRevenue,
      newAUMPerRollover,
      newAUMPerTermed,
      currentKRevenue,
      perParticipantK,
      totalRevenue,
      projectionYears,
      kRevenueSeries,
      wmRevenueSeries,
      wmAUMSeries,
      feeRateK,
      feeRateWM,
    };
  }, [inputs]);

  const year5K = results.kRevenueSeries?.[4] ?? results.currentKRevenue ?? 0;
  const year5WM = results.wmRevenueSeries?.[4] ?? 0;
  const year5WMAUM = results.wmAUMSeries?.[4] ?? 0;

  const year1Total =
    (results.currentKRevenue || 0) + (results.estAnnualFeeRevenue || 0);
  const year1WMPct =
    year1Total > 0
      ? ((results.estAnnualFeeRevenue || 0) / year1Total) * 100
      : 0;

  const year5Total = (year5K || 0) + (year5WM || 0);
  const year5WMPct = year5Total > 0 ? ((year5WM || 0) / year5Total) * 100 : 0;

  /* ===========================
     Growth comparison (2 scenarios)
     ===========================

     A) Grow 401(k) only (no WM)
     B) Grow both (401(k) + WM)

     Important: In this version, 401(k) “growth” is modeled as market return on existing plan assets
     (no net new flows / contributions / new client adds).
  */

  // A) 401(k) only
  const A_year1 = results.currentKRevenue || 0;
  const A_year5 = year5K || 0;

  // B) Grow both
  const B_year1 = (results.currentKRevenue || 0) + (results.estAnnualFeeRevenue || 0);
  const B_year5 = (year5K || 0) + (year5WM || 0);

  const delta_year1_B_minus_A = B_year1 - A_year1;
  const delta_year5_B_minus_A = B_year5 - A_year5;

  return (
    <div className="page">
      <header className="header">
        <h1>401(k) Wealth Management Opportunity Model</h1>
        <p>
          Inputs on the left. Results on the right. The objective is to quantify
          how rollover capture introduces higher-quality (advisory) revenue into
          a traditionally low-multiple platform business.
        </p>
      </header>

      {/* Hard-force the 2-column layout so we don’t depend on CSS grid state */}
      <main
        className="content-grid"
        style={{
          display: "grid",
          // 45 / 55 split (approx): 0.9fr vs 1.1fr
          gridTemplateColumns: "minmax(360px, 0.9fr) minmax(540px, 1.1fr)",
          gap: 16,
          alignItems: "start",
        }}
      >
        {/* LEFT: Inputs */}
        <section className="panel">
          {/* Mode toggle with explanation */}
          <div className="field">
            <div className="field-label-row">
              <label className="field-label">Mode</label>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
              <button
                type="button"
                className="button"
                style={{
                  padding: "4px 10px",
                  fontSize: 12,
                  opacity: mode === "simple" ? 1 : 0.6,
                }}
                onClick={() => switchMode("simple")}
              >
                Simple
              </button>
              <button
                type="button"
                className="button"
                style={{
                  padding: "4px 10px",
                  fontSize: 12,
                  opacity: mode === "custom" ? 1 : 0.6,
                }}
                onClick={() => switchMode("custom")}
              >
                Custom / Detailed
              </button>
            </div>
            <div className="field-hint" style={{ marginTop: 6 }}>
              <strong>Simple</strong> mode uses typical ranges to size the
              opportunity quickly. <strong>Custom / Detailed</strong> mode is
              for plans where you have analytics and want the model to track
              client data closely. Both assume a 7% annual market return.
            </div>
          </div>

          <h2 className="panel-title">1. Plan Profile</h2>

          <SliderField
            label="Total Plan Assets"
            min={50_000_000}
            max={20_000_000_000}
            step={50_000_000}
            value={inputs.planAssets}
            onChange={onChange("planAssets")}
            display={formatMoney(inputs.planAssets)}
            hint="Approximate current plan size (401(k), 403(b) or similar)."
          />

          <SliderField
            label="Total Participants (active + termed with balances)"
            min={1_000}
            max={250_000}
            step={1_000}
            value={inputs.participants}
            onChange={onChange("participants")}
            display={inputs.participants.toLocaleString("en-US")}
          />

          <h2 className="panel-title">2. Current 401(k) Revenue</h2>

          <SliderField
            label="Current 401(k) fee (bps on plan assets)"
            min={10}
            max={100}
            step={2}
            value={inputs.currentKFeeBps}
            onChange={onChange("currentKFeeBps")}
            display={`${inputs.currentKFeeBps.toFixed(0)} bps (${(
              inputs.currentKFeeBps / 100
            ).toFixed(2)}%)`}
            hint="All-in advisory / recordkeeping fee on plan assets (basis points)."
          />

          {mode === "simple" && (
            <>
              <h2 className="panel-title">3. Quick Opportunity Scenario</h2>
              <div className="field">
                <div className="field-label-row">
                  <label className="field-label">WM capture scenario (Simple model)</label>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="button"
                    style={{
                      padding: "4px 8px",
                      fontSize: 11,
                      opacity: simpleCase === "conservative" ? 1 : 0.7,
                    }}
                    onClick={() => applySimpleCase("conservative")}
                  >
                    Conservative
                  </button>
                  <button
                    type="button"
                    className="button"
                    style={{
                      padding: "4px 8px",
                      fontSize: 11,
                      opacity: simpleCase === "base" ? 1 : 0.7,
                    }}
                    onClick={() => applySimpleCase("base")}
                  >
                    Base case
                  </button>
                  <button
                    type="button"
                    className="button"
                    style={{
                      padding: "4px 8px",
                      fontSize: 11,
                      opacity: simpleCase === "aggressive" ? 1 : 0.7,
                    }}
                    onClick={() => applySimpleCase("aggressive")}
                  >
                    Aggressive
                  </button>
                </div>
                <div className="field-hint" style={{ marginTop: 6 }}>
                  You are viewing the <strong>{simpleCaseLabel}</strong> scenario.{" "}
                  {simpleCaseDescriptions[simpleCase]}
                </div>
              </div>

              {/* Simple-mode assumptions */}
              <div className="summary-block" style={{ marginTop: 8 }}>
                <div className="summary-row">
                  <div>
                    <div className="summary-label">
                      Simple model assumptions ({simpleCaseLabel})
                    </div>
                    <div className="summary-sub">
                      These drivers are set automatically in Simple mode. Switch to Custom /
                      Detailed to override them.
                    </div>
                  </div>
                </div>
                <SummaryRow label="% of participants who are active employees" value={`${inputs.activePct.toFixed(0)}%`} />
                <SummaryRow label="Annual employee turnover (of active)" value={`${inputs.turnoverRate.toFixed(1)}%`} />
                <SummaryRow label="Rollover / distribution rate (of all participants)" value={`${inputs.rolloverRate.toFixed(1)}%`} />
                <SummaryRow label="Average rollover balance" value={formatMoney(inputs.avgRolloverBalance)} />
                <SummaryRow label="WM conversion rate on rollover events" value={`${inputs.wmConversionRate.toFixed(1)}%`} />
                <SummaryRow label="Outside asset multiplier" value={`${inputs.outsideAssetMultiplier.toFixed(1)}×`} />
                <SummaryRow label="Active-participant advice capture rate" value={`${inputs.activeAdviceCaptureRate.toFixed(1)}%`} />
                <SummaryRow label="Avg AUM per active advice client" value={formatMoney(inputs.avgActiveAdviceAUM)} />
                <SummaryRow label="Advisory fee on new WM AUM" value={`${inputs.advisoryFeePct.toFixed(2)}%`} />
              </div>
            </>
          )}

          {mode === "custom" && (
            <>
              <h2 className="panel-title">3. Participant Behavior</h2>

              <div className="dual-row">
                <CompactSliderField
                  label="% of participants who are active employees"
                  valueLabel={`${inputs.activePct.toFixed(0)}%`}
                  min={30}
                  max={80}
                  step={1}
                  value={inputs.activePct}
                  onChange={onChange("activePct")}
                />
                <CompactSliderField
                  label="Annual employee turnover (of active employees)"
                  valueLabel={`${inputs.turnoverRate.toFixed(1)}%`}
                  min={5}
                  max={30}
                  step={0.5}
                  value={inputs.turnoverRate}
                  onChange={onChange("turnoverRate")}
                />
              </div>

              <SliderField
                label="Rollover / distribution rate (of all participants)"
                min={2}
                max={12}
                step={0.5}
                value={inputs.rolloverRate}
                onChange={onChange("rolloverRate")}
                display={`${inputs.rolloverRate.toFixed(1)}%`}
                hint="Estimated % of participants per year who take a distribution or rollover out of the plan."
              />

              <SliderField
                label="Average rollover balance"
                min={50_000}
                max={250_000}
                step={5_000}
                value={inputs.avgRolloverBalance}
                onChange={onChange("avgRolloverBalance")}
                display={formatMoney(inputs.avgRolloverBalance)}
                hint="Average size of each rollover event that could be captured into WM."
              />

              <h2 className="panel-title">4. WM Conversion & Outside Assets</h2>

              <SliderField
                label="WM conversion rate on rollover events"
                min={3}
                max={20}
                step={0.5}
                value={inputs.wmConversionRate}
                onChange={onChange("wmConversionRate")}
                display={`${inputs.wmConversionRate.toFixed(1)}%`}
                hint="Share of rollover events you expect to convert into wealth management relationships."
              />

              <SliderField
                label="Outside asset multiplier (× rollover AUM)"
                min={0.5}
                max={3}
                step={0.1}
                value={inputs.outsideAssetMultiplier}
                onChange={onChange("outsideAssetMultiplier")}
                display={`${inputs.outsideAssetMultiplier.toFixed(1)}×`}
                hint="Average outside assets (IRAs, brokerage, spousal assets, etc.) as a multiple of rollover AUM."
              />

              <div className="dual-row">
                <CompactSliderField
                  label="Active-participant advice capture rate"
                  valueLabel={`${inputs.activeAdviceCaptureRate.toFixed(1)}%`}
                  min={0.5}
                  max={5}
                  step={0.1}
                  value={inputs.activeAdviceCaptureRate}
                  onChange={onChange("activeAdviceCaptureRate")}
                />
                <CompactSliderField
                  label="Avg AUM per active advice client"
                  valueLabel={formatMoney(inputs.avgActiveAdviceAUM)}
                  min={25_000}
                  max={200_000}
                  step={5_000}
                  value={inputs.avgActiveAdviceAUM}
                  onChange={onChange("avgActiveAdviceAUM")}
                />
              </div>

              <h2 className="panel-title">5. WM Fee Settings</h2>

              <SliderField
                label="Advisory fee on new WM AUM"
                min={0.4}
                max={1.5}
                step={0.05}
                value={inputs.advisoryFeePct}
                onChange={onChange("advisoryFeePct")}
                display={`${inputs.advisoryFeePct.toFixed(2)}%`}
                hint="Blended advisory fee on the new WM assets from this plan. Projections assume a 7% annual market return."
              />
            </>
          )}
        </section>

        {/* RIGHT: Results */}
        <section className="panel panel-summary">
          {/* Growth comparison (top block) */}
          <div className="summary-block" style={{ marginBottom: 12 }}>
            <div className="summary-row" style={{ alignItems: "flex-start" }}>
              <div>
                <div
                  className="summary-label"
                  style={{ fontSize: 16, letterSpacing: 0.2 }}
                >
                  Growth Comparison: 1 and 5yrs out
                </div>
                <div className="summary-sub">
                  Two scenarios: grow the 401(k) platform only, or grow 401(k) and add WM.
                  (401(k) is modeled as market growth on existing plan assets; WM compounds via retained cohorts + new cohorts.)
                </div>
              </div>
            </div>

            {/* Stronger divider / grouping */}
            <div
              style={{
                height: 2,
                background: "rgba(255,255,255,0.18)",
                margin: "10px 0 12px",
                borderRadius: 2,
              }}
            />

            {/* Year 1 */}
            <div className="summary-row" style={{ alignItems: "flex-start" }}>
              <div>
                <div className="summary-label" style={{ fontSize: 13 }}>
                  Year 1 revenue (run-rate)
                </div>
                <div className="summary-sub">
                  Current 401(k) revenue + WM created this year (if applicable).
                </div>
              </div>
            </div>

            <SummaryRow label="401(k) only" value={formatMoney(A_year1)} />
            <SummaryRow label="Grow both (401(k) + WM)" value={formatMoney(B_year1)} highlight />
            <SummaryRow label="Year 1 uplift (Grow both vs 401(k) only)" value={formatMoney(delta_year1_B_minus_A)} highlight />

            <div
              style={{
                height: 2,
                background: "rgba(255,255,255,0.18)",
                margin: "12px 0 12px",
                borderRadius: 2,
              }}
            />

            {/* Year 5 */}
            <div className="summary-row" style={{ alignItems: "flex-start" }}>
              <div>
                <div className="summary-label" style={{ fontSize: 13 }}>
                  Year 5 revenue (compounding)
                </div>
                <div className="summary-sub">
                  WM grows because prior cohorts remain and earn market return, while you add new WM AUM each year.
                </div>
              </div>
            </div>

            <SummaryRow label="401(k) only" value={formatMoney(A_year5)} />
            <SummaryRow label="Grow both (401(k) + WM)" value={formatMoney(B_year5)} highlight />
            <SummaryRow label="Year 5 uplift (Grow both vs 401(k) only)" value={formatMoney(delta_year5_B_minus_A)} highlight />
            <SummaryRow label="WM as % of total revenue — Year 1" value={formatPct0(year1WMPct)} />
            <SummaryRow label="WM as % of total revenue — Year 5" value={formatPct0(year5WMPct)} highlight />
          </div>

          {/* Current plan details (merged container) */}
          <div className="summary-block" style={{ marginBottom: 12 }}>
            <div className="summary-row" style={{ alignItems: "flex-start" }}>
              <div>
                <div className="summary-label" style={{ fontSize: 15 }}>
                  Current Plan Details
                </div>
                <div className="summary-sub">
                  These sections are all “current run-rate” inputs and implied unit economics for the plan as modeled today.
                </div>
              </div>
            </div>

            <div
              style={{
                height: 2,
                background: "rgba(255,255,255,0.14)",
                margin: "10px 0 12px",
                borderRadius: 2,
              }}
            />

            {/* Plan snapshot */}
            <div className="summary-row" style={{ alignItems: "flex-start" }}>
              <div>
                <div className="summary-label" style={{ fontSize: 13 }}>
                  Plan snapshot
                </div>
                <div className="summary-sub">Context for sizing.</div>
              </div>
            </div>
            <SummaryRow label="Total plan assets" value={formatMoney(inputs.planAssets)} />
            <SummaryRow label="Total participants" value={inputs.participants.toLocaleString("en-US")} />
            <SummaryRow label="Implied average balance / participant" value={formatMoney(results.impliedAvgBalance)} />

            <div
              style={{
                height: 2,
                background: "rgba(255,255,255,0.14)",
                margin: "12px 0 12px",
                borderRadius: 2,
              }}
            />

            {/* Operating drivers */}
            <div className="summary-row" style={{ alignItems: "flex-start" }}>
              <div>
                <div className="summary-label" style={{ fontSize: 13 }}>
                  Operating drivers (annual)
                </div>
                <div className="summary-sub">What produces WM AUM each year.</div>
              </div>
            </div>
            <SummaryRow label="Active participants" value={results.activeParticipants.toLocaleString("en-US")} />
            <SummaryRow label="Employees leaving (per year)" value={results.termedPerYear.toLocaleString("en-US")} />
            <SummaryRow label="Rollover / distribution events (per year)" value={results.rolloverEvents.toLocaleString("en-US")} />
            <SummaryRow label="Total new WM AUM opportunity (annual)" value={formatMoney(results.totalNewAUM)} highlight />

            <div
              style={{
                height: 2,
                background: "rgba(255,255,255,0.14)",
                margin: "12px 0 12px",
                borderRadius: 2,
              }}
            />

            {/* Unit economics */}
            <div className="summary-row" style={{ alignItems: "flex-start" }}>
              <div>
                <div className="summary-label" style={{ fontSize: 13 }}>
                  Unit economics (current)
                </div>
                <div className="summary-sub">Efficiency and implied per-event capture.</div>
              </div>
            </div>
            <SummaryRow label="Current 401(k) revenue (plan-level)" value={formatMoney(results.currentKRevenue)} />
            <SummaryRow label="Current 401(k) revenue / participant" value={formatMoney(results.perParticipantK)} />
            <SummaryRow label="WM revenue created (Year 1)" value={formatMoney(results.estAnnualFeeRevenue)} highlight />
            <SummaryRow label="Advisory fee on new WM AUM" value={`${inputs.advisoryFeePct.toFixed(2)}%`} />
            <SummaryRow label="New WM AUM per rollover event" value={formatMoney(results.newAUMPerRollover)} />
            <SummaryRow label="New WM AUM per employee leaving" value={formatMoney(results.newAUMPerTermed)} />
          </div>

          {/* 5-year detail (kept as-is, but now clearly “projection”) */}
          <div className="summary-block">
            <div className="summary-row" style={{ alignItems: "flex-start" }}>
              <div>
                <div className="summary-label" style={{ fontSize: 14 }}>
                  5-year projection detail
                </div>
                <div className="summary-sub">
                  Uses 7% annual market return. WM adds the same annual new-AUM cohort each year and compounds.
                </div>
              </div>
            </div>

            <div
              style={{
                height: 2,
                background: "rgba(255,255,255,0.14)",
                margin: "10px 0 12px",
                borderRadius: 2,
              }}
            />

            <SummaryRow label="Year 5 — 401(k) revenue" value={formatMoney(year5K)} />
            <SummaryRow label="Year 5 — WM revenue (cumulative)" value={formatMoney(year5WM)} highlight />
            <SummaryRow label="Year 5 — total revenue (401(k) + WM)" value={formatMoney(year5Total)} highlight />
            <SummaryRow label="Year 5 — WM % of total revenue" value={formatPct0(year5WMPct)} highlight />
            <SummaryRow label="Year 5 — WM AUM (cumulative)" value={formatMoney(year5WMAUM)} />
          </div>

          {mode === "custom" && (
            <p className="summary-sub" style={{ fontSize: 11, marginTop: 8 }}>
              Custom / Detailed mode uses your exact inputs for turnover, rollover behavior,
              WM conversion, outside assets, and advice capture. Projections assume a 7% annual
              market return. 401(k) does not include explicit net-flow modeling in this version.
            </p>
          )}

          <p className="privacy-note">
            This page runs entirely in your browser. None of these numbers are stored, logged, or sent to a server.
          </p>
        </section>
      </main>
    </div>
  );
}

/* ---------- Reusable UI components ---------- */

function SliderField({ label, min, max, step, value, onChange, display, hint }) {
  return (
    <div className="field">
      <div className="field-label-row">
        <label className="field-label">{label}</label>
        <span className="field-value">{display}</span>
      </div>
      <input
        type="range"
        className="slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
      />
      {hint && <div className="field-hint">{hint}</div>}
    </div>
  );
}

function SummaryRow({ label, value, sub, highlight }) {
  return (
    <div className="summary-row">
      <div>
        <div className="summary-label">{label}</div>
        {sub && <div className="summary-sub">{sub}</div>}
      </div>
      <div className={highlight ? "summary-value highlight" : "summary-value"}>
        {value}
      </div>
    </div>
  );
}

function CompactSliderField({ label, valueLabel, min, max, step, value, onChange }) {
  return (
    <div className="mini-field">
      <div className="mini-label">{label}</div>
      <div className="mini-value">{valueLabel}</div>
      <input
        type="range"
        className="slider mini-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}
