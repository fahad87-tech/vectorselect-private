// Supabase Edge Function: student-auth
// Zero-Email Roster-Gated Student Auth + Teacher Password Reset + "My Past Work" Portfolio.
// - Checks private public.student_roster with Service Role.
// - First-time rostered students create their own password (no SMTP / no emails needed).
// - Returning students sign in with School Email (or Student ID) + Password.
// - Authenticated teachers can reset/change any student's password from Teacher Hub.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SCHOOL_DOMAIN = "hd.kaiwenacademy.cn";
const PORTAL_CONFIG_EMAIL = "__portal_config__@vectorselect.local";

function normalizeEmail(raw: unknown): string {
  const s = String(raw || "").trim().toLowerCase();
  if (!s) return "";
  if (!s.includes("@") && /^[a-z0-9._-]{2,32}$/.test(s)) {
    return `${s}@${SCHOOL_DOMAIN}`;
  }
  return s;
}

function jsonResp(payload: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function normalizeMcqAnswer(raw: unknown): string {
  return String(raw || "")
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .sort()
    .join(",");
}

async function fetchAnswerKeyList(
  admin: ReturnType<typeof createClient>,
  assessmentId: string
): Promise<Array<Record<string, unknown>>> {
  const id = String(assessmentId || "").trim();
  if (!id) return [];
  let { data } = await admin
    .from("answer_keys")
    .select("keys")
    .eq("assessment_id", id)
    .maybeSingle();
  if (!data && id !== id.toLowerCase()) {
    const res = await admin
      .from("answer_keys")
      .select("keys")
      .eq("assessment_id", id.toLowerCase())
      .maybeSingle();
    data = res.data;
  }
  return data && Array.isArray(data.keys) ? (data.keys as Array<Record<string, unknown>>) : [];
}

function buildStudentNameVariants(rosterRow: { english_name?: string | null; aliases?: unknown[] | null }): Set<string> {
  const nameVariants = new Set<string>();
  const addName = (n: unknown) => {
    const clean = String(n || "").trim().toLowerCase();
    if (clean) nameVariants.add(clean);
  };
  addName(rosterRow.english_name);
  if (Array.isArray(rosterRow.aliases)) {
    rosterRow.aliases.forEach(addName);
  }
  const firstWord = String(rosterRow.english_name || "").trim().split(/\s+/)[0];
  if (firstWord && firstWord.length >= 3) addName(firstWord);
  return nameVariants;
}

function rowMatchesRosterStudent(
  row: { student_email?: string | null; student_name?: string | null },
  callerEmail: string,
  nameVariants: Set<string>
): boolean {
  if (row.student_email && normalizeEmail(row.student_email) === callerEmail) return true;
  const n = String(row.student_name || "").trim().toLowerCase();
  return Boolean(n && nameVariants.has(n));
}

async function findAuthUserByEmail(
  admin: ReturnType<typeof createClient>,
  email: string
): Promise<{ id: string; email?: string } | null> {
  const target = normalizeEmail(email);
  let page = 1;
  while (page <= 10) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error || !data?.users?.length) return null;
    const hit = data.users.find((u) => normalizeEmail(u.email) === target);
    if (hit) return { id: hit.id, email: hit.email };
    if (data.users.length < 200) return null;
    page++;
  }
  return null;
}

