/**
 * VectorSelect Inkworks Physics Scenario Animator (Unit 5: Torque & Rotational Dynamics)
 * Self-contained 2D HiDPI Inkworks drafting-sheet animation engine.
 * Public API: window.PhysicsSceneAnimator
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
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy);
    if (len < 5) {
      if (label) {
        ctx.save();
        ctx.fillStyle = color || INK.inkSoft;
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, x1, y1 - 8);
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

    if (label) {
      ctx.font = opts.font || '800 11px "JetBrains Mono", monospace';
      ctx.textAlign = opts.labelAlign || 'center';
      ctx.textBaseline = opts.labelBaseline || 'bottom';
      var lx = opts.labelX != null ? opts.labelX : (x1 + x2) / 2;
      var ly = opts.labelY != null ? opts.labelY : Math.min(y1, y2) - 5;
      ctx.fillText(label, lx, ly);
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
      ctx.fillText(label, cx + (r + 14) * Math.cos(mid), cy + (r + 14) * Math.sin(mid));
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
      ctx.fillText(label, x, y - (r || 6) - 6);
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
    ctx.fillText(label || 'CM', x, y + 17);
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

  // Strictly suppressed in Setup mode so unlearned formulas NEVER leak!
  function drawReadoutHUD(ctx, lines, x, y, state) {
    if (!state || state.mode !== 'outcome') return;
    if (!lines || !lines.length) return;
    ctx.save();
    ctx.font = '700 11px "JetBrains Mono", monospace';
    var maxW = 148;
    lines.forEach(function (l) {
      maxW = Math.max(maxW, ctx.measureText(l.text).width + 22);
    });
    var h = lines.length * 18 + 14;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.93)';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.3;
    roundRect(ctx, x, y, maxW, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    lines.forEach(function (l, idx) {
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
    ctx.fillText(title, x + 10, y + 12);
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = INK.inkSoft;
    ctx.fillText(yLabel, x + 6, y + 26);
    ctx.textAlign = 'right';
    ctx.fillText(xLabel, px0 + gxW, py0 + 13);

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
      drawCurvedSpinArc(ctx, cx, cy - 92, 24, -Math.PI * 0.85, true, INK.emerald, 'omega = const');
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
        ctx.fillText(p.label || ('P' + (idx + 1)), px + 11 * Math.cos(ang + 0.4), py + 11 * Math.sin(ang + 0.4));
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
        drawCurvedSpinArc(ctx, cx, cy, R + 16, -Math.PI * 0.75, omega > 0, INK.emerald, vCfg.omegaLabel || 'omega');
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
      var gTitle = isOut ? (vCfg.graphTitle || 'omega(t) Graph') : (vCfg.setupGraphTitle || 'Given Graph');
      drawMiniGraph(ctx, W - 240, 56, 222, 165, gTitle, gt === 'torque_pulse' ? 'tau' : 'omega', 't', fn, isOut ? t : 1, INK.blue);
    }

    drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines || [
      { text: 'All disk points share omega & alpha', color: INK.emerald },
      { text: 'v = r*omega,  a_t = r*alpha,  a_c = r*omega^2', color: INK.ink }
    ], 14, 12, state);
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
        // Exact external tangent geometry for unequal circles!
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
        // Moving non-slip belt bead on bottom run (CCW wheel moves bottom belt rightward)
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
        ctx.fillText(w.lbl, w.x, cy + Math.max(r1, r2) + 22);
        drawCurvedSpinArc(ctx, w.x, cy, w.r + 14, -Math.PI * 0.7, subtype === 'belt' || idx === 0, idx === 0 ? INK.blue : INK.red, idx === 0 ? 'omega_1' : 'omega_2');
        ctx.restore();
      });

      drawReadoutHUD(ctx, vCfg.hudLines || [
        { text: 'Non-slip contact => v_rim,1 = v_rim,2', color: INK.emerald },
        { text: 'R_1 * omega_1 = R_2 * omega_2', color: INK.ink }
      ], 14, 12, state);
    } else if (subtype === 'ramp_ball') {
      // Exact tangent geometry so ball sits FLUSH (0.00 px gap) on the inclined ramp at all t!
      var xStart = 90, yTop = 120, xEnd = W - 90, yEnd = groundY;
      var rdx = xEnd - xStart, rdy = yEnd - yTop;
      var rLen = Math.hypot(rdx, rdy);
      var tx = rdx / rLen, ty = rdy / rLen; // unit vector down-ramp
      var nx = ty, ny = -tx; // unit vector upward perpendicular to ramp surface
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

      var s = t * t; // true constant acceleration down incline from rest at t = 0
      var dist0 = rad * 1.4;
      var distMax = rLen - rad * 2.4;
      var dist = lerp(dist0, distMax, s);
      var bx = xStart + dist * tx + rad * nx;
      var by = yTop + dist * ty + rad * ny;
      var rot = (dist - dist0) / rad; // exact no-slip clockwise angle!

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
        drawArrow(ctx, bx + rad * nx * 1.15, by + rad * ny * 1.15, bx + rad * nx * 1.15 + tx * vArrowLen, by + rad * ny * 1.15 + ty * vArrowLen, INK.blue, isOut ? 'v_cm = omega*R' : 'v', {});
      }
      drawReadoutHUD(ctx, [
        { text: 'Rolling without slipping: v_cm = omega * R', color: INK.emerald },
        { text: 'a_cm = alpha * R  =>  alpha = v_f / (R * t)', color: INK.ink }
      ], 14, 12, state);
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
          var th = (carX / wh.r); // moving left (-x): rolls CCW (-theta)? Wait: moving left shrinks carX so x/r turns CCW! Exact!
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
        drawReadoutHUD(ctx, [
          { text: 'Same translational v_cm for both axles!', color: INK.emerald },
          { text: 'omega = v_cm / r => smaller wheel spins FASTER', color: INK.red }
        ], 14, 12, state);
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
        drawReadoutHUD(ctx, vCfg.hudLines || [
          { text: subtype === 'slip_disk' ? 'Frictionless surface -> v & omega independent!' : 'Rolling at constant v_cm & omega => net tau = 0', color: INK.ink }
        ], 14, 12, state);
      }
    } else {
      // billiard_cue: Pure sliding -> friction f_k -> rolling without slipping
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
        thB = 0; // pure sliding, omega = 0
        vCur = 1.0;
        drawArrow(ctx, 50, groundY - radB, bx - radB - 6, groundY - radB, INK.ochre, 'Cue Strike v_0', {});
      } else if (t <= rollStart) {
        var uSlip = (t - freezeT) / (rollStart - freezeT);
        vCur = lerp(1.0, 5 / 7, uSlip);
        bx = lerp(225, W * 0.64, uSlip);
        thB = uSlip * uSlip * 3.8;
        drawArrow(ctx, bx + 16, groundY + 24, bx - 32, groundY + 24, INK.red, isOut ? 'f_k = mu_k m g (left)' : 'f_k', { labelY: groundY + 42 });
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

      drawArrow(ctx, bx, groundY - radB * 2 - 14, bx + vCur * 64, groundY - radB * 2 - 14, INK.blue, isOut && t > rollStart ? 'v = 5/7 v_0' : 'v', {});
      if (isOut) {
        drawMiniGraph(ctx, W - 228, 48, 212, 138, 'v(t) vs omega*R(t)', 'speed', 't',
          function (u) { return u < 0.62 ? lerp(0.95, 0.68, u / 0.62) : 0.68; }, t, INK.blue,
          function (u) { return u < 0.62 ? lerp(0.05, 0.68, u / 0.62) : 0.68; }, INK.red);
      }
      drawReadoutHUD(ctx, [
        { text: 'Slip: a = -mu_k g, alpha = +(5/2)(mu_k g/R)', color: INK.red },
        { text: 'No-slip when v = omega*R => t = 2v_0/(7mu_k g)', color: INK.emerald }
      ], 14, 12, state);
    }

    drawPredictionOverlay(ctx, W, t, freezeT, isOut);
  }

  // =========================================================================
  // TEMPLATE 3: PULLEY_HANGING_BLOCK (Side-by-Side Pulley A vs B + Fixed CCW/Horiz!)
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
      // Side-by-side Pulley A (larger R_A) and Pulley B (smaller R_B)!
      var sameA = Boolean(vCfg.sameLinearAccel != null ? vCfg.sameLinearAccel : scene.sameLinearAccel);
      var axA = W * 0.29, axB = W * 0.69, py = 108;
      var RA = 60, RB = 34;
      var u = t <= freezeT ? 0 : (t - freezeT) / (1 - freezeT);
      var cueDrop = (t <= freezeT ? easeInOut(preFrac) * 6 : 6);
      var dropA = cueDrop + u * u * (sameA ? 96 : 112);
      var dropB = cueDrop + u * u * (sameA ? 96 : 66);
      var thA = dropA / RA;
      var thB = dropB / RB;

      [
        { x: axA, R: RA, th: thA, drop: dropA, col: INK.blueFill, accent: INK.blue, name: 'Pulley A (Larger R_A)', alphaTag: sameA ? 'alpha_A (smaller)' : 'alpha_A (larger)' },
        { x: axB, R: RB, th: thB, drop: dropB, col: INK.redFill, accent: INK.red, name: 'Pulley B (Smaller R_B)', alphaTag: sameA ? 'alpha_B (larger)' : 'alpha_B (smaller)' }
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

        // Radius callout arrow
        drawArrow(ctx, p.x, py, p.x - p.R * 0.85, py - p.R * 0.52, p.accent, p.R === RA ? 'R_A' : 'R_B', { head: 6, width: 1.6 });

        // Hanging string + block on right rim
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

        // Animated acceleration cue arrow during Setup & Outcome
        var arrowLen = lerp(12, sameA ? 34 : (p.R === RA ? 40 : 24), t <= freezeT ? preFrac : 1);
        drawArrow(ctx, rx, blkY + 38, rx, blkY + 38 + arrowLen, p.accent, sameA ? 'a (same)' : 'F', { head: 6.5, labelX: rx + 26, labelY: blkY + 55 });

        ctx.fillStyle = INK.ink;
        ctx.font = '800 11px Inter, system-ui, sans-serif';
        ctx.fillText(p.name, p.x, 26);
        if (isOut && u > 0.08) {
          drawCurvedSpinArc(ctx, p.x, py, p.R + 13, -Math.PI * 0.72, false, p.accent, p.alphaTag);
        }
        ctx.restore();
      });

      drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines || (sameA ? [
        { text: 'Both blocks fall together (same linear a)', color: INK.emerald },
        { text: 'Non-slipping string: Delta s = R * Delta theta', color: INK.blue },
        { text: 'a = R * alpha  =>  larger R_A has smaller alpha_A', color: INK.ink }
      ] : [
        { text: 'Same F & same I => torque tau = F * R', color: INK.blue },
        { text: 'Larger R_A gets larger tau => spins faster!', color: INK.emerald }
      ]), 14, 12, state);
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

      [{ x: x1, y: y1, th: 0, col: INK.blueFill, lbl: isOut ? 'Roll 1 (g)' : 'Roll 1 (h_1)' },
       { x: x2, y: y2, th: rot2, col: INK.redFill, lbl: isOut ? 'Roll 2 (2g/3)' : 'Roll 2 (h_2)' }].forEach(function (rl) {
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
        // Setup animation cue: initial hold/release downward gravity pointers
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
      drawReadoutHUD(ctx, [
        { text: 'Roll 1: F_net = Mg => a_1 = g', color: INK.blue },
        { text: 'Roll 2: T reduces net F => a_2 = 2/3 g', color: INK.red },
        { text: 'Same landing t_1 since h_2 = 2/3 h_1!', color: INK.emerald }
      ], 14, 12, state);
    } else if (subtype === 'horiz_pull') {
      // Block on RIGHT rim moves DOWN, pulley spins CLOCKWISE, horizontal string pulls LEFT from TOP!
      var px = W * 0.52, py = 122, R = 48;
      var uH = t <= freezeT ? 0 : (t - freezeT) / (1 - freezeT);
      var dist = uH * uH * 75;
      var rot = dist / R; // Positive = Clockwise!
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
      drawReadoutHUD(ctx, [
        { text: 'Clockwise alpha => tau_block > tau_F', color: INK.emerald },
        { text: 'So horizontal pull F < T_vertical!', color: INK.ink }
      ], 14, 12, state);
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
      ctx.fillText(vCfg.massLabel || 'm', rxCord, blkY + 20);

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
        ctx.fillText('M_2', lxCord, lBlkY + 17);
      }
      ctx.restore();

      drawReadoutHUD(ctx, vCfg.hudLines || [
        { text: 'Translational: mg - T = m*a', color: INK.red },
        { text: 'Rotational: T*R = I*alpha  (a = R*alpha)', color: INK.blue },
        { text: 'Solid pulley I = 1/2 M R^2 => a < g', color: INK.emerald }
      ], 14, 12, state);
    }

    drawPredictionOverlay(ctx, W, t, freezeT, isOut);
  }

  // =========================================================================
  // TEMPLATE 4: TORQUE_ROD_PIVOT (World Gravity + Horizontal Cable + Topic Safe!)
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

    var isTopic53 = String(scene.subtitle || '').indexOf('5.3') >= 0;
    var defaultHud = isTopic53
      ? [
          { text: 'Torque: tau = r * F * sin(theta) = r_perp * F', color: INK.red },
          { text: 'Direction: CCW (+) vs CW (-)', color: INK.emerald }
        ]
      : [
          { text: 'tau = r * F * sin(theta) = r_perp * F', color: INK.red },
          { text: tiltSign === 0 ? 'sum tau = 0 (Rotational Equilibrium)' : 'Net nonzero tau => alpha = tau_net / I', color: INK.emerald }
        ];
    drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines || defaultHud, 14, 12, state);
    drawPredictionOverlay(ctx, W, t, freezeT, isOut);
  }

  // =========================================================================
  // TEMPLATE 5: INERTIA_MASS_RIG
  // =========================================================================
  function renderInertiaMassRig(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.32;
    var isOut = state.mode === 'outcome';
    var preFrac = clamp(t / freezeT, 0, 1);
    var subtype = vCfg.subtype || scene.subtype || 'spheres_rod';
    var cx = W * 0.44, cy = H * 0.54;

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
      ctx.fillText(vCfg.axisLabel || 'Rotation Axis', axPx, 40);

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
        ctx.fillText(nd.m || 'm', nx, cy + 4);
        // Animate radial distance bracket from axis during Setup & Outcome
        if (Math.abs(nx - axPx) > 22) {
          var rxTarget = lerp(axPx, nx, preFrac);
          drawArrow(ctx, axPx, cy + 36 + idx * 14, rxTarget, cy + 36 + idx * 14, INK.emerald, 'r', { head: 5.5, width: 1.5 });
        }
      });

      if (state.showCM) drawCMMarker(ctx, cx, cy, 'CM');
      ctx.restore();
    }

    drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines || [
      { text: 'I = Sum(m_i * r_i^2)  &  I = I_cm + M d^2', color: INK.emerald },
      { text: 'Mass farther from axis => MUCH larger I!', color: INK.ink }
    ], 14, 12, state);
    drawPredictionOverlay(ctx, W, t, freezeT, isOut);
  }

  // =========================================================================
  // TEMPLATE 6: TURNTABLE_ROD_SPRING (Spin-Up -> Proportional Spring Stretch!)
  // =========================================================================
  function renderTurntableRodSpring(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.30;
    var isOut = state.mode === 'outcome';
    var cx = W * 0.45, cy = H * 0.54;
    var Rplat = 128; // corresponds to 2d
    var dPx = Rplat / 2;

    var preFrac = clamp(t / freezeT, 0, 1);
    var rotAng, ext;
    if (vCfg.isFbdTop) {
      rotAng = -Math.PI / 2;
      ext = dPx;
    } else if (t <= freezeT) {
      // Spin accelerates smoothly from rest -> spring stretches smoothly proportional to omega^2!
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
    drawCurvedSpinArc(ctx, cx, cy, Rplat + 14, -Math.PI * 0.85, true, INK.emerald, vCfg.isFbdTop ? 'omega = const' : (t <= freezeT ? 'Spinning up' : 'omega = const'));
    if (isOut || vCfg.isFbdTop) {
      drawArrow(ctx, bx, by, lerp(bx, cx, 0.45), lerp(by, cy, 0.45), INK.red, isOut ? 'F_s = m*omega^2*(2d)' : 'F_s', {});
    }
    ctx.restore();

    drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines || [
      { text: 'Block orbits at r = d + d/2 + d/2 = 2d', color: INK.blue },
      { text: 'Spring tension: k*(d/2) = m * omega^2 * (2d)', color: INK.red }
    ], 14, 12, state);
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

  // =========================================================================
  // 125 UNIT 5 SCENE CATALOG ENTRIES (ZERO SPOILERS IN SETUP HINTS!)
  // =========================================================================

  var UNIT5_SCENE_CATALOG = {
    // --- APP1 5.1 (8 MCQs) ---
    app1_unit5_5_1_q1: { title: 'Falling Blocks & Unequal Pulley Radii', subtitle: 'APP1 5.1 • Q1', template: 'pulley_hanging_block', subtype: 'compare_pulleys', sameLinearAccel: true, setupHint: 'Pulley A has a larger radius than Pulley B, while both blocks fall with the same downward linear acceleration.', outcomeNote: 'Since both blocks move through the same linear distance s = R * theta (with a = R * alpha), larger-radius Pulley A has a SMALLER angular acceleration alpha!' },
    app1_unit5_5_1_q2: { title: 'Ball Rolling Without Slipping Down Ramp', subtitle: 'APP1 5.1 • Q2', template: 'belt_gears_rolling', subtype: 'ramp_ball', setupHint: 'A ball of radius R starts from rest at the top of the ramp and rolls without slipping to the bottom.', outcomeNote: 'Rolling without slipping ties linear speed v to omega * R, giving omega_f = v/R and angular acceleration alpha = v / (R * t).' },
    app1_unit5_5_1_q3: { title: 'Belt-Connected Wheels (R_2 = 2 R_1)', subtitle: 'APP1 5.1 • Q3', template: 'belt_gears_rolling', subtype: 'belt', r1: 72, r2: 36, lbl1: 'Wheel 2 (2R)', lbl2: 'Wheel 1 (R)', setupHint: 'A single non-slipping belt connects the rims of Wheel 2 (larger radius) and Wheel 1 (smaller radius).', outcomeNote: 'Because every point on the belt moves at one linear speed v = R_1 * omega_1 = R_2 * omega_2, Wheel 1 spins twice as fast (omega_1 = 2 omega_2).' },
    app1_unit5_5_1_q4: { title: 'Insect Walking Down Spinning Cone', subtitle: 'APP1 5.1 • Q4', template: 'spinning_disk_points', subMode: 'cone', alphaMode: 'const', setupHint: 'The solid cone spins steadily while the insect walks from Point A (near tip) down to Point B (wider base).', outcomeNote: 'Every point on the rigid cone has identical angular speed omega, while linear speed v = r * omega is GREATER at Point B.' },
    app1_unit5_5_1_q5: { title: 'Spinning Disk From Rest: Instantaneous v at P', subtitle: 'APP1 5.1 • Q5', template: 'spinning_disk_points', pts: [{ r: 78, label: 'P' }], setupHint: 'Point P sits at distance r from the center as the disk speeds up uniformly from rest over time t.', outcomeNote: 'With constant angular acceleration from rest, omega_f = 2*omega_avg = 2*theta/t, so instantaneous linear speed is v = 2*r*theta/t.' },
    app1_unit5_5_1_q6: { title: 'Two People on Park Disk (r/2 vs r)', subtitle: 'APP1 5.1 • Q6', template: 'spinning_disk_points', pts: [{ r: 48, label: 'Person 1 (r/2)' }, { r: 96, label: 'Person 2 (r)', offsetAng: 1.5 }], setupHint: 'Person 1 sits halfway to the rim and Person 2 sits at the rim as the disk speeds up from rest.', outcomeNote: 'Both share the exact same angular acceleration alpha, while Person 2 at radius r has TWICE the tangential acceleration!' },
    app1_unit5_5_1_q7: { title: 'String Unwinding From Disk Axle', subtitle: 'APP1 5.1 • Q7', template: 'spinning_disk_points', subMode: 'axle_pull', alphaMode: 'const', variants: [{ label: 'Original Axle r', axleR: 26, pullLabel: 'v' }, { label: 'Larger Axle > r', axleR: 46, pullLabel: 'v_new > v' }], setupHint: 'Observe how far the string must unwind for each full turn when switching to a larger-radius axle.', outcomeNote: 'Keeping the same disk angular speed omega_0 with a larger axle radius requires a GREATER string pull speed (v = r_axle * omega_0).' },
    app1_unit5_5_1_q8: { title: 'Two Points X & Y on Accelerating Disk', subtitle: 'APP1 5.1 • Q8', template: 'spinning_disk_points', pts: [{ r: 42, label: 'X' }, { r: 88, label: 'Y', offsetAng: 2.0 }], setupHint: 'Compare the rotation angle swept and arc path covered by inner Point X vs outer Point Y.', outcomeNote: 'Both points rotate together at the same angular speed omega_X = omega_Y, while outer Point Y moves faster linearly (v_Y > v_X).' },

    // --- APP1 5.2 (3 Graph/Diagram MCQs) ---
    app1_unit5_5_2_q1: { title: 'Fan Angular Velocity Graph Area', subtitle: 'APP1 5.2 • Q1', template: 'spinning_disk_points', graphType: 'omega_curve', graphTitle: 'omega(t) -> Area = Delta theta', setupGraphTitle: 'Fan omega(t) Graph', setupHint: 'Inspect the curve of angular velocity vs. time for the spinning fan.', outcomeNote: 'Just like v(t) area equals displacement, the area under omega(t) gives total angular displacement Delta theta.' },
    app1_unit5_5_2_q2: { title: 'Swinging Rod From theta_1 to theta_2', subtitle: 'APP1 5.2 • Q2', template: 'torque_rod_pivot', baseAngleDeg: 55, tiltSign: 1, pivotFrac: 0, setupHint: 'Observe the starting angle theta_1 and final angle theta_2 swept over time interval t.', outcomeNote: 'Average angular speed is total angular change divided by time: omega_avg = (theta_2 - theta_1) / t.' },
    app1_unit5_5_2_q4: { title: 'Linear omega(t) vs Constant alpha', subtitle: 'APP1 5.2 • Q4', template: 'spinning_disk_points', graphType: 'omega_const_acc', graphTitle: 'omega(t) Linear Slope', setupGraphTitle: 'Wheel omega(t) Graph', setupHint: 'Examine the straight-line shape of the wheel angular velocity vs. time graph.', outcomeNote: 'A straight line on omega(t) means constant slope, confirming constant angular acceleration alpha.' },

    // --- APP1 5.3 (9 Torque MCQs) ---
    app1_unit5_5_3_q1: { title: 'Matching Torque at New Distance & Angle', subtitle: 'APP1 5.3 • Q1', template: 'torque_rod_pivot', pivotFrac: 0, forces: [{ posFrac: 0.7, angleDeg: -50, label: 'F', color: INK.red }], setupHint: 'Notice both where the force acts along the rod and the angle at which it pushes.', outcomeNote: 'Torque depends on the perpendicular force component times lever arm: matching r * sin(theta) yields identical torque.' },
    app1_unit5_5_3_q2: { title: 'Two Fans on Hexagonal Platform', subtitle: 'APP1 5.3 • Q2', template: 'spinning_disk_points', isHex: true, graphType: 'torque_pulse', graphOutcomeOnly: true, graphTitle: 'tau_net vs F_2', forces: [{ angDeg: 0, forceDeg: 90, label: 'F_1' }, { angDeg: 180, forceDeg: -90, label: 'F_2' }], setupHint: 'Observe the direction each fan pushes relative to the center pivot as F_2 increases.', outcomeNote: 'Both fans push clockwise together, so net torque grows linearly starting above zero at 2 r F_1.' },
    app1_unit5_5_3_q3: { title: 'Center-Pivoted Rod: Maximum Net Torque', subtitle: 'APP1 5.3 • Q3', template: 'torque_rod_pivot', pivotFrac: 0.5, variants: [{ label: 'Opposite Forces (Add!)', tiltSign: 1, forces: [{ posFrac: 0, angleDeg: 90, label: 'F' }, { posFrac: 1, angleDeg: -90, label: 'F' }] }, { label: 'Same Side (Cancel)', tiltSign: 0, forces: [{ posFrac: 0, angleDeg: -90, label: 'F' }, { posFrac: 1, angleDeg: -90, label: 'F' }] }], setupHint: 'Notice which direction each end force tends to turn the center-pivoted rod.', outcomeNote: 'Opposite vertical forces on opposite ends turn the rod in the same rotational sense and add to maximize net torque.' },
    app1_unit5_5_3_q4: { title: 'Three Forces on Massless Beam About Center P', subtitle: 'APP1 5.3 • Q4', template: 'torque_rod_pivot', pivotFrac: 0.5, forces: [{ posFrac: 0, angleDeg: -90, label: 'F_1' }, { posFrac: 0.5, angleDeg: -90, label: 'F_2' }, { posFrac: 1, angleDeg: -45, label: 'F_3' }], setupHint: 'Notice where each of the three forces acts relative to center pivot Point P.', outcomeNote: 'Forces acting at P have zero lever arm; compare clockwise vs. counterclockwise turning effects of the outer forces.' },
    app1_unit5_5_3_q5: { title: 'Comparing Four Forces on Pivoted Rod', subtitle: 'APP1 5.3 • Q5', template: 'torque_rod_pivot', pivotFrac: 0, showLeverArm: true, forces: [{ posFrac: 0.35, angleDeg: -90, label: 'F_1' }, { posFrac: 0.65, angleDeg: -45, label: 'F_2' }, { posFrac: 1.0, angleDeg: -90, label: 'F_max', color: INK.emerald }], setupHint: 'Compare both distance from the pivot dot and the angle of each equal-magnitude force arrow.', outcomeNote: 'Acting perpendicular to the rod at the greatest distance maximizes lever arm and torque.' },
    app1_unit5_5_3_q6: { title: 'Where Single Perpendicular Force Maximizes Torque', subtitle: 'APP1 5.3 • Q6', template: 'torque_rod_pivot', pivotFrac: 0, forces: [{ posFrac: 1.0, angleDeg: -90, label: 'At Right Edge (L)', color: INK.emerald }], setupHint: 'Imagine pushing perpendicular to the rod at the pivot, at its midpoint, or at its right edge.', outcomeNote: 'Pushing perpendicular at the farthest edge (r = L) maximizes lever arm and torque.' },
    app1_unit5_5_3_q7: { title: 'Wall-Pivoted Rod Held by Horizontal Cable', subtitle: 'APP1 5.3 • Q7', template: 'torque_rod_pivot', pivotFrac: 0, wallCable: true, horizontalCable: true, baseAngleDeg: -32, tiltSign: 0, forces: [{ posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'mg', color: INK.blue }, { posFrac: 1.0, angleDeg: 180, worldFrame: true, label: 'T', color: INK.ochre }], setupHint: 'Gravity pulls straight down at the rod midpoint while the horizontal cable pulls left at the tip.', outcomeNote: 'CCW cable tension torque balances CW gravity torque about the wall hinge.' },
    app1_unit5_5_3_q8: { title: '6-Spoke Wheel With Rim Masses: Net Torque', subtitle: 'APP1 5.3 • Q8', template: 'inertia_mass_rig', subtype: 'spoke_wheel', masses: [2, 3, 1, 2, 1, 3], setupHint: 'Compare the hanging weights on the left side of the central axle vs. the right side.', outcomeNote: 'Weigh each mass by its horizontal distance from the central vertical axis to compute net torque.' },
    app1_unit5_5_3_q9: { title: 'Torque Graph as Force Angle Increases 0 -> 90 deg', subtitle: 'APP1 5.3 • Q9', template: 'torque_rod_pivot', pivotFrac: 0, forces: [{ posFrac: 0.5, angleDeg: -15, sweep: true, sweepEndDeg: -90, label: 'F(theta)' }], setupHint: 'Watch how the force angle opens up from nearly along the rod toward perpendicular.', outcomeNote: 'As theta increases from 0 to 90 degrees, perpendicular component grows sinusoidally toward its peak at 90 deg.' },

    // --- APP1 5.4 (8 Rotational Inertia MCQs) ---
    app1_unit5_5_4_q1: { title: 'Three Spheres Rig: Rotational Inertia Sum', subtitle: 'APP1 5.4 • Q1', template: 'inertia_mass_rig', subtype: 'spheres_rod', nodes: [{ pos: 0.1, m: 'm' }, { pos: 0.5, m: '2m' }, { pos: 0.9, m: 'm' }], setupHint: 'Compare how far each sphere sits from each candidate rotation axis.', outcomeNote: 'Only perpendicular distance r_i from the chosen axis contributes m_i * r_i^2.' },
    app1_unit5_5_4_q3: { title: 'Cylinder Rotational Inertia About 4 Axes', subtitle: 'APP1 5.4 • Q3', template: 'inertia_mass_rig', subtype: 'spheres_rod', variants: [{ label: 'Through End (Perp)', axisFrac: 0 }, { label: 'Through CM (Perp)', axisFrac: 0.5 }], setupHint: 'Notice where the cylinder mass sits relative to an axis through its end vs. through its center.', outcomeNote: 'Shifting the perpendicular axis to the end moves most cylinder mass farther away, maximizing I.' },
    app1_unit5_5_4_q4: { title: 'Parallel-Axis Theorem Comparison', subtitle: 'APP1 5.4 • Q4', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.78, axisLabel: 'Offset Axis (+d)', setupHint: 'Compare an axis passing through the center of mass against a parallel offset axis.', outcomeNote: 'Any axis parallel to and shifted from the CM strictly increases rotational inertia by M d^2.' },
    app1_unit5_5_4_q5: { title: 'Rectangle of Four Spheres: Long vs Short Axis', subtitle: 'APP1 5.4 • Q5', template: 'inertia_mass_rig', subtype: 'spheres_rod', variants: [{ label: 'Short Axis (Greater r)', nodes: [{ pos: 0.1, m: '2m', size: 1.5 }, { pos: 0.9, m: '2m', size: 1.5 }] }, { label: 'Long Axis (Closer r)', nodes: [{ pos: 0.3, m: '2m' }, { pos: 0.7, m: '2m' }] }], setupHint: 'Check how far the four equal spheres lie from the short bisecting axis vs. long axis.', outcomeNote: 'Rotating about the short bisector places all spheres twice as far out, increasing I by a factor of 4.' },
    app1_unit5_5_4_q6: { title: 'Three Spheres Along x-Axis Pivoted at x=0', subtitle: 'APP1 5.4 • Q6', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.05, nodes: [{ pos: 0.35, m: 'm_1' }, { pos: 0.65, m: 'm_2' }, { pos: 0.95, m: 'm_3' }], setupHint: 'Measure each sphere distance along the light rod starting from the left-end pivot.', outcomeNote: 'Spheres farther from x = 0 dominate because distance enters squared in m r^2.' },
    app1_unit5_5_4_q7: { title: 'Rod + Disk Composite About Dashed Axis', subtitle: 'APP1 5.4 • Q7', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.25, nodes: [{ pos: 0.25, m: 'Rod M' }, { pos: 0.75, m: 'Disk M', size: 2 }], setupHint: 'Compare how far the rod mass vs. the equal-mass disk sits from the dashed rotation axis.', outcomeNote: 'Total I adds both pieces, with the offset disk contributing extra M d^2.' },
    app1_unit5_5_4_q8: { title: 'Square Frame of Four Identical Rods', subtitle: 'APP1 5.4 • Q8', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.5, nodes: [{ pos: 0.12, m: 'Side M', size: 1.6 }, { pos: 0.88, m: 'Side M', size: 1.6 }], setupHint: 'Notice two side rods are parallel to the vertical axis while two horizontal rods cross it.', outcomeNote: 'Sum each rod contribution individually about the central vertical axis.' },
    app1_unit5_5_4_q9: { title: 'Two-Sphere Dumbbell Rotational Inertia', subtitle: 'APP1 5.4 • Q9', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.5, nodes: [{ pos: 0.1, m: 'm' }, { pos: 0.9, m: 'm' }], setupHint: 'Both equal spheres sit equidistant on opposite sides of the central axis.', outcomeNote: 'Each sphere at L/2 contributes m(L/2)^2, summing to 1/2 m L^2.' },

    // --- APP1 5.5 (8 Equilibrium MCQs) ---
    app1_unit5_5_5_q1: { title: 'Hinged Rectangular Block Held in Equilibrium', subtitle: 'APP1 5.5 • Q1', template: 'torque_rod_pivot', isBlock: true, pivotFrac: 1.0, tiltSign: 0, forces: [{ posFrac: 0.0, angleDeg: -90, label: 'F_hold', color: INK.red }, { posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'Mg', color: INK.blue }], setupHint: 'Notice where gravity acts on the rectangular block vs. where F_hold supports the left side.', outcomeNote: 'At equilibrium, CCW gravity torque about the right hinge balances CW torque from F_hold.' },
    app1_unit5_5_5_q2: { title: 'Dual-Rim Pulley Supporting Two Hanging Blocks', subtitle: 'APP1 5.5 • Q2', template: 'pulley_hanging_block', subtype: 'dual_rim', cw: true, setupHint: 'One block hangs from the inner rim (radius r) while the other hangs from the outer rim (radius R).', outcomeNote: 'Balancing opposite torques requires a smaller weight on the outer rim to match a heavier block on the inner rim.' },
    app1_unit5_5_5_q3: { title: 'Four Equal Forces Applied Briefly to Disk', subtitle: 'APP1 5.5 • Q3', template: 'spinning_disk_points', dir: -1, forces: [{ angDeg: 0, forceDeg: 90, label: 'F' }, { angDeg: 90, forceDeg: 180, label: 'F' }, { angDeg: 180, forceDeg: -90, label: 'F' }, { angDeg: 270, forceDeg: 180, label: 'F' }], setupHint: 'Check which forces create turning torque around the center and which point opposite each other.', outcomeNote: 'Net clockwise torque produces clockwise spin while unbalanced horizontal/vertical components determine CM motion.' },
    app1_unit5_5_5_q4: { title: 'Identifying Rotational Equilibrium in omega(t) Graphs', subtitle: 'APP1 5.5 • Q4', template: 'spinning_disk_points', alphaMode: 'const', graphType: 'omega_const_acc', graphTitle: 'Flat omega(t) => alpha = 0', setupGraphTitle: 'omega(t) Graph', setupHint: 'Look at what rotational equilibrium implies about how fast the disk spins over time.', outcomeNote: 'Rotational equilibrium means alpha = 0, so angular velocity omega stays completely constant (horizontal line!).' },
    app1_unit5_5_5_q6: { title: 'Releasing Horizontal vs Angled Bar From Pivot', subtitle: 'APP1 5.5 • Q6', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: -1, showCM: true, forces: [{ posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'mg', color: INK.blue }], setupHint: 'Watch gravity pull straight downward at the bar midpoint as the bar swings down.', outcomeNote: 'The horizontal release position maximizes the horizontal lever arm from the pivot to gravity.' },
    app1_unit5_5_5_q7: { title: 'Massless Meterstick Under Three Forces', subtitle: 'APP1 5.5 • Q7', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 0, forces: [{ posFrac: 0.3, angleDeg: -90, label: 'F_1' }, { posFrac: 0.7, angleDeg: -90, label: 'F_2' }, { posFrac: 1.0, angleDeg: 90, label: 'F_3', color: INK.emerald }], setupHint: 'Two forces push upward while F_3 holds the meterstick from turning about its left end.', outcomeNote: 'For equilibrium, total clockwise torque must equal total counterclockwise torque about the pivot.' },
    app1_unit5_5_5_q8: { title: 'Center-Pivoted Rod in Equilibrium Under Two Forces', subtitle: 'APP1 5.5 • Q8', template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: 0, forces: [{ posFrac: 0.1, angleDeg: -90, label: 'F_L' }, { posFrac: 0.85, angleDeg: -90, label: 'F_R' }], setupHint: 'Compare the distances from the central pivot to the left and right applied forces.', outcomeNote: 'Equal opposite torques require F_L * r_L = F_R * r_R.' },
    app1_unit5_5_5_q9: { title: 'Motor + Rim Brake Spinning at Constant omega', subtitle: 'APP1 5.5 • Q9', template: 'spinning_disk_points', alphaMode: 'const', forces: [{ angDeg: 0, forceDeg: 90, label: 'F_brake', color: INK.red }], setupHint: 'Wheel rotates at a steady speed while the motor drives the axle and a brake rubs the rim.', outcomeNote: 'Constant angular speed means zero net torque: motor torque matches rim brake torque.' },

    // --- APP1 5.6 (9 Rotational N2L MCQs) ---
    app1_unit5_5_6_q1: { title: 'Stacking Second Identical Disk on Axle', subtitle: 'APP1 5.6 • Q1', template: 'spinning_disk_points', variants: [{ label: '1 Disk (I)', radius: 92, forces: [{ angDeg: 90, forceDeg: 0, label: 'F' }] }, { label: '2 Stacked Disks (2I)', radius: 92, layers: [{ r: 92, fill: INK.blueFill }, { r: 82, fill: INK.redFill }], forces: [{ angDeg: 90, forceDeg: 0, label: 'F' }] }], setupHint: 'The exact same rim force pushes first one disk, then two identical stacked disks.', outcomeNote: 'Doubling rotational inertia under unchanged torque cuts angular acceleration in half (alpha = tau / I).' },
    app1_unit5_5_6_q2: { title: 'Comparing Rotational Acceleration About Axes A, B, C', subtitle: 'APP1 5.6 • Q2', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.35, nodes: [{ pos: 0.1, m: 'm' }, { pos: 0.9, m: '2m' }], setupHint: 'Think about how both gravitational turning torque and mass distribution change across axes.', outcomeNote: 'Angular acceleration equals net torque divided by rotational inertia about that axis.' },
    app1_unit5_5_6_q3: { title: 'Motor-Pulley + Hanging Block Tension T', subtitle: 'APP1 5.6 • Q3', template: 'pulley_hanging_block', subtype: 'single_pulley', cw: false, setupHint: 'Motor drives the pulley as the cord unwinds/lifts the hanging block of mass m.', outcomeNote: 'Combine block translation with pulley rotation (a = R*alpha) to relate tension T to motor torque.' },
    app1_unit5_5_6_q4: { title: 'Sliding Blocks Outward Along Spinning Pole', subtitle: 'APP1 5.6 • Q4', template: 'inertia_mass_rig', subtype: 'sliding_pole', setupHint: 'As the pole spins under string tension, both sliding blocks drift outward toward the tips.', outcomeNote: 'Moving blocks outward increases total rotational inertia I, reducing alpha for the same torque!' },
    app1_unit5_5_6_q5: { title: 'Center-Pivoted Top-View Bar Under Two End Forces', subtitle: 'APP1 5.6 • Q5', template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: 1, forces: [{ posFrac: 0, angleDeg: -90, label: 'F_1' }, { posFrac: 1, angleDeg: 90, label: 'F_2' }], setupHint: 'Look from above at the fixed central pivot pin and the two end forces acting on the bar.', outcomeNote: 'Pivot force has zero lever arm, so net torque comes purely from the two end forces.' },
    app1_unit5_5_6_q6: { title: 'Spinning vs Rolling Hoop at Constant Speed', subtitle: 'APP1 5.6 • Q6', template: 'belt_gears_rolling', subtype: 'hoop_compare', variants: [{ label: 'Fig 1: Spin in Place', rolling: false }, { label: 'Fig 2: Roll at Constant v', rolling: true }], setupHint: 'Compare whether angular velocity changes in Figure 1 vs. Figure 2.', outcomeNote: 'Since angular velocity stays CONSTANT in both figures, net torque is ZERO in both!' },
    app1_unit5_5_6_q7: { title: 'Door Pushed by F at Distance d From Hinge', subtitle: 'APP1 5.6 • Q7', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 1, forces: [{ posFrac: 0.65, angleDeg: -90, label: 'F' }], setupHint: 'Door swings open as perpendicular force F pushes at distance d from the hinge.', outcomeNote: 'First find angular acceleration alpha = d*F / I, then find tangential acceleration a_t = r * alpha.' },
    app1_unit5_5_6_q8: { title: 'Disk Unwinding String With Hanging Mass', subtitle: 'APP1 5.6 • Q8', template: 'pulley_hanging_block', subtype: 'single_pulley', cw: true, setupHint: 'String tension pulls downward at the rim of the pivoted disk as the hanging mass accelerates.', outcomeNote: 'Cord tension exerts torque T * R = I * alpha to accelerate the disk.' },
    app1_unit5_5_6_q9: { title: 'Disk Net Acceleration vs Net Torque Comparison', subtitle: 'APP1 5.6 • Q9', template: 'spinning_disk_points', variants: [{ label: 'Equal Rim Forces (Same Sense)', forces: [{ angDeg: 0, forceDeg: -90, label: 'F' }, { angDeg: 180, forceDeg: 90, label: 'F' }] }, { label: 'Opposite Forces (F_cm != 0)', forces: [{ angDeg: 0, forceDeg: -90, label: 'F' }, { angDeg: 180, forceDeg: -90, label: 'F' }] }], setupHint: 'Check both vector sum of forces on CM and rotational turning tendency around CM in each figure.', outcomeNote: 'Opposite rim forces create max torque with F_net = 0; parallel rim forces create 2F CM force with zero torque!' },

    // --- APP1 Semester 1 Unit 5 FRQs (13 parts across 3 FRQs) ---
    app1_sem1_frq_u5_3_p1: { title: 'Paper Rolls: Dropped Roll 1 vs Unrolling Roll 2 FBD', subtitle: 'APP1 FRQ • Part (a)', template: 'pulley_hanging_block', subtype: 'paper_rolls', setupHint: 'Roll 1 drops freely from height h_1 while Roll 2 unrolls from a held top strip at lower height h_2.', outcomeNote: 'Roll 1 experiences only Mg downward; Roll 2 also feels upward tension T from the held paper strip!' },
    app1_sem1_frq_u5_3_p2: { title: 'Paper Rolls: Derive Acceleration Ratio a_2 / a_1', subtitle: 'APP1 FRQ • Part (b)', template: 'pulley_hanging_block', subtype: 'paper_rolls', setupHint: 'Roll 2 starts closer to the floor (h_2 < h_1), yet both rolls hit the floor at the same time t_1.', outcomeNote: 'T*R = (1/2 MR^2)(a_2/R) gives T = 1/2 Ma_2, so Mg - T = Ma_2 yields a_2 = 2/3 g!' },
    app1_sem1_frq_u5_3_p3: { title: 'Paper Rolls: Comparing v(t) Slopes for Roll 1 & Roll 2', subtitle: 'APP1 FRQ • Part (c)', template: 'pulley_hanging_block', subtype: 'paper_rolls', setupHint: 'Compare how rapidly speed increases over time t_1 for Roll 1 vs. unrolling Roll 2.', outcomeNote: 'Roll 2 reaches final speed 2/3 v_1 at time t_1 with 2/3 the slope of Roll 1.' },
    app1_sem1_frq_u5_3_p4: { title: 'Paper Rolls: Connecting FBD Tension to Lower Acceleration', subtitle: 'APP1 FRQ • Part (d)', template: 'pulley_hanging_block', subtype: 'paper_rolls', setupHint: 'Connect the upward strip force on Roll 2 to how fast its downward speed grows.', outcomeNote: 'Upward strip tension lowers downward net force to 2/3 Mg, directly matching its smaller v(t) slope!' },

    app1_sem1_frq_u5_cue_p1: { title: 'Struck Billiard Ball: Linear Speed v(t) While Slipping', subtitle: 'APP1 FRQ • Part (a)', template: 'belt_gears_rolling', subtype: 'billiard_cue', setupHint: 'Ball is struck horizontally through center so it slides initially without spinning across rough felt.', outcomeNote: 'Kinetic friction f_k opposes forward sliding, decreasing CM speed linearly: v(t) = v_0 - mu_k g t.' },
    app1_sem1_frq_u5_cue_p2: { title: 'Struck Billiard Ball: Angular Spin-Up omega(t)', subtitle: 'APP1 FRQ • Part (b)', template: 'belt_gears_rolling', subtype: 'billiard_cue', setupHint: 'Observe the direction of sliding friction at the bottom contact patch relative to the ball center.', outcomeNote: 'Friction torque tau = R f_k spins the ball up clockwise: alpha = 5 mu_k g / (2R).' },
    app1_sem1_frq_u5_cue_p3: { title: 'Struck Billiard Ball: Time to Transition to Pure Rolling', subtitle: 'APP1 FRQ • Part (c)', template: 'belt_gears_rolling', subtype: 'billiard_cue', setupHint: 'Slipping continues until the bottom of the ball stops sliding relative to the table felt.', outcomeNote: 'Pure rolling begins when v(t) = omega(t)*R at t = 2 v_0 / (7 mu_k g) and speed 5/7 v_0!' },
    app1_sem1_frq_u5_cue_p4: { title: 'Struck Billiard Ball: Angular Momentum About Table Point P', subtitle: 'APP1 FRQ • Part (d)', template: 'belt_gears_rolling', subtype: 'billiard_cue', setupHint: 'Trace the lines of action of friction, normal force, and gravity relative to fixed table point P.', outcomeNote: 'All external torques about table point P vanish, keeping angular momentum L_P constant!' },

    app1_sem1_frq_ed_p1a: { title: 'ED Platform: Procedure to Measure Unknown I_0', subtitle: 'APP1 ED FRQ • Part (a)', template: 'spinning_disk_points', subMode: 'clay_drop', setupHint: 'You can apply known torques to the axle and read angle, omega, and alpha over time.', outcomeNote: 'Vary applied torque across trials, extract slope of omega(t) for alpha, and plot tau vs. alpha.' },
    app1_sem1_frq_ed_p1b: { title: 'ED Platform: Linearization & Graphical Slope for I_0', subtitle: 'APP1 ED FRQ • Part (b)', template: 'spinning_disk_points', graphType: 'omega_const_acc', graphOutcomeOnly: true, graphTitle: 'tau = I_0 * alpha', setupHint: 'Think how applied torque relates graphically to measured angular acceleration.', outcomeNote: 'Plotting tau_net vs. alpha yields a straight line through the origin with slope I_0.' },
    app1_sem1_frq_ed_p2: { title: 'ED Clay Drop: Relating Mass M to Spin Slowdown', subtitle: 'APP1 ED FRQ • Part (c)i', template: 'spinning_disk_points', subMode: 'clay_drop', setupHint: 'Lumps of clay of varying mass M stick at edge radius R = 0.4 m onto the platform.', outcomeNote: 'Added edge inertia M R^2 reduces alpha under constant torque: 1/alpha = (R^2/tau)M + I_0/tau.' },
    app1_sem1_frq_ed_p3: { title: 'ED Clay Drop: Linear Plot of 1/alpha vs Clay Mass M', subtitle: 'APP1 ED FRQ • Part (c)ii-iii', template: 'spinning_disk_points', subMode: 'clay_drop', graphType: 'omega_const_acc', graphOutcomeOnly: true, graphTitle: '1/alpha = (R^2/tau)M + I_0/tau', setupHint: 'Compare how changing clay mass M affects measured angular acceleration under constant torque.', outcomeNote: '1/alpha increases linearly with clay mass M with slope R^2/tau and intercept I_0/tau.' },
    app1_sem1_frq_ed_p4: { title: 'ED Clay Drop: Extracting I_0 From Best-Fit Line', subtitle: 'APP1 ED FRQ • Part (d)', template: 'spinning_disk_points', subMode: 'clay_drop', setupHint: 'Relate the y-intercept and slope of your linear fit to platform inertia I_0.', outcomeNote: 'From slope = R^2/tau and y-intercept = I_0/tau, solve I_0 = R^2 * (intercept / slope).' },

    // --- APPC 5.1 (1 Diagram MCQ) ---
    appc_unit5_5_1_q7: { title: 'Bike Wheel Braking: Area Under omega(t) Curve', subtitle: 'APPC 5.1 • Q7', template: 'spinning_disk_points', alphaMode: 'decel', graphType: 'omega_decel', graphTitle: 'Brake omega(t)', setupGraphTitle: 'Wheel omega(t) Graph', setupHint: 'Wheel slows smoothly from initial spin under constant braking until it stops.', outcomeNote: 'Total angular displacement equals area under omega(t); divide by 2*pi for revolutions.' },

    // --- APPC 5.2 (4 Diagram MCQs) ---
    appc_unit5_5_2_q5: { title: 'Belt-Driven Unequal Disks: Comparing Rim Speed & omega', subtitle: 'APPC 5.2 • Q5', template: 'belt_gears_rolling', subtype: 'belt', r1: 76, r2: 40, lbl1: 'Left (Large)', lbl2: 'Right (Small)', setupHint: 'A tight non-slipping belt runs over both the large left disk and small right disk.', outcomeNote: 'Shared belt speed forces v_rim equal, so the smaller disk turns at higher angular speed.' },
    appc_unit5_5_2_q7: { title: 'Race Car Moving Left: Small Front vs Large Rear Tire', subtitle: 'APPC 5.2 • Q7', template: 'belt_gears_rolling', subtype: 'car_wheels', setupHint: 'Both front and rear tires roll without slipping as the car translates leftward.', outcomeNote: 'Since both axles travel at identical car speed v, the smaller front tire spins faster (v = omega * r).' },
    appc_unit5_5_2_q8: { title: 'Two Coins on Spinning Disk: Outer vs Inner', subtitle: 'APPC 5.2 • Q8', template: 'spinning_disk_points', pts: [{ r: 36, label: 'Inner' }, { r: 86, label: 'Outer', offsetAng: 2.3 }], alphaMode: 'const', setupHint: 'Both coins ride without slipping on the spinning disk at different radii.', outcomeNote: 'Both share omega while linear speed (r*omega) and centripetal acceleration (r*omega^2) are larger for the outer coin.' },
    appc_unit5_5_2_q9: { title: 'Carrot & Pea on Clockwise Plate (r_p > r_c)', subtitle: 'APPC 5.2 • Q9', template: 'spinning_disk_points', dir: -1, pts: [{ r: 44, label: 'Carrot' }, { r: 86, label: 'Pea', offsetAng: 1.6 }], setupHint: 'Pea sits farther from the center than the carrot as the plate rotates clockwise.', outcomeNote: 'Tangential speed and acceleration scale proportionally with radial distance r.' },

    // --- APPC 5.3 (9 Torque & Cross Product MCQs) ---
    appc_unit5_5_3_q1: { title: 'Rightward Force F at Three Pivot Choices on Disk', subtitle: 'APPC 5.3 • Q1', template: 'spinning_disk_points', forces: [{ angDeg: 40, forceDeg: 0, label: 'F_right' }], setupHint: 'Compare the perpendicular distance from the line of action of F to each pivot choice.', outcomeNote: 'Greater perpendicular offset from the force line yields greater torque.' },
    appc_unit5_5_3_q2: { title: 'Cross-Product Torque r x F on 2D Bar', subtitle: 'APPC 5.3 • Q2', template: 'torque_rod_pivot', pivotFrac: 0, showLeverArm: true, baseAngleDeg: -35, forces: [{ posFrac: 1, angleDeg: -55, label: 'F = 10 N' }], setupHint: 'Note the angle between the bar direction from the origin pivot and the force vector.', outcomeNote: 'Compute cross product r x F = r F sin(phi) with right-hand rule direction.' },
    appc_unit5_5_3_q3: { title: 'Wall Pole Held by Angled Rope to Ring', subtitle: 'APPC 5.3 • Q3', template: 'torque_rod_pivot', pivotFrac: 0, wallCable: true, forces: [{ posFrac: 1.0, angleDeg: -140, label: 'T_rope' }], setupHint: 'Horizontal pole of length L is anchored by an angled rope attached h meters up the wall.', outcomeNote: 'Use pole length L and rope height h to resolve T sin(theta) at the tip.' },
    appc_unit5_5_3_q4: { title: '3D Position & Force Cross Product Torque About z-Axis', subtitle: 'APPC 5.3 • Q4', template: 'torque_rod_pivot', pivotFrac: 0, showLeverArm: true, baseAngleDeg: -25, forces: [{ posFrac: 0.9, angleDeg: -110, label: 'r x F' }], setupHint: 'Trace the xy-plane position vector and force vector relative to the z rotation axis.', outcomeNote: 'z-torque equals (x F_y - y F_x) by the vector cross product.' },
    appc_unit5_5_3_q5: { title: 'Center-Pivoted Horizontal Bar Under Two End Forces', subtitle: 'APPC 5.3 • Q5', template: 'torque_rod_pivot', pivotFrac: 0.5, forces: [{ posFrac: 0, angleDeg: 90, label: 'F_1' }, { posFrac: 1, angleDeg: -90, label: 'F_2' }], setupHint: 'Determine whether each end force twists clockwise or counterclockwise about the center.', outcomeNote: 'Add signed CCW (+) and CW (-) torques around the central pivot.' },
    appc_unit5_5_3_q6: { title: 'Rod Held Horizontal by Tip Force at Angle theta', subtitle: 'APPC 5.3 • Q6', template: 'torque_rod_pivot', pivotFrac: 0, baseAngleDeg: 0, showLeverArm: true, forces: [{ posFrac: 1.0, angleDeg: -135, label: 'F', color: INK.red }, { posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'Mg', color: INK.blue }], setupHint: 'Compare resolving the tip force perpendicular to the rod vs. extending its line of action to find lever arm.', outcomeNote: 'Both L*(F sin theta) and (L sin theta)*F are algebraically identical!' },
    appc_unit5_5_3_q7: { title: 'Concentric Pulley Wheels Pulled by Two Students', subtitle: 'APPC 5.3 • Q7', template: 'spinning_disk_points', layers: [{ r: 94, fill: INK.blueFill }, { r: 52, fill: INK.redFill }], forces: [{ r: 94, angDeg: 0, forceDeg: 90, label: 'F_out' }, { r: 52, angDeg: 180, forceDeg: -90, label: 'F_in', color: INK.blue }], setupHint: 'Students pull downward on strings wrapped around inner radius R_1 and outer radius R_2.', outcomeNote: 'Both radii and both pull magnitudes are needed to compare torques R_1 F_1 vs R_2 F_2.' },
    appc_unit5_5_3_q8: { title: 'Right-Hinged Board Under Three Upward Forces', subtitle: 'APPC 5.3 • Q8', template: 'torque_rod_pivot', pivotFrac: 1.0, forces: [{ posFrac: 0.1, angleDeg: -90, label: 'F_1' }, { posFrac: 0.45, angleDeg: -90, label: 'F_2' }, { posFrac: 0.8, angleDeg: -90, label: 'F_3' }], setupHint: 'Remember the hinge pivot sits at the RIGHT end of the board!', outcomeNote: 'Measure each force distance r from the right hinge to rank torques.' },
    appc_unit5_5_3_q9: { title: 'Bottom-Pivoted Rod Released From Small Angle', subtitle: 'APPC 5.3 • Q9', template: 'torque_rod_pivot', pivotFrac: 0, baseAngleDeg: -72, tiltSign: -1, showCM: true, forces: [{ posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'Mg', color: INK.blue }], setupHint: 'Watch how the horizontal offset from the bottom pivot to the rod CM grows as it tips.', outcomeNote: 'Gravitational torque tau = (L/2) Mg sin(theta) grows with tilt angle theta from vertical!' },

    // --- APPC 5.4 (8 Calculus & Parallel-Axis Inertia MCQs) ---
    appc_unit5_5_4_q1: { title: 'Four Corner Spheres Forming Square Frame', subtitle: 'APPC 5.4 • Q1', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.5, nodes: [{ pos: 0.15, m: '2m', size: 1.4 }, { pos: 0.85, m: '2m', size: 1.4 }], setupHint: 'Determine the perpendicular distance from the central rotation axis to all four corner spheres.', outcomeNote: 'Total I sums m r_i^2 across all four equidistant corner masses.' },
    appc_unit5_5_4_q3: { title: 'Non-Uniform Cone Hung Vertically From Tip: Calculus Integral', subtitle: 'APPC 5.4 • Q3', template: 'spinning_disk_points', subMode: 'cone', setupHint: 'Mass density grows as C x^2 moving from the tip down toward the wide base.', outcomeNote: 'Integrate dI = x^2 dm = C x^4 dx from 0 to H to get tip rotational inertia.' },
    appc_unit5_5_4_q4: { title: 'Comparing Three Rod-Sphere Systems About Axes', subtitle: 'APPC 5.4 • Q4', template: 'inertia_mass_rig', subtype: 'spheres_rod', variants: [{ label: 'One Mass at L', nodes: [{ pos: 0.85, m: '2m' }] }, { label: 'Two Masses Balanced', nodes: [{ pos: 0.15, m: 'm' }, { pos: 0.85, m: 'm' }] }], setupHint: 'Notice how masses sit symmetrically or asymmetrically at identical radial distances.', outcomeNote: 'Rotational inertia depends only on Sum(m_i r_i^2), regardless of which side mass sits on.' },
    appc_unit5_5_4_q5: { title: 'Uniform Rod End vs Doubled Same-Material Rod', subtitle: 'APPC 5.4 • Q5', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0, nodes: [{ pos: 0.5, m: 'L, M' }, { pos: 0.95, m: '2L -> 2M, 8I!' }], setupHint: 'Doubling the length of a uniform rod made of the same material also changes its mass!', outcomeNote: 'Both mass (x2) and squared length (x4) grow, multiplying rotational inertia by 8!' },
    appc_unit5_5_4_q6: { title: 'Non-Uniform Rods A, B, C Pivoted at Left End', subtitle: 'APPC 5.4 • Q6', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0, nodes: [{ pos: 0.25, m: 'Dense Near' }, { pos: 0.85, m: 'Dense Far', size: 1.8 }], setupHint: 'All three rods share total mass M, but concentrate mass differently along the rod.', outcomeNote: 'Concentrating more mass near the far tip maximizes Int r^2 dm.' },
    appc_unit5_5_4_q7: { title: 'Uniform Rectangular Plate: Axes X, Y, Z', subtitle: 'APPC 5.4 • Q7', template: 'inertia_mass_rig', subtype: 'spheres_rod', variants: [{ label: 'Center Axis (I_cm)', axisFrac: 0.5 }, { label: 'Corner Axis (Max d!)', axisFrac: 0.05 }], setupHint: 'Compare how far each axis lies from the plate center of mass.', outcomeNote: 'Parallel-Axis Theorem I = I_cm + M d^2 makes the corner axis largest.' },
    appc_unit5_5_4_q8: { title: 'Equal-Mass Disks of Different Radii With Rim Axes', subtitle: 'APPC 5.4 • Q8', template: 'spinning_disk_points', layers: [{ r: 96, fill: INK.blueFill }, { r: 64, fill: INK.redFill }], setupHint: 'Compare shifting the axis from the center to the rim for equal-mass disks.', outcomeNote: 'Applying I_cm + M d^2 about rim axes scales with R^2.' },
    appc_unit5_5_4_q9: { title: 'Comparing Three Two-Sphere Dumbbells', subtitle: 'APPC 5.4 • Q9', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.5, nodes: [{ pos: 0.15, m: 'm' }, { pos: 0.85, m: 'm' }], setupHint: 'Compare both mass sizes and distances from each dumbbell rotation axis.', outcomeNote: 'Radius enters squared (r^2), outweighing proportional mass changes.' },

    // --- APPC 5.5 (8 Equilibrium & Dynamics MCQs) ---
    appc_unit5_5_5_q2: { title: 'Overhanging Board on Platform Verge of Tipping', subtitle: 'APPC 5.5 • Q2', template: 'torque_rod_pivot', pivotFrac: 0.33, tiltSign: 0, showCM: true, forces: [{ posFrac: 0.0, angleDeg: 90, worldFrame: true, label: 'M_blocks g' }, { posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'mg', color: INK.blue }], setupHint: 'Right before tipping, the entire support force concentrates right at the platform edge!', outcomeNote: 'Balance stabilizing block weight on the left against overhanging board weight on the right.' },
    appc_unit5_5_5_q3: { title: 'Hanging Art Mobiles: Diamond Masses on Uniform Rod', subtitle: 'APPC 5.5 • Q3', template: 'torque_rod_pivot', pivotFrac: 0.42, tiltSign: 0, showCM: true, forces: [{ posFrac: 0.1, angleDeg: 90, worldFrame: true, label: 'm_1 g' }, { posFrac: 0.9, angleDeg: 90, worldFrame: true, label: 'm_2 g' }], setupHint: 'Notice the uniform rod itself has mass M centered at its midpoint as well as the two diamonds.', outcomeNote: 'Include rod weight at L/2 alongside both diamond torques about the suspension cord.' },
    appc_unit5_5_5_q4: { title: 'Board Balanced on Pivot With Off-Center Box', subtitle: 'APPC 5.5 • Q4', template: 'torque_rod_pivot', pivotFrac: 0.35, tiltSign: 0, showCM: true, forces: [{ posFrac: 0.15, angleDeg: 90, worldFrame: true, label: 'm_box g' }, { posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'M_board g', color: INK.blue }], setupHint: 'Compare where the box sits left of the pivot vs. the uniform board center on the right.', outcomeNote: 'Equal opposite torques about the pivot determine board mass.' },
    appc_unit5_5_5_q5: { title: 'Right-Angle L-Rods: Maximizing Net Torque', subtitle: 'APPC 5.5 • Q5', template: 'inertia_mass_rig', subtype: 'composite_AB', setupHint: 'Look at how each candidate force aims relative to the corner junction pivot.', outcomeNote: 'Any force line aimed through the pivot exerts zero torque; maximize perpendicular lever arm.' },
    appc_unit5_5_5_q6: { title: 'Unrolling Paper Roll Released Mid-Fall', subtitle: 'APPC 5.5 • Q6', template: 'pulley_hanging_block', subtype: 'paper_rolls', setupHint: 'Compare motion before release (strip held taut) vs. right after the strip is let go.', outcomeNote: 'Once released, strip tension drops to zero so angular velocity stays CONSTANT while CM falls at g!' },
    appc_unit5_5_5_q7: { title: 'Two-Support Platform With Blocks in 3 Arrangements', subtitle: 'APPC 5.5 • Q7', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 0, forces: [{ posFrac: 0, angleDeg: -90, label: 'N_L' }, { posFrac: 0.3, angleDeg: 90, worldFrame: true, label: 'Block 1' }, { posFrac: 0.7, angleDeg: 90, worldFrame: true, label: 'Block 2' }, { posFrac: 1.0, angleDeg: -90, label: 'N_R' }], setupHint: 'Notice how shifting the blocks closer to one end support redistributes the load.', outcomeNote: 'Moving blocks closer to the right support increases N_R while N_L + N_R stays fixed.' },
    appc_unit5_5_5_q8: { title: 'Teacher & Student Balanced Seesaw', subtitle: 'APPC 5.5 • Q8', template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: 0, forces: [{ posFrac: 0.25, angleDeg: 90, worldFrame: true, label: 'W_teacher' }, { posFrac: 0.85, angleDeg: 90, worldFrame: true, label: 'W_student' }], setupHint: 'Uniform board rests on a central pivot with heavier teacher closer in than lighter student.', outcomeNote: 'Teacher torque left of pivot balances student torque right of pivot (W_T d_T = W_S d_S).' },
    appc_unit5_5_5_q9: { title: 'Horizontal Disk Under Varying Net Torque Graph', subtitle: 'APPC 5.5 • Q9', template: 'spinning_disk_points', graphType: 'torque_pulse', graphTitle: 'tau_net(t) Graph', setupGraphTitle: 'Applied Torque vs. Time', setupHint: 'Watch how a varying applied torque affects angular speed over time.', outcomeNote: 'Omega only stays constant where net torque equals zero; nonzero torque accelerates omega.' },

    // --- APPC 5.6 (9 Rotational Dynamics MCQs) ---
    appc_unit5_5_6_q1: { title: 'Rod L vs Rod 2L (Same Linear Density) Under Same Force F', subtitle: 'APPC 5.6 • Q1', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 1, variants: [{ label: 'Length L, Mass M', rodLen: 180 }, { label: 'Length 2L, Mass 2M', rodLen: 330 }], forces: [{ posFrac: 1, angleDeg: -90, label: 'F' }], setupHint: 'Same perpendicular tip force pushes a rod of length L and a uniform rod of length 2L (same density).', outcomeNote: 'Torque doubles (x2), while rotational inertia scales by 2 * 2^2 = 8, reducing alpha to 1/4!' },
    appc_unit5_5_6_q2: { title: 'Hinged Board + End Sphere Initial alpha', subtitle: 'APP1/C 5.6 • Q2', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: -1, showCM: true, forces: [{ posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'm_b g' }, { posFrac: 1.0, angleDeg: 90, worldFrame: true, label: 'M_s g', color: INK.red }], setupHint: 'Board with end sphere is released horizontally from rest about its left hinge.', outcomeNote: 'Total torque sums board weight + sphere weight, divided by total hinged rotational inertia.' },
    appc_unit5_5_6_q3: { title: 'Two Blocks on Heavy Uniform Rod vs Massless Rod', subtitle: 'APPC 5.6 • Q3', template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: -1, forces: [{ posFrac: 0, angleDeg: 90, worldFrame: true, label: 'm_1 g' }, { posFrac: 1, angleDeg: 90, worldFrame: true, label: 'm_2 g' }], setupHint: 'Compare the massless center-pivoted rod vs. replacing it with a heavy uniform rod.', outcomeNote: 'Symmetric heavy rod adds zero net torque about its center while INCREASING total inertia -> smaller alpha!' },
    appc_unit5_5_6_q4: { title: 'Concentric Disks: Doubling Force on Outer Disk', subtitle: 'APPC 5.6 • Q4', template: 'spinning_disk_points', layers: [{ r: 96, fill: INK.blueFill }, { r: 48, fill: INK.redFill }], forces: [{ r: 96, angDeg: 0, forceDeg: 90, label: 'F_out' }, { r: 48, angDeg: 180, forceDeg: 90, label: 'F_in', color: INK.blue }], setupHint: 'Two downward string pulls act on opposite sides of inner and outer concentric disks.', outcomeNote: 'Sum CW vs. CCW torques algebraically; changing outer force shifts net torque and alpha linearly.' },
    appc_unit5_5_6_q5: { title: 'Non-Uniform Rod on Frictionless Surface: CM vs Rotation', subtitle: 'APPC 5.6 • Q5', template: 'torque_rod_pivot', pivotFrac: 0.35, tiltSign: 1, forces: [{ posFrac: 0, angleDeg: 90, label: 'F' }, { posFrac: 1, angleDeg: -90, label: 'F' }], setupHint: 'Equal opposite end forces briefly push a non-uniform rod sitting freely on frictionless ice.', outcomeNote: 'Equal opposite forces sum to F_net = 0 (a_CM = 0), while creating nonzero turning couple torque!' },
    appc_unit5_5_6_q6: { title: 'Curving omega(t) Braking Graph: Decreasing Torque', subtitle: 'APPC 5.6 • Q6', template: 'spinning_disk_points', alphaMode: 'decel', graphType: 'omega_curve', graphTitle: 'Decreasing Slope |alpha|', setupGraphTitle: 'Disk omega(t) Curve', setupHint: 'Look at how the steepness (slope) of omega(t) changes over time.', outcomeNote: 'As curve flattens out over time, slope |alpha| decreases => net torque decreases!' },
    appc_unit5_5_6_q7: { title: 'Two Meshed Gears Without Slipping', subtitle: 'APPC 5.6 • Q7', template: 'belt_gears_rolling', subtype: 'gears', r1: 72, r2: 40, lbl1: 'Pulley 1', lbl2: 'Pulley 2', setupHint: 'Outer rims touch without slipping so contact edges move together.', outcomeNote: 'Matching tangential accelerations link R_1 alpha_1 = R_2 alpha_2.' },
    appc_unit5_5_6_q8: { title: 'Two Pulleys With Same I but Different Radius R', subtitle: 'APPC 5.6 • Q8', template: 'pulley_hanging_block', subtype: 'compare_pulleys', sameLinearAccel: false, setupHint: 'Same rotational inertia I and same downward pull F applied at different radii R.', outcomeNote: 'Larger radius increases torque F*R under unchanged I, giving larger angular acceleration alpha!' },
    appc_unit5_5_6_q9: { title: 'Off-Center Fulcrum Seesaw Released From Rest', subtitle: 'APPC 5.6 • Q9', template: 'torque_rod_pivot', pivotFrac: 0.32, tiltSign: -1, forces: [{ posFrac: 0, angleDeg: 90, worldFrame: true, label: 'm_1 g' }, { posFrac: 1, angleDeg: 90, worldFrame: true, label: 'm_2 g' }], setupHint: 'Light rod with unequal end spheres is held horizontal on an off-center fulcrum and released.', outcomeNote: 'Divide net torque about fulcrum by sum m_i d_i^2 for initial alpha.' },

    // --- APPC Unit 5 Progress Check (14 Diagram MCQs) ---
    appc_unit5_unit_5_progress_check_q3: { title: 'Three Concentric Disks With Tangential 2 N Forces', subtitle: 'APPC Unit 5 PC • Q3', template: 'spinning_disk_points', dir: 1, layers: [{ r: 105, fill: INK.blueFill }, { r: 70, fill: '#cbd5e1' }, { r: 35, fill: INK.redFill }], forces: [{ r: 35, angDeg: 0, forceDeg: -90, label: '2N (CCW)' }, { r: 70, angDeg: -90, forceDeg: 0, label: '2N (CW)', color: INK.emerald }, { r: 105, angDeg: 90, forceDeg: 0, label: '2N (CCW)' }], setupHint: 'Three 2 N forces push tangentially at 0.5 m, 1.0 m, and 1.5 m. Check which way each pushes!', outcomeNote: '+0.5(2) - 1.0(2) + 1.5(2) = +2 N*m net counterclockwise!' },
    appc_unit5_unit_5_progress_check_q4: { title: 'Parallel-Axis Distance d on Uniform Rod', subtitle: 'APPC Unit 5 PC • Q4', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.75, axisLabel: 'Point P (dist d)', setupHint: 'Uniform rod rotational inertia is given about center O and about offset point P.', outcomeNote: 'Parallel-axis shift M d^2 relates I_P directly to shift distance d.' },
    appc_unit5_unit_5_progress_check_q5: { title: 'Hinged Rod + 45 deg Support String + Hanging Block', subtitle: 'APPC Unit 5 PC • Q5', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 0, wallCable: true, forces: [{ posFrac: 0.5, angleDeg: -135, label: 'T (45 deg)' }, { posFrac: 0.85, angleDeg: 90, worldFrame: true, label: 'm_block g' }], setupHint: 'Wall hinge supports left end while 45 deg cord supports center with a block near right end.', outcomeNote: 'Solve tension from torque about hinge, then find both x and y components of hinge force.' },
    appc_unit5_unit_5_progress_check_q6: { title: 'Pulley + Falling Block vs Horizontal Cord Pull F', subtitle: 'APPC Unit 5 PC • Q6', template: 'pulley_hanging_block', subtype: 'horiz_pull', setupHint: 'Block accelerates downward on right side as horizontal pull F holds/drags left top cord.', outcomeNote: 'Clockwise angular acceleration requires downward cord tension > horizontal pull F!' },
    appc_unit5_unit_5_progress_check_q7: { title: 'Points A & B on CCW Accelerating Disk', subtitle: 'APPC Unit 5 PC • Q7', template: 'spinning_disk_points', pts: [{ r: 42, label: 'A' }, { r: 88, label: 'B', offsetAng: 1.5 }], showAccel: true, setupHint: 'Point B sits farther from center than Point A on a disk speeding up CCW.', outcomeNote: 'Outer Point B has BOTH greater tangential acceleration and greater centripetal acceleration!' },
    appc_unit5_unit_5_progress_check_q8: { title: 'Four Forces on Regular Hexagon Center Pivot', subtitle: 'APPC Unit 5 PC • Q8', template: 'spinning_disk_points', isHex: true, forces: [{ angDeg: 0, forceDeg: 90, label: 'Perp (90 deg!)', color: INK.emerald }, { angDeg: 60, forceDeg: 75, label: 'Slanted' }], setupHint: 'Compare the angle each equal-magnitude force makes with the line to the center pivot.', outcomeNote: 'Force perpendicular to position vector delivers maximum torque.' },
    appc_unit5_unit_5_progress_check_q9: { title: 'Two Symmetric Cylinders on Rotating Apparatus', subtitle: 'APPC Unit 5 PC • Q9', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.5, nodes: [{ pos: 0.15, m: 'm' }, { pos: 0.85, m: 'm' }], setupHint: 'Two equal cylinders slide symmetrically at distance r on either side of the axle.', outcomeNote: 'I_tot = I_0 + 2 m r^2 links graphical slope/intercept directly to cylinder mass.' },
    appc_unit5_unit_5_progress_check_q10: { title: 'Two-Sphere Trials: Balance vs Net Torque', subtitle: 'APPC Unit 5 PC • Q10', template: 'torque_rod_pivot', pivotFrac: 0.5, variants: [{ label: 'Trial 1 (Balanced)', tiltSign: 0, forces: [{ posFrac: 0.25, angleDeg: 90, worldFrame: true, label: 'm' }, { posFrac: 0.75, angleDeg: 90, worldFrame: true, label: 'm' }] }, { label: 'Trial 2 (Unbalanced)', tiltSign: -1, forces: [{ posFrac: 0.25, angleDeg: 90, worldFrame: true, label: 'm' }, { posFrac: 0.9, angleDeg: 90, worldFrame: true, label: '2m' }] }], setupHint: 'Contrast Trial 1 balanced placement vs. Trial 2 shifted/unequal weights.', outcomeNote: 'Symmetric weights balance; shifted or heavier mass accelerates rotationally immediately.' },
    appc_unit5_unit_5_progress_check_q11: { title: 'Rotating Uniform Bar in Figure 1 (Top View)', subtitle: 'APPC Unit 5 PC • Q11', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 1, forces: [{ posFrac: 1, angleDeg: -90, label: 'F' }], setupHint: 'Bar pivots smoothly at left end under an applied force on a frictionless surface.', outcomeNote: 'Changing force angle or position adjusts torque and angular acceleration alpha.' },
    appc_unit5_unit_5_progress_check_q12: { title: 'Disk Moving & Spinning on FRICTIONLESS Surface', subtitle: 'APPC Unit 5 PC • Q12', template: 'belt_gears_rolling', subtype: 'slip_disk', setupHint: 'Disk translates forward while spinning on a completely FRICTIONLESS table.', outcomeNote: 'With zero friction to couple spin and translation, v_cm and omega*R are independent!' },
    appc_unit5_unit_5_progress_check_q13: { title: 'Three Hanging Objects X, Y, Z Pivoted at Top', subtitle: 'APPC Unit 5 PC • Q13', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.05, nodes: [{ pos: 0.5, m: 'X (mid)' }, { pos: 0.85, m: 'Z (far!)', size: 1.7 }], setupHint: 'All three equal-mass objects hang from their top ends; notice their CM positions.', outcomeNote: 'Concentrating mass farthest from the top pivot yields maximum rotational inertia.' },
    appc_unit5_unit_5_progress_check_q16: { title: 'Massless Bar Pivoted Off-Center Under F_1 & F_2', subtitle: 'APPC Unit 5 PC • Q16', template: 'torque_rod_pivot', pivotFrac: 0.75, tiltSign: 1, forces: [{ posFrac: 0.2, angleDeg: -90, label: 'F_1' }, { posFrac: 0.75, angleDeg: -45, label: 'F_2 (at pivot)', color: INK.track }], setupHint: 'Check which applied force passes directly through the pivot pin.', outcomeNote: 'F_2 acts directly at the pivot pin, giving zero lever arm and zero torque!' },
    appc_unit5_unit_5_progress_check_q17: { title: 'Midpoint-Pivoted Beam Under Three Downward Forces', subtitle: 'APPC Unit 5 PC • Q17', template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: 0, forces: [{ posFrac: 0.15, angleDeg: 90, label: 'F_1' }, { posFrac: 0.35, angleDeg: 90, label: 'F_2' }, { posFrac: 0.85, angleDeg: 90, label: 'F_3' }], setupHint: 'Two downward forces push on left of midpoint pivot while F_3 balances from the right.', outcomeNote: 'CW torque from F_3 must equal the sum of both CCW torques.' },
    appc_unit5_unit_5_progress_check_q18: { title: 'Compound Two-Pulley System: Net Rotation Sense', subtitle: 'APPC Unit 5 PC • Q18', template: 'spinning_disk_points', dir: 1, layers: [{ r: 94, fill: INK.blueFill }, { r: 46, fill: INK.redFill }], forces: [{ r: 46, angDeg: 0, forceDeg: 90, label: '2F (inner)' }, { r: 94, angDeg: 180, forceDeg: 90, label: 'F (outer)' }], setupHint: 'Compare the stronger force at inner radius vs. half force at double radius.', outcomeNote: 'Initial spin matches the sign of net torque from rest.' },

    // --- APPC Semester 1 Unit 5 FRQs (14 parts across 4 FRQs) ---
    appc_sem1_frq_rot_p1: { title: 'Object A Integral I_A = Int x^2 dm (0 to 2L)', subtitle: 'APPC Rotation FRQ • Part (a)', template: 'inertia_mass_rig', subtype: 'composite_AB', setupHint: 'Slice thin uniform rod of mass M & length 2L along its length from pivot at x = 0.', outcomeNote: 'Integrating (M/2L) x^2 dx from 0 to 2L gives I_A = 4/3 M L^2.' },
    appc_sem1_frq_rot_p2: { title: 'Composite L-Shaped Object B: Center of Mass (x, y)', subtitle: 'APPC Rotation FRQ • Part (b)-(c)', template: 'inertia_mass_rig', subtype: 'composite_AB', showCM: true, setupHint: 'Two uniform L-rods each of mass M/2 join at right angle with pivot at origin O.', outcomeNote: 'x_cm = 3L/4, y_cm = -L/4; total I_B = 5/6 M L^2.' },
    appc_sem1_frq_rot_p3: { title: 'Object B Swinging Down: Graphs of alpha(t) & omega(t)', subtitle: 'APPC Rotation FRQ • Part (d)', template: 'inertia_mass_rig', subtype: 'composite_AB', setupHint: 'Observe how Object B tilts downward after release from rest at horizontal.', outcomeNote: '|alpha| starts maximal and drops toward zero at vertical CM, while |omega| climbs concave-down.' },
    appc_sem1_frq_rot_p4: { title: 'Why Angular Acceleration Decreases While Swinging Down', subtitle: 'APPC Rotation FRQ • Part (e)-(f)', template: 'inertia_mass_rig', subtype: 'composite_AB', showCM: true, setupHint: 'Watch horizontal lever arm from Pivot O to CM change as the L-frame rotates down.', outcomeNote: 'Shrinking horizontal lever arm reduces gravitational torque tau, lowering angular acceleration!' },

    appc_sem1_frq_e1_u5_p1: { title: 'Pivoted Board (L/4) + Ground Spring: Horizontal FBD', subtitle: 'APPC Exam 1 FRQ • Part (a)', template: 'torque_rod_pivot', springBoard: true, pivotFrac: 0.25, tiltSign: 0, showCM: true, forces: [{ posFrac: 0, angleDeg: 90, label: 'F_spring', color: INK.ochre }, { posFrac: 0.25, angleDeg: -90, label: 'F_pivot', color: INK.emerald }, { posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'mg', color: INK.blue }], setupHint: 'Board pivots at L/4 while left end attaches to ground spring and board settles horizontally.', outcomeNote: 'In horizontal equilibrium, spring tension pulls left end downward to balance board CM weight!' },
    appc_sem1_frq_e1_u5_p2: { title: 'Deriving Equilibrium Spring Stretch Delta x', subtitle: 'APPC Exam 1 FRQ • Part (b)', template: 'torque_rod_pivot', springBoard: true, pivotFrac: 0.25, tiltSign: 0, forces: [{ posFrac: 0, angleDeg: 90, label: 'F_s' }, { posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'mg' }], setupHint: 'Compare distances from the L/4 pivot to the left spring vs. board midpoint.', outcomeNote: '(k Delta x)(L/4) = mg(L/4) => Delta x = mg / k!' },
    appc_sem1_frq_e1_u5_p3: { title: 'Pushed to Delta x_2 & Released: Direction & Net Torque', subtitle: 'APPC Exam 1 FRQ • Part (c)i', template: 'torque_rod_pivot', springBoard: true, oscillate: true, pivotFrac: 0.25, setupHint: 'Right side is pushed down so left spring stretches farther than equilibrium, then released.', outcomeNote: 'Extra spring stretch creates net CCW restoring torque returning the board toward horizontal.' },
    appc_sem1_frq_e1_u5_p4: { title: 'Deriving Initial alpha_0 & SHM Oscillation Period T', subtitle: 'APPC Exam 1 FRQ • Part (c)ii-(d)', template: 'torque_rod_pivot', springBoard: true, oscillate: true, pivotFrac: 0.25, setupHint: 'Track the restoring torque on the board during small-angle oscillations around equilibrium.', outcomeNote: 'Torsional constant k(L/4)^2 yields period T = 2*pi*sqrt(16 I / k L^2).' },

    appc_sem1_frq_e2_u5_p1: { title: 'Rotating Platform + Rod + Spring Extension (2d)', subtitle: 'APPC Exam 2 FRQ • Part (a)-(d)', template: 'turntable_rod_spring', setupHint: 'As the platform speeds up, observe the spring in the groove stretch the block out toward rim radius 2d.', outcomeNote: 'Stretched spring tension k(d/2) supplies centripetal force m omega^2 (2d) => k = 4 m omega^2.' },
    appc_sem1_frq_e2_u5_p2: { title: 'Motor Power & Rod Shifting Slowly Inward', subtitle: 'APPC Exam 2 FRQ • Part (e)-(f)', template: 'turntable_rod_spring', setupHint: 'Consider how pulling the rod & block radially inward while keeping omega fixed affects inertia.', outcomeNote: 'Reduced total rotational inertia at fixed omega means negative external motor torque/work.' },
    appc_sem1_frq_e2_u5_p3: { title: 'Top-View Block Forces at Top of Circle (Constant omega)', subtitle: 'APPC Exam 2 FRQ • Part (g)', template: 'turntable_rod_spring', isFbdTop: true, setupHint: 'Platform turns steadily CCW at constant angular speed with frictionless radial groove walls.', outcomeNote: 'At constant omega without friction, ONLY the inward radial spring force acts at the top position.' },

    appc_sem1_frq_e2_u5a_p1: { title: 'Bucket + Massive Solid Pulley FBD', subtitle: 'APPC Exam 2A FRQ • Part (a)', template: 'pulley_hanging_block', subtype: 'single_pulley', cw: true, massLabel: 'Bucket m', setupHint: 'Identify every force acting separately on the falling bucket and the massive ceiling pulley.', outcomeNote: 'Bucket feels mg down & T up; pulley feels cord tension T at rim, axle reaction, and pulley weight Mg.' },
    appc_sem1_frq_e2_u5a_p2: { title: 'Deriving Bucket Acceleration a & Cord Tension T', subtitle: 'APPC Exam 2A FRQ • Part (b)-(d)', template: 'pulley_hanging_block', subtype: 'single_pulley', cw: true, massLabel: 'Bucket m', setupHint: 'Massive pulley inertia resists spin-up as the bucket unwinds the rope downward.', outcomeNote: 'a = m g / (m + M/2) and T = (m M g)/(2m + M) — pulley inertia lowers acceleration below g!' },
    appc_sem1_frq_e2_u5a_p3: { title: 'Energy Approach: Bucket Speed After Falling Height H', subtitle: 'APPC Exam 2A FRQ • Part (e)-(f)', template: 'pulley_hanging_block', subtype: 'single_pulley', cw: true, massLabel: 'Bucket m', setupHint: 'As bucket drops distance H, both bucket and solid pulley gain kinetic energy.', outcomeNote: 'm g H = 1/2 m v^2 + 1/2 I omega^2 gives v = sqrt(4 m g H / (2m + M)).' }
  };

  // =========================================================================
  // MODAL DOM + PLAYBACK ENGINE + TEACHER MODE SWITCHER
  // =========================================================================

  var modalEl = null;
  var canvasEl = null;
  var rafId = null;
  var activeState = {
    questionId: null,
    scene: null,
    mode: 'outcome', // 'setup' | 'outcome'
    allowModeToggle: false,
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
      '#ink-anim-backdrop { position: fixed; inset: 0; z-index: 99990; background: rgba(2, 6, 23, 0.82); backdrop-filter: blur(6px); display: none; align-items: center; justify-content: center; padding: 16px; }',
      '#ink-anim-backdrop.open { display: flex; }',
      '#ink-anim-dialog { width: 100%; max-width: 820px; background: #0f172a; border: 1px solid #334155; border-radius: 18px; box-shadow: 0 25px 60px rgba(0,0,0,0.65); overflow: hidden; color: #e2e8f0; font-family: Inter, system-ui, sans-serif; }',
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

    if (swWrap) {
      swWrap.style.display = activeState.allowModeToggle ? 'inline-flex' : 'none';
      if (swSetup) swSetup.classList.toggle('active', activeState.mode === 'setup');
      if (swFull) swFull.classList.toggle('active', activeState.mode === 'outcome');
    }

    if (activeState.mode === 'setup') {
      pill.textContent = 'Setup Scaffolding';
      pill.style.background = 'rgba(217,142,4,0.22)';
      pill.style.color = '#fcd34d';
      pill.style.border = '1px solid rgba(217,142,4,0.5)';
      stageAfterBtn.disabled = true;
      scrub.max = Math.round((scene.freezeT || 0.35) * 1000);
      var obsHtml = '<strong style="color:#fcd34d;">Observe Setup:</strong> ' + (scene.setupHint || 'Watch initial physical setup carefully.');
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
      takeawayEl.innerHTML = '<strong style="color:#5eead4;">Physics Takeaway:</strong> ' + (scene.outcomeNote || '');
    }
    syncPlayButton();
    renderVariantButtons();
  }

  function ensureModalDOM() {
    if (modalEl) return;
    ensureModalStyles();
    modalEl = document.createElement('div');
    modalEl.id = 'ink-anim-backdrop';
    modalEl.innerHTML = [
      '<div id="ink-anim-dialog" role="dialog" aria-modal="true">',
      '  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-bottom:1px solid #1e293b;background:#090d16;">',
      '    <div>',
      '      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">',
      '        <span id="ink-anim-mode-pill" style="font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.06em;padding:2px 8px;border-radius:999px;"></span>',
      '        <span id="ink-anim-subtitle" style="font-size:11px;color:#94a3b8;font-weight:700;"></span>',
      '      </div>',
      '      <h3 id="ink-anim-title" style="margin:3px 0 0;font-size:16px;font-weight:900;color:#f8fafc;"></h3>',
      '    </div>',
      '    <div style="display:flex;align-items:center;gap:8px;shrink:0;">',
      '      <div id="ink-anim-teacher-switch" style="display:none;background:#0f172a;border:1px solid #334155;border-radius:10px;padding:2px;gap:2px;">',
      '        <button type="button" id="ink-sw-setup" class="ink-btn" style="padding:4px 9px;font-size:11px;border:none;">Setup</button>',
      '        <button type="button" id="ink-sw-full" class="ink-btn" style="padding:4px 9px;font-size:11px;border:none;">▶ Full Sim</button>',
      '      </div>',
      '      <button type="button" id="ink-anim-close" class="ink-btn" style="padding:6px 12px;">✕ Close</button>',
      '    </div>',
      '  </div>',
      '  <div id="ink-anim-variants" style="display:none;flex-wrap:wrap;gap:6px;padding:8px 16px;background:#0f172a;border-bottom:1px solid #1e293b;"></div>',
      '  <div style="padding:12px 16px;background:#0b1120;">',
      '    <canvas id="ink-anim-canvas" style="width:100%;height:330px;display:block;border-radius:10px;"></canvas>',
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
      b.textContent = v.label || ('Case ' + (idx + 1));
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
    var cssH = Math.max(240, Math.round(rect.height || 330));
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
    return !!(questionId && UNIT5_SCENE_CATALOG[questionId]);
  }

  function getSceneMeta(questionId) {
    var sc = UNIT5_SCENE_CATALOG[questionId];
    if (!sc) return null;
    return {
      title: sc.title,
      subtitle: sc.subtitle,
      template: sc.template,
      variants: sc.variants ? sc.variants.length : 1
    };
  }

  function openModal(questionId, mode, opts) {
    var scene = UNIT5_SCENE_CATALOG[questionId];
    if (!scene) return false;
    ensureModalDOM();

    activeState.questionId = questionId;
    activeState.scene = scene;
    activeState.mode = mode === 'setup' ? 'setup' : 'outcome';
    activeState.allowModeToggle = Boolean(opts && opts.allowModeToggle);
    activeState.t = 0;
    activeState.playing = true;
    activeState.variantIndex = 0;
    activeState.lastTs = 0;
    activeState.onClose = (opts && typeof opts.onClose === 'function') ? opts.onClose : null;

    document.getElementById('ink-anim-title').textContent = scene.title;
    document.getElementById('ink-anim-subtitle').textContent = scene.subtitle;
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
    hasScene: hasScene,
    getSceneMeta: getSceneMeta,
    openModal: openModal,
    closeModal: closeModal,
    _catalog: UNIT5_SCENE_CATALOG,
    _renderers: RENDERERS
  };
})(typeof window !== 'undefined' ? window : globalThis);
