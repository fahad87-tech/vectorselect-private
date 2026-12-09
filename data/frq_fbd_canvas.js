/**
 * VectorFbdStudio — Interactive, Vision-Free Free-Body & Vector Diagram Canvas
 * Supports point-mass, rigid-body (moment arm snap zones), and two-body modes.
 * Serializes exact vector angles, origins, labels, and relative magnitudes
 * so Groq/Gemini/deterministic graders inspect geometry with zero vision APIs.
 */
(function (root) {
  "use strict";

  const DIR_ANGLES = {
    right: 0,
    up_right: 45,
    up: 90,
    up_left: 135,
    left: 180,
    down_left: 225,
    down: 270,
    down_right: 315
  };

  function normLabel(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[\s_{}\\]/g, "")
      .replace(/^vec/, "");
  }

  function angleDiffDeg(a, b) {
    let d = ((a - b) % 360 + 540) % 360 - 180;
    return Math.abs(d);
  }

  function formatDirName(deg) {
    const d = ((deg % 360) + 360) % 360;
    if (d <= 20 || d >= 340) return "right (+x)";
    if (d > 20 && d < 70) return `up-right (${Math.round(d)}°)`;
    if (d >= 70 && d <= 110) return "up (+y)";
    if (d > 110 && d < 160) return `up-left (${Math.round(d)}°)`;
    if (d >= 160 && d <= 200) return "left (-x)";
    if (d > 200 && d < 250) return `down-left (${Math.round(d)}°)`;
    if (d >= 250 && d <= 290) return "down (-y)";
    return `down-right (${Math.round(d)}°)`;
  }

  function zonePositionsForBody(bodyCfg, width, height) {
    const cx = width * 0.5;
    const cy = height * 0.5;
    const span = Math.min(width, height) * 0.34;
    if (bodyCfg.mode === "point") {
      return [{ id: "center", label: "Center Dot", x: cx, y: cy }];
    }
    const zones = bodyCfg.snapZones && bodyCfg.snapZones.length
      ? bodyCfg.snapZones
      : ["left_end", "pivot_L_4", "center", "right_end"];
    const map = {
      center:    { label: "Center",      x: cx,            y: cy },
      left_edge: { label: "Left Edge",   x: cx - span,     y: cy },
      right_edge:{ label: "Right Edge",  x: cx + span,     y: cy },
      left_end:  { label: "Left End",    x: cx - span,     y: cy },
      pivot_L_4: { label: "Pivot (L/4)", x: cx - span*0.5, y: cy },
      right_end: { label: "Right End",   x: cx + span,     y: cy }
    };
    return zones.map(z => ({ id: z, ...(map[z] || { label: z, x: cx, y: cy }) }));
  }

  function matchVectorLabel(vecLabel, matchList) {
    const n = normLabel(vecLabel);
    if (!n) return false;
    return (matchList || []).some(m => {
      const nm = normLabel(m);
      return n === nm || (nm.length >= 2 && n.includes(nm));
    });
  }

  /**
   * Deterministic geometry & physics grader for serialized FBD states.
   */
  function evaluateFbd(state, expectedStructure) {
    const bodies = Array.isArray(state?.bodies) ? state.bodies : [];
    const exp = expectedStructure || {};
    const forbidden = exp.forbidden || ["ma", "mv", "centripetal", "fc", "mv2/r", "velocity"];
    const illegalVectors = [];
    const missingVectors = [];
    const angleErrors = [];
    const zoneErrors = [];
    const inequalityErrors = [];
    const extraneousVectors = [];
    const matchedChecks = [];

    // Collect illegal pseudo-forces across all bodies unless non-force mode explicitly expects p or a
    bodies.forEach((b, bIdx) => {
      (b.vectors || []).forEach(v => {
        const nl = normLabel(v.label);
        if (forbidden.some(f => nl === normLabel(f) || nl.includes(normLabel(f)))) {
          illegalVectors.push({ bodyIndex: bIdx, body: b.label, label: v.label });
        }
      });
    });

    function gradeOneBody(actualVecs, bodyExpect, bodyName) {
      const usedIndices = new Set();
      const matchedMap = {};
      const reqs = bodyExpect.vectors || [];
      reqs.forEach(req => {
        const candidates = actualVecs
          .map((v, i) => ({ v, i }))
          .filter(({ v }) => matchVectorLabel(v.label, req.match));
        if (!candidates.length) {
          missingVectors.push({ body: bodyName, expectedLabels: req.match, expectedDir: req.dir, expectedZone: req.zone || "center" });
          return;
        }
        // Pick closest angle candidate
        const targetDeg = DIR_ANGLES[req.dir] !== undefined ? DIR_ANGLES[req.dir] : Number(req.dirDeg || 0);
        const tol = Number(req.tolDeg || 25);
        candidates.sort((a, b) => angleDiffDeg(a.v.angleDeg, targetDeg) - angleDiffDeg(b.v.angleDeg, targetDeg));
        const best = candidates[0];
        usedIndices.add(best.i);
        matchedMap[normLabel(req.match[0])] = best.v;

        const diff = angleDiffDeg(best.v.angleDeg, targetDeg);
        if (diff > tol) {
          angleErrors.push({
            body: bodyName,
            label: best.v.label,
            actualDeg: Math.round(best.v.angleDeg),
            actualDir: formatDirName(best.v.angleDeg),
            expectedDir: req.dir,
            expectedDeg: targetDeg
          });
        } else if (req.zone && best.v.zone && best.v.zone !== req.zone) {
          zoneErrors.push({
            body: bodyName,
            label: best.v.label,
            actualZone: best.v.zone,
            expectedZone: req.zone
          });
        } else {
          matchedChecks.push(`${bodyName}: ${best.v.label} (${req.dir})`);
        }
      });

      actualVecs.forEach((v, i) => {
        if (!usedIndices.has(i)) {
          extraneousVectors.push({ body: bodyName, label: v.label, dir: formatDirName(v.angleDeg) });
        }
      });

      (bodyExpect.inequalities || []).forEach(([lhsKey, op, rhsKey]) => {
        const reqL = reqs.find(r => (r.match || []).some(m => normLabel(m) === normLabel(lhsKey)));
        const reqR = reqs.find(r => (r.match || []).some(m => normLabel(m) === normLabel(rhsKey)));
        const vL = reqL ? matchedMap[normLabel(reqL.match[0])] : actualVecs.find(v => matchVectorLabel(v.label, [lhsKey]));
        const vR = reqR ? matchedMap[normLabel(reqR.match[0])] : actualVecs.find(v => matchVectorLabel(v.label, [rhsKey]));
        if (vL && vR) {
          const mL = Number(vL.magnitude || 0);
          const mR = Number(vR.magnitude || 0);
          const ok = op === ">" ? (mL > mR + 0.12) : op === "<" ? (mL + 0.12 < mR) : Math.abs(mL - mR) <= 0.35;
          if (!ok) {
            inequalityErrors.push({
              body: bodyName,
              expected: `${lhsKey} ${op} ${rhsKey}`,
              actual: `|${vL.label}|=${mL.toFixed(1)} vs |${vR.label}|=${mR.toFixed(1)}`
            });
          } else {
            matchedChecks.push(`${bodyName}: |${vL.label}| ${op} |${vR.label}|`);
          }
        }
      });
    }

    let totalRules = 0;
    if (exp.bodies && typeof exp.bodies === "object") {
      Object.entries(exp.bodies).forEach(([idxStr, bExp]) => {
        const idx = Number(idxStr);
        const body = bodies[idx] || { label: `Body ${idx + 1}`, vectors: [] };
        totalRules += (bExp.vectors?.length || 0) + (bExp.inequalities?.length || 0);
        gradeOneBody(body.vectors || [], bExp, body.label || `Body ${idx + 1}`);
      });
    } else if (Array.isArray(exp.vectors)) {
      const body = bodies[0] || { label: "Object", vectors: [] };
      totalRules = exp.vectors.length + (exp.inequalities?.length || 0);
      gradeOneBody(body.vectors || [], exp, body.label || "Object");
    }

    const deductions =
      missingVectors.length +
      angleErrors.length +
      zoneErrors.length +
      inequalityErrors.length +
      illegalVectors.length +
      Math.min(1, extraneousVectors.length);
    const scoreRatio = totalRules > 0 ? Math.max(0, (totalRules - deductions) / totalRules) : (matchedChecks.length > 0 ? 1 : 0);

    const summaryParts = [];
    if (matchedChecks.length) summaryParts.push(`Verified: ${matchedChecks.join("; ")}.`);
    if (missingVectors.length) summaryParts.push(`Missing: ${missingVectors.map(m => `${m.body} ${m.expectedLabels[0]} (${m.expectedDir})`).join(", ")}.`);
    if (angleErrors.length) summaryParts.push(`Direction issues: ${angleErrors.map(a => `${a.label} drawn ${a.actualDir}, expected ${a.expectedDir}`).join(", ")}.`);
    if (zoneErrors.length) summaryParts.push(`Application point issues: ${zoneErrors.map(z => `${z.label} at ${z.actualZone}, expected ${z.expectedZone}`).join(", ")}.`);
    if (inequalityErrors.length) summaryParts.push(`Relative length issues: ${inequalityErrors.map(q => `expected ${q.expected} (got ${q.actual})`).join(", ")}.`);
    if (illegalVectors.length) summaryParts.push(`Invalid pseudo-forces present: ${illegalVectors.map(x => x.label).join(", ")}.`);
    if (extraneousVectors.length) summaryParts.push(`Extra unlabeled/unexpected vectors: ${extraneousVectors.map(x => x.label).join(", ")}.`);

    return {
      scoreRatio: Number(scoreRatio.toFixed(3)),
      matchedChecks,
      missingVectors,
      angleErrors,
      zoneErrors,
      inequalityErrors,
      illegalVectors,
      extraneousVectors,
      summary: summaryParts.join(" ") || "Diagram submitted."
    };
  }

  class VectorFbdStudio {
    constructor(containerEl, config = {}, initialState = null, onChange = null) {
      this.container = containerEl;
      this.config = config || {};
      this.onChange = typeof onChange === "function" ? onChange : () => {};
      this.mode = this.config.mode || "point";
      this.vectorType = this.config.vectorType || "force";
      const rawSuggested = Array.isArray(this.config.suggestedLabels) ? this.config.suggestedLabels : [];
      if (this.vectorType === "momentum") {
        this.suggestedLabels = rawSuggested.length ? rawSuggested : ["p_total", "p_B"];
      } else if (this.vectorType === "acceleration") {
        this.suggestedLabels = rawSuggested.length ? rawSuggested : ["a"];
      } else if (this.config.allowNetForce) {
        this.suggestedLabels = Array.from(new Set(["F_net", "F_g", "F_N", "F_T", "F_f", "F_spring", ...rawSuggested]));
      } else {
        // Always provide a full neutral AP Physics force bank so chips never give away the exact answer count
        const neutralBank = ["F_g", "F_N", "F_T", "F_f", "F_spring", "F_app"];
        const merged = [...neutralBank];
        rawSuggested.forEach(lbl => { if (lbl && !merged.includes(lbl)) merged.push(lbl); });
        this.suggestedLabels = merged;
      }
      const bodyLabels = Array.isArray(this.config.bodies) && this.config.bodies.length
        ? this.config.bodies
        : [this.config.bodyLabel || "Object"];

      this.bodies = bodyLabels.map((lbl, idx) => {
        const savedBody = initialState?.bodies?.[idx];
        return {
          label: lbl,
          vectors: Array.isArray(savedBody?.vectors) ? JSON.parse(JSON.stringify(savedBody.vectors)) : []
        };
      });
      this.activeBodyIdx = 0;
      this.selectedLabel = this.suggestedLabels[0] || "F_g";
      this.selectedVecId = null;
      this.snapTo15Deg = true;
      this.dragState = null;
      this.canvasW = 440;
      this.canvasH = 290;

      if (this.container) {
        this.render();
      }
    }

    getSemanticState() {
      const bodiesOut = this.bodies.map(b => {
        let fx = 0, fy = 0;
        const vecs = b.vectors.map(v => {
          const rad = (v.angleDeg * Math.PI) / 180;
          fx += v.magnitude * Math.cos(rad);
          fy += v.magnitude * Math.sin(rad);
          return {
            id: v.id,
            label: v.label,
            zone: v.zone || "center",
            angleDeg: Math.round(v.angleDeg * 10) / 10,
            magnitude: Math.round(v.magnitude * 100) / 100
          };
        });
        return {
          label: b.label,
          vectors: vecs,
          netForce: { fx: Math.round(fx * 100) / 100, fy: Math.round(fy * 100) / 100 }
        };
      });
      return {
        kind: "fbd",
        mode: this.mode,
        vectorType: this.vectorType,
        bodies: bodiesOut,
        vectorCount: bodiesOut.reduce((s, b) => s + b.vectors.length, 0)
      };
    }

    setSemanticState(state) {
      if (!state || !Array.isArray(state.bodies)) return;
      this.bodies.forEach((b, idx) => {
        if (state.bodies[idx] && Array.isArray(state.bodies[idx].vectors)) {
          b.vectors = JSON.parse(JSON.stringify(state.bodies[idx].vectors));
        }
      });
      this.selectedVecId = null;
      if (this.container) this.drawCanvasAndLedger();
    }

    getSvgString() {
      const w = 420, h = 250;
      const bodyParts = this.bodies.map((b, idx) => {
        const subW = w / this.bodies.length;
        const offX = idx * subW;
        const zones = zonePositionsForBody({ mode: this.mode, snapZones: this.config.snapZones }, subW, h);
        const bodyCenter = { x: offX + subW / 2, y: h / 2 };
        let bodyShape = `<circle cx="${bodyCenter.x}" cy="${bodyCenter.y}" r="8" fill="#38bdf8"/>`;
        if (this.mode === "rigid_body") {
          if (/roll|pulley/i.test(b.label)) {
            bodyShape = `<circle cx="${bodyCenter.x}" cy="${bodyCenter.y}" r="${subW * 0.25}" fill="#1e293b" stroke="#64748b" stroke-width="2"/><circle cx="${bodyCenter.x}" cy="${bodyCenter.y}" r="4" fill="#38bdf8"/>`;
          } else {
            const rw = subW * 0.68;
            bodyShape = `<rect x="${bodyCenter.x - rw/2}" y="${bodyCenter.y - 8}" width="${rw}" height="16" rx="3" fill="#334155" stroke="#94a3b8" stroke-width="1.5"/>`;
          }
        }
        const arrows = b.vectors.map(v => {
          const z = zones.find(zn => zn.id === v.zone) || zones[0];
          const x0 = offX + z.x;
          const y0 = z.y;
          const len = Math.max(26, Math.min(105, v.magnitude * 32));
          const rad = (v.angleDeg * Math.PI) / 180;
          const x1 = x0 + len * Math.cos(rad);
          const y1 = y0 - len * Math.sin(rad);
          const tx = x1 + 12 * Math.cos(rad);
          const ty = y1 - 12 * Math.sin(rad);
          return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#facc15" stroke-width="3" marker-end="url(#arrowhead)"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="#fde047" font-size="11" font-family="sans-serif" font-weight="bold" text-anchor="middle">${String(v.label).replace(/[<>&]/g, "")}</text>`;
        }).join("");
        const title = `<text x="${bodyCenter.x}" y="18" fill="#cbd5e1" font-size="11" font-family="sans-serif" text-anchor="middle">${String(b.label).replace(/[<>&]/g, "")}</text>`;
        return title + bodyShape + arrows;
      }).join("");

      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="width:100%;height:auto;display:block;background:#090d1a;border-radius:10px;"><defs><marker id="arrowhead" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#facc15"/></marker></defs>${bodyParts}</svg>`;
    }

    render() {
      this.container.innerHTML = "";
      this.container.className = "space-y-3 select-none";

      // Body tabs (when two-body or multi-rigid-body)
      if (this.bodies.length > 1) {
        const tabBar = document.createElement("div");
        tabBar.className = "flex flex-wrap gap-2";
        this._tabButtons = this.bodies.map((b, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = b.label;
          btn.onclick = () => {
            this.activeBodyIdx = idx;
            this.selectedVecId = null;
            this.drawCanvasAndLedger();
          };
          tabBar.appendChild(btn);
          return btn;
        });
        this.container.appendChild(tabBar);
      }

      // Label palette bar + Snap toggle + Quick directional buttons
      const palette = document.createElement("div");
      palette.className = "flex flex-wrap items-center gap-1.5 bg-slate-900/90 border border-slate-700/80 rounded-xl p-2";
      const lblHint = document.createElement("span");
      lblHint.className = "text-[11px] font-bold text-slate-400 mr-1";
      lblHint.textContent = "Label:";
      palette.appendChild(lblHint);

      this._labelButtons = this.suggestedLabels.map(lbl => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = lbl;
        btn.onclick = () => {
          this.selectedLabel = lbl;
          if (this.selectedVecId) {
            const cur = this.bodies[this.activeBodyIdx].vectors.find(v => v.id === this.selectedVecId);
            if (cur) { cur.label = lbl; this.emitChange(); }
          }
          this.drawCanvasAndLedger();
        };
        palette.appendChild(btn);
        return { lbl, btn };
      });

      const customInp = document.createElement("input");
      customInp.type = "text";
      customInp.placeholder = "Custom label...";
      customInp.maxLength = 18;
      customInp.className = "w-24 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-cyan-400";
      customInp.onchange = () => {
        if (customInp.value.trim()) {
          this.selectedLabel = customInp.value.trim();
          if (this.selectedVecId) {
            const cur = this.bodies[this.activeBodyIdx].vectors.find(v => v.id === this.selectedVecId);
            if (cur) { cur.label = this.selectedLabel; this.emitChange(); }
          }
          this.drawCanvasAndLedger();
        }
      };
      palette.appendChild(customInp);

      const rightControls = document.createElement("div");
      rightControls.className = "ml-auto flex items-center gap-1.5";
      const snapBtn = document.createElement("button");
      snapBtn.type = "button";
      snapBtn.className = "px-2 py-1 rounded-lg text-[11px] font-bold border border-cyan-500/40 bg-cyan-950/50 text-cyan-200";
      snapBtn.textContent = "15° Snap: ON";
      snapBtn.onclick = () => {
        this.snapTo15Deg = !this.snapTo15Deg;
        snapBtn.textContent = `15° Snap: ${this.snapTo15Deg ? "ON" : "OFF"}`;
      };
      const undoBtn = document.createElement("button");
      undoBtn.type = "button";
      undoBtn.className = "px-2 py-1 rounded-lg text-[11px] font-bold border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700";
      undoBtn.textContent = "Undo";
      undoBtn.onclick = () => {
        this.bodies[this.activeBodyIdx].vectors.pop();
        this.selectedVecId = null;
        this.emitChange();
        this.drawCanvasAndLedger();
      };
      const clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.className = "px-2 py-1 rounded-lg text-[11px] font-bold border border-rose-500/30 bg-rose-950/30 text-rose-300 hover:bg-rose-900/40";
      clearBtn.textContent = "Clear";
      clearBtn.onclick = () => {
        this.bodies[this.activeBodyIdx].vectors = [];
        this.selectedVecId = null;
        this.emitChange();
        this.drawCanvasAndLedger();
      };
      rightControls.appendChild(snapBtn);
      rightControls.appendChild(undoBtn);
      rightControls.appendChild(clearBtn);
      palette.appendChild(rightControls);
      this.container.appendChild(palette);

      // Canvas wrapper
      const wrap = document.createElement("div");
      wrap.className = "relative rounded-2xl border border-slate-700/80 bg-[#070b16] overflow-hidden";
      const instr = document.createElement("div");
      instr.className = "px-3 py-1.5 text-[11px] text-slate-400 border-b border-slate-800/80 flex items-center justify-between";
      instr.innerHTML = '<span>Drag outward from a glowing anchor dot to place a vector. Drag an arrowhead to resize/rotate.</span><span class="text-cyan-300 font-bold" id="fbd-angle-readout">Ready</span>';
      this._angleReadout = instr.querySelector("#fbd-angle-readout");
      wrap.appendChild(instr);

      this.canvas = document.createElement("canvas");
      this.canvas.width = this.canvasW;
      this.canvas.height = this.canvasH;
      this.canvas.className = "w-full h-auto block touch-none cursor-crosshair";
      wrap.appendChild(this.canvas);
      this.container.appendChild(wrap);

      // Vector ledger
      this.ledgerEl = document.createElement("div");
      this.ledgerEl.className = "space-y-1.5";
      this.container.appendChild(this.ledgerEl);

      this.bindCanvasEvents();
      this.drawCanvasAndLedger();
    }

    bindCanvasEvents() {
      const toLocal = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
          x: ((clientX - rect.left) / rect.width) * this.canvasW,
          y: ((clientY - rect.top) / rect.height) * this.canvasH
        };
      };

      const onDown = (e) => {
        e.preventDefault();
        const pt = toLocal(e);
        const body = this.bodies[this.activeBodyIdx];
        const zones = zonePositionsForBody({ mode: this.mode, snapZones: this.config.snapZones }, this.canvasW, this.canvasH);

        // Check if grabbing an existing arrowhead tip
        for (let i = body.vectors.length - 1; i >= 0; i--) {
          const v = body.vectors[i];
          const z = zones.find(zn => zn.id === v.zone) || zones[0];
          const pxLen = v.magnitude * 45;
          const rad = (v.angleDeg * Math.PI) / 180;
          const tipX = z.x + pxLen * Math.cos(rad);
          const tipY = z.y - pxLen * Math.sin(rad);
          if (Math.hypot(pt.x - tipX, pt.y - tipY) <= 18) {
            this.selectedVecId = v.id;
            this.dragState = { type: "edit", vec: v, origin: z };
            this.drawCanvasAndLedger();
            return;
          }
        }

        // Otherwise find closest anchor zone and start drawing a new vector
        let bestZone = zones[0];
        let bestDist = Infinity;
        zones.forEach(z => {
          const d = Math.hypot(pt.x - z.x, pt.y - z.y);
          if (d < bestDist) { bestDist = d; bestZone = z; }
        });

        const newVec = {
          id: "v_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
          label: this.selectedLabel || "F",
          zone: bestZone.id,
          angleDeg: 90,
          magnitude: 1.5
        };
        this.dragState = { type: "new", vec: newVec, origin: bestZone, added: false };
      };

      const onMove = (e) => {
        if (!this.dragState) return;
        e.preventDefault();
        const pt = toLocal(e);
        const dx = pt.x - this.dragState.origin.x;
        const dy = this.dragState.origin.y - pt.y;
        const dist = Math.hypot(dx, dy);
        if (this.dragState.type === "new" && !this.dragState.added && dist >= 16) {
          this.bodies[this.activeBodyIdx].vectors.push(this.dragState.vec);
          this.selectedVecId = this.dragState.vec.id;
          this.dragState.added = true;
        }
        let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (deg < 0) deg += 360;
        if (this.snapTo15Deg) deg = Math.round(deg / 15) * 15;
        if (deg >= 360) deg = 0;
        const mag = Math.max(0.6, Math.min(3.0, Math.round((dist / 45) * 10) / 10));
        this.dragState.vec.angleDeg = deg;
        this.dragState.vec.magnitude = mag;
        if (this._angleReadout) {
          this._angleReadout.textContent = `${this.dragState.vec.label}: ${Math.round(deg)}° (${mag.toFixed(1)}u)`;
        }
        this.drawCanvasAndLedger();
      };

      const onUp = () => {
        if (!this.dragState) return;
        const wasModified = this.dragState.type === "edit" || this.dragState.added;
        this.dragState = null;
        if (wasModified) this.emitChange();
        this.drawCanvasAndLedger();
      };

      this.canvas.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    }

    emitChange() {
      this.onChange(this.getSemanticState());
    }

    drawCanvasAndLedger() {
      const ctx = this.canvas.getContext("2d");
      const w = this.canvasW, h = this.canvasH;
      ctx.clearRect(0, 0, w, h);

      // Update UI buttons
      if (this._tabButtons) {
        this._tabButtons.forEach((btn, idx) => {
          const active = idx === this.activeBodyIdx;
          const cnt = this.bodies[idx].vectors.length;
          btn.textContent = `${this.bodies[idx].label} (${cnt})`;
          btn.className = active
            ? "px-3 py-1.5 rounded-xl text-xs font-black bg-cyan-500/20 border-2 border-cyan-400 text-cyan-200"
            : "px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 border border-slate-700 text-slate-400";
        });
      }
      if (this._labelButtons) {
        this._labelButtons.forEach(({ lbl, btn }) => {
          const active = this.selectedLabel === lbl;
          btn.className = active
            ? "px-2.5 py-1 rounded-lg text-xs font-black bg-amber-400/20 border border-amber-400 text-amber-200"
            : "px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-300 hover:border-slate-500";
        });
      }

      // Draw subtle blueprint grid & axes
      ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = 20; gx < w; gx += 25) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
      for (let gy = 20; gy < h; gy += 25) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.beginPath(); ctx.moveTo(w / 2, 12); ctx.lineTo(w / 2, h - 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, h / 2); ctx.lineTo(w - 12, h / 2); ctx.stroke();
      ctx.setLineDash([]);

      const body = this.bodies[this.activeBodyIdx];
      const zones = zonePositionsForBody({ mode: this.mode, snapZones: this.config.snapZones }, w, h);

      // Draw body object
      if (this.mode === "rigid_body") {
        if (/roll|pulley/i.test(body.label)) {
          ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
          ctx.strokeStyle = "#64748b";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.34, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          const rw = w * 0.68;
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 2;
          ctx.fillRect(w / 2 - rw / 2, h / 2 - 10, rw, 20);
          ctx.strokeRect(w / 2 - rw / 2, h / 2 - 10, rw, 20);
        }
      }

      // Draw snap anchor dots
      zones.forEach(z => {
        ctx.fillStyle = "#0ea5e9";
        ctx.beginPath(); ctx.arc(z.x, z.y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 2;
        ctx.stroke();
        if (zones.length > 1) {
          ctx.fillStyle = "#94a3b8";
          ctx.font = "10px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(z.label, z.x, z.y + 22);
        }
      });

      // Draw placed vectors
      body.vectors.forEach(v => {
        const z = zones.find(zn => zn.id === v.zone) || zones[0];
        const pxLen = v.magnitude * 45;
        const rad = (v.angleDeg * Math.PI) / 180;
        const tx = z.x + pxLen * Math.cos(rad);
        const ty = z.y - pxLen * Math.sin(rad);
        const isSel = v.id === this.selectedVecId;
        const color = isSel ? "#34d399" : "#facc15";

        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = isSel ? 4 : 3;
        ctx.beginPath();
        ctx.moveTo(z.x, z.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // Arrowhead
        const headLen = 11;
        const a1 = rad + Math.PI * 0.82;
        const a2 = rad - Math.PI * 0.82;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + headLen * Math.cos(a1), ty - headLen * Math.sin(a1));
        ctx.lineTo(tx + headLen * Math.cos(a2), ty - headLen * Math.sin(a2));
        ctx.closePath();
        ctx.fill();

        // Label badge
        const lx = tx + 16 * Math.cos(rad);
        const ly = ty - 16 * Math.sin(rad);
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#0b1120";
        ctx.fillText(v.label, lx + 1, ly + 4);
        ctx.fillStyle = color;
        ctx.fillText(v.label, lx, ly + 3);
      });

      // Update ledger list
      if (this.ledgerEl) {
        if (!body.vectors.length) {
          this.ledgerEl.innerHTML = `<div class="text-xs text-slate-500 italic px-1">No vectors drawn yet on ${body.label}.</div>`;
        } else {
          this.ledgerEl.innerHTML = body.vectors.map(v => `
            <div class="flex items-center justify-between gap-2 bg-slate-900/90 border ${v.id === this.selectedVecId ? "border-emerald-400/60" : "border-slate-800"} rounded-xl px-3 py-1.5 text-xs">
              <div class="flex items-center gap-2 min-w-0">
                <span class="font-black text-amber-300">${String(v.label).replace(/[<>&]/g, "")}</span>
                <span class="text-slate-400">at ${v.zone} • ${Math.round(v.angleDeg)}° (${formatDirName(v.angleDeg)}) • len ${v.magnitude.toFixed(1)}u</span>
              </div>
              <button type="button" data-del-vec="${v.id}" class="text-rose-400 hover:text-rose-300 font-bold px-2 py-0.5 rounded bg-rose-950/40">✕</button>
            </div>
          `).join("");
          this.ledgerEl.querySelectorAll("[data-del-vec]").forEach(btn => {
            btn.onclick = () => {
              const id = btn.getAttribute("data-del-vec");
              body.vectors = body.vectors.filter(v => v.id !== id);
              if (this.selectedVecId === id) this.selectedVecId = null;
              this.emitChange();
              this.drawCanvasAndLedger();
            };
          });
        }
      }
    }
  }

  root.VectorFbdStudio = VectorFbdStudio;
  root.evaluateFbd = evaluateFbd;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { VectorFbdStudio, evaluateFbd };
  }
})(typeof window !== "undefined" ? window : globalThis);
