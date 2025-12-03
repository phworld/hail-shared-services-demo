// src/App.tsx
// HAIL – Human AI Insight Loop for Shared Services
// Workers' Compensation & Shared Services Performance Intelligence
// Full single-file app with 6 tabs.

import React, { useState, useEffect } from "react";
import { TenurePerformanceChart, CostTrendChart } from "./Charts";

type TabId =
  | "claimsDesktop"
  | "performance"
  | "analytics"
  | "roi"
  | "policyKB"
  | "technical";

interface ClaimAnalysisResponse {
  success: boolean;
  response: string;
  error?: string;
  fallback?: string;
}

type QuickScenarioKey = "baseline" | "complex" | "validation" | "contactCenter";

const QUICK_SCENARIO_PROMPTS: Record<QuickScenarioKey, string> = {
  baseline: `Quick Scenario: Baseline Performance

Analyze claims coordinator performance over 24 months for ALL claim types 
in a large academic medical center workers’ compensation program.

Show:
- Month-by-month appropriate decision rate from Month 3 to Month 24
- Classic learning curve (starting ~70–75%, plateau ~90–92%)
- Call out the plateau point clearly.

Return results in a simple table with:
Month, Appropriate Decision Rate, Comment (e.g., "learning", "plateau").`,

  complex: `Quick Scenario: Complex Claims Only

Analyze claims coordinator performance on COMPLEX DISPUTED employee injury claims ONLY:
- Attorney or union involved
- High-cost, politically sensitive cases
- Conflicting medical opinions
- Extended duration (6+ months)

Show appropriate decision rate by month of tenure (Month 3 to Month 24), 
for complex claims specifically.

Reveal the anomaly:
- Performance peaks around Month 9 (~87%)
- Then DECLINES to Month 24 (~68%), worse than Month 9.

Highlight Month 9 vs Month 24 clearly.`,

  validation: `Quick Scenario: Validate Behaviors

For COMPLEX DISPUTED claims, compare Month 9 vs Month 24 coordinators on:

1) IME referral rate (%)
2) Settlement rate (%)
3) Escalation-to-manager rate (%)
4) Claim duration (days)
5) Cost per claim ($)

Expected pattern to surface:
- IME rate: 7% (Month 9) → 34% (Month 24)
- Settlement rate: 9% → 38%
- Escalation rate: 6% → 28%
- Duration: 41 days → 127 days
- Cost: $18,200 → $31,400 (+72%)

Present as a comparison table and clearly label this as behavioral evidence of 
conflict avoidance and “soft avoidance” patterns in senior coordinators.`,

  contactCenter: `Quick Scenario: Catastrophic Claims Analysis

Analyze catastrophic workers’ compensation injury claims:
- Amputations
- Severe burns
- Permanent disability
- Fatalities

Compare catastrophic claim performance by coordinator tenure:

- Month 9 coordinators: 82% appropriate decisions
- Month 24 coordinators: 64% appropriate decisions (18-point decline)

Highlight:
- Same skill-decay / conflict-avoidance pattern appears when personal accountability
  risk is highest, regardless of claim type.

Return:
- A small table showing Month 9 vs Month 24 catastrophic claim metrics
- A short narrative explaining that this pattern is driven by accountability risk,
  not just claim complexity, and outline recommended interventions.`
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>("claimsDesktop");

  // Cmd+1..Cmd+6 keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Ignore if typing in an input/textarea/select
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        return;
      }

      if (!e.metaKey && !e.ctrlKey) return;

      switch (e.key) {
        case "1":
          setActiveTab("claimsDesktop");
          break;
        case "2":
          setActiveTab("performance");
          break;
        case "3":
          setActiveTab("analytics");
          break;
        case "4":
          setActiveTab("roi");
          break;
        case "5":
          setActiveTab("policyKB");
          break;
        case "6":
          setActiveTab("technical");
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const tabs: { id: TabId; label: string; shortcut: string }[] = [
    { id: "claimsDesktop", label: "HAIL Desktop", shortcut: "Cmd+1" },
    { id: "performance", label: "Performance", shortcut: "Cmd+2" },
    { id: "analytics", label: "Analytics", shortcut: "Cmd+3" },
    { id: "roi", label: "ROI", shortcut: "Cmd+4" },
    { id: "policyKB", label: "Policy KB", shortcut: "Cmd+5" },
    { id: "technical", label: "Technical", shortcut: "Cmd+6" },
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-['Inter',system-ui,sans-serif]">
      {/* Top Header – HAIL Branding */}
      <header className="border-b border-slate-800 bg-black/70 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto flex items-center justify-between py-4 px-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-fuchsia-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-indigo-500/50">
              <span className="text-xs font-bold text-white tracking-wide">
                HAIL
              </span>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-indigo-300 uppercase tracking-[0.18em]">
                Human AI Insight Loop
              </div>
              <div className="text-lg font-semibold text-white">
                Shared Services Performance Command Deck
              </div>
              <p className="text-xs text-slate-400">
                Workers&apos; compensation & enterprise shared services • Human
                + AI loop for coaching, analytics, and ROI.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-300">
            <div className="hidden sm:flex flex-col items-end text-[11px] text-slate-400">
              <span>Cmd+1–6: Switch HAIL views</span>
              <span>Loop: Observe → Analyze → Intervene → Learn</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 to-fuchsia-500 text-white flex items-center justify-center text-xs font-semibold shadow-md shadow-indigo-500/40">
                PL
              </div>
              <div className="leading-tight">
                <div className="font-semibold text-sm text-white">
                  Performance Lead
                </div>
                <div className="text-[11px] text-slate-400">
                  HAIL Shared Services Pilot
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Nav */}
        <nav className="border-t border-slate-900 bg-black/60">
          <div className="max-w-6xl mx-auto flex overflow-x-auto px-2">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-xs sm:text-sm whitespace-nowrap border-b-2 transition flex items-center gap-1
                    ${
                      isActive
                        ? "border-indigo-400 text-indigo-200 font-semibold bg-white/5"
                        : "border-transparent text-slate-400 hover:text-indigo-200 hover:bg-white/5"
                    }`}
                >
                  {tab.label}
                  <span className="hidden sm:inline text-[10px] text-slate-500">
                    ({tab.shortcut})
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Page Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {activeTab === "claimsDesktop" && <ClaimsDesktopTab />}
        {activeTab === "performance" && <PerformanceTab />}
        {activeTab === "analytics" && <AnalyticsTab />}
        {activeTab === "roi" && <RoiTab />}
        {activeTab === "policyKB" && <PolicyKbTab />}
        {activeTab === "technical" && <TechnicalTab />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-black/80 mt-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between px-4 py-3 text-[11px] text-slate-500">
          <span>
            © 2024 HAIL • Human AI Insight Loop for Shared Services &amp; Sigma
            Health Workers&apos; Compensation
          </span>
          <div className="flex gap-3 mt-1 sm:mt-0">
            <button className="hover:underline">
              Safety, C-I-CARE &amp; Governance
            </button>
            <button className="hover:underline">Technical Specs</button>
            <button className="hover:underline">Privacy</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* TAB 1: HAIL SHARED SERVICES DESKTOP                                        */
/* -------------------------------------------------------------------------- */

const NURSE_BACK_INJURY = `Nurse Sarah (8 years tenure) reports back strain after lifting a patient.
Initial claim approved: PT and light duty for 4 weeks.

Now 6 months later:
- Requesting 12 more weeks of light duty (no patient lifting)
- Orthopedic surgeon supports continued restrictions
- Department manager: "We can't accommodate this long-term. We need her full duty or she needs to go out on leave."
- Employee is threatening to involve an attorney
- Manager suspects exaggeration after seeing her lifting groceries at the store

What is the appropriate workers' compensation decision?`;

const LAB_NEEDLE_STICK = `Lab technician Daniel reports a needle stick during a blood draw.
Patient blood: documented HIV positive.

Initial claim approved: testing and prophylaxis treatment.

Now 3 months later:
- Employee is developing significant anxiety and is requesting mental health treatment
- Psychiatrist diagnoses PTSD and recommends 6 months of therapy
- Infectious Disease notes actual medical risk is <0.3%
- Union is involved, claiming inadequate sharps containers on the unit

Is the requested mental health treatment work-related under workers' compensation?`;

const EVS_SLIP_FALL = `Environmental Services staff member Maria slips on a wet floor in a patient room.
ER visit shows knee sprain; crutches and PT approved.

Now 4 months later:
- Outside orthopedist recommends ACL surgery (estimated cost $45,000)
- Sigma Health Sports Medicine review: "Conservative treatment first, surgery appears premature"
- Employee insists on surgery and has retained an attorney
- PT notes show poor compliance (8 of 12 sessions missed)

Should the ACL surgery be approved under workers' compensation, and what steps should be taken?`;

const ClaimsDesktopTab: React.FC = () => {
  const [claimInput, setClaimInput] = useState("");
  const [shortQuestion, setShortQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Track which quick scenario ran last so we can show the curve
  const [lastScenario, setLastScenario] = useState<QuickScenarioKey | null>(
    null
  );

  const setScenario = (scenario: string) => {
    setClaimInput(scenario);
    setResponse(null);
    setError(null);
    setLastScenario(null); // clear chart when switching to manual scenarios
  };

  const analyzeText = async (text: string) => {
    if (text.trim().length < 20) {
      setError("Please provide a bit more detail about the claim or scenario.");
      return;
    }

    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const result = await fetch("/api/claims/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          claimDescription: text,
          systemPrompt: `You are an expert workers' compensation and shared services operations advisor
for a large academic medical center. You power HAIL – the Human AI Insight Loop for Shared Services.
Provide clear, actionable guidance on employee injury claims, contact center / shared services interactions,
and related performance analytics based on regulations, best practices, and internal policy frameworks. 

When the input describes a specific claim, focus on CLAIMS / CASE DECISION ANALYSIS.
When the input describes an aggregate performance scenario (e.g. "baseline performance" or "complex claims only"),
focus on clear tables, anomalies, and decision insights for leaders.

Always make it easy for a human coordinator or performance improvement leader to "teach back" what HAIL found.

Use the following structure where appropriate:

"📋 HAIL DECISION ANALYSIS

FIRST QUESTION TO ASK:
...

WHY THIS MATTERS (HUMAN INSIGHT):
...

HAIL DECISION FRAMEWORK (AI-AUGMENTED):
...

WHEN TO ESCALATE TO LEADERSHIP OR SPECIALTY:
...

AVOID THESE COMMON MISTAKES:
...

IMPACT ON EXPERIENCE, QUALITY & COST:
...

CONFIDENCE: <level> (<percent>%)"

Keep it concise, concrete, and suitable for a coordinator, supervisor, or PI leader to 
copy into their notes or slides.`,
          maxTokens: 2000,
        }),
      });

      // HTTP error handling
      if (!result.ok) {
        console.error(
          "Claims AI HTTP error:",
          result.status,
          result.statusText
        );
        setError(
          `Server error (HTTP ${result.status}). Please confirm the HAIL backend is running.`
        );
        return;
      }

      let data: ClaimAnalysisResponse;
      try {
        data = (await result.json()) as ClaimAnalysisResponse;
      } catch (parseErr) {
        console.error("Claims AI JSON parse error:", parseErr);
        setError(
          "Server response was not valid JSON. Check the server logs for details."
        );
        return;
      }

      if (data.success && data.response) {
        setResponse(data.response);
      } else if (data.fallback) {
        setResponse(data.fallback);
        setError("Using cached response – live HAIL AI temporarily unavailable.");
      } else if (data.error) {
        setError(data.error);
      } else {
        setError("Analysis unavailable. Please try again.");
      }
    } catch (err) {
      console.error("Claims AI error:", err);
      setError("Connection error. Please check your network or server.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = () => {
    setLastScenario(null); // normal/manual analysis: no tenure curve overlay
    void analyzeText(claimInput);
  };

  // Track which quick scenario is active so we can show the curve
  const handleQuickScenario = (key: QuickScenarioKey) => {
    const prompt = QUICK_SCENARIO_PROMPTS[key];
    setClaimInput(prompt);
    setLastScenario(key);
    void analyzeText(prompt);
  };

  const handleShortQuestionSubmit = () => {
    if (!shortQuestion.trim()) return;
    const wrapped = `Short follow-up question for HAIL (Human AI Insight Loop)
about the observed performance pattern in claims coordinator or shared services operations: ${shortQuestion.trim()}

Focus on behavioral drivers (e.g., conflict avoidance, soft avoidance, cognitive load),
not just restating the numbers. Tie it back to what a human leader could coach.`;
    setShortQuestion("");
    setLastScenario(null); // meta-analysis, no specific curve
    void analyzeText(wrapped);
  };

  const handleCopy = () => {
    if (!response) return;
    navigator.clipboard.writeText(response).catch(() => {});
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">
          HAIL Shared Services Desktop
        </h1>
        <p className="text-sm text-slate-300">
          Human + AI Insight Loop for workers&apos; compensation claims and
          enterprise shared services interactions. Use this as your live
          teach-back canvas in the interview.
        </p>
      </div>

      {/* Layout: Input left, Response right (stack on mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* LEFT: Input + Scenarios */}
        <section className="bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-700 shadow-[0_18px_60px_rgba(0,0,0,0.7)] p-4 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-white mb-1">
              1️⃣ Human Signal – Describe the claim or shared services scenario
            </h2>
            <p className="text-xs text-slate-400">
              Example: Nurse back strain, needle stick exposure, EVS slip &amp;
              fall, or a frustrated employee contacting Shared Services with a
              complex request.
            </p>
          </div>
          <textarea
            className="w-full min-h-[180px] text-xs rounded-xl border border-slate-700 bg-black/50 text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400/50 focus:border-indigo-400/70 resize-vertical placeholder:text-slate-500"
            placeholder="Example: Nurse reports back strain after lifting a patient, requesting modified duty..."
            value={claimInput}
            onChange={(e) => setClaimInput(e.target.value)}
            disabled={loading}
          />
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>{claimInput.length} / 2000 characters</span>
            <span>Insight Loop works best with a bit of context (~20+ chars)</span>
          </div>

          {/* Claim scenario chips */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setScenario(NURSE_BACK_INJURY)}
              className="px-3 py-1 rounded-full border border-slate-600 bg-slate-900 text-[11px] text-slate-100 hover:border-indigo-400 hover:text-indigo-200 hover:bg-slate-800"
            >
              🏥 Nurse Back Injury
            </button>
            <button
              onClick={() => setScenario(LAB_NEEDLE_STICK)}
              className="px-3 py-1 rounded-full border border-slate-600 bg-slate-900 text-[11px] text-slate-100 hover:border-indigo-400 hover:text-indigo-200 hover:bg-slate-800"
            >
              💉 Lab Tech Needle Stick
            </button>
            <button
              onClick={() => setScenario(EVS_SLIP_FALL)}
              className="px-3 py-1 rounded-full border border-slate-600 bg-slate-900 text-[11px] text-slate-100 hover:border-indigo-400 hover:text-indigo-200 hover:bg-slate-800"
            >
              🧹 EVS Slip &amp; Fall
            </button>
          </div>

          {/* Quick Scenario buttons (HAIL teach-back) */}
          <div className="mt-3 border border-indigo-400/30 rounded-2xl p-3 bg-indigo-950/40 space-y-2">
            <div className="text-xs font-semibold text-indigo-200">
              HAIL Quick Scenarios – 1-Click Teach-Back for Panel Members
            </div>
            <p className="text-[11px] text-slate-300">
              Any panel member can click one of these to trigger the full HAIL
              loop: human scenario → AI analysis → behavioral pattern →
              coaching / ROI story. The short &quot;Ask HAIL Why&quot; box below
              handles live follow-ups.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {/* 1 – Baseline Performance Analysis */}
              <button
                onClick={() => handleQuickScenario("baseline")}
                disabled={loading}
                className="flex items-start gap-2 rounded-xl border border-slate-700 bg-black/50 px-3 py-2 text-left text-[11px] hover:border-indigo-300 hover:shadow-[0_10px_30px_rgba(79,70,229,0.45)] disabled:opacity-60"
              >
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500 text-[10px] font-semibold text-white shadow-lg shadow-indigo-500/50">
                  1
                </span>
                <span>
                  <span className="block font-semibold text-slate-50">
                    Baseline Performance (HAIL anchor)
                  </span>
                  <span className="block text-slate-400">
                    All claim types • 24-month learning curve (71% → 92%) to
                    anchor the &quot;healthy&quot; pattern before anomalies.
                  </span>
                </span>
              </button>

              {/* 2 – Complex Claims Performance */}
              <button
                onClick={() => handleQuickScenario("complex")}
                disabled={loading}
                className="flex items-start gap-2 rounded-xl border border-slate-700 bg-black/50 px-3 py-2 text-left text-[11px] hover:border-amber-300 hover:shadow-[0_10px_30px_rgba(245,158,11,0.45)] disabled:opacity-60"
              >
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] font-semibold text-white shadow-lg shadow-amber-500/50">
                  2
                </span>
                <span>
                  <span className="block font-semibold text-slate-50">
                    Complex Claims (HAIL anomaly)
                  </span>
                  <span className="block text-slate-400">
                    Complex disputed claims only • reveals Month 9 → Month 24
                    decline on high-stakes cases.
                  </span>
                </span>
              </button>

              {/* 3 – Behavioral Validation */}
              <button
                onClick={() => handleQuickScenario("validation")}
                disabled={loading}
                className="flex items-start gap-2 rounded-xl border border-slate-700 bg-black/50 px-3 py-2 text-left text-[11px] hover:border-emerald-300 hover:shadow-[0_10px_30px_rgba(16,185,129,0.45)] disabled:opacity-60"
              >
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-semibold text-white shadow-lg shadow-emerald-500/50">
                  3
                </span>
                <span>
                  <span className="block font-semibold text-slate-50">
                    Behavioral Validation (HAIL insight)
                  </span>
                  <span className="block text-slate-400">
                    IME, settlement, escalation, duration, and cost patterns
                    that validate the behavioral hypothesis.
                  </span>
                </span>
              </button>

              {/* 4 – Catastrophic Claims Analysis */}
              <button
                onClick={() => handleQuickScenario("contactCenter")}
                disabled={loading}
                className="flex items-start gap-2 rounded-xl border border-slate-700 bg-black/50 px-3 py-2 text-left text-[11px] hover:border-fuchsia-300 hover:shadow-[0_10px_30px_rgba(232,121,249,0.45)] disabled:opacity-60"
              >
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-fuchsia-500 text-[10px] font-semibold text-white shadow-lg shadow-fuchsia-500/50">
                  4
                </span>
                <span>
                  <span className="block font-semibold text-slate-50">
                    Catastrophic Claims (HAIL stress test)
                  </span>
                  <span className="block text-slate-400">
                    Confirms the same pattern on catastrophic injuries (82% →
                    64% appropriate decisions).
                  </span>
                </span>
              </button>
            </div>
          </div>

          {/* Short question box – header only */}
          <div className="mt-3 border border-emerald-400/30 rounded-2xl p-3 bg-emerald-950/40 space-y-2">
            <div className="text-xs font-semibold text-emerald-200">
              Ask HAIL Why – Human follow-up into the loop
            </div>
            <p className="text-[11px] text-slate-300">
              Use this when the panel asks &quot;why is this happening?&quot; or
              &quot;what should we actually do differently?&quot; – it converts
              the pattern into a human coaching story.
            </p>
          </div>

          {/* Short question input + button + counter */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              maxLength={100}
              disabled={loading}
              value={shortQuestion}
              onChange={(e) => setShortQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleShortQuestionSubmit();
                }
              }}
              className="flex-1 rounded-xl border border-slate-700 bg-black/50 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400 placeholder:text-slate-500"
              placeholder={`Example: "What would you coach the senior staff to do differently?"`}
            />
            <button
              onClick={handleShortQuestionSubmit}
              disabled={loading || !shortQuestion.trim()}
              className={`px-3 py-2 rounded-xl text-xs font-semibold text-white
                ${
                  loading || !shortQuestion.trim()
                    ? "bg-slate-700 cursor-not-allowed"
                    : "bg-emerald-500 hover:bg-emerald-400 shadow-lg shadow-emerald-500/40"
                }`}
            >
              Ask HAIL Why
            </button>
          </div>
          <div className="text-[10px] text-slate-500 text-right">
            {shortQuestion.length} / 100 characters
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleAnalyze}
              disabled={loading || claimInput.trim().length < 20}
              className={`inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-semibold text-white
                ${
                  loading || claimInput.trim().length < 20
                    ? "bg-slate-700 cursor-not-allowed"
                    : "bg-indigo-500 hover:bg-indigo-400 shadow-lg shadow-indigo-500/50"
                }`}
            >
              {loading ? "Running HAIL Insight Loop…" : "Run HAIL Insight Loop"}
            </button>
            <span className="text-[11px] text-slate-400">
              HAIL is advisory only • Human coordinators retain final decision
              authority.
            </span>
          </div>

          {error && (
            <div className="mt-2 text-[11px] px-3 py-2 rounded-xl bg-rose-500/10 text-rose-200 border border-rose-500/40">
              ⚠️ {error}
            </div>
          )}

          {loading && (
            <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-300">
              <div className="relative h-5 w-5">
                <div className="absolute inset-0 rounded-full border-2 border-slate-700" />
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-indigo-400 animate-spin" />
              </div>
              <div>
                HAIL is analyzing the scenario…{" "}
                <span className="hidden sm:inline">
                  blending policy, behavior patterns, and cost/experience
                  impact.
                </span>
              </div>
            </div>
          )}
        </section>

        {/* RIGHT: Response */}
        <section className="bg-slate-900/70 backdrop-blur-xl rounded-2xl border border-slate-700 shadow-[0_18px_60px_rgba(0,0,0,0.7)] p-4 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-white">
              📋 HAIL Decision / Scenario Analysis
            </h2>
            {response && (
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="px-3 py-1 rounded-full border border-slate-600 bg-slate-900 text-[11px] text-slate-100 hover:border-indigo-300 hover:text-indigo-200"
                >
                  📋 Copy to Notes
                </button>
              </div>
            )}
          </div>
          <div className="text-[11px] text-slate-300 mb-2">
            For individual claims: HAIL gives you a decision framework,
            human-first questions, escalation criteria, pitfalls, and sources.
            For Quick Scenarios: it narrates the learning curve, anomalies, and
            behavior patterns you can &quot;teach back&quot; to the panel.
          </div>

          <div className="flex-1 rounded-xl bg-black/60 border border-dashed border-slate-700 p-3 text-xs text-slate-100 overflow-auto whitespace-pre-wrap">
            {response ? (
              response
            ) : (
              <span className="text-slate-500">
                Run one of the claim or Shared Services scenarios on the left to
                see the full HAIL loop, including:
                {"\n\n"}• FIRST QUESTION TO ASK (human insight)
                {"\n"}• WHY THIS MATTERS (what&apos;s at risk for people)
                {"\n"}• HAIL DECISION FRAMEWORK (AI-augmented structure)
                {"\n"}• WHEN TO ESCALATE (claims, PI, legal, leadership)
                {"\n"}• BEHAVIORAL PATTERN (what this reveals about our system)
                {"\n"}• IMPACT ON EXPERIENCE, QUALITY & COST
                {"\n"}• CONFIDENCE LEVEL (how strongly HAIL sees this pattern)
              </span>
            )}
          </div>

          {response && (
            <>
              <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                <button className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-200 border border-emerald-500/40">
                  ✓ This HAIL Insight Helped
                </button>
                <button className="px-3 py-1 rounded-full bg-rose-500/10 text-rose-200 border border-rose-500/40">
                  ✗ Needs Refinement
                </button>
              </div>

              {/* Visual curves under Quick Scenario analyses */}
              {lastScenario && (
                <div className="mt-4">
                  <p className="text-[11px] text-slate-300 mb-1">
                    Visual Insight Loop: tenure vs decision quality or behavior
                    pattern – use this as your whiteboard moment for learning vs
                    plateau vs decay.
                  </p>

                  {lastScenario === "baseline" && (
                    <TenurePerformanceChart variant="baseline" />
                  )}

                  {lastScenario === "complex" && (
                    <TenurePerformanceChart variant="complex" />
                  )}

                  {lastScenario === "validation" && (
                    <BehaviorValidationChart />
                  )}

                  {lastScenario === "contactCenter" && (
                    <TenurePerformanceChart variant="complex" />
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* TAB 2: HAIL PERFORMANCE DASHBOARD                                          */
/* -------------------------------------------------------------------------- */

const PerformanceTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">
          HAIL Performance Dashboard – Complex Work
        </h1>
        <p className="text-sm text-slate-300">
          Monitor decision quality, IME behavior, claim duration and identify
          skill decay patterns over time across workers&apos; compensation and
          shared services workload.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SimpleMetricCard
          title="Overall Decision Quality"
          primary="89%"
          trend="▼ 2 points vs 91% target"
          detail="Simple: 94% • Moderate: 88% • Complex: 71% (Target: 85%)"
        />
        <SimpleMetricCard
          title="IME Referral Rate"
          primary="28%"
          trend="▲ 18 points above optimal (8–10%)"
          detail="Senior coordinators driving majority of IME referrals."
          tone="warning"
        />
        <SimpleMetricCard
          title="Average Claim Duration (Complex)"
          primary="112 days"
          trend="▲ 67 days over 45-day target"
          detail="Delays mainly from IME scheduling, escalations and negotiations."
          tone="warning"
        />
      </div>

      {/* Skill Decay / Tenure analysis & Coaching plan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Performance by Tenure – Complex Claims">
          <p className="text-xs text-slate-300 mb-2">
            Appropriate Decision Rate by Coordinator Tenure:
          </p>
          <div className="space-y-1 text-xs text-slate-100">
            <div>0–6 months: 72% (learning phase)</div>
            <div>6–12 months: 85% (competency building)</div>
            <div>12–18 months: 87% ← peak performance</div>
            <div>18–24 months: 81% (declining)</div>
            <div>24–36 months: 74% (significant decline)</div>
            <div>36+ months: 69% (worse than 6-month coordinators)</div>
          </div>

          {/* Visual bar chart for teach-back */}
          <div className="mt-3">
            <TenurePerformanceChart variant="complex" />
          </div>

          <div className="mt-3 p-3 rounded-md bg-amber-500/10 border border-dashed border-amber-400/70 text-xs text-amber-100">
            ⚠️ HAIL SKILL DECAY PATTERN: Coordinators peak at 12–18 months on
            complex claims, then steadily decline while maintaining performance
            on routine claims.
          </div>
          <p className="mt-3 text-xs text-slate-100">
            Recommendation: Implement targeted refresher training and
            just-in-time micro-learning for coordinators with 24+ months tenure
            on complex decision frameworks, triggered directly by HAIL metrics.
          </p>
        </SectionCard>

        <SectionCard title="Targeted Coaching Plan – Example: Sarah M. (5 years)">
          <p className="text-xs text-slate-100 mb-2">
            <span className="font-semibold">Performance concerns:</span>
          </p>
          <ul className="text-xs text-slate-100 space-y-1 mb-2 list-disc pl-4">
            <li>IME referral rate: 34% (optimal 8%).</li>
            <li>Complex claim decisions: 67% appropriate.</li>
            <li>Escalation rate: 29% (optimal 6%).</li>
          </ul>
          <p className="text-xs text-slate-100 mb-2">
            Pattern suggests{" "}
            <span className="font-semibold">conflict avoidance</span>: over-
            relying on IMEs and escalations to defer difficult decisions.
          </p>
          <div className="text-xs text-slate-100 space-y-2">
            <div>
              <span className="font-semibold">
                1. Decision Confidence Building (High)
              </span>
              <ul className="list-disc pl-4">
                <li>Review 5 recent complex claims she handled.</li>
                <li>Identify cases where decision was clear without IME.</li>
                <li>Practice nurse back injury dispute scenario.</li>
              </ul>
            </div>
            <div>
              <span className="font-semibold">
                2. IME Appropriateness Criteria (High)
              </span>
              <ul className="list-disc pl-4">
                <li>Clarify when IME is necessary vs nice-to-have.</li>
                <li>Quantify IME cost (~$2,800 each) and delay impact.</li>
                <li>
                  Exercise: 10 claims – IME needed or not? Discuss rationale.
                </li>
              </ul>
            </div>
            <div>
              <span className="font-semibold">
                3. Conflict Management Skills (Medium)
              </span>
              <ul className="list-disc pl-4">
                <li>Role-play delivering difficult decisions professionally.</li>
                <li>Union and attorney interaction best practices.</li>
                <li>Clarify supervisor support and escalation paths.</li>
              </ul>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-100">
            <span className="font-semibold">Success metric:</span> Appropriate
            decisions on complex claims increase from 67% to 80%+ in 90 days;
            IME rate moves toward 12–15%. HAIL continuously monitors and
            surfaces coaching moments.
          </p>
        </SectionCard>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* TAB 3: HAIL ANALYTICS DASHBOARD                                            */
/* -------------------------------------------------------------------------- */

const AnalyticsTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">
          HAIL Analytics – Cost &amp; Performance
        </h1>
        <p className="text-sm text-slate-300">
          Understand why complex claim costs are rising and how IMEs,
          settlements and tenure-driven behavior affect spend – and how HAIL can
          bend the curve.
        </p>
      </div>

      {/* Trend card */}
      <SectionCard title="Average Cost per Complex Claim – 24-Month Trend">
        {/* Visual cost trend chart */}
        <div className="mb-3">
          <CostTrendChart />
        </div>

        <p className="text-xs text-rose-300 mb-1">
          ⚠️ ALERT: 147% increase in average cost per complex claim.
        </p>
        <p className="text-xs text-slate-100">
          From <span className="font-semibold">$14,200</span> to{" "}
          <span className="font-semibold">$35,100</span> per complex claim,
          driven primarily by IME over-use, premature settlements and extended
          claim duration.
        </p>
      </SectionCard>

      {/* Root cause analysis */}
      <SectionCard title='Root Cause Analysis: "Why has average cost per complex claim increased 147%?"'>
        <div className="space-y-2 text-xs text-slate-100">
          <p className="font-semibold">Cost increase breakdown:</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>
              <span className="font-semibold">IME costs: +$8,200 (39%)</span> —
              IME referral rate rose from 8% to 31% (18 → 68 IMEs annually at
              ~$2,800 each).
            </li>
            <li>
              <span className="font-semibold">
                Settlement amounts: +$7,400 (35%)
              </span>{" "}
              — higher settlement rate (11% → 39%) and bigger settlements
              ($18.2K → $24.6K).
            </li>
            <li>
              <span className="font-semibold">
                Extended medical & wage costs: +$4,100 (20%)
              </span>{" "}
              — claim duration increased from 43 to 118 days.
            </li>
            <li>
              <span className="font-semibold">
                Multiple escalations: +$1,200 (6%)
              </span>{" "}
              — duplicate work and manager review time.
            </li>
          </ul>
          <div className="border-t border-slate-700 pt-2 mt-2" />
          <p className="font-semibold text-xs text-rose-300">
            Primary pattern: conflict avoidance in senior coordinators
          </p>
          <p className="text-xs">
            Senior coordinators increasingly use IMEs and settlements to avoid
            making difficult decisions, driving up both cost and duration.
          </p>
          <ul className="list-disc pl-4 text-xs space-y-1">
            <li>0–18 months: $16.8K per complex claim.</li>
            <li>18–36 months: $28.4K.</li>
            <li>36+ months: $38.2K (127% higher than juniors).</li>
          </ul>
          <p className="text-xs mt-2">
            Correlations: IME rate vs cost (r = 0.89), settlement rate vs cost
            (r = 0.84), tenure vs cost (r = 0.76).
          </p>
          <div className="mt-3 p-3 rounded-md bg-black/40 border border-dashed border-slate-600">
            <p className="text-xs font-semibold mb-1">
              Recommendation: behavioral interventions for senior coordinators,
              orchestrated by HAIL
            </p>
            <p className="text-xs">
              Focus on IME appropriateness training, decision-making confidence
              coaching, and just-in-time micro-learning before rare complex
              scenarios. Projected savings by aligning senior costs to 18-month
              performance:{" "}
              <span className="font-semibold">$847,000</span> annually.
            </p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* TAB 4: HAIL EXECUTIVE ROI DASHBOARD                                        */
/* -------------------------------------------------------------------------- */

const RoiTab: React.FC = () => {
  const [totalClaims, setTotalClaims] = useState<string>("");
  const [complexPercent, setComplexPercent] = useState<string>("");
  const [seniorPercent, setSeniorPercent] = useState<string>("");
  const [roiResult, setRoiResult] = useState<{
    complexClaims: number;
    seniorHandled: number;
    annualWaste: number;
  } | null>(null);

  const EXCESS_COST_PER_CLAIM = 13200; // from your spec

  const calculateRoi = () => {
    const total = parseFloat(totalClaims);
    const complex = parseFloat(complexPercent);
    const senior = parseFloat(seniorPercent);

    if (
      !Number.isFinite(total) ||
      !Number.isFinite(complex) ||
      !Number.isFinite(senior) ||
      total <= 0 ||
      complex < 0 ||
      complex > 100 ||
      senior < 0 ||
      senior > 100
    ) {
      return;
    }

    const complexClaims = Math.round(total * (complex / 100));
    const seniorHandled = Math.round(complexClaims * (senior / 100));
    const annualWaste = seniorHandled * EXCESS_COST_PER_CLAIM;

    setRoiResult({ complexClaims, seniorHandled, annualWaste });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">
          HAIL ROI – Executive Storyboard
        </h1>
        <p className="text-sm text-slate-300">
          Business case generator and 90-day pilot blueprint for HAIL-powered
          just-in-time micro-learning and performance-triggered coaching.
        </p>
      </div>

      {/* ROI calculator summary (static story) */}
      <SectionCard title="Intervention ROI Calculator – Summary">
        <p className="text-xs text-slate-100 mb-2">
          Based on current data assumptions:
        </p>
        <ul className="text-xs text-slate-100 space-y-1 mb-3 list-disc pl-4">
          <li>Annual claims: 1,100 • Complex claims: 132 (12%).</li>
          <li>Senior coordinators: 5 (60% of complex volume).</li>
          <li>Current avg cost per complex claim: $31,400.</li>
          <li>Optimal target (Month 9–18 performance): $18,200.</li>
        </ul>
        <p className="text-xs text-slate-100 mb-1">
          <span className="font-semibold">Annual savings potential:</span>{" "}
          <span className="font-semibold text-emerald-300">
            $1,056,000 per year
          </span>{" "}
          by reducing senior coordinator performance to optimal state with HAIL
          interventions.
        </p>
      </SectionCard>

      {/* Interactive ROI calculator */}
      <SectionCard title="Interactive ROI Calculator – Your Estimates">
        <p className="text-xs text-slate-100 mb-3">
          Use this live with the panel: ask them for rough estimates and let
          HAIL surface the annual waste using{" "}
          <span className="font-mono">$13,200</span> excess cost per complex
          claim handled by senior staff.
        </p>
        <div className="space-y-3 text-xs text-slate-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex items-center gap-2">
              <label className="w-40 font-semibold">
                Total annual claims:
              </label>
              <input
                type="number"
                className="flex-1 rounded-md border border-slate-700 bg-black/50 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400/40 focus:border-indigo-400"
                placeholder="e.g., 1100"
                value={totalClaims}
                onChange={(e) => setTotalClaims(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="w-40 font-semibold">% Complex claims:</label>
              <div className="flex-1 flex items-center gap-1">
                <input
                  type="number"
                  className="w-full rounded-md border border-slate-700 bg-black/50 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400/40 focus:border-indigo-400"
                  placeholder="e.g., 12"
                  value={complexPercent}
                  onChange={(e) => setComplexPercent(e.target.value)}
                />
                <span className="text-[11px] text-slate-400">%</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className="w-40 font-semibold">
                % Senior staff (18+ mo):
              </label>
              <div className="flex-1 flex items-center gap-1">
                <input
                  type="number"
                  className="w-full rounded-md border border-slate-700 bg-black/50 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400/40 focus:border-indigo-400"
                  placeholder="e.g., 60"
                  value={seniorPercent}
                  onChange={(e) => setSeniorPercent(e.target.value)}
                />
                <span className="text-[11px] text-slate-400">%</span>
              </div>
            </div>
          </div>
          <button
            onClick={calculateRoi}
            disabled={
              !totalClaims.trim() ||
              !complexPercent.trim() ||
              !seniorPercent.trim()
            }
            className={`mt-2 inline-flex items-center justify-center rounded-md px-4 py-2 text-xs font-semibold text-white
              ${
                !totalClaims.trim() ||
                !complexPercent.trim() ||
                !seniorPercent.trim()
                  ? "bg-slate-700 cursor-not-allowed"
                  : "bg-amber-500 hover:bg-amber-400 shadow-lg shadow-amber-500/40"
              }`}
          >
            Calculate Annual HAIL-Addressable Waste
          </button>

          {roiResult && (
            <div className="mt-3 rounded-md border border-dashed border-slate-600 bg-black/40 p-3 text-xs">
              <div className="flex justify-between mb-1">
                <span>Complex claims (per year):</span>
                <span className="font-semibold">
                  {roiResult.complexClaims.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between mb-1">
                <span>Handled by senior staff:</span>
                <span className="font-semibold">
                  {roiResult.seniorHandled.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between mb-1">
                <span>Excess cost per claim:</span>
                <span className="font-semibold">
                  ${EXCESS_COST_PER_CLAIM.toLocaleString()}
                </span>
              </div>
              <div className="mt-2 border-t border-slate-700 pt-2 flex justify-between items-center">
                <span className="font-semibold">
                  ANNUAL HAIL OPPORTUNITY:
                </span>
                <span className="text-base font-bold text-emerald-300">
                  ${roiResult.annualWaste.toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </div>
      </SectionCard>

      {/* Intervention cost breakdown */}
      <SectionCard title="Intervention Cost Breakdown (HAIL-Enabled)">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-100">
          <div className="border border-slate-700 rounded-lg p-3 bg-black/40">
            <div className="font-semibold mb-1">
              Just-in-Time Micro-Learning
            </div>
            <p>Cost per coordinator: $12/year.</p>
            <p>8 coordinators → $96/year.</p>
            <p className="mt-2">
              When a coordinator hasn&apos;t handled a scenario in 60+ days:
            </p>
            <ul className="list-disc pl-4 mt-1 space-y-1">
              <li>HAIL detects upcoming relevant claim.</li>
              <li>Delivers 30-second refresher before review.</li>
              <li>Prevents scenario-specific skill decay.</li>
            </ul>
          </div>
          <div className="border border-slate-700 rounded-lg p-3 bg-black/40">
            <div className="font-semibold mb-1">
              Performance-Triggered Coaching
            </div>
            <p>Cost per coordinator: $60/year.</p>
            <p>8 coordinators → $480/year.</p>
            <p className="mt-2">
              When performance drops &gt;10% from peak (HAIL alert):
            </p>
            <ul className="list-disc pl-4 mt-1 space-y-1">
              <li>Alert triggers to Claims Manager.</li>
              <li>15-minute targeted coaching session.</li>
              <li>Focus on specific scenario causing decline.</li>
            </ul>
          </div>
          <div className="border border-slate-700 rounded-lg p-3 bg-black/40">
            <div className="font-semibold mb-1">
              Platform Setup (One-Time)
            </div>
            <p>Implementation &amp; integration: $15,000.</p>
            <p>Coordinator training (8 staff): $5,000.</p>
            <p className="mt-2 font-semibold">
              Total first-year setup: $20,000.
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-100">
          <span className="font-semibold">Year 1 total investment:</span>{" "}
          $20,576 (including micro-learning and coaching licenses).
        </p>
      </SectionCard>

      {/* 5-year ROI projection */}
      <SectionCard title="5-Year ROI Projection (HAIL Scenario)">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-100">
          <div className="border border-slate-700 rounded-lg p-3 bg-black/40">
            <div className="font-semibold mb-1">Year 1</div>
            <p>Investment: $20,576.</p>
            <p>Savings: $528,000 (50% of potential, conservative).</p>
            <p>Net return: $507,424.</p>
            <p className="font-semibold text-emerald-300">
              ROI: 2,466% • Payback in ~14 days.
            </p>
          </div>
          <div className="border border-slate-700 rounded-lg p-3 bg-black/40">
            <div className="font-semibold mb-1">Years 2–5 (Annual)</div>
            <p>Investment: $576/year.</p>
            <p>Savings: $844,800/year (80% of potential).</p>
            <p>Net return: $844,224/year.</p>
            <p className="font-semibold text-emerald-300">
              Annual ROI: 146,567% per year.
            </p>
          </div>
        </div>
        <div className="mt-3 p-3 rounded-md bg-black/60 border border-slate-700 text-xs text-slate-100">
          <p className="font-semibold mb-1">5-Year Cumulative:</p>
          <p>Total investment: $22,880.</p>
          <p>Total savings: $3,907,200.</p>
          <p className="font-semibold text-emerald-300">
            Net return: $3,884,320 • Average annual ROI: 16,975%.
          </p>
        </div>
      </SectionCard>

      {/* 90-day pilot recommendation */}
      <SectionCard title="90-Day Pilot Recommendation – HAIL Rollout">
        <p className="text-xs text-slate-100 mb-2">
          <span className="font-semibold">Phase 1: Days 1–90 – Pilot</span>
        </p>
        <ul className="text-xs text-slate-100 space-y-1 list-disc pl-4 mb-2">
          <li>2 senior coordinators (highest IME rates).</li>
          <li>~15 complex claims during pilot.</li>
          <li>Investment: $5,200.</li>
        </ul>
        <p className="text-xs text-slate-100 mb-2">
          <span className="font-semibold">Success criteria:</span>
        </p>
        <ul className="text-xs text-slate-100 space-y-1 list-disc pl-4 mb-2">
          <li>IME referral rate: 34% → 18% (−47%).</li>
          <li>Appropriate decisions: 68% → 80% (+12 points).</li>
          <li>Cost per claim: $31,400 → $24,000 (−24%).</li>
          <li>Minimum ROI: 300% within 90 days.</li>
        </ul>
        <p className="text-xs text-slate-100 mb-2">
          <span className="font-semibold">Phase 2: Months 4–6 – Scale</span>
        </p>
        <ul className="text-xs text-slate-100 space-y-1 list-disc pl-4 mb-2">
          <li>All 5 senior coordinators.</li>
          <li>Additional investment: $15,376.</li>
          <li>Expected savings: $50K+ per month.</li>
        </ul>
        <p className="text-xs text-slate-100">
          <span className="font-semibold">Risk mitigation:</span> pilot
          minimizes risk; no changes to Origami Risk; HAIL is advisory only;
          30-day termination clause if results do not meet thresholds.
        </p>
      </SectionCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* TAB 5: HAIL POLICY KNOWLEDGE BASE INTELLIGENCE                             */
/* -------------------------------------------------------------------------- */

const PolicyKbTab: React.FC = () => {
  const [policyPrompt, setPolicyPrompt] = useState(
    "Disputed surgical authorization"
  );
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showKbAnalysis, setShowKbAnalysis] = useState(false);

  const handleGeneratePolicy = async () => {
    if (!policyPrompt.trim()) return;
    setLoading(true);
    setError(null);
    setDraft(null);
    try {
      const res = await fetch("/api/claims/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          claimDescription: `Generate draft policy for: ${policyPrompt}`,
          systemPrompt: `You are an expert in workers' compensation policy design
for a large academic medical center. Generate a clear, structured DRAFT policy
document with PURPOSE, SCOPE, DECISION FRAMEWORK, ESCALATION CRITERIA,
TIMELINES, DOCUMENTATION, APPEALS, and REFERENCES. Mark it clearly as DRAFT
for review.`,
          maxTokens: 1800,
        }),
      });

      // robust error + JSON handling
      if (!res.ok) {
        console.error(
          "Policy generator HTTP error:",
          res.status,
          res.statusText
        );
        setError(
          `Server error (HTTP ${res.status}). Please confirm the AI backend is running.`
        );
        return;
      }

      let data: ClaimAnalysisResponse;
      try {
        data = (await res.json()) as ClaimAnalysisResponse;
      } catch (parseErr) {
        console.error("Policy generator JSON parse error:", parseErr);
        setError(
          "Server response was not valid JSON. Check the server logs for details."
        );
        return;
      }

      if (data.success && data.response) {
        setDraft(data.response);
      } else if (data.fallback) {
        setDraft(data.fallback);
        setError("Using cached policy draft – live AI temporarily unavailable.");
      } else if (data.error) {
        setError(data.error);
      } else {
        setError("Unable to generate draft policy right now.");
      }
    } catch (e) {
      console.error(e);
      setError("Network error while generating policy draft.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">
          HAIL Policy Knowledge Base – Retention Analytics
        </h1>
        <p className="text-sm text-slate-300">
          Identify which policies are being forgotten and trigger 30-second
          refreshers before high-risk decisions.
        </p>
      </div>

      <SectionCard title="Policy Retention Overview">
        <p className="text-xs text-slate-100">
          Total policy documents: <span className="font-semibold">847</span>
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 text-xs">
          <div className="border border-slate-700 rounded-lg p-3 bg-black/40 text-slate-100">
            <div className="font-semibold mb-1">
              ✅ Stable Retention – 644 policies (76%)
            </div>
            <p>• Exposure: &lt;2 months between uses.</p>
            <p>• Retention: &gt;85% appropriate application.</p>
            <p>• Status: No intervention needed.</p>
          </div>
          <div className="border border-amber-400 rounded-lg p-3 bg-amber-950/30 text-slate-100">
            <div className="font-semibold mb-1 text-amber-200">
              ⚠️ High-Risk Decay – 203 policies (24%)
            </div>
            <p>• Exposure: &gt;4 months between uses.</p>
            <p>• Retention: &lt;70% appropriate application.</p>
            <p>• Decay: &gt;20 points below peak performance.</p>
            <p className="mt-1 text-amber-200">
              Status: requires retention triggers and micro-learning.
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="High-Risk Policy Examples">
        <div className="space-y-4 text-xs text-slate-100">
          <div className="border border-slate-700 rounded-lg p-3 bg-black/40">
            <div className="font-semibold mb-1">
              Policy #127: Modified Duty Accommodation Requirements
            </div>
            <p>Last updated: 14 months ago.</p>
            <p>Average exposure: 1 use per 6.2 months (very low).</p>
            <p className="mt-2 font-semibold">Retention pattern:</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Month 3: 71% correct application.</li>
              <li>Month 9: 93% (peak).</li>
              <li>Month 18: 81% (−12 points).</li>
              <li>Month 24: 64% (−29 points, critical).</li>
            </ul>
            <p className="mt-2 font-semibold text-rose-200">
              Impact when forgotten:
            </p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Inappropriate denials → union grievances.</li>
              <li>Excessive accommodations → staffing issues.</li>
              <li>Unnecessary escalations → manager overload.</li>
            </ul>
            <p className="mt-2">
              <span className="font-semibold">Recommended trigger:</span>{" "}
              60-day threshold. When a coordinator hasn&apos;t applied this
              policy in 60+ days, HAIL surfaces a 30-second refresher before
              relevant claims.
            </p>
          </div>

          <div className="border border-slate-700 rounded-lg p-3 bg-black/40">
            <div className="font-semibold mb-1">
              Policy #284: Mental Health Claims – Work-Relatedness Criteria
            </div>
            <p>Average exposure: 1 use per 8.4 months (extremely low).</p>
            <p className="mt-2 font-semibold">Retention pattern:</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Month 9: 88% correct application (peak).</li>
              <li>Month 24: 59% (−29 points, critical).</li>
            </ul>
            <p className="mt-2">
              <span className="font-semibold">Recommended trigger:</span>{" "}
              45-day threshold (higher priority due to litigation risk).
            </p>
          </div>
        </div>
      </SectionCard>

      {/* Knowledge Base Usage Analysis button/section */}
      <SectionCard title="HAIL Knowledge Base Usage Analysis">
        <div className="space-y-2 text-xs text-slate-100">
          <p>
            Use this view during the teach-back to show how often the knowledge
            base is actually used vs where policy recall is decaying.
          </p>
          <button
            onClick={() => setShowKbAnalysis((prev) => !prev)}
            className="mt-1 inline-flex items-center justify-center rounded-md px-3 py-1.5 text-[11px] font-semibold border border-slate-600 bg-black/50 hover:border-indigo-300 hover:text-indigo-200"
          >
            {showKbAnalysis ? "Hide Usage Analysis" : "📊 Run Usage Analysis"}
          </button>

          {showKbAnalysis && (
            <div className="mt-3 rounded-md border border-dashed border-slate-600 bg-black/40 p-3 space-y-2">
              <p className="font-semibold">
                Last 90 Days – KB Usage vs Policy Risk (HAIL View)
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                <div>
                  <p className="font-semibold mb-1">Usage Metrics</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Average KB lookups per complex claim: 1.7.</li>
                    <li>
                      Coordinators using KB on &gt;75% of complex claims: 3.
                    </li>
                    <li>Coordinators rarely using KB (&lt;25%): 2.</li>
                  </ul>
                </div>
                <div>
                  <p className="font-semibold mb-1">Risk Indicators</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Policies with high decay and low usage: 38.</li>
                    <li>
                      Top categories: mental health, modified duty, catastrophic.
                    </li>
                    <li>
                      Claims with adverse outcomes linked to missed policy
                      application: 11.
                    </li>
                  </ul>
                </div>
              </div>
              <p className="mt-2 text-[11px] text-slate-300">
                Use this as the bridge to the technical and ROI tabs: &quot;We
                know exactly where the knowledge base is strong, where it is
                forgotten, and how that maps to cost, duration, and litigation
                risk.&quot;
              </p>
            </div>
          )}
        </div>
      </SectionCard>

      <SectionCard title="AI Policy Generation (Draft Only – HAIL Assist)">
        <div className="space-y-3 text-xs text-slate-100">
          <p>
            Generate a draft policy or procedure for complex, low-frequency
            scenarios. Marked clearly as DRAFT so legal, HR and Occupational
            Health can review.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 items-start">
            <input
              className="flex-1 px-3 py-2 rounded-md border border-slate-700 bg-black/50 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 focus:border-indigo-400 placeholder:text-slate-500"
              value={policyPrompt}
              onChange={(e) => setPolicyPrompt(e.target.value)}
              placeholder="Disputed surgical authorization"
            />
            <button
              onClick={handleGeneratePolicy}
              disabled={loading || !policyPrompt.trim()}
              className={`px-4 py-2 rounded-md text-xs font-semibold text-white
                ${
                  loading || !policyPrompt.trim()
                    ? "bg-slate-700 cursor-not-allowed"
                    : "bg-indigo-500 hover:bg-indigo-400 shadow-lg shadow-indigo-500/40"
                }`}
            >
              {loading ? "Generating…" : "📝 Generate Draft Policy"}
            </button>
          </div>
          <p className="text-[11px] text-slate-400">
            Common: &quot;Disputed surgical authorization&quot;, &quot;Mental
            health work-relatedness&quot;, &quot;Attorney representation
            protocol&quot;, &quot;Settlement authority framework&quot;.
          </p>
          {error && (
            <div className="text-[11px] text-rose-200 bg-rose-500/10 px-3 py-2 rounded-md border border-rose-500/40">
              {error}
            </div>
          )}
          <div className="mt-2 rounded-md bg-black/60 border border-dashed border-slate-700 p-3 text-xs whitespace-pre-wrap max-h-72 overflow-auto">
            {draft ? (
              draft
            ) : (
              <span className="text-slate-500">
                The generated draft policy will appear here with:
                {"\n\n"}• POLICY #: placeholder{"\n"}• PURPOSE{"\n"}• SCOPE
                {"\n"}• DECISION FRAMEWORK{"\n"}• ESCALATION CRITERIA{"\n"}•
                TIMELINES{"\n"}• DOCUMENTATION REQUIREMENTS{"\n"}• APPEALS
                PROCESS{"\n"}• REFERENCES{"\n"}• APPROVAL REQUIRED{"\n\n"}
                This remains a DRAFT for review by Claims Manager, Medical
                Director, HR Risk Management and Legal.
              </span>
            )}
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* TAB 6: HAIL TECHNICAL INTEGRATION ARCHITECTURE                             */
/* -------------------------------------------------------------------------- */

const TechnicalTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">
          HAIL Technical Integration – Claims & Shared Services
        </h1>
        <p className="text-sm text-slate-300">
          Browser-based HAIL decision support layer with read-only integration
          to Origami Risk, Workday and Occupational Health EMR.
        </p>
      </div>

      <SectionCard title="System Architecture Overview">
        <p className="text-xs text-slate-100 mb-2">
          Existing Sigma Health systems (no changes required):
        </p>
        <ul className="text-xs text-slate-100 list-disc pl-4 space-y-1 mb-3">
          <li>
            <span className="font-semibold">
              Origami Risk – Claims Management
            </span>{" "}
            (intake, tracking, medical bills, workflows, reporting).
          </li>
          <li>
            <span className="font-semibold">
              Workday – HR Information System
            </span>{" "}
            (employee data, department, manager hierarchy).
          </li>
          <li>
            <span className="font-semibold">Occupational Health EMR</span>{" "}
            (evaluations, restrictions, RTW plans, treatment history).
          </li>
        </ul>
        <p className="text-xs text-slate-100 mb-2">
          New: HAIL Decision Support Layer (browser extension / overlay, no
          changes to Origami).
        </p>
        <div className="h-40 bg-slate-900 rounded-lg flex items-center justify-center text-[11px] text-slate-400 mb-3 border border-dashed border-slate-700">
          Origami / Workday / Occ Health EMR → Read-only APIs → HAIL Insight
          Engine → HAIL UI Overlay &amp; Analytics
        </div>
        <p className="text-xs text-slate-100">
          Coordinators see a HAIL sidebar widget next to Origami that provides
          decision guidance, micro-learning refreshers and policy citations.
          Origami remains the system of record; HAIL never directly modifies
          claims.
        </p>
      </SectionCard>

      <SectionCard title="Data Flow – Typical HAIL Interaction">
        <ol className="text-xs text-slate-100 list-decimal pl-4 space-y-1 mb-2">
          <li>Coordinator opens a claim in Origami Risk.</li>
          <li>HAIL widget automatically appears in the browser sidebar.</li>
          <li>
            HAIL checks: when did this coordinator last handle a similar
            scenario?
          </li>
          <li>
            If &gt;60 days, a 30-second refresher appears automatically;
            otherwise, the widget waits for free-text input.
          </li>
          <li>
            Coordinator briefly describes the situation (or HAIL auto-detects
            from claim context).
          </li>
          <li>
            HAIL analyzes claim type, relevant policies, similar past claims and
            coordinator experience history.
          </li>
          <li>
            Within 2–3 seconds, HAIL provides a decision framework, policy
            citations, escalation criteria, common pitfalls and confidence
            score.
          </li>
          <li>
            Coordinator reviews guidance and makes the final decision in
            Origami; HAIL is advisory only.
          </li>
          <li>
            System logs scenario type, guidance provided and final decision for
            future analytics (no PHI stored).
          </li>
        </ol>
      </SectionCard>

      <SectionCard title="Security, Compliance & Reliability">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-100">
          <div className="border border-slate-700 rounded-lg p-3 bg-black/40">
            <div className="font-semibold mb-1">Security &amp; Privacy</div>
            <ul className="list-disc pl-4 space-y-1">
              <li>HIPAA-aligned: PHI not persisted in HAIL logs.</li>
              <li>All traffic encrypted (TLS 1.3).</li>
              <li>Read-only access; HAIL cannot modify claims.</li>
              <li>
                SOC 2 Type II infrastructure with audited security controls.
              </li>
            </ul>
          </div>
          <div className="border border-slate-700 rounded-lg p-3 bg-black/40">
            <div className="font-semibold mb-1">Authority &amp; Audit Trail</div>
            <ul className="list-disc pl-4 space-y-1">
              <li>Coordinator always retains final decision authority.</li>
              <li>HAIL recommendations are logged with timestamps.</li>
              <li>
                Reports show whether guidance was followed or overridden for
                compliance review.
              </li>
            </ul>
          </div>
          <div className="border border-slate-700 rounded-lg p-3 bg-black/40">
            <div className="font-semibold mb-1">
              Disaster Recovery &amp; Uptime
            </div>
            <ul className="list-disc pl-4 space-y-1">
              <li>Origami continues to function normally if HAIL is down.</li>
              <li>Widget displays “HAIL temporarily unavailable”.</li>
              <li>Cached responses for common scenarios remain available.</li>
              <li>Target uptime: 99.9% (max ~8.76 hours downtime/year).</li>
            </ul>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Implementation Timeline (Illustrative)">
        <ul className="text-xs text-slate-100 list-disc pl-4 space-y-2">
          <li>
            <span className="font-semibold">Weeks 1–2:</span> Policy database
            setup &amp; configuration (import 847 policies, configure triggers,
            validate retrieval).
          </li>
          <li>
            <span className="font-semibold">Weeks 3–4:</span> HAIL browser
            extension pilot deployment (2 coordinators), Origami integration,
            60-minute training per pilot user.
          </li>
          <li>
            <span className="font-semibold">Weeks 5–16:</span> 90-day pilot
            monitoring (decision quality, IME rate, cost per claim, feedback,
            prompt refinement).
          </li>
          <li>
            <span className="font-semibold">Week 17+:</span> Scale to all
            coordinators if success thresholds met; full deployment by Week 20
            with ongoing performance review.
          </li>
        </ul>
      </SectionCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* BEHAVIORAL VALIDATION VISUAL                                               */
/* -------------------------------------------------------------------------- */

const BehaviorValidationChart: React.FC = () => {
  const metrics = [
    {
      label: "IME referral rate",
      month9: 7,
      month24: 34,
      unit: "%",
    },
    {
      label: "Settlement rate",
      month9: 9,
      month24: 38,
      unit: "%",
    },
    {
      label: "Escalation-to-manager rate",
      month9: 6,
      month24: 28,
      unit: "%",
    },
    {
      label: "Claim duration",
      month9: 41,
      month24: 127,
      unit: "days",
    },
    {
      label: "Cost per claim",
      month9: 18200,
      month24: 31400,
      unit: "$",
    },
  ];

  return (
    <div className="mt-2 rounded-2xl border border-slate-700 bg-black/60 p-3 text-[11px] text-slate-100">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold">
          Month 9 vs Month 24 – HAIL Behavioral Validation
        </span>
        <span className="text-[10px] text-slate-400">
          Higher bars at Month 24 = avoidance + cost
        </span>
      </div>
      <div className="space-y-2">
        {metrics.map((m) => {
          const max = Math.max(m.month9, m.month24);
          const w9 = `${(m.month9 / max) * 100}%`;
          const w24 = `${(m.month24 / max) * 100}%`;
          return (
            <div key={m.label}>
              <div className="flex justify-between mb-0.5">
                <span className="font-medium">{m.label}</span>
                <span className="text-slate-400">
                  Month 9 vs Month 24 ({m.unit})
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-16 text-[10px] text-slate-400">
                    Month 9
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-400"
                      style={{ width: w9 }}
                    />
                  </div>
                  <span className="w-24 text-right text-[10px] text-slate-100">
                    {m.unit === "$"
                      ? `$${m.month9.toLocaleString()}`
                      : `${m.month9} ${m.unit}`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-16 text-[10px] text-slate-400">
                    Month 24
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-rose-400"
                      style={{ width: w24 }}
                    />
                  </div>
                  <span className="w-24 text-right text-[10px] text-slate-100">
                    {m.unit === "$"
                      ? `$${m.month24.toLocaleString()}`
                      : `${m.month24} ${m.unit}`}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[10px] text-slate-400">
        HAIL surfaces that as coordinators become more senior, IME, settlement,
        and escalation rates all rise sharply, along with claim duration and
        cost — consistent with conflict avoidance and &quot;soft avoidance&quot;
        behaviors that PI can directly coach.
      </p>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SMALL PRESENTATIONAL COMPONENTS                                            */
/* -------------------------------------------------------------------------- */

const SectionCard: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <section className="bg-slate-900/70 backdrop-blur-xl rounded-2xl shadow-[0_18px_60px_rgba(0,0,0,0.7)] border border-slate-700 p-4">
    <h2 className="text-sm font-semibold text-white mb-2">{title}</h2>
    {children}
  </section>
);

const SimpleMetricCard: React.FC<{
  title: string;
  primary: string;
  trend: string;
  detail: string;
  tone?: "default" | "warning";
}> = ({ title, primary, trend, detail, tone = "default" }) => (
  <div className="bg-slate-900/70 backdrop-blur-xl rounded-2xl shadow-[0_18px_60px_rgba(0,0,0,0.7)] border border-slate-700 p-4 flex flex-col justify-between">
    <div>
      <div className="text-xs text-slate-400 mb-1">{title}</div>
      <div className="text-2xl font-bold text-white mb-1">{primary}</div>
      <div
        className={`text-xs mb-1 ${
          tone === "warning" ? "text-rose-300" : "text-slate-200"
        }`}
      >
        {trend}
      </div>
      <div className="text-[11px] text-slate-400">{detail}</div>
    </div>
  </div>
);

export default App;