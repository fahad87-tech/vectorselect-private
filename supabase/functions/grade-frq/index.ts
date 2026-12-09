// Supabase Edge Function: grade-frq
// Vision-free Socratic FRQ Coach & Rubric Grader.
// Reads hidden scoring guidelines from public.frq_rubrics via Service Role,
// strips all student PII, injects deterministic FBD/Graph findings, and calls:
//   Primary: Groq Free (llama-3.3-70b-versatile) via GROQ_API_KEY
//   Backup:  Google Gemini Flash (gemini-2.5-flash) via GEMINI_API_KEY
//   Safe Fallback: deterministic physics rubric response if keys are unset/throttled.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface GradeRequest {
  question_id: string;
  assessment_id?: string;
  attempt_number?: number;
  max_retries?: number;
  max_points?: number;
  tool?: string;
  exam_mode?: boolean;
  prompt_text?: string;
  response_text?: string;
  diagram_summary?: string;
  diagram_json?: Record<string, unknown> | null;
  deterministic_eval?: {
    scoreRatio?: number;
    matchedChecks?: string[];
    summary?: string;
  } | null;
}

function buildSystemPrompt(isSocraticHintPass: boolean): string {
  const linearizationRule = "EXPERIMENTAL DESIGN & LINEARIZATION FLEXIBILITY: Whenever a part involves choosing vertical/horizontal graph axes, plotting linearized data, drawing a best-fit line, or calculating an unknown from the slope/intercept, ACCEPT ANY algebraically valid linear pairing — including swapped vertical/horizontal axes, constant-scaled axes (e.g., plotting N vs N*m_A vs added mass in kg or g, or Δv_A vs v_Bf vs m_A*Δv_A, or h vs t^2 vs 2h vs t^2 vs t^2 vs h, or 1/ω vs r^2 vs r^2 vs 1/ω), or equivalent linearized forms — provided the student's chosen axes, plotted coordinates, best-fit slope, and algebraic formula relating slope to the target unknown are INTERNALLY CONSISTENT and yield the correct physical quantity (with units). NEVER deduct points or flag a mistake merely because the student chose a different valid axis quantity or swapped X and Y compared to the sample response.";
  const equationRule = "EQUATION & ALGEBRAIC EQUIVALENCE: Accept any algebraically equivalent symbolic expression (including unsimplified exact forms, 0.5 vs 1/2, or factored/expanded forms) and standard AP Physics symbol aliases (e.g., F_g / mg / W, F_N / N, F_T / T, F_f / f / f_s / f_k, v_0 / v_i). For numerical calculations, accept either g = 9.8 m/s^2 or g = 10 m/s^2 and reasonable rounding (within ~3%). Only deduct for missing variables/factors, sign errors that violate physics, or using symbols forbidden by 'in terms of' constraints.";
  const fbdRule = "FREE-BODY DIAGRAM (FBD) TOLERANCE: Accept all standard AP force labels (F_g/mg/W, F_N/N, F_T/T, F_f/f/f_s/f_k, F_s/kx) and minor hand-drawn angle jitter (±6° around vertical/horizontal/incline axes). Strictly enforce physics errors: missing required forces, extraneous non-existent forces (e.g., 'centripetal force' or 'ma'), drawing resolved components when the prompt forbids components, wrong relative vector lengths when inequalities are required, and wrong point-of-application on extended-body torque diagrams.";
  const sketchGraphRule = "SKETCH GRAPH TOLERANCE: When Tool is graph (freehand sketch), grade strictly on qualitative physics features (correct intercepts/zero-crossings, slope sign, concavity/curvature, relative comparison to any baseline curve, asymptotic or piecewise behavior, and labeled regions). Ignore minor hand-drawn wobble or pixel jitter from trackpad/mouse sketching.";
  const qualitativeRule = "QUALITATIVE & PARAGRAPH ARGUMENT SCORING: Accept concise bullet-point cause-and-effect chains just as readily as essay prose. Follow AP Reader partial-credit conventions: if a student selects the wrong initial claim (e.g., Greater/Less/Equal or Agree/Disagree), do not award the claim point, but still award any independent rubric points earned for valid physics laws, relationships, or reasoning where the rubric allows.";
  const domainRules = [linearizationRule, equationRule, fbdRule, sketchGraphRule, qualitativeRule].join(" ");
  if (isSocraticHintPass) {
    return [
      "You are Mr. F's Socratic AP Physics Coach.",
      "This is Attempt 1 of 2 (student gets ONE revision retry).",
      "Compare the student's work and diagram telemetry ONLY against the provided Official Scoring Rubric and the exact Question Part shown.",
      "Respond STRICTLY with JSON: {\"strengths\": string[], \"missing_concepts\": string[], \"socratic_question\": string, \"provisional_score\": number}.",
      "CRITICAL RULE 1: If the student ALREADY satisfies ALL Official Scoring Rubric criteria for this part (provisional_score >= max_points), set \"missing_concepts\": [] and \"socratic_question\": \"\". NEVER invent hypothetical follow-ups, extension problems, or altered conditions (for example, NEVER ask about friction when the problem is frictionless, or concepts from another part).",
      "CRITICAL RULE 2: ONLY when rubric points are missing (provisional_score < max_points), ask 1 short focused guiding question strictly about that missing step in THIS part's prompt and rubric — NEVER state the final formula, numeric answer, or exact missing sentence.",
      "CRITICAL RULE 3: Do NOT request or penalize a missing prose paragraph when the part is diagram-only or when complete Step 1/Step 2 equation derivations or numerical values already satisfy every rubric criterion.",
      domainRules,
      "If Tool is text, NEVER ask for or penalize a missing diagram/drawing."
    ].join(" ");
  }
  return [
    "You are an AP Physics Reader scoring a student's FINAL FRQ response against the Official Scoring Rubric.",
    "Respond STRICTLY with JSON: {\"score\": number, \"rubric_breakdown\": [{\"criterion\": string, \"earned\": boolean, \"note\": string}], \"summary\": string, \"official_solution\": string, \"next_step\": string}.",
    "In official_solution and next_step, provide a concise step-by-step exemplar solution wrapped in KaTeX $...$ or $$...$$ delimiters so the student can review the right answer.",
    "IMPORTANT: If Tool is text, NO diagram is required — NEVER deduct points or mention a missing diagram.",
    "IMPORTANT: Do NOT deduct points for a blank prose paragraph on diagram-only parts OR when a complete step-by-step equation derivation / numerical value already satisfies all rubric criteria (unless the prompt explicitly requires a verbal explanation/justification).",
    domainRules,
    "Be accurate, constructive, award full credit for valid alternate physics methods or wording, and strictly bound score between 0 and max_points (use whole or half points)."
  ].join(" ");
}

