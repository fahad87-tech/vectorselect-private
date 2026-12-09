#!/usr/bin/env node
/**
 * Comprehensive verification suite for:
 *  - APP1 & APPC "Semester 1" unit placement strictly between Unit 5 and Unit 6
 *  - Separated MCQ & FRQ assessments + verified answer keys + zero client-side leaks
 *  - VectorFbdStudio + evaluateFbd (directions, inequalities, rigid-body zones, pseudo-force guard, SVG)
 *  - PhysicsGraphStudio + evaluateGraph (Douglas-Peucker, sketch regions, baseline, scatter best-fit, SVG)
 *  - Supabase schema, Edge Function (grade-frq) & supabase_config FRQ sync/override helpers
 *  - Student & Teacher portal DOM/JS wiring
 */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const BASE = path.dirname(__dirname);

console.log("=== VectorSelect Semester 1 & FRQ Verification Suite ===");

// ---------------------------------------------------------------------------
// 1. Dataset Ordering, MCQ/FRQ Separation & Zero Leak Verification
// ---------------------------------------------------------------------------
const exams = JSON.parse(fs.readFileSync(path.join(BASE, "data", "exams.json"), "utf8"));
const answerKeys = JSON.parse(fs.readFileSync(path.join(BASE, "data", "answer_keys.json"), "utf8"));
const frqRubrics = JSON.parse(fs.readFileSync(path.join(BASE, "data", "frq_rubrics.json"), "utf8"));
const bundleCode = fs.readFileSync(path.join(BASE, "data", "exams_bundle.js"), "utf8");

for (const sk of ["APP1", "APPC"]) {
  const unitKeys = Object.keys(exams.subjects[sk].units);
  const idxU5 = unitKeys.indexOf("Unit 5");
  const idxSem1 = unitKeys.indexOf("Semester 1");
  const idxU6 = unitKeys.indexOf("Unit 6");
  assert(idxU5 !== -1 && idxSem1 === idxU5 + 1 && idxU6 === idxSem1 + 1,
    `${sk}: Semester 1 must sit strictly between Unit 5 and Unit 6 (order: ${unitKeys.join(", ")})`);
  assert.strictEqual(exams.subjects[sk].units["Semester 1"].display_order, 5.5);
}

const app1Sem1 = exams.subjects.APP1.units["Semester 1"].assessments;
const appcSem1 = exams.subjects.APPC.units["Semester 1"].assessments;
const app1Unit4 = exams.subjects.APP1.units["Unit 4"].assessments;
const u4BulletFrq = app1Unit4.find(a => a.id === "app1_unit4_frq_bullet_block");
assert(u4BulletFrq, "APP1 Unit 4 should include app1_unit4_frq_bullet_block");
assert.strictEqual(u4BulletFrq.format, "frq");
assert.strictEqual(u4BulletFrq.total_points, 12);
assert.strictEqual(u4BulletFrq.question_count, 6);
assert(u4BulletFrq.questions[1].part_label === "Part (b)" && u4BulletFrq.questions[1].prompt_text.toLowerCase().includes("impulse"),
  "Unit 4 Bullet-Block FRQ Part (b) must ask for impulse");
assert.strictEqual(app1Sem1.filter(a => a.format === "mcq").length, 4, "APP1 Sem1 should have 4 MCQ assessments");
assert.strictEqual(app1Sem1.filter(a => a.format === "frq").length, 9, "APP1 Sem1 should have 9 FRQ assessments");
assert.strictEqual(appcSem1.filter(a => a.format === "mcq").length, 1, "APPC Sem1 should have 1 full MCQ practice exam");
assert.strictEqual(appcSem1.filter(a => a.format === "frq").length, 11, "APPC Sem1 should have 11 FRQ assessments");

// Check every card image referenced in Semester 1 & Unit 4 FRQ actually exists on disk
for (const a of [...app1Sem1, ...appcSem1, u4BulletFrq]) {
  for (const q of a.questions) {
    assert(fs.existsSync(path.join(BASE, q.card_image)), `Missing card image: ${q.card_image}`);
    // Ensure zero leaks in client-delivered exams.json
    assert.strictEqual(q.correct_answer, undefined, `Client exams.json leaked correct_answer on ${q.question_id}`);
    assert.strictEqual(q.rubric_text, undefined, `Client exams.json leaked rubric_text on ${q.question_id}`);
    assert.strictEqual(q.sample_response, undefined, `Client exams.json leaked sample_response on ${q.question_id}`);
  }
  if (a.format === "mcq") {
    assert(answerKeys[a.id] && answerKeys[a.id].keys.length === a.question_count, `Missing answer keys for ${a.id}`);
  }
}
assert.strictEqual(frqRubrics.length, 94, "Expected 94 server-only FRQ rubric parts (Sem1 + Unit 4 Bullet-Block + APPC U4 Cart Collision ED + APP1 U4 Blocks/Carts ED + APPC U4 Rocket/Sinestro + split ED parts)");
assert(!bundleCode.includes("Official Scoring Rubric") && !bundleCode.includes('"rubric_text"'),
  "exams_bundle.js must never contain FRQ rubrics");
console.log("✔ Test 1 Passed: APP1 & APPC Semester 1 unit order (after Unit 5), MCQ/FRQ counts & zero leaks verified.");

// ---------------------------------------------------------------------------
// 2. VectorFbdStudio & evaluateFbd Geometry + Pseudo-Force Guard
// ---------------------------------------------------------------------------
const fbdMod = require(path.join(BASE, "data", "frq_fbd_canvas.js"));
const { VectorFbdStudio, evaluateFbd } = fbdMod;

