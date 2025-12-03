// src/tabs/AgentDesktopTab.tsx
// Agent Desktop – Live Expert Guidance using OpenAI

import React, { useState } from "react";
import { useOpenAITool } from "../hooks/useOpenAITool";
import { Sparkles } from "lucide-react";

const AgentDesktopTab: React.FC = () => {
  const [input, setInput] = useState("");
  const { callTool, loading, reply, error } = useOpenAITool("agent_desktop");

  const handleAsk = () => {
    callTool(input);
  };

  return (
    <div className="bg-white/80 border border-gray-200 rounded-2xl p-4 shadow-sm h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-800 text-sm flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-blue-600" />
            Agent Desktop – Live Call Guidance
          </h3>
          <p className="text-[11px] text-gray-500">
            Type any call scenario and the assistant will generate a
            Stanford-safe scripting pattern.
          </p>
        </div>
      </div>

      {/* Input area */}
      <div className="mb-2">
        <textarea
          className="w-full border border-gray-300 rounded-xl p-2 text-xs focus:ring-2 focus:ring-blue-400 focus:outline-none"
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Example: "Patient calls to schedule an MRI and mentions they have a pacemaker. I want a safe question path an agent can read out loud."`}
        />
      </div>

      <div className="flex items-center gap-2 mb-2">
        <button
          onClick={handleAsk}
          disabled={loading || !input.trim()}
          className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-blue-600 text-white shadow hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Analyzing scenario…" : "Generate Agent Script"}
        </button>
        <span className="text-[11px] text-gray-400">
          Output will include: first question, why it matters, and what to do
          for yes/no.
        </span>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-2 text-[11px] text-red-600 bg-red-50 border border-red-200 rounded-xl p-2">
          {error}
        </div>
      )}

      {/* Reply */}
      {reply && (
        <div className="mt-3 text-[11px] bg-gray-50 border border-gray-200 rounded-xl p-3 overflow-auto whitespace-pre-wrap flex-1">
          {reply}
        </div>
      )}

      {!reply && !error && !loading && (
        <div className="mt-4 text-[11px] text-gray-400 italic">
          Try a few scenarios you’ll actually use in the teaching session:
          <ul className="list-disc ml-4 mt-1">
            <li>MRI + pacemaker safety screening</li>
            <li>New GLP-1 medication refill + prior auth concern</li>
            <li>Patient unsure whether to go to urgent care vs. clinic</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default AgentDesktopTab;