/**
 * Automated QA Validator for VectorSelect Inkworks Scene Animator & Unit Packs
 * Checks ID coverage, metadata completeness, canvas NaN/Infinity safety,
 * Setup HUD formula leak prevention, topic-safe Outcome HUDs, Unicode formatting,
 * and geometry invariants (ramp_ball flush contact & belt tangent perpendicularity).
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_PATH = path.join(__dirname, "data", "scene_animator.js");
const UNIT5_PATH = path.join(__dirname, "data", "scenes", "unit5.js");
const EXAMS_PATH = path.join(__dirname, "data", "exams.json");

function createRecordingCanvasContext() {
  const texts = [];
  const arcs = [];
  const lines = [];
  const paths = [];
  const nonFinite = [];
  let currentPath = [];
  let curX = 0;
  let curY = 0;

  function checkNums(fnName, args) {
    for (let i = 0; i < args.length; i++) {
      if (typeof args[i] === "number" && !Number.isFinite(args[i])) {
        nonFinite.push(`${fnName}(arg${i}=${args[i]})`);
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
    save() {},
    restore() {},
    translate(x, y) { checkNums("translate", [x, y]); },
    rotate(a) { checkNums("rotate", [a]); },
    scale(x, y) { checkNums("scale", [x, y]); },
    setTransform(a, b, c, d, e, f) { checkNums("setTransform", [a, b, c, d, e, f]); },
    setLineDash() {},
    beginPath() {
      currentPath = [];
    },
    closePath() {
      if (currentPath.length > 0) {
        paths.push(currentPath.slice());
      }
    },
    moveTo(x, y) {
      checkNums("moveTo", [x, y]);
      curX = x;
      curY = y;
      currentPath.push({ type: "M", x, y });
    },
    lineTo(x, y) {
      checkNums("lineTo", [x, y]);
      lines.push({ x1: curX, y1: curY, x2: x, y2: y, strokeStyle: ctx.strokeStyle, lineWidth: ctx.lineWidth });
      curX = x;
      curY = y;
      currentPath.push({ type: "L", x, y });
    },
    arc(x, y, r, a0, a1, ccw) {
      checkNums("arc", [x, y, r, a0, a1]);
      arcs.push({ x, y, r, a0, a1, ccw: !!ccw });
    },
    arcTo(x1, y1, x2, y2, r) {
      checkNums("arcTo", [x1, y1, x2, y2, r]);
    },
    quadraticCurveTo(cpx, cpy, x, y) {
      checkNums("quadraticCurveTo", [cpx, cpy, x, y]);
    },
    bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y) {
      checkNums("bezierCurveTo", [cp1x, cp1y, cp2x, cp2y, x, y]);
    },
    ellipse(x, y, rx, ry, rot, a0, a1) {
      checkNums("ellipse", [x, y, rx, ry, rot, a0, a1]);
    },
    rect(x, y, w, h) {
      checkNums("rect", [x, y, w, h]);
    },
    fillRect(x, y, w, h) {
      checkNums("fillRect", [x, y, w, h]);
    },
    strokeRect(x, y, w, h) {
      checkNums("strokeRect", [x, y, w, h]);
    },
    clearRect(x, y, w, h) {
      checkNums("clearRect", [x, y, w, h]);
    },
    fill() {},
    stroke() {},
    clip() {},
    fillText(text, x, y) {
      checkNums("fillText", [x, y]);
      texts.push(String(text));
    },
    strokeText(text, x, y) {
      checkNums("strokeText", [x, y]);
      texts.push(String(text));
    },
    measureText(text) {
      return { width: String(text || "").length * 7 };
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

  return { ctx, texts, arcs, lines, paths, nonFinite };
}

function main() {
  const failures = [];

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

  vm.runInNewContext(fs.readFileSync(ENGINE_PATH, "utf8"), ctx, { filename: "scene_animator.js" });
  vm.runInNewContext(fs.readFileSync(UNIT5_PATH, "utf8"), ctx, { filename: "unit5.js" });

  const Anim = ctx.PhysicsSceneAnimator;
  if (!Anim) {
    console.error("FAIL: window.PhysicsSceneAnimator not initialized");
    process.exit(1);
  }

  const catalog = Anim._catalog || {};
  const renderers = Anim._renderers || {};
  const formatPhysicsText = Anim.formatPhysicsText;
  const catalogKeys = Object.keys(catalog);

  if (catalogKeys.length !== 125) {
    failures.push(`Expected 125 scenes in catalog, found ${catalogKeys.length}`);
  }

  // Load exams.json & validate ID coverage
  const examsData = JSON.parse(fs.readFileSync(EXAMS_PATH, "utf8"));
  const allExamQids = new Set();
  const unit5DiagramQids = [];

  for (const subjKey of Object.keys(examsData.subjects || {})) {
    const subj = examsData.subjects[subjKey];
    for (const unitKey of Object.keys(subj.units || {})) {
      const unitObj = subj.units[unitKey];
      const isUnit5 = unitKey === "Unit 5";
      for (const a of unitObj.assessments || []) {
        const hasAssessFig = Boolean(a.figure_image || (Array.isArray(a.figure_images) && a.figure_images.length > 0));
        for (const q of a.questions || []) {
          const qid = q.question_id || q.id;
          if (!qid) continue;
          allExamQids.add(qid);
          if (isUnit5) {
            const hasExplicitDiagram = Boolean(
              q.image ||
                q.diagram ||
                (Array.isArray(q.images) && q.images.length > 0) ||
                q.part_figure_image ||
                hasAssessFig
            );
            if (hasExplicitDiagram) unit5DiagramQids.push(qid);
          }
        }
      }
    }
  }

  for (const qid of catalogKeys) {
    if (!allExamQids.has(qid)) {
      failures.push(`Orphan catalog key not found in exams.json: ${qid}`);
    }
  }
  for (const qid of unit5DiagramQids) {
    if (!catalog[qid]) {
      failures.push(`Missing diagram-bearing Unit 5 question in catalog: ${qid}`);
    }
  }

  const RAW_ASCII_GREEK = /(^|[^a-zA-Z])(omega|alpha|tau|theta|phi|mu_k|Delta\s+|sqrt\()(?![a-zA-Z])/;
  const RAW_ASCII_OPS = /=>|->|!=|\^2|\^3|\^4/;
  const SETUP_LEAK_RE = /⇒|\bI\s*=|\bτ\s*=|\bα\s*=|ω_f\s*=|ω_2|mg\s*[-−]\s*T|½MR²|⅔|⅓/;

  const W = 760;
  const H = 350;
  const T_VALUES = [0.0, 0.35, 0.7, 1.0];
  let totalRenders = 0;

  for (const qid of catalogKeys) {
    const scene = catalog[qid];
    if (!scene.title || !String(scene.title).trim()) failures.push(`${qid}: empty title`);
    if (!scene.subtitle || !String(scene.subtitle).trim()) failures.push(`${qid}: empty subtitle`);
    if (!scene.setupHint || !String(scene.setupHint).trim()) failures.push(`${qid}: empty setupHint`);
    if (!scene.outcomeNote || !String(scene.outcomeNote).trim()) failures.push(`${qid}: empty outcomeNote`);
    if (!scene.template || typeof renderers[scene.template] !== "function") {
      failures.push(`${qid}: invalid template "${scene.template}"`);
      continue;
    }

    const variants = Array.isArray(scene.variants) && scene.variants.length > 0 ? scene.variants : [scene];
    const hasSceneHud = Array.isArray(scene.hudLines) && scene.hudLines.length > 0;
    const allVariantsHud = variants.every((v) => Array.isArray(v.hudLines) && v.hudLines.length > 0);
    if (!hasSceneHud && !allVariantsHud) {
      failures.push(`${qid}: missing hudLines (neither on scene nor all variants)`);
    }

    // Validate formatted strings on scene & variants
    for (const [field, val] of [
      ["title", scene.title],
      ["subtitle", scene.subtitle],
      ["setupHint", scene.setupHint],
      ["outcomeNote", scene.outcomeNote],
    ]) {
      const f = formatPhysicsText(val);
      if (RAW_ASCII_GREEK.test(f) || RAW_ASCII_OPS.test(f)) {
        failures.push(`${qid}.${field} has unconverted ASCII token after formatPhysicsText: "${f}"`);
      }
    }
    variants.forEach((v, vIdx) => {
      if (v.label) {
        const fl = formatPhysicsText(v.label);
        if (RAW_ASCII_GREEK.test(fl) || RAW_ASCII_OPS.test(fl)) {
          failures.push(`${qid}.variants[${vIdx}].label has unconverted ASCII token: "${fl}"`);
        }
      }
    });

    const sub = String(scene.subtitle || "");
    const isKinematics = /\b5\.(1|2)\b/.test(sub);
    const isTorqueOnly = /\b5\.3\b/.test(sub);
    const renderer = renderers[scene.template];

    for (let vIdx = 0; vIdx < variants.length; vIdx++) {
      for (const mode of ["setup", "outcome"]) {
        for (const t of T_VALUES) {
          for (const showVectors of [true, false]) {
            const rec = createRecordingCanvasContext();
            const state = {
              mode,
              t,
              showVectors,
              variantIndex: vIdx,
              playing: false,
            };
            try {
              renderer(rec.ctx, W, H, scene, t, state);
              totalRenders++;
            } catch (err) {
              failures.push(`${qid} [v=${vIdx}, mode=${mode}, t=${t}, vec=${showVectors}] threw: ${err.message}`);
              continue;
            }

            if (rec.nonFinite.length > 0) {
              failures.push(`${qid} [v=${vIdx}, mode=${mode}, t=${t}] non-finite coords: ${rec.nonFinite.slice(0, 3).join(", ")}`);
            }

            for (const txt of rec.texts) {
              if (RAW_ASCII_GREEK.test(txt) || RAW_ASCII_OPS.test(txt)) {
                failures.push(`${qid} [mode=${mode}, t=${t}] raw ASCII math in canvas text: "${txt}"`);
              }
              if (mode === "setup" && SETUP_LEAK_RE.test(txt)) {
                failures.push(`${qid} [mode=setup, t=${t}] formula leak in canvas text: "${txt}"`);
              }
              if (mode === "outcome") {
                if (isKinematics && (/τ|mg\s*[-−]\s*T|\bI\s*=/.test(txt))) {
                  failures.push(`${qid} (${sub}) [mode=outcome] topic leak in 5.1/5.2: "${txt}"`);
                }
                if (isTorqueOnly && (/α\s*=.*\/\s*I|\bI\s*=/.test(txt))) {
                  failures.push(`${qid} (${sub}) [mode=outcome] topic leak in 5.3: "${txt}"`);
                }
              }
            }

            // Geometry invariants (run once per variant/t when showVectors=true, outcome mode)
            if (mode === "outcome" && showVectors) {
              if (scene.template === "belt_gears_rolling" && scene.subtype === "ramp_ball") {
                const tri = rec.paths.find((p) => p.length === 3 && p[0].type === "M" && p[1].type === "L" && p[2].type === "L");
                const ballArc = rec.arcs.find((a) => Math.abs(a.a1 - a.a0 - Math.PI * 2) < 0.01 && a.r >= 15);
                if (!tri || !ballArc) {
                  failures.push(`${qid} [ramp_ball t=${t}] could not locate ramp triangle or ball arc`);
                } else {
                  const x1 = tri[0].x, y1 = tri[0].y;
                  const x2 = tri[1].x, y2 = tri[1].y;
                  const dx = x2 - x1, dy = y2 - y1;
                  const len = Math.hypot(dx, dy);
                  // Signed perp distance above slope (nx = dy/len, ny = -dx/len)
                  const distAbove = ((ballArc.x - x1) * dy + (ballArc.y - y1) * (-dx)) / len;
                  const err = Math.abs(distAbove - ballArc.r);
                  if (err >= 0.001) {
                    failures.push(`${qid} [ramp_ball t=${t}] flush contact error=${err.toFixed(5)} (dist=${distAbove.toFixed(4)}, r=${ballArc.r})`);
                  }
                }
              }

              if (scene.template === "belt_gears_rolling" && scene.subtype === "belt" && rec.lines.length >= 2) {
                const fullCircles = [];
                for (const a of rec.arcs) {
                  if (Math.abs(a.a1 - a.a0 - Math.PI * 2) < 0.01 && a.r >= 20) {
                    if (!fullCircles.some((c) => Math.hypot(c.x - a.x, c.y - a.y) < 1 && Math.abs(c.r - a.r) < 1)) {
                      fullCircles.push(a);
                    }
                  }
                }
                if (fullCircles.length >= 2) {
                  const w1 = fullCircles[0];
                  const w2 = fullCircles[1];
                  // Belt tangent segments: endpoints lie on wheel rims (radius w1.r and w2.r)
                  const beltSegs = rec.lines.filter((seg) => {
                    const d1 = Math.abs(Math.hypot(seg.x1 - w1.x, seg.y1 - w1.y) - w1.r);
                    const d2 = Math.abs(Math.hypot(seg.x2 - w2.x, seg.y2 - w2.y) - w2.r);
                    return d1 < 0.5 && d2 < 0.5 && seg.lineWidth >= 2.5;
                  });
                  if (beltSegs.length < 2) {
                    failures.push(`${qid} [belt t=${t}] expected 2 belt tangent segments, found ${beltSegs.length}`);
                  }
                  for (let bIdx = 0; bIdx < beltSegs.length; bIdx++) {
                    const seg = beltSegs[bIdx];
                    const bx = seg.x2 - seg.x1;
                    const by = seg.y2 - seg.y1;
                    const bLen = Math.hypot(bx, by) || 1;
                    const rx1 = (seg.x1 - w1.x) / w1.r;
                    const ry1 = (seg.y1 - w1.y) / w1.r;
                    const rx2 = (seg.x2 - w2.x) / w2.r;
                    const ry2 = (seg.y2 - w2.y) / w2.r;
                    const dot1 = Math.abs((bx / bLen) * rx1 + (by / bLen) * ry1);
                    const dot2 = Math.abs((bx / bLen) * rx2 + (by / bLen) * ry2);
                    if (dot1 >= 0.001 || dot2 >= 0.001) {
                      failures.push(`${qid} [belt seg=${bIdx} t=${t}] tangent not perpendicular: dot1=${dot1.toFixed(5)}, dot2=${dot2.toFixed(5)}`);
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

  if (failures.length > 0) {
    console.error(`ANIMATION QA FAILED (${failures.length} issues):`);
    for (const f of failures.slice(0, 50)) {
      console.error("  -", f);
    }
    if (failures.length > 50) {
      console.error(`  ... and ${failures.length - 50} more`);
    }
    process.exit(1);
  }

  console.log(
    `ANIMATION QA PASSED OK: ${catalogKeys.length} scenes verified, ${unit5DiagramQids.length} Unit 5 diagram Qs covered, ${totalRenders} canvas renders checked, 0 leaks, 0 errors.`
  );
}

main();