// Test valid FBD with inequality F_N > F_g (Vertical Circle Book Part b.i)
const u2aRubric = frqRubrics.find(r => r.question_id === "app1_sem1_frq_u2a_p2");
const resValidFbd = evaluateFbd({
  bodies: [{
    label: "Book",
    vectors: [
      { label: "F_N", zone: "center", angleDeg: 90, magnitude: 2.6 },
      { label: "F_g", zone: "center", angleDeg: 270, magnitude: 1.4 }
    ]
  }]
}, u2aRubric.expected_structure);
assert.strictEqual(resValidFbd.scoreRatio, 1, `Expected perfect FBD scoreRatio, got ${resValidFbd.scoreRatio}: ${resValidFbd.summary}`);

// Reject illegal pseudo-force "ma" / "Fc" and detect violated length inequality F_N > F_g
const resBadFbd = evaluateFbd({
  bodies: [{
    label: "Book",
    vectors: [
      { label: "F_N", zone: "center", angleDeg: 90, magnitude: 1.2 },
      { label: "F_g", zone: "center", angleDeg: 270, magnitude: 2.0 },
      { label: "F_c (centripetal)", zone: "center", angleDeg: 90, magnitude: 1.0 }
    ]
  }]
}, u2aRubric.expected_structure);
assert(resBadFbd.illegalVectors.length === 1 && resBadFbd.inequalityErrors.length === 1 && resBadFbd.scoreRatio < 1,
  "evaluateFbd must flag illegal centripetal vector and violated inequality F_N > F_g");

// Rigid-body snap zone check (Roll 2 tension at right_edge)
const rollRubric = frqRubrics.find(r => r.question_id === "app1_sem1_frq_u5_3_p1");
const resWrongZone = evaluateFbd({
  bodies: [
    { label: "Roll 1", vectors: [{ label: "F_g", zone: "center", angleDeg: 270, magnitude: 2.0 }] },
    { label: "Roll 2", vectors: [
      { label: "F_g", zone: "center", angleDeg: 270, magnitude: 2.0 },
      { label: "F_T", zone: "center", angleDeg: 90, magnitude: 1.0 } // wrong zone! should be right_edge
    ]}
  ]
}, rollRubric.expected_structure);
assert(resWrongZone.zoneErrors.length === 1, "Rigid-body FBD must catch F_T placed at center instead of right_edge");

// VectorFbdStudio state + SVG serialization headless test
const studioFbd = new VectorFbdStudio(null, { mode: "point", bodyLabel: "Book" }, {
  bodies: [{ label: "Book", vectors: [{ id: "v1", label: "F_N", zone: "center", angleDeg: 90, magnitude: 2.0 }] }]
});
const semStateFbd = studioFbd.getSemanticState();
assert.strictEqual(semStateFbd.vectorCount, 1);
assert(studioFbd.getSvgString().includes("<svg") && studioFbd.getSvgString().includes("F_N"));
console.log("✔ Test 2 Passed: VectorFbdStudio serialization, SVG export, rigid-body zones & pseudo-force guard verified.");

// ---------------------------------------------------------------------------
// 3. PhysicsGraphStudio & evaluateGraph (Douglas-Peucker, Regions, Scatter Best-Fit)
// ---------------------------------------------------------------------------
const graphMod = require(path.join(BASE, "data", "frq_graph_canvas.js"));
const { PhysicsGraphStudio, evaluateGraph, douglasPeucker } = graphMod;

// Water valve Torricelli curve: zero on [0..0.33], concave down increasing on [0.37..0.95]
const pts = [];
for (let i = 0; i <= 30; i++) {
  const x = i / 30;
  const y = x <= 0.35 ? 0 : Math.sqrt((x - 0.35) / 0.65);
  pts.push({ x, y });
}
assert(douglasPeucker(pts, 0.02).length < pts.length, "Douglas-Peucker should reduce point count");

const studioGraph = new PhysicsGraphStudio(null, { mode: "sketch", xLabel: "Depth", yLabel: "Speed" }, {
  series: [{ name: "v(d)", rawPoints: pts }]
});
const graphState = studioGraph.getSemanticState();
const u1GraphRubric = frqRubrics.find(r => r.question_id === "app1_sem1_frq_u1_p3");
const resGraph = evaluateGraph(graphState, u1GraphRubric.expected_structure);
assert.strictEqual(resGraph.scoreRatio, 1, `Expected perfect Torricelli sketch evaluation, got ${resGraph.scoreRatio}: ${resGraph.summary}`);
assert(studioGraph.getSvgString().includes("<svg") && studioGraph.getSvgString().includes("<path"));

// Scatter Best-Fit live slope computation & verification (APPC E1 U4 targetSlope 10.67)
const u4ScatterRubric = frqRubrics.find(r => r.question_id === "appc_sem1_frq_e1_u4_p4a");
const studioScatter = new PhysicsGraphStudio(null, {
  mode: "scatter_bestfit",
  xMin: 0, xMax: 0.07, yMin: 0, yMax: 0.7,
  presetPoints: [{ x: 0.01, y: 0.125 }, { x: 0.04, y: 0.44 }]
}, {
  points: [{ x: 0.01, y: 0.125 }, { x: 0.04, y: 0.44 }],
  bestFitPts: [{ x: 0.01, y: 0.11 }, { x: 0.06, y: 0.64 }] // slope = 10.6
});
const scatterState = studioScatter.getSemanticState();
assert(Math.abs(scatterState.bestFitStats.slope - 10.6) < 0.05);
const resScatter = evaluateGraph(scatterState, u4ScatterRubric.expected_structure);
assert.strictEqual(resScatter.scoreRatio, 1);
console.log("✔ Test 3 Passed: PhysicsGraphStudio Douglas-Peucker, concavity/region checks, scatter best-fit & SVG verified.");

