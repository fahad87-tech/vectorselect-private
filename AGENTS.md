# AGENTS.md — VectorSelect by Mr. F (MCQ, FRQ & Platform Playbook)

This repository is a zero-build static web application (`index.html`, `teacher.html`, `data/`, `supabase_config.js`, `supabase/functions/grade-frq/index.ts`) deployed on GitHub Pages and backed by Supabase (`PostgreSQL`, `Realtime`, and `Edge Functions`).

Read this file before adding any MCQ assessment, FRQ assessment, figure/diagram, UI update, or verification test.

---

## 1. Security & Zero-Leak Golden Rules (Critical)

1. **NEVER commit or leak answers/rubrics to public static bundles:**
   - `data/exams.json` and `data/exams_bundle.js` (`window.EXAM_DATA = ...`) are served publicly on GitHub Pages. They MUST **NOT** contain `correct_answer`, `explanation`, `rubric_text`, or `sample_response`.
   - Keep answer keys in gitignored files (`data/answer_keys.json`, `data/answer_keys.js`, `data/supabase_seed.sql`) and seed `public.answer_keys` in Supabase.
   - Keep FRQ rubrics and exemplar solutions in gitignored `data/frq_rubrics.json` / `data/frq_rubrics_seed.sql` and seed `public.frq_rubrics` in Supabase (only `supabase/functions/grade-frq/index.ts` reads `frq_rubrics` using `SUPABASE_SERVICE_ROLE_KEY`).
   - Only `supabase_public_config.js` (`VECTORSELECT_SUPABASE_URL` and public `VECTORSELECT_SUPABASE_ANON_KEY`) belongs in the repo. Never commit `.env` or service-role keys.
2. **Whenever updating `data/exams.json`, ALWAYS regenerate `data/exams_bundle.js`** (`// VectorSelect ... \nwindow.EXAM_DATA = ...`) so both files stay 100% in sync (used by `file:///` and static bundles).
3. **Cache-bust modified static JS/PNG assets** when updating scripts or regenerating images (`?v=YYYYMMDD_tag` on `index.html`, `teacher.html`, and card image paths in `data/exams.json` / `data/exams_bundle.js`).

---

## 2. How to Add MCQs (Multiple-Choice Assessments)

### Source Data & Images
- Assessments live under `EXAM_DATA.subjects[COURSE].units[UNIT].assessments[]`:
  - `APP1`: `Unit 1`..`Unit 5`, `Semester 1`, `Unit 6`..`Unit 8`
  - `APPC`: `Unit 1`..`Unit 5`, `Semester 1`, `Unit 6`..`Unit 7`
  - *(Keep `Semester 1` ordered immediately after `Unit 5`!)*
- Every MCQ question relies on a clean, cropped high-DPI `.png` card in `assets/cards/` containing the stem, diagram, and choices (A–D) with **all scoring highlights / checkmarks stripped** (see `scripts/build_exam_database.py` and `scripts/reingest_unit3_progress_check.py` for vector highlight stripping + safe margin cropping above `Answer ...`).
- Set `choices: ["A", "B", "C", "D"]` (or include `multi_select` conventions checked by `scripts/test_multi_select.js`). Never duplicate long option text inside `choices` when the card image already shows choices A–D.

### Required Schema (Public `data/exams.json` + `data/exams_bundle.js`)
```json
{
  "id": "appc_unit4_example_quiz",
  "title": "Unit 4 Progress Check: MCQ",
  "unit": "Unit 4",
  "subject": "APPC",
  "question_count": 10,
  "questions": [
    {
      "number": 1,
      "question_id": "appc_unit4_example_quiz_q1",
      "card_image": "assets/cards/appc_unit4_example_quiz_q1.png",
      "choices": ["A", "B", "C", "D"],
      "concept": "momentum",
      "concept_label": "Momentum & Impulse"
    }
  ]
}
```
- **Concept tagging is enforced by CI check (`scripts/_runtime_check.js`):** Every single question MUST have a valid `concept` key present in `CONCEPT_META` inside `data/concepts.js` (`vectors`, `kinematics_1d`, `kinematics_2d`, `relative_motion`, `graph_analysis`, `newton_1d`, `newton_2d`, `newton_3d`, `fbd`, `friction`, `gravity`, `spring`, `circular`, `work`, `energy_kinetic`, `energy_potential`, `energy_conservation`, `power`, `momentum`, `rotation`, `torque`, `moment_inertia`, `ang_momentum`, `rot_energy`, `oscillations`, `fluids`).

### Answer Keys (Private)
- Add `{ "number": 1, "question_id": "...", "correct_answer": "B", "explanation": "..." }` into `data/answer_keys.json` (using LaTeX `$...$` / `$$...$$` for equations) and update `data/supabase_seed.sql` to upsert into `public.answer_keys`.

