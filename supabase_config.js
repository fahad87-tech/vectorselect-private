// =============================================================================
// Supabase client, cloud persistence, realtime sync, and local fallback
// =============================================================================

const _memoryLocalStore = new Map();
const _memorySessionStore = new Map();

function safeLocalGet(key) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const val = window.localStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch (_) {}
  return _memoryLocalStore.has(key) ? _memoryLocalStore.get(key) : null;
}

function safeLocalSet(key, value) {
  const str = String(value);
  _memoryLocalStore.set(key, str);
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(key, str);
    }
  } catch (_) {}
}

function safeLocalRemove(key) {
  _memoryLocalStore.delete(key);
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch (_) {}
}

function safeSessionGet(key) {
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      const val = window.sessionStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch (_) {}
  return _memorySessionStore.has(key) ? _memorySessionStore.get(key) : null;
}

function safeSessionSet(key, value) {
  const str = String(value);
  _memorySessionStore.set(key, str);
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      window.sessionStorage.setItem(key, str);
    }
  } catch (_) {}
}

function safeSessionRemove(key) {
  _memorySessionStore.delete(key);
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      window.sessionStorage.removeItem(key);
    }
  } catch (_) {}
}

function safeJsonParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch (_) {
    return fallback;
  }
}

function parseIsoTimestampMs(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : NaN;
  const raw = String(value || "").trim();
  if (!raw) return NaN;
  const normalized = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(raw)
    ? raw.replace(/\s+/, "T")
    : raw;
  return Date.parse(normalized);
}

function isTeacherPortalContext() {
  if (typeof window === "undefined") return false;
  const path = (window.location && window.location.pathname) || "";
  if (/teacher\.html$/i.test(path)) return true;
  if (typeof document !== "undefined" && document.getElementById("auth-gate")) return true;
  return false;
}

const _supabaseMemoryAuthStore = new Map();
const _memoryStorageAdapter = {
  getItem: (key) => (_supabaseMemoryAuthStore.has(key) ? _supabaseMemoryAuthStore.get(key) : null),
  setItem: (key, value) => { _supabaseMemoryAuthStore.set(key, String(value)); },
  removeItem: (key) => { _supabaseMemoryAuthStore.delete(key); }
};
const _safeLocalStorageAdapter = {
  getItem: (key) => safeLocalGet(key),
  setItem: (key, value) => safeLocalSet(key, value),
  removeItem: (key) => safeLocalRemove(key)
};

function createSafeSupabaseClient(url, anonKey) {
  if (typeof supabase === "undefined" || !supabase || typeof supabase.createClient !== "function") {
    return null;
  }
  const isTeacher = isTeacherPortalContext();
  const safeLock = async (_name, _acquireTimeout, fn) => await fn();
  return supabase.createClient(url, anonKey, {
    auth: isTeacher
      ? {
          storageKey: "vs_teacher_auth",
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
          storage: _safeLocalStorageAdapter,
          lock: safeLock
        }
      : {
          storageKey: "vs_student_auth",
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storage: _safeLocalStorageAdapter,
          lock: safeLock
        }
  });
}

let _supabaseFallbackCdnPromise = null;
function loadSupabaseFallbackScript() {
  if (typeof supabase !== "undefined") return Promise.resolve(true);
  if (typeof document === "undefined" || !document.head) return Promise.resolve(false);
  if (_supabaseFallbackCdnPromise) return _supabaseFallbackCdnPromise;
  _supabaseFallbackCdnPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };
    const timer = setTimeout(() => finish(false), 8000);
    try {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/@supabase/supabase-js@2/dist/umd/supabase.js";
      script.async = true;
      script.onload = () => {
        clearTimeout(timer);
        finish(typeof supabase !== "undefined");
      };
      script.onerror = () => {
        clearTimeout(timer);
        finish(false);
      };
      document.head.appendChild(script);
    } catch (_) {
      clearTimeout(timer);
      finish(false);
    }
  });
  return _supabaseFallbackCdnPromise;
}

const SUPABASE_CONFIG = {
  url: String(window.VECTORSELECT_SUPABASE_URL || "").trim(),
  anonKey: String(window.VECTORSELECT_SUPABASE_ANON_KEY || "").trim()
};

function getSupabaseCredentials() {
  const url = String(
    SUPABASE_CONFIG.url || (typeof window !== "undefined" && window.VECTORSELECT_SUPABASE_URL) || ""
  ).trim().replace(/\/+$/, "");
  const anonKey = String(
    SUPABASE_CONFIG.anonKey || (typeof window !== "undefined" && window.VECTORSELECT_SUPABASE_ANON_KEY) || ""
  ).trim();
  return { url, anonKey };
}

