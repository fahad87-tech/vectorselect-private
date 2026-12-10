/**
 * VectorSelect Inkworks Physics Scenario Animator — Core Rendering & Modal Engine
 * Pure template engine + Unicode physics formatter + topic-safe HUD filter + QA modal.
 * Unit packs register via window.PhysicsSceneAnimator.registerUnitScenes({...}).
 */
(function (global) {
  'use strict';

  var INK = {
    paper: '#f8f9fb',
    gridMinor: '#e9eef5',
    gridMajor: '#dce4ef',
    ink: '#161b26',
    inkSoft: '#475569',
    blue: '#2f7de1',
    blueFill: 'rgba(47, 125, 225, 0.14)',
    red: '#e5482f',
    redFill: 'rgba(229, 72, 47, 0.14)',
    ochre: '#d98e04',
    ochreFill: 'rgba(217, 142, 4, 0.14)',
    emerald: '#0b8770',
    emeraldFill: 'rgba(11, 135, 112, 0.14)',
    track: '#7b8494',
    trackFill: '#dfe5ee',
    purple: '#7c3aed',
    purpleFill: 'rgba(124, 58, 237, 0.14)'
  };

  function formatPhysicsText(str) {
    if (str == null) return '';
    var s = String(str);
    s = s.replace(/=>/g, '⇒')
      .replace(/->/g, '→')
      .replace(/!=/g, '≠')
      .replace(/<=/g, '≤')
      .replace(/>=/g, '≥')
      .replace(/([^a-zA-Z]|^)omega(?![a-zA-Z])/g, '$1ω')
      .replace(/([^a-zA-Z]|^)alpha(?![a-zA-Z])/g, '$1α')
      .replace(/([^a-zA-Z]|^)tau(?![a-zA-Z])/g, '$1τ')
      .replace(/([^a-zA-Z]|^)theta(?![a-zA-Z])/g, '$1θ')
      .replace(/([^a-zA-Z]|^)phi(?![a-zA-Z])/g, '$1φ')
      .replace(/([^a-zA-Z]|^)Delta\s*/g, '$1Δ')
      .replace(/([^a-zA-Z]|^)mu_k(?![a-zA-Z])/g, '$1μₖ')
      .replace(/([^a-zA-Z]|^)pi(?![a-zA-Z])/g, '$1π')
      .replace(/([^a-zA-Z]|^)sqrt\(/g, '$1√(')
      .replace(/([^a-zA-Z]|^)Sum(?![a-zA-Z])/g, '$1Σ')
      .replace(/([^a-zA-Z]|^)Int(?![a-zA-Z])/g, '$1∫')
      .replace(/\^2(?![0-9])/g, '²')
      .replace(/\^3(?![0-9])/g, '³')
      .replace(/\^4(?![0-9])/g, '⁴')
      .replace(/\b1\/2\b/g, '½')
      .replace(/\b2\/3\b/g, '⅔')
      .replace(/\b1\/3\b/g, '⅓')
      .replace(/\b1\/4\b/g, '¼')
      .replace(/\b3\/4\b/g, '¾')
      .replace(/\b1\/12\b/g, '1/12')
      .replace(/_0(?![0-9])/g, '₀')
      .replace(/_1(?![0-9])/g, '₁')
      .replace(/_2(?![0-9])/g, '₂')
      .replace(/_3(?![0-9])/g, '₃')
      .replace(/_k(?![a-zA-Z])/g, 'ₖ')
      .replace(/\s\*\s/g, '·')
      .replace(/([a-zA-Z0-9ωατθφΔπ²³)])\*([a-zA-Z0-9ωατθφΔπ√(])/g, '$1·$2');
    return s;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOut(t) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawPaperGrid(ctx, W, H) {
    ctx.fillStyle = INK.paper;
    ctx.fillRect(0, 0, W, H);
    var step = 20;
    ctx.lineWidth = 1;
    ctx.strokeStyle = INK.gridMinor;
    ctx.beginPath();
    for (var x = step; x < W; x += step) {
      if (x % 100 === 0) continue;
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, H);
    }
    for (var y = step; y < H; y += step) {
      if (y % 100 === 0) continue;
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle = INK.gridMajor;
    ctx.beginPath();
    for (var mx = 100; mx < W; mx += 100) {
      ctx.moveTo(mx + 0.5, 0);
      ctx.lineTo(mx + 0.5, H);
    }
    for (var my = 100; my < H; my += 100) {
      ctx.moveTo(0, my + 0.5);
      ctx.lineTo(W, my + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0.75, 0.75, W - 1.5, H - 1.5);
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, label, opts) {
    opts = opts || {};
    var cleanLabel = label ? formatPhysicsText(label) : '';
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy);
    if (len < 5) {
      if (cleanLabel) {
        ctx.save();
        ctx.fillStyle = color || INK.inkSoft;
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(cleanLabel, x1, y1 - 8);
        ctx.restore();
      }
      return;
    }
    var ang = Math.atan2(dy, dx);
    var head = opts.head || 8;
    ctx.save();
    ctx.strokeStyle = color || INK.ink;
    ctx.fillStyle = color || INK.ink;
    ctx.lineWidth = opts.width || 2.3;
    if (opts.dashed) ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(ang) * (head * 0.6), y2 - Math.sin(ang) * (head * 0.6));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
    ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();

    if (cleanLabel) {
      ctx.font = opts.font || '800 11px "JetBrains Mono", monospace';
      ctx.textAlign = opts.labelAlign || 'center';
      ctx.textBaseline = opts.labelBaseline || 'bottom';
      var lx = opts.labelX != null ? opts.labelX : (x1 + x2) / 2;
      var ly = opts.labelY != null ? opts.labelY : Math.min(y1, y2) - 5;
      ctx.fillText(cleanLabel, lx, ly);
    }
    ctx.restore();
  }

  function drawCurvedSpinArc(ctx, cx, cy, r, startAng, ccw, color, label) {
    ctx.save();
    ctx.strokeStyle = color || INK.emerald;
    ctx.fillStyle = color || INK.emerald;
    ctx.lineWidth = 2.2;
    var span = Math.PI * 0.62;
    var endAng = ccw ? startAng - span : startAng + span;
    ctx.beginPath();
    ctx.arc(cx, cy, r, startAng, endAng, ccw);
    ctx.stroke();
    var ex = cx + r * Math.cos(endAng);
    var ey = cy + r * Math.sin(endAng);
    var tanAng = endAng + (ccw ? -Math.PI / 2 : Math.PI / 2);
    var head = 7.5;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - head * Math.cos(tanAng - 0.45), ey - head * Math.sin(tanAng - 0.45));
    ctx.lineTo(ex - head * Math.cos(tanAng + 0.45), ey - head * Math.sin(tanAng + 0.45));
    ctx.closePath();
    ctx.fill();
    if (label) {
      var mid = (startAng + endAng) / 2;
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatPhysicsText(label), cx + (r + 14) * Math.cos(mid), cy + (r + 14) * Math.sin(mid));
    }
    ctx.restore();
  }

  function drawPivotDot(ctx, x, y, r, label) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x, y, r || 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK.ink;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
    if (label) {
      ctx.font = '800 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(formatPhysicsText(label), x, y - (r || 6) - 6);
    }
    ctx.restore();
  }

  function drawSpring(ctx, x1, y1, x2, y2, coils, amp, color) {
    coils = coils || 7;
    amp = amp || 7;
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.hypot(dx, dy);
    if (len < 6) return;
    var ux = dx / len, uy = dy / len;
    var nx = -uy, ny = ux;
    ctx.save();
    ctx.strokeStyle = color || INK.ochre;
    ctx.lineWidth = 2.1;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    var pad = Math.min(8, len * 0.14);
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + ux * pad, y1 + uy * pad);
    var segs = coils * 2;
    for (var i = 1; i < segs; i++) {
      var d = lerp(pad, len - pad, i / segs);
      var off = (i % 2 === 1 ? -amp : amp);
      ctx.lineTo(x1 + ux * d + nx * off, y1 + uy * d + ny * off);
    }
    ctx.lineTo(x1 + ux * (len - pad), y1 + uy * (len - pad));
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawCMMarker(ctx, x, y, label) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK.emerald;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x + 9, y);
    ctx.moveTo(x, y - 9);
    ctx.lineTo(x, y + 9);
    ctx.stroke();
    ctx.fillStyle = INK.emerald;
    ctx.font = '800 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(formatPhysicsText(label || 'CM'), x, y + 17);
    ctx.restore();
  }

  function drawPredictionOverlay(ctx, W, t, freezeT, isOutcomeMode) {
    ctx.save();
    var pillText = isOutcomeMode
      ? (t < freezeT ? 'STAGE: SETUP' : (Math.abs(t - freezeT) < 0.06 ? 'STAGE: ACTION' : 'STAGE: OUTCOME'))
      : 'SETUP PREVIEW — ANSWER QUESTION TO UNLOCK FULL SIM';
    var pillBg = isOutcomeMode ? 'rgba(15, 23, 42, 0.86)' : 'rgba(217, 142, 4, 0.16)';
    var pillBorder = isOutcomeMode ? '#334155' : INK.ochre;
    var pillColor = isOutcomeMode ? '#f8fafc' : '#92400e';
    ctx.font = '800 10.5px Inter, system-ui, sans-serif';
    var tw = ctx.measureText(pillText).width + 22;
    var px = W - tw - 12;
    var py = 12;
    ctx.fillStyle = pillBg;
    ctx.strokeStyle = pillBorder;
    ctx.lineWidth = 1.4;
    roundRect(ctx, px, py, tw, 25, 12.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pillColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, px + tw / 2, py + 13);
    ctx.restore();
  }

  function filterHudForTopic(scene, lines) {
    if (!lines || !lines.length) return [];
    var sub = String((scene && scene.subtitle) || '');
    var isKinematics = /\b5\.(1|2)\b/.test(sub);
    var isTorqueOnly = /\b5\.3\b/.test(sub);
    return lines.map(function (l) {
      return { text: formatPhysicsText(l.text), color: l.color };
    }).filter(function (l) {
      if (isKinematics && (/\bτ|mg\s*-\s*T|\bI\s*=/.test(l.text))) return false;
      if (isTorqueOnly && (/α\s*=.*\/\s*I|\bI\s*=/.test(l.text))) return false;
      return true;
    });
  }

  // Strictly suppressed in Setup mode so unlearned formulas NEVER leak!
  function drawReadoutHUD(ctx, lines, x, y, state, scene) {
    if (!state || state.mode !== 'outcome') return;
    var formatted = filterHudForTopic(scene, lines);
    if (!formatted.length) return;
    ctx.save();
    ctx.font = '700 11px "JetBrains Mono", monospace';
    var maxW = 148;
    formatted.forEach(function (l) {
      maxW = Math.max(maxW, ctx.measureText(l.text).width + 22);
    });
    var h = formatted.length * 18 + 14;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.93)';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.3;
    roundRect(ctx, x, y, maxW, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    formatted.forEach(function (l, idx) {
      ctx.fillStyle = l.color || INK.ink;
      ctx.fillText(l.text, x + 10, y + 16 + idx * 18);
    });
    ctx.restore();
  }

  function drawMiniGraph(ctx, x, y, w, h, title, yLabel, xLabel, seriesFn, progress, color, extraSeriesFn, extraColor) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.3;
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    var px0 = x + 30, py0 = y + h - 22, gxW = w - 42, gyH = h - 42;
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px0, y + 20);
    ctx.lineTo(px0, py0);
    ctx.lineTo(px0 + gxW, py0);
    ctx.stroke();

    ctx.fillStyle = INK.ink;
    ctx.font = '800 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(formatPhysicsText(title), x + 10, y + 12);
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = INK.inkSoft;
    ctx.fillText(formatPhysicsText(yLabel), x + 6, y + 26);
    ctx.textAlign = 'right';
    ctx.fillText(formatPhysicsText(xLabel), px0 + gxW, py0 + 13);

    function plotFn(fn, col, dash) {
      if (!fn) return;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.2;
      if (dash) ctx.setLineDash([4, 3]);
      ctx.beginPath();
      var steps = 36;
      var maxS = Math.max(1, Math.round(steps * clamp(progress, 0.05, 1)));
      for (var i = 0; i <= maxS; i++) {
        var u = i / steps;
        var val = clamp(fn(u), 0, 1);
        var sx = px0 + u * gxW;
        var sy = py0 - val * gyH;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
    plotFn(seriesFn, color || INK.blue, false);
    if (extraSeriesFn) plotFn(extraSeriesFn, extraColor || INK.red, true);
    ctx.restore();
  }

  // =========================================================================
  // TEMPLATE 1: SPINNING_DISK_POINTS
  // =========================================================================
  function renderSpinningDiskPoints(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.36;
    var isOut = state.mode === 'outcome';
    var rawGraph = vCfg.graphType || scene.graphType;
    var graphIsOutcomeOnly = Boolean(vCfg.graphOutcomeOnly || scene.graphOutcomeOnly);
    var hasGraph = Boolean(rawGraph) && (!graphIsOutcomeOnly || isOut);
    var cx = hasGraph ? W * 0.34 : W * 0.5;
    var cy = H * 0.53;
    var R = vCfg.radius || scene.radius || 100;
    var subMode = vCfg.subMode || scene.subMode || 'disk';

    var dir = (vCfg.dir != null ? vCfg.dir : (scene.dir != null ? scene.dir : 1));
    var alphaMode = vCfg.alphaMode || scene.alphaMode || 'accel';
    var omega = 0, theta = 0, alphaNorm = 0;

    if (alphaMode === 'const') {
      omega = 1.0 * dir;
      theta = -t * 5.0 * dir;
      alphaNorm = 0;
    } else if (alphaMode === 'decel') {
      omega = (1.15 - t * 1.1) * dir;
      theta = -(1.15 * t - 0.55 * t * t) * 5.0 * dir;
      alphaNorm = -0.9 * dir;
    } else if (alphaMode === 'curve') {
      var u = easeInOut(t);
      omega = (0.3 + 1.0 * Math.sqrt(t)) * dir;
      theta = -(u * 5.5) * dir;
      alphaNorm = 0.65 * (1 - 0.6 * t) * dir;
    } else if (alphaMode === 'drop') {
      if (t <= freezeT) {
        omega = 1.15;
        theta = -t * 6.0;
      } else {
        omega = 0.72;
        theta = -(freezeT * 6.0 + (t - freezeT) * 3.75);
      }
    } else {
      omega = (0.15 + t * 1.15) * dir;
      theta = -(0.15 * t + 0.5 * t * t * 5.8) * dir;
      alphaNorm = 0.9 * dir;
    }

    if (subMode === 'cone') {
      ctx.save();
      ctx.strokeStyle = INK.track;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy - 115);
      ctx.lineTo(cx, cy + 115);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 86, cy + 75);
      ctx.lineTo(cx, cy - 82);
      ctx.lineTo(cx + 86, cy + 75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy + 75, 86, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      var frac = t <= freezeT ? 0 : easeInOut((t - freezeT) / (1 - freezeT));
      var ix = lerp(cx + 30, cx + 68, frac);
      var iy = lerp(cy - 22, cy + 44, frac);
      ctx.fillStyle = INK.red;
      ctx.beginPath();
      ctx.arc(ix, iy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.fillText('Insect', ix + 18, iy);
      ctx.fillStyle = INK.inkSoft;
      ctx.fillText('Pt A', cx + 38, cy - 28);
      ctx.fillText('Pt B', cx + 78, cy + 46);
      drawCurvedSpinArc(ctx, cx, cy - 92, 24, -Math.PI * 0.85, true, INK.emerald, 'ω = const');
      ctx.restore();
    } else {
      var layers = vCfg.layers || scene.layers || [{ r: R, fill: INK.blueFill }];
      if (vCfg.isHex) {
        ctx.save();
        ctx.fillStyle = INK.blueFill;
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (var k = 0; k < 6; k++) {
          var aHex = theta + (k * Math.PI) / 3;
          var hx = cx + R * Math.cos(aHex);
          var hy = cy + R * Math.sin(aHex);
          if (k === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        layers.slice().sort(function (a, b) { return b.r - a.r; }).forEach(function (ly) {
          ctx.save();
          ctx.fillStyle = ly.fill || INK.blueFill;
          ctx.strokeStyle = INK.ink;
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.arc(cx, cy, ly.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = 'rgba(22,27,38,0.28)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + ly.r * Math.cos(theta), cy + ly.r * Math.sin(theta));
          ctx.stroke();
          ctx.restore();
        });
      }

      if (subMode === 'axle_pull') {
        var rAx = vCfg.axleR || 32;
        ctx.save();
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = INK.ink;
        ctx.beginPath();
        ctx.arc(cx, cy, rAx, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        var pullX = lerp(cx + rAx + 55, cx + rAx + 125, t);
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy - rAx);
        ctx.lineTo(pullX, cy - rAx);
        ctx.stroke();
        drawArrow(ctx, pullX, cy - rAx, pullX + 42, cy - rAx, INK.red, isOut ? (vCfg.pullLabel || 'v_string') : 'v_pull', { labelY: cy - rAx - 10 });
        ctx.restore();
      }

      if (subMode === 'clay_drop') {
        var clayY = t <= freezeT ? lerp(cy - 115, cy - 16, t / freezeT) : cy - 16;
        var clayR = R * 0.65;
        var clayAng = t <= freezeT ? 0 : theta + 0.5;
        var clX = t <= freezeT ? cx + clayR : cx + clayR * Math.cos(clayAng);
        var clY = t <= freezeT ? clayY : cy + clayR * Math.sin(clayAng);
        ctx.save();
        ctx.fillStyle = INK.ochreFill;
        ctx.strokeStyle = INK.ochre;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(clX, clY, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK.ink;
        ctx.font = '800 10px "JetBrains Mono", monospace';
        ctx.fillText('Clay M', clX + 16, clY - 6);
        ctx.restore();
      }

      var forces = vCfg.forces || scene.forces || [];
      forces.forEach(function (f) {
        var baseAng = f.fixed ? (f.angDeg * Math.PI / 180) : (theta + f.angDeg * Math.PI / 180);
        var fr = f.r != null ? f.r : R;
        var fx = cx + fr * Math.cos(baseAng);
        var fy = cy + fr * Math.sin(baseAng);
        var fAng = f.fixed ? (f.forceDeg * Math.PI / 180) : (theta + f.forceDeg * Math.PI / 180);
        var fLen = clamp((f.mag || 1) * 42, 24, 78);
        drawArrow(ctx, fx, fy, fx + fLen * Math.cos(fAng), fy + fLen * Math.sin(fAng), f.color || INK.red, f.label || 'F', {});
      });

      var pts = vCfg.pts || scene.pts || [];
      pts.forEach(function (p, idx) {
        var ang = theta + (p.offsetAng || 0);
        var px = cx + p.r * Math.cos(ang);
        var py = cy + p.r * Math.sin(ang);
        var col = idx === 0 ? INK.blue : INK.red;
        ctx.save();
        ctx.fillStyle = col;
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.font = '800 11px "JetBrains Mono", monospace';
        ctx.fillText(formatPhysicsText(p.label || ('P' + (idx + 1))), px + 11 * Math.cos(ang + 0.4), py + 11 * Math.sin(ang + 0.4));
        ctx.restore();

        if ((isOut || state.showCM) && Math.abs(omega) > 0.05) {
          var vMag = clamp((p.r / R) * Math.abs(omega) * 44, 14, 62);
          var tanDir = omega > 0 ? ang - Math.PI / 2 : ang + Math.PI / 2;
          drawArrow(ctx, px, py, px + vMag * Math.cos(tanDir), py + vMag * Math.sin(tanDir), col, 'v_' + (p.label || idx), { head: 6.5 });
          if (vCfg.showAccel && isOut && Math.abs(alphaNorm) > 0.05) {
            var acMag = clamp((p.r / R) * omega * omega * 28, 10, 44);
            drawArrow(ctx, px, py, px - acMag * Math.cos(ang), py - acMag * Math.sin(ang), INK.purple, 'a_c', { head: 6, width: 1.8 });
          }
        }
      });

      drawPivotDot(ctx, cx, cy, 6);
      if (Math.abs(omega) > 0.08) {
        drawCurvedSpinArc(ctx, cx, cy, R + 16, -Math.PI * 0.75, omega > 0, INK.emerald, vCfg.omegaLabel || 'ω');
      }
    }

    if (hasGraph) {
      var gt = rawGraph;
      var fn = function (u) {
        if (gt === 'omega_decel') return 0.9 - 0.85 * u;
        if (gt === 'omega_curve') return Math.sqrt(u);
        if (gt === 'torque_pulse') return Math.exp(-Math.pow((u - 0.5) * 4.5, 2));
        return 0.1 + 0.8 * u;
      };
      var gTitle = isOut ? (vCfg.graphTitle || 'ω(t) Graph') : (vCfg.setupGraphTitle || 'Given Graph');
      drawMiniGraph(ctx, W - 240, 56, 222, 165, gTitle, gt === 'torque_pulse' ? 'τ' : 'ω', 't', fn, isOut ? t : 1, INK.blue);
    }

    drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines, 14, 12, state, scene);
    drawPredictionOverlay(ctx, W, t, freezeT, isOut);
  }

  // =========================================================================
  // TEMPLATE 2: BELT_GEARS_ROLLING (Exact Ramp Tangent + Exact Belt Tangent!)
  // =========================================================================
  function renderBeltGearsRolling(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var subtype = vCfg.subtype || scene.subtype || 'belt';
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.36;
    var isOut = state.mode === 'outcome';
    var groundY = H - 70;

    if (subtype === 'belt' || subtype === 'gears') {
      var r1 = vCfg.r1 || 72;
      var r2 = vCfg.r2 || 36;
      var cx1 = W * 0.32, cx2 = subtype === 'gears' ? cx1 + r1 + r2 + 1 : W * 0.68;
      var cy = H * 0.54;
      var th1 = -t * 6.0;
      var th2 = subtype === 'gears' ? (t * 6.0 * (r1 / r2)) : (-t * 6.0 * (r1 / r2));

      if (subtype === 'belt') {
        var sinAlpha = clamp((r1 - r2) / (cx2 - cx1), -0.95, 0.95);
        var alphaT = Math.asin(sinAlpha);
        var aTop = -Math.PI / 2 + alphaT;
        var aBot = Math.PI / 2 - alphaT;
        var t1x1 = cx1 + r1 * Math.cos(aTop), t1y1 = cy + r1 * Math.sin(aTop);
        var t2x1 = cx2 + r2 * Math.cos(aTop), t2y1 = cy + r2 * Math.sin(aTop);
        var t1x2 = cx1 + r1 * Math.cos(aBot), t1y2 = cy + r1 * Math.sin(aBot);
        var t2x2 = cx2 + r2 * Math.cos(aBot), t2y2 = cy + r2 * Math.sin(aBot);
        ctx.save();
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(t1x1, t1y1);
        ctx.lineTo(t2x1, t2y1);
        ctx.moveTo(t1x2, t1y2);
        ctx.lineTo(t2x2, t2y2);
        ctx.stroke();
        var beadU = (t * 2.2) % 1;
        ctx.fillStyle = INK.ochre;
        ctx.beginPath();
        ctx.arc(lerp(t1x2, t2x2, beadU), lerp(t1y2, t2y2, beadU), 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      [{ x: cx1, r: r1, th: th1, col: INK.blueFill, lbl: vCfg.lbl1 || 'Wheel 1 (2R)' },
       { x: cx2, r: r2, th: th2, col: INK.redFill, lbl: vCfg.lbl2 || 'Wheel 2 (R)' }].forEach(function (w, idx) {
        ctx.save();
        ctx.fillStyle = w.col;
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(w.x, cy, w.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (var s = 0; s < 4; s++) {
          var a = w.th + (s * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(w.x, cy);
          ctx.lineTo(w.x + w.r * Math.cos(a), cy + w.r * Math.sin(a));
          ctx.stroke();
        }
        drawPivotDot(ctx, w.x, cy, 5);
        ctx.fillStyle = INK.ink;
        ctx.font = '800 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(formatPhysicsText(w.lbl), w.x, cy + Math.max(r1, r2) + 22);
        drawCurvedSpinArc(ctx, w.x, cy, w.r + 14, -Math.PI * 0.7, subtype === 'belt' || idx === 0, idx === 0 ? INK.blue : INK.red, idx === 0 ? 'ω₁' : 'ω₂');
        ctx.restore();
      });

      drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines, 14, 12, state, scene);
    } else if (subtype === 'ramp_ball') {
      var xStart = 90, yTop = 120, xEnd = W - 90, yEnd = groundY;
      var rdx = xEnd - xStart, rdy = yEnd - yTop;
      var rLen = Math.hypot(rdx, rdy);
      var tx = rdx / rLen, ty = rdy / rLen;
      var nx = ty, ny = -tx;
      var rad = 22;

      ctx.save();
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(xStart, yTop);
      ctx.lineTo(xEnd, yEnd);
      ctx.lineTo(xStart, yEnd);
      ctx.closePath();
      ctx.fillStyle = INK.trackFill;
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      var s = t * t;
      var dist0 = rad * 1.4;
      var distMax = rLen - rad * 2.4;
      var dist = lerp(dist0, distMax, s);
      var bx = xStart + dist * tx + rad * nx;
      var by = yTop + dist * ty + rad * ny;
      var rot = (dist - dist0) / rad;

      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(bx, by, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + rad * Math.cos(rot), by + rad * Math.sin(rot));
      ctx.stroke();
      ctx.restore();

      if (t > 0.05) {
        var vArrowLen = clamp(t * 58, 14, 58);
        drawArrow(ctx, bx + rad * nx * 1.15, by + rad * ny * 1.15, bx + rad * nx * 1.15 + tx * vArrowLen, by + rad * ny * 1.15 + ty * vArrowLen, INK.blue, isOut ? 'v_cm = ω·R' : 'v', {});
      }
      drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines, 14, 12, state, scene);
    } else if (subtype === 'car_wheels' || subtype === 'hoop_compare' || subtype === 'slip_disk') {
      ctx.save();
      ctx.fillStyle = INK.trackFill;
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(36, groundY, W - 72, 12);
      ctx.strokeRect(36, groundY, W - 72, 12);
      ctx.restore();

      if (subtype === 'car_wheels') {
        var carX = lerp(W - 150, 175, t);
        var rf = 20, rr = 38;
        ctx.save();
        ctx.fillStyle = INK.blueFill;
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2;
        roundRect(ctx, carX - 75, groundY - 68, 150, 32, 8);
        ctx.fill();
        ctx.stroke();
        [{ x: carX - 48, r: rf, lbl: 'r_small' }, { x: carX + 46, r: rr, lbl: 'R_large' }].forEach(function (wh) {
          var th = (carX / wh.r);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(wh.x, groundY - wh.r, wh.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(wh.x, groundY - wh.r);
          ctx.lineTo(wh.x + wh.r * Math.cos(th), groundY - wh.r + wh.r * Math.sin(th));
          ctx.stroke();
          ctx.fillStyle = INK.ink;
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(wh.lbl, wh.x, groundY + 26);
        });
        ctx.restore();
        drawArrow(ctx, carX - 18, groundY - 84, carX - 76, groundY - 84, INK.emerald, 'v_car (left)', {});
        drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines, 14, 12, state, scene);
      } else {
        var isRoll = vCfg.rolling;
        var xPos = (subtype === 'slip_disk' || isRoll) ? lerp(110, W - 120, t) : W * 0.5;
        var rH = 38;
        var thH = t * 9.0;
        ctx.save();
        ctx.strokeStyle = isRoll ? INK.emerald : INK.red;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(xPos, groundY - rH, rH, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(xPos, groundY - rH);
        ctx.lineTo(xPos + rH * Math.cos(thH), groundY - rH + rH * Math.sin(thH));
        ctx.stroke();
        ctx.restore();
        if (isRoll || subtype === 'slip_disk') {
          drawArrow(ctx, xPos, groundY - rH - 50, xPos + 54, groundY - rH - 50, INK.blue, 'v_cm', {});
        }
        drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines, 14, 12, state, scene);
      }
    } else {
      ctx.save();
      ctx.fillStyle = '#dcfce7';
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(36, groundY, W - 72, 14);
      ctx.strokeRect(36, groundY, W - 72, 14);
      ctx.restore();

      var rollStart = 0.62;
      var radB = 24;
      var bx, thB, vCur;
      if (t <= freezeT) {
        bx = lerp(115, 225, t / freezeT);
        thB = 0;
        vCur = 1.0;
        drawArrow(ctx, 50, groundY - radB, bx - radB - 6, groundY - radB, INK.ochre, 'Cue Strike v₀', {});
      } else if (t <= rollStart) {
        var uSlip = (t - freezeT) / (rollStart - freezeT);
        vCur = lerp(1.0, 5 / 7, uSlip);
        bx = lerp(225, W * 0.64, uSlip);
        thB = uSlip * uSlip * 3.8;
        drawArrow(ctx, bx + 16, groundY + 24, bx - 32, groundY + 24, INK.red, isOut ? 'fₖ = μₖmg (left)' : 'fₖ', { labelY: groundY + 42 });
      } else {
        var uRoll = (t - rollStart) / (1 - rollStart);
        vCur = 5 / 7;
        bx = lerp(W * 0.64, W - 85, uRoll);
        thB = 3.8 + uRoll * 5.2;
      }

      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(bx, groundY - radB, radB, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = INK.blue;
      ctx.beginPath();
      ctx.moveTo(bx, groundY - radB);
      ctx.lineTo(bx + radB * Math.cos(thB), groundY - radB + radB * Math.sin(thB));
      ctx.stroke();
      ctx.restore();

      drawArrow(ctx, bx, groundY - radB * 2 - 14, bx + vCur * 64, groundY - radB * 2 - 14, INK.blue, isOut && t > rollStart ? 'v = (5/7)v₀' : 'v', {});
      if (isOut) {
        drawMiniGraph(ctx, W - 228, 48, 212, 138, 'v(t) vs ωR(t)', 'speed', 't',
          function (u) { return u < 0.62 ? lerp(0.95, 0.68, u / 0.62) : 0.68; }, t, INK.blue,
          function (u) { return u < 0.62 ? lerp(0.05, 0.68, u / 0.62) : 0.68; }, INK.red);
      }
      drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines, 14, 12, state, scene);
    }

    drawPredictionOverlay(ctx, W, t, freezeT, isOut);
  }

  // =========================================================================
  // TEMPLATE 3: PULLEY_HANGING_BLOCK
  // =========================================================================
  function renderPulleyHangingBlock(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var subtype = vCfg.subtype || scene.subtype || 'single_pulley';
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.32;
    var isOut = state.mode === 'outcome';
    var preFrac = clamp(t / freezeT, 0, 1);

    if (subtype === 'compare_pulleys') {
      var sameA = Boolean(vCfg.sameLinearAccel != null ? vCfg.sameLinearAccel : scene.sameLinearAccel);
      var axA = W * 0.29, axB = W * 0.69, py = 108;
      var RA = 60, RB = 34;
      var u = t <= freezeT ? 0 : (t - freezeT) / (1 - freezeT);
      var cueDrop = (t <= freezeT ? easeInOut(preFrac) * 6 : 6);
      var dropA = cueDrop + u * u * (sameA ? 96 : 112);
      var dropB = cueDrop + u * u * (sameA ? 96 : 66);

      [
        { x: axA, R: RA, th: dropA / RA, drop: dropA, col: INK.blueFill, accent: INK.blue, name: 'Pulley A (Larger R_A)', alphaTag: sameA ? 'α_A (smaller)' : 'α_A (larger)' },
        { x: axB, R: RB, th: dropB / RB, drop: dropB, col: INK.redFill, accent: INK.red, name: 'Pulley B (Smaller R_B)', alphaTag: sameA ? 'α_B (larger)' : 'α_B (smaller)' }
      ].forEach(function (p) {
        ctx.save();
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(p.x, 34);
        ctx.lineTo(p.x, py);
        ctx.stroke();

        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.x, py, p.R, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p.x, py);
        ctx.lineTo(p.x + p.R * Math.cos(p.th), py + p.R * Math.sin(p.th));
        ctx.stroke();
        drawPivotDot(ctx, p.x, py, 5);
        drawArrow(ctx, p.x, py, p.x - p.R * 0.85, py - p.R * 0.52, p.accent, p.R === RA ? 'R_A' : 'R_B', { head: 6, width: 1.6 });

        var rx = p.x + p.R;
        var blkY = 185 + p.drop;
        ctx.strokeStyle = INK.ink;
        ctx.beginPath();
        ctx.moveTo(rx, py);
        ctx.lineTo(rx, blkY);
        ctx.stroke();
        ctx.fillStyle = p.col;
        ctx.fillRect(rx - 18, blkY, 36, 32);
        ctx.strokeRect(rx - 18, blkY, 36, 32);
        ctx.fillStyle = INK.ink;
        ctx.font = '800 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(sameA ? 'm' : 'F', rx, blkY + 18);

        var arrowLen = lerp(12, sameA ? 34 : (p.R === RA ? 40 : 24), t <= freezeT ? preFrac : 1);
        drawArrow(ctx, rx, blkY + 38, rx, blkY + 38 + arrowLen, p.accent, sameA ? 'a (same)' : 'F', { head: 6.5, labelX: rx + 26, labelY: blkY + 55 });

        ctx.fillStyle = INK.ink;
        ctx.font = '800 11px Inter, system-ui, sans-serif';
        ctx.fillText(formatPhysicsText(p.name), p.x, 26);
        if (isOut && u > 0.08) {
          drawCurvedSpinArc(ctx, p.x, py, p.R + 13, -Math.PI * 0.72, false, p.accent, p.alphaTag);
        }
        ctx.restore();
      });

      drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines, 14, 12, state, scene);
    } else if (subtype === 'paper_rolls') {
      var floorY = H - 36;
      var x1 = W * 0.27, x2 = W * 0.56;
      var y1Top = 58, y2Top = lerp(y1Top, floorY, 1 / 3);
      var u2 = t <= freezeT ? 0 : (t - freezeT) / (1 - freezeT);
      var dropFrac = u2 * u2;
      var rRoll = 22;
      var y1 = lerp(y1Top, floorY - rRoll, dropFrac);
      var y2 = lerp(y2Top, floorY - rRoll, dropFrac);
      var rot2 = dropFrac * 12;

      ctx.save();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(36, floorY, W - 72, 12);
      ctx.strokeRect(36, floorY, W - 72, 12);
      ctx.strokeStyle = INK.ochre;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x2 - rRoll, 42);
      ctx.lineTo(x2 - rRoll, y2);
      ctx.stroke();
      ctx.fillStyle = INK.ink;
      ctx.fillRect(x2 - rRoll - 14, 34, 28, 8);
      ctx.restore();

      [{ x: x1, y: y1, th: 0, col: INK.blueFill, lbl: isOut ? 'Roll 1 (g)' : 'Roll 1 (h₁)' },
       { x: x2, y: y2, th: rot2, col: INK.redFill, lbl: isOut ? 'Roll 2 (⅔g)' : 'Roll 2 (h₂)' }].forEach(function (rl) {
        ctx.save();
        ctx.fillStyle = rl.col;
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(rl.x, rl.y, rRoll, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(rl.x, rl.y);
        ctx.lineTo(rl.x + rRoll * Math.cos(rl.th), rl.y + rRoll * Math.sin(rl.th));
        ctx.stroke();
        ctx.fillStyle = INK.ink;
        ctx.font = '800 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(rl.lbl, rl.x, rl.y - rRoll - 8);
        ctx.restore();
      });

      if (t <= freezeT) {
        var cueLen = lerp(12, 32, preFrac);
        drawArrow(ctx, x1, y1 + rRoll + 4, x1, y1 + rRoll + 4 + cueLen, INK.blue, 'Release', {});
        drawArrow(ctx, x2, y2 + rRoll + 4, x2, y2 + rRoll + 4 + cueLen, INK.red, 'Release', {});
      } else {
        drawArrow(ctx, x1 + rRoll + 12, y1 - 14, x1 + rRoll + 12, y1 + 26, INK.blue, 'F_g', {});
        drawArrow(ctx, x2 + rRoll + 12, y2 - 14, x2 + rRoll + 12, y2 + 22, INK.red, 'F_g', {});
        drawArrow(ctx, x2 - rRoll, y2, x2 - rRoll, y2 - 30, INK.ochre, 'T', {});
      }

      if (isOut) {
        drawMiniGraph(ctx, W - 210, 56, 192, 150, 'v(t) Speed Graph', 'v', 't',
          function (s) { return s * 0.95; }, u2, INK.blue,
          function (s) { return s * 0.63; }, INK.red);
      }
      drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines, 14, 12, state, scene);
    } else if (subtype === 'horiz_pull') {
      var px = W * 0.52, py = 122, R = 48;
      var uH = t <= freezeT ? 0 : (t - freezeT) / (1 - freezeT);
      var dist = uH * uH * 75;
      var rot = dist / R;
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(px, py, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + R * Math.cos(rot), py + R * Math.sin(rot));
      ctx.stroke();
      drawPivotDot(ctx, px, py, 5);

      var blockY = 195 + dist;
      ctx.strokeStyle = INK.ink;
      ctx.beginPath();
      ctx.moveTo(px + R, py);
      ctx.lineTo(px + R, blockY);
      ctx.moveTo(px, py - R);
      ctx.lineTo(px - 140 - dist, py - R);
      ctx.stroke();

      ctx.fillStyle = INK.redFill;
      ctx.fillRect(px + R - 20, blockY, 40, 34);
      ctx.strokeRect(px + R - 20, blockY, 40, 34);
      ctx.fillStyle = INK.ink;
      ctx.font = '800 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Block', px + R, blockY + 20);
      var fPullLen = lerp(24, 52, t <= freezeT ? preFrac : 1);
      drawArrow(ctx, px - 140 - dist, py - R, px - 140 - dist - fPullLen, py - R, INK.red, 'F (pull)', {});
      ctx.restore();
      drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines, 14, 12, state, scene);
    } else {
      var px1 = W * 0.5, py1 = 108;
      var R1 = vCfg.R || 54;
      var uS = t <= freezeT ? 0 : (t - freezeT) / (1 - freezeT);
      var drop = uS * uS * 100;
      var cw = vCfg.cw !== false;
      var thP = (cw ? 1 : -1) * (drop / R1);

      ctx.save();
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(px1, 30);
      ctx.lineTo(px1, py1);
      ctx.stroke();

      ctx.fillStyle = INK.blueFill;
      ctx.beginPath();
      ctx.arc(px1, py1, R1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (subtype === 'dual_rim') {
        ctx.fillStyle = INK.ochreFill;
        ctx.beginPath();
        ctx.arc(px1, py1, R1 * 0.52, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(px1, py1);
      ctx.lineTo(px1 + R1 * Math.cos(thP), py1 + R1 * Math.sin(thP));
      ctx.stroke();
      drawPivotDot(ctx, px1, py1, 5);

      var rxCord = px1 + R1;
      var blkY = cw ? (185 + drop) : (255 - drop);
      ctx.beginPath();
      ctx.moveTo(rxCord, py1);
      ctx.lineTo(rxCord, blkY);
      ctx.stroke();
      ctx.fillStyle = INK.redFill;
      ctx.fillRect(rxCord - 22, blkY, 44, 38);
      ctx.strokeRect(rxCord - 22, blkY, 44, 38);
      ctx.fillStyle = INK.ink;
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(formatPhysicsText(vCfg.massLabel || 'm'), rxCord, blkY + 20);

      if (t <= freezeT) {
        var arrowLenS = lerp(14, 36, preFrac);
        drawArrow(ctx, rxCord, blkY + 42, rxCord, blkY + 42 + arrowLenS, INK.blue, 'Ready', { head: 6.5 });
      }

      if (subtype === 'dual_rim') {
        var lxCord = px1 - R1 * 0.52;
        var lBlkY = 230 - drop * 0.52;
        ctx.beginPath();
        ctx.moveTo(lxCord, py1);
        ctx.lineTo(lxCord, lBlkY);
        ctx.stroke();
        ctx.fillStyle = INK.emeraldFill;
        ctx.fillRect(lxCord - 18, lBlkY, 36, 32);
        ctx.strokeRect(lxCord - 18, lBlkY, 36, 32);
        ctx.fillStyle = INK.ink;
        ctx.fillText('M₂', lxCord, lBlkY + 17);
      }
      ctx.restore();

      drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines, 14, 12, state, scene);
    }

    drawPredictionOverlay(ctx, W, t, freezeT, isOut);
  }

  // =========================================================================
  // TEMPLATE 4: TORQUE_ROD_PIVOT
  // =========================================================================
  function isGravityForceLabel(lbl) {
    return /^(mg|Mg|m_b g|M_s g|m_1 g|m_2 g|m_box g|m_block g|M_blocks g|M_board g|W_teacher|W_student)$/i.test(String(lbl || '').trim());
  }

  function renderTorqueRodPivot(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.35;
    var isOut = state.mode === 'outcome';
    var preFrac = clamp(t / freezeT, 0, 1);
    var pivotFrac = vCfg.pivotFrac != null ? vCfg.pivotFrac : (scene.pivotFrac != null ? scene.pivotFrac : 0.0);
    var rodLen = vCfg.rodLen || scene.rodLen || 300;
    var pivX = W * (pivotFrac < 0.25 ? 0.28 : (pivotFrac > 0.75 ? 0.72 : 0.5));
    var pivY = H * 0.56;
    var tiltSign = vCfg.tiltSign != null ? vCfg.tiltSign : (scene.tiltSign != null ? scene.tiltSign : 0);
    var rodAngle = (vCfg.baseAngleDeg || 0) * Math.PI / 180;

    if (vCfg.springBoard) {
      var u = t <= freezeT ? 0 : (t - freezeT) / (1 - freezeT);
      if (vCfg.oscillate) {
        rodAngle = (t <= freezeT ? 0.26 : 0.26 * Math.cos(u * Math.PI * 2.5));
      } else {
        rodAngle = t <= freezeT ? lerp(-0.22, 0, preFrac) : 0;
      }
      var leftX = pivX - 0.25 * rodLen * Math.cos(rodAngle);
      var leftY = pivY - 0.25 * rodLen * Math.sin(rodAngle);
      var groundY = H - 48;
      ctx.save();
      ctx.fillStyle = INK.trackFill;
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(36, groundY, W - 72, 10);
      ctx.strokeRect(36, groundY, W - 72, 10);
      ctx.restore();
      drawSpring(ctx, leftX, groundY, leftX, leftY, 8, 7, INK.ochre);
    } else if (t > freezeT && tiltSign !== 0) {
      var uT = easeInOut((t - freezeT) / (1 - freezeT));
      rodAngle += -tiltSign * uT * uT * 0.36;
    }

    var xLeft = pivX - pivotFrac * rodLen * Math.cos(rodAngle);
    var yLeft = pivY - pivotFrac * rodLen * Math.sin(rodAngle);
    var xRight = xLeft + rodLen * Math.cos(rodAngle);
    var yRight = yLeft + rodLen * Math.sin(rodAngle);

    if (vCfg.wallCable) {
      ctx.save();
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(xLeft, 45);
      ctx.lineTo(xLeft, yLeft + 90);
      ctx.stroke();
      ctx.strokeStyle = INK.ochre;
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (vCfg.horizontalCable) {
        ctx.moveTo(xLeft, yRight);
        ctx.lineTo(xRight, yRight);
      } else {
        ctx.moveTo(xLeft, yLeft - 95);
        ctx.lineTo(xRight, yRight);
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(xLeft, yLeft);
    ctx.rotate(rodAngle);
    ctx.fillStyle = vCfg.isBlock ? INK.blueFill : '#e2e8f0';
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.2;
    var thick = vCfg.isBlock ? 64 : 16;
    roundRect(ctx, 0, -thick / 2, rodLen, thick, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    var forces = vCfg.forces || scene.forces || [];
    var lenScale = t <= freezeT ? lerp(0.45, 1.0, preFrac) : 1.0;
    forces.forEach(function (f) {
      var frac = f.posFrac != null ? f.posFrac : 1.0;
      var fx = lerp(xLeft, xRight, frac);
      var fy = lerp(yLeft, yRight, frac);
      var isGrav = f.worldFrame || isGravityForceLabel(f.label);
      var angDeg = f.angleDeg != null ? f.angleDeg : -90;
      if (f.sweep && t > freezeT) {
        angDeg = lerp(f.angleDeg, f.sweepEndDeg || -90, (t - freezeT) / (1 - freezeT));
      }
      var fRad = isGrav ? (angDeg * Math.PI) / 180 : (rodAngle + (angDeg * Math.PI) / 180);
      var fLen = clamp((f.mag || 1) * 44 * lenScale, 20, 86);
      if (vCfg.showLeverArm && isOut) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = INK.track;
        ctx.beginPath();
        ctx.moveTo(fx - Math.cos(fRad) * 90, fy - Math.sin(fRad) * 90);
        ctx.lineTo(fx + Math.cos(fRad) * 90, fy + Math.sin(fRad) * 90);
        ctx.stroke();
        ctx.restore();
      }
      drawArrow(ctx, fx, fy, fx + fLen * Math.cos(fRad), fy + fLen * Math.sin(fRad), f.color || INK.red, f.label || 'F', {});
    });

    drawPivotDot(ctx, pivX, pivY, 7, 'Pivot');
    if (state.showCM || vCfg.showCM) {
      drawCMMarker(ctx, (xLeft + xRight) / 2, (yLeft + yRight) / 2, 'CM');
    }

    drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines, 14, 12, state, scene);
    drawPredictionOverlay(ctx, W, t, freezeT, isOut);
  }

  // =========================================================================
  // TEMPLATE 5: INERTIA_MASS_RIG (Includes 6 Dedicated Geometric Primitives!)
  // =========================================================================
  function renderInertiaMassRig(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.32;
    var isOut = state.mode === 'outcome';
    var preFrac = clamp(t / freezeT, 0, 1);
    var subtype = vCfg.subtype || scene.subtype || 'spheres_rod';
    var cx = W * 0.48, cy = H * 0.54;

    if (subtype === 'spoke_wheel') {
      var R = 95;
      ctx.save();
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      var masses = vCfg.masses || [2, 3, 1, 2, 1, 3];
      var tilt = t <= freezeT ? 0 : Math.sin(easeInOut((t - freezeT) / (1 - freezeT)) * Math.PI * 0.5) * 0.32;
      for (var k = 0; k < 6; k++) {
        var ang = (k * Math.PI) / 3 + tilt;
        var sx = cx + R * Math.cos(ang), sy = cy + R * Math.sin(ang);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.fillStyle = masses[k] > 1 ? INK.redFill : INK.blueFill;
        ctx.beginPath();
        ctx.arc(sx, sy, 9 + masses[k] * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK.ink;
        ctx.font = '800 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(masses[k] + 'm', sx, sy + 3);
      }
      drawPivotDot(ctx, cx, cy, 6);
      ctx.restore();
    } else if (subtype === 'sliding_pole') {
      var rSlide = t <= freezeT ? 42 : lerp(42, 128, easeInOut((t - freezeT) / (1 - freezeT)));
      ctx.save();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(cx - 155, cy - 8, 310, 16);
      ctx.strokeRect(cx - 155, cy - 8, 310, 16);
      [-1, 1].forEach(function (sgn) {
        ctx.fillStyle = INK.redFill;
        ctx.fillRect(cx + sgn * rSlide - 18, cy - 22, 36, 44);
        ctx.strokeRect(cx + sgn * rSlide - 18, cy - 22, 36, 44);
        if (t > freezeT) drawArrow(ctx, cx + sgn * rSlide, cy - 30, cx + sgn * (rSlide + 28), cy - 30, INK.red, 'r grows', {});
      });
      drawPivotDot(ctx, cx, cy, 6);
      ctx.restore();
    } else if (subtype === 'composite_AB') {
      var axX = W * 0.24, bxX = W * 0.64, topY = 95, L = 115;
      var angB = t <= freezeT ? 0 : easeInOut((t - freezeT) / (1 - freezeT)) * 0.68;
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(axX, topY + 60, L * 1.4, 12);
      ctx.strokeRect(axX, topY + 60, L * 1.4, 12);
      drawPivotDot(ctx, axX, topY + 66, 5, 'Obj A (2L)');

      ctx.translate(bxX, topY + 50);
      ctx.rotate(angB);
      ctx.fillStyle = INK.redFill;
      ctx.fillRect(0, -6, L, 12);
      ctx.strokeRect(0, -6, L, 12);
      ctx.fillRect(L - 12, 6, 12, L);
      ctx.strokeRect(L - 12, 6, 12, L);
      if (state.showCM || isOut) drawCMMarker(ctx, L * 0.75, L * 0.25, 'CM_B');
      ctx.restore();
      drawPivotDot(ctx, bxX, topY + 50, 6, 'Pivot O (Obj B)');
    } else if (subtype === 'cylinder_axes') {
      // Dedicated Cylinder (L >> R) with 4 candidate axes!
      var cylW = 240, cylH = 54;
      var axFrac = vCfg.axisFrac != null ? vCfg.axisFrac : 0.0;
      var axPx = lerp(cx - cylW / 2, cx + cylW / 2, axFrac);
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.fillRect(cx - cylW / 2, cy - cylH / 2, cylW, cylH);
      ctx.strokeRect(cx - cylW / 2, cy - cylH / 2, cylW, cylH);
      ctx.beginPath();
      ctx.ellipse(cx - cylW / 2, cy, 10, cylH / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + cylW / 2, cy, 10, cylH / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = INK.emerald;
      ctx.beginPath();
      ctx.moveTo(axPx, lerp(cy, 52, preFrac));
      ctx.lineTo(axPx, lerp(cy, H - 52, preFrac));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = INK.emerald;
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(vCfg.axisLabel || 'Rotation Axis', axPx, 42);
      ctx.restore();
    } else if (subtype === 'rod_disk') {
      // Cylindrical rod attached flush to uniform circular disk (APP1 5.4 Q7)
      var diskR = 54, diskCx = cx + 70, rodL = 135;
      ctx.save();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.1;
      ctx.fillRect(diskCx - diskR - rodL, cy - 8, rodL, 16);
      ctx.strokeRect(diskCx - diskR - rodL, cy - 8, rodL, 16);
      ctx.fillStyle = INK.blueFill;
      ctx.beginPath();
      ctx.arc(diskCx, cy, diskR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = INK.emerald;
      ctx.beginPath();
      ctx.moveTo(diskCx - diskR, lerp(cy, 52, preFrac));
      ctx.lineTo(diskCx - diskR, lerp(cy, H - 52, preFrac));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = INK.ink;
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Rod M', diskCx - diskR - rodL / 2, cy - 16);
      ctx.fillText('Disk M', diskCx, cy + 4);
      ctx.restore();
    } else if (subtype === 'square_frame') {
      // 4 rods (or 4 corner spheres) forming square frame of side L about vertical symmetry axis
      var side = 156;
      var sx0 = cx - side / 2, sy0 = cy - side / 2;
      ctx.save();
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = vCfg.cornerSpheres ? 2.0 : 8;
      ctx.strokeRect(sx0, sy0, side, side);
      if (vCfg.cornerSpheres) {
        [[sx0, sy0], [sx0 + side, sy0], [sx0, sy0 + side], [sx0 + side, sy0 + side]].forEach(function (pt) {
          ctx.fillStyle = INK.redFill;
          ctx.beginPath();
          ctx.arc(pt[0], pt[1], 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = INK.ink;
          ctx.font = '800 10.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('m', pt[0], pt[1] + 4);
        });
      }
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = INK.emerald;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, lerp(cy, 44, preFrac));
      ctx.lineTo(cx, lerp(cy, H - 44, preFrac));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = INK.emerald;
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Axis (dist L/2 to sides)', cx, 36);
      ctx.restore();
    } else if (subtype === 'rect_plate') {
      var pw = 230, ph = 110;
      var axX = vCfg.axisFrac != null ? lerp(cx - pw / 2 + 12, cx + pw / 2 - 12, vCfg.axisFrac) : cx;
      var axY = vCfg.axisYFrac != null ? lerp(cy - ph / 2 + 12, cy + ph / 2 - 12, vCfg.axisYFrac) : cy;
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.fillRect(cx - pw / 2, cy - ph / 2, pw, ph);
      ctx.strokeRect(cx - pw / 2, cy - ph / 2, pw, ph);
      drawCMMarker(ctx, cx, cy, 'CM');
      drawPivotDot(ctx, axX, axY, 7, vCfg.axisLabel || 'Axis');
      if (Math.abs(axX - cx) > 6 || Math.abs(axY - cy) > 6) {
        drawArrow(ctx, cx, cy, lerp(cx, axX, preFrac), lerp(cy, axY, preFrac), INK.red, 'd', { head: 6 });
      }
      ctx.restore();
    } else if (subtype === 'hanging_pendulums') {
      // Three equal-mass objects X, Y, Z hanging from top pivots (APPC PC Q13)
      var topPivY = 82, bodyH = 148;
      var swing = t <= freezeT ? 0 : Math.sin(easeInOut((t - freezeT) / (1 - freezeT)) * Math.PI * 0.5) * 0.22;
      [
        { x: W * 0.25, label: 'Obj X', cmFrac: 0.5, bulbTop: false, bulbBot: false, col: INK.blueFill },
        { x: W * 0.50, label: 'Obj Y', cmFrac: 0.26, bulbTop: true, bulbBot: false, col: INK.emeraldFill },
        { x: W * 0.75, label: 'Obj Z', cmFrac: 0.78, bulbTop: false, bulbBot: true, col: INK.redFill }
      ].forEach(function (ob) {
        ctx.save();
        ctx.translate(ob.x, topPivY);
        ctx.rotate(swing);
        ctx.fillStyle = ob.col;
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2;
        ctx.fillRect(-10, 0, 20, bodyH);
        ctx.strokeRect(-10, 0, 20, bodyH);
        if (ob.bulbTop) {
          ctx.beginPath(); ctx.arc(0, 32, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        if (ob.bulbBot) {
          ctx.beginPath(); ctx.arc(0, bodyH - 22, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        drawCMMarker(ctx, 0, bodyH * ob.cmFrac, 'CM');
        ctx.fillStyle = INK.ink;
        ctx.font = '800 11px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ob.label, 0, bodyH + 22);
        ctx.restore();
        drawPivotDot(ctx, ob.x, topPivY, 5);
      });
    } else if (subtype === 'hanging_cone') {
      // Non-uniform narrow cone hanging point-up from tip pivot at x=0 (APPC 5.4 Q3)
      var tipY = 74, baseY = H - 54;
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, tipY);
      ctx.lineTo(cx - 58, baseY);
      ctx.lineTo(cx + 58, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Slice element dm at distance x
      var sliceY = lerp(tipY + 30, baseY - 24, preFrac);
      var halfW = ((sliceY - tipY) / (baseY - tipY)) * 58;
      ctx.fillStyle = INK.ochreFill;
      ctx.strokeStyle = INK.ochre;
      ctx.fillRect(cx - halfW, sliceY, halfW * 2, 10);
      ctx.strokeRect(cx - halfW, sliceY, halfW * 2, 10);
      ctx.fillStyle = INK.ochre;
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.fillText('slice dm at x', cx + halfW + 52, sliceY + 8);
      drawPivotDot(ctx, cx, tipY, 6, 'Tip Pivot (x=0)');
      ctx.restore();
    } else {
      var rodW = 280;
      var axisFrac = vCfg.axisFrac != null ? vCfg.axisFrac : 0.5;
      var axPx = lerp(cx - rodW / 2, cx + rodW / 2, axisFrac);
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = INK.emerald;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(axPx, lerp(cy, 48, preFrac));
      ctx.lineTo(axPx, lerp(cy, H - 52, preFrac));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = INK.emerald;
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(formatPhysicsText(vCfg.axisLabel || 'Rotation Axis'), axPx, 40);

      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2;
      ctx.fillRect(cx - rodW / 2, cy - 6, rodW, 12);
      ctx.strokeRect(cx - rodW / 2, cy - 6, rodW, 12);

      var nodes = vCfg.nodes || scene.nodes || [{ pos: 0, m: 'm' }, { pos: 1, m: '2m' }];
      nodes.forEach(function (nd, idx) {
        var nx = lerp(cx - rodW / 2, cx + rodW / 2, nd.pos);
        var radN = clamp(14 + (nd.size || 1) * 5, 14, 28);
        ctx.fillStyle = idx % 2 === 0 ? INK.blueFill : INK.redFill;
        ctx.beginPath();
        ctx.arc(nx, cy, radN, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK.ink;
        ctx.font = '800 11px "JetBrains Mono", monospace';
        ctx.fillText(formatPhysicsText(nd.m || 'm'), nx, cy + 4);
        if (Math.abs(nx - axPx) > 22) {
          var rxTarget = lerp(axPx, nx, preFrac);
          drawArrow(ctx, axPx, cy + 36 + idx * 14, rxTarget, cy + 36 + idx * 14, INK.emerald, 'r', { head: 5.5, width: 1.5 });
        }
      });

      if (state.showCM) drawCMMarker(ctx, cx, cy, 'CM');
      ctx.restore();
    }

    drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines, 14, 12, state, scene);
    drawPredictionOverlay(ctx, W, t, freezeT, isOut);
  }

  // =========================================================================
  // TEMPLATE 6: TURNTABLE_ROD_SPRING
  // =========================================================================
  function renderTurntableRodSpring(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.30;
    var isOut = state.mode === 'outcome';
    var cx = W * 0.45, cy = H * 0.54;
    var Rplat = 128;
    var dPx = Rplat / 2;

    var preFrac = clamp(t / freezeT, 0, 1);
    var rotAng, ext;
    if (vCfg.isFbdTop) {
      rotAng = -Math.PI / 2;
      ext = dPx;
    } else if (t <= freezeT) {
      rotAng = -Math.PI / 2 - 0.5 * preFrac * preFrac * 2.2;
      ext = lerp(dPx * 0.5, dPx, preFrac * preFrac);
    } else {
      rotAng = -Math.PI / 2 - 1.1 - (t - freezeT) * 6.5;
      ext = dPx;
    }

    ctx.save();
    ctx.fillStyle = INK.blueFill;
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, Rplat, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    var rEndX = cx + dPx * Math.cos(rotAng), rEndY = cy + dPx * Math.sin(rotAng);
    var blkDist = dPx + ext;
    var bx = cx + blkDist * Math.cos(rotAng), by = cy + blkDist * Math.sin(rotAng);

    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(rEndX, rEndY);
    ctx.stroke();

    drawSpring(ctx, rEndX, rEndY, bx, by, 6, 5, INK.ochre);
    ctx.fillStyle = INK.redFill;
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, by, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawPivotDot(ctx, cx, cy, 5);
    drawCurvedSpinArc(ctx, cx, cy, Rplat + 14, -Math.PI * 0.85, true, INK.emerald, vCfg.isFbdTop ? 'ω = const' : (t <= freezeT ? 'Spinning up' : 'ω = const'));
    if (isOut || vCfg.isFbdTop) {
      drawArrow(ctx, bx, by, lerp(bx, cx, 0.45), lerp(by, cy, 0.45), INK.red, isOut ? 'F_s = mω²(2d)' : 'F_s', {});
    }
    ctx.restore();

    drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines, 14, 12, state, scene);
    drawPredictionOverlay(ctx, W, t, freezeT, isOut);
  }

  var RENDERERS = {
    spinning_disk_points: renderSpinningDiskPoints,
    belt_gears_rolling: renderBeltGearsRolling,
    pulley_hanging_block: renderPulleyHangingBlock,
    torque_rod_pivot: renderTorqueRodPivot,
    inertia_mass_rig: renderInertiaMassRig,
    turntable_rod_spring: renderTurntableRodSpring
  };

  // Dynamic Registry populated by per-unit data packs (data/scenes/unit5.js, etc.)
  var SCENE_CATALOG = {};

  function registerUnitScenes(entries) {
    if (!entries || typeof entries !== 'object') return 0;
    var n = 0;
    Object.keys(entries).forEach(function (k) {
      if (entries[k]) {
        SCENE_CATALOG[k] = entries[k];
        n++;
      }
    });
    return n;
  }

  // =========================================================================
  // MODAL DOM + PLAYBACK + KEYBOARD SHORTCUTS + TEACHER STEPPER
  // =========================================================================

  var modalEl = null;
  var canvasEl = null;
  var rafId = null;
  var keyListenerAttached = false;
  var activeState = {
    questionId: null,
    scene: null,
    mode: 'outcome',
    allowModeToggle: false,
    sequence: null,
    seqIndex: -1,
    playing: true,
    t: 0,
    speed: 1,
    showCM: false,
    variantIndex: 0,
    lastTs: 0,
    onClose: null
  };

  function ensureModalStyles() {
    if (document.getElementById('inkworks-animator-styles')) return;
    var st = document.createElement('style');
    st.id = 'inkworks-animator-styles';
    st.textContent = [
      '#ink-anim-backdrop { position: fixed; inset: 0; z-index: 99990; background: rgba(2, 6, 23, 0.82); backdrop-filter: blur(6px); display: none; align-items: center; justify-content: center; padding: 14px; }',
      '#ink-anim-backdrop.open { display: flex; }',
      '#ink-anim-dialog { width: 100%; max-width: 820px; max-height: 94vh; overflow-y: auto; background: #0f172a; border: 1px solid #334155; border-radius: 18px; box-shadow: 0 25px 60px rgba(0,0,0,0.65); color: #e2e8f0; font-family: Inter, system-ui, sans-serif; }',
      '#ink-anim-canvas { width: 100%; height: min(350px, 46vh); min-height: 230px; display: block; border-radius: 10px; }',
      '.ink-btn { border: 1px solid #334155; background: #1e293b; color: #e2e8f0; border-radius: 9px; padding: 6px 11px; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.15s; }',
      '.ink-btn:hover:not(:disabled) { border-color: #38bdf8; color: #fff; }',
      '.ink-btn.active { background: #0284c7; border-color: #38bdf8; color: #fff; }',
      '.ink-btn:disabled { opacity: 0.4; cursor: not-allowed; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function applyModeToModalUI() {
    if (!modalEl || !activeState.scene) return;
    var scene = activeState.scene;
    var pill = document.getElementById('ink-anim-mode-pill');
    var takeawayEl = document.getElementById('ink-anim-takeaway');
    var stageAfterBtn = document.getElementById('ink-stage-after');
    var scrub = document.getElementById('ink-anim-scrubber');
    var swWrap = document.getElementById('ink-anim-teacher-switch');
    var swSetup = document.getElementById('ink-sw-setup');
    var swFull = document.getElementById('ink-sw-full');
    var seqNav = document.getElementById('ink-anim-seq-nav');
    var seqLbl = document.getElementById('ink-seq-label');
    var seqPrev = document.getElementById('ink-seq-prev');
    var seqNext = document.getElementById('ink-seq-next');

    if (swWrap) {
      swWrap.style.display = activeState.allowModeToggle ? 'inline-flex' : 'none';
      if (swSetup) swSetup.classList.toggle('active', activeState.mode === 'setup');
      if (swFull) swFull.classList.toggle('active', activeState.mode === 'outcome');
    }

    var hasSeq = activeState.allowModeToggle && Array.isArray(activeState.sequence) && activeState.sequence.length > 1;
    if (seqNav) {
      seqNav.style.display = hasSeq ? 'inline-flex' : 'none';
      if (hasSeq) {
        if (seqLbl) seqLbl.textContent = (activeState.seqIndex + 1) + ' / ' + activeState.sequence.length;
        if (seqPrev) seqPrev.disabled = activeState.seqIndex <= 0;
        if (seqNext) seqNext.disabled = activeState.seqIndex >= activeState.sequence.length - 1;
      }
    }

    if (activeState.mode === 'setup') {
      pill.textContent = 'Setup Scaffolding';
      pill.style.background = 'rgba(217,142,4,0.22)';
      pill.style.color = '#fcd34d';
      pill.style.border = '1px solid rgba(217,142,4,0.5)';
      stageAfterBtn.disabled = true;
      scrub.max = Math.round((scene.freezeT || 0.35) * 1000);
      var obsHtml = '<strong style="color:#fcd34d;">Observe Setup:</strong> ' + formatPhysicsText(scene.setupHint || 'Watch initial physical setup carefully.');
      if (!activeState.allowModeToggle) {
        obsHtml += '<div style="margin-top:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:7px;border-top:1px solid #1e293b;">' +
          '<span style="color:#94a3b8;font-size:11.5px;">Pick &amp; check your answer (or submit) on the question card to unlock Full Simulation.</span>' +
          '<button type="button" id="ink-anim-answer-btn" class="ink-btn" style="background:#b45309;border-color:#f59e0b;color:#fff;">✓ Back to Answer Question</button>' +
          '</div>';
      }
      takeawayEl.innerHTML = obsHtml;
      var ansBtn = document.getElementById('ink-anim-answer-btn');
      if (ansBtn) ansBtn.addEventListener('click', closeModal);
    } else {
      pill.textContent = 'Full Physics Simulation';
      pill.style.background = 'rgba(11,135,112,0.22)';
      pill.style.color = '#5eead4';
      pill.style.border = '1px solid rgba(11,135,112,0.5)';
      stageAfterBtn.disabled = false;
      scrub.max = 1000;
      takeawayEl.innerHTML = '<strong style="color:#5eead4;">Physics Takeaway:</strong> ' + formatPhysicsText(scene.outcomeNote || '');
    }
    syncPlayButton();
    renderVariantButtons();
  }

  function stepSequence(delta) {
    if (!Array.isArray(activeState.sequence)) return;
    var nextIdx = activeState.seqIndex + delta;
    if (nextIdx < 0 || nextIdx >= activeState.sequence.length) return;
    openModal(activeState.sequence[nextIdx], activeState.mode, {
      allowModeToggle: activeState.allowModeToggle,
      sequence: activeState.sequence,
      onClose: activeState.onClose
    });
  }

  function handleModalKeydown(e) {
    if (!modalEl || !modalEl.classList.contains('open')) return;
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' && e.target.id !== 'ink-anim-scrubber') return;
    if (tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
    } else if (e.key === ' ') {
      e.preventDefault();
      if (activeState.mode === 'setup' && activeState.t >= ((activeState.scene && activeState.scene.freezeT) || 0.35)) {
        activeState.t = 0;
      }
      activeState.playing = !activeState.playing;
      syncPlayButton();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      var maxT = activeState.mode === 'setup' ? ((activeState.scene && activeState.scene.freezeT) || 0.35) : 1;
      activeState.playing = false;
      activeState.t = clamp(activeState.t + (e.key === 'ArrowRight' ? 0.05 : -0.05), 0, maxT);
      syncPlayButton();
      drawFrame();
    }
  }

  function ensureModalDOM() {
    if (!keyListenerAttached && typeof document !== 'undefined') {
      document.addEventListener('keydown', handleModalKeydown);
      keyListenerAttached = true;
    }
    if (modalEl) return;
    ensureModalStyles();
    modalEl = document.createElement('div');
    modalEl.id = 'ink-anim-backdrop';
    modalEl.innerHTML = [
      '<div id="ink-anim-dialog" role="dialog" aria-modal="true">',
      '  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-bottom:1px solid #1e293b;background:#090d16;flex-wrap:wrap;">',
      '    <div>',
      '      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">',
      '        <span id="ink-anim-mode-pill" style="font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.06em;padding:2px 8px;border-radius:999px;"></span>',
      '        <span id="ink-anim-subtitle" style="font-size:11px;color:#94a3b8;font-weight:700;"></span>',
      '      </div>',
      '      <h3 id="ink-anim-title" style="margin:3px 0 0;font-size:16px;font-weight:900;color:#f8fafc;"></h3>',
      '    </div>',
      '    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">',
      '      <div id="ink-anim-seq-nav" style="display:none;align-items:center;gap:4px;background:#0f172a;border:1px solid #334155;border-radius:10px;padding:2px;">',
      '        <button type="button" id="ink-seq-prev" class="ink-btn" style="padding:4px 8px;font-size:11px;border:none;">← Prev</button>',
      '        <span id="ink-seq-label" style="font-size:11px;font-weight:800;font-family:monospace;padding:0 6px;color:#cbd5e1;">1 / 1</span>',
      '        <button type="button" id="ink-seq-next" class="ink-btn" style="padding:4px 8px;font-size:11px;border:none;">Next →</button>',
      '      </div>',
      '      <div id="ink-anim-teacher-switch" style="display:none;background:#0f172a;border:1px solid #334155;border-radius:10px;padding:2px;gap:2px;">',
      '        <button type="button" id="ink-sw-setup" class="ink-btn" style="padding:4px 9px;font-size:11px;border:none;">Setup</button>',
      '        <button type="button" id="ink-sw-full" class="ink-btn" style="padding:4px 9px;font-size:11px;border:none;">▶ Full Sim</button>',
      '      </div>',
      '      <button type="button" id="ink-anim-close" class="ink-btn" style="padding:6px 12px;">✕ Close</button>',
      '    </div>',
      '  </div>',
      '  <div id="ink-anim-variants" style="display:none;flex-wrap:wrap;gap:6px;padding:8px 16px;background:#0f172a;border-bottom:1px solid #1e293b;"></div>',
      '  <div style="padding:12px 16px;background:#0b1120;">',
      '    <canvas id="ink-anim-canvas"></canvas>',
      '  </div>',
      '  <div style="padding:10px 16px;background:#090d16;border-top:1px solid #1e293b;display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:space-between;">',
      '    <div style="display:flex;align-items:center;gap:6px;">',
      '      <button type="button" id="ink-anim-play" class="ink-btn active">⏸ Pause</button>',
      '      <button type="button" id="ink-anim-reset" class="ink-btn">↺ Reset</button>',
      '      <button type="button" id="ink-stage-setup" class="ink-btn">Setup</button>',
      '      <button type="button" id="ink-stage-impact" class="ink-btn">Event</button>',
      '      <button type="button" id="ink-stage-after" class="ink-btn">After</button>',
      '    </div>',
      '    <div style="display:flex;align-items:center;gap:6px;">',
      '      <button type="button" class="ink-btn ink-spd" data-spd="0.25">0.25×</button>',
      '      <button type="button" class="ink-btn ink-spd" data-spd="0.5">0.5×</button>',
      '      <button type="button" class="ink-btn ink-spd active" data-spd="1">1×</button>',
      '      <button type="button" id="ink-anim-cm" class="ink-btn">◎ Vectors / CM</button>',
      '    </div>',
      '  </div>',
      '  <div style="padding:6px 16px 10px;background:#090d16;display:flex;align-items:center;gap:10px;">',
      '    <input type="range" id="ink-anim-scrubber" min="0" max="1000" value="0" style="flex:1;accent-color:#38bdf8;cursor:pointer;">',
      '    <span id="ink-anim-treadout" style="font-size:11px;font-family:monospace;color:#94a3b8;width:54px;text-align:right;">0%</span>',
      '  </div>',
      '  <div id="ink-anim-takeaway" style="padding:10px 16px;background:#0f172a;border-top:1px solid #1e293b;font-size:12px;line-height:1.45;color:#cbd5e1;"></div>',
      '</div>'
    ].join('');
    document.body.appendChild(modalEl);

    canvasEl = document.getElementById('ink-anim-canvas');
    document.getElementById('ink-anim-close').addEventListener('click', closeModal);
    document.getElementById('ink-seq-prev').addEventListener('click', function () { stepSequence(-1); });
    document.getElementById('ink-seq-next').addEventListener('click', function () { stepSequence(1); });
    document.getElementById('ink-sw-setup').addEventListener('click', function () {
      if (!activeState.allowModeToggle) return;
      activeState.mode = 'setup';
      activeState.t = 0;
      activeState.playing = true;
      applyModeToModalUI();
      drawFrame();
    });
    document.getElementById('ink-sw-full').addEventListener('click', function () {
      if (!activeState.allowModeToggle) return;
      activeState.mode = 'outcome';
      activeState.t = 0;
      activeState.playing = true;
      applyModeToModalUI();
      drawFrame();
    });
    modalEl.addEventListener('click', function (e) {
      if (e.target === modalEl) closeModal();
    });
    document.getElementById('ink-anim-play').addEventListener('click', function () {
      if (activeState.mode === 'setup' && activeState.t >= ((activeState.scene && activeState.scene.freezeT) || 0.35)) {
        activeState.t = 0;
      }
      activeState.playing = !activeState.playing;
      syncPlayButton();
    });
    document.getElementById('ink-anim-reset').addEventListener('click', function () {
      activeState.t = 0;
      activeState.playing = true;
      syncPlayButton();
      drawFrame();
    });
    document.getElementById('ink-stage-setup').addEventListener('click', function () {
      activeState.t = 0.05;
      activeState.playing = false;
      syncPlayButton();
      drawFrame();
    });
    document.getElementById('ink-stage-impact').addEventListener('click', function () {
      var freezeT = (activeState.scene && activeState.scene.freezeT) || 0.35;
      activeState.t = freezeT;
      activeState.playing = false;
      syncPlayButton();
      drawFrame();
    });
    document.getElementById('ink-stage-after').addEventListener('click', function () {
      if (activeState.mode === 'setup') return;
      activeState.t = 0.85;
      activeState.playing = false;
      syncPlayButton();
      drawFrame();
    });
    Array.prototype.forEach.call(modalEl.querySelectorAll('.ink-spd'), function (btn) {
      btn.addEventListener('click', function () {
        activeState.speed = parseFloat(btn.getAttribute('data-spd')) || 1;
        Array.prototype.forEach.call(modalEl.querySelectorAll('.ink-spd'), function (b) {
          b.classList.toggle('active', b === btn);
        });
      });
    });
    document.getElementById('ink-anim-cm').addEventListener('click', function () {
      activeState.showCM = !activeState.showCM;
      document.getElementById('ink-anim-cm').classList.toggle('active', activeState.showCM);
      drawFrame();
    });
    document.getElementById('ink-anim-scrubber').addEventListener('input', function (e) {
      var raw = (parseInt(e.target.value, 10) || 0) / 1000;
      var maxT = activeState.mode === 'setup' ? ((activeState.scene && activeState.scene.freezeT) || 0.35) : 1;
      activeState.t = Math.min(raw, maxT);
      activeState.playing = false;
      syncPlayButton();
      drawFrame();
    });
  }

  function syncPlayButton() {
    var btn = document.getElementById('ink-anim-play');
    if (!btn) return;
    btn.textContent = activeState.playing ? '⏸ Pause' : '▶ Play';
    btn.classList.toggle('active', activeState.playing);
  }

  function renderVariantButtons() {
    var box = document.getElementById('ink-anim-variants');
    if (!box) return;
    var variants = activeState.scene && activeState.scene.variants;
    if (!variants || !variants.length || activeState.mode === 'setup') {
      box.style.display = 'none';
      box.innerHTML = '';
      return;
    }
    box.style.display = 'flex';
    box.innerHTML = '';
    variants.forEach(function (v, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ink-btn' + (idx === activeState.variantIndex ? ' active' : '');
      b.textContent = formatPhysicsText(v.label || ('Case ' + (idx + 1)));
      b.addEventListener('click', function () {
        activeState.variantIndex = idx;
        activeState.t = 0;
        activeState.playing = true;
        syncPlayButton();
        renderVariantButtons();
        drawFrame();
      });
      box.appendChild(b);
    });
  }

  function drawFrame() {
    if (!canvasEl || !activeState.scene) return;
    var dpr = global.devicePixelRatio || 1;
    var rect = canvasEl.getBoundingClientRect();
    var cssW = Math.max(320, Math.round(rect.width || 760));
    var cssH = Math.max(230, Math.round(rect.height || 330));
    if (canvasEl.width !== cssW * dpr || canvasEl.height !== cssH * dpr) {
      canvasEl.width = cssW * dpr;
      canvasEl.height = cssH * dpr;
    }
    var ctx = canvasEl.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var fn = RENDERERS[activeState.scene.template] || renderSpinningDiskPoints;
    fn(ctx, cssW, cssH, activeState.scene, activeState.t, activeState);

    var scrub = document.getElementById('ink-anim-scrubber');
    var readout = document.getElementById('ink-anim-treadout');
    if (scrub) scrub.value = Math.round(activeState.t * 1000);
    if (readout) readout.textContent = Math.round(activeState.t * 100) + '%';
  }

  function loop(ts) {
    if (!modalEl || !modalEl.classList.contains('open')) return;
    if (!activeState.lastTs) activeState.lastTs = ts;
    var dt = Math.min(0.05, (ts - activeState.lastTs) / 1000);
    activeState.lastTs = ts;

    if (activeState.playing && activeState.scene) {
      var durationSec = 4.5 / (activeState.speed || 1);
      var maxT = activeState.mode === 'setup' ? (activeState.scene.freezeT || 0.35) : 1.0;
      activeState.t += dt / durationSec;
      if (activeState.t >= maxT) {
        activeState.t = maxT;
        if (activeState.mode === 'setup') {
          activeState.playing = false;
          syncPlayButton();
        } else {
          activeState.t = 0;
        }
      }
      drawFrame();
    }
    rafId = global.requestAnimationFrame(loop);
  }

  function hasScene(questionId) {
    return !!(questionId && SCENE_CATALOG[questionId]);
  }

  function getSceneMeta(questionId) {
    var sc = SCENE_CATALOG[questionId];
    if (!sc) return null;
    return {
      title: sc.title,
      subtitle: sc.subtitle,
      template: sc.template,
      variants: sc.variants ? sc.variants.length : 1
    };
  }

  function openModal(questionId, mode, opts) {
    var scene = SCENE_CATALOG[questionId];
    if (!scene) return false;
    ensureModalDOM();

    activeState.questionId = questionId;
    activeState.scene = scene;
    activeState.mode = mode === 'setup' ? 'setup' : 'outcome';
    activeState.allowModeToggle = Boolean(opts && opts.allowModeToggle);
    activeState.sequence = (opts && Array.isArray(opts.sequence)) ? opts.sequence.filter(function (id) { return !!SCENE_CATALOG[id]; }) : null;
    activeState.seqIndex = activeState.sequence ? activeState.sequence.indexOf(questionId) : -1;
    activeState.t = 0;
    activeState.playing = true;
    activeState.variantIndex = 0;
    activeState.lastTs = 0;
    activeState.onClose = (opts && typeof opts.onClose === 'function') ? opts.onClose : null;

    document.getElementById('ink-anim-title').textContent = formatPhysicsText(scene.title);
    document.getElementById('ink-anim-subtitle').textContent = formatPhysicsText(scene.subtitle);
    applyModeToModalUI();

    modalEl.classList.add('open');
    if (rafId) global.cancelAnimationFrame(rafId);
    drawFrame();
    rafId = global.requestAnimationFrame(loop);
    return true;
  }

  function closeModal() {
    if (rafId) {
      global.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (modalEl) modalEl.classList.remove('open');
    if (activeState.onClose) {
      var cb = activeState.onClose;
      activeState.onClose = null;
      cb();
    }
  }

  global.PhysicsSceneAnimator = {
    INK: INK,
    registerUnitScenes: registerUnitScenes,
    formatPhysicsText: formatPhysicsText,
    hasScene: hasScene,
    getSceneMeta: getSceneMeta,
    openModal: openModal,
    closeModal: closeModal,
    _catalog: SCENE_CATALOG,
    _renderers: RENDERERS
  };
})(typeof window !== 'undefined' ? window : globalThis);
