import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import JavaScriptObfuscator from "javascript-obfuscator";

const PRIVATE_DIR = "D:/GitHub/VectorSelect-Private";
const PUBLIC_DIR = "D:/GitHub/APPC-M/VectorSelect by Mr. F";
const CACHE_TAG = "20261211_u5smooth1";

const OBF_OPTS = {
  compact: true,
  controlFlowFlattening: false,
  deadCodeInjection: false,
  debugProtection: false,
  disableConsoleOutput: false,
  identifierNamesGenerator: "hexadecimal",
  log: false,
  numbersToExpressions: false,
  renameGlobals: false,
  selfDefending: false,
  simplify: true,
  splitStrings: true,
  splitStringsChunkLength: 12,
  stringArray: true,
  stringArrayCallsTransform: true,
  stringArrayEncoding: ["base64"],
  stringArrayIndexShift: true,
  stringArrayRotate: true,
  stringArrayShuffle: true,
  stringArrayWrappersCount: 1,
  stringArrayWrappersType: "variable",
  stringArrayThreshold: 0.75,
  transformObjectKeys: false,
  unicodeEscapeSequence: false,
};

const REMOVE_DIRS = ["supabase", "scripts", ".kilo"];
const REMOVE_FILES = [
  "AGENTS.md",
  "implementation.md",
  "README.md",
  "supabase_schema.sql",
  ".env",
  ".env.example",
  "launch_student_portal.bat",
  "launch_teacher_portal.bat",
  "run_server.bat",
];

const COPY_RUNTIME_FILES = [
  "supabase_public_config.js",
  "data/exams.json",
  "data/exams_bundle.js",
];

const OBFUSCATE_JS_FILES = [
  "supabase_config.js",
  "data/concepts.js",
  "data/recovery_engine.js",
  "data/recovery_sims.js",
  "data/game_arena.js",
  "data/frq_fbd_canvas.js",
  "data/frq_graph_canvas.js",
  "data/scene_animator.js",
  "data/labs_unit5.js",
  "data/scenes/unit5.js",
];

function syncAssetsDir(srcDir, dstDir) {
  if (!fs.existsSync(srcDir)) return 0;
  fs.mkdirSync(dstDir, { recursive: true });
  let copied = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    const norm = srcPath.replace(/\\/g, "/");
    if (norm.includes("assets/cards/frq_rubrics")) continue;
    if (entry.isDirectory()) {
      copied += syncAssetsDir(srcPath, dstPath);
    } else if (entry.isFile()) {
      let needCopy = !fs.existsSync(dstPath);
      if (!needCopy) {
        const sStat = fs.statSync(srcPath);
        const dStat = fs.statSync(dstPath);
        if (sStat.size !== dStat.size || sStat.mtimeMs > dStat.mtimeMs) {
          needCopy = true;
        }
      }
      if (needCopy) {
        fs.copyFileSync(srcPath, dstPath);
        copied++;
      }
    }
  }
  return copied;
}

function obfuscateCode(code, label) {
  const res = JavaScriptObfuscator.obfuscate(code, OBF_OPTS);
  const out = res.getObfuscatedCode();
  new vm.Script(out, { filename: label });
  return out;
}