/** Zero-CDN PostgREST fallback when Safari/content blockers prevent @supabase/supabase-js from loading. */
async function supabaseRestFetch(restPath, options = {}) {
  const { url, anonKey } = getSupabaseCredentials();
  if (!url.startsWith("https://") || !anonKey) {
    return { data: null, error: { message: "Supabase credentials are missing.", code: "CONFIG_MISSING" } };
  }
  const fetchFn = (typeof fetch === "function")
    ? fetch
    : (typeof window !== "undefined" && typeof window.fetch === "function" ? window.fetch.bind(window) : null);
  if (!fetchFn) {
    return { data: null, error: { message: "Browser fetch API is unavailable.", code: "NO_FETCH" } };
  }
  const method = options.method || "GET";
  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
    Accept: "application/json",
    ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {})
  };
  let controller = null;
  let timerId = null;
  if (typeof AbortController !== "undefined") {
    controller = new AbortController();
    timerId = setTimeout(() => { try { controller.abort(); } catch (_) {} }, Number(options.timeoutMs) || 10000);
  }
  try {
    const resp = await fetchFn(`${url}/rest/v1/${restPath}`, {
      method,
      headers,
      ...(options.body !== undefined ? { body: typeof options.body === "string" ? options.body : JSON.stringify(options.body) } : {}),
      ...(controller ? { signal: controller.signal } : {})
    });
    const text = await resp.text();
    const parsed = text ? safeJsonParse(text, null) : null;
    if (!resp.ok) {
      return {
        data: null,
        error: parsed && typeof parsed === "object" && parsed.message
          ? parsed
          : { message: `HTTP ${resp.status} from Supabase REST`, code: `HTTP_${resp.status}` }
      };
    }
    return { data: parsed, error: null };
  } catch (err) {
    return { data: null, error: { message: String(err && err.message ? err.message : err || "Network error"), code: "FETCH_ERROR" } };
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

/** Zero-CDN Edge Function POST fallback used when supabaseClient is null in Safari/restricted browsers. */
async function supabaseEdgeFunctionFetch(fnSlug, reqBody, timeoutMs = 18000) {
  const { url, anonKey } = getSupabaseCredentials();
  if (!url.startsWith("https://") || !anonKey) return { data: null, error: { message: "Supabase credentials missing" } };
  const fetchFn = (typeof fetch === "function")
    ? fetch
    : (typeof window !== "undefined" && typeof window.fetch === "function" ? window.fetch.bind(window) : null);
  if (!fetchFn) return { data: null, error: { message: "Fetch unavailable" } };
  let controller = null;
  let timerId = null;
  if (typeof AbortController !== "undefined") {
    controller = new AbortController();
    timerId = setTimeout(() => { try { controller.abort(); } catch (_) {} }, timeoutMs);
  }
  try {
    const resp = await fetchFn(`${url}/functions/v1/${encodeURIComponent(fnSlug)}`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(reqBody),
      ...(controller ? { signal: controller.signal } : {})
    });
    const text = await resp.text();
    const parsed = text ? safeJsonParse(text, null) : null;
    if (!resp.ok) return { data: null, error: parsed || { message: `HTTP ${resp.status}` } };
    return { data: parsed, error: null };
  } catch (err) {
    return { data: null, error: { message: String(err && err.message ? err.message : err) } };
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

const isSupabaseConfigured = () => Boolean(
  supabaseClient || (
    String(SUPABASE_CONFIG.url || (typeof window !== "undefined" && window.VECTORSELECT_SUPABASE_URL) || "").trim().startsWith("https://")
    && String(SUPABASE_CONFIG.anonKey || (typeof window !== "undefined" && window.VECTORSELECT_SUPABASE_ANON_KEY) || "").trim()
  )
);

let supabaseClient = null;
const _cloudSyncWarningAt = {};

function reportCloudSyncFailure(surface, message) {
  const key = String(surface || "cloud");
  const now = Date.now();
  if (now - (_cloudSyncWarningAt[key] || 0) < 10000) return;
  _cloudSyncWarningAt[key] = now;
  const text = message || "Cloud synchronization failed. Check the internet connection and try again.";
  console.warn(`[Cloud Sync] ${key}:`, text);
  if (typeof window !== "undefined") {
    if (typeof window.showToast === "function") window.showToast("Cloud sync problem", text, "coral", 5000);
    else if (typeof window.showTeacherToast === "function") window.showTeacherToast("Cloud sync problem", text, "coral", 5000);
  }
}

if (typeof supabase !== "undefined" && isSupabaseConfigured()) {
  try {
    supabaseClient = createSafeSupabaseClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
    console.log("Supabase client initialized.");
  } catch (error) {
    console.warn("Supabase initialization failed:", error);
  }
}

// Runtime .env loader: Allows users to put credentials in a root .env file
let envLoadPromise = null;
async function ensureSupabaseInitialized() {
  if (supabaseClient) return supabaseClient;
  if (typeof supabase === "undefined") {
    await loadSupabaseFallbackScript();
  }
  if (isSupabaseConfigured()) {
    if (typeof supabase !== "undefined" && !supabaseClient) {
      try {
        const u = SUPABASE_CONFIG.url || (typeof window !== "undefined" && window.VECTORSELECT_SUPABASE_URL);
        const k = SUPABASE_CONFIG.anonKey || (typeof window !== "undefined" && window.VECTORSELECT_SUPABASE_ANON_KEY);
        supabaseClient = createSafeSupabaseClient(u, k);
      } catch (e) {
        console.warn("Supabase client init error:", e);
      }
    }
    return supabaseClient;
  }

  if (!envLoadPromise) {
    envLoadPromise = (async () => {
      if (typeof window === "undefined" || !window.fetch) return null;
      const baseDir = (window.location && window.location.pathname)
        ? window.location.pathname.substring(0, window.location.pathname.lastIndexOf("/") + 1)
        : "";
      const paths = [
        ".env",
        "./.env",
        baseDir ? `${baseDir}.env` : "/.env",
        "/.env"
      ];
      for (const p of paths) {
        try {
          const res = await fetch(p);
          if (res.ok) {
            const txt = await res.text();
            if (txt.trim().startsWith("<")) continue;
            txt.split(/\r?\n/).forEach(line => {
              const trimmed = line.trim();
              if (!trimmed || trimmed.startsWith("#")) return;
              const eq = trimmed.indexOf("=");
              if (eq === -1) return;
              const k = trimmed.slice(0, eq).trim().toUpperCase();
              const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
              if (k === "SUPABASE_URL" || k === "VITE_SUPABASE_URL" || k === "NEXT_PUBLIC_SUPABASE_URL" || k === "VECTORSELECT_SUPABASE_URL") {
                SUPABASE_CONFIG.url = v;
                window.VECTORSELECT_SUPABASE_URL = v;
              }
              if (k === "SUPABASE_ANON_KEY" || k === "VITE_SUPABASE_ANON_KEY" || k === "NEXT_PUBLIC_SUPABASE_ANON_KEY" || k === "VECTORSELECT_SUPABASE_ANON_KEY") {
                SUPABASE_CONFIG.anonKey = v;
                window.VECTORSELECT_SUPABASE_ANON_KEY = v;
              }
            });
            if (isSupabaseConfigured()) break;
          }
        } catch (_) {}
      }

      if (typeof supabase === "undefined") {
        await loadSupabaseFallbackScript();
      }
      if (isSupabaseConfigured() && typeof supabase !== "undefined" && !supabaseClient) {
        try {
          supabaseClient = createSafeSupabaseClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
          console.log("Supabase client successfully initialized from .env");
        } catch (e) {
          console.warn("Supabase initialization from .env failed:", e);
        }
      }
      return supabaseClient;
    })();
  }
  return envLoadPromise;
}

if (typeof window !== "undefined") {
  window.isSupabaseConfigured = isSupabaseConfigured;
  window.ensureSupabaseInitialized = ensureSupabaseInitialized;
  window.parseIsoTimestampMs = parseIsoTimestampMs;
  ensureSupabaseInitialized().catch(() => {});
}

let serverClockOffsetMs = 0;
let serverClockCheckedAt = 0;
let realtimeChannels = [];

function normalizeCode(value) {
  return String(value || "").replace(/[^A-Za-z0-9]/g, "").trim().toUpperCase();
}

function localAssignments() {
  return safeJsonParse(safeLocalGet("teacher_assignments"), []);
}

function saveLocalAssignments(assignments) {
  safeLocalSet("teacher_assignments", JSON.stringify(assignments));
}

function normalizeAssignment(assignment) {
  if (!assignment) return assignment;
  return {
    ...assignment,
    join_code: normalizeCode(assignment.join_code),
    title: assignment.title || assignment.assessment_title || "Assignment",
    assessment_title: assignment.assessment_title || assignment.title || "Assignment",
    game_mode: assignment.game_mode || "classic",
    game_duration_minutes: Number(assignment.game_duration_minutes || assignment.time_limit_minutes || 5),
    questions_per_round: Number(assignment.questions_per_round || 4),
    show_answer_timing: assignment.show_answer_timing || "immediate",
    animation_scaffolding: assignment.animation_scaffolding || "after_answer",
    student_accommodations: assignment.student_accommodations !== false,
    is_started: assignment.is_started === true,
    timer_paused: assignment.timer_paused === true || assignment.is_paused === true,
    timer_remaining_seconds: assignment.timer_remaining_seconds ?? assignment.remaining_seconds,
    paused_remaining_seconds: assignment.paused_remaining_seconds ?? assignment.remaining_seconds
  };
}

function mirrorAssignment(assignment) {
  const normalized = normalizeAssignment(assignment);
  const assignments = localAssignments().filter(a => normalizeCode(a.join_code) !== normalized.join_code);
  assignments.unshift(normalized);
  saveLocalAssignments(assignments);
  return normalized;
}

// Keep browser-side assignment metadata even when an older Supabase schema
// does not yet contain the newer scope fields.
const CLOUD_ASSIGNMENT_COLUMNS = new Set([
  "id", "join_code", "subject", "unit", "assessment_id", "assessment_title",
  "title", "class_period", "time_limit_minutes", "quiz_mode",
  "per_question_seconds", "current_question_index", "allow_calculator",
  "show_leaderboard", "enable_lockdown", "randomize_questions",
  "allow_student_review", "allow_review", "enable_point_redemption",
  "game_mode", "game_duration_minutes", "questions_per_round",
  "show_answer_timing", "animation_scaffolding", "student_accommodations",
  "socratic_retries", "assessment_format", "part_timers_seconds",
  "is_active", "is_started", "started_at", "expires_at", "timer_paused", "is_paused",
  "paused_remaining_seconds", "timer_remaining_seconds", "remaining_seconds",
  "discussion_active", "answer_revealed", "revealed_answer",
  "revealed_explanation", "previous_correct_answer", "question_started_at",
  "created_at", "updated_at"
]);

function assignmentForCloud(assignment) {
  return Object.fromEntries(
    Object.entries(assignment || {}).filter(([key]) => CLOUD_ASSIGNMENT_COLUMNS.has(key))
  );
}

function updateLocalAssignment(join_code, patch) {
  const code = normalizeCode(join_code);
  const assignments = localAssignments().map(assignment => (
    normalizeCode(assignment.join_code) === code
      ? normalizeAssignment({ ...assignment, ...patch })
      : assignment
  ));
  saveLocalAssignments(assignments);
}

function getServerNowMs() {
  return Date.now() + serverClockOffsetMs;
}

function getServerNowIso() {
  return new Date(getServerNowMs()).toISOString();
}

async function syncServerClock(force = false) {
  await ensureSupabaseInitialized();
  if (!supabaseClient) {
    return { success: true, offsetMs: 0, fallback: true };
  }
  if (!force && Date.now() - serverClockCheckedAt < 30000) {
    return { success: true, offsetMs: serverClockOffsetMs, cached: true };
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    const startedAt = Date.now();
    try {
      const { data, error } = await supabaseClient.rpc("get_server_time");
      const finishedAt = Date.now();
      if (!error && data) {
        const serverMs = parseIsoTimestampMs(data);
        if (Number.isFinite(serverMs)) {
          serverClockOffsetMs = serverMs - ((startedAt + finishedAt) / 2);
          serverClockCheckedAt = finishedAt;
          return { success: true, offsetMs: serverClockOffsetMs, cached: false };
        }
      }
    } catch (_) {}
    if (attempt === 0) await new Promise(r => setTimeout(r, 200));
  }
  // Graceful fallback: local clock with offset 0. Never locks students out of exams.
  serverClockCheckedAt = Date.now();
  return { success: true, offsetMs: 0, fallback: true };
}

// Compatibility helpers for older saved browser code; these contain no
// provider-specific behavior and can be removed after all cached pages expire.
window.getServerNowMs = getServerNowMs;
window.getServerNowIso = getServerNowIso;
window.syncServerClock = syncServerClock;

async function loginTeacherWithSupabase(identity, password) {
  await ensureSupabaseInitialized();
  const cleanEmail = String(identity || "").trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    return { success: false, error: "Please enter your valid teacher email address." };
  }
  if (cleanEmail.endsWith(`@${STUDENT_SCHOOL_DOMAIN}`)) {
    return { success: false, error: "Student accounts cannot sign into Teacher Hub." };
  }
  if (!supabaseClient) {
    return { success: false, error: "Supabase is not configured for this deployment." };
  }
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: cleanEmail,
    password
  });
  if (error) return { success: false, error: error.message };
  safeSessionSet("teacher_authenticated", "true");
  safeSessionSet("teacher_email", cleanEmail);
  return { success: true, user: data.user, session: data.session };
}

