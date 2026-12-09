/**
 * Verification Suite: VectorSelect Games 2.0, Wayground+ Upgrades,
 * 4th Game Mode (Vector Siege), Teacher Live Projector Board,
 * and 3-Tier Classroom-Absence Contingency.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const BASE = path.resolve(__dirname, "..");
const gameArenaJs = fs.readFileSync(path.join(BASE, "data", "game_arena.js"), "utf8");
const indexHtml = fs.readFileSync(path.join(BASE, "index.html"), "utf8");
const teacherHtml = fs.readFileSync(path.join(BASE, "teacher.html"), "utf8");
const conceptsJs = fs.readFileSync(path.join(BASE, "data", "concepts.js"), "utf8");

console.log("--- Running VectorSelect Games 2.0 & Contingency Verification Suite ---");

// -----------------------------------------------------------------------------
// Mock Canvas 2D Context & Window Sandbox for game_arena.js
// -----------------------------------------------------------------------------
function makeMockCtx() {
  const noop = () => {};
  return {
    save: noop, restore: noop, translate: noop, scale: noop, rotate: noop,
    setTransform: noop, clearRect: noop, beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop,
    arc: noop, arcTo: noop, ellipse: noop, quadraticCurveTo: noop, bezierCurveTo: noop,
    rect: noop, roundRect: noop, fill: noop, stroke: noop, fillRect: noop, strokeRect: noop,
    fillText: noop, setLineDash: noop,
    createLinearGradient: () => ({ addColorStop: noop }),
    createRadialGradient: () => ({ addColorStop: noop }),
    fillStyle: "", strokeStyle: "", lineWidth: 1, font: "", textAlign: "",
    textBaseline: "", globalAlpha: 1, shadowColor: "", shadowBlur: 0
  };
}

function makeMockCanvas(w = 640, h = 380) {
  const listeners = new Map();
  const ctx = makeMockCtx();
  return {
    width: w,
    height: h,
    clientWidth: w,
    clientHeight: h,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: w, height: h }),
    getContext: () => ctx,
    addEventListener: (ev, fn) => {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    removeEventListener: (ev, fn) => {
      if (!listeners.has(ev)) return;
      listeners.set(ev, listeners.get(ev).filter(f => f !== fn));
    },
    dispatch: (ev, payload) => {
      (listeners.get(ev) || []).forEach(fn => fn(payload));
    },
    listeners
  };
}

const winListeners = new Map();
const arenaSandbox = {
  console, Math, Date, JSON, String, Number, Boolean, Array, Object, Set, Map,
  CanvasRenderingContext2D: function () {},
  devicePixelRatio: 1,
  AudioContext: undefined,
  webkitAudioContext: undefined,
  setTimeout: () => 0,
  clearTimeout: () => {},
  requestAnimationFrame: () => 1,
  cancelAnimationFrame: () => {},
  addEventListener: (ev, fn) => {
    if (!winListeners.has(ev)) winListeners.set(ev, []);
    winListeners.get(ev).push(fn);
  },
  removeEventListener: (ev, fn) => {
    if (!winListeners.has(ev)) return;
    winListeners.set(ev, winListeners.get(ev).filter(f => f !== fn));
  }
};
arenaSandbox.CanvasRenderingContext2D.prototype = {};
arenaSandbox.window = arenaSandbox;
vm.createContext(arenaSandbox);
vm.runInContext(gameArenaJs, arenaSandbox, { filename: "game_arena.js" });
const GameArena = arenaSandbox.GameArena;
assert(GameArena, "window.GameArena must be exported");

// -----------------------------------------------------------------------------
// Test 1: All 4 Game Engines, Previews & Projector Board Render Cleanly (30+ frames)
// -----------------------------------------------------------------------------
{
  const previews = [
    GameArena.createTugOfWarPreview(makeMockCanvas()),
    GameArena.createMasteryPeakPreview(makeMockCanvas()),
    GameArena.createMazeBattlePreview(makeMockCanvas()),
    GameArena.createVectorSiegePreview(makeMockCanvas())
  ];
  previews.forEach(p => {
    for (let i = 0; i < 35; i++) {
      if (typeof p.update === "function") p.update();
      p.render();
    }
    p.stop();
  });

  const liveGames = [
    GameArena.createTugOfWarGame(makeMockCanvas(), { studentName: "Maya", currentRound: 1, totalRounds: 3 }),
    GameArena.createMasteryPeakGame(makeMockCanvas(), { studentName: "Maya", currentRound: 1, totalRounds: 3 }),
    GameArena.createMazeBattleGame(makeMockCanvas(), { studentName: "Maya", ammo: 16, shield: 2, healthBonus: 1, threeWay: true, speedBoost: 0.2 }),
    GameArena.createVectorSiegeGame(makeMockCanvas(), { studentName: "Maya", currentRound: 1, correctCount: 3 })
  ];
  liveGames.forEach(g => {
    for (let i = 0; i < 35; i++) {
      if (typeof g.update === "function") g.update();
      g.render();
    }
    g.stop();
  });
  console.log("✔ Test 1 Passed: All 4 game engines & previews simulate and render 35+ frames without errors.");
}

// -----------------------------------------------------------------------------
// Test 2: > 5 Students Empty-Arena Regression Fixed + Loadout & Biome Mechanics
// -----------------------------------------------------------------------------
{
  // Wayarena with playerCount: 24 MUST STILL have 4 active opponents!
  const canvas24 = makeMockCanvas();
  const arena24 = GameArena.createMazeBattleGame(canvas24, {
    playerCount: 24,
    healthBonus: 2,
    shield: 3,
    ammo: 22,
    threeWay: true,
    speedBoost: 0.22,
    biomeIndex: 1,
    rivals: [
      { name: "Alice", accuracyPct: 90, isGhost: false },
      { name: "Bob", accuracyPct: 75, isGhost: true }
    ]
  });
  assert.strictEqual(arena24.bots.length, 4, "Wayarena must always spawn 4 opponents even when playerCount > 5");
  assert(arena24.bots.some(b => b.name.includes("Alice")), "Real classmate must spawn in arena");
  assert(arena24.bots.some(b => b.name.includes("Bob") && b.name.includes("👻")), "Ghost tag preserved");
  assert.strictEqual(arena24.player.maxHealth, 5, "healthBonus (+2) must add to base maxHealth 3");
  assert(arena24.player.shield <= 4 && arena24.player.shield === 3, "shield must wire cleanly and stay capped <= 4 (never 30!)");
  assert.strictEqual(arena24.player.powerup, "triple", "threeWay loadout must enable triple blaster");
  assert(arena24.player.speed > 2.8, "speedBoost must raise player speed");
  assert.strictEqual(arena24.biome.id, "cryo_ice", "biomeIndex 1 selects Cryo Inertia Ice biome");

  // Dual-touch twin-stick + dash
  canvas24.dispatch("pointerdown", { pointerType: "touch", pointerId: 1, clientX: 80, clientY: 280 });
  assert.strictEqual(arena24.moveStick.active, true, "Left thumbstick activates on touch");
  const ammoBefore = arena24.player.ammo;
  canvas24.dispatch("pointerdown", { pointerType: "touch", pointerId: 2, clientX: 640 - 48, clientY: 380 - 48 });
  assert.strictEqual(arena24.player.ammo, ammoBefore - 1, "Simultaneous 2nd finger taps FIRE button while moving");
  assert.strictEqual(arena24.triggerPlayerDash(), true, "Impulse Dash triggers");
  arena24.stop();

  // Singularity Core (biomeIndex: 2) curves projectile trajectory
  const gravArena = GameArena.createMazeBattleGame(makeMockCanvas(), { biomeIndex: 2, ammo: 15 });
  gravArena.player.x = 120;
  gravArena.player.y = 80;
  gravArena.player.angle = 0;
  gravArena.firePlayerLaser();
  const initialVy = gravArena.lasers[0].vy;
  gravArena.update();
  assert(gravArena.lasers[0].vy !== initialVy, "Singularity Core gravity well bends laser velocity vector");
  gravArena.stop();

  // Quantum Mirror Lab (biomeIndex: 0) allows 2 wall bounces
  const labArena = GameArena.createMazeBattleGame(makeMockCanvas(), { biomeIndex: 0, ammo: 15 });
  labArena.firePlayerLaser();
  assert.strictEqual(labArena.lasers[0].bounces, 2, "Quantum Mirror Lab lasers have 2 mirror bounces");
  labArena.stop();

  // Mastery Peak with playerCount: 28 MUST STILL have >= 4 rival climbers
  const peak28 = GameArena.createMasteryPeakGame(makeMockCanvas(), { playerCount: 28 });
  assert(peak28.rivals.length >= 4, "Mastery Peak must spawn >= 4 rival climbers even when playerCount > 5");
  peak28.setLane(1);
  for (let i = 0; i < 10; i++) peak28.render();
  assert(peak28.lateralX > 0.5, "Lateral lane steering moves climber across lanes");
  const progBeforeBoost = peak28.targetProgress;
  peak28.applyMasteryBoost(0.14);
  assert(peak28.targetProgress > progBeforeBoost + 0.1, "Camp remediation boost grants big summit surge");
  peak28.stop();

  console.log("✔ Test 2 Passed: >5 Students Empty-Arena bug eliminated, biomes/loadout/twin-stick/dash/lanes verified.");
}

// -----------------------------------------------------------------------------
// Test 3: Tug of War Resonance Timing Meter & Vector Siege Kinematics/Parry
// -----------------------------------------------------------------------------
{
  const tug = GameArena.createTugOfWarGame(makeMockCanvas(), { currentRound: 1, totalRounds: 3 });
  assert(tug.alphaSquad.length >= 2 && tug.betaSquad.length >= 2, "Alpha and Beta squads populated");
  tug.needlePos = 0.05; // inside Green Resonance Zone (|x| <= 0.24)
  tug.overheatTimer = 0;
  const posStart = tug.targetRopePosition;
  tug.executeResonanceTug();
  const critPullDelta = posStart - tug.targetRopePosition;
  assert.strictEqual(tug.critHits, 1, "Green zone click records CRIT impulse");

  tug.needlePos = 0.45; // Cyan good zone
  const posMid = tug.targetRopePosition;
  tug.executeResonanceTug();
  const goodPullDelta = posMid - tug.targetRopePosition;
  assert(critPullDelta > goodPullDelta * 1.8, "CRIT pull must strongly outweigh standard pull");

  tug.needlePos = 0.92; // Red over-torque zone
  tug.executeResonanceTug();
  assert(tug.overheatTimer > 0, "Red zone over-torque sets grip overheat cooldown");
  tug.stop();

  // Vector Siege: projectile launches, wind alters vx, shield parry adds +75
  const siege = GameArena.createVectorSiegeGame(makeMockCanvas(), { currentRound: 1, correctCount: 3 });
  siege.angleDeg = 45;
  siege.launchSpeed = 70;
  assert.strictEqual(siege.fireShell(), true, "Vector Siege fires cluster shells");
  assert.strictEqual(siege.projectiles.length, 3, "correctCount >= 3 unlocks 3-shell cluster volley");
  const p0vx = siege.projectiles[0].vx;
  siege.update();
  assert(siege.projectiles[0].vx !== p0vx, "Wind accelerates siege projectile horizontally");

  // Simulate incoming enemy shell hitting active Faraday Pulse Shield
  siege.triggerPulseShield();
  siege.enemyProjectiles.push({ x: 640 * 0.12, y: 380 * 0.72, vx: 0, vy: 0, color: "#ef4444", life: 50 });
  siege.update();
  assert.strictEqual(siege.parries, 1, "Pulse shield parries incoming enemy mortar");
  assert(siege.siegeScore >= 75, "Parry awards +75 bonus points");
  siege.stop();

  console.log("✔ Test 3 Passed: Tug Resonance sweet-spot/slip and Vector Siege ballistics & Faraday parry verified.");
}

// -----------------------------------------------------------------------------
// Test 4: Classroom-Absence Contingency (3 Tiers), Real Podium, & Shortcut Guard
// -----------------------------------------------------------------------------
(async () => {
  const indexScripts = [...indexHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
  const mainStudentJs = indexScripts[1][1];

  const domMap = new Map();
  const makeEl = (id) => {
    if (!domMap.has(id)) {
      const classes = new Set();
      if (id === "gamified-arena-modal") classes.add("hidden");
      domMap.set(id, {
        id,
        classList: {
          add: (...c) => c.forEach(x => classes.add(x)),
          remove: (...c) => c.forEach(x => classes.delete(x)),
          toggle: (c, f) => (f === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (f ? classes.add(c) : classes.delete(c))),
          contains: (c) => classes.has(c)
        },
        textContent: "", innerHTML: "", value: "", style: {}, dataset: {},
        children: [],
        appendChild: () => {}, addEventListener: () => {}, removeEventListener: () => {},
        querySelectorAll: () => [], querySelector: () => null,
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 600, height: 360 }),
        getContext: () => makeMockCtx()
      });
    }
    return domMap.get(id);
  };
  makeEl("view-exam-runner").classList.remove("hidden");
  makeEl("gamified-arena-modal").classList.add("hidden");

  const docListeners = new Map();
  const sStore = new Map();
  const studentSandbox = {
    console, Date, Math, JSON, String, Number, Boolean, Array, Object, Set, Map, Promise,
    URLSearchParams,
    setTimeout: () => 0, clearTimeout: () => {},
    setInterval: () => 0, clearInterval: () => {},
    requestAnimationFrame: () => 0,
    alert: () => {}, confirm: () => true,
    localStorage: { getItem: k => (sStore.has(k) ? sStore.get(k) : null), setItem: (k, v) => sStore.set(k, String(v)), removeItem: k => sStore.delete(k) },
    sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    document: {
      readyState: "loading",
      body: makeEl("body"),
      getElementById: (id) => makeEl(id),
      querySelectorAll: () => [],
      createElement: () => makeEl("tmp_" + Math.random()),
      addEventListener: (ev, fn) => {
        if (!docListeners.has(ev)) docListeners.set(ev, []);
        docListeners.get(ev).push(fn);
      },
      removeEventListener: () => {}
    },
    window: {
      location: { search: "", href: "https://example.com/index.html" },
      addEventListener: () => {},
      removeEventListener: () => {},
      GameArena
    },
    GameArena,
    // Dynamic cloud mocks controlled per tier test
    _mockLive: [],
    _mockSubs: [],
    fetchLiveClassLeaderboard: async () => studentSandbox._mockLive,
    fetchSubmissionsByCode: async () => studentSandbox._mockSubs
  };
  studentSandbox.window.document = studentSandbox.document;
  studentSandbox.window.localStorage = studentSandbox.localStorage;
  studentSandbox.window.sessionStorage = studentSandbox.sessionStorage;

  vm.createContext(studentSandbox);
  vm.runInContext(mainStudentJs, studentSandbox, { filename: "index.html:inline2" });

  // Setup active student & quiz
  vm.runInContext(`
    currentAssignment = { join_code: "CONT01", assessment_id: "q1", quiz_mode: "student_led", game_mode: "wayarena" };
    currentQuiz = { id: "q1", questions: [{ number: 1, correct_answer: "A", choices: [{letter:"A",text:"1"},{letter:"B",text:"2"},{letter:"C",text:"3"},{letter:"D",text:"4"}] }] };
    questionOrder = [0];
    activeStudent = "Alex";
    isGamifiedSession = true;
    gamifiedGameMode = "wayarena";
    studentAnswers = { 0: "B" }; // 0% accuracy -> test honest podium ranking!
    totalGamifiedKills = 0;
  `, studentSandbox);

  // Tier 3: Solo AI Contingency (0 live, 0 submissions)
  await vm.runInContext(`refreshClassroomContingencyRoster()`, studentSandbox);
  let tier3Mode = vm.runInContext(`cachedClassGameRoster.mode`, studentSandbox);
  assert.strictEqual(tier3Mode, "solo_ai", "0 peers & 0 submissions triggers solo_ai contingency");

  // Render podium in solo_ai when player has 0 kills & 0% -> MUST NOT hardcode 1ST PLACE!
  vm.runInContext(`renderGamifiedPodium(0, 0, 1)`, studentSandbox);
  const soloRankText = makeEl("podium-rank-badge").textContent;
  assert(!soloRankText.includes("1ST PLACE"), `Expected honest rank when losing in Solo AI, got: ${soloRankText}`);

  // Tier 2: Asynchronous Classmate Ghosts (0 live peers, 2 prior submissions)
  studentSandbox._mockLive = [];
  studentSandbox._mockSubs = [
    { student_name: "Priya", percentage: 90, points: 92 },
    { student_name: "Diego", percentage: 80, points: 80 }
  ];
  await vm.runInContext(`refreshClassroomContingencyRoster()`, studentSandbox);
  let tier2 = vm.runInContext(`cachedClassGameRoster`, studentSandbox);
  assert.strictEqual(tier2.mode, "async_ghosts", "Prior submissions trigger async_ghosts tier when live class is absent");
  assert(tier2.peers.some(p => p.name === "Priya" && p.isGhost), "Priya hydrated as async ghost rival");
  const toppedUp = vm.runInContext(`getResolvedArenaOpponents(4)`, studentSandbox);
  assert.strictEqual(toppedUp.length, 4, "Async ghosts topped up to 4 rivals with AI");

  // Tier 1: Live Class (2+ live active classmates)
  studentSandbox._mockLive = [
    { name: "Alex", totalAnswered: 1, points: 10 },
    { name: "Sam", totalAnswered: 2, correctCount: 2, points: 25 },
    { name: "Jordan", totalAnswered: 2, correctCount: 1, points: 12 }
  ];
  await vm.runInContext(`refreshClassroomContingencyRoster()`, studentSandbox);
  let tier1Mode = vm.runInContext(`cachedClassGameRoster.mode`, studentSandbox);
  assert.strictEqual(tier1Mode, "live_class", "2+ active peers activate live_class mode");

  // Mastery Peak Camp Remediation Anti-Farm & Multi-Choice Guard
  vm.runInContext(`
    gamifiedGameMode = "mastery_peak";
    studentMissedQuestions = new Set([0]);
    studentArenaInstance = GameArena.createMasteryPeakGame(document.getElementById("student-arena-canvas"), { studentName: "Alex" });
    setupMasteryPeakCampRemediation();
  `, studentSandbox);
  assert.strictEqual(makeEl("btn-mastery-camp-boost").classList.contains("hidden"), false, "Camp Mastery Boost button shown when a question was missed");
  vm.runInContext(`openMasteryCampRemediation();`, studentSandbox);
  assert.strictEqual(makeEl("arena-mastery-remediation-card").classList.contains("hidden"), false, "Camp Remediation card opens cleanly");
  const campProgBefore = vm.runInContext(`studentArenaInstance.targetProgress`, studentSandbox);
  vm.runInContext(`submitMasteryCampRetry("A");`, studentSandbox);
  const campStateAfter = vm.runInContext(`({
    mastered: campMasteredQuestions.has(0),
    remaining: getMissedQuestionIndicesForCamp().length,
    prog: studentArenaInstance.targetProgress
  })`, studentSandbox);
  assert.strictEqual(campStateAfter.mastered, true, "Question 0 marked mastered after correct retry");
  assert.strictEqual(campStateAfter.remaining, 0, "Zero missed questions remain after mastering Question 0");
  assert(campStateAfter.prog > campProgBefore + 0.1, "Correct retry awards +600m summit boost");
  // Attempting to farm the same question again must NOT re-award boost or points
  const pointsBeforeFarm = vm.runInContext(`studentTotalPoints`, studentSandbox);
  vm.runInContext(`activeCampRemediationRealIdx = 0; submitMasteryCampRetry("A"); studentArenaInstance.stop(); studentArenaInstance = null;`, studentSandbox);
  const pointsAfterFarm = vm.runInContext(`studentTotalPoints`, studentSandbox);
  assert.strictEqual(pointsAfterFarm, pointsBeforeFarm, "Mastered question cannot be farmed for extra points");
  assert.strictEqual(makeEl("btn-mastery-camp-boost").classList.contains("hidden"), true, "Camp Mastery Boost button stays hidden once mastered (no infinite farming)");

  // Keyboard Isolation Test when #gamified-arena-modal is open
  vm.runInContext(`studentAnswers = {}; currentQuestionIdx = 0;`, studentSandbox);
  makeEl("gamified-arena-modal").classList.remove("hidden");
  const keyListeners = docListeners.get("keydown") || [];
  keyListeners.forEach(fn => fn({ key: "a", target: { tagName: "BODY" } }));
  keyListeners.forEach(fn => fn({ key: "ArrowRight", target: { tagName: "BODY" } }));
  const mutatedWhileArenaOpen = vm.runInContext(`Object.keys(studentAnswers).length + currentQuestionIdx`, studentSandbox);
  assert.strictEqual(mutatedWhileArenaOpen, 0, "Exam A/B/C/D and Arrow shortcuts MUST NOT fire when gamified arena modal is open");

  console.log("✔ Test 4 Passed: 3-Tier Contingency (live_class / async_ghosts / solo_ai), honest podiums & shortcut isolation verified.");

  // ---------------------------------------------------------------------------
  // Test 5: Teacher Portal Vector Siege & ClassProjectorBoard (0-Student Standby -> Live)
  // ---------------------------------------------------------------------------
  const teacherScripts = [...teacherHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
  const mainTeacherJs = teacherScripts[1][1];
  const tDom = new Map();
  const makeTEl = (id) => {
    if (!tDom.has(id)) {
      const cls = new Set();
      tDom.set(id, {
        id,
        classList: {
          add: (...c) => c.forEach(x => cls.add(x)),
          remove: (...c) => c.forEach(x => cls.delete(x)),
          toggle: (c, f) => (f === undefined ? (cls.has(c) ? cls.delete(c) : cls.add(c)) : (f ? cls.add(c) : cls.delete(c))),
          contains: (c) => cls.has(c)
        },
        textContent: "", innerHTML: "", value: "", style: {}, dataset: {},
        children: [],
        appendChild: () => {}, addEventListener: () => {}, removeEventListener: () => {},
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 700, height: 260 }),
        getContext: () => makeMockCtx()
      });
    }
    return tDom.get(id);
  };
  const teacherSandbox = {
    console, Date, Math, JSON, String, Number, Boolean, Array, Object, Set, Map, Promise,
    URL, Blob: class {}, URLSearchParams,
    setTimeout: () => 0, clearTimeout: () => {},
    setInterval: () => 0, clearInterval: () => {},
    requestAnimationFrame: () => 0,
    alert: () => {}, confirm: () => true, prompt: () => null,
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    document: { readyState: "complete", body: makeTEl("body"), documentElement: makeTEl("html"), getElementById: id => makeTEl(id), querySelectorAll: () => [], createElement: () => makeTEl("row"), addEventListener: () => {} },
    window: { addEventListener: () => {}, GameArena },
    GameArena,
    _tNames: [],
    fetchParticipantsByCode: async () => ({ names: teacherSandbox._tNames, count: teacherSandbox._tNames.length }),
    fetchAllLiveAnswersByCode: async () => [],
    fetchSubmissionsByCode: async () => []
  };
  teacherSandbox.window.document = teacherSandbox.document;
  vm.createContext(teacherSandbox);
  vm.runInContext(conceptsJs, teacherSandbox, { filename: "concepts.js" });
  vm.runInContext(mainTeacherJs, teacherSandbox, { filename: "teacher.html:inline2" });

  // Select vector_siege in Step 3 & Studio
  vm.runInContext(`setTeacherGameMode("vector_siege"); selectStudioGame("vector_siege");`, teacherSandbox);
  assert.strictEqual(makeTEl("teacher-game-mode").value, "vector_siege", "Step 3 selects vector_siege");
  assert(teacherHtml.includes('id="tg-card-vector_siege"'), "Step 3 includes Vector Siege card");
  assert(teacherHtml.includes('id="card-game-vector_siege"'), "Game Studio includes active Vector Siege card");

  // Projector Board starts in 0-Student AI Standby when 0 students joined, then updates live
  vm.runInContext(`
    currentLiveAssignment = { join_code: "PROJ01", game_mode: "mastery_peak", quiz_mode: "student_led" };
    currentLiveQuiz = { questions: [{ number: 1, concept: "kinematics_1d" }, { number: 2, concept: "newtons_laws" }] };
  `, teacherSandbox);
  await vm.runInContext(`renderStudentPacedMonitor("PROJ01")`, teacherSandbox);
  assert.strictEqual(makeTEl("sp-projector-board-card").classList.contains("hidden"), false, "Projector board visible for gamified session even at 0 students (Standby Contingency)");
  let projStudentsCount = vm.runInContext(`spProjectorBoardInstance.telemetry.students.length`, teacherSandbox);
  assert.strictEqual(projStudentsCount, 0, "Projector telemetry reflects 0 students -> AI Demo Standby active");
  vm.runInContext(`spProjectorBoardInstance.render()`, teacherSandbox);

  teacherSandbox._tNames = ["Elena", "Marcus"];
  await vm.runInContext(`renderStudentPacedMonitor("PROJ01")`, teacherSandbox);
  projStudentsCount = vm.runInContext(`spProjectorBoardInstance.telemetry.students.length`, teacherSandbox);
  assert.strictEqual(projStudentsCount, 2, "Projector board transitions seamlessly when live students check in");
  vm.runInContext(`spProjectorBoardInstance.render(); stopStudentPacedProjector();`, teacherSandbox);

  console.log("✔ Test 5 Passed: Teacher Vector Siege integration & Live ClassProjectorBoard (0-Student Standby -> Live) verified.");
  console.log("\nAll 5 Games 2.0, Contingency & Projector Verification Tests Passed 100%!");
})().catch(err => {
  console.error("Test Failure:", err);
  process.exit(1);
});
