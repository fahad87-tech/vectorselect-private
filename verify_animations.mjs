/**
 * Automated QA Validator (Gate 1) for VectorSelect Interactive Concept Labs
 * Enforces:
 *  1. Exact 15 labs & 65 QC-audited Unit 5 scenes, 0 orphan IDs vs exams.json
 *  2. Strict 2D transform-matrix bounds check across ALL 15 labs x subModes x slider extremes
 *     at both 760x350 and 760x290 (0 primitives outside [2, W-2] x [2, H-2], 0 NaN/Infinity)
 *  3. Strict label-on-label overlap check (0 intersecting placed label boxes)
 *  4. 0 raw subscript underscores or unconverted ASCII physics tokens in canvas fillText
 *  5. 0 Setup (Explore) formula leaks & topic-safe Outcome HUDs (5.1/5.2/5.3)
 *  6. Geometry invariants (ramp flush contact < 0.001; belt tangent perpendicularity < 0.001)
 *  7. Pause-on-open check (modal opens paused at simTime = 0, never auto-plays)
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_PATH = path.join(__dirname, "data", "scene_animator.js");
const LABS_U5_PATH = path.join(__dirname, "data", "labs_unit5.js");
const UNIT5_PATH = path.join(__dirname, "data", "scenes", "unit5.js");
const EXAMS_PATH = path.join(__dirname, "data", "exams.json");

function createRecordingCanvasContext(W, H) {
  const texts = [];
  const arcs = [];
  const lines = [];
  const paths = [];
  const nonFinite = [];
  let currentPath = [];
  let curX = 0;
  let curY = 0;

  let m = [1, 0, 0, 1, 0, 0];
  const stack = [];
  const oobSamples = [];
  let isGrid = false;

  function checkNums(fnName, args) {
    for (let i = 0; i < args.length; i++) {
      if (typeof args[i] === "number" && !Number.isFinite(args[i])) {
        nonFinite.push(`${fnName}(arg${i}=${args[i]})`);
      }
    }
  }

  function recordPoint(x, y, tag) {
    if (isGrid) return;
    const tx = m[0] * x + m[2] * y + m[4];
    const ty = m[1] * x + m[3] * y + m[5];
    if (tx < 2 || tx > W - 2 || ty < 2 || ty > H - 2) {
      if (oobSamples.length < 5) {
        oobSamples.push(`${tag}(${tx.toFixed(1)},${ty.toFixed(1)})`);
      }
    }
  }

  const ctx = {
    fillStyle: "#000",
    strokeStyle: "#000",
    lineWidth: 1,
    font: "12px sans-serif",
    textAlign: "left",
    textBaseline: "alphabetic",
    globalAlpha: 1,
    lineCap: "butt",
    lineJoin: "miter",
    save() { stack.push(m.slice()); },
    restore() { if (stack.length) m = stack.pop(); },
    translate(x, y) {
      checkNums("translate", [x, y]);
      m = [m[0], m[1], m[2], m[3], m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
    },
    rotate(a) {
      checkNums("rotate", [a]);
      const cs = Math.cos(a);
      const sn = Math.sin(a);
      m = [m[0] * cs + m[2] * sn, m[1] * cs + m[3] * sn, -m[0] * sn + m[2] * cs, -m[1] * sn + m[3] * cs, m[4], m[5]];
    },
    scale(sx, sy) {
      checkNums("scale", [sx, sy]);
      m = [m[0] * sx, m[1] * sx, m[2] * sy, m[3] * sy, m[4], m[5]];
    },
    setTransform(a, b, c, d, e, f) {
      checkNums("setTransform", [a, b, c, d, e, f]);
      m = [a, b, c, d, e, f];
    },
    setLineDash() {},
    beginPath() {
      currentPath = [];
      isGrid = ctx.strokeStyle === "#e9eef5" || ctx.strokeStyle === "#dce4ef";
    },
    closePath() {
      if (currentPath.length > 0) paths.push(currentPath.slice());
    },
    moveTo(x, y) {
      checkNums("moveTo", [x, y]);
      recordPoint(x, y, "moveTo");
      curX = x;
      curY = y;
      currentPath.push({ type: "M", x, y });
    },
    lineTo(x, y) {
      checkNums("lineTo", [x, y]);
      recordPoint(x, y, "lineTo");
      lines.push({ x1: curX, y1: curY, x2: x, y2: y, strokeStyle: ctx.strokeStyle, lineWidth: ctx.lineWidth });
      curX = x;
      curY = y;
      currentPath.push({ type: "L", x, y });
    },
    arc(x, y, r, a0, a1, ccw) {
      checkNums("arc", [x, y, r, a0, a1]);
      arcs.push({ x, y, r, a0, a1, ccw: !!ccw });
      if (!isGrid) {
        for (let k = 0; k <= 8; k++) {
          const ang = a0 + ((a1 - a0) * k) / 8;
          recordPoint(x + r * Math.cos(ang), y + r * Math.sin(ang), "arc");
        }
      }
    },
    arcTo(x1, y1, x2, y2, r) {
      checkNums("arcTo", [x1, y1, x2, y2, r]);
      recordPoint(x1, y1, "arcTo1");
      recordPoint(x2, y2, "arcTo2");
    },
    quadraticCurveTo(cpx, cpy, x, y) {
      checkNums("quadraticCurveTo", [cpx, cpy, x, y]);
      recordPoint(cpx, cpy, "qcp");
      recordPoint(x, y, "qpt");
    },
    bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y) {
      checkNums("bezierCurveTo", [cp1x, cp1y, cp2x, cp2y, x, y]);
      recordPoint(cp1x, cp1y, "bcp1");
      recordPoint(cp2x, cp2y, "bcp2");
      recordPoint(x, y, "bpt");
    },
    ellipse(x, y, rx, ry, rot, a0, a1) {
      checkNums("ellipse", [x, y, rx, ry, rot, a0, a1]);
      recordPoint(x - rx, y - ry, "ell1");
      recordPoint(x + rx, y + ry, "ell2");
    },
    rect(x, y, w, h) {
      checkNums("rect", [x, y, w, h]);
      recordPoint(x, y, "rect1");
      recordPoint(x + w, y + h, "rect2");
    },
    fillRect(x, y, w, h) {
      checkNums("fillRect", [x, y, w, h]);
      if (ctx.fillStyle === "#f8f9fb" && w === W && h === H) return;
      recordPoint(x, y, "fillRect1");
      recordPoint(x + w, y + h, "fillRect2");
    },
    strokeRect(x, y, w, h) {
      checkNums("strokeRect", [x, y, w, h]);
      recordPoint(x, y, "strokeRect1");
      recordPoint(x + w, y + h, "strokeRect2");
    },
    clearRect(x, y, w, h) {
      checkNums("clearRect", [x, y, w, h]);
    },
    fill() {},
    stroke() {},
    clip() {},
    fillText(text, x, y) {
      checkNums("fillText", [x, y]);
      recordPoint(x, y, `text:${String(text).slice(0, 14)}`);
      texts.push(String(text));
    },
    strokeText(text, x, y) {
      checkNums("strokeText", [x, y]);
      recordPoint(x, y, `stext:${String(text).slice(0, 14)}`);
      texts.push(String(text));
    },
    measureText(text) {
      return { width: String(text || "").length * 6.5 };
    },
    createLinearGradient(x0, y0, x1, y1) {
      checkNums("createLinearGradient", [x0, y0, x1, y1]);
      return { addColorStop() {} };
    },
    createRadialGradient(x0, y0, r0, x1, y1, r1) {
      checkNums("createRadialGradient", [x0, y0, r0, x1, y1, r1]);
      return { addColorStop() {} };
    },
  };

  return {
    ctx,
    texts,
    arcs,
    lines,
    paths,
    nonFinite,
    getOob: () => oobSamples,
  };
}

function buildExtremeParamSets(lab) {
  const ctrls = lab.controls || [];
  const pillsCtrl = ctrls.filter((c) => c.type === "pills");
  let modeCombos = [{ ...lab.defaults }];
  for (const pc of pillsCtrl) {
    const next = [];
    for (const base of modeCombos) {
      if (typeof pc.when === "function" && !pc.when(base)) {
        next.push(base);
        continue;
      }
      for (const opt of pc.options || []) {
        next.push({ ...base, [pc.key]: opt.v });
      }
    }
    modeCombos = next;
  }

  const out = [];
  for (const mCfg of modeCombos) {
    const rangeCtrls = ctrls.filter(
      (c) => c.type === "range" && (typeof c.when !== "function" || c.when(mCfg))
    );
    const minCfg = { ...mCfg };
    const maxCfg = { ...mCfg };
    for (const rc of rangeCtrls) {
      minCfg[rc.key] = rc.min;
      maxCfg[rc.key] = rc.max;
    }
    out.push(mCfg, minCfg, maxCfg);
  }
  return out;
}

function findOverlappingLabels(boxes) {
  const overlaps = [];
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > 0.5 && oy > 0.5) {
        overlaps.push(`"${a.text}" <-> "${b.text}"`);
      }
    }
  }
  return overlaps;
}

function main() {
  const failures = [];
  const engineSrc = fs.readFileSync(ENGINE_PATH, "utf8");

  // Verify Pause-on-open invariant directly in engine source
  if (!/activeState\.playing\s*=\s*false\s*;/.test(engineSrc) || /openModal[\s\S]{0,600}activeState\.playing\s*=\s*true/.test(engineSrc)) {
    failures.push("scene_animator.js openModal does not enforce Pause-on-open (activeState.playing = false)");
  }

  const ctx = {
    window: null,
    globalThis: null,
    console,
    Math,
    Number,
    String,
    Array,
    Object,
    Boolean,
    RegExp,
    JSON,
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInNewContext(engineSrc, ctx, { filename: "scene_animator.js" });
  vm.runInNewContext(fs.readFileSync(LABS_U5_PATH, "utf8"), ctx, { filename: "labs_unit5.js" });
  vm.runInNewContext(fs.readFileSync(UNIT5_PATH, "utf8"), ctx, { filename: "unit5.js" });

  const Anim = ctx.PhysicsSceneAnimator;
  if (!Anim) {
    console.error("FAIL: window.PhysicsSceneAnimator not initialized");
    process.exit(1);
  }

  const catalog = Anim._catalog || {};
  const labs = Anim._labs || {};
  const formatPhysicsText = Anim.formatPhysicsText;
  const catalogKeys = Object.keys(catalog);

  if (Object.keys(labs).length !== 15) {
    failures.push(`Expected 15 Interactive Concept Labs, found ${Object.keys(labs).length}`);
  }
  if (catalogKeys.length !== 65) {
    failures.push(`Expected 65 strictly audited Unit 5 scenes, found ${catalogKeys.length}`);
  }

  const examsData = JSON.parse(fs.readFileSync(EXAMS_PATH, "utf8"));
  const allExamQids = new Set();
  for (const subjKey of Object.keys(examsData.subjects || {})) {
    const subj = examsData.subjects[subjKey];
    for (const unitKey of Object.keys(subj.units || {})) {
      const unitObj = subj.units[unitKey];
      for (const a of unitObj.assessments || []) {
        for (const q of a.questions || []) {
          const qid = q.question_id || q.id;
          if (qid) allExamQids.add(qid);
        }
      }
    }
  }
  for (const qid of catalogKeys) {
    if (!allExamQids.has(qid)) {
      failures.push(`Orphan catalog key not found in exams.json: ${qid}`);
    }
  }

  const RAW_ASCII_GREEK = /(^|[^a-zA-Z])(omega|alpha|tau|theta|phi|lambda|mu_k|Delta\s+|sqrt\()(?![a-zA-Z])/;
  const RAW_ASCII_OPS = /=>|->|!=|\^2|\^3|\^4/;
  const RAW_UNDERSCORE_SUB = /[A-Za-zωατθφλ]_[A-Za-z0-9⊥]/;
  const SETUP_LEAK_RE = /⇒|\bI\s*=|\bτ\s*=|\bα\s*=|ω_f\s*=|mg\s*[-−]\s*T|½MR²|⅔|⅓/;

  let totalRenders = 0;

  // 1. Strict Matrix Bounds + Label Overlap + Underscore Check Across All 15 Labs
  for (const [labId, lab] of Object.entries(labs)) {
    const paramSets = buildExtremeParamSets(lab);
    for (const [W, H] of [
      [760, 350],
      [760, 290],
    ]) {
      for (const pSet of paramSets) {
        for (const simTime of [0, 0.8, 2.0, 3.4]) {
          for (const mode of ["setup", "outcome"]) {
            for (const showVectors of [true, false]) {
              const rec = createRecordingCanvasContext(W, H);
              const state = { mode, simTime, showVectors, params: pSet };
              const mockScene = { title: labId, subtitle: "APP1 5.6", lab: labId };
              try {
                lab.render(rec.ctx, W, H, mockScene, simTime, state);
                totalRenders++;
              } catch (err) {
                failures.push(`Lab ${labId} [${W}x${H}, t=${simTime}, mode=${mode}] threw: ${err.message}`);
                continue;
              }
              if (rec.nonFinite.length > 0) {
                failures.push(`Lab ${labId} [${W}x${H}, t=${simTime}] non-finite: ${rec.nonFinite.slice(0, 3).join(", ")}`);
              }
              const oob = rec.getOob();
              if (oob.length > 0) {
                failures.push(
                  `Lab ${labId} [${W}x${H}, sub=${pSet.subMode || "-"}, t=${simTime}] out-of-bounds [2,${W - 2}]x[2,${H - 2}]: ${oob.join(", ")}`
                );
              }
              const overlaps = findOverlappingLabels(state._labelBoxes || []);
              if (overlaps.length > 0) {
                failures.push(
                  `Lab ${labId} [${W}x${H}, sub=${pSet.subMode || "-"}, mode=${mode}, t=${simTime}] label overlap: ${overlaps.slice(0, 3).join(", ")}`
                );
              }
              for (const txt of rec.texts) {
                if (RAW_UNDERSCORE_SUB.test(txt)) {
                  failures.push(`Lab ${labId} [${W}x${H}, mode=${mode}] raw subscript underscore in fillText: "${txt}"`);
                }
                if (RAW_ASCII_GREEK.test(txt) || RAW_ASCII_OPS.test(txt)) {
                  failures.push(`Lab ${labId} [mode=${mode}] raw ASCII math in canvas text: "${txt}"`);
                }
                if (mode === "setup" && SETUP_LEAK_RE.test(txt)) {
                  failures.push(`Lab ${labId} [mode=setup, t=${simTime}] formula leak in canvas text: "${txt}"`);
                }
              }

              // Geometry invariants on coupled_motion
              if (labId === "coupled_motion" && pSet.subMode === "ramp" && mode === "outcome" && showVectors) {
                const tri = rec.paths.find((p) => p.length === 3 && p[0].type === "M" && p[1].type === "L" && p[2].type === "L");
                const ballArc = rec.arcs.find((a) => Math.abs(a.a1 - a.a0 - Math.PI * 2) < 0.01 && a.r >= 12);
                if (!tri || !ballArc) {
                  failures.push(`Lab coupled_motion:ramp [t=${simTime}] missing ramp triangle or ball arc`);
                } else {
                  const x1 = tri[0].x, y1 = tri[0].y;
                  const x2 = tri[1].x, y2 = tri[1].y;
                  const dx = x2 - x1, dy = y2 - y1;
                  const len = Math.hypot(dx, dy);
                  const distAbove = ((ballArc.x - x1) * dy + (ballArc.y - y1) * -dx) / len;
                  const err = Math.abs(distAbove - ballArc.r);
                  if (err >= 0.001) {
                    failures.push(`Lab coupled_motion:ramp [theta=${pSet.inclineDeg}, t=${simTime}] flush error=${err.toFixed(5)}`);
                  }
                }
              }

              if (labId === "coupled_motion" && pSet.subMode === "belt" && mode === "outcome" && showVectors) {
                const wheels = [];
                for (const a of rec.arcs) {
                  if (Math.abs(a.a1 - a.a0 - Math.PI * 2) < 0.01 && a.r >= 18) {
                    if (!wheels.some((c) => Math.hypot(c.x - a.x, c.y - a.y) < 1)) wheels.push(a);
                  }
                }
                if (wheels.length >= 2) {
                  const [w1, w2] = wheels;
                  const beltSegs = rec.lines.filter((seg) => {
                    const d1 = Math.abs(Math.hypot(seg.x1 - w1.x, seg.y1 - w1.y) - w1.r);
                    const d2 = Math.abs(Math.hypot(seg.x2 - w2.x, seg.y2 - w2.y) - w2.r);
                    return d1 < 0.5 && d2 < 0.5 && seg.lineWidth >= 2.5;
                  });
                  if (beltSegs.length < 2) {
                    failures.push(`Lab coupled_motion:belt [ratio=${pSet.ratio}] expected 2 belt segments, got ${beltSegs.length}`);
                  }
                  for (const seg of beltSegs) {
                    const bx = seg.x2 - seg.x1, by = seg.y2 - seg.y1;
                    const bLen = Math.hypot(bx, by) || 1;
                    const dot1 = Math.abs((bx / bLen) * ((seg.x1 - w1.x) / w1.r) + (by / bLen) * ((seg.y1 - w1.y) / w1.r));
                    const dot2 = Math.abs((bx / bLen) * ((seg.x2 - w2.x) / w2.r) + (by / bLen) * ((seg.y2 - w2.y) / w2.r));
                    if (dot1 >= 0.001 || dot2 >= 0.001) {
                      failures.push(`Lab coupled_motion:belt [ratio=${pSet.ratio}] non-tangent dot1=${dot1.toFixed(4)} dot2=${dot2.toFixed(4)}`);
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  // 2. Audit All 65 Curated Catalog Entries
  for (const qid of catalogKeys) {
    const scene = catalog[qid];
    if (!scene.title || !String(scene.title).trim()) failures.push(`${qid}: empty title`);
    if (!scene.subtitle || !String(scene.subtitle).trim()) failures.push(`${qid}: empty subtitle`);
    if (!scene.explorePrompt || !String(scene.explorePrompt).trim()) failures.push(`${qid}: empty explorePrompt`);
    if (!scene.outcomeNote || !String(scene.outcomeNote).trim()) failures.push(`${qid}: empty outcomeNote`);
    if (!Array.isArray(scene.hudLines) || !scene.hudLines.length) failures.push(`${qid}: empty hudLines`);

    const labId = scene.lab || scene.template;
    const lab = labs[labId];
    if (!lab) {
      failures.push(`${qid}: unknown lab "${labId}"`);
      continue;
    }

    for (const [field, val] of [
      ["title", scene.title],
      ["subtitle", scene.subtitle],
      ["explorePrompt", scene.explorePrompt],
      ["outcomeNote", scene.outcomeNote],
    ]) {
      const f = formatPhysicsText(val);
      if (RAW_ASCII_GREEK.test(f) || RAW_ASCII_OPS.test(f)) {
        failures.push(`${qid}.${field} has unconverted ASCII token: "${f}"`);
      }
    }

    const sub = String(scene.subtitle || "");
    const isKinematics = /\b5\.(1|2)\b/.test(sub);
    const isTorqueOnly = /\b5\.3\b/.test(sub);
    const initParams = { ...(lab.defaults || {}), ...(scene.defaultMode ? { subMode: scene.defaultMode } : {}), ...(scene.defaultParams || {}) };

    for (const mode of ["setup", "outcome"]) {
      for (const simTime of [0.0, 2.0]) {
        const rec = createRecordingCanvasContext(760, 350);
        const state = { mode, simTime, showVectors: true, params: initParams };
        try {
          lab.render(rec.ctx, 760, 350, scene, simTime, state);
          totalRenders++;
        } catch (err) {
          failures.push(`${qid} [mode=${mode}, t=${simTime}] threw: ${err.message}`);
          continue;
        }
        const oob = rec.getOob();
        if (oob.length > 0) {
          failures.push(`${qid} [mode=${mode}, t=${simTime}] out-of-bounds: ${oob.join(", ")}`);
        }
        const overlaps = findOverlappingLabels(state._labelBoxes || []);
        if (overlaps.length > 0) {
          failures.push(`${qid} [mode=${mode}, t=${simTime}] label overlap: ${overlaps.slice(0, 3).join(", ")}`);
        }
        for (const txt of rec.texts) {
          if (RAW_UNDERSCORE_SUB.test(txt)) {
            failures.push(`${qid} [mode=${mode}] raw underscore in fillText: "${txt}"`);
          }
          if (RAW_ASCII_GREEK.test(txt) || RAW_ASCII_OPS.test(txt)) {
            failures.push(`${qid} [mode=${mode}] raw ASCII math in canvas text: "${txt}"`);
          }
          if (mode === "setup" && SETUP_LEAK_RE.test(txt)) {
            failures.push(`${qid} [mode=setup] formula leak: "${txt}"`);
          }
          if (mode === "outcome") {
            if (isKinematics && /τ|mg\s*[-−]\s*T|\bI\s*=/.test(txt)) {
              failures.push(`${qid} (${sub}) [mode=outcome] topic leak in 5.1/5.2: "${txt}"`);
            }
            if (isTorqueOnly && /α\s*=.*\/\s*I|\bI\s*=/.test(txt)) {
              failures.push(`${qid} (${sub}) [mode=outcome] topic leak in 5.3: "${txt}"`);
            }
          }
        }
      }
    }
  }

  // 3. Continuous Temporal Smoothness (Anti-Flicker) Sweep across all 15 labs x subModes
  let maxFrameJump = 0;
  for (const [labId, lab] of Object.entries(labs)) {
    const ctrls = lab.controls || [];
    const pillsCtrl = ctrls.filter((c) => c.type === "pills");
    let modeCombos = [{ ...(lab.defaults || {}) }];
    for (const pc of pillsCtrl) {
      const next = [];
      for (const base of modeCombos) {
        if (typeof pc.when === "function" && !pc.when(base)) {
          next.push(base);
          continue;
        }
        for (const opt of pc.options || []) {
          next.push({ ...base, [pc.key]: opt.v });
        }
      }
      modeCombos = next;
    }

    for (const pSet of modeCombos) {
      const state = { mode: "outcome", simTime: 0, showVectors: true, params: pSet };
      const mockScene = { title: labId, subtitle: "APP1 5.6", lab: labId };
      let prevBoxes = null;
      for (let k = 0; k <= 60; k++) {
        const t = +(k * 0.04).toFixed(2);
        state.simTime = t;
        const rec = createRecordingCanvasContext(760, 350);
        try {
          lab.render(rec.ctx, 760, 350, mockScene, t, state);
          totalRenders++;
        } catch (err) {
          failures.push(`Smoothness Lab ${labId} [sub=${pSet.subMode || "-"}, t=${t}] threw: ${err.message}`);
          break;
        }
        if (rec.nonFinite.length > 0) {
          failures.push(`Smoothness Lab ${labId} [sub=${pSet.subMode || "-"}, t=${t}] non-finite: ${rec.nonFinite.slice(0, 3).join(", ")}`);
        }
        const oob = rec.getOob();
        if (oob.length > 0) {
          failures.push(`Smoothness Lab ${labId} [sub=${pSet.subMode || "-"}, t=${t}] out-of-bounds: ${oob.join(", ")}`);
        }
        const curBoxes = state._labelBoxes || [];
        const overlaps = findOverlappingLabels(curBoxes);
        if (overlaps.length > 0) {
          failures.push(`Smoothness Lab ${labId} [sub=${pSet.subMode || "-"}, t=${t}] label overlap: ${overlaps.slice(0, 3).join(", ")}`);
        }
        if (prevBoxes) {
          const prevByKey = new Map();
          for (const pb of prevBoxes) {
            if (pb.key) prevByKey.set(pb.key, pb);
          }
          for (const b of curBoxes) {
            if (!b.key) continue;
            const p = prevByKey.get(b.key);
            if (!p) continue;
            const anchorDist = Math.hypot(b.ax - p.ax, b.ay - p.ay);
            if (anchorDist < 35) {
              const dOff = Math.hypot((b.cx - b.ax) - (p.cx - p.ax), (b.cy - b.ay) - (p.cy - p.ay));
              if (dOff > maxFrameJump) maxFrameJump = dOff;
              if (dOff > 20) {
                failures.push(
                  `Smoothness Lab ${labId} [sub=${pSet.subMode || "-"}, t=${t}] label "${b.text}" (${b.key}) jumped ${dOff.toFixed(1)}px (>20px)`
                );
              }
            }
          }
        }
        prevBoxes = curBoxes.map((b) => ({ ...b }));
      }
    }
  }

  if (failures.length > 0) {
    console.error(`CONCEPT LAB QA FAILED (${failures.length} issues):`);
    for (const f of failures.slice(0, 60)) {
      console.error("  -", f);
    }
    if (failures.length > 60) {
      console.error(`  ... and ${failures.length - 60} more`);
    }
    process.exit(1);
  }

  console.log(
    `CONCEPT LAB QA PASSED OK: ${Object.keys(labs).length} labs & ${catalogKeys.length} curated Unit 5 scenes verified, ${totalRenders} canvas renders checked across 760x350 & 760x290 slider extremes, max frame-to-frame offset jump: ${maxFrameJump.toFixed(1)}px, 0 leaks, 0 overlaps, 0 bounds issues.`
  );
}

main();