function logoutTeacherFromSupabase() {
  if (supabaseClient) supabaseClient.auth.signOut().catch(() => {});
  safeSessionRemove("teacher_authenticated");
  safeSessionRemove("teacher_email");
  safeSessionRemove("teacher_passcode");
}

function isTeacherAuthenticated() {
  return safeSessionGet("teacher_authenticated") === "true";
}

async function getVerifiedTeacherSession() {
  await ensureSupabaseInitialized();
  if (!supabaseClient) {
    safeSessionRemove("teacher_authenticated");
    safeSessionRemove("teacher_email");
    return { authenticated: false, user: null, accessToken: "" };
  }
  try {
    const { data } = await supabaseClient.auth.getSession();
    const session = data?.session || null;
    const email = String(session?.user?.email || "").trim().toLowerCase();
    const token = session?.access_token || "";
    if (token && email && !email.endsWith(`@${STUDENT_SCHOOL_DOMAIN}`)) {
      safeSessionSet("teacher_authenticated", "true");
      safeSessionSet("teacher_email", email);
      return { authenticated: true, user: session.user, email, accessToken: token };
    }
  } catch (_) {}
  safeSessionRemove("teacher_authenticated");
  safeSessionRemove("teacher_email");
  return { authenticated: false, user: null, accessToken: "" };
}

function extractMissingColumnError(error) {
  if (!error) return { isMissing: false, column: null };
  const msg = String(error.message || "");
  const code = String(error.code || "");
  const isMissing = code === "42703" || code === "PGRST204" || msg.includes("does not exist") || msg.includes("schema cache");
  if (!isMissing) return { isMissing: false, column: null };
  const mCache = msg.match(/Could not find the ['"]([^'"]+)['"] column/i);
  const mPg = msg.match(/column ['"]?([a-zA-Z0-9_]+)['"]? of relation|column [a-zA-Z0-9_]+\.([a-zA-Z0-9_]+) does not exist/i);
  const col = (mCache && mCache[1]) || (mPg && (mPg[1] || mPg[2])) || null;
  return { isMissing: true, column: col };
}

async function createAssignmentOnCloud(assignmentData) {
  await ensureSupabaseInitialized();
  const assignment = normalizeAssignment({
    ...assignmentData,
    is_started: assignmentData.is_started === true,
    created_at: assignmentData.created_at || new Date().toISOString()
  });
  mirrorAssignment(assignment);

  if (!supabaseClient) {
    return {
      success: false,
      source: "localStorage",
      data: assignment,
      error: { message: "Supabase is unavailable. This assignment cannot be shared across devices." }
    };
  }
  const optionalCols = [
    "expires_at", "part_timers_seconds", "socratic_retries", "assessment_format",
    "game_mode", "game_duration_minutes", "questions_per_round",
    "show_answer_timing", "animation_scaffolding", "student_accommodations"
  ];
  let payload = { ...assignmentForCloud(assignment) };
  let lastError = null;
  let strippedAny = false;

  for (let attempt = 0; attempt < 6; attempt++) {
    const { data, error } = await supabaseClient
      .from("active_assignments")
      .insert([payload])
      .select()
      .single();
    if (!error && data) {
      mirrorAssignment({ ...assignment, ...data });
      return {
        success: true,
        source: "supabase",
        data: { ...assignment, ...data },
        missingDeadlineColumn: strippedAny && Boolean(assignment.expires_at)
      };
    }
    lastError = error;
    const missing = extractMissingColumnError(error);
    if (!missing.isMissing) break;
    strippedAny = true;
    console.warn("Supabase table missing newer column(s). Retrying without:", missing.column || error.message);
    if (missing.column && Object.prototype.hasOwnProperty.call(payload, missing.column)) {
      delete payload[missing.column];
    } else {
      optionalCols.forEach(col => { delete payload[col]; });
    }
  }

  console.warn("Supabase assignment insert failed:", lastError);
  reportCloudSyncFailure("assignment", lastError?.message || "The assignment could not be saved to Supabase.");
  return { success: false, source: "localStorage", data: assignment, error: lastError };
}

async function fetchTeacherAssignments() {
  await ensureSupabaseInitialized();
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("active_assignments")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) {
      const cloudAssignments = data.map(normalizeAssignment);
      cloudAssignments.forEach(mirrorAssignment);

      // A dispatch can exist in localStorage while an older deployment,
      // delayed replication, or a transient write failure leaves the cloud
      // query empty. Do not erase the visible assignment in that case.
      if (cloudAssignments.length > 0) return cloudAssignments;
      return localAssignments().map(normalizeAssignment);
    }
    if (error) console.warn("Supabase assignments query failed:", error);
  }
  return localAssignments().map(normalizeAssignment);
}

async function updateAssignment(join_code, patch) {
  await ensureSupabaseInitialized();
  const code = normalizeCode(join_code);
  updateLocalAssignment(code, patch);
  if (!supabaseClient) {
    return {
      success: false,
      source: "localStorage",
      error: { message: "Supabase is unavailable. Live assignment changes cannot reach students." }
    };
  }
  let lastError = null;
  let activePatch = { ...patch };
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await supabaseClient
      .from("active_assignments")
      .update(activePatch)
      .eq("join_code", code)
      .select()
      .maybeSingle();
    if (!error) {
      if (data) mirrorAssignment({ ...patch, ...data });
      return { success: true, source: "supabase", data };
    }
    const missing = extractMissingColumnError(error);
    if (missing.isMissing) {
      if (missing.column && Object.prototype.hasOwnProperty.call(activePatch, missing.column)) {
        delete activePatch[missing.column];
      } else {
        delete activePatch.game_mode;
        delete activePatch.game_duration_minutes;
        delete activePatch.questions_per_round;
        delete activePatch.show_answer_timing;
        delete activePatch.animation_scaffolding;
        delete activePatch.student_accommodations;
        delete activePatch.socratic_retries;
        delete activePatch.assessment_format;
        delete activePatch.part_timers_seconds;
        delete activePatch.expires_at;
      }
      if (Object.keys(activePatch).length === 0) {
        return {
          success: false,
          source: "localStorage",
          missingAnimationColumn: Boolean(missing.column === "animation_scaffolding" || Object.prototype.hasOwnProperty.call(patch, "animation_scaffolding")),
          error: { message: "Column animation_scaffolding is missing in Supabase. Run supabase_animation_scaffolding.sql in SQL Editor." }
        };
      }
    }
    lastError = error;
    if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
  }
  console.warn("Supabase assignment update failed after retries:", lastError);
  reportCloudSyncFailure("assignment", lastError?.message || "Live assignment changes could not reach Supabase.");
  return { success: false, source: "localStorage", error: lastError };
}

async function setAssignmentStatus(join_code, is_active) {
  return updateAssignment(join_code, { is_active: Boolean(is_active) });
}

async function setAssignmentQuestionIndex(join_code, current_question_index) {
  return updateAssignment(join_code, { current_question_index: Number(current_question_index) || 0 });
}

async function verifyJoinCode(join_code) {
  await ensureSupabaseInitialized();
  const code = normalizeCode(join_code);
  let lastNetworkError = null;
  let checkedCloud = false;
  if (supabaseClient) {
    // Retry up to 3 times to withstand concurrent bursts of 25-30 students connecting simultaneously
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const { data, error } = await supabaseClient
          .from("active_assignments")
          .select("*")
          .eq("join_code", code)
          .maybeSingle();
        if (!error) {
          checkedCloud = true;
          if (data) return { found: true, assignment: normalizeAssignment(data) };
          // Truly not in database (200 OK with null data)
          lastNetworkError = null;
          break;
        }
        lastNetworkError = error;
      } catch (err) {
        lastNetworkError = err;
      }
      if (attempt < 2) {
        await new Promise(r => setTimeout(r, 250 * Math.pow(2, attempt) + Math.random() * 200));
      }
    }
    if (lastNetworkError) console.warn("Supabase join-code lookup failed after retries:", lastNetworkError);
  }
  // Zero-CDN REST fallback: handles Safari/content blockers where @supabase/supabase-js failed to initialize
  if (!checkedCloud && (!supabaseClient || lastNetworkError)) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const { data: restData, error: restErr } = await supabaseRestFetch(
        `active_assignments?select=*&join_code=eq.${encodeURIComponent(code)}&limit=1`
      );
      if (!restErr) {
        checkedCloud = true;
        lastNetworkError = null;
        if (Array.isArray(restData) && restData.length > 0) {
          return { found: true, assignment: normalizeAssignment(restData[0]) };
        }
        break;
      }
      lastNetworkError = restErr;
      if (attempt === 0) await new Promise(r => setTimeout(r, 250));
    }
  }
  const match = localAssignments().find(a => normalizeCode(a.join_code) === code);
  if (match) return { found: true, assignment: normalizeAssignment(match) };
  if (!checkedCloud && !lastNetworkError) {
    lastNetworkError = { message: "Classroom server client unavailable.", code: "CLIENT_UNAVAILABLE" };
  }
  return { found: false, error: lastNetworkError };
}