// ---------------------------------------------------------------------------
// 4. Schema Security, Edge Function Proxy & supabase_config FRQ Sync
// ---------------------------------------------------------------------------
const schemaSql = fs.readFileSync(path.join(BASE, "supabase_schema.sql"), "utf8");
assert(schemaSql.includes("create table if not exists public.frq_rubrics"), "Missing frq_rubrics table");
assert(schemaSql.includes("alter table public.frq_rubrics enable row level security;"), "frq_rubrics must enable RLS");
assert(!/create policy .* on public\.frq_rubrics/i.test(schemaSql), "frq_rubrics must NOT have anon/public SELECT policy");
assert(schemaSql.includes("create table if not exists public.frq_submissions"), "Missing frq_submissions table");
assert(schemaSql.includes("part_timers_seconds jsonb"), "Missing part_timers_seconds column on active_assignments");

const supabaseCfgCode = fs.readFileSync(path.join(BASE, "supabase_config.js"), "utf8");
assert(supabaseCfgCode.includes('"part_timers_seconds"'), "CLOUD_ASSIGNMENT_COLUMNS must include part_timers_seconds");

const edgeFn = fs.readFileSync(path.join(BASE, "supabase", "functions", "grade-frq", "index.ts"), "utf8");
assert(edgeFn.includes("llama-3.3-70b-versatile") && edgeFn.includes("GROQ_API_KEY"), "Edge function must integrate Groq Free");
assert(edgeFn.includes("gemini-2.5-flash") && edgeFn.includes("GEMINI_API_KEY"), "Edge function must integrate Gemini Flash backup");
assert(edgeFn.includes("socratic_hint") && edgeFn.includes("final_graded") && edgeFn.includes("recorded_exam"),
  "Edge function must enforce Homework 1-retry Socratic flow and Exam Lockdown mode");

// Sandbox check supabase_config.js FRQ exports & fallback behavior
const sbSandbox = {
  console, window: {}, document: {}, localStorage: { getItem: () => null, setItem: () => {} },
  sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  supabase: { createClient: () => ({}) },
  fetch: async () => ({ ok: false }),
  Date, Math, Object, Array, JSON, String, Number, Boolean, Set, Map, Promise, setTimeout
};
sbSandbox.window = sbSandbox;
sbSandbox.globalThis = sbSandbox;
vm.createContext(sbSandbox);
vm.runInContext(fs.readFileSync(path.join(BASE, "supabase_public_config.js"), "utf8"), sbSandbox);
vm.runInContext(fs.readFileSync(path.join(BASE, "supabase_config.js"), "utf8"), sbSandbox);
assert(typeof sbSandbox.gradeFrqPartViaEdgeFunction === "function");
assert(typeof sbSandbox.saveFrqPartSubmission === "function");
assert(typeof sbSandbox.fetchFrqSubmissionsByCode === "function");
assert(typeof sbSandbox.overrideFrqScore === "function");
// Exercise local FRQ storage helpers directly so ReferenceError (e.g. missing readJsonStorage) can never regress
sbSandbox.localFrqSubmissions();
sbSandbox.saveLocalFrqSubmissions([{ join_code: "TEST01", student_name: "Cerelia", question_id: "q1", ai_score: 2.5 }]);
assert(sbSandbox.localFrqSubmissions().length === 1, "localFrqSubmissions must round-trip without throwing");
console.log("✔ Test 4 Passed: Supabase schema security (no anon rubric read), Edge Function proxy & client helpers verified.");

// ---------------------------------------------------------------------------
// 5. Portal HTML/JS Integration (teacher.html & index.html)
// ---------------------------------------------------------------------------
const teacherHtml = fs.readFileSync(path.join(BASE, "teacher.html"), "utf8");
const indexHtml = fs.readFileSync(path.join(BASE, "index.html"), "utf8");

assert(teacherHtml.includes("data/frq_fbd_canvas.js") && teacherHtml.includes("data/frq_graph_canvas.js"),
  "teacher.html must include FRQ FBD and Graph studio scripts");
assert(teacherHtml.includes("getUnitDisplayOrder") && teacherHtml.includes("teacher-unit-pills") && teacherHtml.includes("teacher-frq-options-card"),
  "teacher.html missing unit pills or FRQ dispatch controls");
assert(teacherHtml.includes("setTeacherFrqChances") && teacherHtml.includes("toggleAssignmentFrqChances") && teacherHtml.includes("toggleLiveFrqChances"),
  "teacher.html missing 1-or-0 FRQ chances toggle functions");
assert(teacherHtml.includes('selectWizardPacing("student_led")'),
  "teacher.html initTeacherApp must synchronize default pacing to student_led");
assert(teacherHtml.includes("refreshTeacherFrqConsensus") && teacherHtml.includes("applyFrqTeacherOverride") && teacherHtml.includes("lcDirectAdvancePart"),
  "teacher.html missing Class FRQ Consensus Overlay, Roster Score Override, or direct FRQ part advance");
assert(teacherHtml.includes("renderTeacherFrqPartTimers") && teacherHtml.includes("getLivePartDurationSeconds") && teacherHtml.includes("teacher-frq-timers-wrap"),
  "teacher.html missing per-part FRQ timer builder and live part duration helper");

assert(indexHtml.includes("data/frq_fbd_canvas.js") && indexHtml.includes("data/frq_graph_canvas.js"),
  "index.html must include FRQ FBD and Graph studio scripts");
assert(!indexHtml.includes("frq_interactive_scenes.js") && !teacherHtml.includes("frq_interactive_scenes.js"),
  "Legacy bespoke FRQ cartoon scenes script should not be loaded");
assert(indexHtml.includes('https://cdn.jsdelivr.net/npm/mathlive') && indexHtml.includes('id="frq-math-step-input"') && indexHtml.includes('id="frq-final-answer-input"'),
  "index.html must include MathLive CDN and Visual Equation Builder + Final Answer math-fields");