function processHtmlFile(relPath) {
  const srcPath = path.join(PRIVATE_DIR, relPath);
  const dstPath = path.join(PUBLIC_DIR, relPath);
  let html = fs.readFileSync(srcPath, "utf8");
  const origBytes = Buffer.byteLength(html, "utf8");

  // 1. Update local runtime JS cache-busters
  for (const jsRel of OBFUSCATE_JS_FILES) {
    const escaped = jsRel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(["'])(${escaped})(?:\\?v=[^"']*)?\\1`, "g");
    html = html.replace(re, (_, q, p) => `${q}${p}?v=${CACHE_TAG}${q}`);
  }

  // 2. Split out <script>...</script> and <style>...</style> blocks cleanly before stripping HTML comments
  const tokenMap = [];
  const masked = html.replace(
    /(<script\b[^>]*>)([\s\S]*?)(<\/script>)|(<style\b[^>]*>[\s\S]*?<\/style>)/gi,
    (full, sOpen, sBody, sClose, styleBlock) => {
      if (styleBlock) {
        const key = `__VS_TOKEN_${tokenMap.length}__`;
        tokenMap.push(styleBlock);
        return key;
      }
      const trimmed = (sBody || "").trim();
      let finalScript = full;
      if (trimmed.length >= 5000 && !/\bsrc\s*=/i.test(sOpen)) {
        const obf = obfuscateCode(trimmed, `${relPath}#inline-${tokenMap.length}`);
        finalScript = `${sOpen}\n${obf}\n${sClose}`;
      }
      const key = `__VS_TOKEN_${tokenMap.length}__`;
      tokenMap.push(finalScript);
      return key;
    }
  );

  // 3. Strip HTML comments only outside script/style tags and add copyright banner
  const stripped = masked.replace(/<!--[\s\S]*?-->\s*/g, "");
  let rebuilt = stripped.replace(/__VS_TOKEN_(\d+)__/g, (_, idx) => tokenMap[Number(idx)]);
  rebuilt = `<!-- © VectorSelect by Mr. F. All rights reserved. -->\n${rebuilt}`;

  fs.writeFileSync(dstPath, rebuilt, "utf8");
  const outBytes = Buffer.byteLength(rebuilt, "utf8");
  console.log(`  HTML ${relPath}: ${(origBytes / 1024).toFixed(1)} KB -> ${(outBytes / 1024).toFixed(1)} KB`);
}

function main() {
  console.log("=== VectorSelect Public Build ===");
  if (!fs.existsSync(PRIVATE_DIR) || !fs.existsSync(PUBLIC_DIR)) {
    throw new Error("PRIVATE_DIR or PUBLIC_DIR missing.");
  }

  // 1. Clean non-runtime & backend files/dirs from PUBLIC_DIR
  for (const dir of REMOVE_DIRS) {
    const target = path.join(PUBLIC_DIR, dir);
    if (fs.existsSync(target)) {
      fs.rmSync(target, { recursive: true, force: true });
      console.log(`  Removed dir: ${dir}/`);
    }
  }
  for (const file of REMOVE_FILES) {
    const target = path.join(PUBLIC_DIR, file);
    if (fs.existsSync(target)) {
      fs.rmSync(target, { force: true });
      console.log(`  Removed file: ${file}`);
    }
  }

  // 2. Copy static runtime JSON/config & sync assets
  for (const rel of COPY_RUNTIME_FILES) {
    const src = path.join(PRIVATE_DIR, rel);
    const dst = path.join(PUBLIC_DIR, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
    console.log(`  Copied runtime: ${rel}`);
  }
  const assetsCopied = syncAssetsDir(path.join(PRIVATE_DIR, "assets"), path.join(PUBLIC_DIR, "assets"));
  console.log(`  Synced assets/: ${assetsCopied} file(s) updated`);

  // 3. Write robots.txt
  fs.writeFileSync(path.join(PUBLIC_DIR, "robots.txt"), "User-agent: *\nDisallow: /\n", "utf8");
  console.log("  Wrote robots.txt");

  // 4. Obfuscate external JS modules
  for (const rel of OBFUSCATE_JS_FILES) {
    const src = path.join(PRIVATE_DIR, rel);
    const dst = path.join(PUBLIC_DIR, rel);
    const raw = fs.readFileSync(src, "utf8");
    const obf = obfuscateCode(raw, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, obf, "utf8");
    console.log(`  JS   ${rel}: ${(raw.length / 1024).toFixed(1)} KB -> ${(obf.length / 1024).toFixed(1)} KB`);
  }

  // 5. Obfuscate inline scripts & strip comments in index.html + teacher.html
  processHtmlFile("index.html");
  processHtmlFile("teacher.html");

  // 6. Post-build verification
  console.log("\n=== Verifying Public Build ===");
  for (const d of REMOVE_DIRS) {
    if (fs.existsSync(path.join(PUBLIC_DIR, d))) {
      throw new Error(`Verification failed: forbidden dir still present: ${d}`);
    }
  }
  for (const f of REMOVE_FILES) {
    if (fs.existsSync(path.join(PUBLIC_DIR, f))) {
      throw new Error(`Verification failed: forbidden file still present: ${f}`);
    }
  }
  for (const rel of OBFUSCATE_JS_FILES) {
    const code = fs.readFileSync(path.join(PUBLIC_DIR, rel), "utf8");
    new vm.Script(code, { filename: `public/${rel}` });
  }
  for (const htmlFile of ["index.html", "teacher.html"]) {
    const html = fs.readFileSync(path.join(PUBLIC_DIR, htmlFile), "utf8");
    let idx = 0;
    for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const attrs = m[1] || "";
      const body = (m[2] || "").trim();
      if (!body || /\bsrc\s*=/i.test(attrs)) continue;
      new vm.Script(body, { filename: `public/${htmlFile}#script-${idx++}` });
    }
  }
  const secretCheckFiles = ["index.html", "teacher.html", "supabase_config.js"];
  for (const rel of secretCheckFiles) {
    const txt = fs.readFileSync(path.join(PUBLIC_DIR, rel), "utf8").toLowerCase();
    for (const bad of ["739156332@qq.com", "physics2026"]) {
      if (txt.includes(bad)) {
        throw new Error(`Verification failed: leaked string '${bad}' in ${rel}`);
      }
    }
  }
  // Run full animation QA validator against source scenes
  execFileSync(process.execPath, [path.join(PRIVATE_DIR, "verify_animations.mjs")], { stdio: "inherit" });

  // Smoke-test obfuscated animator + unit5 labs + unit5 pack in a fresh VM sandbox
  const obfAnimCode = fs.readFileSync(path.join(PUBLIC_DIR, "data/scene_animator.js"), "utf8");
  const obfLabsU5Code = fs.readFileSync(path.join(PUBLIC_DIR, "data/labs_unit5.js"), "utf8");
  const obfUnit5Code = fs.readFileSync(path.join(PUBLIC_DIR, "data/scenes/unit5.js"), "utf8");
  const animCtx = {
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
  animCtx.window = animCtx;
  animCtx.globalThis = animCtx;
  vm.runInNewContext(obfAnimCode, animCtx, { filename: "public/data/scene_animator.js" });
  vm.runInNewContext(obfLabsU5Code, animCtx, { filename: "public/data/labs_unit5.js" });
  vm.runInNewContext(obfUnit5Code, animCtx, { filename: "public/data/scenes/unit5.js" });
  const obfAnim = animCtx.PhysicsSceneAnimator;
  const obfCatCount = obfAnim ? Object.keys(obfAnim._catalog || {}).length : 0;
  const obfLabCount = obfAnim ? Object.keys(obfAnim._labs || {}).length : 0;
  if (!obfAnim || obfCatCount !== 65 || obfLabCount !== 15) {
    throw new Error(`Verification failed: obfuscated PhysicsSceneAnimator invalid (catalog=${obfCatCount}, labs=${obfLabCount})`);
  }
  const fmtTest = obfAnim.formatPhysicsText("1/2 M R^2 => omega");
  if (fmtTest !== "½ M R² ⇒ ω") {
    throw new Error(`Verification failed: obfuscated formatPhysicsText returned '${fmtTest}'`);
  }
  const noopCtx = new Proxy(
    { save() {}, restore() {}, measureText: (t) => ({ width: String(t || "").length * 7 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) },
    { get(target, prop) { return prop in target ? target[prop] : () => {}; }, set() { return true; } }
  );
  const coreScene = obfAnim._catalog.app1_unit5_5_1_q6;
  const coneScene = obfAnim._catalog.app1_unit5_5_1_q4;
  obfAnim._labs[coreScene.lab].render(noopCtx, 760, 350, coreScene, 0.5, { mode: "outcome", simTime: 0.5, showVectors: true, params: obfAnim._labs[coreScene.lab].defaults });
  obfAnim._labs[coneScene.lab].render(noopCtx, 760, 350, coneScene, 0.5, { mode: "outcome", simTime: 0.5, showVectors: true, params: obfAnim._labs[coneScene.lab].defaults });
  console.log(`  Obfuscated Concept Labs VM smoke-test passed (${obfLabCount} labs, ${obfCatCount} scenes + formatter + core/cone render)`);

  console.log("PUBLIC BUILD VERIFIED OK");
}

main();