const _cachedAnswerKeys = {};

async function fetchAnswerKeysForQuiz(assessment_id, opts = {}) {
  const id = String(assessment_id || "").trim();
  if (!id) return null;
  const joinCode = opts && opts.joinCode ? normalizeCode(opts.joinCode) : "";
  const cacheKey = joinCode ? `${id}::${joinCode}` : id;
  if (_cachedAnswerKeys[cacheKey]) return _cachedAnswerKeys[cacheKey];

  if (window.OFFLINE_ANSWER_KEYS) {
    if (window.OFFLINE_ANSWER_KEYS[id]) {
      _cachedAnswerKeys[cacheKey] = window.OFFLINE_ANSWER_KEYS[id].keys || [];
      return _cachedAnswerKeys[cacheKey];
    }
    if (window.OFFLINE_ANSWER_KEYS[id.toLowerCase()]) {
      _cachedAnswerKeys[cacheKey] = window.OFFLINE_ANSWER_KEYS[id.toLowerCase()].keys || [];
      return _cachedAnswerKeys[cacheKey];
    }
  }

  await ensureSupabaseInitialized();
  if (isTeacherPortalContext()) {
    const { token } = await getTeacherAuthPayload();
    if (!token) return null;
    const res = await callStudentAuthEdgeFunction({
      action: "teacher_get_answer_keys",
      assessment_id: id
    }, token);
    if (res && res.success === true && Array.isArray(res.keys)) {
      _cachedAnswerKeys[cacheKey] = res.keys;
      return res.keys;
    }
    return null;
  }

  if (joinCode && opts && opts.mode === "portfolio") {
    let token = "";
    if (supabaseClient) {
      try {
        const { data } = await supabaseClient.auth.getSession();
        token = data?.session?.access_token || "";
      } catch (_) {}
    }
    if (!token) return null;
    const res = await callStudentAuthEdgeFunction({
      action: "student_review_keys",
      join_code: joinCode
    }, token);
    if (res && res.success === true && Array.isArray(res.keys)) {
      _cachedAnswerKeys[cacheKey] = res.keys;
      return res.keys;
    }
    return null;
  }

  // Zero bulk key exposure during active student exams
  return null;
}

async function checkSingleMcqViaServer({ joinCode, questionId, questionNumber, questionIndex, selectedAnswer }) {
  const code = normalizeCode(joinCode);
  if (!code) return { success: false, error: "Join code required." };
  return await callStudentAuthEdgeFunction({
    action: "check_mcq_question",
    join_code: code,
    question_id: questionId || "",
    question_number: questionNumber,
    question_index: questionIndex,
    selected_answer: selectedAnswer || ""
  });
}

async function gradeMcqSubmissionViaServer({ joinCode, answers, questionIds }) {
  const code = normalizeCode(joinCode);
  if (!code) return { success: false, error: "Join code required." };
  return await callStudentAuthEdgeFunction({
    action: "grade_mcq_submission",
    join_code: code,
    answers: answers || {},
    question_ids: Array.isArray(questionIds) ? questionIds : []
  });
}

async function submitStudentExam(submissionData) {
  await ensureSupabaseInitialized();
  const verifiedEmail = (typeof window !== "undefined" && window.VECTORSELECT_STUDENT_EMAIL)
    ? String(window.VECTORSELECT_STUDENT_EMAIL).trim().toLowerCase()
    : "";
  const baseRecord = {
    ...submissionData,
    ...(verifiedEmail ? { student_email: verifiedEmail } : {}),
    join_code: normalizeCode(submissionData.join_code),
    percentage: Number(submissionData.percentage || submissionData.score_percentage || 0),
    score_percentage: Number(submissionData.score_percentage ?? submissionData.percentage ?? 0),
    submitted_at: submissionData.submitted_at || new Date().toISOString()
  };
  let record = { ...baseRecord };
  const isIntegerCastErr = (err) => {
    const code = String(err?.code || "");
    const msg = String(err?.message || "");
    return code === "22P02" || /invalid input syntax for type integer/i.test(msg);
  };
  const coerceIntFields = (rec) => ({
    ...rec,
    score: Math.round(Number(rec.score) || 0),
    total_questions: Math.round(Number(rec.total_questions) || 0),
    time_spent_seconds: Math.round(Number(rec.time_spent_seconds) || 0),
    tab_switch_count: Math.round(Number(rec.tab_switch_count) || 0),
    fullscreen_exits: Math.round(Number(rec.fullscreen_exits) || 0)
  });

  if (!supabaseClient) {
    let restRes = await supabaseRestFetch("exam_submissions", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: [record]
    });
    if (restRes.error && isIntegerCastErr(restRes.error)) {
      record = coerceIntFields(record);
      restRes = await supabaseRestFetch("exam_submissions", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: [record]
      });
    }
    if (!restRes.error) {
      const inserted = Array.isArray(restRes.data) ? restRes.data[0] : restRes.data;
      return { success: true, source: "supabase", data: inserted || record };
    }
    const error = restRes.error || { message: "Supabase is unavailable. Your result was not submitted." };
    reportCloudSyncFailure("submission", error.message);
    return { success: false, source: "localStorage", error };
  }
  let lastError = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await supabaseClient
      .from("exam_submissions")
      .insert([record])
      .select()
      .single();
    if (!error) return { success: true, source: "supabase", data };
    lastError = error;
    if (isIntegerCastErr(error)) {
      record = coerceIntFields(record);
      continue;
    }
    if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
  }
  console.warn("Supabase submission failed after retries:", lastError);
  reportCloudSyncFailure("submission", lastError?.message || "Your result was not submitted.");
  return { success: false, source: "supabase", error: lastError };
}

function deduplicateSubmissions(rows) {
  if (!Array.isArray(rows) || rows.length <= 1) return rows || [];
  const bestByStudent = new Map();
  rows.forEach(row => {
    if (!row || !row.student_name) return;
    const key = String(row.student_name).trim().toLowerCase();
    if (!key) return;
    const existing = bestByStudent.get(key);
    if (!existing) {
      bestByStudent.set(key, row);
      return;
    }
    const curTime = parseIsoTimestampMs(row.submitted_at || "");
    const prevTime = parseIsoTimestampMs(existing.submitted_at || "");
    if (Number.isFinite(curTime) && Number.isFinite(prevTime) && curTime < prevTime) {
      bestByStudent.set(key, row);
    }
  });
  const deduped = Array.from(bestByStudent.values());
  deduped.sort((a, b) =>
    (Number(b.points) || 0) - (Number(a.points) || 0)
    || (Number(b.score) || 0) - (Number(a.score) || 0)
    || (Number(a.time_spent_seconds) || 0) - (Number(b.time_spent_seconds) || 0)
  );
  return deduped;
}

async function fetchSubmissionsByCode(join_code) {
  await ensureSupabaseInitialized();
  const code = normalizeCode(join_code);
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("exam_submissions")
      .select("*")
      .eq("join_code", code)
      .order("points", { ascending: false })
      .order("score", { ascending: false })
      .order("time_spent_seconds", { ascending: true });
    if (!error && data) return deduplicateSubmissions(data);
    if (error) {
      console.warn("Supabase submissions query failed:", error);
      throw error;
    }
  }
  return deduplicateSubmissions(safeJsonParse(safeLocalGet(`submissions_${code}`), []));
}

async function fetchStudentSubmissionByCodeAndName(join_code, student_name) {
  await ensureSupabaseInitialized();
  const code = normalizeCode(join_code);
  const targetName = String(student_name || "").trim().toLowerCase();
  if (!code || !targetName) return null;
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from("exam_submissions")
        .select("*")
        .eq("join_code", code)
        .order("submitted_at", { ascending: true });
      if (!error && Array.isArray(data)) {
        return data.find(r => String(r.student_name || "").trim().toLowerCase() === targetName) || null;
      }
    } catch (_) {}
  }
  const local = safeJsonParse(safeLocalGet(`submissions_${code}`), []);
  return local.find(r => String(r.student_name || "").trim().toLowerCase() === targetName) || null;
}

async function fetchAllLiveAnswersByCode(join_code) {
  await ensureSupabaseInitialized();
  const code = normalizeCode(join_code);
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("live_question_answers")
      .select("*")
      .eq("join_code", code);
    if (!error && data) return data;
    if (error) console.warn("Supabase live-answers query failed:", error);
  }
  return safeJsonParse(safeLocalGet(`live_answers_${code}`), []);
}

