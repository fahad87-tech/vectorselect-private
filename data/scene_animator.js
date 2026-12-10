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
      : 'SETUP LOCKED — PREDICT WHAT HAPPENS NEXT';
    var pillBg = isOutcomeMode ? 'rgba(15, 23, 42, 0.86)' : 'rgba(217, 142, 4, 0.16)';
    var pillBorder = isOutcomeMode ? '#334155' : INK.ochre;
    var pillColor = isOutcomeMode ? '#f8fafc' : '#92400e';
    ctx.font = '800 11px Inter, system-ui, sans-serif';
    var tw = ctx.measureText(pillText).width + 24;
    var px = W - tw - 14;
    var py = 12;
    ctx.fillStyle = pillBg;
    ctx.strokeStyle = pillBorder;
    ctx.lineWidth = 1.4;
    roundRect(ctx, px, py, tw, 26, 13);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pillColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, px + tw / 2, py + 13.5);
    ctx.restore();
  }

  function drawReadoutHUD(ctx, lines, x, y) {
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
  // Covers spinning disks, cones, concentric pulleys, axle+string, fan hexagon,
  // clay drop ED turntable, and synced omega(t)/tau(t) graphs.
  // =========================================================================
  function renderSpinningDiskPoints(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.36;
    var hasGraph = Boolean(vCfg.graphType || scene.graphType);
    var cx = hasGraph ? W * 0.34 : W * 0.5;
    var cy = H * 0.53;
    var R = vCfg.radius || scene.radius || 102;
    var subMode = vCfg.subMode || scene.subMode || 'disk'; // 'disk' | 'concentric' | 'cone' | 'axle_pull' | 'clay_drop'

    // Angular physics kinematics
    var dir = (vCfg.dir != null ? vCfg.dir : (scene.dir != null ? scene.dir : 1)); // 1 = CCW (-angle on canvas), -1 = CW
    var alphaMode = vCfg.alphaMode || scene.alphaMode || 'accel'; // 'const' | 'accel' | 'decel' | 'curve' | 'pulse' | 'drop'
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
      // APP1 Sem1 ED FRQ: clay drops onto spinning platform at freezeT -> I increases, omega drops!
      if (t <= freezeT) {
        omega = 1.15;
        theta = -t * 6.0;
      } else {
        omega = 0.72;
        theta = -(freezeT * 6.0 + (t - freezeT) * 3.75);
      }
    } else {
      // constant angular acceleration from rest
      omega = t * 1.25 * dir;
      theta = -0.5 * t * t * 6.4 * dir;
      alphaNorm = 0.9 * dir;
    }

    if (subMode === 'cone') {
      // Side/perspective view of spinning uniform cone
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

      // Insect moving from point A (upper narrower radius) to B (lower wider radius)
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
      // Circular disk / concentric layers / hexagon
      var layers = vCfg.layers || scene.layers || [{ r: R, fill: INK.blueFill, label: '' }];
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
          // Radial spoke line showing rotation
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
        drawArrow(ctx, pullX, cy - rAx, pullX + 42, cy - rAx, INK.red, vCfg.pullLabel || 'v_string', { labelY: cy - rAx - 10 });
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

      // Forces on disk (rotates with body or fixed space frame)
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

      // Tracked points A, B (and optional linear v / a_t / a_c vectors)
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

        if ((state.showCM || state.mode === 'outcome') && Math.abs(omega) > 0.05) {
          var vMag = clamp((p.r / R) * Math.abs(omega) * 44, 14, 62);
          var tanDir = omega > 0 ? ang - Math.PI / 2 : ang + Math.PI / 2;
          drawArrow(ctx, px, py, px + vMag * Math.cos(tanDir), py + vMag * Math.sin(tanDir), col, 'v_' + (p.label || idx), { head: 6.5 });
          if (vCfg.showAccel && Math.abs(alphaNorm) > 0.05) {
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
      var gt = vCfg.graphType || scene.graphType;
      var fn = function (u) {
        if (gt === 'omega_decel') return 0.9 - 0.85 * u;
        if (gt === 'omega_curve') return Math.sqrt(u);
        if (gt === 'torque_pulse') return Math.exp(-Math.pow((u - 0.5) * 4.5, 2));
        return 0.1 + 0.8 * u;
      };
      drawMiniGraph(ctx, W - 240, 56, 222, 165, vCfg.graphTitle || 'omega(t) Graph', 'omega', 't', fn, t, INK.blue);
    }

    drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines || [
      { text: 'All disk points share omega & alpha', color: INK.emerald },
      { text: 'v = r*omega,  a_t = r*alpha,  a_c = r*omega^2', color: INK.ink }
    ], 14, 12);
    drawPredictionOverlay(ctx, W, t, freezeT, state.mode === 'outcome');
  }

  // =========================================================================
  // TEMPLATE 2: BELT_GEARS_ROLLING
  // Covers belt pulleys, meshed gears, unequal race car wheels, ramp ball,
  // spinning vs rolling hoop, frictionless slipping disk, and cue billiard ball.
  // =========================================================================
  function renderBeltGearsRolling(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var subtype = vCfg.subtype || scene.subtype || 'belt'; // 'belt' | 'gears' | 'car_wheels' | 'ramp_ball' | 'hoop_compare' | 'billiard_cue' | 'slip_disk'
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.36;
    var groundY = H - 70;

    if (subtype === 'belt' || subtype === 'gears') {
      var r1 = vCfg.r1 || 72;
      var r2 = vCfg.r2 || 36;
      var cx1 = W * 0.32, cx2 = subtype === 'gears' ? cx1 + r1 + r2 + 2 : W * 0.68;
      var cy = H * 0.54;
      var th1 = -t * 6.0;
      var th2 = subtype === 'gears' ? (t * 6.0 * (r1 / r2)) : (-t * 6.0 * (r1 / r2));

      if (subtype === 'belt') {
        ctx.save();
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(cx1, cy - r1);
        ctx.lineTo(cx2, cy - r2);
        ctx.moveTo(cx1, cy + r1);
        ctx.lineTo(cx2, cy + r2);
        ctx.stroke();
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
      ], 14, 12);
    } else if (subtype === 'ramp_ball') {
      // Ball rolling without slipping down incline
      var xStart = 90, yStart = 95, xEnd = W - 90, yEnd = groundY;
      var ang = Math.atan2(yEnd - yStart, xEnd - xStart);
      var rad = 22;
      ctx.save();
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(xStart, yStart + 25);
      ctx.lineTo(xEnd, yEnd);
      ctx.lineTo(xStart, yEnd);
      ctx.closePath();
      ctx.fillStyle = INK.trackFill;
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      var s = easeInOut(t) * t * 0.4 + t * t * 0.6;
      var bx = lerp(xStart + 28, xEnd - 44, s);
      var by = lerp(yStart + 25, yEnd, s) - rad / Math.cos(ang);
      var rot = (s * 420) / rad;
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
      drawArrow(ctx, bx, by - rad - 10, bx + Math.cos(ang) * 58, by - rad - 10 + Math.sin(ang) * 58, INK.blue, 'v_cm = omega*R', {});
      drawReadoutHUD(ctx, [
        { text: 'Rolling without slipping: v_cm = omega * R', color: INK.emerald },
        { text: 'a_cm = alpha * R  =>  alpha = v_f / (R * t)', color: INK.ink }
      ], 14, 12);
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
        drawReadoutHUD(ctx, [
          { text: 'Same translational v_cm for both axles!', color: INK.emerald },
          { text: 'omega = v_cm / r => smaller wheel spins FASTER', color: INK.red }
        ], 14, 12);
      } else {
        // Spinning in place / sliding+spinning (no grip) vs Rolling without slipping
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
        ], 14, 12);
      }
    } else {
      // billiard_cue (app1_sem1_frq_u5_cue): Pure sliding -> friction f_k -> rolling without slipping!
      ctx.save();
      ctx.fillStyle = '#dcfce7';
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(36, groundY, W - 72, 14);
      ctx.strokeRect(36, groundY, W - 72, 14);
      ctx.restore();

      var rollStart = 0.62;
      var radB = 24;
      var bx, thB, vCur, omR;
      if (t <= freezeT) {
        bx = lerp(115, 225, t / freezeT);
        thB = 0; // pure sliding, omega = 0!
        vCur = 1.0;
        omR = 0;
        drawArrow(ctx, 50, groundY - radB, bx - radB - 6, groundY - radB, INK.ochre, 'Cue Strike v_0', {});
      } else if (t <= rollStart) {
        var uSlip = (t - freezeT) / (rollStart - freezeT);
        vCur = lerp(1.0, 5 / 7, uSlip);
        omR = lerp(0, 5 / 7, uSlip);
        bx = lerp(225, W * 0.64, uSlip);
        thB = uSlip * uSlip * 3.8;
        drawArrow(ctx, bx + 16, groundY + 24, bx - 32, groundY + 24, INK.red, 'f_k = mu_k m g (left)', { labelY: groundY + 42 });
      } else {
        var uRoll = (t - rollStart) / (1 - rollStart);
        vCur = 5 / 7;
        omR = 5 / 7;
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

      drawArrow(ctx, bx, groundY - radB * 2 - 14, bx + vCur * 64, groundY - radB * 2 - 14, INK.blue, t > rollStart ? 'v = 5/7 v_0' : 'v(t)', {});
      drawMiniGraph(ctx, W - 228, 48, 212, 138, 'v(t) vs omega*R(t)', 'speed', 't',
        function (u) { return u < 0.62 ? lerp(0.95, 0.68, u / 0.62) : 0.68; }, t, INK.blue,
        function (u) { return u < 0.62 ? lerp(0.05, 0.68, u / 0.62) : 0.68; }, INK.red);
      drawReadoutHUD(ctx, [
        { text: 'Slip: a = -mu_k g, alpha = +(5/2)(mu_k g/R)', color: INK.red },
        { text: 'No-slip when v = omega*R => t = 2v_0/(7mu_k g)', color: INK.emerald }
      ], 14, 12);
    }

    drawPredictionOverlay(ctx, W, t, freezeT, state.mode === 'outcome');
  }

  // =========================================================================
  // TEMPLATE 3: PULLEY_HANGING_BLOCK
  // Covers massive pulleys, bucket/blocks, two-rim pulleys, horizontal pull,
  // and Free-Falling Roll 1 vs Unrolling Paper Roll 2 (app1_sem1_frq_u5_3).
  // =========================================================================
  function renderPulleyHangingBlock(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var subtype = vCfg.subtype || scene.subtype || 'single_pulley'; // 'single_pulley' | 'paper_rolls' | 'dual_rim' | 'horiz_pull' | 'compare_pulleys'
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.25;

    if (subtype === 'paper_rolls') {
      // Roll 1 dropped from h1 (a=g) vs Roll 2 unrolling from h2 = 2/3 h1 (a=2/3 g)
      var floorY = H - 36;
      var x1 = W * 0.27, x2 = W * 0.56;
      var y1Top = 58, y2Top = lerp(y1Top, floorY, 1 / 3); // h2 = 2/3 h1
      var u = t <= freezeT ? 0 : (t - freezeT) / (1 - freezeT);
      var dropFrac = u * u;
      var rRoll = 22;
      var y1 = lerp(y1Top, floorY - rRoll, dropFrac);
      var y2 = lerp(y2Top, floorY - rRoll, dropFrac);
      var rot2 = dropFrac * 12;

      ctx.save();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(36, floorY, W - 72, 12);
      ctx.strokeRect(36, floorY, W - 72, 12);
      // Roll 2 held strip top anchor
      ctx.strokeStyle = INK.ochre;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x2 - rRoll, 42);
      ctx.lineTo(x2 - rRoll, y2);
      ctx.stroke();
      ctx.fillStyle = INK.ink;
      ctx.fillRect(x2 - rRoll - 14, 34, 28, 8);
      ctx.restore();

      // Roll 1 (blue) & Roll 2 (red)
      [{ x: x1, y: y1, th: 0, col: INK.blueFill, lbl: 'Roll 1 (g)' },
       { x: x2, y: y2, th: rot2, col: INK.redFill, lbl: 'Roll 2 (2g/3)' }].forEach(function (rl) {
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

      if (t > freezeT) {
        drawArrow(ctx, x1 + rRoll + 12, y1 - 14, x1 + rRoll + 12, y1 + 26, INK.blue, 'F_g', {});
        drawArrow(ctx, x2 + rRoll + 12, y2 - 14, x2 + rRoll + 12, y2 + 22, INK.red, 'F_g', {});
        drawArrow(ctx, x2 - rRoll, y2, x2 - rRoll, y2 - 30, INK.ochre, 'T', {});
      }

      drawMiniGraph(ctx, W - 210, 56, 192, 150, 'v(t) Speed Graph', 'v', 't',
        function (s) { return s * 0.95; }, u, INK.blue,
        function (s) { return s * 0.63; }, INK.red);
      drawReadoutHUD(ctx, [
        { text: 'Roll 1: F_net = Mg => a_1 = g', color: INK.blue },
        { text: 'Roll 2: T reduces net F => a_2 = 2/3 g', color: INK.red },
        { text: 'Same landing t_1 since h_2 = 2/3 h_1!', color: INK.emerald }
      ], 14, 12);
    } else if (subtype === 'horiz_pull') {
      var px = W * 0.48, py = 122, R = 48;
      var u = t <= freezeT ? 0 : (t - freezeT) / (1 - freezeT);
      var dist = u * u * 75;
      var rot = -dist / R; // CW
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

      // Vertical left cord to falling block + horizontal right pull force F
      var blockY = 210 + dist;
      ctx.strokeStyle = INK.ink;
      ctx.beginPath();
      ctx.moveTo(px - R, py);
      ctx.lineTo(px - R, blockY);
      ctx.moveTo(px, py - R);
      ctx.lineTo(px + 135 + dist, py - R);
      ctx.stroke();

      ctx.fillStyle = INK.redFill;
      ctx.fillRect(px - R - 20, blockY, 40, 34);
      ctx.strokeRect(px - R - 20, blockY, 40, 34);
      drawArrow(ctx, px + 135 + dist, py - R, px + 185 + dist, py - R, INK.red, 'F (pull)', {});
      ctx.restore();
      drawReadoutHUD(ctx, [
        { text: 'Clockwise alpha => tau_F > tau_block', color: INK.emerald },
        { text: 'So horizontal pull F > T_vertical!', color: INK.ink }
      ], 14, 12);
    } else {
      // single_pulley / bucket-pulley / dual_rim / compare_pulleys
      var px1 = subtype === 'compare_pulleys' ? W * 0.32 : W * 0.5;
      var py1 = 108;
      var R1 = vCfg.R || 54;
      var u2 = t <= freezeT ? 0 : (t - freezeT) / (1 - freezeT);
      var drop = u2 * u2 * 105;
      var cw = vCfg.cw !== false;
      var thP = (cw ? 1 : -1) * drop / R1;

      // Ceiling support
      ctx.save();
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(px1, 30);
      ctx.lineTo(px1, py1);
      ctx.stroke();

      // Pulley disk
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

      // Right hanging block / bucket
      var rxCord = px1 + R1;
      var blkY = 185 + drop;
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
      ], 14, 12);
    }

    drawPredictionOverlay(ctx, W, t, freezeT, state.mode === 'outcome');
  }

  // =========================================================================
  // TEMPLATE 4: TORQUE_ROD_PIVOT
  // Covers all pivoted beams, doors, blocks, wall+cable, ground spring+board
  // (appc_sem1_frq_e1_u5), and lever-arm / angle-sweep torque problems.
  // =========================================================================
  function renderTorqueRodPivot(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.35;
    var pivotFrac = vCfg.pivotFrac != null ? vCfg.pivotFrac : (scene.pivotFrac != null ? scene.pivotFrac : 0.0);
    var rodLen = vCfg.rodLen || scene.rodLen || 300;
    var pivX = W * (pivotFrac < 0.25 ? 0.28 : (pivotFrac > 0.75 ? 0.72 : 0.5));
    var pivY = H * 0.56;
    var tiltSign = vCfg.tiltSign != null ? vCfg.tiltSign : (scene.tiltSign != null ? scene.tiltSign : 0); // 0 = eq, +1 = CCW, -1 = CW
    var rodAngle = (vCfg.baseAngleDeg || 0) * Math.PI / 180;

    if (vCfg.springBoard) {
      // APPC Exam 1 FRQ: Uniform board L, pivot L/4 from left, ground spring at left end
      var u = t <= freezeT ? 0 : (t - freezeT) / (1 - freezeT);
      if (vCfg.oscillate) {
        rodAngle = (t <= freezeT ? 0.28 : 0.28 * Math.cos(u * Math.PI * 2.5));
      } else {
        rodAngle = t <= freezeT ? lerp(-0.22, 0, t / freezeT) : 0;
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
      rodAngle += -tiltSign * uT * uT * 0.38;
    }

    var xLeft = pivX - pivotFrac * rodLen * Math.cos(rodAngle);
    var yLeft = pivY - pivotFrac * rodLen * Math.sin(rodAngle);
    var xRight = xLeft + rodLen * Math.cos(rodAngle);
    var yRight = yLeft + rodLen * Math.sin(rodAngle);

    // Wall cable if enabled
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
      ctx.moveTo(xLeft, yLeft - 95);
      ctx.lineTo(xRight, yRight);
      ctx.stroke();
      ctx.restore();
    }

    // Draw rod body rotated around (xLeft, yLeft)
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

    // Forces along rod
    var forces = vCfg.forces || scene.forces || [];
    forces.forEach(function (f) {
      var frac = f.posFrac != null ? f.posFrac : 1.0;
      var fx = lerp(xLeft, xRight, frac);
      var fy = lerp(yLeft, yRight, frac);
      var angDeg = f.angleDeg != null ? f.angleDeg : -90;
      if (f.sweep && t > freezeT) {
        angDeg = lerp(f.angleDeg, f.sweepEndDeg || -90, (t - freezeT) / (1 - freezeT));
      }
      var fRad = rodAngle + (angDeg * Math.PI) / 180;
      var fLen = clamp((f.mag || 1) * 44, 24, 86);
      if (vCfg.showLeverArm && state.mode === 'outcome') {
        // Dashed line of action + perpendicular lever arm r_perp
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

    drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines || [
      { text: 'tau = r * F * sin(theta) = r_perp * F', color: INK.red },
      { text: tiltSign === 0 ? 'sum tau = 0 (Rotational Equilibrium)' : 'Net nonzero tau => alpha = tau_net / I', color: INK.emerald }
    ], 14, 12);
    drawPredictionOverlay(ctx, W, t, freezeT, state.mode === 'outcome');
  }

  // =========================================================================
  // TEMPLATE 5: INERTIA_MASS_RIG
  // Covers point masses on light rods, parallel-axis theorem, shape comparisons,
  // sliding beads on spinning pole, 6-spoke wheel, and Object A/B FRQ.
  // =========================================================================
  function renderInertiaMassRig(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.32;
    var subtype = vCfg.subtype || scene.subtype || 'spheres_rod'; // 'spheres_rod' | 'sliding_pole' | 'spoke_wheel' | 'parallel_axis' | 'composite_AB' | 'shape_compare'
    var cx = W * 0.44, cy = H * 0.54;
    var th = (state.mode === 'outcome' && t > freezeT && vCfg.spin) ? -(t - freezeT) * 4.5 : 0;

    if (subtype === 'spoke_wheel') {
      var R = 95;
      ctx.save();
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      var masses = vCfg.masses || [2, 1, 1, 2, 1, 3];
      for (var k = 0; k < 6; k++) {
        var ang = (k * Math.PI) / 3 + (t > freezeT ? -(t - freezeT) * 0.6 : 0);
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
      // APP1 5.6 Q4: Blocks slide outward along pole -> I grows -> alpha drops!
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
        if (t > freezeT) drawArrow(ctx, cx + sgn * rSlide, cy - 30, cx + sgn * (rSlide + 28), cy - 30, INK.red, 'r increases', {});
      });
      drawPivotDot(ctx, cx, cy, 6);
      ctx.restore();
    } else if (subtype === 'composite_AB') {
      // APPC Sem1 Rot FRQ: Object A (thin rod 2L) vs Object B (two L rods forming right angle)
      var axX = W * 0.24, bxX = W * 0.64, topY = 95, L = 115;
      var angB = t <= freezeT ? 0 : easeInOut((t - freezeT) / (1 - freezeT)) * 0.68;
      ctx.save();
      // Object A horizontal rod of length 2L
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(axX, topY + 60, L * 1.4, 12);
      ctx.strokeRect(axX, topY + 60, L * 1.4, 12);
      drawPivotDot(ctx, axX, topY + 66, 5, 'Obj A (2L)');

      // Object B right-angle composite swinging down around pivot O
      ctx.translate(bxX, topY + 50);
      ctx.rotate(angB);
      ctx.fillStyle = INK.redFill;
      ctx.fillRect(0, -6, L, 12);
      ctx.strokeRect(0, -6, L, 12);
      ctx.fillRect(L - 12, 6, 12, L);
      ctx.strokeRect(L - 12, 6, 12, L);
      if (state.showCM) drawCMMarker(ctx, L * 0.75, L * 0.25, 'CM_B');
      ctx.restore();
      drawPivotDot(ctx, bxX, topY + 50, 6, 'Pivot O (Obj B)');
    } else {
      // spheres_rod / parallel_axis / shape_compare
      var rodW = 280;
      var axisFrac = vCfg.axisFrac != null ? vCfg.axisFrac : 0.5;
      var axPx = lerp(cx - rodW / 2, cx + rodW / 2, axisFrac);
      ctx.save();
      // Dashed vertical rotation axis
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = INK.emerald;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(axPx, 48);
      ctx.lineTo(axPx, H - 52);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = INK.emerald;
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(vCfg.axisLabel || 'Rotation Axis', axPx, 40);

      // Rod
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
      });

      if (state.showCM) drawCMMarker(ctx, cx, cy, 'CM');
      ctx.restore();
    }

    drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines || [
      { text: 'I = Sum(m_i * r_i^2)  &  I = I_cm + M d^2', color: INK.emerald },
      { text: 'Mass farther from axis => MUCH larger I!', color: INK.ink }
    ], 14, 12);
    drawPredictionOverlay(ctx, W, t, freezeT, state.mode === 'outcome');
  }

  // =========================================================================
  // TEMPLATE 6: TURNTABLE_ROD_SPRING
  // Dedicated to APPC Exam 2 FRQ (appc_sem1_frq_e2_u5): rotating platform R=2d
  // with uniform rod (d), spring (unstretched d/2 -> stretched d), block m in groove.
  // =========================================================================
  function renderTurntableRodSpring(ctx, W, H, scene, t, state) {
    drawPaperGrid(ctx, W, H);
    var vIdx = state.variantIndex || 0;
    var vCfg = (scene.variants && scene.variants[vIdx]) ? scene.variants[vIdx] : scene;
    var freezeT = scene.freezeT != null ? scene.freezeT : 0.25;
    var cx = W * 0.45, cy = H * 0.54;
    var Rplat = 128; // corresponds to 2d
    var dPx = Rplat / 2;
    var rotAng = t <= freezeT ? -Math.PI / 2 : -Math.PI / 2 - (t - freezeT) * 6.5;
    var ext = t <= freezeT ? lerp(dPx * 0.5, dPx, t / freezeT) : dPx;
    if (vCfg.isFbdTop) rotAng = -Math.PI / 2;

    ctx.save();
    ctx.fillStyle = INK.blueFill;
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, Rplat, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rod of length d + radial groove + spring + block m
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
    drawCurvedSpinArc(ctx, cx, cy, Rplat + 14, -Math.PI * 0.85, true, INK.emerald, 'omega = const');
    drawArrow(ctx, bx, by, lerp(bx, cx, 0.45), lerp(by, cy, 0.45), INK.red, 'F_s = m*omega^2*(2d)', {});
    ctx.restore();

    drawReadoutHUD(ctx, vCfg.hudLines || scene.hudLines || [
      { text: 'Block orbits at r = d + d/2 + d/2 = 2d', color: INK.blue },
      { text: 'Spring tension: k*(d/2) = m * omega^2 * (2d)', color: INK.red }
    ], 14, 12);
    drawPredictionOverlay(ctx, W, t, freezeT, state.mode === 'outcome');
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
  // 125 UNIT 5 SCENE CATALOG ENTRIES (ALL 20 APP1 & APPC UNIT 5 ASSESSMENTS)
  // =========================================================================

  var UNIT5_SCENE_CATALOG = {
    // --- APP1 5.1 (8 MCQs) ---
    app1_unit5_5_1_q1: { title: 'Falling Blocks & Unequal Pulley Radii', subtitle: 'APP1 5.1 • Q1', template: 'pulley_hanging_block', subtype: 'single_pulley', variants: [{ label: 'Smaller Radius R', R: 40 }, { label: 'Larger Radius 2R', R: 70 }], setupHint: 'Both falling blocks have identical linear acceleration a = R*alpha.', outcomeNote: 'Since a = R*alpha and a is fixed, a larger radius R produces a SMALLER angular acceleration alpha = a / R.' },
    app1_unit5_5_1_q2: { title: 'Ball Rolling Without Slipping Down Ramp', subtitle: 'APP1 5.1 • Q2', template: 'belt_gears_rolling', subtype: 'ramp_ball', setupHint: 'A ball of radius R starts from rest and reaches linear speed v in time t.', outcomeNote: 'Using v = omega * R and omega = alpha * t gives alpha = v / (R * t).' },
    app1_unit5_5_1_q3: { title: 'Belt-Connected Wheels (R_2 = 2 R_1)', subtitle: 'APP1 5.1 • Q3', template: 'belt_gears_rolling', subtype: 'belt', r1: 72, r2: 36, lbl1: 'Wheel 2 (2R)', lbl2: 'Wheel 1 (R)', setupHint: 'A non-slipping belt enforces identical linear speed v_belt at both rims.', outcomeNote: 'Because v = R_1 * omega_1 = R_2 * omega_2 with R_2 = 2 R_1, Wheel 1 spins twice as fast: omega_1 = 2 omega_2.' },
    app1_unit5_5_1_q4: { title: 'Insect Walking Down Spinning Cone', subtitle: 'APP1 5.1 • Q4', template: 'spinning_disk_points', subMode: 'cone', alphaMode: 'const', setupHint: 'Cone spins at constant omega. Watch the insect radial distance r from Point A to Point B.', outcomeNote: 'Angular speed omega is identical everywhere on the cone, while v = r*omega INCREASES at larger radius B!' },
    app1_unit5_5_1_q5: { title: 'Spinning Disk From Rest: Instantaneous v at P', subtitle: 'APP1 5.1 • Q5', template: 'spinning_disk_points', pts: [{ r: 78, label: 'P' }], setupHint: 'Disk starts from rest and sweeps angle theta in time t at constant alpha.', outcomeNote: 'Average omega = theta/t, so final omega = 2*theta/t and v = r * omega = 2 * r * theta / t.' },
    app1_unit5_5_1_q6: { title: 'Two People on Park Disk (r/2 vs r)', subtitle: 'APP1 5.1 • Q6', template: 'spinning_disk_points', pts: [{ r: 48, label: 'Person 1 (r/2)' }, { r: 96, label: 'Person 2 (r)', offsetAng: 1.5 }], setupHint: 'Compare alpha and tangential acceleration a_t for Person 1 vs Person 2.', outcomeNote: 'Both share the same alpha, while tangential acceleration a_t = r*alpha is TWICE as large for Person 2 at the rim.' },
    app1_unit5_5_1_q7: { title: 'String Unwinding From Disk Axle', subtitle: 'APP1 5.1 • Q7', template: 'spinning_disk_points', subMode: 'axle_pull', alphaMode: 'const', variants: [{ label: 'Original Axle r', axleR: 26, pullLabel: 'v' }, { label: 'Larger Axle > r', axleR: 46, pullLabel: 'v_new > v' }], setupHint: 'To keep disk angular speed omega_0 fixed, how must pull speed v change for a larger axle?', outcomeNote: 'Non-slipping string has v_string = r_axle * omega_0, so a larger axle requires a GREATER string speed v.' },
    app1_unit5_5_1_q8: { title: 'Two Points X & Y on Accelerating Disk', subtitle: 'APP1 5.1 • Q8', template: 'spinning_disk_points', pts: [{ r: 42, label: 'X' }, { r: 88, label: 'Y', offsetAng: 2.0 }], setupHint: 'Point Y sits farther from the center than Point X on an accelerating disk.', outcomeNote: 'Both points always share the exact same angular speed omega_X = omega_Y, while linear speed v_Y > v_X.' },

    // --- APP1 5.2 (3 Graph/Diagram MCQs) ---
    app1_unit5_5_2_q1: { title: 'Fan Angular Velocity Graph Area', subtitle: 'APP1 5.2 • Q1', template: 'spinning_disk_points', graphType: 'omega_curve', graphTitle: 'omega(t) -> Area = Delta theta', setupHint: 'Area under omega(t) equals angular displacement Delta theta.', outcomeNote: 'Just like v(t) area = Delta x, the area under omega(t) gives total angular displacement.' },
    app1_unit5_5_2_q2: { title: 'Swinging Rod From theta_1 to theta_2', subtitle: 'APP1 5.2 • Q2', template: 'torque_rod_pivot', baseAngleDeg: 55, tiltSign: 1, pivotFrac: 0, setupHint: 'Thin rod swings from initial angle theta_1 to theta_2 in time t.', outcomeNote: 'Average angular speed is omega_avg = (theta_2 - theta_1) / t.' },
    app1_unit5_5_2_q4: { title: 'Linear omega(t) vs Constant alpha', subtitle: 'APP1 5.2 • Q4', template: 'spinning_disk_points', graphType: 'omega_const_acc', graphTitle: 'omega(t) Linear Slope', setupHint: 'Inspect the slope of the straight line on omega(t).', outcomeNote: 'Constant slope d(omega)/dt confirms constant angular acceleration alpha.' },

    // --- APP1 5.3 (9 Torque MCQs) ---
    app1_unit5_5_3_q1: { title: 'Matching Torque at New Distance & Angle', subtitle: 'APP1 5.3 • Q1', template: 'torque_rod_pivot', pivotFrac: 0, forces: [{ posFrac: 0.7, angleDeg: -50, label: 'F', color: INK.red }], setupHint: 'Torque tau = r * F * sin(theta). Halving or doubling r requires compensating sin(theta).', outcomeNote: 'Same torque whenever the product r * sin(theta) stays constant.' },
    app1_unit5_5_3_q2: { title: 'Two Fans on Hexagonal Platform', subtitle: 'APP1 5.3 • Q2', template: 'spinning_disk_points', isHex: true, graphType: 'torque_pulse', graphTitle: 'tau_net vs F_2', forces: [{ angDeg: 0, forceDeg: 90, label: 'F_1' }, { angDeg: 180, forceDeg: -90, label: 'F_2' }], setupHint: 'F_1 is fixed while F_2 varies from F_1 upward in the same rotational sense.', outcomeNote: 'Both fans exert clockwise torques, so net torque increases linearly starting from a nonzero value 2 r F_1.' },
    app1_unit5_5_3_q3: { title: 'Center-Pivoted Rod: Maximum Net Torque', subtitle: 'APP1 5.3 • Q3', template: 'torque_rod_pivot', pivotFrac: 0.5, variants: [{ label: 'Opposite Forces (Add!)', tiltSign: 1, forces: [{ posFrac: 0, angleDeg: 90, label: 'F' }, { posFrac: 1, angleDeg: -90, label: 'F' }] }, { label: 'Same Side (Cancel)', tiltSign: 0, forces: [{ posFrac: 0, angleDeg: -90, label: 'F' }, { posFrac: 1, angleDeg: -90, label: 'F' }] }], setupHint: 'Check whether the two perpendicular end forces push the rod in the same rotational direction.', outcomeNote: 'Forces on opposite ends pointing in opposite vertical directions add together cleanly for max net torque.' },
    app1_unit5_5_3_q4: { title: 'Three Forces on Massless Beam About Center P', subtitle: 'APP1 5.3 • Q4', template: 'torque_rod_pivot', pivotFrac: 0.5, forces: [{ posFrac: 0, angleDeg: -90, label: 'F_1' }, { posFrac: 0.5, angleDeg: -90, label: 'F_2' }, { posFrac: 1, angleDeg: -45, label: 'F_3' }], setupHint: 'Take CCW torques as positive and check each force lever arm about center P.', outcomeNote: 'Force through P gives zero torque; perpendicular components on left vs right determine net torque.' },
    app1_unit5_5_3_q5: { title: 'Comparing Four Forces on Pivoted Rod', subtitle: 'APP1 5.3 • Q5', template: 'torque_rod_pivot', pivotFrac: 0, showLeverArm: true, forces: [{ posFrac: 0.35, angleDeg: -90, label: 'F_1' }, { posFrac: 0.65, angleDeg: -45, label: 'F_2' }, { posFrac: 1.0, angleDeg: -90, label: 'F_max', color: INK.emerald }], setupHint: 'All four forces have equal magnitude F. Identify which has the greatest lever arm r_perp.', outcomeNote: 'Perpendicular force at the farthest point gives the maximum r_perp = L and maximum torque.' },
    app1_unit5_5_3_q6: { title: 'Where Single Perpendicular Force Maximizes Torque', subtitle: 'APP1 5.3 • Q6', template: 'torque_rod_pivot', pivotFrac: 0, forces: [{ posFrac: 1.0, angleDeg: -90, label: 'At Right Edge (L)', color: INK.emerald }], setupHint: 'Compare applying force F at the pivot, center, or right edge.', outcomeNote: 'Since tau = r * F, placing F at the right edge (r = L) maximizes torque.' },
    app1_unit5_5_3_q7: { title: 'Wall-Pivoted Rod Held by Horizontal Cable', subtitle: 'APP1 5.3 • Q7', template: 'torque_rod_pivot', pivotFrac: 0, wallCable: true, baseAngleDeg: -32, tiltSign: 0, forces: [{ posFrac: 0.5, angleDeg: 122, label: 'mg', color: INK.blue }, { posFrac: 1.0, angleDeg: -148, label: 'T', color: INK.ochre }], setupHint: 'Gravity acts at L/2 downward while horizontal cable T pulls at the tip L.', outcomeNote: 'Counterclockwise cable torque (T L sin theta) opposes clockwise gravity torque (mg (L/2) cos theta).' },
    app1_unit5_5_3_q8: { title: '6-Spoke Wheel With Rim Masses: Net Torque', subtitle: 'APP1 5.3 • Q8', template: 'inertia_mass_rig', subtype: 'spoke_wheel', masses: [2, 3, 1, 2, 1, 3], setupHint: 'Symmetrically opposite spheres balance only if their horizontal lever-arm weighted masses match.', outcomeNote: 'Taking CCW minus CW lever arms (R cos theta) for each sphere yields the net gravitational torque.' },
    app1_unit5_5_3_q9: { title: 'Torque Graph as Force Angle Increases 0 -> 90 deg', subtitle: 'APP1 5.3 • Q9', template: 'torque_rod_pivot', pivotFrac: 0, forces: [{ posFrac: 0.5, angleDeg: -15, sweep: true, sweepEndDeg: -90, label: 'F(theta)' }], setupHint: 'Watch the perpendicular component F*sin(theta) grow from theta = 0 toward 90 degrees.', outcomeNote: 'Torque follows tau(theta) = (r F) sin(theta), rising curved toward a peak at 90 degrees.' },

    // --- APP1 5.4 (8 Rotational Inertia MCQs) ---
    app1_unit5_5_4_q1: { title: 'Three Spheres Rig: Rotational Inertia Sum', subtitle: 'APP1 5.4 • Q1', template: 'inertia_mass_rig', subtype: 'spheres_rod', nodes: [{ pos: 0.1, m: 'm' }, { pos: 0.5, m: '2m' }, { pos: 0.9, m: 'm' }], setupHint: 'Evaluate I = Sum(m_i * r_i^2) relative to each axis.', outcomeNote: 'Only distances perpendicular to the chosen axis contribute m_i r_i^2.' },
    app1_unit5_5_4_q3: { title: 'Cylinder Rotational Inertia About 4 Axes', subtitle: 'APP1 5.4 • Q3', template: 'inertia_mass_rig', subtype: 'spheres_rod', variants: [{ label: 'Through End (Perp)', axisFrac: 0 }, { label: 'Through CM (Perp)', axisFrac: 0.5 }], setupHint: 'Cylinder has L >> R. Which axis places mass farthest on average?', outcomeNote: 'Parallel axis theorem I = I_cm + M d^2 makes the end-perpendicular axis the largest.' },
    app1_unit5_5_4_q4: { title: 'Parallel-Axis Theorem Comparison', subtitle: 'APP1 5.4 • Q4', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.78, axisLabel: 'Offset Axis (+d)', setupHint: 'Shifting the axis away from CM adds M d^2 to I_cm.', outcomeNote: 'I = I_cm + M d^2 is ALWAYS strictly greater than I_cm for any d > 0.' },
    app1_unit5_5_4_q5: { title: 'Rectangle of Four Spheres: Long vs Short Axis', subtitle: 'APP1 5.4 • Q5', template: 'inertia_mass_rig', subtype: 'spheres_rod', variants: [{ label: 'Short Axis (Greater r)', nodes: [{ pos: 0.1, m: '2m', size: 1.5 }, { pos: 0.9, m: '2m', size: 1.5 }] }, { label: 'Long Axis (Closer r)', nodes: [{ pos: 0.3, m: '2m' }, { pos: 0.7, m: '2m' }] }], setupHint: 'Long side is 2x short side. Check perpendicular distance r from each axis.', outcomeNote: 'Rotating about the short bisecting axis keeps masses at distance L instead of L/2 — 4x larger I!' },
    app1_unit5_5_4_q6: { title: 'Three Spheres Along x-Axis Pivoted at x=0', subtitle: 'APP1 5.4 • Q6', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.05, nodes: [{ pos: 0.35, m: 'm_1' }, { pos: 0.65, m: 'm_2' }, { pos: 0.95, m: 'm_3' }], setupHint: 'Sum m_i x_i^2 for each sphere from the pivot at x = 0.', outcomeNote: 'Outer masses contribute quadratically via r^2, dominating total rotational inertia.' },
    app1_unit5_5_4_q7: { title: 'Rod + Disk Composite About Dashed Axis', subtitle: 'APP1 5.4 • Q7', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.25, nodes: [{ pos: 0.25, m: 'Rod M' }, { pos: 0.75, m: 'Disk M', size: 2 }], setupHint: 'Compare how close Rod mass vs Disk mass sits to the axis.', outcomeNote: 'Total I = I_rod + I_disk; use parallel-axis shift for whichever piece has CM off-axis.' },
    app1_unit5_5_4_q8: { title: 'Square Frame of Four Identical Rods', subtitle: 'APP1 5.4 • Q8', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.5, nodes: [{ pos: 0.12, m: 'Side M', size: 1.6 }, { pos: 0.88, m: 'Side M', size: 1.6 }], setupHint: 'Split into two vertical rods at r = L/2 and two horizontal rods centered on the axis.', outcomeNote: 'Vertical side rods give 2 * M (L/2)^2 while top/bottom rods each give 1/12 M L^2.' },
    app1_unit5_5_4_q9: { title: 'Two-Sphere Dumbbell Rotational Inertia', subtitle: 'APP1 5.4 • Q9', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.5, nodes: [{ pos: 0.1, m: 'm' }, { pos: 0.9, m: 'm' }], setupHint: 'Each sphere sits at L/2 from the center rotation axis.', outcomeNote: 'Total I = m(L/2)^2 + m(L/2)^2 = 1/2 m L^2.' },

    // --- APP1 5.5 (8 Equilibrium MCQs) ---
    app1_unit5_5_5_q1: { title: 'Hinged Rectangular Block Held in Equilibrium', subtitle: 'APP1 5.5 • Q1', template: 'torque_rod_pivot', isBlock: true, pivotFrac: 1.0, tiltSign: 0, forces: [{ posFrac: 0.0, angleDeg: -90, label: 'F_hold', color: INK.red }, { posFrac: 0.5, angleDeg: 90, label: 'Mg', color: INK.blue }], setupHint: 'Balance clockwise/CCW torques about the lower right hinge.', outcomeNote: 'At equilibrium, F_hold lever arm balances Mg lever arm about the hinge.' },
    app1_unit5_5_5_q2: { title: 'Dual-Rim Pulley Supporting Two Hanging Blocks', subtitle: 'APP1 5.5 • Q2', template: 'pulley_hanging_block', subtype: 'dual_rim', cw: true, setupHint: 'Inner rim radius r vs outer rim radius R = 2r hold blocks in rotational equilibrium.', outcomeNote: 'Sum tau = M_2 g r - M_1 g R = 0 => lighter mass on outer rim balances heavier mass on inner rim.' },
    app1_unit5_5_5_q3: { title: 'Four Equal Forces Applied Briefly to Disk', subtitle: 'APP1 5.5 • Q3', template: 'spinning_disk_points', dir: -1, forces: [{ angDeg: 0, forceDeg: 90, label: 'F' }, { angDeg: 90, forceDeg: 180, label: 'F' }, { angDeg: 180, forceDeg: -90, label: 'F' }, { angDeg: 270, forceDeg: 180, label: 'F' }], setupHint: 'Resolve the net torque and net vector force on the disk.', outcomeNote: 'Net clockwise torque spins the disk up CW while unbalanced forces determine acceleration.' },
    app1_unit5_5_5_q4: { title: 'Identifying Rotational Equilibrium in omega(t) Graphs', subtitle: 'APP1 5.5 • Q4', template: 'spinning_disk_points', alphaMode: 'const', graphType: 'omega_const_acc', graphTitle: 'Flat omega(t) => alpha = 0', setupHint: 'Rotational equilibrium means alpha = 0 (zero net torque).', outcomeNote: 'Zero angular acceleration corresponds to constant angular velocity omega = const (horizontal line!).' },
    app1_unit5_5_5_q6: { title: 'Releasing Horizontal vs Angled Bar From Pivot', subtitle: 'APP1 5.5 • Q6', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: -1, showCM: true, forces: [{ posFrac: 0.5, angleDeg: 90, label: 'mg', color: INK.blue }], setupHint: 'Watch gravity lever arm r_perp shrink as the swinging bar approaches vertical.', outcomeNote: 'Horizontal position maximizes lever arm L/2 and initial angular acceleration.' },
    app1_unit5_5_5_q7: { title: 'Massless Meterstick Under Three Forces', subtitle: 'APP1 5.5 • Q7', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 0, forces: [{ posFrac: 0.3, angleDeg: -90, label: 'F_1' }, { posFrac: 0.7, angleDeg: -90, label: 'F_2' }, { posFrac: 1.0, angleDeg: 90, label: 'F_3', color: INK.emerald }], setupHint: 'Two forces torque CCW; the third must match their total torque CW.', outcomeNote: 'Sum tau = 0 pins down the required third force magnitude & direction.' },
    app1_unit5_5_5_q8: { title: 'Center-Pivoted Rod in Equilibrium Under Two Forces', subtitle: 'APP1 5.5 • Q8', template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: 0, forces: [{ posFrac: 0.1, angleDeg: -90, label: 'F_L' }, { posFrac: 0.85, angleDeg: -90, label: 'F_R' }], setupHint: 'For zero net torque about the center, left and right torques must cancel.', outcomeNote: 'Equal and opposite torques give F_L r_L = F_R r_R.' },
    app1_unit5_5_5_q9: { title: 'Motor + Rim Brake Spinning at Constant omega', subtitle: 'APP1 5.5 • Q9', template: 'spinning_disk_points', alphaMode: 'const', forces: [{ angDeg: 0, forceDeg: 90, label: 'F_brake', color: INK.red }], setupHint: 'Motor torque balances friction torque from the rim brake.', outcomeNote: 'Constant omega means sum tau = 0, so tau_motor = F_brake * R_rim.' },

    // --- APP1 5.6 (9 Rotational N2L MCQs) ---
    app1_unit5_5_6_q1: { title: 'Stacking Second Identical Disk on Axle', subtitle: 'APP1 5.6 • Q1', template: 'spinning_disk_points', variants: [{ label: '1 Disk (I)', radius: 92, forces: [{ angDeg: 90, forceDeg: 0, label: 'F' }] }, { label: '2 Stacked Disks (2I)', radius: 92, layers: [{ r: 92, fill: INK.blueFill }, { r: 82, fill: INK.redFill }], forces: [{ angDeg: 90, forceDeg: 0, label: 'F' }] }], setupHint: 'Same tangential force F acts on doubled rotational inertia 2I.', outcomeNote: 'Since alpha = tau / I and tau = F R is unchanged while I doubles, alpha halves!' },
    app1_unit5_5_6_q2: { title: 'Comparing Rotational Acceleration About Axes A, B, C', subtitle: 'APP1 5.6 • Q2', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.35, nodes: [{ pos: 0.1, m: 'm' }, { pos: 0.9, m: '2m' }], setupHint: 'Both net gravitational torque and I depend on axis placement.', outcomeNote: 'Axis with smallest I (and nonzero torque) maximizes alpha = tau / I.' },
    app1_unit5_5_6_q3: { title: 'Motor-Pulley + Hanging Block Tension T', subtitle: 'APP1 5.6 • Q3', template: 'pulley_hanging_block', subtype: 'single_pulley', cw: false, setupHint: 'Motor torque lifts the hanging block CW/CCW against gravity.', outcomeNote: 'Combining tau_motor - T R = I alpha with T - mg = m a links tension T directly to mass & torque.' },
    app1_unit5_5_6_q4: { title: 'Sliding Blocks Outward Along Spinning Pole', subtitle: 'APP1 5.6 • Q4', template: 'inertia_mass_rig', subtype: 'sliding_pole', setupHint: 'Watch radial distance r grow while constant motor torque/string pulls.', outcomeNote: 'As blocks slide outward, I = I_pole + 2 m r^2 increases, so angular acceleration alpha = tau / I decreases.' },
    app1_unit5_5_6_q5: { title: 'Center-Pivoted Top-View Bar Under Two End Forces', subtitle: 'APP1 5.6 • Q5', template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: 1, forces: [{ posFrac: 0, angleDeg: -90, label: 'F_1' }, { posFrac: 1, angleDeg: 90, label: 'F_2' }], setupHint: 'Pivot force has zero lever arm, so only the end forces create torque.', outcomeNote: 'Net torque about center drives angular acceleration alpha = tau_net / I.' },
    app1_unit5_5_6_q6: { title: 'Spinning vs Rolling Hoop at Constant Speed', subtitle: 'APP1 5.6 • Q6', template: 'belt_gears_rolling', subtype: 'hoop_compare', variants: [{ label: 'Fig 1: Spin in Place', rolling: false }, { label: 'Fig 2: Roll at Constant v', rolling: true }], setupHint: 'Compare net torque when angular velocity omega is constant in both figures.', outcomeNote: 'Since omega is constant (alpha = 0) in BOTH figures, net torque is ZERO in both!' },
    app1_unit5_5_6_q7: { title: 'Door Pushed by F at Distance d From Hinge', subtitle: 'APP1 5.6 • Q7', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 1, forces: [{ posFrac: 0.65, angleDeg: -90, label: 'F' }], setupHint: 'Relate tangential acceleration a_t = r alpha to torque d * F / I.', outcomeNote: 'First find alpha = d*F / I, then tangential acceleration at distance r is a_t = r*d*F / I.' },
    app1_unit5_5_6_q8: { title: 'Disk Unwinding String With Hanging Mass', subtitle: 'APP1 5.6 • Q8', template: 'pulley_hanging_block', subtype: 'single_pulley', cw: true, setupHint: 'String tension T exerts torque T R on the disk as mass m drops.', outcomeNote: 'Applying tau = T R = I alpha solves directly for disk angular acceleration.' },
    app1_unit5_5_6_q9: { title: 'Disk Net Acceleration vs Net Torque Comparison', subtitle: 'APP1 5.6 • Q9', template: 'spinning_disk_points', variants: [{ label: 'Equal Rim Forces (Same Sense)', forces: [{ angDeg: 0, forceDeg: -90, label: 'F' }, { angDeg: 180, forceDeg: 90, label: 'F' }] }, { label: 'Opposite Forces (F_cm != 0)', forces: [{ angDeg: 0, forceDeg: -90, label: 'F' }, { angDeg: 180, forceDeg: -90, label: 'F' }] }], setupHint: 'Compare F_net on CM vs tau_net about CM in the two top-view figures.', outcomeNote: 'First figure gives max torque and zero CM acceleration; second gives 2F CM force with zero torque!' },

    // --- APP1 Semester 1 Unit 5 FRQs (13 parts across 3 FRQs) ---
    app1_sem1_frq_u5_3_p1: { title: 'Paper Rolls: Dropped Roll 1 vs Unrolling Roll 2 FBD', subtitle: 'APP1 FRQ • Part (a)', template: 'pulley_hanging_block', subtype: 'paper_rolls', setupHint: 'Compare external forces acting on Roll 1 (free fall) vs Roll 2 (held strip tension T).', outcomeNote: 'Roll 1 feels only gravity Mg; Roll 2 feels both Mg downward and upward strip tension T = Mg/3!' },
    app1_sem1_frq_u5_3_p2: { title: 'Paper Rolls: Derive Acceleration Ratio a_2 / a_1', subtitle: 'APP1 FRQ • Part (b)', template: 'pulley_hanging_block', subtype: 'paper_rolls', setupHint: 'Notice h_2 < h_1 yet both rolls hit the floor at the same time t_1.', outcomeNote: 'Torque T R = (1/2 M R^2)(a_2/R) gives T = 1/2 M a_2, and Mg - T = M a_2 yields a_2 = 2/3 g!' },
    app1_sem1_frq_u5_3_p3: { title: 'Paper Rolls: Comparing v(t) Slopes for Roll 1 & Roll 2', subtitle: 'APP1 FRQ • Part (c)', template: 'pulley_hanging_block', subtype: 'paper_rolls', setupHint: 'Both start at v = 0 and fall for time t_1, but Roll 2 has smaller constant acceleration.', outcomeNote: 'Roll 2 velocity line starts at (0,0) and ends at (t_1, 2/3 v_1) with 2/3 the slope of Roll 1.' },
    app1_sem1_frq_u5_3_p4: { title: 'Paper Rolls: Connecting FBD Tension to Lower Acceleration', subtitle: 'APP1 FRQ • Part (d)', template: 'pulley_hanging_block', subtype: 'paper_rolls', setupHint: 'Tie together upward tension T on Roll 2 FBD and its smaller v(t) slope.', outcomeNote: 'Upward tension reduces downward net force to 2/3 Mg, matching the smaller slope a_2 = 2/3 g.' },

    app1_sem1_frq_u5_cue_p1: { title: 'Struck Billiard Ball: Linear Speed v(t) While Slipping', subtitle: 'APP1 FRQ • Part (a)', template: 'belt_gears_rolling', subtype: 'billiard_cue', setupHint: 'Cue strikes through CM (initially omega = 0, pure sliding v_0). Watch kinetic friction f_k.', outcomeNote: 'Kinetic friction f_k = -mu_k M g slows center of mass linearly: v(t) = v_0 - mu_k g t.' },
    app1_sem1_frq_u5_cue_p2: { title: 'Struck Billiard Ball: Angular Spin-Up omega(t)', subtitle: 'APP1 FRQ • Part (b)', template: 'belt_gears_rolling', subtype: 'billiard_cue', setupHint: 'Friction at the bottom surface exerts clockwise torque tau = R * f_k about CM.', outcomeNote: 'alpha = (R mu_k M g) / (2/5 M R^2) = 5 mu_k g / (2R) => omega(t) = (5 mu_k g / 2R) t.' },
    app1_sem1_frq_u5_cue_p3: { title: 'Struck Billiard Ball: Time to Transition to Pure Rolling', subtitle: 'APP1 FRQ • Part (c)', template: 'belt_gears_rolling', subtype: 'billiard_cue', setupHint: 'Slipping ends at the exact moment v(t) = omega(t) * R.', outcomeNote: 'Setting v_0 - mu_k g t = (5/2) mu_k g t gives t = 2 v_0 / (7 mu_k g) and rolling speed 5/7 v_0!' },
    app1_sem1_frq_u5_cue_p4: { title: 'Struck Billiard Ball: Angular Momentum About Table Point P', subtitle: 'APP1 FRQ • Part (d)', template: 'belt_gears_rolling', subtype: 'billiard_cue', setupHint: 'Check torque about contact level Point P on the table surface during sliding.', outcomeNote: 'Both f_k (line passes through P) and vertical N/Mg exert ZERO net torque about table point P — L_P stays constant m v_0 R!' },

    app1_sem1_frq_ed_p1a: { title: 'ED Platform: Procedure to Measure Unknown I_0', subtitle: 'APP1 ED FRQ • Part (a)', template: 'spinning_disk_points', subMode: 'clay_drop', setupHint: 'Record known applied torque vs angular acceleration from rotational motion sensor.', outcomeNote: 'Vary applied torque across multiple trials, record slope of omega(t) for alpha, then plot tau vs alpha.' },
    app1_sem1_frq_ed_p1b: { title: 'ED Platform: Linearization & Graphical Slope for I_0', subtitle: 'APP1 ED FRQ • Part (b)', template: 'spinning_disk_points', graphType: 'omega_const_acc', graphTitle: 'tau = I_0 * alpha', setupHint: 'Apply tau_net = I_0 * alpha to choose vertical and horizontal graph axes.', outcomeNote: 'Plotting tau_net on y-axis vs alpha on x-axis gives a line through origin with slope I_0.' },
    app1_sem1_frq_ed_p2: { title: 'ED Clay Drop: Relating Mass M to Spin Slowdown', subtitle: 'APP1 ED FRQ • Part (c)i', template: 'spinning_disk_points', subMode: 'clay_drop', setupHint: 'Clay of mass M sticks at radius R = 0.4 m onto spinning platform I_0.', outcomeNote: 'Added rotational inertia M R^2 decreases alpha under fixed torque: 1/alpha = (R^2/tau) M + I_0/tau.' },
    app1_sem1_frq_ed_p3: { title: 'ED Clay Drop: Linear Plot of 1/alpha vs Clay Mass M', subtitle: 'APP1 ED FRQ • Part (c)ii-iii', template: 'spinning_disk_points', subMode: 'clay_drop', graphType: 'omega_const_acc', graphTitle: '1/alpha = (R^2/tau)M + I_0/tau', setupHint: 'Observe how adding more clay increases total inertia I_0 + M R^2 linearly.', outcomeNote: 'Intercept equals I_0 / tau, or solve using slope = R^2 / tau to confirm tau!' },
    app1_sem1_frq_ed_p4: { title: 'ED Clay Drop: Extracting I_0 From Best-Fit Line', subtitle: 'APP1 ED FRQ • Part (d)', template: 'spinning_disk_points', subMode: 'clay_drop', setupHint: 'Use slope & intercept of best-fit line on 1/alpha vs M.', outcomeNote: 'Since slope = R^2/tau and y-intercept = I_0/tau, I_0 = R^2 * (intercept / slope)!' },

    // --- APPC 5.1 (1 Diagram MCQ) ---
    appc_unit5_5_1_q7: { title: 'Bike Wheel Braking: Area Under omega(t) Curve', subtitle: 'APPC 5.1 • Q7', template: 'spinning_disk_points', alphaMode: 'decel', graphType: 'omega_decel', graphTitle: 'Brake omega(t)', setupHint: 'Watch wheel slow down linearly from omega_i to 0 under constant braking.', outcomeNote: 'Total revolutions turned equals total angular displacement (area under omega-t) divided by 2*pi.' },

    // --- APPC 5.2 (4 Diagram MCQs) ---
    appc_unit5_5_2_q5: { title: 'Belt-Driven Unequal Disks: Comparing Rim Speed & omega', subtitle: 'APPC 5.2 • Q5', template: 'belt_gears_rolling', subtype: 'belt', r1: 76, r2: 40, lbl1: 'Left (Large)', lbl2: 'Right (Small)', setupHint: 'Belt does not slip on either disk rim.', outcomeNote: 'Rim linear speeds are equal, so the smaller-radius right disk has larger omega.' },
    appc_unit5_5_2_q7: { title: 'Race Car Moving Left: Small Front vs Large Rear Tire', subtitle: 'APPC 5.2 • Q7', template: 'belt_gears_rolling', subtype: 'car_wheels', setupHint: 'Car moves left without slipping; compare axle speed v vs tire angular speed omega.', outcomeNote: 'Both tires roll at car speed v = omega * r, so smaller front wheel spins with greater omega_front > omega_rear.' },
    appc_unit5_5_2_q8: { title: 'Two Coins on Spinning Disk: Outer vs Inner', subtitle: 'APPC 5.2 • Q8', template: 'spinning_disk_points', pts: [{ r: 36, label: 'Inner' }, { r: 86, label: 'Outer', offsetAng: 2.3 }], alphaMode: 'const', setupHint: 'Track linear speed v = r*omega and centripetal acceleration a_c = r*omega^2.', outcomeNote: 'Both share the same omega, while the outer coin moves with larger linear speed and centripetal acceleration.' },
    appc_unit5_5_2_q9: { title: 'Carrot & Pea on Clockwise Plate (r_p > r_c)', subtitle: 'APPC 5.2 • Q9', template: 'spinning_disk_points', dir: -1, pts: [{ r: 44, label: 'Carrot' }, { r: 86, label: 'Pea', offsetAng: 1.6 }], setupHint: 'Compare tangential speed & acceleration for pea farther out vs carrot closer in.', outcomeNote: 'v and a_t scale directly with radius r at any shared angular state.' },

    // --- APPC 5.3 (9 Torque & Cross Product MCQs) ---
    appc_unit5_5_3_q1: { title: 'Rightward Force F at Three Pivot Choices on Disk', subtitle: 'APPC 5.3 • Q1', template: 'spinning_disk_points', forces: [{ angDeg: 40, forceDeg: 0, label: 'F_right' }], setupHint: 'Lever arm equals vertical perpendicular distance from pivot line of action.', outcomeNote: 'Largest perpendicular vertical offset from line of action gives the largest torque.' },
    appc_unit5_5_3_q2: { title: 'Cross-Product Torque r x F on 2D Bar', subtitle: 'APPC 5.3 • Q2', template: 'torque_rod_pivot', pivotFrac: 0, showLeverArm: true, baseAngleDeg: -35, forces: [{ posFrac: 1, angleDeg: -55, label: 'F = 10 N' }], setupHint: 'Apply tau = r F sin(phi) where phi is the angle between r-vector and F-vector.', outcomeNote: 'Equivalently compute r_x F_y - r_y F_x using right-hand rule (+z CCW, -z CW).' },
    appc_unit5_5_3_q3: { title: 'Wall Pole Held by Angled Rope to Ring', subtitle: 'APPC 5.3 • Q3', template: 'torque_rod_pivot', pivotFrac: 0, wallCable: true, forces: [{ posFrac: 1.0, angleDeg: -140, label: 'T_rope' }], setupHint: 'Horizontal pole length L, ring height h above pivot: find lever arm perpendicular to rope.', outcomeNote: 'Perpendicular component T sin(theta) at tip L matches r_perp * T.' },
    appc_unit5_5_3_q4: { title: '3D Position & Force Cross Product Torque About z-Axis', subtitle: 'APPC 5.3 • Q4', template: 'torque_rod_pivot', pivotFrac: 0, showLeverArm: true, baseAngleDeg: -25, forces: [{ posFrac: 0.9, angleDeg: -110, label: 'r x F' }], setupHint: 'Project position and force onto xy-plane to compute z-component torque.', outcomeNote: 'tau_z = x F_y - y F_x gives exact signed magnitude about the z-axis.' },
    appc_unit5_5_3_q5: { title: 'Center-Pivoted Horizontal Bar Under Two End Forces', subtitle: 'APPC 5.3 • Q5', template: 'torque_rod_pivot', pivotFrac: 0.5, forces: [{ posFrac: 0, angleDeg: 90, label: 'F_1' }, { posFrac: 1, angleDeg: -90, label: 'F_2' }], setupHint: 'Compare direction (CW vs CCW) of each torque about the center pivot.', outcomeNote: 'Forces acting along the pivot line create zero torque; perpendicular end forces add or subtract by right-hand rule.' },
    appc_unit5_5_3_q6: { title: 'Rod Held Horizontal by Tip Force at Angle theta', subtitle: 'APPC 5.3 • Q6', template: 'torque_rod_pivot', pivotFrac: 0, baseAngleDeg: 0, showLeverArm: true, forces: [{ posFrac: 1.0, angleDeg: -135, label: 'F', color: INK.red }, { posFrac: 0.5, angleDeg: 90, label: 'Mg', color: INK.blue }], setupHint: 'Two students compute tau either via L * F_perp OR r_perp * F.', outcomeNote: 'Both L (F sin theta) and (L sin theta) F are mathematically identical!' },
    appc_unit5_5_3_q7: { title: 'Concentric Pulley Wheels Pulled by Two Students', subtitle: 'APPC 5.3 • Q7', template: 'spinning_disk_points', layers: [{ r: 94, fill: INK.blueFill }, { r: 52, fill: INK.redFill }], forces: [{ r: 94, angDeg: 0, forceDeg: 90, label: 'F_out' }, { r: 52, angDeg: 180, forceDeg: -90, label: 'F_in', color: INK.blue }], setupHint: 'Strings pull on inner R_1 and outer R_2 radii.', outcomeNote: 'Both radii and both force magnitudes are needed to compare R_1 F_1 vs R_2 F_2.' },
    appc_unit5_5_3_q8: { title: 'Right-Hinged Board Under Three Upward Forces', subtitle: 'APPC 5.3 • Q8', template: 'torque_rod_pivot', pivotFrac: 1.0, forces: [{ posFrac: 0.1, angleDeg: -90, label: 'F_1' }, { posFrac: 0.45, angleDeg: -90, label: 'F_2' }, { posFrac: 0.8, angleDeg: -90, label: 'F_3' }], setupHint: 'Measure each force distance r away from the RIGHT hinge!', outcomeNote: 'Torque scales with r * F measured from the right-end hinge.' },
    appc_unit5_5_3_q9: { title: 'Bottom-Pivoted Rod Released From Small Angle', subtitle: 'APPC 5.3 • Q9', template: 'torque_rod_pivot', pivotFrac: 0, baseAngleDeg: -72, tiltSign: -1, showCM: true, forces: [{ posFrac: 0.5, angleDeg: 162, label: 'Mg', color: INK.blue }], setupHint: 'Gravity pulls vertically down at CM (distance L/2 from bottom pivot).', outcomeNote: 'Torque tau = (L/2) Mg sin(theta) grows initially as the rod tips away from vertical.' },

    // --- APPC 5.4 (8 Calculus & Parallel-Axis Inertia MCQs) ---
    appc_unit5_5_4_q1: { title: 'Four Corner Spheres Forming Square Frame', subtitle: 'APPC 5.4 • Q1', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.5, nodes: [{ pos: 0.15, m: '2m', size: 1.4 }, { pos: 0.85, m: '2m', size: 1.4 }], setupHint: 'Find distance r from central axis to each corner sphere.', outcomeNote: 'Total I = Sum(m r_i^2) sums all four equidistant corner masses.' },
    appc_unit5_5_4_q3: { title: 'Non-Uniform Cone Hung Vertically From Tip: Calculus Integral', subtitle: 'APPC 5.4 • Q3', template: 'spinning_disk_points', subMode: 'cone', setupHint: 'Model linear density lambda(x) = C x^2 from tip (x=0) to base (x=H).', outcomeNote: 'Integrating dI = x^2 dm = C x^4 dx from 0 to H yields exact tip rotational inertia.' },
    appc_unit5_5_4_q4: { title: 'Comparing Three Rod-Sphere Systems About Axes', subtitle: 'APPC 5.4 • Q4', template: 'inertia_mass_rig', subtype: 'spheres_rod', variants: [{ label: 'One Mass at L', nodes: [{ pos: 0.85, m: '2m' }] }, { label: 'Two Masses Balanced', nodes: [{ pos: 0.15, m: 'm' }, { pos: 0.85, m: 'm' }] }], setupHint: 'Check whether splitting m symmetrically changes Sum m r^2.', outcomeNote: 'I depends ONLY on m * r^2, regardless of whether masses sit on opposite sides!' },
    appc_unit5_5_4_q5: { title: 'Uniform Rod End vs Doubled Same-Material Rod', subtitle: 'APPC 5.4 • Q5', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0, nodes: [{ pos: 0.5, m: 'L, M' }, { pos: 0.95, m: '2L -> 2M, 8I!' }], setupHint: 'Doubling length L of same material ALSO doubles mass M -> 2M!', outcomeNote: 'I = 1/3 M L^2 => (2M)(2L)^2 = 8 times original rotational inertia!' },
    appc_unit5_5_4_q6: { title: 'Non-Uniform Rods A, B, C Pivoted at Left End', subtitle: 'APPC 5.4 • Q6', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0, nodes: [{ pos: 0.25, m: 'Dense Near' }, { pos: 0.85, m: 'Dense Far', size: 1.8 }], setupHint: 'All three rods have the SAME total mass M, but different mass distributions.', outcomeNote: 'The rod concentrating more mass toward the far right end has largest I = Int r^2 dm.' },
    appc_unit5_5_4_q7: { title: 'Uniform Rectangular Plate: Axes X, Y, Z', subtitle: 'APPC 5.4 • Q7', template: 'inertia_mass_rig', subtype: 'spheres_rod', variants: [{ label: 'Center Axis (I_cm)', axisFrac: 0.5 }, { label: 'Corner Axis (Max d!)', axisFrac: 0.05 }], setupHint: 'Apply Parallel-Axis Theorem I = I_cm + M d^2.', outcomeNote: 'The corner axis lies farthest from the center of mass (largest d), maximizing I.' },
    appc_unit5_5_4_q8: { title: 'Equal-Mass Disks of Different Radii With Rim Axes', subtitle: 'APPC 5.4 • Q8', template: 'spinning_disk_points', layers: [{ r: 96, fill: INK.blueFill }, { r: 64, fill: INK.redFill }], setupHint: 'Compare rim axis I = 1/2 M R^2 + M R^2 = 3/2 M R^2 across radii.', outcomeNote: 'Combining center-of-mass disk formula with M d^2 ranks the three disks cleanly.' },
    appc_unit5_5_4_q9: { title: 'Comparing Three Two-Sphere Dumbbells', subtitle: 'APPC 5.4 • Q9', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.5, nodes: [{ pos: 0.15, m: 'm' }, { pos: 0.85, m: 'm' }], setupHint: 'Compare sum of m r^2 across Systems A, B, and C.', outcomeNote: 'Radius enters squared (r^2), outweighing linear mass shifts.' },

    // --- APPC 5.5 (8 Equilibrium & Dynamics MCQs) ---
    appc_unit5_5_5_q2: { title: 'Overhanging Board on Platform Verge of Tipping', subtitle: 'APPC 5.5 • Q2', template: 'torque_rod_pivot', pivotFrac: 0.33, tiltSign: 0, showCM: true, forces: [{ posFrac: 0.0, angleDeg: 90, label: 'M_blocks g' }, { posFrac: 0.5, angleDeg: 90, label: 'mg', color: INK.blue }], setupHint: 'At the tipping point, normal force concentrates at the platform edge pivot!', outcomeNote: 'Balance counterclockwise weight of stabilizing blocks against clockwise overhanging board CM.' },
    appc_unit5_5_5_q3: { title: 'Hanging Art Mobiles: Diamond Masses on Uniform Rod', subtitle: 'APPC 5.5 • Q3', template: 'torque_rod_pivot', pivotFrac: 0.42, tiltSign: 0, showCM: true, forces: [{ posFrac: 0.1, angleDeg: 90, label: 'm_1 g' }, { posFrac: 0.9, angleDeg: 90, label: 'm_2 g' }], setupHint: 'Don’t forget the uniform rod’s OWN weight mg acting at its midpoint L/2!', outcomeNote: 'Include rod CM weight alongside hanging diamonds when summing torques about the string.' },
    appc_unit5_5_5_q4: { title: 'Board Balanced on Pivot With Off-Center Box', subtitle: 'APPC 5.5 • Q4', template: 'torque_rod_pivot', pivotFrac: 0.35, tiltSign: 0, showCM: true, forces: [{ posFrac: 0.15, angleDeg: 90, label: 'm_box g' }, { posFrac: 0.5, angleDeg: 90, label: 'M_board g', color: INK.blue }], setupHint: 'Sum torques about the pivot where normal force acts with zero lever arm.', outcomeNote: 'Box mass torque left of pivot balances board CM mass torque right of pivot.' },
    appc_unit5_5_5_q5: { title: 'Right-Angle L-Rods: Maximizing Net Torque', subtitle: 'APPC 5.5 • Q5', template: 'inertia_mass_rig', subtype: 'composite_AB', setupHint: 'Any force line pointing directly through or away from the corner pivot yields ZERO torque.', outcomeNote: 'Check lever arms relative to the corner junction pivot.' },
    appc_unit5_5_5_q6: { title: 'Unrolling Paper Roll Released Mid-Fall', subtitle: 'APPC 5.5 • Q6', template: 'pulley_hanging_block', subtype: 'paper_rolls', setupHint: 'While held, strip exerts upward tension & torque. Once strip is released, what changes?', outcomeNote: 'After release, net torque drops to zero so angular velocity stays CONSTANT while CM falls at g!' },
    appc_unit5_5_5_q7: { title: 'Two-Support Platform With Blocks in 3 Arrangements', subtitle: 'APPC 5.5 • Q7', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 0, forces: [{ posFrac: 0, angleDeg: -90, label: 'N_L' }, { posFrac: 0.3, angleDeg: 90, label: 'Block 1' }, { posFrac: 0.7, angleDeg: 90, label: 'Block 2' }, { posFrac: 1.0, angleDeg: -90, label: 'N_R' }], setupHint: 'Compute torque about the left support to find right support force N_R.', outcomeNote: 'Moving blocks closer to the right support increases N_R while N_L + N_R stays fixed.' },
    appc_unit5_5_5_q8: { title: 'Teacher & Student Balanced Seesaw', subtitle: 'APPC 5.5 • Q8', template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: 0, forces: [{ posFrac: 0.25, angleDeg: 90, label: 'W_teacher' }, { posFrac: 0.85, angleDeg: 90, label: 'W_student' }], setupHint: 'Heavier teacher sits closer to the pivot than lighter student.', outcomeNote: 'Equal opposite torques require W_T * d_T = W_S * d_S.' },
    appc_unit5_5_5_q9: { title: 'Horizontal Disk Under Varying Net Torque Graph', subtitle: 'APPC 5.5 • Q9', template: 'spinning_disk_points', graphType: 'torque_pulse', graphTitle: 'tau_net(t) Impulse', setupHint: 'Omega changes whenever tau_net != 0; omega is constant only where tau_net = 0.', outcomeNote: 'Integrate net torque area / I to track delta omega over time.' },

    // --- APPC 5.6 (9 Rotational Dynamics MCQs) ---
    appc_unit5_5_6_q1: { title: 'Rod L vs Rod 2L (Same Linear Density) Under Same Force F', subtitle: 'APPC 5.6 • Q1', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 1, variants: [{ label: 'Length L, Mass M', rodLen: 180 }, { label: 'Length 2L, Mass 2M', rodLen: 330 }], forces: [{ posFrac: 1, angleDeg: -90, label: 'F' }], setupHint: 'Torque doubles (2L * F), while I = 1/3 (2M)(2L)^2 scales by 8!', outcomeNote: 'alpha = tau / I scales by 2 / 8 = 1/4!' },
    appc_unit5_5_6_q2: { title: 'Hinged Board + End Sphere Initial alpha', subtitle: 'APPC 5.6 • Q2', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: -1, showCM: true, forces: [{ posFrac: 0.5, angleDeg: 90, label: 'm_b g' }, { posFrac: 1.0, angleDeg: 90, label: 'M_s g', color: INK.red }], setupHint: 'Both board weight (at L/2) and sphere weight (at L) contribute CW gravity torque.', outcomeNote: 'alpha = tau_total / (I_board + I_sphere) right after horizontal release.' },
    appc_unit5_5_6_q3: { title: 'Two Blocks on Heavy Uniform Rod vs Massless Rod', subtitle: 'APPC 5.6 • Q3', template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: -1, forces: [{ posFrac: 0, angleDeg: 90, label: 'm_1 g' }, { posFrac: 1, angleDeg: 90, label: 'm_2 g' }], setupHint: 'Replacing massless rod with heavy uniform rod keeps net torque the SAME (balanced about center) while increasing I!', outcomeNote: 'Same net torque divided by LARGER total rotational inertia -> smaller alpha!' },
    appc_unit5_5_6_q4: { title: 'Concentric Disks: Doubling Force on Outer Disk', subtitle: 'APPC 5.6 • Q4', template: 'spinning_disk_points', layers: [{ r: 96, fill: INK.blueFill }, { r: 48, fill: INK.redFill }], forces: [{ r: 96, angDeg: 0, forceDeg: 90, label: 'F_out' }, { r: 48, angDeg: 180, forceDeg: 90, label: 'F_in', color: INK.blue }], setupHint: 'Compute algebraic sum tau_net = R_out F_out - R_in F_in.', outcomeNote: 'Because I does not change, new angular acceleration scales linearly with the new net torque.' },
    appc_unit5_5_6_q5: { title: 'Non-Uniform Rod on Frictionless Surface: CM vs Rotation', subtitle: 'APPC 5.6 • Q5', template: 'torque_rod_pivot', pivotFrac: 0.35, tiltSign: 1, forces: [{ posFrac: 0, angleDeg: 90, label: 'F' }, { posFrac: 1, angleDeg: -90, label: 'F' }], setupHint: 'Two equal & opposite forces F cancel vectorially (F_net = 0)!', outcomeNote: 'Net force F_net = 0 => a_CM = 0 even when CM is off-center, while equal opposite forces create nonzero couple torque => alpha != 0!' },
    appc_unit5_5_6_q6: { title: 'Curving omega(t) Braking Graph: Decreasing Torque', subtitle: 'APPC 5.6 • Q6', template: 'spinning_disk_points', alphaMode: 'decel', graphType: 'omega_curve', graphTitle: 'Decreasing Slope |alpha|', setupHint: 'Slope of omega(t) gives angular acceleration alpha = tau_net / I.', outcomeNote: 'As curve flattens out over time, slope magnitude |alpha| decreases => net torque decreases!' },
    appc_unit5_5_6_q7: { title: 'Two Meshed Gears Without Slipping', subtitle: 'APPC 5.6 • Q7', template: 'belt_gears_rolling', subtype: 'gears', r1: 72, r2: 40, lbl1: 'Pulley 1', lbl2: 'Pulley 2', setupHint: 'Contact teeth match tangential speed & tangential acceleration without slipping.', outcomeNote: 'v_1 = v_2 and a_t,1 = a_t,2 link R_1 alpha_1 = R_2 alpha_2.' },
    appc_unit5_5_6_q8: { title: 'Two Pulleys With Same I but Different Radius R', subtitle: 'APPC 5.6 • Q8', template: 'pulley_hanging_block', subtype: 'single_pulley', variants: [{ label: 'Smaller R', R: 40 }, { label: 'Larger R (More tau!)', R: 68 }], setupHint: 'Same downward force F and same I, yet larger radius R!', outcomeNote: 'Larger radius increases lever arm tau = F R, yielding GREATER angular acceleration alpha = F R / I.' },
    appc_unit5_5_6_q9: { title: 'Off-Center Fulcrum Seesaw Released From Rest', subtitle: 'APPC 5.6 • Q9', template: 'torque_rod_pivot', pivotFrac: 0.32, tiltSign: -1, forces: [{ posFrac: 0, angleDeg: 90, label: 'm_1 g' }, { posFrac: 1, angleDeg: 90, label: 'm_2 g' }], setupHint: 'Compute net torque about the triangular fulcrum and divide by m_1 d_1^2 + m_2 d_2^2.', outcomeNote: 'alpha = (m_2 d_2 - m_1 d_1) g / (m_1 d_1^2 + m_2 d_2^2).' },

    // --- APPC Unit 5 Progress Check (14 Diagram MCQs) ---
    appc_unit5_unit_5_progress_check_q3: { title: 'Three Concentric Disks With Tangential 2 N Forces', subtitle: 'APPC Unit 5 PC • Q3', template: 'spinning_disk_points', dir: 1, layers: [{ r: 105, fill: INK.blueFill }, { r: 70, fill: '#cbd5e1' }, { r: 35, fill: INK.redFill }], forces: [{ r: 35, angDeg: 0, forceDeg: -90, label: '2N (CCW)' }, { r: 70, angDeg: -90, forceDeg: 0, label: '2N (CW)', color: INK.emerald }, { r: 105, angDeg: 90, forceDeg: 0, label: '2N (CCW)' }], setupHint: 'Take CCW as positive: check signs of 0.5m, 1.0m, and 1.5m torques carefully!', outcomeNote: '0.5(2) CCW - 1.0(2) CW + 1.5(2) CCW = +1 - 2 + 3 = +2 N*m!' },
    appc_unit5_unit_5_progress_check_q4: { title: 'Parallel-Axis Distance d on Uniform Rod', subtitle: 'APPC Unit 5 PC • Q4', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.75, axisLabel: 'Point P (dist d)', setupHint: 'Set I_P = 1/12 M L^2 + M d^2 equal to given I_P.', outcomeNote: 'Parallel-axis theorem directly isolates shift distance d from center.' },
    appc_unit5_unit_5_progress_check_q5: { title: 'Hinged Rod + 45 deg Support String + Hanging Block', subtitle: 'APPC Unit 5 PC • Q5', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 0, wallCable: true, forces: [{ posFrac: 0.5, angleDeg: -135, label: 'T (45 deg)' }, { posFrac: 0.85, angleDeg: 90, label: 'm_block g' }], setupHint: 'First find T_y from torque about left wall pivot, then solve wall pivot F_x & F_y!', outcomeNote: 'Both x and y components of pivot force combine via sqrt(F_px^2 + F_py^2).' },
    appc_unit5_unit_5_progress_check_q6: { title: 'Pulley + Falling Block vs Horizontal Cord Pull F', subtitle: 'APPC Unit 5 PC • Q6', template: 'pulley_hanging_block', subtype: 'horiz_pull', setupHint: 'Clockwise angular acceleration alpha requires T_horiz > T_vert!', outcomeNote: '(F - T_v) R = I alpha > 0 forces pull F strictly greater than hanging cord tension.' },
    appc_unit5_unit_5_progress_check_q7: { title: 'Points A & B on CCW Accelerating Disk', subtitle: 'APPC Unit 5 PC • Q7', template: 'spinning_disk_points', pts: [{ r: 42, label: 'A' }, { r: 88, label: 'B', offsetAng: 1.5 }], showAccel: true, setupHint: 'Check both tangential a_t = r*alpha AND centripetal a_c = r*omega^2.', outcomeNote: 'Since B has larger r, BOTH tangential and centripetal accelerations are greater at B!' },
    appc_unit5_unit_5_progress_check_q8: { title: 'Four Forces on Regular Hexagon Center Pivot', subtitle: 'APPC Unit 5 PC • Q8', template: 'spinning_disk_points', isHex: true, forces: [{ angDeg: 0, forceDeg: 90, label: 'Perp (90 deg!)', color: INK.emerald }, { angDeg: 60, forceDeg: 75, label: 'Slanted' }], setupHint: 'Compare angle phi between radial vector r and each force vector.', outcomeNote: 'Force perpendicular to position vector (sin 90 = 1) delivers maximum torque.' },
    appc_unit5_unit_5_progress_check_q9: { title: 'Two Symmetric Cylinders on Rotating Apparatus', subtitle: 'APPC Unit 5 PC • Q9', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.5, nodes: [{ pos: 0.15, m: 'm' }, { pos: 0.85, m: 'm' }], setupHint: 'Compare experimental I against cylinder distance r.', outcomeNote: 'Mass scales linearly with slope or intercept using I_tot = I_0 + 2 m r^2.' },
    appc_unit5_unit_5_progress_check_q10: { title: 'Two-Sphere Trials: Balance vs Net Torque', subtitle: 'APPC Unit 5 PC • Q10', template: 'torque_rod_pivot', pivotFrac: 0.5, variants: [{ label: 'Trial 1 (Balanced)', tiltSign: 0, forces: [{ posFrac: 0.25, angleDeg: 90, label: 'm' }, { posFrac: 0.75, angleDeg: 90, label: 'm' }] }, { label: 'Trial 2 (Unbalanced)', tiltSign: -1, forces: [{ posFrac: 0.25, angleDeg: 90, label: 'm' }, { posFrac: 0.9, angleDeg: 90, label: '2m' }] }], setupHint: 'Compare Trial 1 equilibrium vs Trial 2 net torque.', outcomeNote: 'Symmetric weights balance; shifted/doubled mass produces immediate angular acceleration.' },
    appc_unit5_unit_5_progress_check_q11: { title: 'Rotating Uniform Bar in Figure 1 (Top View)', subtitle: 'APPC Unit 5 PC • Q11', template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 1, forces: [{ posFrac: 1, angleDeg: -90, label: 'F' }], setupHint: 'Bar pivots smoothly at left end under constant applied force F.', outcomeNote: 'alpha = tau / I where angle or distance variation changes alpha proportionally.' },
    appc_unit5_unit_5_progress_check_q12: { title: 'Disk Moving & Spinning on FRICTIONLESS Surface', subtitle: 'APPC Unit 5 PC • Q12', template: 'belt_gears_rolling', subtype: 'slip_disk', setupHint: 'Zero friction means NO coupling force forces v = omega R!', outcomeNote: 'Because the surface is frictionless, v_cm and omega R can take ANY independent values (disk can slip!).' },
    appc_unit5_unit_5_progress_check_q13: { title: 'Three Hanging Objects X, Y, Z Pivoted at Top', subtitle: 'APPC Unit 5 PC • Q13', template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.05, nodes: [{ pos: 0.5, m: 'X (mid)' }, { pos: 0.85, m: 'Z (far!)', size: 1.7 }], setupHint: 'All three equal-mass objects hang from their top ends; note each CM location.', outcomeNote: 'The object concentrating mass farthest from its top pivot has the largest rotational inertia.' },
    appc_unit5_unit_5_progress_check_q16: { title: 'Massless Bar Pivoted Off-Center Under F_1 & F_2', subtitle: 'APPC Unit 5 PC • Q16', template: 'torque_rod_pivot', pivotFrac: 0.75, tiltSign: 1, forces: [{ posFrac: 0.2, angleDeg: -90, label: 'F_1' }, { posFrac: 0.75, angleDeg: -45, label: 'F_2 (through pivot!)', color: INK.track }], setupHint: 'Trace the line of action of F_2 relative to the pivot.', outcomeNote: 'Because F_2 line of action passes right through the pivot, F_2 exerts ZERO torque!' },
    appc_unit5_unit_5_progress_check_q17: { title: 'Midpoint-Pivoted Beam Under Three Downward Forces', subtitle: 'APPC Unit 5 PC • Q17', template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: 0, forces: [{ posFrac: 0.15, angleDeg: 90, label: 'F_1' }, { posFrac: 0.35, angleDeg: 90, label: 'F_2' }, { posFrac: 0.85, angleDeg: 90, label: 'F_3' }], setupHint: 'Equilibrium requires CW torque of F_3 to balance sum of both CCW torques.', outcomeNote: 'F_3 r_3 = F_1 r_1 + F_2 r_2 gives exact placement/force for F_3.' },
    appc_unit5_unit_5_progress_check_q18: { title: 'Compound Two-Pulley System: Net Rotation Sense', subtitle: 'APPC Unit 5 PC • Q18', template: 'spinning_disk_points', dir: 1, layers: [{ r: 94, fill: INK.blueFill }, { r: 46, fill: INK.redFill }], forces: [{ r: 46, angDeg: 0, forceDeg: 90, label: '2F (inner)' }, { r: 94, angDeg: 180, forceDeg: 90, label: 'F (outer)' }], setupHint: 'Compare CW torque on inner R vs CCW torque on outer 2R.', outcomeNote: 'Initial rotation matches the sign of tau_net from rest!' },

    // --- APPC Semester 1 Unit 5 FRQs (14 parts across 4 FRQs) ---
    appc_sem1_frq_rot_p1: { title: 'Object A Integral I_A = Int x^2 dm (0 to 2L)', subtitle: 'APPC Rotation FRQ • Part (a)', template: 'inertia_mass_rig', subtype: 'composite_AB', setupHint: 'Slice thin rod of mass M & length 2L into dm = (M / 2L) dx elements.', outcomeNote: 'Integrating (M/2L) x^2 dx from 0 to 2L yields I_A = 4/3 M L^2.' },
    appc_sem1_frq_rot_p2: { title: 'Composite L-Shaped Object B: Center of Mass (x, y)', subtitle: 'APPC Rotation FRQ • Part (b)-(c)', template: 'inertia_mass_rig', subtype: 'composite_AB', showCM: true, setupHint: 'Combine horizontal rod CM (L/2, 0) & vertical rod CM (L, -L/2), each mass M/2.', outcomeNote: 'x_cm = 3L/4, y_cm = -L/4; total I_B = 1/3(M/2)L^2 + (1/12(M/2)L^2 + M/2(L^2 + L^2/4)) = 5/6 M L^2!' },
    appc_sem1_frq_rot_p3: { title: 'Object B Swinging Down: Graphs of alpha(t) & omega(t)', subtitle: 'APPC Rotation FRQ • Part (d)', template: 'inertia_mass_rig', subtype: 'composite_AB', setupHint: 'As CM swings closer to vertically beneath pivot, torque arm decreases!', outcomeNote: 'Initial max |alpha| curves down toward zero at equilibrium, while |omega| rises concave-down toward a peak.' },
    appc_sem1_frq_rot_p4: { title: 'Why Angular Acceleration Decreases While Swinging Down', subtitle: 'APPC Rotation FRQ • Part (e)-(f)', template: 'inertia_mass_rig', subtype: 'composite_AB', showCM: true, setupHint: 'Trace horizontal distance from Pivot O to Gravity Vector at CM as angle theta grows.', outcomeNote: 'Shrinking horizontal lever arm lowers gravitational torque tau = M g r_perp, so alpha = tau/I decreases (and F_pivot has +y & -x components)!' },

    appc_sem1_frq_e1_u5_p1: { title: 'Pivoted Board (L/4) + Ground Spring: Horizontal FBD', subtitle: 'APPC Exam 1 FRQ • Part (a)', template: 'torque_rod_pivot', springBoard: true, pivotFrac: 0.25, tiltSign: 0, showCM: true, forces: [{ posFrac: 0, angleDeg: 90, label: 'F_spring', color: INK.ochre }, { posFrac: 0.25, angleDeg: -90, label: 'F_pivot', color: INK.emerald }, { posFrac: 0.5, angleDeg: 90, label: 'mg', color: INK.blue }], setupHint: 'Identify where spring pulls down (x=0), pivot pushes up (L/4), and gravity pulls down (L/2).', outcomeNote: 'At horizontal equilibrium, spring tension pulls LEFT end down to counter gravity pulling CM at L/2!' },
    appc_sem1_frq_e1_u5_p2: { title: 'Deriving Equilibrium Spring Stretch Delta x', subtitle: 'APPC Exam 1 FRQ • Part (b)', template: 'torque_rod_pivot', springBoard: true, pivotFrac: 0.25, tiltSign: 0, forces: [{ posFrac: 0, angleDeg: 90, label: 'k Delta x' }, { posFrac: 0.5, angleDeg: 90, label: 'mg' }], setupHint: 'Notice BOTH spring & gravity sit at exact distance L/4 on opposite sides of the pivot!', outcomeNote: '(k Delta x)(L/4) = mg (L/4)  =>  Delta x = mg / k!' },
    appc_sem1_frq_e1_u5_p3: { title: 'Pushed to Delta x_2 & Released: Direction & Net Torque', subtitle: 'APPC Exam 1 FRQ • Part (c)i', template: 'torque_rod_pivot', springBoard: true, oscillate: true, pivotFrac: 0.25, setupHint: 'With Delta x_2 > Delta x_eq, downward spring pull at left end exceeds gravity torque!', outcomeNote: 'Net CCW restoring torque accelerates the board back toward horizontal equilibrium.' },
    appc_sem1_frq_e1_u5_p4: { title: 'Deriving Initial alpha_0 & SHM Oscillation Period T', subtitle: 'APPC Exam 1 FRQ • Part (c)ii-(d)', template: 'torque_rod_pivot', springBoard: true, oscillate: true, pivotFrac: 0.25, setupHint: 'Combine spring torque k (Delta x_2 - Delta x_eq)(L/4) with small-angle restoring tau = -k_eff theta.', outcomeNote: 'kappa = k (L/4)^2 => angular SHM frequency omega = sqrt(kappa / I) and period T = 2*pi*sqrt(16 I / k L^2)!' },

    appc_sem1_frq_e2_u5_p1: { title: 'Rotating Platform + Rod + Spring Extension (2d)', subtitle: 'APPC Exam 2 FRQ • Part (a)-(d)', template: 'turntable_rod_spring', setupHint: 'Rod ends at d; unstretched spring length is d/2; extra stretch d/2 places block m at r = 2d.', outcomeNote: 'Spring force k(d/2) supplies centripetal force m omega^2 (2d) => k = 4 m omega^2!' },
    appc_sem1_frq_e2_u5_p2: { title: 'Motor Power & Rod Shifting Slowly Inward', subtitle: 'APPC Exam 2 FRQ • Part (e)-(f)', template: 'turntable_rod_spring', setupHint: 'Moving mass m inward reduces total I while motor holds omega constant.', outcomeNote: 'Decreasing total rotational inertia requires negative external motor work/torque if omega stays fixed.' },
    appc_sem1_frq_e2_u5_p3: { title: 'Top-View Block Forces at Top of Circle (Constant omega)', subtitle: 'APPC Exam 2 FRQ • Part (g)', template: 'turntable_rod_spring', isFbdTop: true, setupHint: 'Block moves CCW at CONSTANT speed — check if there is ANY tangential force in the groove!', outcomeNote: 'With frictionless grooves and constant omega, ONLY the inward centripetal spring force acts radially downward toward center!' },

    appc_sem1_frq_e2_u5a_p1: { title: 'Bucket + Massive Solid Pulley FBD', subtitle: 'APPC Exam 2A FRQ • Part (a)', template: 'pulley_hanging_block', subtype: 'single_pulley', cw: true, massLabel: 'Bucket m', setupHint: 'Bucket feels mg down and tension T up; pulley feels T down at rim, plus Mg and axle reaction at center.', outcomeNote: 'For pulley to accelerate clockwise, rope tension T exerts tau = T R while axle reaction passes through pivot.' },
    appc_sem1_frq_e2_u5a_p2: { title: 'Deriving Bucket Acceleration a & Cord Tension T', subtitle: 'APPC Exam 2A FRQ • Part (b)-(d)', template: 'pulley_hanging_block', subtype: 'single_pulley', cw: true, massLabel: 'Bucket m', setupHint: 'Couple mg - T = m a with T R = (1/2 M R^2)(a / R).', outcomeNote: 'a = m g / (m + M/2) and T = (m M g) / (2m + M) — pulley inertia lowers acceleration below g!' },
    appc_sem1_frq_e2_u5a_p3: { title: 'Energy Approach: Bucket Speed After Falling Height H', subtitle: 'APPC Exam 2A FRQ • Part (e)-(f)', template: 'pulley_hanging_block', subtype: 'single_pulley', cw: true, massLabel: 'Bucket m', setupHint: 'Set loss of bucket U_g = m g H equal to K_trans + K_rot.', outcomeNote: 'm g H = 1/2 m v^2 + 1/2 (1/2 M R^2)(v/R)^2 => v = sqrt(4 m g H / (2m + M))!' }
  };

  // =========================================================================
  // MODAL DOM + PLAYBACK ENGINE
  // =========================================================================

  var modalEl = null;
  var canvasEl = null;
  var rafId = null;
  var activeState = {
    questionId: null,
    scene: null,
    mode: 'outcome', // 'setup' | 'outcome'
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

  function ensureModalDOM() {
    if (modalEl) return;
    ensureModalStyles();
    modalEl = document.createElement('div');
    modalEl.id = 'ink-anim-backdrop';
    modalEl.innerHTML = [
      '<div id="ink-anim-dialog" role="dialog" aria-modal="true">',
      '  <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #1e293b;background:#090d16;">',
      '    <div>',
      '      <div style="display:flex;align-items:center;gap:8px;">',
      '        <span id="ink-anim-mode-pill" style="font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.06em;padding:2px 8px;border-radius:999px;"></span>',
      '        <span id="ink-anim-subtitle" style="font-size:11px;color:#94a3b8;font-weight:700;"></span>',
      '      </div>',
      '      <h3 id="ink-anim-title" style="margin:3px 0 0;font-size:16px;font-weight:900;color:#f8fafc;"></h3>',
      '    </div>',
      '    <button type="button" id="ink-anim-close" class="ink-btn" style="padding:6px 12px;">✕ Close</button>',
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
    modalEl.addEventListener('click', function (e) {
      if (e.target === modalEl) closeModal();
    });
    document.getElementById('ink-anim-play').addEventListener('click', function () {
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
    activeState.t = 0;
    activeState.playing = true;
    activeState.variantIndex = 0;
    activeState.lastTs = 0;
    activeState.onClose = (opts && typeof opts.onClose === 'function') ? opts.onClose : null;

    var pill = document.getElementById('ink-anim-mode-pill');
    var titleEl = document.getElementById('ink-anim-title');
    var subEl = document.getElementById('ink-anim-subtitle');
    var takeawayEl = document.getElementById('ink-anim-takeaway');
    var stageAfterBtn = document.getElementById('ink-stage-after');
    var scrub = document.getElementById('ink-anim-scrubber');

    if (activeState.mode === 'setup') {
      pill.textContent = 'Setup Scaffolding';
      pill.style.background = 'rgba(217,142,4,0.22)';
      pill.style.color = '#fcd34d';
      pill.style.border = '1px solid rgba(217,142,4,0.5)';
      stageAfterBtn.disabled = true;
      scrub.max = Math.round((scene.freezeT || 0.35) * 1000);
      takeawayEl.innerHTML = '<strong style="color:#fcd34d;">Prediction Prompt:</strong> ' + (scene.setupHint || 'Observe initial rotational conditions before predicting.');
    } else {
      pill.textContent = 'Full Physics Simulation';
      pill.style.background = 'rgba(11,135,112,0.22)';
      pill.style.color = '#5eead4';
      pill.style.border = '1px solid rgba(11,135,112,0.5)';
      stageAfterBtn.disabled = false;
      scrub.max = 1000;
      takeawayEl.innerHTML = '<strong style="color:#5eead4;">Physics Takeaway:</strong> ' + (scene.outcomeNote || '');
    }

    titleEl.textContent = scene.title;
    subEl.textContent = scene.subtitle;
    syncPlayButton();
    renderVariantButtons();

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
