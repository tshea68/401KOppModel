import React, { useState, useMemo } from "react";
import "./styles.css";

/* ------------ Helpers ------------ */

const formatMoney = (n) =>
  n?.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }) ?? "$0";

// Hard-coded market return assumption (applies to both 401(k) and WM assets)
const MARKET_RETURN = 0.07;

/* ------------ Main App ------------ */

export default function App() {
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
    currentKFeeBps: 30, // current all-in 401(k) fee in bps on assets (e.g., 30 bps = 0.30%)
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
      // When switching back to simple, snap to the currently selected scenario
      applySimpleCase(simpleCase);
    }
  };

  const simpleCaseLabel =
    {
      conservative: "Conservative",
      base: "Base case",
      aggressive: "Aggressive",
    }[simpleCase] || "Base case";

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
    const upliftPct =
      currentKRevenue > 0
        ? (estAnnualFeeRevenue / currentKRevenue) * 100
        : null;

    const newAUMPerRollover =
      rolloverEvents > 0 ? totalNewAUM / rolloverEvents : 0;
    const newAUMPerTermed =
      termedPerYear > 0 ? totalNewAUM / termedPerYear : 0;

    // -------- 5-year projection with 7% market return --------
    // 401(k): plan assets compound at 7%, fees in bps on those assets
    // WM: cumulative AUM = prior AUM * 1.07 + new annual cohort; fees on that AUM

    const projectionYears = [1, 2, 3, 4, 5];

    let planAUM = tpa;
    let wmAUM = 0;

    const kRevenueSeries = [];
    const wmRevenueSeries = [];

    projectionYears.forEach(() => {
      // Apply 7% market return to existing assets
      planAUM = planAUM * (1 + MARKET_RETURN);
      wmAUM = wmAUM * (1 + MARKET_RETURN);

      // Add new WM AUM flow each year (same annual opportunity estimate)
      wmAUM += totalNewAUM;

      // Revenue each year
      const kYearRev = planAUM * feeRateK;
      const wmYearRev = wmAUM * feeRateWM;

      kRevenueSeries.push(kYearRev);
      wmRevenueSeries.push(wmYearRev);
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
      upliftPct,
      projectionYears,
      kRevenueSeries,
      wmRevenueSeries,
    };
  }, [inputs]);

  return (
    <div className="page">
      <header className="header">
        <h1>401(k) Wealth Management Opportunity Model</h1>
        <p>
          Estimate the annual wealth management opportunity from a single
          retirement plan. Use the Simple model with typical assumptions, or
          switch to a Custom / Detailed view to plug in your own turnover,
          rollover, and conversion rates. Both 401(k) and WM projections assume
          a 7% annual market return on invested assets.
        </p>
      </header>

      <main className="content-grid">
        {/* LEFT: Inputs */}
        <section className="panel">
          <div className="field-label-row" style={{ marginBottom: 12 }}>
            <span className="field-label">Mode</span>
            <div style={{ display: "flex", gap: 8 }}>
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
                onClick={() => setMode("custom")}
              >
                Custom / Detailed
              </button>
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
            display={`${inputs.currentKFeeBps.toFixed(
              0
            )} bps (${(inputs.currentKFeeBps / 100).toFixed(2)}%)`}
            hint="All-in advisory / recordkeeping fee on plan assets (basis points)."
          />

          {mode === "simple" && (
            <>
              <h2 className="panel-title">3. Quick Opportunity Scenario</h2>
              <div className="field">
                <div className="field-label-row">
                  <label className="field-label">
                    WM capture scenario (Simple model)
                  </label>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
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
                <div className="field-hint">
                  Simple mode uses representative assumptions for turnover,
                  rollover activity, WM conversion, outside assets, and
                  active-participant advice capture. Those assumptions are listed
                  below. All projections assume a 7% annual market return.
                </div>
              </div>

              {/* Simple-mode assumptions now in LEFT column */}
              <div className="summary-block" style={{ marginTop: 8 }}>
                <div className="summary-row">
                  <div>
                    <div className="summary-label">
                      Simple model assumptions ({simpleCaseLabel})
                    </div>
                    <div className="summary-sub">
                      These drivers are set automatically in Simple mode.
                      Switch to Custom / Detailed to override them.
                    </div>
                  </div>
                </div>
                <SummaryRow
                  label="% of participants who are active employees"
                  value={`${inputs.activePct.toFixed(0)}%`}
                />
                <SummaryRow
                  label="Annual employee turnover (of active)"
                  value={`${inputs.turnoverRate.toFixed(1)}%`}
                />
                <SummaryRow
                  label="Rollover / distribution rate (of all participants)"
                  value={`${inputs.rolloverRate.toFixed(1)}%`}
                />
                <SummaryRow
                  label="Average rollover balance"
                  value={formatMoney(inputs.avgRolloverBalance)}
                />
                <SummaryRow
                  label="WM conversion rate on rollover events"
                  value={`${inputs.wmConversionRate.toFixed(1)}%`}
                />
                <SummaryRow
                  label="Outside asset multiplier"
                  value={`${inputs.outsideAssetMultiplier.toFixed(1)}×`}
                />
                <SummaryRow
                  label="Active-participant advice capture rate"
                  value={`${inputs.activeAdviceCaptureRate.toFixed(1)}%`}
                />
                <SummaryRow
                  label="Avg AUM per active advice client"
                  value={formatMoney(inputs.avgActiveAdviceAUM)}
                />
                <SummaryRow
                  label="Advisory fee on new WM AUM"
                  value={`${inputs.advisoryFeePct.toFixed(2)}%`}
                />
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
                hint="Blended advisory fee on the new WM assets from this plan. All WM AUM also compounds at 7% annually in projections."
              />
            </>
          )}
        </section>

        {/* MIDDLE: Numeric Summary */}
        <section className="panel panel-summary">
          <h2 className="panel-title">Plan-Level Opportunity Summary</h2>
          <p className="panel-sub">
            All figures below are annualized estimates based on the current
            assumptions. Year 1 values reflect today’s plan size and an annual
            WM opportunity; the 5-year chart assumes a 7% annual market return
            on both 401(k) and WM assets, with new WM flows added each year.
          </p>

          {/* Plan snapshot */}
          <div className="summary-block">
            <SummaryRow
              label="Total Plan Assets"
              value={formatMoney(inputs.planAssets)}
            />
            <SummaryRow
              label="Total Participants"
              value={inputs.participants.toLocaleString("en-US")}
            />
            <SummaryRow
              label="Implied Average Balance / Participant"
              value={formatMoney(results.impliedAvgBalance)}
            />
          </div>

          {/* Participant flow */}
          <div className="summary-block">
            <SummaryRow
              label="Active Participants"
              value={results.activeParticipants.toLocaleString("en-US")}
            />
            <SummaryRow
              label="Employees Leaving Company (per year)"
              value={results.termedPerYear.toLocaleString("en-US")}
            />
            <SummaryRow
              label="Rollover / Distribution Events (per year)"
              value={results.rolloverEvents.toLocaleString("en-US")}
            />
          </div>

          {/* WM AUM opportunity */}
          <div className="summary-block">
            <SummaryRow
              label="Rollover AUM Captured"
              value={formatMoney(results.rolloverAUMCaptured)}
            />
            <SummaryRow
              label="Outside AUM from Rollover Clients"
              value={formatMoney(results.outsideAUMFromRollovers)}
            />
            <SummaryRow
              label="Active-Participant WM AUM"
              value={formatMoney(results.activeAUM)}
            />
            <SummaryRow
              label="Total New WM AUM Opportunity (annual)"
              value={formatMoney(results.totalNewAUM)}
              highlight
            />
          </div>

          {/* Fee economics */}
          <div className="summary-block">
            <SummaryRow
              label="Advisory Fee on New WM AUM"
              value={`${inputs.advisoryFeePct.toFixed(2)}%`}
            />
            <SummaryRow
              label="Estimated WM Fee Revenue (annual, new AUM)"
              value={formatMoney(results.estAnnualFeeRevenue)}
              highlight
            />
            <SummaryRow
              label="New WM AUM per rollover event"
              value={formatMoney(results.newAUMPerRollover)}
            />
            <SummaryRow
              label="New WM AUM per employee leaving"
              value={formatMoney(results.newAUMPerTermed)}
            />
          </div>

          {/* Current 401(k) vs WM vs total */}
          <div className="summary-block">
            <SummaryRow
              label="Current 401(k) revenue (plan-level)"
              value={formatMoney(results.currentKRevenue)}
            />
            <SummaryRow
              label="Current 401(k) revenue per participant"
              value={formatMoney(results.perParticipantK)}
            />
            <SummaryRow
              label="WM revenue opportunity (plan-level)"
              value={formatMoney(results.estAnnualFeeRevenue)}
            />
            <SummaryRow
              label="Combined revenue: 401(k) + WM (annual)"
              value={formatMoney(results.totalRevenue)}
              highlight
            />
            {results.upliftPct != null && (
              <SummaryRow
                label="WM uplift vs current 401(k) revenue"
                value={`${results.upliftPct.toFixed(0)}%`}
              />
            )}
          </div>

          {mode === "custom" && (
            <p className="summary-sub" style={{ fontSize: 11, marginTop: 8 }}>
              Custom / Detailed mode uses your exact inputs for turnover,
              rollover behavior, WM conversion, outside assets, and advice
              capture. Projections still assume a 7% annual market return.
            </p>
          )}

          <p className="privacy-note">
            This page runs entirely in your browser. None of these numbers are
            stored, logged, or sent to a server.
          </p>
        </section>

        {/* RIGHT: 5-Year Chart */}
        <section className="panel panel-summary">
          <h2 className="panel-title">5-Year Revenue View</h2>
          <p className="panel-sub">
            Both 401(k) and WM assets are assumed to earn a 7% annual market
            return. The 401(k) revenue line rises with asset growth; WM revenue
            compounds faster because you add a similar level of new WM AUM each
            year and retain prior-year relationships.
          </p>

          <FiveYearRevenueChart
            years={results.projectionYears}
            kSeries={results.kRevenueSeries}
            wmSeries={results.wmRevenueSeries}
          />

          <div className="summary-block" style={{ marginTop: 16 }}>
            <SummaryRow
              label="Year 1 — 401(k) revenue"
              value={formatMoney(results.kRevenueSeries?.[0] || 0)}
            />
            <SummaryRow
              label="Year 1 — WM revenue"
              value={formatMoney(results.wmRevenueSeries?.[0] || 0)}
            />
            <SummaryRow
              label="Year 5 — 401(k) revenue (with 7% annual return)"
              value={formatMoney(
                results.kRevenueSeries?.[4] ?? results.currentKRevenue
              )}
            />
            <SummaryRow
              label="Year 5 — WM revenue (cumulative, 7% + new flows)"
              value={formatMoney(results.wmRevenueSeries?.[4] || 0)}
              highlight
            />
          </div>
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

function CompactSliderField({
  label,
  valueLabel,
  min,
  max,
  step,
  value,
  onChange,
}) {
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

/* ---------- Simple bar-chart component ---------- */

function FiveYearRevenueChart({ years = [], kSeries = [], wmSeries = [] }) {
  if (!years.length) return null;

  // Normalize data into a single array and compute max
  const data = years.map((year, idx) => ({
    year,
    k: Number(kSeries[idx] ?? 0),
    wm: Number(wmSeries[idx] ?? 0),
  }));

  const maxVal = Math.max(
    1,
    ...data.map((d) => d.k),
    ...data.map((d) => d.wm)
  );

  const MAX_BAR_HEIGHT = 180; // pixels

  return (
    <div
      style={{
        borderRadius: 8,
        border: "1px solid rgba(0,0,0,0.08)",
        padding: 12,
        marginTop: 4,
      }}
    >
      {/* Legend */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 12,
          fontSize: 11,
          marginBottom: 8,
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: 2,
              background: "#0b4f8a",
            }}
          />
          401(k) revenue
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: 2,
              background: "#e0a412",
            }}
          />
          WM revenue
        </span>
      </div>

      {/* Bars */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 16,
          height: MAX_BAR_HEIGHT + 30,
          paddingBottom: 4,
        }}
      >
        {data.map(({ year, k, wm }) => {
          const kHeight = (k / maxVal) * MAX_BAR_HEIGHT;
          const wmHeight = (wm / maxVal) * MAX_BAR_HEIGHT;

          return (
            <div
              key={year}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                fontSize: 11,
              }}
            >
              <div
                style={{
                  height: MAX_BAR_HEIGHT,
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 4,
                  width: "100%",
                  justifyContent: "center",
                }}
              >
                <div
                  title={`401(k) Year ${year}: ${formatMoney(k)}`}
                  style={{
                    width: 14,
                    height: `${kHeight}px`,
                    borderRadius: 4,
                    background: "#0b4f8a",
                    opacity: 0.9,
                  }}
                />
                <div
                  title={`WM Year ${year}: ${formatMoney(wm)}`}
                  style={{
                    width: 14,
                    height: `${wmHeight}px`,
                    borderRadius: 4,
                    background: "#e0a412",
                    opacity: 0.9,
                  }}
                />
              </div>
              <div style={{ marginTop: 4 }}>Year {year}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