---

## 3. How to Add FRQs (Free-Response Questions) — Exact Design Standards

All FRQs use the **Dark-Studio Native Written Workspace** (`format: "frq"`, `type: "frq"`, `figure_only: true`). Never fall back to raw scanned worksheet pages or cramped hand-coded inline SVGs.

### A. Visual Diagrams & Figures (Dark-Studio 2x PNG Standard)
- **Render figures via HTML5 + SVG rendered at 2x scale in headless Microsoft Edge** (`--headless=new --force-device-scale-factor=2 --window-size=960,<h>`) saved as `.png` under `assets/cards/`.
  - **NEVER** draw multi-diagram scenes as cramped raw hand-coded SVG directly inside HTML/JSON — always render clean dark-studio 2x PNG plates!
  - Use deep studio obsidian palette (`#060d1c` / `#0a1326`), crisp high-contrast labels (`>= 13-15px` before 2x scaling), generous separation between panels so text, arrowheads, and angle arcs NEVER collide, and include **zero answer spoilers**.
- **Visually inspect every generated `.png`** (via `read_file` on the image) before committing to confirm legible labels, proper vector proportions, and zero overlapping text.
- **Per-assessment figures:**
  - Single main diagram: set `figure_image: "assets/cards/my_frq_fig1.png"`.
  - Multiple figures (or multi-phase sequences): set `figure_images: [{ "label": "Figure 1: Setup", "src": "..." }, { "label": "Figure 2: Collision", "src": "..." }]` AND `figure_image` to Figure 1.
- **Per-part figures & data tables:**
  - Put part-specific diagrams on the part (`part_figure_image`, `part_figure_caption`) instead of showing later-part graphs on Part (a).
  - Put experimental tables on the part using native structured `data_table` (`{ "caption": "...", "headers": [...], "rows": [...] }`) so Teacher Hub and Student Portal render styled dark-mode tables.

### B. Separating Parts & Structuring Subparts (Do Not Lump Questions)
- **Keep top-level FRQ parts atomic** (`Part (a)`, `Part (b)`, `Part (c)`, ...). Never lump unrelated experimental design prompts (e.g., *"(a) Design procedure... AND (b) Indicate plotted quantities..."*) into one monolithic graded box.
- When a single logical part has nested roman/letter sub-questions like `(i)` and `(ii)`, use `subparts` on that part object so the Student Portal renders **dedicated per-subpart AP Bluebook cards**:
  ```json
  "subparts": [
    { "label": "(i)", "prompt": "Determine the total mass (in kg) of the rocket.", "needs_math": true },
    { "label": "(ii)", "prompt": "Explain why kinetic energy is not conserved.", "needs_math": false }
  ]
  ```
- **MathLive `<math-field>` & Placeholder Rules:**
  - Never put problem-specific answers or formulas (e.g., `v_0/101`) inside any `<math-field>` placeholder! Keep placeholders neutral (e.g. `\text{Optional equation or derivation...}`).
  - Note JS template string escaping: `\text{...}` inside JS template literals must be written as `\\text{...}` (never `\t` tab control char!).
  - On simple numeric/calculation subparts (`needs_math: true`), equation boxes are **optional** alongside direct answers — students are never forced to type redundant equations just to enter a number.
  - Attach `handleFrqTextPaste` `paste` listeners to all `<math-field>` and written `<textarea>` inputs (`> 20` chars triggers integrity flag).

### C. Required FRQ Schema (`data/exams.json` + `data/exams_bundle.js`)
```json
{
  "id": "appc_unit4_example_frq",
  "title": "Unit 4 FRQ: Descriptive Title",
  "unit": "Unit 4",
  "subject": "APPC",
  "format": "frq",
  "type": "frq",
  "figure_only": true,
  "figure_image": "assets/cards/appc_unit4_example_fig1.png",
  "figure_images": [
    { "label": "Figure 1: Title", "src": "assets/cards/appc_unit4_example_fig1.png" }
  ],
  "stem_text": "Scenario with KaTeX math like $m_1 = 2.0\\text{ kg}$...",
  "total_points": 10,
  "question_count": 4,
  "questions": [
    {
      "number": 1,
      "question_id": "appc_unit4_example_p1",
      "part_label": "Part (a)",
      "intro_text": "Optional context before prompt",
      "prompt_text": "Derive an expression for $v_f$...",
      "subparts": [],
      "card_image": "assets/cards/appc_unit4_example_fig1.png",
      "all_prompt_images": ["assets/cards/appc_unit4_example_fig1.png"],
      "choices": [],
      "format": "frq",
      "tool": "text",
      "tool_config": {},
      "show_math_composer": true,
      "max_points": 3,
      "concept": "momentum"
    }
  ]
}
```
- Valid `tool` values:
  - `"text"`: derivations, numeric calculations, experimental design, qualitative explanations (`tool_config: {}`).
  - `"fbd"`: interactive `VectorFbdStudio` (`data/frq_fbd_canvas.js`) with neutral force bank + rigid-body zones.
  - `"graph"`: interactive `PhysicsGraphStudio` (`data/frq_graph_canvas.js`) curve sketching.
  - `"scatter_bestfit"`: interactive `PhysicsGraphStudio` linearization scatter plot + best-fit line + `Table 2` scratchpad + `P_1`/`P_2` carry-over slope helper (`tool_config` sets axis labels, bounds, and grid ticks).