async function isAuthorizedTeacher(
  req: Request,
  body: Record<string, unknown>,
  admin: ReturnType<typeof createClient>
): Promise<boolean> {
  // 1. Check Supabase Auth JWT for a non-student teacher account
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (token) {
    try {
      const { data } = await admin.auth.getUser(token);
      const email = normalizeEmail(data?.user?.email);
      if (email && !email.endsWith(`@${SCHOOL_DOMAIN}`)) {
        return true;
      }
    } catch (_) {}
  }
  // 2. Optional env-only server passcode fallback (only if TEACHER_PASSCODE secret is explicitly set)
  const expectedPin = String(Deno.env.get("TEACHER_PASSCODE") || "").trim();
  const givenPin = String(body.teacher_passcode || "").trim();
  return Boolean(expectedPin && givenPin && givenPin === expectedPin);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    if (!supabaseUrl || !serviceKey) {
      return jsonResp({ error: "Server auth configuration missing." }, 500);
    }

    const admin = createClient(supabaseUrl, serviceKey);
    const body = await req.json().catch(() => ({} as Record<string, unknown>));
    const action = String(body.action || "check_roster").trim();

    // 0. Public portal config check: is student roster login currently required? (Default: true)
    if (action === "portal_config") {
      const { data: cfgRow } = await admin
        .from("student_roster")
        .select("is_active")
        .eq("email", PORTAL_CONFIG_EMAIL)
        .maybeSingle();
      const requireLogin = cfgRow ? cfgRow.is_active !== false : true;
      return jsonResp({ require_student_login: requireLogin }, 200);
    }

    // 1. Pre-login roster allowlist check + whether student already has a password
    if (action === "check_roster") {
      const email = normalizeEmail(body.email);
      if (!email || !email.includes("@") || email === PORTAL_CONFIG_EMAIL) {
        return jsonResp({ allowed: false, message: "Please enter your school email address (or Student ID)." }, 200);
      }
      const { data: row, error } = await admin
        .from("student_roster")
        .select("email, english_name, class_name, is_active")
        .ilike("email", email)
        .maybeSingle();

      if (error) {
        return jsonResp({ allowed: false, message: "Could not verify roster right now. Please try again." }, 500);
      }
      if (!row || row.is_active !== true) {
        return jsonResp({
          allowed: false,
          message: "This email is not on Mr. F's active AP Physics roster. Ask Mr. F to add you in Teacher Hub.",
        }, 200);
      }

      const existingAuth = await findAuthUserByEmail(admin, row.email);
      return jsonResp({
        allowed: true,
        has_password: Boolean(existingAuth),
        student: {
          email: row.email,
          english_name: row.english_name,
          class_name: row.class_name,
        },
      }, 200);
    }

    // 2. First-time password setup for an active rostered student (only allowed if no account exists yet)
    if (action === "first_time_setup") {
      const email = normalizeEmail(body.email);
      const password = String(body.password || "");
      if (!email || !email.includes("@")) {
        return jsonResp({ success: false, error: "Valid school email is required." }, 400);
      }
      if (password.length < 6) {
        return jsonResp({ success: false, error: "Password must be at least 6 characters." }, 400);
      }

      const { data: row, error } = await admin
        .from("student_roster")
        .select("email, english_name, class_name, is_active")
        .ilike("email", email)
        .maybeSingle();

      if (error || !row || row.is_active !== true) {
        return jsonResp({ success: false, error: "This email is not on Mr. F's active AP Physics roster." }, 403);
      }

      const existingAuth = await findAuthUserByEmail(admin, row.email);
      if (existingAuth) {
        return jsonResp({
          success: false,
          error: "A password is already set for this account. Enter your password to sign in, or ask Mr. F to reset it.",
        }, 409);
      }

      const { error: createErr } = await admin.auth.admin.createUser({
        email: row.email,
        password,
        email_confirm: true,
        user_metadata: {
          english_name: row.english_name,
          class_name: row.class_name,
          role: "student",
        },
      });
      if (createErr) {
        return jsonResp({ success: false, error: createErr.message || "Could not create account." }, 500);
      }

      return jsonResp({
        success: true,
        student: {
          email: row.email,
          english_name: row.english_name,
          class_name: row.class_name,
        },
      }, 200);
    }

    // 3. Teacher-only Roster Management & Password Reset (works with Supabase Teacher Login OR Teacher Passcode)
    if (action.startsWith("teacher_")) {
      const okTeacher = await isAuthorizedTeacher(req, body, admin);
      if (!okTeacher) {
        return jsonResp({ success: false, error: "Teacher authorization required." }, 403);
      }

      if (action === "teacher_list_roster") {
        const { data, error } = await admin
          .from("student_roster")
          .select("*")
          .order("class_name", { ascending: true })
          .order("english_name", { ascending: true });
        if (error) return jsonResp({ success: false, error: error.message }, 500);
        const allRows = data || [];
        const cfgRow = allRows.find((r) => r.email === PORTAL_CONFIG_EMAIL || r.class_name === "__CONFIG__");
        const studentRows = allRows.filter((r) => r.email !== PORTAL_CONFIG_EMAIL && r.class_name !== "__CONFIG__");
        return jsonResp({
          success: true,
          rows: studentRows,
          require_student_login: cfgRow ? cfgRow.is_active !== false : true,
        }, 200);
      }

      if (action === "teacher_set_portal_config") {
        const requireLogin = Boolean(body.require_student_login);
        const { error } = await admin
          .from("student_roster")
          .upsert([{
            email: PORTAL_CONFIG_EMAIL,
            english_name: "Portal Auth Config",
            class_name: "__CONFIG__",
            aliases: [],
            is_active: requireLogin,
          }], { onConflict: "email" });
        if (error) return jsonResp({ success: false, error: error.message }, 500);
        return jsonResp({ success: true, require_student_login: requireLogin }, 200);
      }

      if (action === "teacher_upsert_student") {
        const cleanEmail = normalizeEmail(body.email);
        const cleanName = String(body.english_name || "").trim();
        const cleanClass = String(body.class_name || "AP Physics 1").trim();
        if (!cleanEmail || !cleanEmail.includes("@") || !cleanName || cleanEmail === PORTAL_CONFIG_EMAIL) {
          return jsonResp({ success: false, error: "Valid school email and English name are required." }, 400);
        }
        const aliasArr = Array.isArray(body.aliases)
          ? body.aliases.map((s: unknown) => String(s || "").trim()).filter(Boolean)
          : String(body.aliases || "").split(",").map((s) => s.trim()).filter(Boolean);
        const firstWord = cleanName.split(/\s+/)[0];
        if (firstWord && !aliasArr.some((a: string) => a.toLowerCase() === firstWord.toLowerCase())) {
          aliasArr.push(firstWord);
        }
        const { data, error } = await admin
          .from("student_roster")
          .upsert([{
            email: cleanEmail,
            english_name: cleanName,
            class_name: cleanClass,
            aliases: aliasArr,
            is_active: body.is_active !== false,
          }], { onConflict: "email" })
          .select()
          .maybeSingle();
        if (error) return jsonResp({ success: false, error: error.message }, 500);
        return jsonResp({ success: true, row: data }, 200);
      }

      if (action === "teacher_toggle_student") {
        const id = String(body.id || "").trim();
        if (!id) return jsonResp({ success: false, error: "Student id is required." }, 400);
        const { data, error } = await admin
          .from("student_roster")
          .update({ is_active: Boolean(body.is_active) })
          .eq("id", id)
          .select()
          .maybeSingle();
        if (error) return jsonResp({ success: false, error: error.message }, 500);
        return jsonResp({ success: true, row: data }, 200);
      }

      if (action === "teacher_delete_student") {
        const id = String(body.id || "").trim();
        if (!id) return jsonResp({ success: false, error: "Student id is required." }, 400);
        const { error } = await admin
          .from("student_roster")
          .delete()
          .eq("id", id);
        if (error) return jsonResp({ success: false, error: error.message }, 500);
        return jsonResp({ success: true }, 200);
      }

      if (action === "teacher_reset_password") {
        const targetEmail = normalizeEmail(body.email);
        const newPassword = String(body.new_password || "").trim();
        if (!targetEmail || !targetEmail.includes("@")) {
          return jsonResp({ success: false, error: "Student email is required." }, 400);
        }
        if (newPassword && newPassword.length < 6) {
          return jsonResp({ success: false, error: "New password must be at least 6 characters (or leave blank to let student set a new one)." }, 400);
        }

        const { data: targetRow } = await admin
          .from("student_roster")
          .select("email, english_name, class_name")
          .ilike("email", targetEmail)
          .maybeSingle();

        const existingAuth = await findAuthUserByEmail(admin, targetEmail);
        if (newPassword) {
          if (existingAuth) {
            const { error: updErr } = await admin.auth.admin.updateUserById(existingAuth.id, {
              password: newPassword,
              email_confirm: true,
            });
            if (updErr) return jsonResp({ success: false, error: updErr.message }, 500);
          } else {
            const { error: crtErr } = await admin.auth.admin.createUser({
              email: targetRow?.email || targetEmail,
              password: newPassword,
              email_confirm: true,
              user_metadata: {
                english_name: targetRow?.english_name || "",
                class_name: targetRow?.class_name || "",
                role: "student",
              },
            });
            if (crtErr) return jsonResp({ success: false, error: crtErr.message }, 500);
          }
          return jsonResp({ success: true, mode: "set_new_password" }, 200);
        } else {
          if (existingAuth) {
            const { error: delErr } = await admin.auth.admin.deleteUser(existingAuth.id);
            if (delErr) return jsonResp({ success: false, error: delErr.message }, 500);
          }
          return jsonResp({ success: true, mode: "cleared_for_student_reset" }, 200);
        }
      }

      if (action === "teacher_get_answer_keys") {
        const assessmentId = String(body.assessment_id || "").trim();
        if (!assessmentId) {
          return jsonResp({ success: false, error: "assessment_id is required." }, 400);
        }
        const keys = await fetchAnswerKeyList(admin, assessmentId);
        return jsonResp({ success: true, keys }, 200);
      }

      return jsonResp({ success: false, error: `Unknown teacher action: ${action}` }, 400);
    }

    // 3b. Server-side single-question MCQ check (supports both signed-in and open-code students, strictly gated by assignment reveal rules)
    if (action === "check_mcq_question") {
      const joinCode = String(body.join_code || "").trim().toUpperCase();
      if (!joinCode) {
        return jsonResp({ success: false, error: "join_code is required." }, 400);
      }
      const { data: asgn, error: asgnErr } = await admin
        .from("active_assignments")
        .select("assessment_id, quiz_mode, show_answer_timing, game_mode, answer_revealed, current_question_index, revealed_answer, is_active")
        .eq("join_code", joinCode)
        .maybeSingle();
      if (asgnErr || !asgn) {
        return jsonResp({ success: false, error: "Assignment not found." }, 404);
      }

      const questionId = String(body.question_id || "").trim();
      const questionNumber = body.question_number !== undefined && body.question_number !== null
        ? Number(body.question_number)
        : NaN;
      const questionIndex = body.question_index !== undefined && body.question_index !== null
        ? Number(body.question_index)
        : NaN;

      if (asgn.quiz_mode === "teacher_led") {
        const idxMatches = !Number.isFinite(questionIndex)
          || Number(questionIndex) === Number(asgn.current_question_index)
          || Boolean(asgn.revealed_answer);
        if (asgn.answer_revealed !== true || !idxMatches) {
          return jsonResp({ success: false, error: "Answer has not been revealed by the instructor yet." }, 403);
        }
      } else {
        const allowPerQ = asgn.show_answer_timing === "per_question"
          || (Boolean(asgn.game_mode) && asgn.game_mode !== "classic");
        const selectedRaw = String(body.selected_answer || "").trim();
        if (!allowPerQ || !selectedRaw) {
          return jsonResp({ success: false, error: "Per-question checking is not enabled for this assessment." }, 403);
        }
      }

      const keys = await fetchAnswerKeyList(admin, String(asgn.assessment_id || ""));
      let matched = questionId ? keys.find((k) => String(k.question_id || "") === questionId) : undefined;
      if (!matched && Number.isFinite(questionNumber)) {
        matched = keys.find((k) => Number(k.number) === questionNumber);
      }
      if (!matched && Number.isFinite(questionIndex) && questionIndex >= 0 && questionIndex < keys.length) {
        matched = keys[questionIndex];
      }
      if (!matched) {
        return jsonResp({ success: false, error: "Question key not found." }, 404);
      }

      const normSel = normalizeMcqAnswer(body.selected_answer);
      const normKey = normalizeMcqAnswer(matched.correct_answer);
      const isCorrect = Boolean(normSel && normKey && normSel === normKey);
      return jsonResp({
        success: true,
        question_id: matched.question_id || questionId,
        number: matched.number || (Number.isFinite(questionNumber) ? questionNumber : undefined),
        correct_answer: matched.correct_answer || "",
        explanation: matched.explanation || "",
        is_correct: isCorrect,
      }, 200);
    }

    // 3c. Server-side final MCQ grading
    if (action === "grade_mcq_submission") {
      const joinCode = String(body.join_code || "").trim().toUpperCase();
      if (!joinCode) {
        return jsonResp({ success: false, error: "join_code is required." }, 400);
      }
      const { data: asgn, error: asgnErr } = await admin
        .from("active_assignments")
        .select("assessment_id, quiz_mode, allow_student_review, show_answer_timing")
        .eq("join_code", joinCode)
        .maybeSingle();
      if (asgnErr || !asgn) {
        return jsonResp({ success: false, error: "Assignment not found." }, 404);
      }

      const keys = await fetchAnswerKeyList(admin, String(asgn.assessment_id || ""));
      const keyById: Record<string, Record<string, unknown>> = {};
      const keyByNum: Record<number, Record<string, unknown>> = {};
      for (const k of keys) {
        if (k.question_id) keyById[String(k.question_id)] = k;
        if (k.number !== undefined && k.number !== null) keyByNum[Number(k.number)] = k;
      }

      const ansMap = (body.answers && typeof body.answers === "object")
        ? (body.answers as Record<string, unknown>)
        : {};
      const qIds = Array.isArray(body.question_ids) ? body.question_ids.map((x) => String(x || "")) : [];
      const total = qIds.length > 0 ? qIds.length : keys.length;

      let score = 0;
      for (let idx = 0; idx < total; idx++) {
        const qid = qIds[idx] || "";
        const chosen = ansMap[idx] ?? ansMap[String(idx)] ?? (qid ? ansMap[qid] : "");
        const matched = (qid && keyById[qid]) || keyByNum[idx + 1] || keys[idx];
        if (!matched) continue;
        const normSel = normalizeMcqAnswer(chosen);
        const normKey = normalizeMcqAnswer(matched.correct_answer);
        if (normSel && normKey && normSel === normKey) {
          score++;
        }
      }

      const percentage = total > 0 ? Number(((score / total) * 100).toFixed(1)) : 0;
      const allowReview = Boolean(asgn.quiz_mode === "student_led" || asgn.allow_student_review === true);
      return jsonResp({
        success: true,
        score,
        total_questions: total,
        percentage,
        allow_review: allowReview,
        keys: allowReview ? keys : [],
      }, 200);
    }

    // All remaining student actions require a valid Supabase Auth JWT
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!token) {
      return jsonResp({ error: "Sign-in required." }, 401);
    }

    const { data: userRes, error: userErr } = await admin.auth.getUser(token);
    if (userErr || !userRes?.user?.email) {
      return jsonResp({ error: "Session expired. Please sign in again." }, 401);
    }

    const callerEmail = normalizeEmail(userRes.user.email);

    // Student-authenticated actions below: verify caller is active on student_roster
    const { data: rosterRow, error: rosterErr } = await admin
      .from("student_roster")
      .select("id, email, english_name, class_name, aliases, is_active")
      .ilike("email", callerEmail)
      .maybeSingle();

    if (rosterErr || !rosterRow || rosterRow.is_active !== true) {
      return jsonResp({
        allowed: false,
        error: "Your account is not active on Mr. F's class roster.",
      }, 403);
    }

    if (action === "verify_session") {
      return jsonResp({
        allowed: true,
        student: {
          email: rosterRow.email,
          english_name: rosterRow.english_name,
          class_name: rosterRow.class_name,
        },
      }, 200);
    }

    // 4. Fetch this student's personal "My Past Work" portfolio (MCQs + FRQs)
    if (action === "my_portfolio") {
      const nameVariants = buildStudentNameVariants(rosterRow);
      const matchesStudent = (row: { student_email?: string | null; student_name?: string | null }) =>
        rowMatchesRosterStudent(row, callerEmail, nameVariants);

      const [subRes, frqRes] = await Promise.all([
        admin
          .from("exam_submissions")
          .select("id, join_code, student_name, student_email, subject, unit, assessment_id, assessment_title, score, total_questions, percentage, time_taken_seconds, answers, submitted_at")
          .order("submitted_at", { ascending: false })
          .limit(600),
        admin
          .from("frq_submissions")
          .select("id, join_code, student_name, student_email, assessment_id, question_id, part_index, response_text, diagram_svg, ai_score, teacher_override_score, max_points, ai_feedback, submitted_at")
          .order("submitted_at", { ascending: false })
          .limit(1200),
      ]);

      const mySubs = (subRes.data || []).filter(matchesStudent);
      const myFrqParts = (frqRes.data || []).filter(matchesStudent);

      const codeSet = new Set<string>();
      mySubs.forEach((s) => s.join_code && codeSet.add(String(s.join_code).toUpperCase()));
      myFrqParts.forEach((p) => p.join_code && codeSet.add(String(p.join_code).toUpperCase()));

      let assignmentsByCode: Record<string, Record<string, unknown>> = {};
      if (codeSet.size > 0) {
        const { data: aRows } = await admin
          .from("active_assignments")
          .select("join_code, assessment_id, assessment_title, subject, unit, assessment_format, quiz_mode, allow_student_review, show_answer_timing, created_at")
          .in("join_code", Array.from(codeSet));
        (aRows || []).forEach((a) => {
          assignmentsByCode[String(a.join_code || "").toUpperCase()] = a;
        });
      }

      const frqByCode: Record<string, typeof myFrqParts> = {};
      myFrqParts.forEach((p) => {
        const c = String(p.join_code || "").toUpperCase();
        if (!frqByCode[c]) frqByCode[c] = [];
        frqByCode[c].push(p);
      });
      Object.values(frqByCode).forEach((arr) => arr.sort((a, b) => (a.part_index || 0) - (b.part_index || 0)));

      const itemsByCode = new Map<string, Record<string, unknown>>();
      for (const s of mySubs) {
        const c = String(s.join_code || "").toUpperCase();
        if (itemsByCode.has(c)) continue;
        const asgn = assignmentsByCode[c] || {};
        const isFrq = Boolean(
          asgn.assessment_format === "frq"
          || /frq/i.test(String(s.assessment_id || asgn.assessment_id || ""))
          || (frqByCode[c] && frqByCode[c].length > 0)
        );
        const allowReview = Boolean(
          isFrq
          || asgn.quiz_mode === "student_led"
          || asgn.allow_student_review === true
        );
        itemsByCode.set(c, {
          join_code: c,
          assessment_id: s.assessment_id || asgn.assessment_id || "",
          assessment_title: s.assessment_title || asgn.assessment_title || `Assessment ${c}`,
          subject: s.subject || asgn.subject || "",
          unit: s.unit || asgn.unit || "",
          assessment_format: isFrq ? "frq" : "mcq",
          show_answer_timing: asgn.show_answer_timing || "",
          allow_review: allowReview,
          score: s.score,
          total_questions: s.total_questions,
          percentage: s.percentage,
          time_taken_seconds: s.time_taken_seconds || 0,
          submitted_at: s.submitted_at,
          answers: s.answers || {},
          frq_parts: frqByCode[c] || [],
        });
      }

      for (const [c, parts] of Object.entries(frqByCode)) {
        if (itemsByCode.has(c)) continue;
        const asgn = assignmentsByCode[c] || {};
        const earned = parts.reduce((acc, p) => acc + Number(p.teacher_override_score ?? p.ai_score ?? 0), 0);
        const total = parts.reduce((acc, p) => acc + Number(p.max_points || 0), 0);
        const latestAt = parts.reduce((best, p) => (p.submitted_at > best ? p.submitted_at : best), "");
        itemsByCode.set(c, {
          join_code: c,
          assessment_id: asgn.assessment_id || parts[0]?.assessment_id || "",
          assessment_title: asgn.assessment_title || `FRQ ${c}`,
          subject: asgn.subject || "",
          unit: asgn.unit || "",
          assessment_format: "frq",
          show_answer_timing: asgn.show_answer_timing || "",
          allow_review: true,
          score: earned,
          total_questions: total,
          percentage: total > 0 ? Number(((earned / total) * 100).toFixed(1)) : 0,
          time_taken_seconds: 0,
          submitted_at: latestAt,
          answers: {},
          frq_parts: parts,
          in_progress_parts_only: true,
        });
      }

      const items = Array.from(itemsByCode.values()).sort((a, b) =>
        String(b.submitted_at || "").localeCompare(String(a.submitted_at || ""))
      );

      const classifyAssignmentCourse = (a: Record<string, unknown>) => {
        const s = `${a?.subject || ""} ${a?.assessment_id || ""} ${a?.assessment_title || ""}`;
        if (/\bAPPC\b|Physics\s*C|Mechanics|appc_/i.test(s)) return "APPC";
        if (/\bAPP1\b|Physics\s*1|app1_/i.test(s)) return "APP1";
        return "OTHER";
      };

      const { data: openRows } = await admin
        .from("active_assignments")
        .select("join_code, assessment_id, assessment_title, subject, unit, assessment_format, quiz_mode, time_limit_minutes, show_answer_timing, is_active, is_started, expires_at, created_at")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(80);

      const cls = String(rosterRow.class_name || "");
      const wantsApp1 = /1|app1|both/i.test(cls);
      const wantsAppc = /\bc\b|appc|mech|both/i.test(cls);
      const nowMs = Date.now();
      const activeAssignments = (openRows || [])
        .filter((a) => {
          if (a.expires_at) {
            const expMs = Date.parse(String(a.expires_at));
            if (Number.isFinite(expMs) && expMs <= nowMs) return false;
          }
          const course = classifyAssignmentCourse(a);
          if (wantsApp1 && wantsAppc) return true;
          if (wantsApp1) return course === "APP1";
          if (wantsAppc) return course === "APPC";
          return true;
        })
        .map((a) => {
          const c = String(a.join_code || "").toUpperCase();
          const prev = itemsByCode.get(c);
          const isFrq = Boolean(a.assessment_format === "frq" || /frq/i.test(String(a.assessment_id || "")));
          const status = prev ? (prev.in_progress_parts_only ? "in_progress" : "completed") : "not_started";
          return {
            join_code: c,
            assessment_id: a.assessment_id || "",
            assessment_title: a.assessment_title || `Assessment ${c}`,
            subject: a.subject || "",
            unit: a.unit || "",
            assessment_format: isFrq ? "frq" : "mcq",
            quiz_mode: a.quiz_mode || "student_led",
            time_limit_minutes: Number(a.time_limit_minutes || 0),
            show_answer_timing: a.show_answer_timing || "",
            expires_at: a.expires_at || null,
            created_at: a.created_at || null,
            status,
          };
        });

      return jsonResp({
        student: {
          email: rosterRow.email,
          english_name: rosterRow.english_name,
          class_name: rosterRow.class_name,
        },
        items,
        active_assignments: activeAssignments,
      }, 200);
    }

    // 5. Verified post-submission MCQ key & rationale lookup for "My Past Work" / Review
    if (action === "student_review_keys") {
      const joinCode = String(body.join_code || "").trim().toUpperCase();
      if (!joinCode) {
        return jsonResp({ success: false, error: "join_code is required." }, 400);
      }
      const { data: asgn, error: asgnErr } = await admin
        .from("active_assignments")
        .select("assessment_id, quiz_mode, allow_student_review")
        .eq("join_code", joinCode)
        .maybeSingle();
      if (asgnErr || !asgn) {
        return jsonResp({ success: false, error: "Assignment not found." }, 404);
      }
      const allowReview = Boolean(asgn.quiz_mode === "student_led" || asgn.allow_student_review === true);
      if (!allowReview) {
        return jsonResp({ success: false, error: "Answer review is locked for this assessment." }, 403);
      }
      const nameVariants = buildStudentNameVariants(rosterRow);
      const { data: subRows } = await admin
        .from("exam_submissions")
        .select("id, student_email, student_name")
        .eq("join_code", joinCode)
        .limit(300);
      const hasSubmission = (subRows || []).some((row) =>
        rowMatchesRosterStudent(row, callerEmail, nameVariants)
      );
      if (!hasSubmission) {
        return jsonResp({ success: false, error: "Complete and submit the assessment first to view answer keys." }, 403);
      }
      const keys = await fetchAnswerKeyList(admin, String(asgn.assessment_id || ""));
      return jsonResp({ success: true, keys }, 200);
    }

    return jsonResp({ error: `Unknown action: ${action}` }, 400);
  } catch (err) {
    return jsonResp({ error: String(err) }, 500);
  }
});
