// src/ContactCenterSimulator.tsx
// Live Call Simulator for Signa Health Contact Center – Broken vs P.A.C.E.

import React, { useState, useEffect, useRef } from "react";
import { Send, Phone, BarChart, MessageSquare } from "lucide-react";
import QRCode from "react-qr-code";

const FRONTEND_URL = "https://contact-center-simulator.onrender.com";

// IMPORTANT: point to local backend in dev, Render backend in production
const BACKEND_URL =
  import.meta.env.PROD
    ? "https://cc-simulator-backend.onrender.com"
    : "http://localhost:4000";

type Mode = "broken" | "pace";

type ChatMessage = {
  sender: "patient" | "sarah" | "system";
  text: string;
  timestamp: Date;
};

const ContactCenterSimulator: React.FC = () => {
  const [mode, setMode] = useState<Mode>("broken");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [stats, setStats] = useState({
    timeElapsed: 0,
    systemsAccessed: 0,
    frustrationLevel: "low" as "low" | "medium" | "high",
    callCost: 0,
    problemSolved: false,
    fcr: false,
  });
  const [showTransform, setShowTransform] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  /* TIMER + COST */
  useEffect(() => {
    if (sessionStarted && !stats.problemSolved) {
      timerRef.current = setInterval(() => {
        setStats((prev) => ({
          ...prev,
          timeElapsed: prev.timeElapsed + 1,
          callCost: Number((prev.callCost + 0.33).toFixed(2)),
        }));
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sessionStarted, stats.problemSolved]);

  /* AUTOSCROLL */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addMessage = (sender: ChatMessage["sender"], text: string) => {
    setMessages((p) => [...p, { sender, text, timestamp: new Date() }]);
  };

  /* TRANSFORM SYSTEM */
  const handleTransform = () => {
    setShowTransform(true);
    setTimeout(() => {
      setMode("pace");
      setMessages([]);
      setStats({
        timeElapsed: 0,
        systemsAccessed: 0,
        frustrationLevel: "low",
        callCost: 0,
        problemSolved: false,
        fcr: false,
      });
      setSessionStarted(false);
      setShowTransform(false);

      addMessage(
        "system",
        "P.A.C.E. System Activated — unified scheduling, real-time availability, and patient context enabled."
      );
    }, 1200);
  };

  /* BROKEN SYSTEM SIMULATION */
  const simulateBrokenResponse = async (_userMessage: string) => {
    if (!sessionStarted) setSessionStarted(true);

    setIsTyping(true);
    await new Promise((r) => setTimeout(r, 8000));

    setStats((prev) => ({
      ...prev,
      systemsAccessed: prev.systemsAccessed + 2,
      frustrationLevel: prev.timeElapsed > 30 ? "high" : "medium",
    }));

    const broken = [
      "Thank you for calling. Let me check that…",
      "I'm still loading the system, one moment…",
      "Can you repeat your MRN again?",
      "I may need to transfer you… please hold.",
      "Our system is not responding… please call back later.",
    ];

    const count = messages.filter((m) => m.sender === "sarah").length;
    addMessage("sarah", broken[Math.min(count, broken.length - 1)]);
    setIsTyping(false);
  };

  /* P.A.C.E. – REAL OPENAI BACKEND CALL + deterministic Dr. Chen flow */
  const simulatePACEResponse = async (userMessage: string) => {
    if (!sessionStarted) setSessionStarted(true);
    setIsTyping(true);

    try {
      // 👉 Look up last Sarah message for deterministic Dr. Chen scheduling
      const lastSarahMessage =
        [...messages].reverse().find((m) => m.sender === "sarah")?.text || null;

      // 🔒 SPECIAL CASE: Dr. Chen time choice — deterministic, no backend call
      if (
        lastSarahMessage &&
        /Dr\.?\s+Chen/i.test(lastSarahMessage) &&
        /Which time works best for you\?/i.test(lastSarahMessage)
      ) {
        const lower = userMessage.toLowerCase();

        let chosenTime = "Tuesday at 3:00 PM";
        if (lower.includes("thurs")) {
          chosenTime = "Thursday at 10:30 AM";
        } else if (lower.includes("10:30")) {
          chosenTime = "Thursday at 10:30 AM";
        } else if (lower.includes("3") || lower.includes("3:00")) {
          chosenTime = "Tuesday at 3:00 PM";
        } else if (lower.includes("tues")) {
          chosenTime = "Tuesday at 3:00 PM";
        }

        const reply =
          `Great, I’ve scheduled your follow-up with Dr. Chen in oncology on ${chosenTime}. ` +
          "You’ll see the confirmation and visit instructions in your patient portal within the next few minutes—if anything looks off, we can adjust it.";

        setStats((prev) => ({
          ...prev,
          systemsAccessed: 1,
          frustrationLevel: "low",
          problemSolved: true,
          fcr: true,
        }));

        addMessage("sarah", reply);
        setIsTyping(false);
        return;
      }

      // Normal P.A.C.E. path → call backend
      const res = await fetch(`${BACKEND_URL}/api/pace-response`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userMessage }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error(
          "Bad response from /api/pace-response:",
          res.status,
          text
        );
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      console.log("PACE API data:", data);

      // --- FRONTEND SANITIZER LAYER ---
      let reply: string =
        (data.reply && typeof data.reply === "string" ? data.reply : "").trim() ||
        "I can review your chart and take the most direct next step for you based on what you’ve shared.";

      // 1) Kill generic helper / greeting scripts
      if (
        /how can i assist you/i.test(reply) ||
        /how can i help/i.test(reply) ||
        /how may i assist you/i.test(reply) ||
        /i['’]m here to help/i.test(reply)
      ) {
        reply =
          "Welcome to Signa Health. I can help with scheduling visits, reviewing test results, basic insurance questions, and non-emergency symptom concerns—tell me which of those you need help with and I’ll take the next step.";
      }

      // 2) Kill “portal or email / which would you prefer” style questions for results
      if (
        /portal or email/i.test(reply) ||
        /which (option|would you prefer)\?/i.test(reply)
      ) {
        reply =
          "Your results are available, and I’ve released the full report to your Signa Health patient portal so you can review the details securely. If you’d like, I can also help schedule a brief follow-up visit to go over any questions.";
      }

      setStats((prev) => ({
        ...prev,
        systemsAccessed: 1,
        frustrationLevel: "low",
        problemSolved: !!data.solved,
        fcr: !!data.solved,
      }));

      addMessage("sarah", reply);
    } catch (err) {
      console.error("simulatePACEResponse error:", err);
      addMessage(
        "sarah",
        "⚠️ Sarah could not reach the smart P.A.C.E. service. This is a frontend fallback response."
      );
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    addMessage("patient", input.trim());

    const msg = input.trim();
    setInput("");

    if (mode === "broken") {
      await simulateBrokenResponse(msg);
    } else {
      await simulatePACEResponse(msg);
    }
  };

  const frustrationColor =
    stats.frustrationLevel === "high"
      ? "text-red-500"
      : stats.frustrationLevel === "medium"
      ? "text-yellow-400"
      : "text-green-500";

  const frustrationEmoji =
    stats.frustrationLevel === "high"
      ? "😞"
      : stats.frustrationLevel === "medium"
      ? "😐"
      : "😊";

  return (
    <div className="bg-[#f5f5f7] text-black rounded-2xl shadow-xl border border-gray-200 p-6">
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold text-black tracking-tight flex items-center gap-2">
            <Phone className="text-blue-600" />
            Sarah — Contact Center Agent
          </h2>
          <p className="text-xs text-gray-500">
            {mode === "broken" ? "Legacy System" : "P.A.C.E. Enabled"}
          </p>
        </div>

        <div className="flex items-center gap-4">
          {/* QR CODE DISPLAY */}
          <div className="flex items-center gap-3">
            <div className="bg-white/80 backdrop-blur-lg shadow-md rounded-xl p-2 border border-gray-200">
              <QRCode value={FRONTEND_URL} size={72} />
            </div>
            <div className="text-xs text-gray-500 max-w-[160px]">
              Scan to open this simulator on your phone during the session.
            </div>
          </div>

          {/* MODE TOGGLE */}
          <div className="flex flex-col gap-2 text-xs">
            <div
              className={`px-3 py-1 rounded-full font-semibold shadow-sm ${
                mode === "broken"
                  ? "bg-red-100 text-red-600 border border-red-300"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              🔴 Broken System
            </div>

            <button
              onClick={mode === "broken" ? handleTransform : undefined}
              className={`px-3 py-1 rounded-full font-semibold shadow-sm ${
                mode === "pace"
                  ? "bg-green-100 text-green-700 border border-green-300"
                  : "bg-gray-200 text-gray-500 hover:bg-green-200 hover:text-green-700 hover:border-green-300"
              }`}
            >
              ⚡ Activate P.A.C.E. System
            </button>
          </div>
        </div>
      </div>

      {/* TRANSFORM ANIMATION */}
      {showTransform && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center z-50">
          <div className="text-center">
            <div className="text-6xl animate-pulse">⚡</div>
            <div className="text-2xl font-semibold mt-4 text-white">
              Applying P.A.C.E. Framework…
            </div>
          </div>
        </div>
      )}

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CHAT */}
        <div className="lg:col-span-2 bg-white/80 backdrop-blur-md shadow-md rounded-2xl border border-gray-200 p-4">
          <div className="h-80 overflow-y-auto space-y-3 p-3 bg-gray-50 rounded-xl">
            {messages.length === 0 && !isTyping && (
              <div className="text-center text-gray-400 mt-10">
                <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">
                  Start by asking Sarah a question (e.g., “I need my lab result”
                  or “I need to schedule with Dr. Chen in oncology”).
                </p>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={msg.sender === "patient" ? "text-right" : "text-left"}
              >
                <div
                  className={`
                    inline-block px-4 py-2 rounded-xl text-sm shadow-sm
                    ${
                      msg.sender === "patient"
                        ? "bg-blue-600 text-white"
                        : msg.sender === "system"
                        ? "bg-yellow-100 text-yellow-800 border border-yellow-300"
                        : mode === "broken"
                        ? "bg-gray-200 text-gray-700"
                        : "bg-green-100 text-green-800 border border-green-300"
                    }
                  `}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="text-left">
                <div className="inline-block px-4 py-2 rounded-xl text-sm shadow-sm bg-green-50 text-green-800 border border-green-200">
                  Sarah is typing…
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* INPUT */}
          <div className="mt-4 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Type your question…"
              className="flex-1 px-4 py-2 rounded-xl border border-gray-300 bg-white shadow-sm focus:ring-2 focus:ring-blue-400 text-sm"
            />
            <button
              onClick={handleSend}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* METRICS PANEL */}
        <div className="space-y-4">
          <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-gray-200 shadow-md">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2 mb-4 text-sm">
              <BarChart className="text-blue-600" /> Real-Time Metrics
            </h3>

            <div className="space-y-2 text-xs">
              <Metric
                label="Time Elapsed"
                value={`${Math.floor(stats.timeElapsed / 60)
                  .toString()
                  .padStart(2, "0")}:${(stats.timeElapsed % 60)
                  .toString()
                  .padStart(2, "0")}`}
              />
              <Metric label="Systems Accessed" value={stats.systemsAccessed} />
              <Metric
                label="Patient Status"
                value={`${frustrationEmoji} ${stats.frustrationLevel.toUpperCase()}`}
                colorClass={frustrationColor}
              />
              <Metric
                label="Call Cost"
                value={`$${stats.callCost.toFixed(2)}`}
              />
              <Metric
                label="Problem Solved"
                value={stats.problemSolved ? "YES ✓" : "NO ✗"}
                colorClass={stats.problemSolved ? "text-green-600" : "text-red-600"}
              />
              <Metric
                label="First Call Resolution"
                value={stats.fcr ? "YES ✓" : "NO ✗"}
                colorClass={stats.fcr ? "text-green-600" : "text-red-600"}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Metric = ({
  label,
  value,
  colorClass,
}: {
  label: string;
  value: any;
  colorClass?: string;
}) => (
  <div className="flex justify-between">
    <span className="text-gray-500 text-xs">{label}</span>
    <span className={`font-semibold text-xs ${colorClass || ""}`}>{value}</span>
  </div>
);

export default ContactCenterSimulator;