/**
 * PhysicsGraphStudio — Vision-Free Interactive Physics Graphing Studio
 * Modes:
 *   1. "sketch"          — Freehand/polyline sketch with Douglas-Peucker + piecewise slope/concavity/area extraction
 *   2. "scatter_bestfit" — Coordinate plotting + draggable best-fit line with live slope & intercept calculation
 *   3. "bar_chart"       — Interactive energy/momentum bar chart (LOL diagram)
 */
(function (root) {
  "use strict";

  function sqSegDist(p, p1, p2) {
    let x = p1.x, y = p1.y;
    let dx = p2.x - x, dy = p2.y - y;
    if (dx !== 0 || dy !== 0) {
      const t = ((p.x - x) * dx + (p.y - y) * dy) / (dx * dx + dy * dy);
      if (t > 1) { x = p2.x; y = p2.y; }
      else if (t > 0) { x += dx * t; y += dy * t; }
    }
    dx = p.x - x;
    dy = p.y - y;
    return dx * dx + dy * dy;
  }

  function douglasPeucker(points, eps = 0.018) {
    if (!Array.isArray(points) || points.length <= 2) return points || [];
    const sqEps = eps * eps;
    let dmax = 0, index = 0;
    const end = points.length - 1;
    for (let i = 1; i < end; i++) {
      const d = sqSegDist(points[i], points[0], points[end]);
      if (d > dmax) { dmax = d; index = i; }
    }
    if (dmax > sqEps) {
      const left = douglasPeucker(points.slice(0, index + 1), eps);
      const right = douglasPeucker(points.slice(index), eps);
      return left.slice(0, -1).concat(right);
    }
    return [points[0], points[end]];
  }

  function analyzeCurveMetrics(rawPts) {
    if (!Array.isArray(rawPts) || rawPts.length < 2) {
      return { pointCount: rawPts?.length || 0, empty: true };
    }
    const pts = [...rawPts].sort((a, b) => a.x - b.x);
    const simplified = douglasPeucker(pts, 0.015);

    let area = 0;
    let minY = Infinity, maxY = -Infinity;
    let zeroCrossings = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i].y < minY) minY = pts[i].y;
      if (pts[i].y > maxY) maxY = pts[i].y;
      if (i > 0) {
        area += 0.5 * (pts[i].y + pts[i - 1].y) * Math.abs(pts[i].x - pts[i - 1].x);
        if ((pts[i - 1].y > 0.03 && pts[i].y < -0.03) || (pts[i - 1].y < -0.03 && pts[i].y > 0.03)) {
          zeroCrossings++;
        }
      }
    }

    const start = pts[0], end = pts[pts.length - 1];
    const spanX = Math.max(1e-4, end.x - start.x);
    const overallSlope = (end.y - start.y) / spanX;

    // Overall concavity estimate via chord midpoint vs curve midpoint
    const midIdx = Math.floor(pts.length / 2);
    const midPt = pts[midIdx];
    const tMid = (midPt.x - start.x) / spanX;
    const chordY = start.y + tMid * (end.y - start.y);
    const bulge = midPt.y - chordY;
    let concavity = "linear";
    if (bulge > 0.035) concavity = "concave_down";
    else if (bulge < -0.035) concavity = "concave_up";

    // Region-aware concavity/trend breakdown (4 bins or sampled segments)
    const segments = [];
    const chunk = Math.max(1, Math.floor((pts.length - 1) / 3));
    for (let i = 0; i < pts.length - 1; i += chunk) {
      const p0 = pts[i];
      const p1 = pts[Math.min(pts.length - 1, i + chunk)];
      const dx = Math.max(1e-4, p1.x - p0.x);
      const sl = (p1.y - p0.y) / dx;
      const trend = Math.abs(sl) < 0.08 ? "constant" : (sl > 0 ? "increasing" : "decreasing");
      segments.push({
        x0: Number(p0.x.toFixed(2)),
        x1: Number(p1.x.toFixed(2)),
        y0: Number(p0.y.toFixed(2)),
        y1: Number(p1.y.toFixed(2)),
        slope: Number(sl.toFixed(2)),
        trend
      });
    }

    const r2 = (n) => Math.round(n * 1000) / 1000;
    return {
      empty: false,
      pointCount: pts.length,
      simplifiedCount: simplified.length,
      start: { x: r2(start.x), y: r2(start.y) },
      end: { x: r2(end.x), y: r2(end.y) },
      minY: r2(minY),
      maxY: r2(maxY),
      area: r2(area),
      overallSlope: r2(overallSlope),
      concavity,
      zeroCrossings,
      segments,
      samplePts: pts
    };
  }

  function analyzeBestFitLine(linePts, dataPts) {
    if (!linePts || linePts.length < 2) return null;
    const p1 = linePts[0], p2 = linePts[1];
    const dx = p2.x - p1.x;
    if (Math.abs(dx) < 1e-9) return { vertical: true, slope: Infinity, intercept: null, rmsResidual: null };
    const slope = (p2.y - p1.y) / dx;
    const intercept = p1.y - slope * p1.x;
    let rms = 0;
    if (Array.isArray(dataPts) && dataPts.length > 0) {
      const sqSum = dataPts.reduce((acc, pt) => {
        const pred = slope * pt.x + intercept;
        return acc + (pt.y - pred) * (pt.y - pred);
      }, 0);
      rms = Math.sqrt(sqSum / dataPts.length);
    }
    return {
      vertical: false,
      p1: { x: Number(p1.x.toFixed(4)), y: Number(p1.y.toFixed(4)) },
      p2: { x: Number(p2.x.toFixed(4)), y: Number(p2.y.toFixed(4)) },
      slope: Number(slope.toFixed(4)),
      intercept: Number(intercept.toFixed(4)),
      rmsResidual: Number(rms.toFixed(4))
    };
  }

  /**
   * Deterministic verifier for serialized PhysicsGraphStudio states.
   */
  function evaluateGraph(state, expectedStructure = {}) {
    const mode = state?.kind || state?.mode || "sketch";
    const exp = expectedStructure || {};
    const matchedChecks = [];
    const issues = [];
    let checksTotal = 0;

    if (mode === "scatter_bestfit") {
      const pts = state.points || [];
      const line = state.bestFitStats;
      if (exp.minPoints) {
        checksTotal++;
        if (pts.length >= exp.minPoints) matchedChecks.push(`Plotted ${pts.length} data points`);
        else issues.push(`Only ${pts.length} points plotted (expected at least ${exp.minPoints}).`);
      }
      checksTotal++;
      if (!line || line.vertical) {
        issues.push("No valid non-vertical best-fit line drawn.");
      } else {
        if (exp.requirePositiveSlope && line.slope <= 0) {
          issues.push(`Best-fit slope is ${line.slope}, expected a positive slope.`);
        } else if (typeof exp.targetSlope === "number") {
          const tol = Number(exp.slopeTol || Math.abs(exp.targetSlope) * 0.2);
          if (Math.abs(line.slope - exp.targetSlope) <= tol) {
            matchedChecks.push(`Best-fit slope (${line.slope}) matches target (~${exp.targetSlope})`);
          } else {
            issues.push(`Best-fit slope is ${line.slope}, outside acceptable range around ${exp.targetSlope}.`);
          }
        } else {
          matchedChecks.push(`Best-fit line drawn with slope ${line.slope}`);
        }
      }
    } else if (mode === "bar_chart") {
      const bars = state.bars || {};
      const keys = Object.keys(bars);
      checksTotal = 1;
      if (keys.length > 0 && keys.some(k => Number(bars[k]) !== 0)) {
        matchedChecks.push("Energy/momentum bar chart populated");
      } else {
        issues.push("Bar chart has no non-zero bars.");
      }
    } else {
      // Sketch mode (single or multi-series)
      const seriesList = Array.isArray(state?.series) ? state.series : [];
      const first = seriesList[0]?.metrics;
      if (!first || first.empty) {
        return {
          scoreRatio: 0,
          matchedChecks: [],
          issues: ["No curve sketched on the grid."],
          summary: "Blank graph."
        };
      }

      if (exp.compareBaseline === "same_intercept_smaller_slope") {
        const base = state.baselineLine;
        const baseSlope = base ? (base.y1 - base.y0) / Math.max(1e-4, base.x1 - base.x0) : 0.65;
        const baseY0 = base ? base.y0 : 0.3;
        checksTotal += 2;
        if (Math.abs(first.start.y - baseY0) <= 0.1) matchedChecks.push("Starts at same y-intercept as Spring 1");
        else issues.push(`Starting y-intercept (${first.start.y}) differs from Spring 1 intercept (${baseY0}).`);
        if (first.overallSlope > 0.05 && first.overallSlope < baseSlope - 0.05) {
          matchedChecks.push(`Positive shallower slope (${first.overallSlope} < ${baseSlope.toFixed(2)})`);
        } else {
          issues.push(`Slope (${first.overallSlope}) should be positive and shallower than baseline (${baseSlope.toFixed(2)}).`);
        }
      } else if (exp.compareBaseline === "less_slope_later_end_lower_peak_same_area") {
        const base = state.baselineLine || { x0: 0.05, y0: 0.05, x1: 0.45, y1: 0.78 };
        checksTotal += 3;
        const baseSlope = (base.y1 - base.y0) / Math.max(1e-4, base.x1 - base.x0);
        if (first.overallSlope > 0.05 && first.overallSlope < baseSlope - 0.08) matchedChecks.push("Smaller acceleration slope than Roll 1");
        else issues.push("Slope must be positive and smaller than Roll 1.");
        if (first.end.y < base.y1 - 0.03) matchedChecks.push("Lower final impact speed v2 < v1");
        else issues.push("Final speed v2 should be lower than Roll 1 final speed v1.");
        if (first.end.x > base.x1 + 0.04) matchedChecks.push("Longer fall duration t2 > t1");
        else issues.push("Fall time t2 should be later than Roll 1 end time t1.");
      } else if (Array.isArray(exp.regions)) {
        const curvePts = first.samplePts || seriesList[0]?.rawPoints || [];
        exp.regions.forEach(reg => {
          checksTotal++;
          const subPts = curvePts.filter(p => p.x >= reg.xMin && p.x <= reg.xMax);
          if (subPts.length < 2) {
            issues.push(`No sketch drawn in region x=${reg.xMin}..${reg.xMax}.`);
            return;
          }
          const subM = analyzeCurveMetrics(subPts);
          if (reg.behavior === "zero") {
            if (Math.max(...subPts.map(p => Math.abs(p.y))) <= 0.08) {
              matchedChecks.push(`Zero value maintained on [${reg.xMin}, ${reg.xMax}]`);
            } else {
              issues.push(`Expected zero value between x=${reg.xMin} and x=${reg.xMax}.`);
            }
          } else {
            let regOk = true;
            if (reg.trend === "increasing" && subM.overallSlope <= 0.05) {
              regOk = false;
              issues.push(`Expected increasing curve on [${reg.xMin}, ${reg.xMax}].`);
            } else if (reg.trend === "decreasing" && subM.overallSlope >= -0.05) {
              regOk = false;
              issues.push(`Expected decreasing curve on [${reg.xMin}, ${reg.xMax}].`);
            }
            if (reg.concavity && subM.concavity !== reg.concavity) {
              regOk = false;
              issues.push(`Expected ${reg.concavity} curvature on [${reg.xMin}, ${reg.xMax}], detected ${subM.concavity}.`);
            }
            if (reg.endZero && Math.abs(subM.end.y) > 0.12) {
              regOk = false;
              issues.push(`Expected curve to reach zero near x=${reg.xMax} (ended at y=${subM.end.y}).`);
            }
            if (regOk) matchedChecks.push(`Region [${reg.xMin}, ${reg.xMax}] trend (${reg.trend}) and curvature (${reg.concavity || "any"}) verified`);
          }
        });
      } else if (exp.requireOscillatory) {
        checksTotal = 1;
        if (first.zeroCrossings >= 2 || (first.maxY > 0.1 && first.minY < -0.1)) {
          matchedChecks.push(`Oscillatory v(t) curve drawn (peak=${first.maxY}, trough=${first.minY})`);
        } else {
          issues.push("Expected oscillatory curve crossing zero with smaller amplitude.");
        }
      } else {
        checksTotal = 1;
        if (first.pointCount >= 2) {
          matchedChecks.push(`Sketched curve captured (${first.segments?.map(s => s.trend).join(" -> ")})`);
        } else {
          issues.push("Curve is too short.");
        }
      }
    }

    const scoreRatio = checksTotal > 0 ? Math.max(0, Math.min(1, matchedChecks.length / checksTotal)) : 0;
    const summaryParts = [];
    if (matchedChecks.length) summaryParts.push(`Verified: ${matchedChecks.join("; ")}.`);
    if (issues.length) summaryParts.push(`Issues: ${issues.join(" ")}`);

    return {
      scoreRatio: Number(scoreRatio.toFixed(3)),
      matchedChecks,
      issues,
      summary: summaryParts.join(" ") || "Graph recorded."
    };
  }

  class PhysicsGraphStudio {
    constructor(containerEl, config = {}, initialState = null, onChange = null) {
      this.container = containerEl;
      this.config = config || {};
      this.onChange = typeof onChange === "function" ? onChange : () => {};
      this.mode = this.config.mode || "sketch";
      this.canvasW = 460;
      this.canvasH = 290;
      this.pad = { l: 58, r: 24, t: 22, b: 40 };

      // Series setup for sketch
      const seriesNames = Array.isArray(this.config.series) && this.config.series.length
        ? this.config.series
        : ["Response Curve"];
      this.series = seriesNames.map((name, idx) => ({
        name,
        color: idx === 0 ? "#00f2fe" : "#facc15",
        points: initialState?.series?.[idx]?.rawPoints ? JSON.parse(JSON.stringify(initialState.series[idx].rawPoints)) : []
      }));
      this.activeSeriesIdx = 0;

      // Scatter / Best-Fit setup (supports editable student axis labels & scale on ED questions)
      this.xLabel = initialState?.xLabel || this.config.xLabel || "x";
      this.yLabel = initialState?.yLabel || this.config.yLabel || "y";
      this.xMin = Number(initialState?.xMin ?? this.config.xMin ?? 0);
      this.xMax = Number(initialState?.xMax ?? this.config.xMax ?? 1);
      this.yMin = Number(initialState?.yMin ?? this.config.yMin ?? 0);
      this.yMax = Number(initialState?.yMax ?? this.config.yMax ?? 1);
      if (this.xMax <= this.xMin) this.xMax = this.xMin + 1;
      if (this.yMax <= this.yMin) this.yMax = this.yMin + 1;
      this.scatterPoints = Array.isArray(initialState?.points)
        ? JSON.parse(JSON.stringify(initialState.points))
        : (Array.isArray(this.config.presetPoints) ? JSON.parse(JSON.stringify(this.config.presetPoints)) : []);
      const spanX = this.xMax - this.xMin;
      const spanY = this.yMax - this.yMin;
      this.bestFitPts = Array.isArray(initialState?.bestFitPts)
        ? JSON.parse(JSON.stringify(initialState.bestFitPts))
        : [
            { x: this.xMin + spanX * 0.1, y: this.yMin + spanY * 0.15 },
            { x: this.xMin + spanX * 0.9, y: this.yMin + spanY * 0.85 }
          ];
      this.hoverDataPt = null;

      // Bar chart setup (LOL)
      this.bars = initialState?.bars ? { ...initialState.bars } : { K_i: 0, U_i: 0, K_f: 0, U_f: 0 };

      this.isDrawing = false;
      this.dragHandleIdx = -1;

      if (this.container) this.render();
    }

    getSemanticState() {
      if (this.mode === "scatter_bestfit") {
        const stats = analyzeBestFitLine(this.bestFitPts, this.scatterPoints);
        return {
          kind: "scatter_bestfit",
          xLabel: this.xLabel || this.config.xLabel || "x",
          yLabel: this.yLabel || this.config.yLabel || "y",
          xMin: this.xMin,
          xMax: this.xMax,
          yMin: this.yMin,
          yMax: this.yMax,
          points: this.scatterPoints.map(p => ({ x: Number(p.x.toFixed(4)), y: Number(p.y.toFixed(4)) })),
          bestFitPts: this.bestFitPts,
          bestFitStats: stats
        };
      }
      if (this.mode === "bar_chart") {
        return { kind: "bar_chart", bars: { ...this.bars } };
      }
      return {
        kind: "sketch",
        xLabel: this.config.xLabel || "x",
        yLabel: this.config.yLabel || "y",
        zeroLineMiddle: Boolean(this.config.zeroLineMiddle),
        baselineLine: this.config.baselineLine || null,
        series: this.series.map(s => {
          const metrics = analyzeCurveMetrics(s.points);
          return {
            name: s.name,
            rawPoints: s.points,
            metrics: { ...metrics, samplePts: undefined } // compact JSON without raw dense array duplicated
          };
        })
      };
    }

    loadFromTable(xLabel, yLabel, pairs) {
      if (this.mode !== "scatter_bestfit") return;
      if (xLabel && String(xLabel).trim()) this.xLabel = String(xLabel).trim();
      if (yLabel && String(yLabel).trim()) this.yLabel = String(yLabel).trim();
      const valid = (Array.isArray(pairs) ? pairs : []).filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
      if (valid.length) {
        this.scatterPoints = valid.map(p => ({ x: p.x, y: p.y }));
        const maxX = Math.max(...valid.map(p => p.x));
        const minX = Math.min(0, ...valid.map(p => p.x));
        const maxY = Math.max(...valid.map(p => p.y));
        const minY = Math.min(0, ...valid.map(p => p.y));
        const niceCeil = (v) => {
          if (v <= 0) return 1;
          const mag = Math.pow(10, Math.floor(Math.log10(v)));
          const norm = v / mag;
          const step = norm <= 1.2 ? 1.2 : norm <= 1.5 ? 1.5 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 3 ? 3 : norm <= 4 ? 4 : norm <= 5 ? 5 : norm <= 6 ? 6 : norm <= 8 ? 8 : 10;
          return Number((step * mag).toPrecision(3));
        };
        this.xMin = minX < 0 ? -niceCeil(Math.abs(minX) * 1.15) : 0;
        this.xMax = niceCeil(maxX * 1.15);
        this.yMin = minY < 0 ? -niceCeil(Math.abs(minY) * 1.15) : 0;
        this.yMax = niceCeil(maxY * 1.15);
        const spanX = this.xMax - this.xMin, spanY = this.yMax - this.yMin;
        this.bestFitPts = [
          { x: this.xMin + spanX * 0.08, y: this.yMin + spanY * 0.15 },
          { x: this.xMin + spanX * 0.92, y: this.yMin + spanY * 0.85 }
        ];
      }
      this._syncAxisInputs();
      this.emitChange();
      this.draw();
    }

    _syncAxisInputs() {
      if (this._xLblInp) this._xLblInp.value = this.xLabel || "";
      if (this._yLblInp) this._yLblInp.value = this.yLabel || "";
      if (this._xMinInp) this._xMinInp.value = String(this.xMin);
      if (this._xMaxInp) this._xMaxInp.value = String(this.xMax);
      if (this._yMinInp) this._yMinInp.value = String(this.yMin);
      if (this._yMaxInp) this._yMaxInp.value = String(this.yMax);
    }

    setAxisLabels(xLabel, yLabel) {
      if (xLabel && String(xLabel).trim()) this.xLabel = String(xLabel).trim();
      if (yLabel && String(yLabel).trim()) this.yLabel = String(yLabel).trim();
      this._syncAxisInputs();
      this.emitChange();
      this.draw();
    }

    getSvgString() {
      const w = 440, h = 250;
      const p = { l: 46, r: 18, t: 18, b: 32 };
      const pw = w - p.l - p.r, ph = h - p.t - p.b;
      const toSvg = (nx, ny) => {
        if (this.mode === "scatter_bestfit") {
          const sx = p.l + ((nx - this.xMin) / Math.max(1e-6, this.xMax - this.xMin)) * pw;
          const sy = p.t + ph - ((ny - this.yMin) / Math.max(1e-6, this.yMax - this.yMin)) * ph;
          return [sx, sy];
        }
        const yNorm = this.config.zeroLineMiddle ? (ny + 1) / 2 : ny;
        return [p.l + nx * pw, p.t + (1 - yNorm) * ph];
      };

      const safeXLbl = String(this.xLabel || this.config.xLabel || "").replace(/[<>&]/g, "");
      const safeYLbl = String(this.yLabel || this.config.yLabel || "").replace(/[<>&]/g, "");
      let content = "";
      if (this.mode === "scatter_bestfit") {
        const fmtTick = (v) => {
          const n = Number(v);
          if (!Number.isFinite(n) || Math.abs(n) < 1e-9) return "0";
          if (Math.abs(n) >= 20) return Number(n.toFixed(1)).toString();
          return Number(n.toFixed(2)).toString();
        };
        const ticks = 5;
        for (let i = 0; i <= ticks; i++) {
          const frac = i / ticks;
          const gx = p.l + frac * pw;
          const gy = p.t + ph - frac * ph;
          const xv = this.xMin + frac * (this.xMax - this.xMin);
          const yv = this.yMin + frac * (this.yMax - this.yMin);
          if (i > 0) {
            content += `<line x1="${gx.toFixed(1)}" y1="${p.t}" x2="${gx.toFixed(1)}" y2="${p.t + ph}" stroke="#1e293b" stroke-width="1"/>`;
            content += `<line x1="${p.l}" y1="${gy.toFixed(1)}" x2="${p.l + pw}" y2="${gy.toFixed(1)}" stroke="#1e293b" stroke-width="1"/>`;
          }
          content += `<text x="${gx.toFixed(1)}" y="${p.t + ph + 12}" fill="#94a3b8" font-size="9" font-family="monospace" text-anchor="middle">${fmtTick(xv)}</text>`;
          content += `<text x="${p.l - 5}" y="${(gy + 3).toFixed(1)}" fill="#94a3b8" font-size="9" font-family="monospace" text-anchor="end">${fmtTick(yv)}</text>`;
        }
      }
      content += `<line x1="${p.l}" y1="${p.t}" x2="${p.l}" y2="${p.t + ph}" stroke="#94a3b8" stroke-width="1.5"/>`;
      const zeroY = this.config.zeroLineMiddle ? (p.t + ph / 2) : (p.t + ph);
      content += `<line x1="${p.l}" y1="${zeroY}" x2="${p.l + pw}" y2="${zeroY}" stroke="#94a3b8" stroke-width="1.5"/>`;
      content += `<text x="${p.l + pw / 2}" y="${h - 4}" fill="#cbd5e1" font-size="10" font-family="sans-serif" text-anchor="middle">${safeXLbl}</text>`;
      content += `<text x="12" y="${p.t + ph / 2}" fill="#cbd5e1" font-size="10" font-family="sans-serif" text-anchor="middle" transform="rotate(-90 12 ${p.t + ph / 2})">${safeYLbl}</text>`;

      if (this.mode === "scatter_bestfit") {
        this.scatterPoints.forEach(pt => {
          const [cx, cy] = toSvg(pt.x, pt.y);
          content += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.5" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1"/>`;
        });
        const [x1, y1] = toSvg(this.bestFitPts[0].x, this.bestFitPts[0].y);
        const [x2, y2] = toSvg(this.bestFitPts[1].x, this.bestFitPts[1].y);
        content += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#f43f5e" stroke-width="2.5"/>`;
        content += `<circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="4.5" fill="#10b981" stroke="#ecfdf5" stroke-width="1.2"/>`;
        content += `<text x="${(x1 + 7).toFixed(1)}" y="${(y1 - 6).toFixed(1)}" fill="#6ee7b7" font-size="10" font-weight="bold" font-family="sans-serif">P1</text>`;
        content += `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="4.5" fill="#10b981" stroke="#ecfdf5" stroke-width="1.2"/>`;
        content += `<text x="${Math.min(w - 22, x2 + 7).toFixed(1)}" y="${Math.max(p.t + 12, y2 - 6).toFixed(1)}" fill="#6ee7b7" font-size="10" font-weight="bold" font-family="sans-serif">P2</text>`;
      } else {
        if (this.config.baselineLine) {
          const b = this.config.baselineLine;
          const [bx0, by0] = toSvg(b.x0, b.y0);
          const [bx1, by1] = toSvg(b.x1, b.y1);
          content += `<line x1="${bx0}" y1="${by0}" x2="${bx1}" y2="${by1}" stroke="#64748b" stroke-width="2" stroke-dasharray="4 4"/>`;
        }
        this.series.forEach(s => {
          if (s.points.length < 2) return;
          const d = s.points.map((pt, i) => {
            const [sx, sy] = toSvg(pt.x, pt.y);
            return `${i === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`;
          }).join(" ");
          content += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="3" stroke-linecap="round"/>`;
        });
      }
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="width:100%;height:auto;display:block;background:#090d1a;border-radius:10px;">${content}</svg>`;
    }

    render() {
      this.container.innerHTML = "";
      this.container.className = "space-y-2.5 select-none";

      // Toolbar
      const bar = document.createElement("div");
      bar.className = "flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-700/80 rounded-xl p-2";

      if (this.mode === "sketch") {
        const left = document.createElement("div");
        left.className = "flex flex-wrap items-center gap-1.5";
        this._seriesBtns = this.series.map((s, idx) => {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = s.name;
          b.onclick = () => { this.activeSeriesIdx = idx; this.draw(); };
          left.appendChild(b);
          return b;
        });
        bar.appendChild(left);
      } else if (this.mode === "scatter_bestfit") {
        const lbl = document.createElement("span");
        lbl.className = "text-xs font-bold text-cyan-300";
        lbl.textContent = this.config.allowAddPoints
          ? "Click grid to plot points • Drag red handles to align Best-Fit Line"
          : "Drag the red endpoints to draw your Best-Fit Line through the points";
        bar.appendChild(lbl);
      }

      const right = document.createElement("div");
      right.className = "flex items-center gap-1.5 ml-auto";
      if (this.mode === "scatter_bestfit" && this.config.allowAddPoints) {
        const undoPt = document.createElement("button");
        undoPt.type = "button";
        undoPt.className = "px-2.5 py-1 rounded-lg text-[11px] font-bold border border-slate-700 bg-slate-800 text-slate-300";
        undoPt.textContent = "Undo Point";
        undoPt.onclick = () => { this.scatterPoints.pop(); this.emitChange(); this.draw(); };
        right.appendChild(undoPt);
      }
      const clr = document.createElement("button");
      clr.type = "button";
      clr.className = "px-2.5 py-1 rounded-lg text-[11px] font-bold border border-rose-500/30 bg-rose-950/30 text-rose-300";
      clr.textContent = this.mode === "sketch" ? "Clear Curve" : "Reset";
      clr.onclick = () => {
        if (this.mode === "sketch") {
          this.series[this.activeSeriesIdx].points = [];
        } else if (this.mode === "scatter_bestfit") {
          if (this.config.allowAddPoints) this.scatterPoints = [];
          const spanX = this.xMax - this.xMin, spanY = this.yMax - this.yMin;
          this.bestFitPts = [
            { x: this.xMin + spanX * 0.1, y: this.yMin + spanY * 0.15 },
            { x: this.xMin + spanX * 0.9, y: this.yMin + spanY * 0.85 }
          ];
        }
        this.emitChange();
        this.draw();
      };
      right.appendChild(clr);
      bar.appendChild(right);
      this.container.appendChild(bar);

      // Editable Axis Labels & Scale bar for Experimental Design (ED) scatter plots
      if (this.mode === "scatter_bestfit" && this.config.allowAddPoints) {
        const axBar = document.createElement("div");
        axBar.className = "space-y-1.5 bg-slate-900/75 border border-slate-800 rounded-xl p-2.5 text-[11px]";
        const row1 = document.createElement("div");
        row1.className = "grid grid-cols-1 sm:grid-cols-2 gap-1.5";
        const row2 = document.createElement("div");
        row2.className = "grid grid-cols-2 sm:grid-cols-4 gap-1.5";
        const mkField = (parentRow, labelTxt, val, cls, onChg, isNum = false) => {
          const box = document.createElement("label");
          box.className = "flex flex-col gap-0.5 text-slate-400 font-bold";
          box.innerHTML = `<span>${labelTxt}</span>`;
          const inp = document.createElement("input");
          inp.type = isNum ? "number" : "text";
          if (isNum) { inp.step = "any"; }
          inp.value = val;
          inp.className = `w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono ${cls} focus:outline-none focus:border-cyan-400`;
          inp.addEventListener("change", () => onChg(inp.value));
          box.appendChild(inp);
          parentRow.appendChild(box);
          return inp;
        };
        const clampBestFitToBounds = () => {
          const sx = this.xMax - this.xMin, sy = this.yMax - this.yMin;
          const outOfBounds = this.bestFitPts.some(p => p.x < this.xMin || p.x > this.xMax || p.y < this.yMin || p.y > this.yMax);
          if (outOfBounds) {
            this.bestFitPts = [
              { x: this.xMin + sx * 0.1, y: this.yMin + sy * 0.15 },
              { x: this.xMin + sx * 0.9, y: this.yMin + sy * 0.85 }
            ];
          }
        };
        this._xLblInp = mkField(row1, "Horizontal (X) Axis Quantity & Units", this.xLabel, "text-cyan-200", (v) => {
          this.xLabel = v.trim() || "x";
          this.emitChange();
          this.draw();
        });
        this._yLblInp = mkField(row1, "Vertical (Y) Axis Quantity & Units", this.yLabel, "text-amber-200", (v) => {
          this.yLabel = v.trim() || "y";
          this.emitChange();
          this.draw();
        });
        this._xMinInp = mkField(row2, "X Min", String(this.xMin), "text-slate-100", (v) => {
          const n = parseFloat(v);
          if (Number.isFinite(n) && n < this.xMax) {
            this.xMin = n;
            clampBestFitToBounds();
            this.emitChange();
            this.draw();
          }
        }, true);
        this._xMaxInp = mkField(row2, "X Max", String(this.xMax), "text-slate-100", (v) => {
          const n = parseFloat(v);
          if (Number.isFinite(n) && n > this.xMin) {
            this.xMax = n;
            clampBestFitToBounds();
            this.emitChange();
            this.draw();
          }
        }, true);
        this._yMinInp = mkField(row2, "Y Min", String(this.yMin), "text-slate-100", (v) => {
          const n = parseFloat(v);
          if (Number.isFinite(n) && n < this.yMax) {
            this.yMin = n;
            clampBestFitToBounds();
            this.emitChange();
            this.draw();
          }
        }, true);
        this._yMaxInp = mkField(row2, "Y Max", String(this.yMax), "text-slate-100", (v) => {
          const n = parseFloat(v);
          if (Number.isFinite(n) && n > this.yMin) {
            this.yMax = n;
            clampBestFitToBounds();
            this.emitChange();
            this.draw();
          }
        }, true);
        axBar.appendChild(row1);
        axBar.appendChild(row2);
        this.container.appendChild(axBar);
      }

      // Canvas
      const wrap = document.createElement("div");
      wrap.className = "rounded-2xl border border-slate-700/80 bg-[#070b16] overflow-hidden";
      this.canvas = document.createElement("canvas");
      this.canvas.width = this.canvasW;
      this.canvas.height = this.canvasH;
      this.canvas.className = "w-full h-auto block touch-none cursor-crosshair";
      wrap.appendChild(this.canvas);
      this.container.appendChild(wrap);

      // Live mathematical telemetry readout + Plotted Points Ledger
      this.readoutEl = document.createElement("div");
      this.readoutEl.className = "text-xs text-slate-300 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2";
      this.container.appendChild(this.readoutEl);

      if (this.mode === "scatter_bestfit" && this.config.allowAddPoints) {
        this.pointsLedgerEl = document.createElement("div");
        this.pointsLedgerEl.className = "flex flex-wrap items-center gap-1.5";
        this.container.appendChild(this.pointsLedgerEl);
      }

      this.bindEvents();
      this.draw();
    }

    plotRect() {
      return {
        x: this.pad.l,
        y: this.pad.t,
        w: this.canvasW - this.pad.l - this.pad.r,
        h: this.canvasH - this.pad.t - this.pad.b
      };
    }

    canvasToData(cx, cy) {
      const r = this.plotRect();
      const nx = Math.max(0, Math.min(1, (cx - r.x) / r.w));
      const ny = Math.max(0, Math.min(1, 1 - (cy - r.y) / r.h));
      if (this.mode === "scatter_bestfit") {
        return {
          x: this.xMin + nx * (this.xMax - this.xMin),
          y: this.yMin + ny * (this.yMax - this.yMin)
        };
      }
      return {
        x: nx,
        y: this.config.zeroLineMiddle ? (ny * 2 - 1) : ny
      };
    }

    dataToCanvas(dx, dy) {
      const r = this.plotRect();
      if (this.mode === "scatter_bestfit") {
        const nx = (dx - this.xMin) / Math.max(1e-6, this.xMax - this.xMin);
        const ny = (dy - this.yMin) / Math.max(1e-6, this.yMax - this.yMin);
        return { x: r.x + nx * r.w, y: r.y + (1 - ny) * r.h };
      }
      const ny = this.config.zeroLineMiddle ? (dy + 1) / 2 : dy;
      return { x: r.x + dx * r.w, y: r.y + (1 - ny) * r.h };
    }

    bindEvents() {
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
        if (this.mode === "scatter_bestfit") {
          // Check handles first
          for (let i = 0; i < 2; i++) {
            const hp = this.dataToCanvas(this.bestFitPts[i].x, this.bestFitPts[i].y);
            if (Math.hypot(pt.x - hp.x, pt.y - hp.y) <= 18) {
              this.dragHandleIdx = i;
              return;
            }
          }
          if (this.config.allowAddPoints) {
            const dPt = this.canvasToData(pt.x, pt.y);
            this.scatterPoints.push(dPt);
            this.emitChange();
            this.draw();
          }
          return;
        }
        // Sketch freehand start (replaces current series curve smoothly)
        this.isDrawing = true;
        this.series[this.activeSeriesIdx].points = [this.canvasToData(pt.x, pt.y)];
        this.draw();
      };

      const onMove = (e) => {
        if (this.mode === "scatter_bestfit" && this.dragHandleIdx >= 0) {
          e.preventDefault();
          const pt = toLocal(e);
          this.bestFitPts[this.dragHandleIdx] = this.canvasToData(pt.x, pt.y);
          this.draw();
          return;
        }
        if (this.isDrawing && this.mode === "sketch") {
          e.preventDefault();
          const pt = toLocal(e);
          const dPt = this.canvasToData(pt.x, pt.y);
          const arr = this.series[this.activeSeriesIdx].points;
          const prev = arr[arr.length - 1];
          if (!prev || Math.hypot(dPt.x - prev.x, dPt.y - prev.y) >= 0.012) {
            arr.push(dPt);
            this.draw();
          }
          return;
        }
        if (this.mode === "scatter_bestfit" && this.config.allowAddPoints && e.target === this.canvas) {
          const pt = toLocal(e);
          const r = this.plotRect();
          if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h) {
            this.hoverDataPt = this.canvasToData(pt.x, pt.y);
            this.draw();
          } else if (this.hoverDataPt) {
            this.hoverDataPt = null;
            this.draw();
          }
        }
      };

      const onLeave = () => {
        if (this.hoverDataPt) {
          this.hoverDataPt = null;
          this.draw();
        }
      };

      const onUp = () => {
        if (this.dragHandleIdx >= 0) {
          this.dragHandleIdx = -1;
          this.emitChange();
          this.draw();
        }
        if (this.isDrawing) {
          this.isDrawing = false;
          this.emitChange();
          this.draw();
        }
      };

      this.canvas.addEventListener("pointerdown", onDown);
      this.canvas.addEventListener("pointerleave", onLeave);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    }

    emitChange() {
      this.onChange(this.getSemanticState());
    }

    draw() {
      const ctx = this.canvas.getContext("2d");
      const r = this.plotRect();
      ctx.clearRect(0, 0, this.canvasW, this.canvasH);

      if (this._seriesBtns) {
        this._seriesBtns.forEach((b, idx) => {
          const active = idx === this.activeSeriesIdx;
          b.className = active
            ? "px-2.5 py-1 rounded-lg text-xs font-black bg-cyan-500/20 border border-cyan-400 text-cyan-200"
            : "px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-800 border border-slate-700 text-slate-400";
        });
      }

      // AP Graph Paper Gridlines (5 major intervals + minor subdivisions on scatter_bestfit)
      if (this.mode === "scatter_bestfit") {
        ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
        ctx.lineWidth = 1;
        for (let i = 0; i <= 20; i++) {
          const gx = r.x + (r.w * i) / 20;
          const gy = r.y + (r.h * i) / 20;
          ctx.beginPath(); ctx.moveTo(gx, r.y); ctx.lineTo(gx, r.y + r.h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(r.x, gy); ctx.lineTo(r.x + r.w, gy); ctx.stroke();
        }
        ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
        ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
          const gx = r.x + (r.w * i) / 5;
          const gy = r.y + (r.h * i) / 5;
          ctx.beginPath(); ctx.moveTo(gx, r.y); ctx.lineTo(gx, r.y + r.h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(r.x, gy); ctx.lineTo(r.x + r.w, gy); ctx.stroke();
        }
      } else {
        ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
        ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
          const gx = r.x + (r.w * i) / 5;
          const gy = r.y + (r.h * i) / 5;
          ctx.beginPath(); ctx.moveTo(gx, r.y); ctx.lineTo(gx, r.y + r.h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(r.x, gy); ctx.lineTo(r.x + r.w, gy); ctx.stroke();
        }
      }

      // Axes
      const zeroPy = this.config.zeroLineMiddle ? r.y + r.h / 2 : r.y + r.h;
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x, r.y + r.h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r.x, zeroPy); ctx.lineTo(r.x + r.w, zeroPy); ctx.stroke();

      // Axis labels
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(this.xLabel || this.config.xLabel || "x", r.x + r.w / 2, this.canvasH - 8);
      ctx.save();
      ctx.translate(14, r.y + r.h / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(this.yLabel || this.config.yLabel || "y", 0, 0);
      ctx.restore();

      // Vertical markers (e.g., t1, t_c, d0)
      (this.config.xMarkers || []).forEach(m => {
        const mx = r.x + m.x * r.w;
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "#64748b";
        ctx.beginPath(); ctx.moveTo(mx, r.y); ctx.lineTo(mx, r.y + r.h); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#fde047";
        ctx.font = "bold 10px sans-serif";
        ctx.fillText(m.label || "", mx, r.y + r.h + 13);
      });

      if (this.mode === "scatter_bestfit") {
        // X-axis & Y-axis tick numbers (5 major intervals matching AP graph grid)
        const fmtTick = (val) => {
          const abs = Math.abs(val);
          if (abs < 1e-9) return "0";
          if (abs >= 100) return Math.round(val).toString();
          if (abs >= 10) return Number(val.toFixed(1)).toString();
          if (abs >= 0.1) return Number(val.toFixed(2)).toString();
          return Number(val.toFixed(3)).toString();
        };
        const fmtCoord = (val) => {
          const abs = Math.abs(val);
          if (abs < 1e-9) return "0";
          if (abs >= 20) return val.toFixed(1);
          if (abs >= 1) return val.toFixed(2);
          return val.toFixed(3);
        };
        ctx.fillStyle = "#94a3b8";
        ctx.font = "10px monospace";
        ctx.textAlign = "center";
        for (let i = 0; i <= 5; i++) {
          const vx = this.xMin + ((this.xMax - this.xMin) * i) / 5;
          ctx.fillText(fmtTick(vx), r.x + (r.w * i) / 5, r.y + r.h + 14);
        }
        ctx.textAlign = "right";
        for (let i = 0; i <= 5; i++) {
          const vy = this.yMin + ((this.yMax - this.yMin) * i) / 5;
          const py = r.y + r.h - (r.h * i) / 5;
          ctx.fillText(fmtTick(vy), r.x - 6, py + 3);
        }
        ctx.textAlign = "center";

        // Drop-guides for hovered point (or active dragged best-fit handle) with axis value pills
        const activeGuide = this.dragHandleIdx >= 0
          ? this.bestFitPts[this.dragHandleIdx]
          : (this.hoverDataPt || (this.scatterPoints.length ? this.scatterPoints[this.scatterPoints.length - 1] : null));
        if (activeGuide) {
          const gp = this.dataToCanvas(activeGuide.x, activeGuide.y);
          const isLive = this.dragHandleIdx >= 0 || Boolean(this.hoverDataPt);
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = isLive ? "rgba(56, 189, 248, 0.72)" : "rgba(56, 189, 248, 0.28)";
          ctx.lineWidth = isLive ? 1.4 : 1;
          ctx.beginPath(); ctx.moveTo(gp.x, gp.y); ctx.lineTo(gp.x, r.y + r.h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(r.x, gp.y); ctx.lineTo(gp.x, gp.y); ctx.stroke();
          ctx.setLineDash([]);
          if (isLive) {
            // Axis highlight dots
            ctx.fillStyle = "#38bdf8";
            ctx.beginPath(); ctx.arc(gp.x, r.y + r.h, 3, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(r.x, gp.y, 3, 0, Math.PI * 2); ctx.fill();
            // Floating coordinate badge right near cursor/handle
            const tag = `(${fmtCoord(activeGuide.x)}, ${fmtCoord(activeGuide.y)})`;
            ctx.font = "bold 10px monospace";
            const tw = ctx.measureText(tag).width + 12;
            const bx = Math.min(r.x + r.w - tw - 4, Math.max(r.x + 4, gp.x + 10));
            const by = gp.y - 26 < r.y + 4 ? gp.y + 12 : gp.y - 24;
            ctx.fillStyle = "rgba(2, 6, 23, 0.92)";
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 1.2;
            ctx.fillRect(bx, by, tw, 18);
            ctx.strokeRect(bx, by, tw, 18);
            ctx.fillStyle = "#e0f2fe";
            ctx.textAlign = "left";
            ctx.fillText(tag, bx + 6, by + 12.5);
            ctx.textAlign = "center";
          }
        }

        // Plotted data points with subtle crisp rim
        this.scatterPoints.forEach((pt, idx) => {
          const cp = this.dataToCanvas(pt.x, pt.y);
          ctx.fillStyle = "#38bdf8";
          ctx.strokeStyle = "#082f49";
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(cp.x, cp.y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });

        // Best-fit line + labeled handles P1 & P2 so students can read two points off their line
        const p1 = this.dataToCanvas(this.bestFitPts[0].x, this.bestFitPts[0].y);
        const p2 = this.dataToCanvas(this.bestFitPts[1].x, this.bestFitPts[1].y);
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
        [p1, p2].forEach((hp, hIdx) => {
          ctx.fillStyle = "#fb7185";
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(hp.x, hp.y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#fecdd3";
          ctx.font = "bold 9px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(hIdx === 0 ? "P1" : "P2", hp.x, hp.y - 10);
        });

        // Bottom readout shows exact P1 & P2 coordinates on the best-fit line (without giving away the slope calculation!)
        const b1 = this.bestFitPts[0], b2 = this.bestFitPts[1];
        if (this.readoutEl) {
          const cursorHtml = this.hoverDataPt
            ? ` &nbsp;|&nbsp; <span class="text-slate-400">Cursor:</span> <span class="font-mono text-cyan-200">(${fmtCoord(this.hoverDataPt.x)}, ${fmtCoord(this.hoverDataPt.y)})</span>`
            : "";
          this.readoutEl.innerHTML = `<span class="text-cyan-300 font-bold">Points:</span> ${this.scatterPoints.length} &nbsp;|&nbsp; <span class="text-rose-300 font-bold">Best-Fit Line:</span> <span class="font-mono text-rose-200">P₁(${fmtCoord(b1.x)}, ${fmtCoord(b1.y)})</span> → <span class="font-mono text-rose-200">P₂(${fmtCoord(b2.x)}, ${fmtCoord(b2.y)})</span>${cursorHtml}`;
        }

        // Render clickable plotted-points ledger for individual point verification/removal
        if (this.pointsLedgerEl) {
          this.pointsLedgerEl.innerHTML = "";
          this.scatterPoints.forEach((pt, idx) => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.title = "Click to remove this point";
            chip.className = "px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-400/50 text-[10px] font-mono text-cyan-200 transition";
            chip.textContent = `#${idx + 1} (${fmtCoord(pt.x)}, ${fmtCoord(pt.y)}) ×`;
            chip.onclick = () => {
              this.scatterPoints.splice(idx, 1);
              this.emitChange();
              this.draw();
            };
            this.pointsLedgerEl.appendChild(chip);
          });
        }
      } else {
        // Baseline reference curve
        if (this.config.baselineLine) {
          const b = this.config.baselineLine;
          const b0 = this.dataToCanvas(b.x0, b.y0);
          const b1 = this.dataToCanvas(b.x1, b.y1);
          ctx.setLineDash([6, 4]);
          ctx.strokeStyle = "#64748b";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(b0.x, b0.y); ctx.lineTo(b1.x, b1.y); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "10px sans-serif";
          ctx.fillText(b.label || "Reference", b1.x - 16, b1.y - 8);
        }

        // Student series curves
        this.series.forEach(s => {
          if (s.points.length < 2) return;
          ctx.strokeStyle = s.color;
          ctx.lineWidth = 3;
          ctx.lineCap = "round";
          ctx.beginPath();
          s.points.forEach((pt, i) => {
            const cp = this.dataToCanvas(pt.x, pt.y);
            if (i === 0) ctx.moveTo(cp.x, cp.y);
            else ctx.lineTo(cp.x, cp.y);
          });
          ctx.stroke();
        });

        if (this.readoutEl) {
          const active = this.series[this.activeSeriesIdx];
          const m = analyzeCurveMetrics(active.points);
          if (m.empty) {
            this.readoutEl.textContent = "Draw your curve directly on the axes above.";
          } else {
            const segDesc = (m.segments || []).map(sg => sg.trend).join(" → ");
            this.readoutEl.innerHTML = `<span class="text-cyan-300 font-bold">${active.name}:</span> ${segDesc} &nbsp;|&nbsp; <span class="text-amber-300 font-bold">Shape:</span> ${m.concavity} &nbsp;|&nbsp; <span class="text-emerald-300 font-bold">Area:</span> ${m.area}`;
          }
        }
      }
    }
  }

  root.PhysicsGraphStudio = PhysicsGraphStudio;
  root.evaluateGraph = evaluateGraph;
  root.douglasPeucker = douglasPeucker;
  root.analyzeCurveMetrics = analyzeCurveMetrics;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { PhysicsGraphStudio, evaluateGraph, douglasPeucker, analyzeCurveMetrics };
  }
})(typeof window !== "undefined" ? window : globalThis);