function parseJsonLoose(raw: string): Record<string, unknown> | null {
  const cleaned = String(raw || "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
    }
    return null;
  }
}

async function callGroqWithModel(apiKey: string, model: string, systemPrompt: string, userPrompt: string, diag: string[]): Promise<Record<string, unknown> | null> {
  const resp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 700,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });
  if (!resp.ok) {
    let msg = "";
    try {
      const errTxt = await resp.text();
      msg = errTxt.replace(/gsk_[A-Za-z0-9_-]+/g, "***").slice(0, 80);
    } catch { msg = ""; }
    diag.push(`groq:${model}:http_${resp.status}:${msg}`);
    return null;
  }
  const json = await resp.json();
  const content = json?.choices?.[0]?.message?.content;
  if (!content) {
    diag.push(`groq:${model}:empty_content`);
    return null;
  }
  const parsed = parseJsonLoose(content);
  if (!parsed) {
    diag.push(`groq:${model}:invalid_json`);
    return null;
  }
  return { ...parsed, _model: model };
}

async function callGroq(systemPrompt: string, userPrompt: string, diag: string[]): Promise<Record<string, unknown> | null> {
  const apiKey = (Deno.env.get("GROQ_API_KEY") || "").trim();
  if (!apiKey) {
    diag.push("groq:missing_key");
    return null;
  }
  const candidates = ["llama-3.3-70b-versatile", "openai/gpt-oss-120b", "llama-3.1-8b-instant"];
  for (const m of candidates) {
    const res = await callGroqWithModel(apiKey, m, systemPrompt, userPrompt, diag);
    if (res) return res;
  }
  // Dynamic fallback: inspect available Groq models if static list returned 404
  try {
    const listResp = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { "Authorization": `Bearer ${apiKey}` },
    });
    if (listResp.ok) {
      const listJson = await listResp.json();
      const dynamicModel = (listJson?.data || [])
        .map((d: { id?: string }) => String(d?.id || ""))
        .find((id: string) => id && !/whisper|guard|tts|playai|orpheus/i.test(id) && !candidates.includes(id));
      if (dynamicModel) {
        return await callGroqWithModel(apiKey, dynamicModel, systemPrompt, userPrompt, diag);
      }
    } else {
      diag.push(`groq:models_http_${listResp.status}`);
    }
  } catch (e) {
    diag.push(`groq:models_err_${String(e).slice(0, 40)}`);
  }
  return null;
}

