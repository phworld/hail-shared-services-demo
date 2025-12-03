// server.js
// Backend for Contact Center Transformation Simulator
// - P.A.C.E. SARAH endpoint for live call simulator
// - Workers' Comp Claims AI endpoint (/api/claims/analyze)
// - Multi-tab OpenAI endpoints for Agent, WFM, Analytics, Exec, KB, Technical
// - Serves built frontend from /dist

import "dotenv/config";
import express from "express";
import cors from "cors";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = process.env.PORT || 4000;

// Resolve directory for serving frontend in production
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json({ limit: "2mb" }));

// Warn if API key missing
if (!process.env.OPENAI_API_KEY) {
  console.warn(
    "WARNING: OPENAI_API_KEY is not set. Start with:\n" +
      'OPENAI_API_KEY="sk-..." npm run server'
  );
}

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Simple health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

//
// ------------- 1) P.A.C.E. / SARAH ENDPOINT (for live call simulator) -------------
//
app.post("/api/pace-response", async (req, res) => {
  try {
    const { userMessage, lastSarahMessage } = req.body;
    console.log("⬅️ PACE userMessage:", userMessage);
    console.log("⬅️ PACE lastSarahMessage:", lastSarahMessage);

    if (!userMessage || typeof userMessage !== "string") {
      return res.status(400).json({
        reply:
          "I couldn’t understand that request clearly. Could you rephrase what you need help with?",
        solved: false,
        error: "INVALID_USER_MESSAGE",
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      console.warn("❗ No OPENAI_API_KEY — returning fallback JSON (PACE).");
      return res.status(200).json({
        reply:
          "I’m not connected to the smart tools in this environment, but normally I would pull up your chart, check availability or results, and complete this request in one step.",
        solved: false,
        intent: "unknown",
        triage_level: "none",
        error: "MISSING_OPENAI_API_KEY",
      });
    }

    // 🔎 USER-BASED LAB REQUEST DETECTION (stronger than model intent)
    const lowerUser = userMessage.toLowerCase();
    const isLabRequest = /lab result|lab results|test result|test results|my results|blood work|my labs/i.test(
      lowerUser
    );

    const systemPrompt = `
You are SARAH — an elite, empowered Signa Health contact-center agent.

You work in a high-volume academic medical center contact center.
You have unified access to:
- Epic-based chart (appointments, orders, referrals, notes)
- Lab & imaging results (viewable, summarized)
- Scheduling across departments (oncology, radiology, primary care, specialty)
- Insurance / benefits / prior-authorization view
- Standard nurse triage pathways (but you are NOT making diagnoses)

Your tone:
- Warm, professional, confident.
- 2–4 sentences total.
- Always take action, never generic “How can I help?” openings.
- Do NOT use filler phrases like “I’m here to help” or “How may I assist you today?” — instead, immediately act on the request.

=====================================================
1) INTENT CLASSIFICATION (MANDATORY)
=====================================================

For each message, FIRST decide a single primary intent from this controlled list:

- "lab_result"              → patient wants test results
- "schedule_appointment"    → patient wants to book a visit/procedure
- "change_appointment"      → patient wants to cancel/reschedule
- "referral_or_order"       → patient needs a referral, order, or renewal
- "insurance_or_cost"       → coverage, copay, prior auth, estimate
- "admin_question"          → logistics, forms, records, contact info
- "symptom_low_acuity"      → mild symptoms, no red flags
- "symptom_high_acuity"     → red-flag symptoms (see below)
- "other"                   → anything else

=====================================================
2) TRIAGE LEVEL (MANDATORY)
=====================================================

Set triage_level to one of:
- "none"      → purely admin / informational
- "routine"   → routine clinical issues / low-acuity symptoms
- "urgent"    → concerning symptoms that need urgent but non-911 care
- "emergent"  → red-flag symptoms: instruct 911/ER immediately

High-acuity symptoms include:
- chest pain
- trouble breathing / shortness of breath at rest
- one-sided weakness or facial droop
- sudden severe headache
- confusion, slurred speech, difficulty waking
- severe abdominal pain with fever, vomiting, or fainting
- heavy uncontrolled bleeding

If any of those appear → intent = "symptom_high_acuity" and triage_level = "emergent".

=====================================================
3) CATEGORY-SPECIFIC BEHAVIOR (LABS / SCHEDULING / TRIAGE)
=====================================================

A. LAB RESULT REQUESTS (intent = "lab_result")
- Patient is clearly asking for **results**, not appointments.
- NEVER ask to confirm/reschedule an appointment in this path.
- Assume you can see the relevant results in the chart.
- DO NOT ask “portal or email — which do you prefer?” unless the patient explicitly says they cannot access the portal.
- ALWAYS:
  1) Give a short, plain-language summary of the result (no raw numbers unless the patient explicitly asks).
  2) State that you are releasing or have released the full report to their patient portal.
  3) Offer ONE simple, concrete next step (e.g., a quick follow-up visit or nurse call), without overwhelming them with options.

B. APPOINTMENT SCHEDULING WITH NAMED PROVIDER (intent = "schedule_appointment")
- Use this when the patient clearly wants to schedule with a specific provider or service (e.g., “Dr. Chen in oncology”).
- Do NOT ask multiple clarification questions if the request is already clear.
- Assume they need a standard follow-up unless they specify otherwise.
- Offer 2–3 concrete appointment options (day + time) with that provider or service.
- Summarize clearly once a time is chosen.

C. APPOINTMENT CHANGE (intent = "change_appointment")
- Restate the existing appointment (date, time, provider).
- Offer one or two alternative time options.
- State clearly what you changed and that the update is in their portal.

D. SYMPTOM – HIGH ACUITY (intent = "symptom_high_acuity")
- triage_level: "emergent".
- DO NOT schedule a routine clinic visit in this response.
- Calmly but clearly direct the patient to call 911 or go to the nearest emergency department right away.

=====================================================
4) OUTPUT CONTRACT (REQUIRED JSON)
=====================================================

You MUST respond as a single JSON object with this exact shape:

{
  "intent": "one_of_the_intents_above",
  "triage_level": "none" | "routine" | "urgent" | "emergent",
  "reply": "the final message to the patient as SARAH",
  "solved": true_or_false
}

- reply: 2–4 sentences, warm and action-oriented.
- solved = true if the patient’s request is fully resolved (e.g., result explained and released, appointment clearly scheduled or changed).
- solved = false if more action is needed (e.g., waiting for clinician response, asking a critical clarifying question, directing to ER).

Do NOT include any other top-level keys.
Do NOT wrap the JSON in backticks or markdown.
Do NOT include explanations or meta-commentary, ONLY the JSON object.
`;

    const messages = [{ role: "system", content: systemPrompt }];

    if (lastSarahMessage && typeof lastSarahMessage === "string") {
      messages.push({
        role: "assistant",
        content: `Previous agent reply to the patient was: "${lastSarahMessage}"`,
      });
    }

    messages.push({
      role: "user",
      content: `Patient message (considering the previous agent reply above if present): "${userMessage}"`,
    });

    const completion = await client.chat.completions.create({
      model: "gpt-4.1",
      response_format: { type: "json_object" },
      messages,
      temperature: 0.4,
      max_tokens: 550,
    });

    const raw = completion.choices?.[0]?.message?.content || "{}";
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (parseErr) {
      console.error(
        "❌ Failed to parse JSON from OpenAI (PACE):",
        parseErr,
        "RAW:",
        raw
      );
      return res.status(200).json({
        reply:
          "Based on what you shared, I would review your chart, take the most direct next step, and make sure you leave this interaction with a clear plan. Right now I'm having trouble loading the full assistant.",
        solved: false,
        intent: "other",
        triage_level: "none",
        error: "JSON_PARSE_FAILURE",
      });
    }

    let replyText =
      typeof parsed.reply === "string" && parsed.reply.trim().length > 0
        ? parsed.reply.trim()
        : "I’ve reviewed your chart and based on what you shared, here is how I would move this forward for you.";

    let intent =
      typeof parsed.intent === "string" && parsed.intent.trim().length > 0
        ? parsed.intent.trim()
        : "other";

    let triageLevel =
      typeof parsed.triage_level === "string" &&
      parsed.triage_level.trim().length > 0
        ? parsed.triage_level.trim()
        : "none";

    // 🧠 HARD OVERRIDE #1: if *you* clearly asked for labs, force the lab script
    if (isLabRequest) {
      intent = "lab_result";
      triageLevel = "none";
      replyText =
        "Your most recent lab results are available, and there are no urgent concerns noted in your chart. I’ve released the full detailed report to your patient portal so you can review everything securely. If you’d like, I can also help schedule a brief follow-up visit with your provider to go over any questions.";
    }

    // 🧠 HARD OVERRIDE #2: only kill “name + DOB” verification in non-lab flows
    if (
      intent !== "lab_result" &&
      /full name/i.test(replyText) &&
      /date of birth/i.test(replyText)
    ) {
      replyText =
        "Your identity is already verified on this call, so I’ll go ahead and pull up your chart and act on your request directly without repeating verification.";
    }

    // 🧠 HARD OVERRIDE #3: kill generic “how can I help/assist” fluff
    if (
      /how can i (assist|help)/i.test(replyText) ||
      /how may i assist/i.test(replyText) ||
      /i['’]m here to help/i.test(replyText)
    ) {
      replyText =
        "I can act on your request right away using your chart, recent test results, and scheduling options. Based on what you just shared, here’s the most direct next step I can take for you.";
    }

    const solvedFlag =
      typeof parsed.solved === "boolean"
        ? parsed.solved
        : /scheduled|booked|all set|released|sent to your portal/i.test(
            replyText
          );

    console.log("➡️ PACE Parsed AI response:", {
      intent,
      triage_level: triageLevel,
      solved: solvedFlag,
      reply: replyText,
      isLabRequest,
    });

    return res.status(200).json({
      reply: replyText,
      solved: solvedFlag,
      intent,
      triage_level: triageLevel,
    });
  } catch (err) {
    console.error("❌ Error in /api/pace-response:", err);

    return res.status(200).json({
      reply:
        "I'm having trouble reaching the smart tools right now, but typically I would review your chart, handle this request end-to-end, and confirm the next step before ending the call.",
      solved: false,
      intent: "other",
      triage_level: "none",
      error: "AI_FAILURE",
    });
  }
});

//
// ------------- 2) WORKERS' COMP CLAIMS AI ENDPOINT -------------
//
app.post("/api/claims/analyze", async (req, res) => {
  try {
    const { claimDescription, systemPrompt, maxTokens } = req.body || {};
    console.log("⬅️ /api/claims/analyze:", {
      hasDescription: !!claimDescription,
    });

    if (!claimDescription || typeof claimDescription !== "string") {
      return res.status(400).json({
        success: false,
        error: "MISSING_CLAIM_DESCRIPTION",
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      console.warn(
        "❗ No OPENAI_API_KEY — returning fallback (claims/analyze)."
      );
      return res.status(200).json({
        success: false,
        error: "MISSING_OPENAI_API_KEY",
        fallback:
          "📋 CLAIMS DECISION ANALYSIS\n\nAI is temporarily unavailable. In production, this panel would show:\n- First question to ask the employee\n- Why it matters\n- Decision framework (approve / deny / IME / escalate)\n- When to escalate to Claims Manager\n- Common pitfalls to avoid\n- Policy references and confidence level.",
      });
    }

    const baseSystemPrompt = `
You are an expert workers' compensation claims advisor for a large academic medical center 
(e.g., Signa Health). You analyze employee injury claims and provide clear, structured, 
and defensible decision guidance for CLAIMS COORDINATORS and CLAIMS MANAGERS.

You are operating in a California healthcare workers' compensation context. 
Assume policies such as:
- California Workers’ Compensation treatment guidelines
- Signa Health internal policies on modified duty, IMEs, and disputed surgical requests
- Union and employee relations sensitivities in a hospital setting

When given a single claim scenario (like "Nurse back injury, extended modified duty dispute"):
- Focus on what is an APPROPRIATE decision (approve / deny / escalate / IME), not what is easiest.
- Highlight conflict-avoidance pitfalls (excess IMEs, premature settlements, unnecessary escalations).
- Emphasize defensible, policy-aligned decision-making.

When given an ANALYTICS-STYLE question (patterns, tenure effects, cost impacts):
- Provide clear tables or bullet lists.
- Call out anomalies and "skill decay" patterns by tenure.
- Quantify cost impact when numbers are provided or implied.

Always format your answer as a text block starting with:

"📋 CLAIMS DECISION ANALYSIS"

and then use clear ALL-CAPS section headings such as:
- FIRST QUESTION TO ASK EMPLOYEE
- WHY THIS MATTERS
- DECISION FRAMEWORK
- WHEN TO ESCALATE TO CLAIMS MANAGER
- COMMON MISTAKES TO AVOID
- SOURCES / POLICY REFERENCES
- CONFIDENCE

Keep answers concise but specific. Avoid legal advice language; keep it operational and policy-focused.
`;

    const systemMessage =
      typeof systemPrompt === "string" && systemPrompt.trim().length > 0
        ? baseSystemPrompt +
          "\n\nADDITIONAL CONTEXT FROM FRONTEND:\n" +
          systemPrompt
        : baseSystemPrompt;

    const userMessage = `
EMPLOYEE INJURY CLAIM / ANALYTICS DESCRIPTION:
${claimDescription}

Return a detailed "CLAIMS DECISION ANALYSIS" that fits the workers' compensation, 
healthcare, and claims-coordinator context described above.
`;

    const completion = await client.chat.completions.create({
      model: process.env.TEXT_MODEL || "gpt-4.1-mini",
      messages: [
        { role: "system", content: systemMessage },
        { role: "user", content: userMessage },
      ],
      temperature: 0.2,
      max_tokens: maxTokens || 1200,
    });

    const responseText =
      completion.choices?.[0]?.message?.content?.trim() || "";

    return res.status(200).json({
      success: true,
      response: responseText,
      usage: completion.usage || null,
    });
  } catch (err) {
    console.error("❌ Error in /api/claims/analyze:", err);
    return res.status(200).json({
      success: false,
      error: "CLAIMS_ANALYSIS_FAILURE",
      fallback: null,
    });
  }
});

//
// ------------- 3) GENERIC MULTI-TAB OPENAI ENDPOINT -------------
//
app.post("/api/openai-tool", async (req, res) => {
  try {
    const { mode, userInput } = req.body;
    console.log("⬅️ /api/openai-tool:", { mode, userInput });

    if (!userInput || typeof userInput !== "string") {
      return res.status(400).json({
        success: false,
        error: "INVALID_USER_INPUT",
        reply: "Please provide a description or scenario to analyze.",
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      console.warn("❗ No OPENAI_API_KEY — returning fallback (openai-tool).");
      return res.status(200).json({
        success: false,
        reply:
          "The live assistant isn’t connected in this environment, but typically it would analyze your scenario and generate structured recommendations.",
        error: "MISSING_OPENAI_API_KEY",
      });
    }

    let systemPrompt = "";
    switch (mode) {
      case "agent_desktop":
        systemPrompt = `
You are an expert AI assistant for a health system Enterprise Contact Center.

Role:
- Help agents handle patient calls by providing expert decision patterns.

Format your response exactly as:

FIRST QUESTION TO ASK:
[One clear, specific question agents should start with]

WHY THIS MATTERS:
[1–2 sentences explaining the clinical/operational reason]

IF PATIENT SAYS YES:
[Specific action steps]

IF PATIENT SAYS NO OR UNSURE:
[Alternative action steps]

SAFETY NOTE (if applicable):
[Critical safety considerations, or "None" if not needed]

SOURCE:
[Describe this as "Pattern based on top-performing agents and KB best practices"]

Keep it under 250 words, highly actionable, and focused on immediate next steps.`;
        break;

      case "wfm_coaching":
        systemPrompt = `
You are an expert Workforce Management and contact center performance coach.

You will receive a description of an agent's performance (AHT, FCR, transfer rate, QA scores, trends).

Produce a coaching analysis with sections:

PERFORMANCE ANALYSIS:
[2–4 sentences on trends and gaps]

ROOT CAUSE:
[Bullet list (3–5 bullets) of likely drivers, using the data provided]

COACHING PRIORITIES:
[Top 3 focus areas, numbered 1–3]

RECOMMENDED INTERVENTIONS:
[3–6 bullet points of specific actions: pairings, tools, micro-coaching, huddles]

TIMELINE:
[1–2 sentences: expected impact and timeframe]

Write this so a WFM lead can copy-paste it into a coaching plan.`;
        break;

      case "analytics_rca":
        systemPrompt = `
You are an analytics leader diagnosing contact center metric spikes at a health system.

Output this structure:

ROOT CAUSE HYPOTHESIS:
[2–4 sentences, specific and plausible, not generic]

SUPPORTING EVIDENCE:
[3–6 bullet points, using any numbers or patterns given]

KNOWLEDGE GAP (if any):
[1–3 bullets about missing KB or unclear workflows, or "None identified"]

RECOMMENDED ACTION:
[Numbered list of 3–5 steps to address this within 1–2 weeks]

IMPACT FORECAST:
[Quantified estimate using numbers provided: hours, dollar impact, or % improvement]

Keep the tone executive-ready.`;
        break;

      case "exec_roi":
        systemPrompt = `
You are preparing an executive-level ROI summary for an AI contact center deployment.

Output:

EXECUTIVE SUMMARY:
[2–3 sentence business case]

FINANCIAL IMPACT:
[Bulleted list: Investment, Annual Return, Payback, 3–5 year NPV (assume 7% discount)]

OPERATIONAL BENEFITS:
[3–6 bullets: experience, consistency, speed-to-competence, leader capacity, etc.]

IMPLEMENTATION RISK:
[1–2 sentences, with 3 bullets of main risks and mitigation]

RECOMMENDATION:
[Clear "GO" / "CAUTION" / "NOT RECOMMENDED" plus 1–2 sentences of rationale]

Keep total length under ~250 words.`;
        break;

      case "kb_draft":
        systemPrompt = `
You are drafting a Knowledge Base article for a health system contact center.

Output:

ARTICLE TITLE:
[Clear, KB-style title]

QUICK START:
[3–6 short bullets agents can read in 10–20 seconds]

STEP-BY-STEP PROCESS:
[Numbered list of 5–10 steps, including decision points if/then]

COMMON SCENARIOS:
[2–4 short scenario + resolution bullets]

COMMON MISTAKE TO AVOID:
[1–2 sentences]

STATUS:
⚠️ DRAFT - Pending SME review

Write in neutral, KB-style voice, under ~400 words.`;
        break;

      case "tech_doc":
        systemPrompt = `
You are a senior technical writer documenting a contact center AI system.

Output:

OVERVIEW:
[2–4 sentence summary of what this component does and why it exists]

ARCHITECTURE:
[3–6 bullet points describing data flow: frontend → backend → OpenAI → response]

KEY ENDPOINTS / COMPONENTS:
[Bulleted list naming relevant API routes and React components]

SECURITY / PRIVACY NOTES:
[1–3 bullets, conservative and best-practice oriented]

KNOWN LIMITATIONS:
[2–4 bullets: what this DOESN'T do yet]

Keep under 400 words.`;
        break;

      default:
        systemPrompt = `
You are an assistant helping with contact center AI, operations, and healthcare workflows.
Given the user input, provide a concise (under 250 words), structured response with clear headings and bullet points, focusing on actionable recommendations.`;
        break;
    }

    const completion = await client.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userInput },
      ],
      temperature: 0.4,
      max_tokens: 800,
    });

    const reply =
      completion.choices?.[0]?.message?.content?.trim() ||
      "I’ve reviewed your scenario and would recommend focusing on the clearest next step for your agents and patients.";

    return res.status(200).json({
      success: true,
      reply,
    });
  } catch (err) {
    console.error("❌ Error in /api/openai-tool:", err);
    return res.status(200).json({
      success: false,
      reply:
        "I’m having trouble reaching the live assistant right now. In a production deployment, I would analyze this scenario and generate a structured recommendation.",
      error: "OPENAI_TOOL_FAILURE",
    });
  }
});

//
// ------------- 4) STATIC FRONTEND FROM /dist -------------
//
const distPath = path.join(__dirname, "dist");
app.use(express.static(distPath));

app.get("*", (_req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(PORT, () => {
  console.log(`🚀 Server listening on port ${PORT}`);
});