async function checkInStudent(join_code, student_name) {
  await ensureSupabaseInitialized();
  const code = normalizeCode(join_code);
  if (!supabaseClient) {
    const restRes = await supabaseRestFetch("session_participants?on_conflict=join_code,student_name", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: [{ join_code: code, student_name: String(student_name).trim() }]
    });
    if (!restRes.error) return { success: true, source: "supabase" };
    const error = restRes.error || { message: "Supabase is unavailable. The teacher cannot see this check-in." };
    reportCloudSyncFailure("check-in", error.message);
    return { success: false, source: "localStorage", error };
  }
  let lastError = null;
  // Retry loop handles connection pool queuing when an entire class checks in at once
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const { error } = await supabaseClient
        .from("session_participants")
        .upsert([{ join_code: code, student_name: String(student_name).trim() }],
          { onConflict: "join_code,student_name" });
      if (!error) return { success: true, source: "supabase" };
      lastError = error;
    } catch (err) {
      lastError = err;
    }
    if (attempt < 2) {
      await new Promise(r => setTimeout(r, 250 * Math.pow(2, attempt) + Math.random() * 200));
    }
  }
  console.warn("Supabase participant check-in failed after retries:", lastError);
  reportCloudSyncFailure("check-in", lastError?.message || "The teacher cannot see this check-in.");
  return { success: false, source: "supabase", error: lastError };
}

async function fetchParticipantsByCode(join_code) {
  await ensureSupabaseInitialized();
  const code = normalizeCode(join_code);
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("session_participants")
      .select("student_name, joined_at")
      .eq("join_code", code)
      .order("joined_at", { ascending: true });
    if (!error && data) {
      const names = data.map(row => row.student_name).filter(Boolean);
      return { names, count: names.length };
    }
    if (error) console.warn("Supabase participant query failed:", error);
  }
  const names = safeJsonParse(safeLocalGet(`participants_${code}`), []);
  return { names, count: names.length };
}

async function submitLiveAnswer(payload) {
  await ensureSupabaseInitialized();
  const code = normalizeCode(payload.join_code);
  const record = {
    join_code: code,
    student_name: payload.student_name,
    question_real_index: Number(payload.question_real_index),
    selected_letter: payload.selected_letter ?? null,
    is_correct: Boolean(payload.is_correct),
    points: Number(payload.points || 0),
    speed_bonus: Number(payload.speed_bonus || 0),
    streak: Number(payload.streak || 0),
    recovered_points: Number(payload.recovered_points || 0),
    answered_at: new Date().toISOString()
  };
  if (!supabaseClient) {
    const error = { message: "Supabase is unavailable. Your live answer was not synced to the teacher." };
    reportCloudSyncFailure("live-answer", error.message);
    return { success: false, source: "localStorage", error };
  }
  const { error } = await supabaseClient
    .from("live_question_answers")
    .upsert([record], { onConflict: "join_code,student_name,question_real_index" });
  if (!error) return { success: true, source: "supabase" };
  console.warn("Supabase live-answer write failed:", error);
  reportCloudSyncFailure("live-answer", error.message || "Your live answer was not synced to the teacher.");
  return { success: false, source: "supabase", error };
}

async function fetchLiveAnswersByCode(join_code, question_real_index) {
  await ensureSupabaseInitialized();
  const code = normalizeCode(join_code);
  const question = Number(question_real_index);
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("live_question_answers")
      .select("*")
      .eq("join_code", code)
      .eq("question_real_index", question);
    if (!error && data) return data;
    if (error) console.warn("Supabase live-answer query failed:", error);
  }
  return safeJsonParse(safeLocalGet(`live_answers_${code}`), [])
    .filter(row => Number(row.question_real_index) === question);
}

async function deleteAssignment(join_code) {
  await ensureSupabaseInitialized();
  const code = normalizeCode(join_code);
  if (supabaseClient) {
    const { error } = await supabaseClient.from("active_assignments").delete().eq("join_code", code);
    if (error) console.warn("Supabase assignment delete failed:", error);
  }
  saveLocalAssignments(localAssignments().filter(a => normalizeCode(a.join_code) !== code));
  ["submissions", "participants", "live_answers", "reactions"].forEach(prefix => {
    safeLocalRemove(`${prefix}_${code}`);
  });
  return { success: true };
}

async function setAssignmentTimerState(join_code, state) {
  const patch = {};
  const fields = [
    "question_started_at", "discussion_active", "timer_paused",
    "paused_remaining_seconds", "answer_revealed", "revealed_answer",
    "revealed_explanation", "previous_correct_answer", "current_question_index",
    "per_question_seconds", "enable_point_redemption", "is_active", "is_started",
    "timer_remaining_seconds", "remaining_seconds", "is_paused",
    "socratic_retries", "show_answer_timing", "animation_scaffolding"
  ];
  fields.forEach(field => {
    if (state[field] !== undefined) patch[field] = state[field];
  });
  if (patch.timer_remaining_seconds !== undefined) {
    patch.remaining_seconds = Math.max(0, Math.round(Number(patch.timer_remaining_seconds) || 0));
  }
  if (patch.timer_paused !== undefined) patch.is_paused = Boolean(patch.timer_paused);
  if (patch.is_paused !== undefined) patch.timer_paused = Boolean(patch.is_paused);
  if (patch.remaining_seconds !== undefined && patch.timer_remaining_seconds === undefined) {
    patch.timer_remaining_seconds = patch.remaining_seconds;
  }
  return updateAssignment(join_code, patch);
}

async function startAssignment(join_code) {
  return updateAssignment(join_code, {
    is_started: true,
    started_at: getServerNowIso()
  });
}

async function sendLiveEmojiReaction(join_code, arg2, arg3) {
  await ensureSupabaseInitialized();
  let student_name = arg2;
  let emoji = arg3;
  const emojis = ["🚀", "🔥", "💡", "🤯", "👏", "⚡"];
  if (emojis.includes(arg2)) {
    emoji = arg2;
    student_name = arg3;
  }
  const record = {
    join_code: normalizeCode(join_code),
    student_name: student_name || "Student",
    emoji: emoji || "🚀",
    timestamp: Date.now()
  };
  if (!supabaseClient) {
    const error = { message: "Supabase is unavailable. Your reaction was not broadcast." };
    reportCloudSyncFailure("reaction", error.message);
    return { success: false, source: "localStorage", error };
  }
  const { error } = await supabaseClient.from("live_reactions").insert([record]);
  if (!error) return { success: true, source: "supabase" };
  console.warn("Supabase reaction write failed:", error);
  reportCloudSyncFailure("reaction", error.message || "Your reaction was not broadcast.");
  return { success: false, source: "supabase", error };
}

async function fetchRecentEmojiReactions(join_code, windowMs = 3500) {
  await ensureSupabaseInitialized();
  const code = normalizeCode(join_code);
  const cutoff = Date.now() - windowMs;
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("live_reactions")
      .select("*")
      .eq("join_code", code)
      .gte("timestamp", cutoff)
      .order("timestamp", { ascending: true });
    if (!error && data) return data;
  }
  return safeJsonParse(safeLocalGet(`reactions_${code}`), [])
    .filter(row => Number(row.timestamp) >= cutoff);
}

function normalizeLiveAnswerLetters(ans) {
  if (!ans) return "";
  return String(ans)
    .split(",")
    .map(s => s.trim().toUpperCase())
    .filter(Boolean)
    .sort()
    .join(",");
}

async function fetchLiveClassLeaderboard(join_code, quizQuestions = null) {
  await ensureSupabaseInitialized();
  const { names } = await fetchParticipantsByCode(join_code);
  const code = normalizeCode(join_code);
  let answers = [];
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("live_question_answers")
      .select("*")
      .eq("join_code", code);
    if (error) {
      console.warn("Supabase live leaderboard query failed:", error);
      throw error;
    }
    if (data) answers = data;
  }
  if (!answers.length) answers = safeJsonParse(safeLocalGet(`live_answers_${code}`), []);

  const studentMap = {};
  const studentKeyMap = {};
  names.forEach(name => {
    const entry = {
      name, points: 0, baseScore: 0, speedBonus: 0, streak: 0, maxStreak: 0,
      correctCount: 0, incorrectCount: 0, unansweredCount: 0, recoveredCount: 0,
      totalAnswered: 0, recentAnswerTime: 0, isSuperMax: false
    };
    studentMap[name] = entry;
    studentKeyMap[String(name).trim().toLowerCase()] = entry;
  });
  const totalQ = Array.isArray(quizQuestions) && quizQuestions.length > 0 ? quizQuestions.length : 10;
  answers.forEach(answer => {
    const student = studentMap[answer.student_name] || studentKeyMap[String(answer.student_name || "").trim().toLowerCase()];
    if (!student) return;
    const rawLetter = answer.selected_letter;
    const hasLetter = rawLetter && rawLetter !== "null" && rawLetter !== "undefined" && String(rawLetter).trim() !== "";
    let isCorrect = Boolean(answer.is_correct);
    let pts = Number(answer.points || 0);
    if (Array.isArray(quizQuestions) && quizQuestions[answer.question_real_index] && quizQuestions[answer.question_real_index].correct_answer) {
      const officialKey = quizQuestions[answer.question_real_index].correct_answer;
      isCorrect = hasLetter && normalizeLiveAnswerLetters(rawLetter) === normalizeLiveAnswerLetters(officialKey);
      if (pts === 0 && isCorrect) {
        pts = Math.round((100 / totalQ) * 10) / 10 + Number(answer.recovered_points || 0);
      }
    }
    student.totalAnswered += 1;
    student.points += pts;
    student.speedBonus += Number(answer.speed_bonus || 0);
    if (Number(answer.recovered_points || 0) > 0) student.recoveredCount += 1;
    if (isCorrect) {
      student.correctCount += 1;
      student.streak += 1;
      student.maxStreak = Math.max(student.maxStreak, student.streak);
    } else {
      if (hasLetter) student.incorrectCount += 1;
      else student.unansweredCount += 1;
      student.streak = 0;
    }
  });
  const leaderboard = Object.values(studentMap).map(student => ({
    ...student,
    points: Math.max(0, Math.min(120, Math.round(student.points * 10) / 10)),
    isSuperMax: student.points > 100
  }));
  leaderboard.sort((a, b) => b.points - a.points || b.maxStreak - a.maxStreak
    || b.correctCount - a.correctCount);
  leaderboard.forEach((student, index) => { student.rank = index + 1; });
  return leaderboard;
}