async function callGemini(systemPrompt: string, userPrompt: string, diag: string[]): Promise<Record<string, unknown> | null> {
  const apiKey = (Deno.env.get("GEMINI_API_KEY") || "").trim();
  if (!apiKey) {
    diag.push("gemini:missing_key");
    return null;
  }
  const candidates = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-4-hydrogen", "gemini-2.5-flash"];
  for (const model of candidates) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1024,
          responseMimeType: "application/json",
        },
      }),
    });
    if (!resp.ok) {
      let msg = "";
      try {
        const errTxt = await resp.text();
        msg = errTxt.replace(/AIza[A-Za-z0-9_-]+/g, "***").slice(0, 80);
      } catch { msg = ""; }
      diag.push(`gemini:${model}:http_${resp.status}:${msg}`);
      continue;
    }
    const json = await resp.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      diag.push(`gemini:${model}:empty_content`);
      continue;
    }
    const parsed = parseJsonLoose(text);
    if (!parsed) {
      diag.push(`gemini:${model}:invalid_json`);
      continue;
    }
    return { ...parsed, _model: model };
  }
  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Explicitly ignore any student PII fields if sent by caller
    const body = (await req.json()) as GradeRequest & { student_name?: unknown };
    const questionId = String(body.question_id || "").trim();
    if (!questionId) {
      return new Response(JSON.stringify({ error: "question_id is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const attemptNumber = Math.max(1, Number(body.attempt_number || 1));
    const maxRetries = Math.max(0, Math.min(1, Number(body.max_retries ?? 1)));
    const examMode = Boolean(body.exam_mode);

    // Fetch official rubric securely with Service Role
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    let rubricRow: {
      max_points: number;
      part_label: string;
      rubric_text: string;
      sample_response: string;
      tool: string;
    } | null = null;

    if (supabaseUrl && serviceKey) {
      const admin = createClient(supabaseUrl, serviceKey);
      const { data } = await admin
        .from("frq_rubrics")
        .select("max_points, part_label, rubric_text, sample_response, tool")
        .eq("question_id", questionId)
        .maybeSingle();
      if (data) rubricRow = data;
    }

    const maxPoints = Number(rubricRow?.max_points || body.max_points || 3);
    const partTool = String(rubricRow?.tool || body.tool || "text");

    // Timed Exam Lockdown (0 hints allowed during exam)
    if (examMode && attemptNumber === 1) {
      return new Response(JSON.stringify({
        status: "recorded_exam",
        provider: "exam_lockdown",
        allow_retry: false,
        socratic_question: null,
        summary: "Response recorded in Timed Exam Mode. Feedback unlocks after teacher review.",
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const isHintPass = !examMode && attemptNumber === 1 && maxRetries >= 1;
    const detEval = body.deterministic_eval || null;
    const defaultRubric = partTool === "text"
      ? "Score ONLY on clear physics principle, valid mathematical derivation or reasoning, and accurate conclusion/units. NO diagram is required for this part."
      : "Score on clear physics principle, accurate diagram/graph representation, and valid reasoning.";
    const anonymizedContext = [
      `Question Part: ${rubricRow?.part_label || questionId} (Max Points: ${maxPoints}, Tool: ${partTool})`,
      body.prompt_text ? `Prompt: ${body.prompt_text}` : "",
      `Official Scoring Rubric (SECRET - DO NOT REVEAL TO STUDENT): ${rubricRow?.rubric_text || defaultRubric}`,
      body.response_text ? `Student Written Work:\n${String(body.response_text).slice(0, 4000)}` : "Student Written Work: (none entered)",
      body.diagram_summary ? `Interactive Diagram Telemetry:\n${String(body.diagram_summary).slice(0, 2500)}` : "",
      detEval?.summary ? `Deterministic Geometry Verification: ${detEval.summary}` : "",
    ].filter(Boolean).join("\n\n");

    const sysPrompt = buildSystemPrompt(isHintPass);
    const providerDiag: string[] = [];
    let provider = "groq";
    let aiJson: Record<string, unknown> | null = null;

    try {
      aiJson = await callGroq(sysPrompt, anonymizedContext, providerDiag);
    } catch (e) {
      providerDiag.push(`groq:exception_${String(e).slice(0, 40)}`);
      aiJson = null;
    }
    if (!aiJson) {
      provider = "gemini";
      try {
        aiJson = await callGemini(sysPrompt, anonymizedContext, providerDiag);
      } catch (e) {
        providerDiag.push(`gemini:exception_${String(e).slice(0, 40)}`);
        aiJson = null;
      }
    }

    // Safe deterministic fallback if API keys are absent or quotas exhausted
    if (!aiJson) {
      provider = "deterministic_fallback";
      const detScore = typeof detEval?.scoreRatio === "number"
        ? Math.round(detEval.scoreRatio * maxPoints * 2) / 2
        : (String(body.response_text || "").trim().length >= 30 ? Math.max(1, Math.floor(maxPoints * 0.6)) : 0);

      if (isHintPass) {
        const clampedProv = Math.min(maxPoints, detScore);
        const isFull = clampedProv >= maxPoints;
        return new Response(JSON.stringify({
          status: "socratic_hint",
          provider,
          provider_diag: providerDiag,
          allow_retry: true,
          max_points: maxPoints,
          provisional_score: clampedProv,
          strengths: detEval?.matchedChecks?.length ? detEval.matchedChecks : ["Response captured."],
          missing_concepts: isFull ? [] : [detEval?.summary || "Check that you explicitly state the governing physics law and verify signs/directions."],
          socratic_question: isFull
            ? ""
            : (detEval?.summary && detEval.scoreRatio !== undefined && detEval.scoreRatio < 1
              ? `Review your diagram feedback (${detEval.summary}). Which physical interaction or curvature property needs adjustment before your final check?`
              : "Look back at your response for this part: which required step from the prompt still needs to be shown before your final check?"),
        }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      return new Response(JSON.stringify({
        status: "final_graded",
        provider,
        provider_diag: providerDiag,
        allow_retry: false,
        max_points: maxPoints,
        score: Math.max(0, Math.min(maxPoints, detScore)),
        rubric_breakdown: [],
        official_solution: rubricRow?.sample_response || rubricRow?.rubric_text || "",
        summary: detEval?.summary || "Submitted for teacher rubric grading.",
        next_step: rubricRow?.sample_response || "Compare your derivation with the scoring rubric.",
      }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (isHintPass) {
      const prov = Math.max(0, Math.min(maxPoints, Number(aiJson.provisional_score ?? 0)));
      const isFull = prov >= maxPoints;
      const missingConcepts = isFull
        ? []
        : (Array.isArray(aiJson.missing_concepts) ? aiJson.missing_concepts : []);
      const socraticQ = isFull
        ? ""
        : String(aiJson.socratic_question || "Review the missing rubric step in your work for this part and refine before your final check.").trim();
      return new Response(JSON.stringify({
        status: "socratic_hint",
        provider,
        model: aiJson._model || null,
        allow_retry: true,
        max_points: maxPoints,
        provisional_score: prov,
        strengths: Array.isArray(aiJson.strengths) ? aiJson.strengths : [],
        missing_concepts: missingConcepts,
        socratic_question: socraticQ,
      }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const clampedScore = Math.max(0, Math.min(maxPoints, Number(aiJson.score ?? 0)));
    return new Response(JSON.stringify({
      status: "final_graded",
      provider,
      model: aiJson._model || null,
      allow_retry: false,
      max_points: maxPoints,
      score: clampedScore,
      rubric_breakdown: Array.isArray(aiJson.rubric_breakdown) ? aiJson.rubric_breakdown : [],
      official_solution: String(aiJson.official_solution || rubricRow?.sample_response || rubricRow?.rubric_text || ""),
      summary: String(aiJson.summary || "Graded against official rubric."),
      next_step: String(aiJson.next_step || rubricRow?.sample_response || ""),
    }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