- Mode-aware UI visibility (`index.html`):
  - Qualitative/explain/experimental parts keep **Written Answer** expanded and collapse the **Visual Equation Builder**.
  - Pure derivation/calculation parts keep **Step 1 / Step 2 Equation Builder** expanded and collapse **Written Answer** as optional (`+ Add Note`).
  - Diagram/graph-only parts without explain/justify keep **Written Answer** collapsed behind `+ Add Note`.

### D. FRQ Rubrics & Edge Function Grading
1. Append idempotent `INSERT INTO public.frq_rubrics (...) ON CONFLICT (question_id) DO UPDATE ...` SQL rows for every new FRQ `question_id` into `data/frq_rubrics_seed.sql` (update the total count comment too), and remind the user to run those SQL statements in the Supabase SQL Editor.
2. Wrap all equations in `rubric_text` and `sample_response` with proper `$...$` / `$$...$$` KaTeX delimiters.
3. Edge Function rules (`supabase/functions/grade-frq/index.ts`):
   - If `tool === "text"`, NEVER penalize or ask for a diagram.
   - If `Tool` is diagram-only or Step 1/Step 2 math satisfies all criteria, NEVER penalize a blank prose textarea.
   - Attempt 1 (`Socratic Physics Coach` in `1 Retry` mode): **NEVER invent off-rubric "what-if" scenarios**, and if `provisional_score >= max_points`, return `socratic_question: ""` and `missing_concepts: []`.
   - Always clamp returned score to `[0, max_points]`.

---

## 4. Portal UI & Cross-Browser Conventions (`index.html`, `teacher.html`, `supabase_config.js`)

1. **Safari & Content-Blocker Resilience (`supabase_config.js`):**
   - Student portal disables persistent auth storage and uses in-memory storage + a no-op lock (`persistSession: false`, `lock: safeLock`).
   - All student-facing Supabase calls (`verifyJoinCode`, `fetchAnswerKeysForQuiz`, `submitStudentExam`, `checkInStudent`, `saveFrqPartSubmission`, `gradeFrqPartViaEdgeFunction`) keep the `supabaseClient` SDK path first (for Chrome/desktop) and fall back to zero-CDN `supabaseRestFetch` / `supabaseEdgeFunctionFetch` (`fetch()`) when `supabaseClient` is `null` or blocked. Never return `{ found: false, error: null }` when cloud connectivity failed.
2. **Non-Obstructive Workspace UI (`index.html`):**
   - `📐 Formulas` and `✏️ Scratchpad` live in `#test-status-bar` (top header), never fixed overlays blocking questions.
   - `#student-emoji-dock` shows only in `teacher_led` mode as a collapsible corner pill (`bottom-4 left-4`).
3. **Teacher Hub (`teacher.html`):**
   - Preserve custom minute input (`0-300`), 5-min dropdown increments, `Reveal/Part` toggle (`show_answer_timing === "per_part"`), `APP1`/`APPC` course filter bar, `Assigned` timestamp column, and per-row `📋 Copy Code` + `🔗 Share Link` buttons (`buildAssignmentShareUrl`).

---

## 5. Mandatory Verification Before Committing

Run from `VectorSelect by Mr. F/`:
```powershell
node scripts/_syntax_check.js
node scripts/_runtime_check.js
Get-ChildItem scripts\test_*.js | ForEach-Object { node $_.FullName }
```
All syntax, runtime, and offline test suites (`test_games_and_contingency.js`, `test_movable_pencil.js`, `test_multi_select.js`, `test_safari_progress_and_nav.js`, `test_semester1_and_frq.js`, `test_stepper_and_student_paced.js`) must pass **100%** (`test_supabase.js` makes live network requests, so expect offline failure inside sandboxed environments). Add assertions to `scripts/test_semester1_and_frq.js` whenever adding new FRQs or FRQ runner behavior.