function subscribeToLiveAssignment(assignmentId, onUpdate) {
  if (!assignmentId) return null;
  if (!supabaseClient) {
    let subHandle = { unsubscribe: () => {} };
    ensureSupabaseInitialized().then(client => {
      if (!client) return;
      const channel = client
        .channel(`assignment-${assignmentId}`)
        .on("postgres_changes", {
          event: "UPDATE",
          schema: "public",
          table: "active_assignments",
          filter: `id=eq.${assignmentId}`
        }, payload => onUpdate(normalizeAssignment(payload.new)))
        .subscribe();
      realtimeChannels.push(channel);
      subHandle.unsubscribe = () => client.removeChannel(channel);
    });
    return subHandle;
  }
  const channel = supabaseClient
    .channel(`assignment-${assignmentId}`)
    .on("postgres_changes", {
      event: "UPDATE",
      schema: "public",
      table: "active_assignments",
      filter: `id=eq.${assignmentId}`
    }, payload => onUpdate(normalizeAssignment(payload.new)))
    .subscribe();
  realtimeChannels.push(channel);
  return channel;
}

function subscribeToLiveEvents(join_code, onEvent) {
  if (!join_code) return null;
  const code = normalizeCode(join_code);
  if (!supabaseClient) {
    let subHandle = { unsubscribe: () => {} };
    ensureSupabaseInitialized().then(client => {
      if (!client) return;
      const channel = client
        .channel(`reactions-${code}`)
        .on("postgres_changes", {
          event: "INSERT",
          schema: "public",
          table: "live_reactions",
          filter: `join_code=eq.${code}`
        }, payload => onEvent(payload.new))
        .subscribe();
      realtimeChannels.push(channel);
      subHandle.unsubscribe = () => client.removeChannel(channel);
    });
    return subHandle;
  }
  const channel = supabaseClient
    .channel(`reactions-${code}`)
    .on("postgres_changes", {
      event: "INSERT",
      schema: "public",
      table: "live_reactions",
      filter: `join_code=eq.${code}`
    }, payload => onEvent(payload.new))
    .subscribe();
  realtimeChannels.push(channel);
  return channel;
}

function unsubscribeAllLiveChannels() {
  if (!supabaseClient) return;
  realtimeChannels.forEach(channel => supabaseClient.removeChannel(channel));
  realtimeChannels = [];
}

// ============================================================================
// FRQ GRADING PROXY, PART SUBMISSIONS & TEACHER SCORE OVERRIDES
// ============================================================================
const FRQ_LOCAL_KEY = "vectorselect_frq_submissions_local";

function localFrqSubmissions() {
  return safeJsonParse(safeLocalGet(FRQ_LOCAL_KEY), []);
}

function saveLocalFrqSubmissions(rows) {
  safeLocalSet(FRQ_LOCAL_KEY, JSON.stringify(rows || []));
}

async function gradeFrqPartViaEdgeFunction(payload) {
  await ensureSupabaseInitialized();
  const reqBody = {
    question_id: payload.question_id,
    assessment_id: payload.assessment_id,
    attempt_number: payload.attempt_number || 1,
    max_retries: payload.max_retries ?? 1,
    max_points: payload.max_points,
    tool: payload.tool || "text",
    exam_mode: Boolean(payload.exam_mode),
    prompt_text: payload.prompt_text || "",
    response_text: payload.response_text || "",
    diagram_summary: payload.diagram_summary || "",
    diagram_json: payload.diagram_json || null,
    deterministic_eval: payload.deterministic_eval || null
  };

  if (supabaseClient && supabaseClient.functions && typeof supabaseClient.functions.invoke === "function") {
    for (const fnSlug of ["bright-function", "grade-frq"]) {
      let timerId = null;
      try {
        const invokePromise = supabaseClient.functions.invoke(fnSlug, { body: reqBody });
        const timeoutPromise = new Promise((_, reject) => {
          timerId = setTimeout(() => reject(new Error("edge_function_timeout")), 18000);
        });
        const { data, error } = await Promise.race([invokePromise, timeoutPromise]);
        if (timerId) clearTimeout(timerId);
        if (!error && data && !data.error) {
          return { success: true, source: "edge_function", ...data };
        }
      } catch (_) {
        if (timerId) clearTimeout(timerId);
      }
    }
  } else {
    for (const fnSlug of ["bright-function", "grade-frq"]) {
      const restFn = await supabaseEdgeFunctionFetch(fnSlug, reqBody, 18000);
      if (!restFn.error && restFn.data && !restFn.data.error) {
        return { success: true, source: "edge_function", ...restFn.data };
      }
    }
  }

  // Deterministic offline / undeployed Edge Function fallback (never exposes rubrics)
  const maxPts = Number(payload.max_points || 3);
  const attempt = Number(reqBody.attempt_number || 1);
  const det = reqBody.deterministic_eval || null;
  if (reqBody.exam_mode || reqBody.max_retries === 0) {
    return {
      success: true,
      source: "offline_exam_record",
      status: "recorded_exam",
      allow_retry: false,
      socratic_question: null,
      summary: "Recorded in Exam Lockdown Mode. Final grading unlocks when reviewed."
    };
  }
  const hasDiagram = Boolean(reqBody.diagram_json && (reqBody.diagram_json.vectorCount > 0 || reqBody.diagram_json.series?.some(s => !s.metrics?.empty) || reqBody.diagram_json.points?.length > 0));
  const textLen = String(reqBody.response_text || "").trim().length;
  const detScore = typeof det?.scoreRatio === "number"
    ? Math.round(det.scoreRatio * maxPts * 2) / 2
    : (textLen >= 35 || hasDiagram ? Math.max(1, Math.round(maxPts * 0.65)) : 0);

  if (attempt === 1 && reqBody.max_retries >= 1) {
    return {
      success: true,
      source: "offline_socratic_coach",
      status: "socratic_hint",
      allow_retry: true,
      max_points: maxPts,
      provisional_score: Math.min(maxPts, detScore),
      strengths: det?.matchedChecks?.length ? det.matchedChecks : (textLen > 15 ? ["Written reasoning entered."] : []),
      missing_concepts: det?.summary ? [det.summary] : ["State the fundamental AP Physics principle before substituting variables."],
      socratic_question: det?.summary
        ? `Check your diagram analysis (${det.summary}). How should your vectors or curve slope change so they obey Newton's law / conservation laws?`
        : "Before finalizing your single revision, make sure you explicitly name the governing physics principle and verify every force, direction, or limiting case."
    };
  }

  return {
    success: true,
    source: "offline_final_record",
    status: "final_graded",
    allow_retry: false,
    max_points: maxPts,
    score: Math.max(0, Math.min(maxPts, detScore)),
    rubric_breakdown: [],
    summary: det?.summary || "Submitted and recorded for Teacher Roster review.",
    next_step: "Compare against class discussion once your teacher reveals the rubric."
  };
}

