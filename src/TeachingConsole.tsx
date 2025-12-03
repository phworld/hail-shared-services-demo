// src/TeachingConsole.tsx
// Generic OpenAI Teaching / Analytics Console
// Used for Skill Decay, RCA, ROI, KB, etc.

import React, { useState } from "react";

type ToolMode =
  | "agent_desktop"
  | "wfm_coaching"
  | "analytics_rca"
  | "exec_roi"
  | "kb_draft"
  | "tech_doc"
  | "generic";

const BACKEND_URL = "http://localhost:4000";

const modeLabels: { id: ToolMode; label: string }[] = [
  { id: "analytics_rca", label: "Analytics – Root Cause" },
  { id: "exec_roi", label: "Executive ROI Summary" },
  { id: "wfm_coaching", label: "WFM – Coaching Plan" },
  { id: "kb_draft", label: "KB – Draft Article" },
  { id: "tech_doc", label: "Technical / Shenoy" },
  { id: "agent_desktop", label: "Agent Desktop Pattern" },
  { id: "generic", label: "Generic Operations Assistant" },
];

const TeachingConsole: React.FC = () => {
  const [mode, setMode] = useState<ToolMode>("analytics_rca");
  const [input, setInput] = useState("");
  const [reply, setReply] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRun = async () => {
    if (!input.trim()) return;
    setIsLoading(true);
    setError(null);
    setReply("");

    try {
      const res = await fetch(`${BACKEND_URL}/api/openai-tool`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: mode === "generic" ? undefined : mode,
          userInput: input.trim(),
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Bad response from /api/openai-tool:", res.status, text);
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      console.log("TeachingConsole API data:", data);

      if (data.reply && typeof data.reply === "string") {
        setReply(data.reply);
      } else {
        setReply(
          "The assistant responded, but I didn’t get a readable message. In production this would be logged for review."
        );
      }
    } catch (err: any) {
      console.error("Error in TeachingConsole:", err);
      setError(
        err?.message ||
          "Something went wrong calling the teaching/analytics assistant."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> = (
    e
  ) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleRun();
    }
  };

  // Quick-fill prompts you can click during the teaching session
  const quickPrompts: { label: string; text: string }[] = [
    {
      label: "Skill Decay (Months 3–24)",
      text:
        "Analyze agent performance trajectory in a healthcare contact center where new agents reach proficiency by month 3 but show skill decay between months 6 and 24. Explain the operational and financial impact of skill decay, using concrete examples tied to AHT, transfer rate, and error rate. Then propose a structured intervention plan to stabilize and continuously improve performance after initial ramp-up.",
    },
    {
      label: "GLP-1 Imaging Pattern",
      text:
        "In a hospital contact center, GLP-1 medication and imaging-related calls have increased from 18 to 247 in one week. AHT is up 8%, transfer rate from 12% to 19%, and there are no standardized KB articles for this topic. Diagnose likely root causes and propose a prioritized remediation plan including KB updates, coaching, and monitoring.",
    },
    {
      label: "Soft Avoidance Cost",
      text:
        "Assume experienced agents are engaging in soft avoidance: they avoid complex call types and allow newer agents to handle them, resulting in longer handle times and more transfers. Quantify the potential annual financial impact of this skill decay behavior for a 50-agent team, and recommend interventions to detect and reduce soft avoidance.",
    },
  ];

  return (
    <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-3">
        <div>
          <h2 className="text-sm font-semibold text-[#2E2D29]">
            Live Teaching & Analytics Console
          </h2>
          <p className="text-[11px] text-gray-500">
            Paste any scenario from your teaching script, choose a mode, and run
            it live. Use ⌘+Enter / Ctrl+Enter to run quickly.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px]">
          <label className="flex items-center gap-1">
            <span className="text-gray-500">Mode:</span>
            <select
              className="border border-gray-300 rounded-md px-2 py-1 bg-white"
              value={mode}
              onChange={(e) => setMode(e.target.value as ToolMode)}
            >
              {modeLabels.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Quick prompts */}
      <div className="flex flex-wrap gap-2 mb-3">
        {quickPrompts.map((qp) => (
          <button
            key={qp.label}
            type="button"
            onClick={() => setInput(qp.text)}
            className="px-2 py-1 rounded-full border border-gray-300 bg-[#F9FAFB] text-[11px] hover:bg-gray-100"
          >
            {qp.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* LEFT: input */}
        <div className="flex flex-col">
          <label className="text-[11px] text-gray-600 mb-1">
            Teaching Script Prompt / Scenario
          </label>
          <textarea
            className="flex-1 min-h-[140px] border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono bg-white focus:ring-2 focus:ring-[#8C1515] focus:outline-none"
            placeholder="Example: Analyze agent performance trajectory from month 3 to 24 and explain how skill decay shows up in AHT, transfers, and errors..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div className="mt-2 flex items-center justify-between text-[11px] text-gray-500">
            <span>Tip: ⌘+Enter / Ctrl+Enter to run</span>
            <button
              type="button"
              onClick={handleRun}
              disabled={isLoading || !input.trim()}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                isLoading || !input.trim()
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-[#8C1515] text-white hover:bg-[#6D0F0F]"
              }`}
            >
              {isLoading ? "Running..." : "Ask AI"}
            </button>
          </div>
        </div>

        {/* RIGHT: output */}
        <div className="flex flex-col">
          <label className="text-[11px] text-gray-600 mb-1">
            AI Response (What you read / point to in the session)
          </label>
          <div className="flex-1 min-h-[140px] border border-gray-200 rounded-lg px-3 py-2 text-xs bg-[#F9FAFB] overflow-auto whitespace-pre-wrap">
            {error && (
              <div className="text-red-600 mb-2">
                ⚠️ {error}
                <br />
                Make sure your backend server is running on port 4000 and
                OPENAI_API_KEY is set.
              </div>
            )}
            {!error && !reply && !isLoading && (
              <div className="text-gray-400 text-[11px]">
                Run one of your teaching prompts and the answer will appear
                here, ready for you to narrate to the panel.
              </div>
            )}
            {!error && isLoading && (
              <div className="text-gray-500 text-[11px] animate-pulse">
                Thinking… generating a structured explanation you can talk
                through with the panel.
              </div>
            )}
            {!error && reply && !isLoading && <div>{reply}</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeachingConsole;