// src/hooks/useOpenAITool.ts
// Shared hook for calling the multi-tab OpenAI backend endpoint

import { useState } from "react";

// When running on Render, keep this:
const BACKEND_URL = "https://cc-simulator-backend.onrender.com";

// If you ever run fully local (frontend + backend), you can change to:
// const BACKEND_URL = "http://localhost:4000";

export function useOpenAITool(mode: string) {
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<string>("");
  const [error, setError] = useState<string>("");

  const callTool = async (userInput: string) => {
    if (!userInput.trim()) return;

    setLoading(true);
    setError("");
    setReply("");

    try {
      const res = await fetch(`${BACKEND_URL}/api/openai-tool`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, userInput }),
      });

      let data: any = {};
      try {
        data = await res.json();
      } catch (e) {
        console.error("Failed to parse JSON from /api/openai-tool:", e);
        setError("Unexpected response from server");
        return;
      }

      if (!res.ok || data.success === false) {
        console.error("openai-tool error payload:", data);
        setError(data.error || "Request failed");
      }

      if (typeof data.reply === "string") {
        setReply(data.reply);
      } else if (!error) {
        setReply(
          "The assistant responded, but the reply was not in the expected format."
        );
      }
    } catch (e: any) {
      console.error("useOpenAITool network error:", e);
      setError("Network or server error");
    } finally {
      setLoading(false);
    }
  };

  return { callTool, loading, reply, error };
}