async function saveFrqPartSubmission(row) {
  await ensureSupabaseInitialized();
  const verifiedEmail = (typeof window !== "undefined" && window.VECTORSELECT_STUDENT_EMAIL)
    ? String(window.VECTORSELECT_STUDENT_EMAIL).trim().toLowerCase()
    : "";
  const cleanRow = {
    join_code: normalizeCode(row.join_code),
    student_name: String(row.student_name || "").trim(),
    ...(verifiedEmail ? { student_email: verifiedEmail } : {}),
    assessment_id: String(row.assessment_id || ""),
    question_id: String(row.question_id || ""),
    part_index: Number(row.part_index || 0),
    attempt_number: Number(row.attempt_number || 1),
    response_text: String(row.response_text || ""),
    diagram_json: row.diagram_json || null,
    diagram_svg: String(row.diagram_svg || ""),
    paste_flagged: Boolean(row.paste_flagged),
    paste_chars: Number(row.paste_chars || 0),
    active_edit_seconds: Number(row.active_edit_seconds || 0),
    ai_score: row.ai_score !== undefined && row.ai_score !== null ? Number(row.ai_score) : null,
    max_points: Number(row.max_points || 1),
    ai_feedback: row.ai_feedback || null,
    teacher_override_score: row.teacher_override_score !== undefined ? row.teacher_override_score : null,
    teacher_note: String(row.teacher_note || ""),
    submitted_at: row.submitted_at || new Date().toISOString()
  };

  // Mirror locally
  const list = localFrqSubmissions().filter(
    r => !(normalizeCode(r.join_code) === cleanRow.join_code && r.student_name === cleanRow.student_name && r.question_id === cleanRow.question_id)
  );
  list.push(cleanRow);
  saveLocalFrqSubmissions(list);

  if (!supabaseClient) {
    const restRes = await supabaseRestFetch("frq_submissions?on_conflict=join_code,student_name,question_id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: [cleanRow]
    });
    if (!restRes.error) {
      const savedRow = Array.isArray(restRes.data) ? restRes.data[0] : restRes.data;
      return { success: true, source: "supabase", data: savedRow || cleanRow };
    }
    return { success: true, source: "localStorage", data: cleanRow };
  }
  let { data, error } = await supabaseClient
    .from("frq_submissions")
    .upsert([cleanRow], { onConflict: "join_code,student_name,question_id" })
    .select()
    .maybeSingle();
  if (error && cleanRow.student_email && (error.code === "42703" || /student_email/i.test(String(error.message || "")))) {
    const fallbackRow = { ...cleanRow };
    delete fallbackRow.student_email;
    const retry = await supabaseClient
      .from("frq_submissions")
      .upsert([fallbackRow], { onConflict: "join_code,student_name,question_id" })
      .select()
      .maybeSingle();
    data = retry.data;
    error = retry.error;
  }
  if (error) {
    console.warn("FRQ submission upsert failed:", error);
    return { success: false, source: "localStorage", data: cleanRow, error };
  }
  return { success: true, source: "supabase", data: data || cleanRow };
}

async function fetchFrqSubmissionsByCode(join_code) {
  await ensureSupabaseInitialized();
  const code = normalizeCode(join_code);
  const localRows = localFrqSubmissions().filter(r => normalizeCode(r.join_code) === code);
  if (!supabaseClient) {
    const restRes = await supabaseRestFetch(
      `frq_submissions?select=*&join_code=eq.${encodeURIComponent(code)}&order=part_index.asc`
    );
    if (!restRes.error && Array.isArray(restRes.data)) {
      const merged = new Map();
      localRows.forEach(r => merged.set(`${r.student_name}::${r.question_id}`, r));
      restRes.data.forEach(r => merged.set(`${r.student_name}::${r.question_id}`, r));
      return Array.from(merged.values());
    }
    return localRows;
  }
  const { data, error } = await supabaseClient
    .from("frq_submissions")
    .select("*")
    .eq("join_code", code)
    .order("part_index", { ascending: true });
  if (error) {
    console.warn("fetchFrqSubmissionsByCode failed:", error);
    return localRows;
  }
  const merged = new Map();
  localRows.forEach(r => merged.set(`${r.student_name}::${r.question_id}`, r));
  (data || []).forEach(r => merged.set(`${r.student_name}::${r.question_id}`, r));
  return Array.from(merged.values());
}

async function overrideFrqScore(join_code, student_name, question_id, score, note = "") {
  await ensureSupabaseInitialized();
  const code = normalizeCode(join_code);
  const numScore = Number(score);
  const updatedLocal = localFrqSubmissions().map(r => (
    normalizeCode(r.join_code) === code && r.student_name === student_name && r.question_id === question_id
      ? { ...r, teacher_override_score: numScore, teacher_note: note }
      : r
  ));
  saveLocalFrqSubmissions(updatedLocal);

  if (!supabaseClient) return { success: true, source: "localStorage" };
  const { data, error } = await supabaseClient
    .from("frq_submissions")
    .update({ teacher_override_score: numScore, teacher_note: note })
    .eq("join_code", code)
    .eq("student_name", student_name)
    .eq("question_id", question_id)
    .select()
    .maybeSingle();
  if (error) return { success: false, error };
  return { success: true, source: "supabase", data };
}

window.gradeFrqPartViaEdgeFunction = gradeFrqPartViaEdgeFunction;
window.saveFrqPartSubmission = saveFrqPartSubmission;
window.fetchFrqSubmissionsByCode = fetchFrqSubmissionsByCode;
window.overrideFrqScore = overrideFrqScore;

// =============================================================================
// Student Roster Auth (Passwordless School Email OTP + Optional Password)
// & Personal "My Past Work" Portfolio + Teacher Roster CRUD
// =============================================================================
const STUDENT_SCHOOL_DOMAIN = "hd.kaiwenacademy.cn";
const PORTAL_CONFIG_EMAIL = "__portal_config__@vectorselect.local";

async function getPortalStudentAuthSetting() {
  const res = await callStudentAuthEdgeFunction({ action: "portal_config" });
  if (res && typeof res.require_student_login === "boolean") {
    return { success: true, require_student_login: res.require_student_login };
  }
  return { success: false, require_student_login: true };
}

async function getTeacherAuthPayload() {
  await ensureSupabaseInitialized();
  let token = "";
  if (supabaseClient) {
    try {
      const { data } = await supabaseClient.auth.getSession();
      token = data?.session?.access_token || "";
    } catch (_) {}
  }
  return { token, pin: "" };
}

async function setPortalStudentAuthSetting(requireLogin) {
  const { token, pin } = await getTeacherAuthPayload();
  const res = await callStudentAuthEdgeFunction({
    action: "teacher_set_portal_config",
    require_student_login: Boolean(requireLogin),
    teacher_passcode: pin
  }, token);
  if (!res || res.success !== true) {
    return { success: false, error: res?.error || "Could not update login toggle." };
  }
  return { success: true, require_student_login: Boolean(res.require_student_login) };
}

function normalizeStudentSchoolEmail(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (!s) return "";
  if (!s.includes("@") && /^[a-z0-9._-]{2,32}$/.test(s)) {
    return `${s}@${STUDENT_SCHOOL_DOMAIN}`;
  }
  return s;
}