assert(indexHtml.includes('id="view-frq-runner"') && indexHtml.includes('id="frq-stem-card"') && indexHtml.includes("handleFrqTextPaste") && indexHtml.includes("submitFrqPartCheck") && indexHtml.includes('id="frq-teacher-timer-pill"'),
  "index.html missing split-screen FRQ runner, native stem card, Paste Guard, Socratic check, or teacher-led part timer pill");
assert(indexHtml.includes('function escapeHtml('), "index.html must define escapeHtml");
assert(indexHtml.indexOf("let frqPartsState") > 0 && indexHtml.indexOf("let frqPartsState") < indexHtml.lastIndexOf("initStudentApp();"),
  "let frqPartsState must be declared before initStudentApp() executes to prevent TDZ crash");
assert(indexHtml.includes('currentAssignment.quiz_mode !== "teacher_led" || currentAssignment.is_started === true'),
  "index.html must auto-start student_led assignments without waiting for teacher lobby start");

// Verify all 21 FRQs (20 Semester 1 + Unit 4 Bullet-Block) use dark-studio figure_only native stem mode
for (const a of [...app1Sem1, ...appcSem1, u4BulletFrq].filter(x => x.format === "frq")) {
  assert.strictEqual(a.figure_only, true, `${a.id} must use figure_only native stem mode`);
  assert(a.stem_text && a.stem_text.length > 30, `${a.id} must include written stem_text`);
  if (a.figure_image) assert(fs.existsSync(path.join(BASE, a.figure_image)), `Missing figure_image for ${a.id}: ${a.figure_image}`);
  if (Array.isArray(a.figure_images)) {
    for (const fi of a.figure_images) {
      assert(fs.existsSync(path.join(BASE, fi.src)), `Missing multi-figure image for ${a.id}: ${fi.src}`);
    }
  }
  for (const q of a.questions) {
    if (q.part_figure_image) {
      assert(fs.existsSync(path.join(BASE, q.part_figure_image)), `Missing part_figure_image on ${q.question_id}: ${q.part_figure_image}`);
    }
  }
}

