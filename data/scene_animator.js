/**
 * VectorSelect Interactive Concept Labs — 6 Auto-Fitted Physics Simulators
 * Non-question-specific neutral parameters for before-answer exploration (0 formula leaks)
 * and after-answer quantitative verification across APP1 & APPC.
 * Unit packs register curated mappings via window.PhysicsSceneAnimator.registerUnitScenes({...}).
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

  var MAX_SIM_TIME = 4.0;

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

  // Liang-Barsky segment clip so extended lines-of-action never exit canvas bounds
  function clipLineToBox(x1, y1, x2, y2, xmin, ymin, xmax, ymax) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var t0 = 0, t1 = 1;
    var p = [-dx, dx, -dy, dy];
    var q = [x1 - xmin, xmax - x1, y1 - ymin, ymax - y1];
    for (var i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-9) {
        if (q[i] < 0) return null;
      } else {
        var r = q[i] / p[i];
        if (p[i] < 0) {
          if (r > t1) return null;
          if (r > t0) t0 = r;
        } else {
          if (r < t0) return null;
          if (r < t1) t1 = r;
        }
      }
    }
    return {
      x1: x1 + t0 * dx,
      y1: y1 + t0 * dy,
      x2: x1 + t1 * dx,
      y2: y1 + t1 * dy
    };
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
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, label, opts) {
    opts = opts || {};
    var W = opts.W || 760;
    var H = opts.H || 350;
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy);
    if (len < 3) return;
    var head = opts.head || 8;
    var ux = dx / len;
    var uy = dy / len;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = opts.width || 2.3;
    ctx.lineCap = 'round';
    if (opts.dashed) ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * ux - head * 0.45 * uy, y2 - head * uy + head * 0.45 * ux);
    ctx.lineTo(x2 - head * ux + head * 0.45 * uy, y2 - head * uy - head * 0.45 * ux);
    ctx.closePath();
    ctx.fill();
    if (label) {
      ctx.font = opts.font || '800 10.5px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var rawLx = opts.labelX != null ? opts.labelX : (x1 + dx * 0.55 - uy * 12);
      var rawLy = opts.labelY != null ? opts.labelY : (y1 + dy * 0.55 + ux * 12);
      var lx = clamp(rawLx, 26, W - 26);
      var ly = clamp(rawLy, 14, H - 12);
      ctx.fillText(formatPhysicsText(label), lx, ly);
    }
    ctx.restore();
  }

  function drawCurvedSpinArc(ctx, cx, cy, r, startAngle, ccw, color, label, W, H) {
    W = W || 760;
    H = H || 350;
    var sweep = ccw ? -Math.PI * 0.45 : Math.PI * 0.45;
    var endAngle = startAngle + sweep;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, startAngle, endAngle, ccw);
    ctx.stroke();
    var ex = cx + r * Math.cos(endAngle);
    var ey = cy + r * Math.sin(endAngle);
    var tx = ccw ? Math.sin(endAngle) : -Math.sin(endAngle);
    var ty = ccw ? -Math.cos(endAngle) : Math.cos(endAngle);
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - 7 * tx - 3.8 * ty, ey - 7 * ty + 3.8 * tx);
    ctx.lineTo(ex - 7 * tx + 3.8 * ty, ey - 7 * ty - 3.8 * tx);
    ctx.closePath();
    ctx.fill();
    if (label) {
      var midA = startAngle + sweep * 0.5;
      var lx = clamp(cx + (r + 12) * Math.cos(midA), 26, W - 26);
      var ly = clamp(cy + (r + 12) * Math.sin(midA), 14, H - 12);
      ctx.font = '800 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatPhysicsText(label), lx, ly);
    }
    ctx.restore();
  }

  function drawPivotDot(ctx, x, y, r) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x, y, r || 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK.ink;
    ctx.beginPath();
    ctx.arc(x, y, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSpring(ctx, x1, y1, x2, y2, coils, amp, color) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy) || 1;
    var ux = dx / len;
    var uy = dy / len;
    var nx = -uy;
    var ny = ux;
    ctx.save();
    ctx.strokeStyle = color || INK.ochre;
    ctx.lineWidth = 2.1;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    var lead = Math.min(10, len * 0.16);
    ctx.lineTo(x1 + ux * lead, y1 + uy * lead);
    var usable = Math.max(8, len - 2 * lead);
    for (var i = 0; i < coils; i++) {
      var frac1 = (i + 0.25) / coils;
      var frac2 = (i + 0.75) / coils;
      var sign = i % 2 === 0 ? 1 : -1;
      ctx.lineTo(x1 + ux * (lead + frac1 * usable) + nx * amp * sign, y1 + uy * (lead + frac1 * usable) + ny * amp * sign);
      ctx.lineTo(x1 + ux * (lead + frac2 * usable) - nx * amp * sign, y1 + uy * (lead + frac2 * usable) - ny * amp * sign);
    }
    ctx.lineTo(x2 - ux * lead, y2 - uy * lead);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawStageBadge(ctx, W, state) {
    var isOut = state && state.mode === 'outcome';
    var pillText = isOut ? 'INTERACTIVE SIM' : 'EXPLORE PARAMETERS';
    ctx.save();
    ctx.font = '800 10px Inter, system-ui, sans-serif';
    var tw = Math.max(96, ctx.measureText(pillText).width + 20);
    var px = W - tw - 12;
    var py = 10;
    roundRect(ctx, px, py, tw, 22, 11);
    ctx.fillStyle = isOut ? 'rgba(11, 135, 112, 0.92)' : 'rgba(180, 83, 9, 0.92)';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, px + tw / 2, py + 11.5);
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

  // Strictly suppressed in 'setup' (Explore Concept) mode so unlearned formulas NEVER leak!
  function drawReadoutHUD(ctx, lines, x, y, state, scene, W, H) {
    if (!state || state.mode !== 'outcome') return;
    var formatted = filterHudForTopic(scene, lines);
    if (!formatted.length) return;
    W = W || 760;
    H = H || 350;
    ctx.save();
    ctx.font = '700 10.5px "JetBrains Mono", monospace';
    var maxW = 140;
    formatted.forEach(function (l) {
      maxW = Math.max(maxW, ctx.measureText(l.text).width + 18);
    });
    maxW = Math.min(maxW, W - x - 14);
    var rowH = 15.5;
    var h = formatted.length * rowH + 10;
    var boxX = clamp(x, 8, W - maxW - 8);
    var boxY = clamp(y, 8, H - h - 8);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.93)';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.2;
    roundRect(ctx, boxX, boxY, maxW, h, 7);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    formatted.forEach(function (l, idx) {
      ctx.fillStyle = l.color || INK.ink;
      ctx.fillText(l.text, boxX + 9, boxY + 12 + idx * rowH);
    });
    ctx.restore();
  }

  // ============================================================================
  // LAB RENDERERS (All 6 Real-Physics Interactive Parameter Sandboxes)
  // ============================================================================

  // LAB 1: Spinning Disk & v = ωr Kinematics Explorer
  function renderDiskKinematics(ctx, W, H, scene, simTime, state) {
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state);
    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var w0 = Number(p.w0 != null ? p.w0 : 2.0);
    var alpha = Number(p.alpha != null ? p.alpha : 1.0);
    var rFrac = clamp(Number(p.rFrac != null ? p.rFrac : 0.75), 0.25, 0.95);
    var u = clamp(simTime, 0, MAX_SIM_TIME);

    var omega = w0 + alpha * u;
    var theta = w0 * u + 0.5 * alpha * u * u;

    var R = Math.min(H * 0.255, W * 0.135);
    var cx = W * 0.235;
    var cy = H * 0.565;

    ctx.save();
    ctx.fillStyle = INK.blueFill;
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Spokes
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.4;
    for (var s = 0; s < 6; s++) {
      var sa = theta + (s * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + R * Math.cos(sa), cy + R * Math.sin(sa));
      ctx.stroke();
    }
    // Primary reference spoke
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + R * Math.cos(theta), cy + R * Math.sin(theta));
    ctx.stroke();

    // Fixed reference point A (0.38 R) vs adjustable point P (rFrac * R)
    var rA = R * 0.38;
    var ax = cx + rA * Math.cos(theta);
    var ay = cy + rA * Math.sin(theta);
    ctx.fillStyle = INK.ochre;
    ctx.beginPath();
    ctx.arc(ax, ay, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK.ink;
    ctx.font = '800 10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('A', clamp(ax, 18, W - 18), clamp(ay - 10, 14, H - 10));

    var rP = R * rFrac;
    var px = cx + rP * Math.cos(theta);
    var py = cy + rP * Math.sin(theta);
    ctx.fillStyle = INK.red;
    ctx.beginPath();
    ctx.arc(px, py, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK.ink;
    ctx.fillText('P', clamp(px + Math.cos(theta) * 12, 18, W - 18), clamp(py + Math.sin(theta) * 12, 14, H - 10));

    drawPivotDot(ctx, cx, cy, 5);

    // Strictly bounded vectors on Point P
    if (state.showVectors) {
      var vMax = Math.min(28, R * 0.38);
      if (Math.abs(omega) > 0.08) {
        var vSign = omega >= 0 ? 1 : -1;
        var vLen = clamp(Math.abs(omega) * rFrac * 5.2, 10, vMax);
        var vx = -Math.sin(theta) * vSign * vLen;
        var vy = Math.cos(theta) * vSign * vLen;
        drawArrow(ctx, px, py, px + vx, py + vy, INK.blue, isOut ? 'v = ωr' : 'v', { head: 6.5, W: W, H: H });
      }
      if (Math.abs(omega) > 0.25) {
        var acLen = clamp(omega * omega * rFrac * 1.1, 8, vMax * 0.9);
        var acx = -Math.cos(theta) * acLen;
        var acy = -Math.sin(theta) * acLen;
        drawArrow(ctx, px, py, px + acx, py + acy, INK.red, isOut ? 'a_c' : 'a_c', { head: 6.5, W: W, H: H });
      }
      if (Math.abs(alpha) > 0.08) {
        var aSign = alpha >= 0 ? 1 : -1;
        var atLen = clamp(Math.abs(alpha) * rFrac * 9.5, 9, vMax * 0.85);
        var atx = -Math.sin(theta) * aSign * atLen;
        var aty = Math.cos(theta) * aSign * atLen;
        drawArrow(ctx, px, py, px + atx, py + aty, INK.ochre, 'a_t', { head: 6, width: 1.8, W: W, H: H });
      }
    }

    if (Math.abs(omega) > 0.1) {
      drawCurvedSpinArc(ctx, cx, cy, R + 11, -Math.PI * 0.65, omega < 0, INK.emerald, isOut ? ('ω=' + omega.toFixed(1)) : 'ω', W, H);
    }
    ctx.restore();

    // Right Panel: Synchronized ω(t) graph box strictly inside bounds
    var gx = Math.round(W * 0.50);
    var gw = W - gx - 18;
    var gy = 48;
    var gh = H - gy - 26;
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.4;
    roundRect(ctx, gx, gy, gw, gh, 8);
    ctx.fill();
    ctx.stroke();

    var padL = gx + 36;
    var padR = gx + gw - 16;
    var padT = gy + 24;
    var padB = gy + gh - 22;
    var zeroY = lerp(padT, padB, 0.5);
    var wScale = 8.0; // maps [-8..+8] rad/s cleanly into [padT..padB]
    function yForW(wv) {
      return clamp(zeroY - (wv / wScale) * ((padB - padT) * 0.48), padT, padB);
    }

    // Zero axis + Time axis
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padB);
    ctx.moveTo(padL, zeroY);
    ctx.lineTo(padR, zeroY);
    ctx.stroke();

    // Shaded area under ω(t) up to simTime
    var endX = lerp(padL, padR, u / MAX_SIM_TIME);
    ctx.fillStyle = 'rgba(47, 125, 225, 0.14)';
    ctx.beginPath();
    ctx.moveTo(padL, zeroY);
    ctx.lineTo(padL, yForW(w0));
    ctx.lineTo(endX, yForW(omega));
    ctx.lineTo(endX, zeroY);
    ctx.closePath();
    ctx.fill();

    // Full line + active segment
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, yForW(w0));
    ctx.lineTo(padR, yForW(w0 + alpha * MAX_SIM_TIME));
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = INK.blue;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(padL, yForW(w0));
    ctx.lineTo(endX, yForW(omega));
    ctx.stroke();

    ctx.fillStyle = INK.red;
    ctx.beginPath();
    ctx.arc(endX, yForW(omega), 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = INK.ink;
    ctx.font = '800 10.5px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(isOut ? 'ω(t) Slope = α, Area = Δθ' : 'Live Angular Velocity vs. Time', gx + 12, gy + 14);
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = INK.inkSoft;
    ctx.fillText('0', padL - 12, zeroY + 3);
    ctx.textAlign = 'right';
    ctx.fillText('t (s)', padR, padB + 13);
    ctx.restore();

    var vLive = (omega * rFrac).toFixed(2);
    var acLive = (omega * omega * rFrac).toFixed(1);
    var dynHud = [
      { text: 'ω(t) = ' + omega.toFixed(2) + ' rad/s | α = ' + alpha.toFixed(2) + ' rad/s²', color: INK.blue },
      { text: 'At P (r=' + rFrac.toFixed(2) + 'R): v = ω·r = ' + vLive + ' | a_c = ω²·r = ' + acLive, color: INK.emerald }
    ];
    drawReadoutHUD(ctx, scene.hudLines || dynHud, 12, 10, state, scene, W, H);
  }

  // LAB 2: Coupled Motion Lab (Belt, Meshed Gears, Rolling Ramp)
  function renderCoupledMotion(ctx, W, H, scene, simTime, state) {
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state);
    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var subMode = p.subMode || scene.defaultMode || 'belt';
    var u = clamp(simTime, 0, MAX_SIM_TIME);

    if (subMode === 'belt' || subMode === 'gears') {
      var ratio = clamp(Number(p.ratio != null ? p.ratio : 1.75), 0.5, 2.0);
      var Rmax = Math.min(H * 0.21, W * 0.11);
      var r1 = ratio >= 1 ? Rmax : Math.max(22, Rmax * ratio);
      var r2 = ratio >= 1 ? Math.max(22, Rmax / ratio) : Rmax;

      var cy = H * 0.56;
      var cx1, cx2;
      if (subMode === 'gears') {
        var totalSpan = 2 * (r1 + r2) + 2;
        cx1 = (W - totalSpan) / 2 + r1;
        cx2 = cx1 + r1 + r2 + 2;
      } else {
        cx1 = W * 0.30;
        cx2 = W * 0.70;
      }

      var w1 = 2.2;
      var w2 = (r1 / r2) * w1;
      var th1 = -u * w1;
      var th2 = subMode === 'gears' ? (u * w2) : (-u * w2);

      if (subMode === 'belt') {
        var sinA = clamp((r1 - r2) / (cx2 - cx1), -0.95, 0.95);
        var aT = Math.asin(sinA);
        var aTop = -Math.PI / 2 + aT;
        var aBot = Math.PI / 2 - aT;
        var t1x1 = cx1 + r1 * Math.cos(aTop), t1y1 = cy + r1 * Math.sin(aTop);
        var t2x1 = cx2 + r2 * Math.cos(aTop), t2y1 = cy + r2 * Math.sin(aTop);
        var t1x2 = cx1 + r1 * Math.cos(aBot), t1y2 = cy + r1 * Math.sin(aBot);
        var t2x2 = cx2 + r2 * Math.cos(aBot), t2y2 = cy + r2 * Math.sin(aBot);
        ctx.save();
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(t1x1, t1y1);
        ctx.lineTo(t2x1, t2y1);
        ctx.moveTo(t1x2, t1y2);
        ctx.lineTo(t2x2, t2y2);
        ctx.stroke();

        var beadU = (u * w1 * r1 / 140) % 1;
        ctx.fillStyle = INK.ochre;
        ctx.beginPath();
        ctx.arc(lerp(t1x2, t2x2, beadU), lerp(t1y2, t2y2, beadU), 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      [
        { x: cx1, r: r1, th: th1, col: INK.blueFill, accent: INK.blue, lbl: 'Wheel 1 (R₁)', ccw: true, sym: 'ω₁' },
        { x: cx2, r: r2, th: th2, col: INK.redFill, accent: INK.red, lbl: 'Wheel 2 (R₂)', ccw: subMode === 'belt', sym: 'ω₂' }
      ].forEach(function (w) {
        ctx.save();
        ctx.fillStyle = w.col;
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(w.x, cy, w.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (subMode === 'gears') {
          var teeth = Math.max(8, Math.round(w.r * 0.28));
          for (var g = 0; g < teeth; g++) {
            var ga = w.th + (g * Math.PI * 2) / teeth;
            ctx.beginPath();
            ctx.moveTo(w.x + (w.r - 2) * Math.cos(ga), cy + (w.r - 2) * Math.sin(ga));
            ctx.lineTo(w.x + (w.r + 4) * Math.cos(ga), cy + (w.r + 4) * Math.sin(ga));
            ctx.stroke();
          }
        }
        for (var s = 0; s < 4; s++) {
          var sa = w.th + (s * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(w.x, cy);
          ctx.lineTo(w.x + w.r * Math.cos(sa), cy + w.r * Math.sin(sa));
          ctx.stroke();
        }
        drawPivotDot(ctx, w.x, cy, 4.5);
        ctx.fillStyle = INK.ink;
        ctx.font = '800 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(formatPhysicsText(w.lbl), clamp(w.x, 45, W - 45), clamp(cy + Rmax + 22, 16, H - 10));
        drawCurvedSpinArc(ctx, w.x, cy, w.r + 11, -Math.PI * 0.72, w.ccw, w.accent, w.sym, W, H);
        ctx.restore();
      });

      var ratioText = (r1 / r2).toFixed(2);
      var beltHud = [
        { text: 'Non-slip coupling: v_rim,1 = v_rim,2 ⇒ R₁·ω₁ = R₂·ω₂', color: INK.emerald },
        { text: 'Ratio R₁/R₂ = ' + ratioText + ' ⇒ ω₂ / ω₁ = ' + ratioText, color: INK.blue }
      ];
      drawReadoutHUD(ctx, (scene && scene.hudLines) || beltHud, 12, 10, state, scene, W, H);
    } else {
      // Rolling without slipping on auto-fitted incline ramp
      var inclineDeg = clamp(Number(p.inclineDeg != null ? p.inclineDeg : 20), 12, 32);
      var rollShape = p.rollShape || 'sphere';
      var cInertia = rollShape === 'hoop' ? 1.0 : (rollShape === 'disk' ? 0.5 : 0.4);
      var thetaRad = (inclineDeg * Math.PI) / 180;
      var yEnd = H - 24;
      var maxRise = yEnd - 86;
      var rampRun = Math.min(W * 0.72, maxRise / Math.tan(thetaRad));
      var xStart = Math.round((W - rampRun) / 2);
      var xEnd = Math.round(xStart + rampRun);
      var yTop = yEnd - Math.tan(thetaRad) * (xEnd - xStart);

      var rdx = xEnd - xStart, rdy = yEnd - yTop;
      var rLen = Math.hypot(rdx, rdy);
      var tx = rdx / rLen, ty = rdy / rLen;
      var nx = ty, ny = -tx;
      var rad = Math.min(18, H * 0.06);

      ctx.save();
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(xStart, yTop);
      ctx.lineTo(xEnd, yEnd);
      ctx.lineTo(xStart, yEnd);
      ctx.closePath();
      ctx.fillStyle = INK.trackFill;
      ctx.fill();
      ctx.stroke();

      // Angle label near bottom-right corner
      ctx.fillStyle = INK.inkSoft;
      ctx.font = '800 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText('θ = ' + inclineDeg + '°', xEnd - 18, yEnd - 8);
      ctx.restore();

      var accelFactor = Math.sin(thetaRad) / (1 + cInertia);
      var dist0 = rad * 1.4;
      var distMax = rLen - rad * 2.2;
      var uNorm = u / MAX_SIM_TIME;
      var travel = Math.min(1, uNorm * uNorm * (accelFactor / (Math.sin(32 * Math.PI / 180) / 1.4)));
      var dist = lerp(dist0, distMax, clamp(travel, 0, 1));
      var bx = xStart + dist * tx + rad * nx;
      var by = yTop + dist * ty + rad * ny;
      var rot = (dist - dist0) / rad;

      ctx.save();
      ctx.fillStyle = rollShape === 'hoop' ? 'rgba(229, 72, 47, 0.14)' : INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(bx, by, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (rollShape === 'hoop') {
        ctx.fillStyle = INK.paper;
        ctx.beginPath();
        ctx.arc(bx, by, rad * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(bx + (rollShape === 'hoop' ? rad * 0.62 * Math.cos(rot) : 0), by + (rollShape === 'hoop' ? rad * 0.62 * Math.sin(rot) : 0));
      ctx.lineTo(bx + rad * Math.cos(rot), by + rad * Math.sin(rot));
      ctx.stroke();

      // Contact point marker
      ctx.fillStyle = INK.emerald;
      ctx.beginPath();
      ctx.arc(bx - rad * nx, by - rad * ny, 3.6, 0, Math.PI * 2);
      ctx.fill();

      if (state.showVectors) {
        var vLen = clamp(12 + uNorm * accelFactor * 42, 10, 32);
        drawArrow(ctx, bx, by, bx + tx * vLen, by + ty * vLen, INK.blue, isOut ? 'v_cm = ω·R' : 'v_cm', { head: 6.5, W: W, H: H });
      }
      ctx.restore();

      var shapeName = rollShape === 'hoop' ? 'Thin Hoop (c=1)' : (rollShape === 'disk' ? 'Solid Disk (c=½)' : 'Solid Sphere (c=⅖)');
      var rampHud = [
        { text: shapeName + ': a = g·sin θ / (1 + c)', color: INK.emerald },
        { text: 'Rolling without slipping: v_cm = ω·R, v_contact = 0', color: INK.blue }
      ];
      drawReadoutHUD(ctx, (scene && scene.hudLines) || rampHud, 12, 10, state, scene, W, H);
    }
  }

  // LAB 3: Torque, Perpendicular Lever Arm r_⊥ & Equilibrium Explorer
  function renderTorqueLeverLab(ctx, W, H, scene, simTime, state) {
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state);
    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var subMode = p.subMode || 'free';
    var rFrac = clamp(Number(p.rFrac != null ? p.rFrac : 0.75), 0.2, 1.0);
    var angleDeg = clamp(Number(p.angleDeg != null ? p.angleDeg : 60), 0, 180);
    var forceMag = clamp(Number(p.forceMag != null ? p.forceMag : 1.25), 0.5, 2.0);
    var u = clamp(simTime, 0, MAX_SIM_TIME) / MAX_SIM_TIME;

    var L = Math.min(W * 0.42, H * 0.66);
    var pivX = subMode === 'balance' ? W * 0.50 : W * 0.28;
    var pivY = H * 0.56;
    var pivotFrac = subMode === 'balance' ? 0.50 : 0.0;

    var sinTheta = Math.sin((angleDeg * Math.PI) / 180);
    var netTau = rFrac * forceMag * sinTheta; // dimensionless τ / (L*F0)
    var rodAngle = subMode === 'balance' ? 0 : clamp(-netTau * 0.19 * u * u, -0.32, 0.32);

    var xLeft = pivX - pivotFrac * L * Math.cos(rodAngle);
    var yLeft = pivY - pivotFrac * L * Math.sin(rodAngle);
    var xRight = xLeft + L * Math.cos(rodAngle);
    var yRight = yLeft + L * Math.sin(rodAngle);

    // Draw rod
    ctx.save();
    ctx.translate(xLeft, yLeft);
    ctx.rotate(rodAngle);
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.2;
    roundRect(ctx, 0, -8, L, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Force application point on right arm
    var appDist = (subMode === 'balance' ? 0.5 * rFrac : rFrac) * L;
    var fx = pivX + appDist * Math.cos(rodAngle);
    var fy = pivY + appDist * Math.sin(rodAngle);

    // Angle convention: rod direction is rodAngle, force direction is rodAngle - angleDeg (CCW torque upward)
    var fRad = rodAngle - (angleDeg * Math.PI) / 180;
    var ux = Math.cos(fRad), uy = Math.sin(fRad);
    var fLen = clamp(forceMag * 24, 20, Math.min(46, H * 0.155));

    // Line of action strictly clipped inside canvas bounds
    var clipped = clipLineToBox(fx - ux * 1000, fy - uy * 1000, fx + ux * 1000, fy + uy * 1000, 18, 44, W - 18, H - 18);
    if (clipped) {
      ctx.save();
      ctx.strokeStyle = 'rgba(229, 72, 47, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(clipped.x1, clipped.y1);
      ctx.lineTo(clipped.x2, clipped.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Exact perpendicular projection of pivot onto line of action (r_⊥)
    var proj = (pivX - fx) * ux + (pivY - fy) * uy;
    var qx = fx + proj * ux;
    var qy = fy + proj * uy;
    if (Math.hypot(qx - pivX, qy - pivY) > 6 && qx >= 18 && qx <= W - 18 && qy >= 44 && qy <= H - 18) {
      ctx.save();
      ctx.strokeStyle = INK.emerald;
      ctx.lineWidth = 2.0;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(pivX, pivY);
      ctx.lineTo(qx, qy);
      ctx.stroke();
      ctx.setLineDash([]);
      var mx = (pivX + qx) / 2, my = (pivY + qy) / 2;
      ctx.fillStyle = INK.emerald;
      ctx.font = '800 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(isOut ? 'r_⊥ = r·sin θ' : 'r_⊥', clamp(mx, 36, W - 36), clamp(my + 12, 16, H - 12));
      ctx.restore();
    }

    // Draw applied force F and optional perpendicular/parallel components
    drawArrow(ctx, fx, fy, fx + ux * fLen, fy + uy * fLen, INK.red, 'F (' + angleDeg + '°)', { head: 7.5, W: W, H: H });
    if (state.showVectors && sinTheta > 0.12 && sinTheta < 0.98) {
      var nx = -Math.sin(rodAngle), ny = Math.cos(rodAngle);
      var fPerpLen = -(fLen * sinTheta);
      drawArrow(ctx, fx, fy, fx + nx * fPerpLen, fy + ny * fPerpLen, INK.blue, 'F_⊥', { head: 6, width: 1.7, dashed: true, W: W, H: H });
    }

    // Balance mode counter-force on left side so Στ = 0
    if (subMode === 'balance') {
      var lx = pivX - 0.35 * L * Math.cos(rodAngle);
      var ly = pivY - 0.35 * L * Math.sin(rodAngle);
      var fBalLen = clamp(Math.max(18, fLen * sinTheta * rFrac / 0.7), 16, Math.min(46, H * 0.155));
      drawArrow(ctx, lx, ly, lx, ly - fBalLen, INK.blue, 'F_bal', { head: 7, W: W, H: H });
    }

    drawPivotDot(ctx, pivX, pivY, 5.5);

    var leverRatio = (rFrac * sinTheta).toFixed(2);
    var torqueHud = [
      { text: 'θ = ' + angleDeg + '° (sin θ = ' + sinTheta.toFixed(2) + ') | r_⊥/L = ' + leverRatio, color: INK.emerald },
      { text: subMode === 'balance' ? 'Equilibrium: Στ = 0 ⇒ τ_counter = r·F·sin θ' : 'τ = r·F·sin θ = ' + netTau.toFixed(2) + ' (Max at 90°, 0 at 0°/180°)', color: INK.red }
    ];
    drawReadoutHUD(ctx, (scene && scene.hudLines) || torqueHud, 12, 10, state, scene, W, H);
  }

  // LAB 4: Rotational Inertia I & Parallel-Axis Explorer
  function renderInertiaLab(ctx, W, H, scene, simTime, state) {
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state);
    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var subMode = p.subMode || scene.defaultMode || 'masses';
    var rFrac = clamp(Number(p.rFrac != null ? p.rFrac : 0.70), 0.20, 0.95);
    var axisShift = clamp(Number(p.axisShift != null ? p.axisShift : 0.20), 0.0, 0.50);
    var massScale = clamp(Number(p.massScale != null ? p.massScale : 1.0), 0.5, 2.0);
    var u = clamp(simTime, 0, MAX_SIM_TIME);

    var tauConst = 1.6;
    var normI = 1.0;

    if (subMode === 'masses') {
      var cx = W * 0.27;
      var cy = H * 0.57;
      var halfLen = Math.min(W * 0.185, H * 0.255);
      normI = 0.12 + 2 * massScale * rFrac * rFrac;
      var alphaM = tauConst / normI;
      var thM = -0.5 * alphaM * u * u;
      var dx = halfLen * Math.cos(thM), dy = halfLen * Math.sin(thM);
      var mRad = clamp(7 + massScale * 4, 8, 15);

      ctx.save();
      ctx.strokeStyle = INK.track;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(cx - dx, cy - dy);
      ctx.lineTo(cx + dx, cy + dy);
      ctx.stroke();

      [-rFrac, rFrac].forEach(function (sf) {
        var sx = cx + sf * dx;
        var sy = cy + sf * dy;
        ctx.fillStyle = INK.blueFill;
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(sx, sy, mRad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK.ink;
        ctx.font = '800 9.5px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('m', sx, sy);
      });
      drawPivotDot(ctx, cx, cy, 5);
      if (state.showVectors) {
        drawCurvedSpinArc(ctx, cx, cy, halfLen * 0.55 + 14, -Math.PI * 0.72, true, INK.emerald, isOut ? 'τ_const' : 'τ', W, H);
      }
      ctx.restore();
    } else if (subMode === 'parallel_axis') {
      var cxP = W * 0.28;
      var cyP = H * 0.56;
      var L = Math.min(W * 0.42, 250);
      normI = (1 / 12 + axisShift * axisShift) * massScale * 4;
      var alphaP = tauConst / normI;
      var osc = Math.sin(Math.sqrt(alphaP) * u * 1.4) * 0.16;
      var shiftPx = axisShift * L;
      var axX = cxP + shiftPx * Math.cos(osc);
      var axY = cyP;

      ctx.save();
      // Rod centered about CM rotated gently around axis at axX
      var leftOffset = -0.5 * L - shiftPx;
      var rightOffset = 0.5 * L - shiftPx;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.fillStyle = '#e2e8f0';
      ctx.translate(axX, axY);
      ctx.rotate(osc);
      roundRect(ctx, leftOffset, -8, rightOffset - leftOffset, 16, 4);
      ctx.fill();
      ctx.stroke();
      // CM marker
      ctx.fillStyle = INK.blue;
      ctx.beginPath();
      ctx.arc(-shiftPx, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '800 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CM', -shiftPx, 20);
      ctx.restore();

      // Axis line + d bracket
      ctx.save();
      ctx.strokeStyle = INK.red;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(axX, cyP - H * 0.20);
      ctx.lineTo(axX, cyP + H * 0.20);
      ctx.stroke();
      ctx.setLineDash([]);
      drawPivotDot(ctx, axX, axY, 5);
      ctx.fillStyle = INK.red;
      ctx.font = '800 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Axis (d=' + axisShift.toFixed(2) + 'L)', clamp(axX, 55, W * 0.52), cyP - H * 0.22);
      ctx.restore();
    } else {
      // Shape Comparison: Sphere (2/5) vs Disk (1/2) vs Hoop (1) under identical torque
      var shapes = [
        { x: W * 0.115, c: 0.4, col: INK.blueFill, accent: INK.blue, name: 'Sphere', tag: isOut ? '⅖MR²' : 'Fastest' },
        { x: W * 0.275, c: 0.5, col: INK.emeraldFill, accent: INK.emerald, name: 'Disk', tag: isOut ? '½MR²' : 'Mid' },
        { x: W * 0.435, c: 1.0, col: INK.redFill, accent: INK.red, name: 'Hoop', tag: isOut ? 'MR²' : 'Slowest' }
      ];
      var rw = Math.min(34, H * 0.115, W * 0.055);
      var cyS = H * 0.57;
      normI = shapes[1].c * massScale;
      shapes.forEach(function (sh) {
        var alS = tauConst / (sh.c * massScale);
        var thS = -0.5 * alS * u * u;
        ctx.save();
        ctx.fillStyle = sh.col;
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(sh.x, cyS, rw, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (sh.c === 1.0) {
          ctx.fillStyle = INK.paper;
          ctx.beginPath();
          ctx.arc(sh.x, cyS, rw * 0.62, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(sh.x + (sh.c === 1.0 ? rw * 0.62 * Math.cos(thS) : 0), cyS + (sh.c === 1.0 ? rw * 0.62 * Math.sin(thS) : 0));
        ctx.lineTo(sh.x + rw * Math.cos(thS), cyS + rw * Math.sin(thS));
        ctx.stroke();
        drawPivotDot(ctx, sh.x, cyS, 4);
        ctx.fillStyle = INK.ink;
        ctx.font = '800 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(sh.name, sh.x, cyS - rw - 16);
        ctx.fillStyle = sh.accent;
        ctx.font = '800 10px "JetBrains Mono", monospace';
        ctx.fillText(formatPhysicsText(sh.tag), sh.x, cyS + rw + 18);
        ctx.restore();
      });
    }

    // Right Panel: Live Bar Gauges for I vs α under equal torque
    var gx = Math.round(W * 0.56);
    var gw = W - gx - 18;
    var gy = 52;
    var gh = H - gy - 26;
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.4;
    roundRect(ctx, gx, gy, gw, gh, 8);
    ctx.fill();
    ctx.stroke();

    var barX = gx + 16;
    var barMaxW = gw - 32;
    var iFill = clamp(normI / 4.0, 0.08, 1.0);
    var aFill = clamp((tauConst / normI) / 6.0, 0.08, 1.0);

    ctx.fillStyle = INK.ink;
    ctx.font = '800 10.5px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Rotational Inertia (Resistance to Spin)', barX, gy + 24);
    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, barX, gy + 34, barMaxW, 18, 5);
    ctx.fill();
    ctx.fillStyle = INK.red;
    roundRect(ctx, barX, gy + 34, Math.max(14, barMaxW * iFill), 18, 5);
    ctx.fill();

    ctx.fillStyle = INK.ink;
    ctx.fillText(isOut ? 'Angular Acceleration α = τ / I' : 'Spin-Up Rate (Under Same Torque)', barX, gy + gh * 0.54);
    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, barX, gy + gh * 0.54 + 10, barMaxW, 18, 5);
    ctx.fill();
    ctx.fillStyle = INK.blue;
    roundRect(ctx, barX, gy + gh * 0.54 + 10, Math.max(14, barMaxW * aFill), 18, 5);
    ctx.fill();
    ctx.restore();

    var inHud = subMode === 'parallel_axis'
      ? [{ text: 'Parallel-Axis Theorem: I = I_cm + M·d² (minimum at CM)', color: INK.emerald }]
      : (subMode === 'shapes'
          ? [{ text: 'Same τ: Larger I (Hoop MR²) gives smaller α = τ / I', color: INK.blue }]
          : [{ text: 'I = Σ m·r² (mass far from axis multiplies I by r²)', color: INK.blue },
             { text: 'α = τ / I = ' + (tauConst / normI).toFixed(2) + ' rad/s²', color: INK.emerald }]);
    drawReadoutHUD(ctx, (scene && scene.hudLines) || inHud, 12, 10, state, scene, W, H);
  }

  // LAB 5: Coupled Pulley & Hanging Mass Dynamics Lab
  function renderPulleyDynamics(ctx, W, H, scene, simTime, state) {
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state);
    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var subMode = p.subMode || scene.defaultMode || 'single';
    var radiusR = clamp(Number(p.radiusR != null ? p.radiusR : 1.0), 0.6, 1.6);
    var pulleyMass = clamp(Number(p.pulleyMass != null ? p.pulleyMass : 2.0), 0.0, 4.0);
    var hangMass = clamp(Number(p.hangMass != null ? p.hangMass : 1.0), 0.5, 3.0);
    var uNorm = clamp(simTime, 0, MAX_SIM_TIME) / MAX_SIM_TIME;

    if (subMode === 'single') {
      var a_g = hangMass / (hangMass + 0.5 * pulleyMass);
      var T_mg = 1 - a_g;
      var py = Math.max(76, H * 0.30);
      var px = W * 0.28;
      var R_px = clamp(radiusR * Math.min(28, H * 0.095), 18, Math.min(42, H * 0.14));
      var dropMax = Math.max(20, (H - 58) - (py + R_px + 12));
      var dropFrac = clamp(uNorm * uNorm * a_g, 0, 1);
      var blkY = py + R_px + 10 + dropFrac * dropMax;
      var rot = (dropFrac * dropMax) / R_px;

      ctx.save();
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(px, 32);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = INK.blueFill;
      ctx.beginPath();
      ctx.arc(px, py, R_px, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + R_px * Math.cos(rot), py + R_px * Math.sin(rot));
      ctx.stroke();
      drawPivotDot(ctx, px, py, 4.5);

      var rx = px + R_px;
      ctx.beginPath();
      ctx.moveTo(rx, py);
      ctx.lineTo(rx, blkY);
      ctx.stroke();
      ctx.fillStyle = INK.redFill;
      ctx.fillRect(rx - 16, blkY, 32, 26);
      ctx.strokeRect(rx - 16, blkY, 32, 26);
      ctx.fillStyle = INK.ink;
      ctx.font = '800 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('m', rx, blkY + 16);

      if (state.showVectors) {
        var fArr = clamp(10 + a_g * 12, 10, 22);
        drawArrow(ctx, rx, blkY + 26, rx, blkY + 26 + fArr, INK.blue, 'a', { head: 6, labelX: rx + 22, labelY: blkY + 38, W: W, H: H });
        var tArr = clamp(10 + T_mg * 16, 8, 26);
        drawArrow(ctx, rx, blkY, rx, blkY - tArr, INK.emerald, 'T', { head: 6, labelX: rx + 20, labelY: blkY - 12, W: W, H: H });
      }
      ctx.restore();

      // Right comparison bars
      var bx = Math.round(W * 0.56);
      var bw = W - bx - 18;
      var by = 52;
      var bh = H - by - 26;
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      roundRect(ctx, bx, by, bw, bh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = INK.ink;
      ctx.font = '800 10.5px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Linear Acceleration (a / g)', bx + 14, by + 24);
      ctx.fillStyle = '#e2e8f0';
      roundRect(ctx, bx + 14, by + 34, bw - 28, 16, 5);
      ctx.fill();
      ctx.fillStyle = INK.blue;
      roundRect(ctx, bx + 14, by + 34, Math.max(10, (bw - 28) * a_g), 16, 5);
      ctx.fill();

      ctx.fillStyle = INK.ink;
      ctx.fillText('Cord Tension Ratio (T / mg)', bx + 14, by + bh * 0.54);
      ctx.fillStyle = '#e2e8f0';
      roundRect(ctx, bx + 14, by + bh * 0.54 + 10, bw - 28, 16, 5);
      ctx.fill();
      ctx.fillStyle = INK.emerald;
      roundRect(ctx, bx + 14, by + bh * 0.54 + 10, Math.max(8, (bw - 28) * T_mg), 16, 5);
      ctx.fill();
      ctx.restore();

      var singleHud = [
        { text: 'a = m·g / (m + ½M) = ' + a_g.toFixed(2) + 'g | T < m·g', color: INK.blue },
        { text: 'α = a / R (Smaller R ⇒ larger α for same linear a)', color: INK.emerald }
      ];
      drawReadoutHUD(ctx, (scene && scene.hudLines) || singleHud, 12, 10, state, scene, W, H);
    } else if (subMode === 'compare') {
      var pyC = H * 0.34;
      var RA = clamp(radiusR * Math.min(28, H * 0.095), 20, Math.min(42, H * 0.14));
      var RB = Math.min(24, H * 0.085);
      var maxDropA = Math.max(24, (H - 58) - (pyC + RA + 10));
      var sameA = Boolean(scene.sameLinearAccel);
      var dropA = uNorm * uNorm * (sameA ? maxDropA * 0.85 : maxDropA * 0.92);
      var dropB = uNorm * uNorm * (sameA ? maxDropA * 0.85 : maxDropA * 0.55);

      [
        { x: W * 0.29, R: RA, drop: dropA, col: INK.blueFill, accent: INK.blue, name: 'Pulley A (R_A)', sym: 'α_A' },
        { x: W * 0.67, R: RB, drop: dropB, col: INK.redFill, accent: INK.red, name: 'Pulley B (R_B)', sym: 'α_B' }
      ].forEach(function (pl) {
        var blkY = pyC + pl.R + 10 + pl.drop;
        var th = pl.drop / pl.R;
        ctx.save();
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(pl.x, 34);
        ctx.lineTo(pl.x, pyC);
        ctx.stroke();
        ctx.fillStyle = pl.col;
        ctx.beginPath();
        ctx.arc(pl.x, pyC, pl.R, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(pl.x, pyC);
        ctx.lineTo(pl.x + pl.R * Math.cos(th), pyC + pl.R * Math.sin(th));
        ctx.stroke();
        drawPivotDot(ctx, pl.x, pyC, 4.5);

        var rx = pl.x + pl.R;
        ctx.beginPath();
        ctx.moveTo(rx, pyC);
        ctx.lineTo(rx, blkY);
        ctx.stroke();
        ctx.fillStyle = pl.col;
        ctx.fillRect(rx - 15, blkY, 30, 24);
        ctx.strokeRect(rx - 15, blkY, 30, 24);
        if (state.showVectors) {
          drawArrow(ctx, rx, blkY + 24, rx, blkY + 42, pl.accent, sameA ? 'a (same)' : 'F', { head: 6, labelX: rx + 26, labelY: blkY + 34, W: W, H: H });
        }
        ctx.fillStyle = INK.ink;
        ctx.font = '800 10.5px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(formatPhysicsText(pl.name), pl.x, 20);
        if (uNorm > 0.1) {
          drawCurvedSpinArc(ctx, pl.x, pyC, pl.R + 10, -Math.PI * 0.7, false, pl.accent, pl.sym, W, H);
        }
        ctx.restore();
      });

      var cmpHud = [
        { text: sameA ? 'Same linear a = R·α ⇒ larger R has SMALLER α' : 'τ = R·F ⇒ larger R changes angular response', color: INK.emerald }
      ];
      drawReadoutHUD(ctx, (scene && scene.hudLines) || cmpHud, 12, 10, state, scene, W, H);
    } else {
      // Unrolling vs free-falling paper rolls strictly bounded
      var floorY = H - 22;
      var x1 = W * 0.30, x2 = W * 0.62;
      var rRoll = Math.min(18, H * 0.062);
      var y1Top = 58;
      var y2Top = lerp(y1Top, floorY - rRoll, 0.26);
      var dropFracU = uNorm * uNorm;
      var y1 = lerp(y1Top, floorY - rRoll, dropFracU);
      var y2 = lerp(y2Top, floorY - rRoll, dropFracU);
      var rotU = dropFracU * 10;

      ctx.save();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(36, floorY, W - 72, 10);
      ctx.strokeRect(36, floorY, W - 72, 10);

      ctx.strokeStyle = INK.ochre;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x2 - rRoll, 44);
      ctx.lineTo(x2 - rRoll, y2);
      ctx.stroke();
      ctx.fillStyle = INK.ink;
      ctx.fillRect(x2 - rRoll - 12, 36, 24, 8);

      [
        { x: x1, y: y1, th: 0, col: INK.blueFill, lbl: isOut ? 'Free Drop (a=g)' : 'Roll 1 (Drop)' },
        { x: x2, y: y2, th: rotU, col: INK.redFill, lbl: isOut ? 'Unroll (a=⅔g)' : 'Roll 2 (Tethered)' }
      ].forEach(function (rl) {
        ctx.fillStyle = rl.col;
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(rl.x, rl.y, rRoll, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(rl.x, rl.y);
        ctx.lineTo(rl.x + rRoll * Math.cos(rl.th), rl.y + rRoll * Math.sin(rl.th));
        ctx.stroke();
        ctx.fillStyle = INK.ink;
        ctx.font = '800 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(formatPhysicsText(rl.lbl), rl.x, rl.y - rRoll - 10);
      });
      ctx.restore();

      var unHud = [
        { text: 'Upward tension T reduces linear accel: a_2 = ⅔·g < g', color: INK.red },
        { text: 'Starts lower (⅔h₁) so both hit floor together!', color: INK.emerald }
      ];
      drawReadoutHUD(ctx, (scene && scene.hudLines) || unHud, 12, 10, state, scene, W, H);
    }
  }

  // LAB 6: Clay Drop, Cue Strike & Turntable Coupling Lab
  function renderImpulseCoupling(ctx, W, H, scene, simTime, state) {
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state);
    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var subMode = p.subMode || scene.defaultMode || 'clay_drop';
    var rFrac = clamp(Number(p.rFrac != null ? p.rFrac : 0.75), 0.20, 0.95);
    var hitHeight = p.hitHeight || 'center';
    var u = clamp(simTime, 0, MAX_SIM_TIME);

    if (subMode === 'clay_drop') {
      var R = Math.min(H * 0.26, W * 0.135);
      var cx = W * 0.25, cy = H * 0.56;
      var tDrop = 1.4;
      var wBefore = 2.8;
      var ratioI = 1 + 0.8 * rFrac * rFrac;
      var wAfter = wBefore / ratioI;
      var dropped = u >= tDrop;
      var th = dropped ? (wBefore * tDrop + wAfter * (u - tDrop)) : (wBefore * u);

      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (var s = 0; s < 4; s++) {
        var a = -th + (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a));
        ctx.stroke();
      }
      drawPivotDot(ctx, cx, cy, 4.5);

      var dropX = cx + rFrac * R * (dropped ? Math.cos(-th) : 1);
      var dropY = dropped ? (cy + rFrac * R * Math.sin(-th)) : lerp(cy - R - 22, cy, clamp(u / tDrop, 0, 1));
      ctx.fillStyle = INK.ochre;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(dropX, dropY, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCurvedSpinArc(ctx, cx, cy, R + 11, -Math.PI * 0.7, true, dropped ? INK.red : INK.blue, dropped ? 'ω_f' : 'ω₀', W, H);
      ctx.restore();

      // Right step graph ω(t)
      var gx = Math.round(W * 0.52), gw = W - gx - 18, gy = 50, gh = H - gy - 26;
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      roundRect(ctx, gx, gy, gw, gh, 8);
      ctx.fill();
      ctx.stroke();
      var pL = gx + 32, pR = gx + gw - 16, pT = gy + 26, pB = gy + gh - 20;
      var yHigh = lerp(pB, pT, 0.80);
      var yLow = lerp(pB, pT, 0.80 / ratioI);
      var xStep = lerp(pL, pR, tDrop / MAX_SIM_TIME);
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(pL, pT); ctx.lineTo(pL, pB); ctx.lineTo(pR, pB);
      ctx.stroke();
      ctx.strokeStyle = INK.blue;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(pL, yHigh);
      ctx.lineTo(xStep, yHigh);
      ctx.lineTo(xStep, yLow);
      ctx.lineTo(pR, yLow);
      ctx.stroke();
      var dotX = lerp(pL, pR, u / MAX_SIM_TIME);
      ctx.fillStyle = INK.red;
      ctx.beginPath();
      ctx.arc(dotX, dropped ? yLow : yHigh, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK.ink;
      ctx.font = '800 10.5px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(isOut ? 'ω drops cleanly when clay sticks at r' : 'Live Disk Speed Before & After Clay Drop', gx + 12, gy + 14);
      ctx.restore();

      var clayHud = [
        { text: 'I increases by +' + Math.round((ratioI - 1) * 100) + '% ⇒ ω_f = ω₀ · I₀ / (I₀ + m·r²)', color: INK.emerald }
      ];
      drawReadoutHUD(ctx, (scene && scene.hudLines) || clayHud, 12, 10, state, scene, W, H);
    } else if (subMode === 'cue_strike') {
      var yTable = H - 36;
      var radB = Math.min(22, H * 0.075);
      var hitFrac = hitHeight === 'below' ? -0.55 : (hitHeight === 'above' ? 0.40 : 0.0);
      var uN = u / MAX_SIM_TIME;
      var xBall = lerp(W * 0.18, W * 0.82, uN);
      var yBall = yTable - radB;

      // Exact physics: cue hit at h = hitFrac * R imparts w0 / (v0/R) = 2.5 * hitFrac (solid sphere I = 2/5 MR^2)
      var slipDone = hitHeight === 'above'; // exact sweet spot (h = +2/5 R) rolls without slipping immediately!
      var isConverging = !slipDone && uN < 0.72;
      var rotB = hitHeight === 'below' ? (-uN * 6 + uN * uN * 14) : (uN * 12);

      ctx.save();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(30, yTable, W - 60, 10);
      ctx.strokeRect(30, yTable, W - 60, 10);

      // Cue strike point indicator
      if (uN < 0.16) {
        var cueY = yBall - hitFrac * radB;
        drawArrow(ctx, Math.max(24, xBall - 62), cueY, xBall - radB - 2, cueY, INK.ochre, 'Cue', { head: 7, W: W, H: H });
      }

      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(xBall, yBall, radB, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(xBall, yBall);
      ctx.lineTo(xBall + radB * Math.cos(rotB), yBall + radB * Math.sin(rotB));
      ctx.stroke();

      if (state.showVectors) {
        drawArrow(ctx, xBall, yBall, xBall + 34, yBall, INK.blue, 'v_cm', { head: 6.5, W: W, H: H });
        if (isConverging) {
          drawArrow(ctx, xBall + 4, yTable - 4, xBall - 24, yTable - 4, INK.red, 'f_k', { head: 6, W: W, H: H });
        }
      }
      ctx.restore();

      // Top-right mini convergence graph v(t) & ωR(t)
      var cgx = Math.round(W * 0.56), cgw = W - cgx - 18, cgy = 44, cgh = Math.max(76, H * 0.38);
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      roundRect(ctx, cgx, cgy, cgw, cgh, 8);
      ctx.fill();
      ctx.stroke();
      var cpL = cgx + 24, cpR = cgx + cgw - 16, cpT = cgy + 22, cpB = cgy + cgh - 12;
      var wInit = hitHeight === 'below' ? lerp(cpB, cpT, 0.18) : (hitHeight === 'above' ? lerp(cpB, cpT, 0.72) : cpB);
      var vFinalY = lerp(cpB, cpT, hitHeight === 'below' ? 0.48 : 0.72);
      var xConv = hitHeight === 'above' ? cpL : lerp(cpL, cpR, 0.72);
      ctx.strokeStyle = INK.blue;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cpL, lerp(cpB, cpT, 0.85));
      ctx.lineTo(xConv, vFinalY);
      ctx.lineTo(cpR, vFinalY);
      ctx.stroke();
      ctx.strokeStyle = INK.emerald;
      ctx.beginPath();
      ctx.moveTo(cpL, wInit);
      ctx.lineTo(xConv, vFinalY);
      ctx.lineTo(cpR, vFinalY);
      ctx.stroke();
      ctx.fillStyle = INK.ink;
      ctx.font = '800 9.5px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(isOut ? 'v_cm & ωR converge at rolling!' : 'Translational (Blue) vs Spin Speed (Green)', cgx + 10, cgy + 12);
      ctx.restore();

      var cueHud = [
        { text: hitHeight === 'above' ? 'Sweet spot h = ⅖R ⇒ instant rolling without slipping!' : 'f_k slows v_cm and spins up ω until v_cm = ω·R', color: INK.emerald }
      ];
      drawReadoutHUD(ctx, (scene && scene.hudLines) || cueHud, 12, 10, state, scene, W, H);
    } else {
      // Turntable sliding block + radial spring/force
      var cxT = W * 0.28, cyT = H * 0.56;
      var R_T = Math.min(H * 0.27, W * 0.145);
      var thT = -u * 2.2;
      var bx = cxT + rFrac * R_T * Math.cos(thT);
      var by = cyT + rFrac * R_T * Math.sin(thT);

      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cxT, cyT, R_T, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawSpring(ctx, cxT, cyT, bx, by, 5, 4.5, INK.ochre);
      ctx.translate(bx, by);
      ctx.rotate(thT);
      ctx.fillStyle = INK.redFill;
      ctx.strokeStyle = INK.ink;
      roundRect(ctx, -9, -9, 18, 18, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawPivotDot(ctx, cxT, cyT, 4.5);

      if (state.showVectors) {
        var acL = clamp(12 + rFrac * 18, 10, 28);
        drawArrow(ctx, bx, by, bx - acL * Math.cos(thT), by - acL * Math.sin(thT), INK.red, 'a_c', { head: 6, W: W, H: H });
        var vL = clamp(12 + rFrac * 18, 10, 28);
        drawArrow(ctx, bx, by, bx + vL * Math.sin(thT), by - vL * Math.cos(thT), INK.blue, 'v = ωr', { head: 6, W: W, H: H });
      }

      // Right bar gauge for I(r) and a_c = ω²r
      var tx = Math.round(W * 0.56), tw = W - tx - 18, ty = 56, thB = H - ty - 28;
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      roundRect(ctx, tx, ty, tw, thB, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK.ink;
      ctx.font = '800 10.5px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Radial Distance (r / R = ' + rFrac.toFixed(2) + ')', tx + 14, ty + 24);
      ctx.fillStyle = '#e2e8f0';
      roundRect(ctx, tx + 14, ty + 34, tw - 28, 16, 5);
      ctx.fill();
      ctx.fillStyle = INK.emerald;
      roundRect(ctx, tx + 14, ty + 34, (tw - 28) * rFrac, 16, 5);
      ctx.fill();
      ctx.fillStyle = INK.ink;
      ctx.fillText(isOut ? 'System Rotational Inertia (I_disk + m·r²)' : 'Resistance to Spin Change', tx + 14, ty + thB * 0.56);
      ctx.fillStyle = '#e2e8f0';
      roundRect(ctx, tx + 14, ty + thB * 0.56 + 10, tw - 28, 16, 5);
      ctx.fill();
      ctx.fillStyle = INK.red;
      roundRect(ctx, tx + 14, ty + thB * 0.56 + 10, (tw - 28) * (0.25 + 0.75 * rFrac * rFrac), 16, 5);
      ctx.fill();
      ctx.restore();

      var ttHud = [
        { text: 'v = ω·r and a_c = ω²·r both grow linearly with r', color: INK.blue },
        { text: 'Moving block outward raises total I = I_0 + m·r²', color: INK.emerald }
      ];
      drawReadoutHUD(ctx, (scene && scene.hudLines) || ttHud, 12, 10, state, scene, W, H);
    }
  }

  // ============================================================================
  // LAB DEFINITIONS (Controls, Modes & Neutral Default Parameters)
  // ============================================================================

  var LABS = {
    disk_kinematics: {
      id: 'disk_kinematics',
      render: renderDiskKinematics,
      defaults: { w0: 2.0, alpha: 1.0, rFrac: 0.75 },
      controls: [
        { key: 'w0', type: 'range', label: 'Initial ω₀', min: -4.0, max: 4.0, step: 0.5, unit: ' rad/s' },
        { key: 'alpha', type: 'range', label: 'Angular α', min: -2.5, max: 2.5, step: 0.25, unit: ' rad/s²' },
        { key: 'rFrac', type: 'range', label: 'Point P Radius', min: 0.25, max: 0.95, step: 0.05, unit: ' R' }
      ]
    },
    coupled_motion: {
      id: 'coupled_motion',
      render: renderCoupledMotion,
      defaults: { subMode: 'belt', ratio: 1.75, inclineDeg: 20, rollShape: 'sphere' },
      controls: [
        { key: 'subMode', type: 'pills', label: 'System', options: [{ v: 'belt', l: 'Belt' }, { v: 'gears', l: 'Meshed Gears' }, { v: 'ramp', l: 'Rolling Ramp' }] },
        { key: 'ratio', type: 'range', label: 'R₁ / R₂', min: 0.5, max: 2.0, step: 0.25, unit: '×', when: function (p) { return p.subMode !== 'ramp'; } },
        { key: 'inclineDeg', type: 'range', label: 'Incline θ', min: 12, max: 32, step: 2, unit: '°', when: function (p) { return p.subMode === 'ramp'; } },
        { key: 'rollShape', type: 'pills', label: 'Shape', options: [{ v: 'sphere', l: 'Sphere' }, { v: 'disk', l: 'Disk' }, { v: 'hoop', l: 'Hoop' }], when: function (p) { return p.subMode === 'ramp'; } }
      ]
    },
    torque_lever_lab: {
      id: 'torque_lever_lab',
      render: renderTorqueLeverLab,
      defaults: { subMode: 'free', rFrac: 0.75, angleDeg: 60, forceMag: 1.25 },
      controls: [
        { key: 'subMode', type: 'pills', label: 'Mode', options: [{ v: 'free', l: 'Free Spin' }, { v: 'balance', l: 'Equilibrium' }] },
        { key: 'rFrac', type: 'range', label: 'Distance r', min: 0.20, max: 1.00, step: 0.05, unit: ' L' },
        { key: 'angleDeg', type: 'range', label: 'Angle θ', min: 0, max: 180, step: 5, unit: '°' },
        { key: 'forceMag', type: 'range', label: 'Force F', min: 0.5, max: 2.0, step: 0.25, unit: ' F₀' }
      ]
    },
    inertia_lab: {
      id: 'inertia_lab',
      render: renderInertiaLab,
      defaults: { subMode: 'masses', rFrac: 0.70, axisShift: 0.20, massScale: 1.0 },
      controls: [
        { key: 'subMode', type: 'pills', label: 'Setup', options: [{ v: 'masses', l: 'Two Masses' }, { v: 'parallel_axis', l: 'Shift Axis d' }, { v: 'shapes', l: 'Shape Compare' }] },
        { key: 'rFrac', type: 'range', label: 'Mass Radius r', min: 0.20, max: 0.95, step: 0.05, unit: ' R', when: function (p) { return p.subMode === 'masses'; } },
        { key: 'axisShift', type: 'range', label: 'Axis Shift d', min: 0.0, max: 0.50, step: 0.05, unit: ' L', when: function (p) { return p.subMode === 'parallel_axis'; } },
        { key: 'massScale', type: 'range', label: 'Mass M', min: 0.5, max: 2.0, step: 0.25, unit: ' M₀' }
      ]
    },
    pulley_dynamics: {
      id: 'pulley_dynamics',
      render: renderPulleyDynamics,
      defaults: { subMode: 'single', radiusR: 1.0, pulleyMass: 2.0, hangMass: 1.0 },
      controls: [
        { key: 'subMode', type: 'pills', label: 'System', options: [{ v: 'single', l: 'Single Pulley' }, { v: 'compare', l: 'Compare R_A / R_B' }, { v: 'unroll', l: 'Paper Rolls' }] },
        { key: 'radiusR', type: 'range', label: 'Radius R', min: 0.6, max: 1.6, step: 0.1, unit: ' R₀', when: function (p) { return p.subMode !== 'unroll'; } },
        { key: 'pulleyMass', type: 'range', label: 'Pulley Mass M', min: 0.0, max: 4.0, step: 0.5, unit: ' m₀', when: function (p) { return p.subMode === 'single'; } },
        { key: 'hangMass', type: 'range', label: 'Hanging m', min: 0.5, max: 3.0, step: 0.25, unit: ' m₀', when: function (p) { return p.subMode === 'single'; } }
      ]
    },
    impulse_coupling: {
      id: 'impulse_coupling',
      render: renderImpulseCoupling,
      defaults: { subMode: 'clay_drop', rFrac: 0.75, hitHeight: 'center' },
      controls: [
        { key: 'subMode', type: 'pills', label: 'System', options: [{ v: 'clay_drop', l: 'Clay Drop' }, { v: 'cue_strike', l: 'Cue Strike' }, { v: 'turntable_slide', l: 'Turntable' }] },
        { key: 'rFrac', type: 'range', label: 'Radius r', min: 0.20, max: 0.95, step: 0.05, unit: ' R', when: function (p) { return p.subMode !== 'cue_strike'; } },
        { key: 'hitHeight', type: 'pills', label: 'Strike Height', options: [{ v: 'below', l: 'Below CM' }, { v: 'center', l: 'At CM' }, { v: 'above', l: 'Sweet Spot (+⅖R)' }], when: function (p) { return p.subMode === 'cue_strike'; } }
      ]
    }
  };

  var RENDERERS = {};
  Object.keys(LABS).forEach(function (k) {
    RENDERERS[k] = LABS[k].render;
  });

  // ============================================================================
  // CATALOG REGISTRY & MODAL ENGINE
  // ============================================================================

  var SCENE_CATALOG = {};

  function registerUnitScenes(entries) {
    if (!entries || typeof entries !== 'object') return;
    Object.keys(entries).forEach(function (qid) {
      var entry = entries[qid];
      if (!entry) return;
      // Preserve explicit lab name or fall back safely
      if (!entry.lab && entry.template && LABS[entry.template]) {
        entry.lab = entry.template;
      }
      SCENE_CATALOG[qid] = entry;
    });
  }

  var modalEl = null;
  var rafId = null;
  var keyListenerAttached = false;
  var activeState = {
    questionId: null,
    scene: null,
    lab: null,
    mode: 'setup',
    allowModeToggle: false,
    sequence: null,
    seqIndex: -1,
    simTime: 0,
    playing: true,
    speed: 1,
    showVectors: true,
    params: {},
    lastTs: 0,
    onClose: null
  };

  function getDefaultParamsForScene(scene, lab) {
    var out = {};
    var d = lab.defaults || {};
    Object.keys(d).forEach(function (k) { out[k] = d[k]; });
    if (scene && scene.defaultMode != null) out.subMode = scene.defaultMode;
    if (scene && scene.defaultParams && typeof scene.defaultParams === 'object') {
      Object.keys(scene.defaultParams).forEach(function (k) { out[k] = scene.defaultParams[k]; });
    }
    return out;
  }

  function ensureModalStyles() {
    if (document.getElementById('ink-anim-styles')) return;
    var st = document.createElement('style');
    st.id = 'ink-anim-styles';
    st.textContent = [
      '#ink-anim-backdrop{position:fixed;inset:0;z-index:9999;background:rgba(4,7,16,0.84);backdrop-filter:blur(7px);display:none;align-items:center;justify-content:center;padding:12px;}',
      '#ink-anim-backdrop.open{display:flex;}',
      '#ink-anim-dialog{width:min(920px,95vw);max-height:92vh;background:#0b1120;border:1px solid #334155;border-radius:18px;box-shadow:0 28px 70px rgba(0,0,0,0.72);overflow:hidden;color:#f1f5f9;font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column;}',
      '#ink-anim-body{flex:1 1 auto;overflow-y:auto;min-height:0;padding:12px 16px;background:#0f172a;}',
      '#ink-anim-canvas{width:100%;height:clamp(235px,38vh,330px);border-radius:12px;border:1px solid #cbd5e1;display:block;background:#f8f9fb;}',
      '#ink-anim-controls{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:10px 12px;margin-top:10px;border-radius:12px;background:#090d16;border:1px solid #1e293b;}',
      '.ink-ctrl-group{display:flex;align-items:center;gap:7px;font-size:11.5px;font-weight:700;color:#cbd5e1;}',
      '.ink-ctrl-group input[type=range]{width:105px;accent-color:#06b6d4;cursor:pointer;}',
      '.ink-ctrl-val{min-width:54px;font-family:"JetBrains Mono",monospace;font-size:11px;color:#38bdf8;font-weight:800;}',
      '.ink-pill{padding:4px 9px;border-radius:7px;border:1px solid #334155;background:#1e293b;color:#cbd5e1;font-size:11px;font-weight:700;cursor:pointer;transition:all 120ms;}',
      '.ink-pill.active{background:#0284c7;border-color:#38bdf8;color:#fff;}',
      '.ink-btn{padding:5px 11px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#e2e8f0;font-size:11.5px;font-weight:700;cursor:pointer;transition:all 120ms;}',
      '.ink-btn:hover:not(:disabled){background:#334155;border-color:#64748b;}',
      '.ink-btn:disabled{opacity:0.42;cursor:not-allowed;}',
      '.ink-btn.active{background:#0284c7;border-color:#38bdf8;color:#fff;}'
    ].join('');
    document.head.appendChild(st);
  }

  function renderParameterControls() {
    var box = document.getElementById('ink-anim-controls');
    if (!box || !activeState.lab) return;
    box.innerHTML = '';

    var ctrls = activeState.lab.controls || [];
    ctrls.forEach(function (ctrl) {
      if (typeof ctrl.when === 'function' && !ctrl.when(activeState.params)) return;
      var wrap = document.createElement('div');
      wrap.className = 'ink-ctrl-group';

      var lbl = document.createElement('span');
      lbl.textContent = formatPhysicsText(ctrl.label) + ':';
      wrap.appendChild(lbl);

      if (ctrl.type === 'pills') {
        var pillRow = document.createElement('div');
        pillRow.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;';
        ctrl.options.forEach(function (opt) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'ink-pill' + (activeState.params[ctrl.key] === opt.v ? ' active' : '');
          b.textContent = formatPhysicsText(opt.l);
          b.addEventListener('click', function () {
            activeState.params[ctrl.key] = opt.v;
            renderParameterControls();
            drawFrame();
          });
          pillRow.appendChild(b);
        });
        wrap.appendChild(pillRow);
      } else if (ctrl.type === 'range') {
        var inp = document.createElement('input');
        inp.type = 'range';
        inp.min = String(ctrl.min);
        inp.max = String(ctrl.max);
        inp.step = String(ctrl.step);
        inp.value = String(activeState.params[ctrl.key]);

        var valSpan = document.createElement('span');
        valSpan.className = 'ink-ctrl-val';
        var decimals = String(ctrl.step).indexOf('.') >= 0 ? String(ctrl.step).split('.')[1].length : 0;
        valSpan.textContent = Number(inp.value).toFixed(decimals) + (ctrl.unit || '');

        inp.addEventListener('input', function () {
          var v = Number(inp.value);
          activeState.params[ctrl.key] = v;
          valSpan.textContent = v.toFixed(decimals) + (ctrl.unit || '');
          drawFrame();
        });
        wrap.appendChild(inp);
        wrap.appendChild(valSpan);
      }
      box.appendChild(wrap);
    });

    var resetParamsBtn = document.createElement('button');
    resetParamsBtn.type = 'button';
    resetParamsBtn.className = 'ink-btn';
    resetParamsBtn.style.marginLeft = 'auto';
    resetParamsBtn.textContent = '↺ Reset Params';
    resetParamsBtn.addEventListener('click', function () {
      activeState.params = getDefaultParamsForScene(activeState.scene, activeState.lab);
      activeState.simTime = 0;
      renderParameterControls();
      drawFrame();
    });
    box.appendChild(resetParamsBtn);
  }

  function syncPlayButton() {
    var btn = document.getElementById('ink-anim-play');
    if (btn) btn.textContent = activeState.playing ? '❚❚ Pause' : '▶ Play';
  }

  function drawFrame() {
    var canvas = document.getElementById('ink-anim-canvas');
    if (!canvas || !activeState.lab || !activeState.scene) return;
    var rect = canvas.getBoundingClientRect();
    var cssW = Math.max(320, Math.round(rect.width || 760));
    var cssH = Math.max(230, Math.round(rect.height || 310));
    var dpr = Math.min(2, global.devicePixelRatio || 1);
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    activeState.lab.render(ctx, cssW, cssH, activeState.scene, activeState.simTime, activeState);

    var scrub = document.getElementById('ink-anim-scrubber');
    var readout = document.getElementById('ink-anim-treadout');
    if (scrub) scrub.value = Math.round(activeState.simTime * 100);
    if (readout) readout.textContent = activeState.simTime.toFixed(2) + 's';
  }

  function loop(ts) {
    if (!modalEl || !modalEl.classList.contains('open')) return;
    if (!activeState.lastTs) activeState.lastTs = ts;
    var dt = Math.min(0.05, (ts - activeState.lastTs) / 1000);
    activeState.lastTs = ts;

    if (activeState.playing && activeState.lab) {
      activeState.simTime += dt * (activeState.speed || 1);
      if (activeState.simTime >= MAX_SIM_TIME) {
        activeState.simTime = 0;
      }
      drawFrame();
    }
    rafId = global.requestAnimationFrame(loop);
  }

  function applyModeToModalUI() {
    if (!modalEl || !activeState.scene) return;
    var scene = activeState.scene;
    var pill = document.getElementById('ink-anim-mode-pill');
    var teacherToggle = document.getElementById('ink-anim-teacher-toggle');
    var takeawayEl = document.getElementById('ink-anim-takeaway');
    var seqNav = document.getElementById('ink-anim-seq-nav');
    var seqPrev = document.getElementById('ink-anim-seq-prev');
    var seqNext = document.getElementById('ink-anim-seq-next');
    var seqLbl = document.getElementById('ink-anim-seq-label');

    if (teacherToggle) {
      teacherToggle.style.display = activeState.allowModeToggle ? 'inline-flex' : 'none';
      teacherToggle.textContent = activeState.mode === 'setup' ? 'Teacher: Show Equations' : 'Teacher: Hide Equations';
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
      pill.textContent = 'Explore Concept (Full Scaffolding)';
      pill.style.background = 'rgba(217,142,4,0.22)';
      pill.style.color = '#fcd34d';
      pill.style.border = '1px solid rgba(217,142,4,0.5)';
      var obsHtml = '<strong style="color:#fcd34d;">Explore Concept:</strong> ' + formatPhysicsText(scene.explorePrompt || 'Tweak the parameters above to test how changing variables affects the motion.');
      if (!activeState.allowModeToggle) {
        obsHtml += '<div style="margin-top:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:7px;border-top:1px solid #1e293b;">' +
          '<span style="color:#94a3b8;font-size:11.5px;">Experiment freely — answer on the question card to unlock quantitative equations.</span>' +
          '<button type="button" id="ink-anim-answer-btn" class="ink-btn" style="background:#b45309;border-color:#f59e0b;color:#fff;">✓ Back to Answer Question</button>' +
          '</div>';
      }
      takeawayEl.innerHTML = obsHtml;
      var ansBtn = document.getElementById('ink-anim-answer-btn');
      if (ansBtn) ansBtn.addEventListener('click', closeModal);
    } else {
      pill.textContent = 'Interactive Concept Sim';
      pill.style.background = 'rgba(11,135,112,0.22)';
      pill.style.color = '#5eead4';
      pill.style.border = '1px solid rgba(11,135,112,0.5)';
      takeawayEl.innerHTML = '<strong style="color:#5eead4;">Physics Takeaway:</strong> ' + formatPhysicsText(scene.outcomeNote || '');
    }

    renderParameterControls();
    syncPlayButton();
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
      activeState.playing = !activeState.playing;
      syncPlayButton();
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      activeState.simTime = 0;
      drawFrame();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      activeState.playing = false;
      activeState.simTime = clamp(activeState.simTime + (e.key === 'ArrowRight' ? 0.15 : -0.15), 0, MAX_SIM_TIME);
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
      '  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 16px;border-bottom:1px solid #1e293b;background:#090d16;flex-wrap:wrap;flex-shrink:0;">',
      '    <div>',
      '      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">',
      '        <span id="ink-anim-mode-pill" style="font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.06em;padding:2px 8px;border-radius:999px;"></span>',
      '        <span id="ink-anim-subtitle" style="font-size:11px;color:#94a3b8;font-weight:700;"></span>',
      '      </div>',
      '      <h3 id="ink-anim-title" style="margin:2px 0 0;font-size:15.5px;font-weight:900;color:#f8fafc;"></h3>',
      '    </div>',
      '    <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">',
      '      <div id="ink-anim-seq-nav" style="display:none;align-items:center;gap:5px;padding-right:6px;border-right:1px solid #1e293b;">',
      '        <button type="button" id="ink-anim-seq-prev" class="ink-btn">← Prev</button>',
      '        <span id="ink-anim-seq-label" style="font-size:11px;font-weight:800;color:#94a3b8;min-width:44px;text-align:center;"></span>',
      '        <button type="button" id="ink-anim-seq-next" class="ink-btn">Next →</button>',
      '      </div>',
      '      <button type="button" id="ink-anim-teacher-toggle" class="ink-btn" style="display:none;background:#1e1b4b;border-color:#6366f1;color:#c7d2fe;"></button>',
      '      <button type="button" id="ink-anim-close" class="ink-btn">✕ Close</button>',
      '    </div>',
      '  </div>',
      '  <div id="ink-anim-body">',
      '    <canvas id="ink-anim-canvas"></canvas>',
      '    <div id="ink-anim-controls"></div>',
      '    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:9px;">',
      '      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">',
      '        <button type="button" id="ink-anim-play" class="ink-btn active">❚❚ Pause</button>',
      '        <button type="button" id="ink-anim-reset-t" class="ink-btn">↺ Reset Time</button>',
      '      </div>',
      '      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">',
      '        <button type="button" class="ink-btn ink-spd" data-spd="0.25">0.25×</button>',
      '        <button type="button" class="ink-btn ink-spd" data-spd="0.5">0.5×</button>',
      '        <button type="button" class="ink-btn ink-spd active" data-spd="1">1×</button>',
      '        <button type="button" id="ink-anim-vectors" class="ink-btn active">Vectors</button>',
      '      </div>',
      '    </div>',
      '    <div style="display:flex;align-items:center;gap:10px;margin-top:8px;">',
      '      <input id="ink-anim-scrubber" type="range" min="0" max="400" value="0" style="flex:1;accent-color:#06b6d4;cursor:pointer;">',
      '      <span id="ink-anim-treadout" style="font-size:11px;font-weight:800;color:#94a3b8;min-width:44px;text-align:right;">0.00s</span>',
      '    </div>',
      '  </div>',
      '  <div id="ink-anim-takeaway" style="padding:10px 16px;border-top:1px solid #1e293b;background:#070b14;font-size:12.5px;color:#cbd5e1;line-height:1.45;flex-shrink:0;"></div>',
      '</div>'
    ].join('');
    document.body.appendChild(modalEl);

    modalEl.addEventListener('click', function (e) {
      if (e.target === modalEl) closeModal();
    });
    document.getElementById('ink-anim-close').addEventListener('click', closeModal);
    document.getElementById('ink-anim-seq-prev').addEventListener('click', function () { stepSequence(-1); });
    document.getElementById('ink-anim-seq-next').addEventListener('click', function () { stepSequence(1); });

    document.getElementById('ink-anim-play').addEventListener('click', function () {
      activeState.playing = !activeState.playing;
      syncPlayButton();
    });
    document.getElementById('ink-anim-reset-t').addEventListener('click', function () {
      activeState.simTime = 0;
      activeState.playing = true;
      syncPlayButton();
      drawFrame();
    });
    document.getElementById('ink-anim-scrubber').addEventListener('input', function (e) {
      activeState.playing = false;
      activeState.simTime = Number(e.target.value) / 100;
      syncPlayButton();
      drawFrame();
    });
    document.getElementById('ink-anim-vectors').addEventListener('click', function (e) {
      activeState.showVectors = !activeState.showVectors;
      e.target.classList.toggle('active', activeState.showVectors);
      drawFrame();
    });
    modalEl.querySelectorAll('.ink-spd').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeState.speed = Number(btn.dataset.spd) || 1;
        modalEl.querySelectorAll('.ink-spd').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
      });
    });
    document.getElementById('ink-anim-teacher-toggle').addEventListener('click', function () {
      if (!activeState.allowModeToggle) return;
      activeState.mode = activeState.mode === 'setup' ? 'outcome' : 'setup';
      applyModeToModalUI();
      drawFrame();
    });
  }

  function hasScene(questionId) {
    return !!(questionId && SCENE_CATALOG[questionId]);
  }

  function getSceneMeta(questionId) {
    var sc = SCENE_CATALOG[questionId];
    if (!sc) return null;
    var labName = sc.lab || sc.template;
    return {
      title: sc.title,
      subtitle: sc.subtitle,
      lab: labName
    };
  }

  function openModal(questionId, mode, opts) {
    var scene = SCENE_CATALOG[questionId];
    if (!scene) return false;
    var lab = LABS[scene.lab || scene.template];
    if (!lab) return false;
    ensureModalDOM();

    activeState.questionId = questionId;
    activeState.scene = scene;
    activeState.lab = lab;
    activeState.mode = mode === 'setup' ? 'setup' : 'outcome';
    activeState.allowModeToggle = Boolean(opts && opts.allowModeToggle);
    activeState.sequence = (opts && Array.isArray(opts.sequence)) ? opts.sequence.filter(function (id) { return !!SCENE_CATALOG[id]; }) : null;
    activeState.seqIndex = activeState.sequence ? activeState.sequence.indexOf(questionId) : -1;
    activeState.simTime = 0;
    activeState.playing = true;
    activeState.params = getDefaultParamsForScene(scene, lab);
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
    filterHudForTopic: filterHudForTopic,
    hasScene: hasScene,
    getSceneMeta: getSceneMeta,
    openModal: openModal,
    closeModal: closeModal,
    _catalog: SCENE_CATALOG,
    _renderers: RENDERERS,
    _labs: LABS
  };
})(typeof window !== 'undefined' ? window : globalThis);