async function callStudentAuthEdgeFunction(payload, accessToken = "") {
  await ensureSupabaseInitialized();
  const { url, anonKey } = getSupabaseCredentials();
  if (!url || !anonKey) {
    return { error: "Supabase credentials not configured." };
  }
  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${accessToken || anonKey}`,
    "Content-Type": "application/json"
  };
  let lastErr = "Network error reaching student-auth service.";
  for (const fnSlug of ["swift-service", "student-auth"]) {
    try {
      const resp = await fetch(`${url}/functions/v1/${encodeURIComponent(fnSlug)}`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload || {})
      });
      if (resp.status === 404) {
        lastErr = "HTTP 404";
        continue;
      }
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        return { ...json, error: json.error || json.message || `HTTP ${resp.status}`, status: resp.status };
      }
      return { ...json, status: resp.status };
    } catch (err) {
      lastErr = err?.message || lastErr;
    }
  }
  return { error: lastErr };
}

async function checkStudentRosterViaEdgeFunction(rawEmail) {
  const email = normalizeStudentSchoolEmail(rawEmail);
  if (!email) return { allowed: false, message: "Please enter your school email (or Student ID)." };
  return await callStudentAuthEdgeFunction({ action: "check_roster", email });
}

async function sendStudentEmailOtp(rawEmail) {
  await ensureSupabaseInitialized();
  const email = normalizeStudentSchoolEmail(rawEmail);
  const rosterCheck = await checkStudentRosterViaEdgeFunction(email);
  if (!rosterCheck || rosterCheck.allowed !== true) {
    return {
      success: false,
      error: rosterCheck?.message || rosterCheck?.error || "This email is not on Mr. F's active class roster."
    };
  }
  if (!supabaseClient) {
    return { success: false, error: "Auth client unavailable. Please reload the page." };
  }
  const redirectUrl = (typeof window !== "undefined" && window.location && /^https?:\/\//i.test(window.location.href))
    ? `${window.location.origin}${window.location.pathname}`
    : undefined;
  const { error } = await supabaseClient.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      ...(redirectUrl ? { emailRedirectTo: redirectUrl } : {})
    }
  });
  if (error) {
    return { success: false, error: error.message || "Could not send login code." };
  }
  return { success: true, email, student: rosterCheck.student };
}

async function verifyStudentEmailOtp(rawEmail, rawToken) {
  await ensureSupabaseInitialized();
  const email = normalizeStudentSchoolEmail(rawEmail);
  const token = String(rawToken || "").replace(/\s+/g, "").trim();
  if (!email || !token) {
    return { success: false, error: "Please enter both your school email and the 6-digit code." };
  }
  if (!supabaseClient) {
    return { success: false, error: "Auth client unavailable. Please reload." };
  }
  let verifyRes = await supabaseClient.auth.verifyOtp({ email, token, type: "email" });
  if (verifyRes.error) {
    // Fallback for first-time signup token type
    verifyRes = await supabaseClient.auth.verifyOtp({ email, token, type: "signup" });
  }
  if (verifyRes.error || !verifyRes.data?.session?.access_token) {
    return { success: false, error: verifyRes.error?.message || "Invalid or expired 6-digit code." };
  }
  const check = await callStudentAuthEdgeFunction(
    { action: "verify_session" },
    verifyRes.data.session.access_token
  );
  if (!check || check.allowed !== true) {
    await supabaseClient.auth.signOut().catch(() => {});
    return { success: false, error: check?.error || "Account is not on Mr. F's active roster." };
  }
  return { success: true, student: check.student, session: verifyRes.data.session };
}

async function firstTimeSetupStudentPassword(rawEmail, password) {
  await ensureSupabaseInitialized();
  const email = normalizeStudentSchoolEmail(rawEmail);
  const pwd = String(password || "");
  if (!email || !email.includes("@")) {
    return { success: false, error: "Please enter your school email or Student ID." };
  }
  if (pwd.length < 6) {
    return { success: false, error: "Password must be at least 6 characters." };
  }
  const setupRes = await callStudentAuthEdgeFunction({
    action: "first_time_setup",
    email,
    password: pwd
  });
  if (!setupRes || setupRes.success !== true) {
    return { success: false, error: setupRes?.error || setupRes?.message || "Could not set up your account." };
  }
  if (!supabaseClient) {
    return { success: false, error: "Auth client unavailable. Please reload." };
  }
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password: pwd });
  if (error || !data?.session?.access_token) {
    return { success: false, error: error?.message || "Password created, please try signing in." };
  }
  return { success: true, student: setupRes.student, session: data.session };
}

async function teacherResetStudentPassword(rawEmail, newPassword = "") {
  const email = normalizeStudentSchoolEmail(rawEmail);
  const { token, pin } = await getTeacherAuthPayload();
  const res = await callStudentAuthEdgeFunction({
    action: "teacher_reset_password",
    email,
    new_password: String(newPassword || "").trim(),
    teacher_passcode: pin
  }, token);
  if (!res || res.success !== true) {
    return { success: false, error: res?.error || "Could not reset student password." };
  }
  return { success: true, mode: res.mode };
}

async function signInStudentWithPassword(rawEmail, password) {
  await ensureSupabaseInitialized();
  const email = normalizeStudentSchoolEmail(rawEmail);
  const rosterCheck = await checkStudentRosterViaEdgeFunction(email);
  if (!rosterCheck || rosterCheck.allowed !== true) {
    return {
      success: false,
      error: rosterCheck?.message || rosterCheck?.error || "This email is not on Mr. F's active class roster."
    };
  }
  if (!supabaseClient) {
    return { success: false, error: "Auth client unavailable. Please reload." };
  }
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error || !data?.session?.access_token) {
    return {
      success: false,
      error: error?.message || "Incorrect password. Ask Mr. F to click Reset Pwd in Teacher Hub if you forgot it."
    };
  }
  return { success: true, student: rosterCheck.student, session: data.session };
}

async function setStudentAccountPassword(newPassword) {
  await ensureSupabaseInitialized();
  const pwd = String(newPassword || "");
  if (pwd.length < 6) {
    return { success: false, error: "Password must be at least 6 characters." };
  }
  if (!supabaseClient) return { success: false, error: "Auth client unavailable." };
  const { error } = await supabaseClient.auth.updateUser({ password: pwd });
  if (error) return { success: false, error: error.message || "Could not update password." };
  return { success: true };
}

async function getVerifiedStudentSession() {
  await ensureSupabaseInitialized();
  if (!supabaseClient) return { authenticated: false, student: null, accessToken: "" };
  try {
    const { data } = await supabaseClient.auth.getSession();
    const token = data?.session?.access_token || "";
    if (!token) return { authenticated: false, student: null, accessToken: "" };
    const check = await callStudentAuthEdgeFunction({ action: "verify_session" }, token);
    if (!check || check.allowed !== true) {
      if (check?.status === 401 || check?.status === 403) {
        await supabaseClient.auth.signOut().catch(() => {});
      }
      return { authenticated: false, student: null, accessToken: "" };
    }
    return { authenticated: true, student: check.student, accessToken: token };
  } catch (_) {
    return { authenticated: false, student: null, accessToken: "" };
  }
}

async function signOutStudentAccount() {
  await ensureSupabaseInitialized();
  if (supabaseClient) {
    await supabaseClient.auth.signOut().catch(() => {});
  }
  return { success: true };
}

async function fetchStudentPortfolio() {
  await ensureSupabaseInitialized();
  if (!supabaseClient) return { success: false, items: [], active_assignments: [], error: "Auth client unavailable." };
  const { data } = await supabaseClient.auth.getSession();
  const token = data?.session?.access_token || "";
  if (!token) return { success: false, items: [], active_assignments: [], error: "Not signed in." };
  const res = await callStudentAuthEdgeFunction({ action: "my_portfolio" }, token);
  if (res.error) return { success: false, items: [], active_assignments: [], error: res.error };
  return {
    success: true,
    student: res.student,
    items: Array.isArray(res.items) ? res.items : [],
    active_assignments: Array.isArray(res.active_assignments) ? res.active_assignments : []
  };
}

// Teacher Roster CRUD (server-verified via student-auth Edge Function)
async function fetchStudentRoster() {
  const { token, pin } = await getTeacherAuthPayload();
  const res = await callStudentAuthEdgeFunction({
    action: "teacher_list_roster",
    teacher_passcode: pin
  }, token);
  if (!res || res.success !== true) {
    return { success: false, rows: [], require_student_login: true, error: res?.error || "Could not load student roster." };
  }
  return {
    success: true,
    rows: res.rows || [],
    require_student_login: res.require_student_login !== false
  };
}

async function upsertStudentRosterMember({ email, english_name, class_name, aliases, is_active = true }) {
  const cleanEmail = normalizeStudentSchoolEmail(email);
  const cleanName = String(english_name || "").trim();
  const cleanClass = String(class_name || "AP Physics 1").trim();
  if (!cleanEmail || !cleanEmail.includes("@") || !cleanName) {
    return { success: false, error: "Valid school email and English name are required." };
  }
  const { token, pin } = await getTeacherAuthPayload();
  const res = await callStudentAuthEdgeFunction({
    action: "teacher_upsert_student",
    email: cleanEmail,
    english_name: cleanName,
    class_name: cleanClass,
    aliases: aliases || [],
    is_active: is_active !== false,
    teacher_passcode: pin
  }, token);
  if (!res || res.success !== true) return { success: false, error: res?.error || "Could not save student." };
  return { success: true, row: res.row };
}

async function toggleStudentRosterActive(id, is_active) {
  const { token, pin } = await getTeacherAuthPayload();
  const res = await callStudentAuthEdgeFunction({
    action: "teacher_toggle_student",
    id,
    is_active: Boolean(is_active),
    teacher_passcode: pin
  }, token);
  if (!res || res.success !== true) return { success: false, error: res?.error || "Could not update student access." };
  return { success: true, row: res.row };
}

async function deleteStudentRosterMember(id) {
  const { token, pin } = await getTeacherAuthPayload();
  const res = await callStudentAuthEdgeFunction({
    action: "teacher_delete_student",
    id,
    teacher_passcode: pin
  }, token);
  if (!res || res.success !== true) return { success: false, error: res?.error || "Could not remove student." };
  return { success: true };
}

window.getPortalStudentAuthSetting = getPortalStudentAuthSetting;
window.setPortalStudentAuthSetting = setPortalStudentAuthSetting;
window.normalizeStudentSchoolEmail = normalizeStudentSchoolEmail;
window.checkStudentRosterViaEdgeFunction = checkStudentRosterViaEdgeFunction;
window.sendStudentEmailOtp = sendStudentEmailOtp;
window.verifyStudentEmailOtp = verifyStudentEmailOtp;
window.firstTimeSetupStudentPassword = firstTimeSetupStudentPassword;
window.teacherResetStudentPassword = teacherResetStudentPassword;
window.signInStudentWithPassword = signInStudentWithPassword;
window.setStudentAccountPassword = setStudentAccountPassword;
window.getVerifiedStudentSession = getVerifiedStudentSession;
window.signOutStudentAccount = signOutStudentAccount;
window.fetchStudentPortfolio = fetchStudentPortfolio;
window.fetchStudentRoster = fetchStudentRoster;
window.upsertStudentRosterMember = upsertStudentRosterMember;
window.toggleStudentRosterActive = toggleStudentRosterActive;
window.deleteStudentRosterMember = deleteStudentRosterMember;
window.getVerifiedTeacherSession = getVerifiedTeacherSession;
window.checkSingleMcqViaServer = checkSingleMcqViaServer;
window.gradeMcqSubmissionViaServer = gradeMcqSubmissionViaServer;

try {
  const assignments = localAssignments().map(normalizeAssignment);
  saveLocalAssignments(assignments);
} catch {
  // Storage is optional in restricted browser contexts.
}