// Runtime DOM smoke test of FRQ navigation, 1/0 chances toggle, Teacher-Led sync, and Post-Submit Answer Review
const inlineScripts = [...indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const mainScript = inlineScripts.find(s => s.includes("function renderFrqPart("));
assert(mainScript, "Could not locate main inline script containing renderFrqPart");
const mockEls = {};
const createMockNode = (id = "") => ({
  id, textContent: "", innerHTML: "", value: "", src: "", disabled: false, style: {}, dataset: {},
  className: "", children: [],
  appendChild(child) { this.children.push(child); return child; },
  querySelector: () => null,
  querySelectorAll: () => [],
  classList: {
    _set: new Set(),
    add(...cs) { cs.forEach(c => this._set.add(c)); },
    remove(...cs) { cs.forEach(c => this._set.delete(c)); },
    toggle(c, force) { if (force === undefined) { this._set.has(c) ? this._set.delete(c) : this._set.add(c); } else if (force) this._set.add(c); else this._set.delete(c); },
    contains(c) { return this._set.has(c); }
  },
  addEventListener: () => {}
});
const getMockEl = (id) => {
  if (!mockEls[id]) mockEls[id] = createMockNode(id);
  return mockEls[id];
};
const uiSandbox = {
  console, window: null, addEventListener: () => {}, removeEventListener: () => {},
  getServerNowMs: () => Date.now(),
  getServerNowIso: () => new Date().toISOString(),
  document: {
    readyState: "loading",
    getElementById: getMockEl,
    createElement: (tag) => createMockNode(tag),
    addEventListener: () => {},
    removeEventListener: () => {},
    querySelectorAll: () => [],
    body: createMockNode("body")
  },
  navigator: { clipboard: {} }, localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  location: { search: "", href: "https://example.test/index.html" },
  Date, Math, Object, Array, JSON, String, Number, Boolean, Set, Map, Promise,
  setTimeout: () => 1, clearTimeout: () => {}, setInterval: () => 1, clearInterval: () => {}
};
uiSandbox.window = uiSandbox;
uiSandbox.globalThis = uiSandbox;
vm.createContext(uiSandbox);
vm.runInContext(mainScript, uiSandbox);
const realFrq = app1Sem1.find(a => a.id === "app1_sem1_frq_u1");

(async () => {
  vm.runInContext(`
    currentQuiz = ${JSON.stringify(realFrq)};
    currentAssignment = { join_code: "TEST99", quiz_mode: "student_led", assessment_format: "frq", socratic_retries: 1, allow_student_review: true };
    quizMode = "student_led";
    activeStudent = "SmokeTestStudent";
    initFrqRunner();
  `, uiSandbox);

  assert(mockEls["frq-stem-figure-img"].src.includes("assets/cards/sem1_app1_u1_fig1.png"),
    `Expected dark-studio figure src to be populated cleanly, got '${mockEls["frq-stem-figure-img"].src}'`);
  assert(mockEls["frq-doc-wrapper"].classList.contains("hidden"), "Expected figure_only FRQ to hide scanned PDF viewer");
  assert(mockEls["frq-part-prompt-text"].textContent.includes("Derive an expression"),
    "Expected frq-part-prompt-text to display Part A(i) prompt");
  assert(mockEls["frq-part-pills"].innerHTML.includes("Part A(i)"),
    "Expected frq-part-pills to render sub-part navigation pills");
  assert(mockEls["btn-frq-check-part"].textContent.includes("Socratic Hint"),
    "Expected 1-retry mode to show Socratic Hint button");

  // Student-Led free part navigation
  vm.runInContext(`selectFrqPart(2);`, uiSandbox);
  assert(mockEls["frq-part-badge"].textContent === "Part A(iii)", "Expected selectFrqPart(2) to switch to Part A(iii)");

  // Live Teacher toggle of chances to 0 Retries (None) + Teacher-Led part advance
  vm.runInContext(`
    quizMode = "teacher_led";
    currentAssignment.quiz_mode = "teacher_led";
    syncStudentWithTeacherAssignment({
      current_question_index: 1,
      per_question_seconds: 180,
      socratic_retries: 0,
      discussion_active: false,
      answer_revealed: false
    });
  `, uiSandbox);
  assert(mockEls["frq-part-badge"].textContent === "Part A(ii)", "Expected Teacher-Led sync to advance student to Part A(ii)");
  assert(mockEls["btn-frq-check-part"].textContent.includes("0 Retries"), "Expected live chances=0 toggle to switch student button to 0 Retries");

  // Error recovery in submitFrqPartCheck (button must never remain stuck on Checking...)
  uiSandbox.gradeFrqPartViaEdgeFunction = async () => { throw new Error("network_drop"); };
  await vm.runInContext(`submitFrqPartCheck()`, uiSandbox);
  assert(!mockEls["btn-frq-check-part"].textContent.includes("Checking") && mockEls["btn-frq-check-part"].disabled === false,
    "submitFrqPartCheck must recover cleanly in finally block on network failure");

  // Full FRQ completion + Right/Partial/Wrong Review View
  uiSandbox.gradeFrqPartViaEdgeFunction = async (req) => ({
    status: "final_graded",
    score: req.question_id.endsWith("_p1") ? 2 : (req.question_id.endsWith("_p2") ? 2 : 0),
    max_points: req.max_points,
    rubric_breakdown: [{ criterion: "Applies Bernoulli / kinematics correctly", earned: true, note: "Good setup" }],
    official_solution: "v = sqrt(2 g d0)",
    summary: "Evaluated against official rubric."
  });
  uiSandbox.saveFrqPartSubmission = async () => ({ success: true });
  uiSandbox.submitStudentExam = async () => ({ success: true, source: "supabase" });

  vm.runInContext(`
    quizMode = "student_led";
    currentAssignment.quiz_mode = "student_led";
    selectFrqPart(0);
    document.getElementById("frq-response-textarea").value = "By Bernoulli, 1/2 rho v^2 = rho g d0 => v = sqrt(2gd0)";
    selectFrqPart(1);
    document.getElementById("frq-response-textarea").value = "x = v * sqrt(2y/g)";
  `, uiSandbox);
  await vm.runInContext(`finishFrqAssessment()`, uiSandbox);

  assert(mockEls["res-score"].textContent === "4 / 10 pts", `Expected 4 / 10 pts on result view, got '${mockEls["res-score"].textContent}'`);
  assert(!mockEls["btn-review-answers"].classList.contains("hidden"), "Expected Review Answers button to unlock after FRQ submission");
  assert(mockEls["btn-view-leaderboard"].classList.contains("hidden"), "Student-Led assignment must hide View Class Leaderboard button on result screen");

  await vm.runInContext(`showReviewView("all")`, uiSandbox);
  assert(mockEls["btn-review-leaderboard"].classList.contains("hidden"), "Student-Led assignment must hide Class Leaderboard button inside Review screen");
  assert(vm.runInContext(`canStudentViewLeaderboard()`, uiSandbox) === false, "canStudentViewLeaderboard must be false for student_led");
  assert(vm.runInContext(`currentAssignment.quiz_mode = "teacher_led"; currentAssignment.show_leaderboard = true; canStudentViewLeaderboard()`, uiSandbox) === true,
    "canStudentViewLeaderboard must allow teacher_led when show_leaderboard is enabled");
  assert(vm.runInContext(`currentAssignment.show_leaderboard = false; canStudentViewLeaderboard()`, uiSandbox) === false,
    "canStudentViewLeaderboard must hide teacher_led when show_leaderboard is disabled");
  const reviewCardsHtml = mockEls["review-questions-list"].children.map(c => c.innerHTML).join("\n");
  assert(reviewCardsHtml.includes("Full Credit (2 / 2 pts)"), "Expected Full Credit badge on Part A(i)");
  assert(reviewCardsHtml.includes("Partial Credit (2 / 3 pts)"), "Expected Partial Credit badge on Part A(ii)");
  assert(reviewCardsHtml.includes("Incorrect / Needs Review (0 / 2 pts)"), "Expected Incorrect badge on unanswered Part A(iii)");
  assert(reviewCardsHtml.includes("v = sqrt(2 g d0)"), "Expected Official Answer & Scoring Solution to render in review cards");

  // Verify Unit 4 native written FRQ hides PDF viewer and renders written stem + diagram-only figure + single active part
  vm.runInContext(`
    currentQuiz = ${JSON.stringify(u4BulletFrq)};
    currentAssignment = { join_code: "U4TEST", quiz_mode: "student_led", assessment_format: "frq", socratic_retries: 1, allow_student_review: true };
    quizMode = "student_led";
    initFrqRunner();
  `, uiSandbox);
  assert(!mockEls["frq-stem-card"].classList.contains("hidden"), "Unit 4 FRQ must show native written stem card");
  assert(mockEls["frq-stem-text"].textContent.includes("100m"), "Unit 4 FRQ must display written stem_text");
  assert(mockEls["frq-doc-wrapper"].classList.contains("hidden"), "Unit 4 FRQ must hide full-page PDF viewer");
  assert(mockEls["frq-stem-figure-img"].src.includes("app1_unit4_frq_bullet_block_p1.png"), "Unit 4 FRQ must display diagram-only figure");
  vm.runInContext(`selectFrqPart(1);`, uiSandbox);
  assert(mockEls["frq-part-badge"].textContent === "Part (b)" && mockEls["frq-part-prompt-text"].textContent.toLowerCase().includes("impulse"),
    "Unit 4 FRQ Part (b) must display impulse prompt cleanly on navigation");

  // Verify multi-figure & per-part figure switching (app1_sem1_frq_u2) and native data table (app1_sem1_frq_ed)
  const u2Frq = app1Sem1.find(a => a.id === "app1_sem1_frq_u2");
  vm.runInContext(`
    currentQuiz = ${JSON.stringify(u2Frq)};
    currentAssignment = { join_code: "U2TEST", quiz_mode: "student_led", assessment_format: "frq", socratic_retries: 1, allow_student_review: true };
    initFrqRunner();
  `, uiSandbox);
  assert(mockEls["frq-part-figure-wrap"].classList.contains("hidden"), "Part (a) of u2 should not show Part (b) velocity graph");
  vm.runInContext(`selectFrqPart(1);`, uiSandbox);
  assert(!mockEls["frq-part-figure-wrap"].classList.contains("hidden") && mockEls["frq-part-figure-img"].src.includes("sem1_app1_u2_fig2.png"),
    "Part (b) of u2 must display the dark-studio velocity-time graph");

  const edFrq = app1Sem1.find(a => a.id === "app1_sem1_frq_ed");
  assert(edFrq.questions[0].part_label === "Part (a)" && edFrq.questions[1].part_label === "Part (b)",
    "app1_sem1_frq_ed Part (a) and Part (b) must be cleanly separated");
  vm.runInContext(`
    currentQuiz = ${JSON.stringify(edFrq)};
    currentAssignment = { join_code: "EDTEST", quiz_mode: "student_led", assessment_format: "frq", socratic_retries: 1, allow_student_review: true };
    initFrqRunner();
  `, uiSandbox);
  assert(mockEls["frq-math-composer-body"].classList.contains("hidden"),
    "Visual Equation Builder must auto-collapse on purely procedural Part (a)");
  vm.runInContext(`selectFrqPart(2);`, uiSandbox);
  assert(!mockEls["frq-part-table-wrap"].classList.contains("hidden") && mockEls["frq-part-table-wrap"].innerHTML.includes("0.76"),
    "Part (c)i of app1_sem1_frq_ed must render native dark-mode experimental data table");

  // Verify new APPC Unit 4 Cart Collision ED FRQ & APP1 Unit 4 Blocks/Spring-Carts ED FRQ
  const app1U4Ed = exams.subjects.APP1.units["Unit 4"].assessments.find(a => a.id === "app1_unit4_frq_ed_blocks_carts");
  assert(app1U4Ed && app1U4Ed.questions.length === 5 && app1U4Ed.total_points === 10 && app1U4Ed.questions[3].tool === "scatter_bestfit",
    "APP1 Unit 4 Blocks & Spring-Launch Carts ED FRQ must exist with 5 separated parts totaling 10 pts and scatter_bestfit on Part (c)ii-iii");
  const rocketFrq = exams.subjects.APPC.units["Unit 4"].assessments.find(a => a.id === "appc_unit4_frq_rocket_momentum");
  assert(rocketFrq && rocketFrq.questions.length === 7 && rocketFrq.total_points === 20 && rocketFrq.figure_images.length === 4,
    "APPC Unit 4 Deep-Space Rocket/Collisions/Impulse/CoM FRQ must exist with 7 parts totaling 20 pts and 4 figures");
  const appcU4Ed = exams.subjects.APPC.units["Unit 4"].assessments.find(a => a.id === "appc_unit4_frq_ed_blocks_carts");
  assert(appcU4Ed && appcU4Ed.questions.length === 5 && appcU4Ed.total_points === 10 && appcU4Ed.questions[3].tool === "scatter_bestfit",
    "APPC Unit 4 Blocks & Spring-Launch Carts ED FRQ must exist with 5 separated parts totaling 10 pts");
  assert(!exams.subjects.APPC.units["Unit 4"].assessments.some(a => a.id === "appc_unit4_frq_ed_cart_collision"),
    "Old appc_unit4_frq_ed_cart_collision must be removed from APPC Unit 4");
  vm.runInContext(`
    currentQuiz = ${JSON.stringify(appcU4Ed)};
    currentAssignment = { join_code: "U4CART", quiz_mode: "student_led", assessment_format: "frq", socratic_retries: 1, allow_student_review: true };
    initFrqRunner();
  `, uiSandbox);
  assert(!mockEls["frq-subparts-answer-list"].classList.contains("hidden") && mockEls["frq-subparts-answer-list"].innerHTML.includes("Subpart (i)") && mockEls["frq-subparts-answer-list"].innerHTML.includes("Subpart (ii)"),
    "APPC Unit 4 ED Part (a) must render separate dedicated Subpart (i) and Subpart (ii) answer boxes");
  assert(mockEls["frq-math-composer-panel"].classList.contains("hidden"),
    "Single-part math panel must hide when dedicated per-subpart answer cards are active");
  vm.runInContext(`
    ensureFrqPartState(0).subpartResponses = {
      0: { label: "(i)", math: "", text: "Measure d1, d2, and M1." },
      1: { label: "(ii)", math: "", text: "Repeat multiple trials with different masses." }
    };
  `, uiSandbox);
  const composedSubparts = vm.runInContext(`composeFrqStudentResponse(ensureFrqPartState(0), currentQuiz.questions[0])`, uiSandbox);
  assert(composedSubparts.includes("(i) Measure d1, d2, and M1.") && composedSubparts.includes("(ii) Repeat multiple trials"),
    `Per-subpart responses must compose cleanly with (i)/(ii) labels, got:\n${composedSubparts}`);
  assert(teacherHtml.includes("assignments-course-filter-bar") && teacherHtml.includes("setAssignmentCourseFilter") && teacherHtml.includes(">Assigned</th>"),
    "teacher.html must include APP1/APPC course toggle bar and Assigned date column");
  assert(teacherHtml.includes("teacher-frq-reveal-per-part") && teacherHtml.includes("toggleAssignmentFrqRevealPerPart") && teacherHtml.includes("lc-btn-frq-reveal"),
    "teacher.html must include Reveal Official Answer Per Part toggle in wizard, table, and Live Control");
  // Verify Per-Part Official Answer Reveal stays HIDDEN by default and shows ONLY when toggled ON (show_answer_timing === 'per_part')
  vm.runInContext(`
    const psTest = ensureFrqPartState(0);
    psTest.locked = true;
    psTest.aiScore = 1;
    psTest.lastFeedback = { status: "final_graded", score: 1, max_points: 2, summary: "Partial credit.", next_step: "Official derivation: $v_f = \\\\frac{v_0}{101}$." };
    currentAssignment.show_answer_timing = "after_submit";
    updateFrqAttemptAndFeedbackUI(currentQuiz.questions[0], psTest);
  `, uiSandbox);
  assert(!mockEls["frq-feedback-body"].innerHTML.includes("Official Answer &amp; Model Solution"),
    "Per-part Official Answer must remain HIDDEN when show_answer_timing is after_submit (default OFF)");
  vm.runInContext(`
    currentAssignment.show_answer_timing = "per_part";
    updateFrqAttemptAndFeedbackUI(currentQuiz.questions[0], ensureFrqPartState(0));
  `, uiSandbox);
  assert(mockEls["frq-feedback-body"].innerHTML.includes("Official Answer &amp; Model Solution") && mockEls["frq-feedback-body"].innerHTML.includes("\\frac{v_0}{101}"),
    "Per-part Official Answer must display with KaTeX once locked when Teacher toggles show_answer_timing to per_part");
  assert(indexHtml.includes('placeholder="Write your answer here..."') && !indexHtml.includes("state your claim (greater / less / same)"),
    "index.html answer textarea must use clean generic placeholder 'Write your answer here...'");
  vm.runInContext(`
    ensureFrqPartState(3).diagramJson = { kind: "scatter_bestfit", xLabel: "v_1i^2 (m^2/s^2)", yLabel: "v_1f^2 + v_3f^2 (m^2/s^2)", bestFitPts: [{x:16,y:12},{x:88,y:58}] };
    selectFrqPart(4);
  `, uiSandbox);
  assert(!mockEls["frq-math-composer-body"].classList.contains("hidden"),
    "APPC Unit 4 ED Part (d) calculation must auto-expand Visual Equation Builder");
  assert(!mockEls["frq-slope-helper-row"].classList.contains("hidden") && !mockEls["frq-graph-ref-card"].classList.contains("hidden") && mockEls["frq-graph-ref-card"].innerHTML.includes("(16, 12)") && mockEls["frq-graph-ref-card"].innerHTML.includes("(88, 58)"),
    "Part (d) must show Graph & Slope helper row and carry over P1/P2 reference from Part (c)ii-iii");

  // Verify MathLive Visual Equation Builder: add/edit/remove steps, templates, final answer + units, and composed submission
  vm.runInContext(`
    currentQuiz = ${JSON.stringify(u4BulletFrq)};
    currentAssignment = { join_code: "MATH99", quiz_mode: "student_led", assessment_format: "frq", socratic_retries: 1, allow_student_review: true };
    initFrqRunner();
    insertFrqPrinciple("p_i = p_f", "p_i = p_f");
    addFrqMathStep();
    document.getElementById("frq-math-step-input").value = "m v_0 = 101m v_f";
    addFrqMathStep();
    document.getElementById("frq-final-answer-input").value = "\\\\frac{v_0}{101}";
    document.getElementById("frq-final-units-input").value = "m/s";
    taFlushCurrentPart();
  `, uiSandbox);
  assert(mockEls["frq-math-steps-list"].innerHTML.includes("Step 1") && mockEls["frq-math-steps-list"].innerHTML.includes("Step 2") && mockEls["frq-math-steps-list"].innerHTML.includes('data-frq-step-idx="0"'),
    "MathLive step composer must render Desmos-style live inline-editable Step 1 & Step 2 math-fields");
  // Verify Desmos auto-subscripts (never clobbering pi!) and Spacebar-exit group detection
  const desmosSc = vm.runInContext(`getDesmosPhysicsShortcuts()`, uiSandbox);
  assert(desmosSc.v0 === "v_{0}" && desmosSc.m2 === "m_{2}" && desmosSc.vf === "v_{f}" && desmosSc.Fnet === "F_{\\text{net}}" && !desmosSc.pi,
    "Desmos physics shortcuts must map v0/m2/vf/Fnet cleanly without overriding pi");
  assert(vm.runInContext(`isCaretInExitableMathGroup("\\\\frac{v_0}{101")`, uiSandbox) === true, "Space must exit fraction denominator");
  assert(vm.runInContext(`isCaretInExitableMathGroup("\\\\frac{v_0")`, uiSandbox) === false, "Space must NOT prematurely exit fraction numerator");
  assert(vm.runInContext(`isCaretInExitableMathGroup("t^{2")`, uiSandbox) === true, "Space must exit exponent");
  assert(vm.runInContext(`isCaretInExitableMathGroup("\\\\sqrt{2gh")`, uiSandbox) === true, "Space must exit square root");
  assert(vm.runInContext(`isCaretInExitableMathGroup("m v_0")`, uiSandbox) === false, "Space must stay normal at top level");
  const composedMath = vm.runInContext(`composeFrqStudentResponse(ensureFrqPartState(0))`, uiSandbox);
  assert(composedMath.includes("Step 1: $p_i = p_f$") && composedMath.includes("Step 2: $m v_0 = 101m v_f$") && composedMath.includes("Final Answer: $\\frac{v_0}{101}$ m/s"),
    `Expected composed MathLive steps + final answer + units, got:\n${composedMath}`);
  vm.runInContext(`editFrqMathStep(0);`, uiSandbox);
  assert(mockEls["frq-math-step-input"].value === "p_i = p_f", "editFrqMathStep(0) must load step back into equation box");
  vm.runInContext(`removeFrqMathStep(0);`, uiSandbox);
  assert(vm.runInContext(`ensureFrqPartState(0).mathSteps.length`, uiSandbox) === 0, "removeFrqMathStep must remove step cleanly");

  assert(indexHtml.includes('id="frq-math-step-input"') && indexHtml.includes('id="frq-final-answer-input"'),
    "index.html must include MathLive step & final answer fields");
  const mfPlaceholders = (indexHtml.match(/<math-field[^>]*placeholder="[^"]*"/g) || []).join(" ");
  assert(!mfPlaceholders.includes("101") && !mfPlaceholders.includes("v_0") && !mfPlaceholders.includes("v_f"),
    `MathLive placeholders must never leak problem-specific answers or equations, got: ${mfPlaceholders}`);

  // Verify formatRichPhysicsHtml auto-wraps bare LaTeX & Markdown bold (reproducing screenshot bug!)
  const rawAiSol = `m v₀ = (100 m + m) v_f ⇒ v_f = \\frac{m}{101 m} v₀ = \\frac{v₀}{101}.\n\nJ = |Δp| = m|v₀ - v_f| = m\\left(v₀ - \\frac{v₀}{101}\\right) = \\frac{100}{101} m v₀.\n\nIf the block falls height h, speed is v = \\sqrt{2gh}. Impulse is J_ground = M v = 100 m \\sqrt{2gh}.\n\n**J = \\frac{100}{101}\\,m\\,v₀**.`;
  const formattedSol = vm.runInContext(`formatRichPhysicsHtml(${JSON.stringify(rawAiSol)})`, uiSandbox);
  assert(formattedSol.includes("$$m v_0 = (100 m + m) v_f \\Rightarrow") && formattedSol.includes("$$J = |\\Delta p|"),
    `Standalone bare LaTeX equations must be wrapped in $$...$$, got:\n${formattedSol}`);
  assert(formattedSol.includes("$v = \\sqrt{2gh}$") && formattedSol.includes("J_{\\text{ground}}"),
    `Inline bare LaTeX & multi-letter subscripts must be wrapped cleanly, got:\n${formattedSol}`);
  assert(formattedSol.includes("<strong>$$J = \\frac{100}{101}\\,m\\,v_0$$</strong>") && !formattedSol.includes("**"),
    `Bold markdown around bare LaTeX must become <strong>$$...$$</strong> with zero raw ** stars, got:\n${formattedSol}`);

  assert(teacherHtml.includes("renderTeacherKatex") && teacherHtml.includes("lc-frq-stem-text") && teacherHtml.includes("lc-frq-data-table"),
    "teacher.html must render dark-studio FRQ stems, KaTeX math, and native data tables in Preview & Live Control");

  // Verify Socratic Coach hides off-rubric questions when Attempt 1 earns full credit
  assert(edgeFn.includes("provisional_score >= max_points") && edgeFn.includes("NEVER invent hypothetical follow-ups"),
    "grade-frq Edge Function must forbid off-rubric hypothetical questions on Attempt 1");
  vm.runInContext(`
    const psFull = ensureFrqPartState(0);
    psFull.locked = false;
    psFull.attempts = 1;
    psFull.lastFeedback = {
      status: "socratic_hint",
      provisional_score: 2,
      strengths: ["Correctly solved v_f = v_0 / 101"],
      missing_concepts: ["Should not appear"],
      socratic_question: "If the table were not frictionless..."
    };
    updateFrqAttemptAndFeedbackUI(currentQuiz.questions[0], psFull);
  `, uiSandbox);
  assert(!mockEls["frq-feedback-body"].innerHTML.includes("If the table were not frictionless") && mockEls["frq-feedback-body"].innerHTML.includes("All rubric criteria met"),
    "Full-credit Attempt 1 must suppress invented Socratic questions and show completion confirmation");

  // Verify mode-aware Written Answer visibility & unblocked bottom UI
  vm.runInContext(`
    currentQuiz = ${JSON.stringify(u4BulletFrq)};
    initFrqRunner();
  `, uiSandbox);
  assert(mockEls["frq-written-answer-body"].classList.contains("hidden"),
    "Pure derivation Part (a) of u4BulletFrq must collapse Written Answer as optional behind '+ Add Note'");
  vm.runInContext(`
    currentQuiz = ${JSON.stringify(edFrq)};
    initFrqRunner();
  `, uiSandbox);
  assert(!mockEls["frq-written-answer-body"].classList.contains("hidden"),
    "Qualitative/experimental Part (a) of edFrq must keep Written Answer expanded");
  assert(!indexHtml.includes('id="student-floating-toolbox"') && indexHtml.includes("toggleStudentEmojiDock") && indexHtml.includes("pb-24"),
    "Bottom floating toolbox must be docked in top status bar, Emoji dock collapsible, and main container padded");

  console.log("✔ Test 5 Passed: All 21 FRQs upgraded to dark-studio vector scenes + multi-figure/part-figure/data-table rendering (Student & Teacher), Student-Led auto-start, 1/0 chances toggle, Teacher-Led sync, error recovery, and post-submit Answer Review verified.");
  console.log("\nAll 5 Semester 1 & FRQ Verification Tests Passed 100%!");
})().catch(err => {
  console.error("Async FRQ test failed:", err);
  process.exit(1);
});
