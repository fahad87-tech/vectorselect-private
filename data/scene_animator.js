/**
 * VectorSelect Interactive Concept Labs — Core Physics Sandbox Engine
 * - Pause-on-open UX: students tweak parameters first, then click Play (or Space)
 * - True canvas subscript typography (drawMathLabel) + 2D collision-free LabelPlacer
 * - Auto-fitted viewport scaling (760x350 & 760x290) + external lab/scene registration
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
      .replace(/([^a-zA-Z]|^)lambda(?![a-zA-Z])/g, '$1λ')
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
      .replace(/([a-zA-Z0-9ωατθφλΔπ²³)])\*([a-zA-Z0-9ωατθφλΔπ√(])/g, '$1·$2');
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

  // Split formatted physics string into plain text + {base, sub} runs (0 raw underscores rendered)
  function parseMathTokens(str) {
    var s = formatPhysicsText(str);
    var tokens = [];
    var re = /([A-Za-zωατθφλΔΣμ])_([A-Za-z0-9⊥,]+)/g;
    var lastIdx = 0;
    var m;
    while ((m = re.exec(s)) !== null) {
      if (m.index > lastIdx) {
        tokens.push({ text: s.slice(lastIdx, m.index) });
      }
      tokens.push({ base: m[1], sub: m[2] });
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < s.length) {
      tokens.push({ text: s.slice(lastIdx) });
    }
    return tokens;
  }

  function measureMathTokens(ctx, tokens, size, weight, family) {
    var totalW = 0;
    var subSize = Math.max(7.5, Math.round(size * 0.74));
    ctx.save();
    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      if (tk.text != null) {
        ctx.font = weight + ' ' + size + 'px ' + family;
        totalW += ctx.measureText(tk.text).width;
      } else {
        ctx.font = weight + ' ' + size + 'px ' + family;
        totalW += ctx.measureText(tk.base).width;
        ctx.font = weight + ' ' + subSize + 'px ' + family;
        totalW += ctx.measureText(tk.sub).width;
      }
    }
    ctx.restore();
    return totalW;
  }

  function drawMathLabel(ctx, text, cx, cy, opts) {
    opts = opts || {};
    var size = opts.size || 10.5;
    var subSize = Math.max(7.5, Math.round(size * 0.74));
    var weight = opts.weight || '800';
    var family = opts.family || 'Inter, system-ui, sans-serif';
    var align = opts.align || 'center';
    var color = opts.color || INK.ink;
    var W = opts.W || 760;
    var H = opts.H || 350;

    var tokens = parseMathTokens(text);
    var w = measureMathTokens(ctx, tokens, size, weight, family);
    var h = size + 4;

    var startX = align === 'left' ? cx : (align === 'right' ? cx - w : cx - w / 2);
    startX = clamp(startX, 8, Math.max(8, W - w - 8));
    var safeCy = clamp(cy, 10 + h * 0.4, H - 10 - h * 0.4);

    ctx.save();
    if (opts.pill) {
      var padX = 4;
      var padY = 2;
      ctx.fillStyle = opts.pillBg || 'rgba(248, 249, 251, 0.92)';
      roundRect(ctx, startX - padX, safeCy - h / 2 - padY, w + padX * 2, h + padY * 2, 4);
      ctx.fill();
      if (opts.pillBorder) {
        ctx.strokeStyle = opts.pillBorder;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    var curX = startX;
    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      if (tk.text != null) {
        ctx.font = weight + ' ' + size + 'px ' + family;
        ctx.fillText(tk.text, curX, safeCy);
        curX += ctx.measureText(tk.text).width;
      } else {
        ctx.font = weight + ' ' + size + 'px ' + family;
        ctx.fillText(tk.base, curX, safeCy - 1);
        curX += ctx.measureText(tk.base).width;
        ctx.font = weight + ' ' + subSize + 'px ' + family;
        ctx.fillText(tk.sub, curX, safeCy + Math.round(size * 0.28));
        curX += ctx.measureText(tk.sub).width;
      }
    }
    ctx.restore();
    return { x: startX - 3, y: safeCy - h / 2 - 1, w: w + 6, h: h + 2 };
  }

  function boxesOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function createLabelPlacer(W, H, state) {
    var obstacles = [];
    var labelBoxes = [];
    var keyCounts = {};
    var prevMap = null;
    var dt = 0;

    if (state) {
      state._labelBoxes = labelBoxes;
      if (!state._prevLabels || state._prevLabelW !== W || state._prevLabelH !== H || state._prevLabelMode !== state.mode) {
        state._prevLabels = {};
        state._prevLabelW = W;
        state._prevLabelH = H;
        state._prevLabelMode = state.mode;
      }
      dt = (typeof state._prevLabelT === 'number' && typeof state.simTime === 'number')
        ? (state.simTime - state._prevLabelT)
        : 0;
      if (dt < 0 || dt > 0.25) {
        state._prevLabels = {};
        dt = 0;
      }
      if (typeof state.simTime === 'number') {
        state._prevLabelT = state.simTime;
      }
      prevMap = state._prevLabels;
    }

    function reserve(x, y, w, h) {
      obstacles.push({ x: x, y: y, w: w, h: h });
    }

    function calcBoxOverlap(cx, cy, w, h, boxes, margin) {
      var x0 = cx - w / 2 - margin;
      var y0 = cy - h / 2 - margin;
      var x1 = cx + w / 2 + margin;
      var y1 = cy + h / 2 + margin;
      var area = 0;
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var ox = Math.max(0, Math.min(x1, b.x + b.w) - Math.max(x0, b.x));
        var oy = Math.max(0, Math.min(y1, b.y + b.h) - Math.max(y0, b.y));
        if (ox > 0 && oy > 0) area += ox * oy;
      }
      return area;
    }

    function place(ctx, text, ax, ay, opts) {
      opts = opts || {};
      var size = opts.size || 10.5;
      var weight = opts.weight || '800';
      var family = opts.family || 'Inter, system-ui, sans-serif';
      var tokens = parseMathTokens(text);
      var w = measureMathTokens(ctx, tokens, size, weight, family) + 8;
      var h = size + 6;
      var prefDx = opts.prefDx != null ? opts.prefDx : 0;
      var prefDy = opts.prefDy != null ? opts.prefDy : -14;

      var baseKey = opts.id ? String(opts.id) : String(text || '').replace(/=\s*[+-]?\d+(?:\.\d+)?/g, '=');
      var kIdx = keyCounts[baseKey] || 0;
      keyCounts[baseKey] = kIdx + 1;
      var key = baseKey + '#' + kIdx;

      var minX = w / 2 + 8;
      var maxX = Math.max(minX, W - w / 2 - 8);
      var minY = h / 2 + 8;
      var maxY = Math.max(minY, H - h / 2 - 8);

      var tx = clamp(ax + prefDx, minX, maxX);
      var ty = clamp(ay + prefDy, minY, maxY);

      var prev = prevMap ? prevMap[key] : null;
      var hasContinuousPrev = !!(prev && dt > 0 && dt < 0.25 && Math.hypot(ax - prev.ax, ay - prev.ay) < 60);

      function resolveBoxes(startX, startY, includeObstacles, iters, springIters) {
        var x = clamp(startX, minX, maxX);
        var y = clamp(startY, minY, maxY);
        var hw = w / 2;
        var hh = h / 2;
        for (var iter = 0; iter < iters; iter++) {
          if (iter < springIters) {
            x += (tx - x) * 0.14;
            y += (ty - y) * 0.14;
          }
          var hitAny = false;
          var pushX = 0;
          var pushY = 0;
          var passCount = includeObstacles ? 2 : 1;
          for (var pass = 0; pass < passCount; pass++) {
            var arr = (includeObstacles && pass === 0) ? obstacles : labelBoxes;
            var pad = (includeObstacles && pass === 0) ? 1.5 : 2.5;
            var pWeight = (includeObstacles && pass === 0) ? 0.7 : 1.0;
            for (var i = 0; i < arr.length; i++) {
              var b = arr[i];
              var ox = Math.min(x + hw, b.x + b.w + pad) - Math.max(x - hw, b.x - pad);
              var oy = Math.min(y + hh, b.y + b.h + pad) - Math.max(y - hh, b.y - pad);
              if (ox > 0 && oy > 0) {
                hitAny = true;
                var bCx = b.x + b.w * 0.5;
                var bCy = b.y + b.h * 0.5;
                var dx = x - bCx;
                var dy = y - bCy;
                if (Math.hypot(dx, dy) < 0.05) {
                  dx = Math.abs(prefDx) + Math.abs(prefDy) > 0.1 ? prefDx : 1;
                  dy = Math.abs(prefDx) + Math.abs(prefDy) > 0.1 ? prefDy : -1;
                }
                var sx = clamp(dx / 3, -1, 1);
                var sy = clamp(dy / 3, -1, 1);
                var wx = 1 / (ox + 2.5);
                var wy = 1 / (oy + 2.5);
                var wLen = Math.hypot(wx, wy) || 1;
                var nx = (wx / wLen) * sx;
                var ny = (wy / wLen) * sy;
                var nLen = Math.hypot(nx, ny) || 1;
                var mag = Math.min(10, Math.min(ox, oy) * 0.65 + 0.8) * pWeight;
                pushX += (nx / nLen) * mag;
                pushY += (ny / nLen) * mag;
              }
            }
          }
          x = clamp(x + clamp(pushX, -14, 14), minX, maxX);
          y = clamp(y + clamp(pushY, -14, 14), minY, maxY);
          if (!hitAny && iter >= springIters) break;
        }
        return { cx: x, cy: y };
      }

      var initX = hasContinuousPrev ? clamp(ax + lerp(prev.offX, tx - ax, 0.45), minX, maxX) : tx;
      var initY = hasContinuousPrev ? clamp(ay + lerp(prev.offY, ty - ay, 0.45), minY, maxY) : ty;

      var res = resolveBoxes(initX, initY, true, 24, 10);
      var cx = res.cx;
      var cy = res.cy;

      // Guarantee zero label-on-label overlap even in extreme corners
      if (calcBoxOverlap(cx, cy, w, h, labelBoxes, 0.5) > 0.1) {
        var resPure = resolveBoxes(cx, cy, false, 16, 0);
        cx = resPure.cx;
        cy = resPure.cy;
      }
      if (calcBoxOverlap(cx, cy, w, h, labelBoxes, 0.5) > 0.1) {
        var refX = hasContinuousPrev ? clamp(ax + prev.offX, minX, maxX) : tx;
        var refY = hasContinuousPrev ? clamp(ay + prev.offY, minY, maxY) : ty;
        var baseAng = Math.atan2(prefDy, prefDx);
        var bestX = cx;
        var bestY = cy;
        var bestScore = Infinity;
        for (var step = 1; step <= 7; step++) {
          var rad = 10 + step * 10;
          for (var ai = 0; ai < 24; ai++) {
            var a = baseAng + (ai * Math.PI * 2) / 24;
            var candX = clamp(ax + Math.cos(a) * rad, minX, maxX);
            var candY = clamp(ay + Math.sin(a) * rad, minY, maxY);
            var lblOv = calcBoxOverlap(candX, candY, w, h, labelBoxes, 0.5);
            var obsOv = calcBoxOverlap(candX, candY, w, h, obstacles, 0);
            var distRef = Math.hypot(candX - refX, candY - refY);
            var distTgt = Math.hypot(candX - tx, candY - ty);
            var sc = lblOv * 500 + obsOv * 2 + distRef * 0.8 + distTgt * 0.2;
            if (sc < bestScore) {
              bestScore = sc;
              bestX = candX;
              bestY = candY;
            }
          }
        }
        cx = bestX;
        cy = bestY;
      }

      // Offset-space temporal damping for smooth gliding
      if (hasContinuousPrev) {
        var blend = clamp(dt * 12, 0.25, 0.72);
        var smX = clamp(ax + lerp(prev.offX, cx - ax, blend), minX, maxX);
        var smY = clamp(ay + lerp(prev.offY, cy - ay, blend), minY, maxY);
        if (calcBoxOverlap(smX, smY, w, h, labelBoxes, 0.5) <= 0.1) {
          cx = smX;
          cy = smY;
        } else {
          var smRes = resolveBoxes(smX, smY, false, 12, 0);
          if (calcBoxOverlap(smRes.cx, smRes.cy, w, h, labelBoxes, 0.5) <= 0.1) {
            cx = smRes.cx;
            cy = smRes.cy;
          }
        }
      }

      var bestCand = { x: cx - w / 2, y: cy - h / 2, w: w, h: h, cx: cx, cy: cy };

      if (opts.leader && Math.hypot(bestCand.cx - ax, bestCand.cy - ay) > 26) {
        ctx.save();
        ctx.strokeStyle = opts.color || INK.inkSoft;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bestCand.cx, bestCand.cy);
        ctx.stroke();
        ctx.restore();
      }

      drawMathLabel(ctx, text, bestCand.cx, bestCand.cy, {
        size: size,
        weight: weight,
        family: family,
        color: opts.color || INK.ink,
        pill: opts.pill !== false,
        pillBg: opts.pillBg || 'rgba(248, 249, 251, 0.92)',
        pillBorder: opts.pillBorder || null,
        W: W,
        H: H
      });
      if (prevMap) {
        prevMap[key] = { cx: bestCand.cx, cy: bestCand.cy, ax: ax, ay: ay, offX: bestCand.cx - ax, offY: bestCand.cy - ay };
      }
      labelBoxes.push({ x: bestCand.x, y: bestCand.y, w: bestCand.w, h: bestCand.h, cx: bestCand.cx, cy: bestCand.cy, ax: ax, ay: ay, key: key, text: formatPhysicsText(text) });
      return bestCand;
    }

    return {
      reserve: reserve,
      place: place,
      getBoxes: function () { return labelBoxes; }
    };
  }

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
    ctx.restore();

    if (label) {
      var lx = opts.labelX != null ? opts.labelX : (x2 + ux * 12);
      var ly = opts.labelY != null ? opts.labelY : (y2 + uy * 12);
      if (opts.placer) {
        opts.placer.place(ctx, label, x2, y2, {
          prefDx: lx - x2,
          prefDy: ly - y2,
          color: color,
          size: opts.fontSize || 10.5,
          pill: opts.pill !== false
        });
      } else {
        drawMathLabel(ctx, label, lx, ly, {
          color: color,
          size: opts.fontSize || 10.5,
          pill: opts.pill !== false,
          W: W,
          H: H
        });
      }
    }
  }

  function drawCurvedSpinArc(ctx, cx, cy, r, startAngle, ccw, color, label, W, H, placer) {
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
    ctx.restore();
    if (label) {
      var midA = startAngle + sweep * 0.5;
      var ax = cx + (r + 2) * Math.cos(midA);
      var ay = cy + (r + 2) * Math.sin(midA);
      var pdx = Math.cos(midA) * 14;
      var pdy = Math.sin(midA) * 14;
      if (placer) {
        placer.place(ctx, label, ax, ay, {
          prefDx: pdx,
          prefDy: pdy,
          color: color,
          size: 10.5,
          family: '"JetBrains Mono", monospace',
          pill: true
        });
      } else {
        drawMathLabel(ctx, label, ax + pdx, ay + pdy, {
          color: color,
          size: 10.5,
          family: '"JetBrains Mono", monospace',
          pill: true,
          W: W,
          H: H
        });
      }
    }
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

  function drawStageBadge(ctx, W, state, placer) {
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
    if (placer) placer.reserve(px - 4, py - 2, tw + 8, 26);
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
  function drawReadoutHUD(ctx, lines, x, y, state, scene, W, H, placer) {
    if (!state || state.mode !== 'outcome') return;
    var formatted = filterHudForTopic(scene, lines);
    if (!formatted.length) return;
    W = W || 760;
    H = H || 350;
    var maxW = 140;
    formatted.forEach(function (l) {
      var w = measureMathTokens(ctx, parseMathTokens(l.text), 10.5, '700', '"JetBrains Mono", monospace');
      maxW = Math.max(maxW, w + 18);
    });
    maxW = Math.min(maxW, W - x - 14);
    var rowH = 16;
    var h = formatted.length * rowH + 10;
    var boxX = clamp(x, 8, W - maxW - 8);
    var boxY = clamp(y, 8, H - h - 8);
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.93)';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.2;
    roundRect(ctx, boxX, boxY, maxW, h, 7);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    formatted.forEach(function (l, idx) {
      drawMathLabel(ctx, l.text, boxX + 9, boxY + 13 + idx * rowH, {
        size: 10.5,
        weight: '700',
        family: '"JetBrains Mono", monospace',
        align: 'left',
        color: l.color || INK.ink,
        pill: false,
        W: W,
        H: H
      });
    });
    if (placer) placer.reserve(boxX - 2, boxY - 2, maxW + 4, h + 4);
  }

  // ============================================================================
  // 6 CORE LAB RENDERERS (Collision-Free Labels + True Math Subscripts)
  // ============================================================================

  // LAB 1: Spinning Disk & v = ωr Kinematics Explorer
  function renderDiskKinematics(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var w0 = Number(p.w0 != null ? p.w0 : 2.0);
    var alpha = Number(p.alpha != null ? p.alpha : 1.0);
    var rFrac = clamp(Number(p.rFrac != null ? p.rFrac : 0.75), 0.25, 0.95);
    var u = clamp(simTime, 0, MAX_SIM_TIME);

    var omega = w0 + alpha * u;
    var theta = w0 * u + 0.5 * alpha * u * u;

    // Right panel bounds reserved first so disk labels never overlap graph
    var gx = Math.round(W * 0.51);
    var gw = W - gx - 18;
    var gy = 48;
    var gh = H - gy - 24;
    placer.reserve(gx - 6, gy - 6, gw + 12, gh + 16);

    var R = Math.min(H * 0.25, W * 0.13);
    var cx = W * 0.235;
    var cy = H * 0.57;

    // Reserve HUD area so labels stay clear of outcome HUD
    var hudList = (scene && scene.hudLines) || [
      { text: 'ω(t) = ' + omega.toFixed(2) + ' rad/s | α = ' + alpha.toFixed(2) + ' rad/s²', color: INK.blue },
      { text: 'At P: v = ω·r = ' + (omega * rFrac).toFixed(2) + ' | a_c = ω²·r', color: INK.emerald }
    ];
    drawReadoutHUD(ctx, hudList, 12, 10, state, scene, W, H, placer);

    ctx.save();
    ctx.fillStyle = INK.blueFill;
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.4;
    for (var s = 0; s < 6; s++) {
      var sa = theta + (s * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + R * Math.cos(sa), cy + R * Math.sin(sa));
      ctx.stroke();
    }
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + R * Math.cos(theta), cy + R * Math.sin(theta));
    ctx.stroke();

    // Points A (0.38 R) & P (rFrac * R)
    var rA = R * 0.38;
    var ax = cx + rA * Math.cos(theta);
    var ay = cy + rA * Math.sin(theta);
    ctx.fillStyle = INK.ochre;
    ctx.beginPath();
    ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
    ctx.fill();

    var rP = R * rFrac;
    var px = cx + rP * Math.cos(theta);
    var py = cy + rP * Math.sin(theta);
    ctx.fillStyle = INK.red;
    ctx.beginPath();
    ctx.arc(px, py, 5.2, 0, Math.PI * 2);
    ctx.fill();

    drawPivotDot(ctx, cx, cy, 5);
    ctx.restore();

    // Reserve dot hitboxes BEFORE placing labels so text never lands on A, P, or pivot
    placer.reserve(cx - 8, cy - 8, 16, 16);
    placer.reserve(ax - 7, ay - 7, 14, 14);
    placer.reserve(px - 8, py - 8, 16, 16);

    var radCos = Math.cos(theta);
    var radSin = Math.sin(theta);
    var tangCos = -radSin;
    var tangSin = radCos;

    // Place A perpendicular to radius (opposite tangent side) and P slightly outside rim
    placer.place(ctx, 'A', ax, ay, { prefDx: -tangCos * 14, prefDy: -tangSin * 14, color: INK.ink, size: 10.5 });
    placer.place(ctx, 'P', px, py, { prefDx: radCos * 16, prefDy: radSin * 16, color: INK.ink, size: 10.5 });

    if (state.showVectors) {
      var vMax = Math.min(34, R * 0.45);
      if (Math.abs(omega) > 0.08) {
        var vSign = omega >= 0 ? 1 : -1;
        var vLen = clamp(Math.abs(omega) * rFrac * 7.5, 16, vMax);
        var vx = tangCos * vSign * vLen;
        var vy = tangSin * vSign * vLen;
        drawArrow(ctx, px, py, px + vx, py + vy, INK.blue, isOut ? 'v = ωr' : 'v', {
          head: 6.5, W: W, H: H, placer: placer,
          labelX: px + vx + tangCos * vSign * 14,
          labelY: py + vy + tangSin * vSign * 14
        });
      }
      if (Math.abs(omega) > 0.25) {
        var acLen = clamp(omega * omega * rFrac * 2.1, 15, vMax * 0.92);
        var acx = -radCos * acLen;
        var acy = -radSin * acLen;
        drawArrow(ctx, px, py, px + acx, py + acy, INK.red, 'a_c', {
          head: 6.5, W: W, H: H, placer: placer,
          labelX: px + acx * 0.55 - tangCos * 14,
          labelY: py + acy * 0.55 - tangSin * 14
        });
      }
      if (Math.abs(alpha) > 0.08) {
        var aSign = alpha >= 0 ? 1 : -1;
        var atLen = clamp(Math.abs(alpha) * rFrac * 12, 15, vMax * 0.86);
        var atx = tangCos * aSign * atLen;
        var aty = tangSin * aSign * atLen;
        drawArrow(ctx, px, py, px + atx, py + aty, INK.ochre, 'a_t', {
          head: 6, width: 1.9, W: W, H: H, placer: placer,
          labelX: px + atx * 0.55 - radCos * 18,
          labelY: py + aty * 0.55 - radSin * 18
        });
      }
    }

    if (Math.abs(omega) > 0.1) {
      drawCurvedSpinArc(ctx, cx, cy, R + 10, -Math.PI * 0.65, omega < 0, INK.emerald, isOut ? ('ω=' + omega.toFixed(1)) : 'ω', W, H, placer);
    }

    // Right Panel: Synchronized ω(t) graph box
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.4;
    roundRect(ctx, gx, gy, gw, gh, 8);
    ctx.fill();
    ctx.stroke();

    var padL = gx + 34;
    var padR = gx + gw - 16;
    var padT = gy + 24;
    var padB = gy + gh - 20;
    var zeroY = lerp(padT, padB, 0.5);
    var wScale = 8.0;
    function yForW(wv) {
      return clamp(zeroY - (wv / wScale) * ((padB - padT) * 0.48), padT, padB);
    }

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padB);
    ctx.moveTo(padL, zeroY);
    ctx.lineTo(padR, zeroY);
    ctx.stroke();

    var endX = lerp(padL, padR, u / MAX_SIM_TIME);
    ctx.fillStyle = 'rgba(47, 125, 225, 0.14)';
    ctx.beginPath();
    ctx.moveTo(padL, zeroY);
    ctx.lineTo(padL, yForW(w0));
    ctx.lineTo(endX, yForW(omega));
    ctx.lineTo(endX, zeroY);
    ctx.closePath();
    ctx.fill();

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

    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = INK.inkSoft;
    ctx.textAlign = 'right';
    ctx.fillText('0', padL - 6, zeroY + 3);
    ctx.fillText('t (s)', padR, padB + 12);
    ctx.restore();

    drawMathLabel(ctx, isOut ? 'ω(t) Slope = α, Area = Δθ' : 'Live Angular Velocity vs. Time', gx + 12, gy + 13, {
      align: 'left', size: 10.5, weight: '800', color: INK.ink, W: W, H: H
    });
  }

  // LAB 2: Coupled Motion Lab (Belt, Meshed Gears, Rolling Ramp, Unequal Car Wheels)
  function renderCoupledMotion(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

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

      var ratioText = (r1 / r2).toFixed(2);
      drawReadoutHUD(ctx, (scene && scene.hudLines) || [
        { text: 'Non-slip coupling: v_rim,1 = v_rim,2 ⇒ R₁·ω₁ = R₂·ω₂', color: INK.emerald },
        { text: 'Ratio R₁/R₂ = ' + ratioText + ' ⇒ ω₂ / ω₁ = ' + ratioText, color: INK.blue }
      ], 12, 10, state, scene, W, H, placer);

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
        ctx.restore();
        placer.reserve(w.x - w.r - 4, cy - w.r - 4, w.r * 2 + 8, w.r * 2 + 8);
        drawMathLabel(ctx, w.lbl, w.x, cy + Rmax + 20, { size: 10.5, family: '"JetBrains Mono", monospace', W: W, H: H });
        drawCurvedSpinArc(ctx, w.x, cy, w.r + 10, -Math.PI * 0.72, w.ccw, w.accent, w.sym, W, H, placer);
      });
    } else if (subMode === 'car_wheels') {
      // APPC 5.2 Q7: Race car with smaller front wheel R_F & larger rear wheel R_R rolling LEFT
      var roadY = H - 40;
      var rf = clamp(Math.min(H * 0.085, 26), 16, 28);
      var ratioC = clamp(Number(p.ratio != null ? p.ratio : 1.75), 1.0, 2.0);
      var rr = clamp(rf * ratioC, rf, Math.min(H * 0.16, 46));
      var xTravel = lerp(W * 0.68, W * 0.28, u / MAX_SIM_TIME);
      var distPx = W * 0.68 - xTravel;
      var wheelSep = Math.min(180, W * 0.25);
      var xFront = xTravel - wheelSep * 0.45;
      var xRear = xTravel + wheelSep * 0.55;
      var yFront = roadY - rf;
      var yRear = roadY - rr;
      var thFront = -distPx / rf;
      var thRear = -distPx / rr;

      drawReadoutHUD(ctx, (scene && scene.hudLines) || [
        { text: 'Vehicle speed v shared by axles ⇒ R_F·ω_F = R_R·ω_R', color: INK.emerald },
        { text: 'Smaller R_F spins faster CCW: ω_F / ω_R = ' + (rr / rf).toFixed(2), color: INK.blue }
      ], 12, 10, state, scene, W, H, placer);

      ctx.save();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(28, roadY, W - 56, 10);
      ctx.strokeRect(28, roadY, W - 56, 10);

      // Sloped chassis bar connecting axles
      ctx.fillStyle = INK.blueFill;
      ctx.beginPath();
      ctx.moveTo(xFront - 14, yFront - 8);
      ctx.lineTo(xRear + 18, yRear - 22);
      ctx.lineTo(xRear + 18, yRear);
      ctx.lineTo(xFront - 14, yFront);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      [
        { x: xFront, y: yFront, r: rf, th: thFront, col: INK.redFill, acc: INK.red, lbl: 'Front (R_F)', sym: 'ω_F' },
        { x: xRear, y: yRear, r: rr, th: thRear, col: INK.blueFill, acc: INK.blue, lbl: 'Rear (R_R)', sym: 'ω_R' }
      ].forEach(function (wh) {
        ctx.fillStyle = wh.col;
        ctx.beginPath();
        ctx.arc(wh.x, wh.y, wh.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (var k = 0; k < 4; k++) {
          var a = wh.th + (k * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(wh.x, wh.y);
          ctx.lineTo(wh.x + wh.r * Math.cos(a), wh.y + wh.r * Math.sin(a));
          ctx.stroke();
        }
        drawPivotDot(ctx, wh.x, wh.y, 4);
        placer.reserve(wh.x - wh.r, wh.y - wh.r, wh.r * 2, wh.r * 2);
        drawCurvedSpinArc(ctx, wh.x, wh.y, wh.r + 9, -Math.PI * 0.25, true, wh.acc, wh.sym, W, H, placer);
        drawMathLabel(ctx, wh.lbl, wh.x, roadY + 20, { size: 10, color: INK.ink, W: W, H: H });
      });
      ctx.restore();

      if (state.showVectors) {
        drawArrow(ctx, xFront - 18, yFront - 18, xFront - 58, yFront - 18, INK.emerald, 'v_car', {
          head: 7, W: W, H: H, placer: placer, labelX: xFront - 66, labelY: yFront - 30
        });
      }
    } else {
      // Rolling without slipping on incline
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

      var shapeName = rollShape === 'hoop' ? 'Thin Hoop (c=1)' : (rollShape === 'disk' ? 'Solid Disk (c=½)' : 'Solid Sphere (c=⅖)');
      drawReadoutHUD(ctx, (scene && scene.hudLines) || [
        { text: shapeName + ': a = g·sin θ / (1 + c)', color: INK.emerald },
        { text: 'Rolling without slipping: v_cm = ω·R', color: INK.blue }
      ], 12, 10, state, scene, W, H, placer);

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

      ctx.fillStyle = INK.emerald;
      ctx.beginPath();
      ctx.arc(bx - rad * nx, by - rad * ny, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      placer.reserve(bx - rad, by - rad, rad * 2, rad * 2);
      if (state.showVectors) {
        var vLen = clamp(14 + uNorm * accelFactor * 42, 14, 34);
        drawArrow(ctx, bx, by, bx + tx * vLen, by + ty * vLen, INK.blue, isOut ? 'v_cm = ω·R' : 'v_cm', {
          head: 6.5, W: W, H: H, placer: placer, labelX: bx + tx * vLen + nx * 16, labelY: by + ty * vLen + ny * 16
        });
      }
    }
  }

  // LAB 3: Torque, Perpendicular Lever Arm r_⊥ & Equilibrium Explorer
  function renderTorqueLeverLab(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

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
    var netTau = rFrac * forceMag * sinTheta;
    var rodAngle = subMode === 'balance' ? 0 : clamp(-netTau * 0.19 * u * u, -0.32, 0.32);

    var leverRatio = (rFrac * sinTheta).toFixed(2);
    drawReadoutHUD(ctx, (scene && scene.hudLines) || [
      { text: 'θ = ' + angleDeg + '° (sin θ = ' + sinTheta.toFixed(2) + ') | r_⊥/L = ' + leverRatio, color: INK.emerald },
      { text: subMode === 'balance' ? 'Equilibrium: Στ = 0 ⇒ τ_bal = r·F·sin θ' : 'τ = r·F·sin θ = ' + netTau.toFixed(2), color: INK.red }
    ], 12, 10, state, scene, W, H, placer);

    var xLeft = pivX - pivotFrac * L * Math.cos(rodAngle);
    var yLeft = pivY - pivotFrac * L * Math.sin(rodAngle);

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

    var appDist = (subMode === 'balance' ? 0.5 * rFrac : rFrac) * L;
    var fx = pivX + appDist * Math.cos(rodAngle);
    var fy = pivY + appDist * Math.sin(rodAngle);

    var fRad = rodAngle - (angleDeg * Math.PI) / 180;
    var ux = Math.cos(fRad), uy = Math.sin(fRad);
    var fLen = clamp(forceMag * 24, 22, Math.min(46, H * 0.155));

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

    placer.reserve(pivX - 10, pivY - 10, 20, 20);
    placer.reserve(fx - 6, fy - 6, 12, 12);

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
      ctx.restore();
      placer.place(ctx, isOut ? 'r_⊥ = r·sin θ' : 'r_⊥', (pivX + qx) / 2, (pivY + qy) / 2, {
        prefDx: 0, prefDy: 16, color: INK.emerald, size: 10.5, family: '"JetBrains Mono", monospace'
      });
    }

    drawArrow(ctx, fx, fy, fx + ux * fLen, fy + uy * fLen, INK.red, 'F (' + angleDeg + '°)', {
      head: 7.5, W: W, H: H, placer: placer, labelX: fx + ux * (fLen + 14), labelY: fy + uy * (fLen + 14)
    });
    if (state.showVectors && sinTheta > 0.12 && sinTheta < 0.98) {
      var nx = -Math.sin(rodAngle), ny = Math.cos(rodAngle);
      var fPerpLen = -(fLen * sinTheta);
      drawArrow(ctx, fx, fy, fx + nx * fPerpLen, fy + ny * fPerpLen, INK.blue, 'F_⊥', {
        head: 6, width: 1.7, dashed: true, W: W, H: H, placer: placer, labelX: fx + nx * (fPerpLen - 12), labelY: fy + ny * (fPerpLen - 12)
      });
    }

    if (subMode === 'balance') {
      var lx = pivX - 0.35 * L * Math.cos(rodAngle);
      var ly = pivY - 0.35 * L * Math.sin(rodAngle);
      var fBalLen = clamp(Math.max(18, fLen * sinTheta * rFrac / 0.7), 18, Math.min(46, H * 0.155));
      drawArrow(ctx, lx, ly, lx, ly - fBalLen, INK.blue, 'F_bal', {
        head: 7, W: W, H: H, placer: placer, labelX: lx, labelY: ly - fBalLen - 12
      });
    }

    drawPivotDot(ctx, pivX, pivY, 5.5);
  }

  // LAB 4: Rotational Inertia I & Parallel-Axis Explorer
  function renderInertiaLab(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var subMode = p.subMode || scene.defaultMode || 'masses';
    var rFrac = clamp(Number(p.rFrac != null ? p.rFrac : 0.70), 0.20, 0.95);
    var axisShift = clamp(Number(p.axisShift != null ? p.axisShift : 0.20), 0.0, 0.50);
    var massScale = clamp(Number(p.massScale != null ? p.massScale : 1.0), 0.5, 2.0);
    var u = clamp(simTime, 0, MAX_SIM_TIME);

    var tauConst = 1.6;
    var normI = 1.0;

    var gx = Math.round(W * 0.56), gw = W - gx - 18, gy = 52, gh = H - gy - 26;
    placer.reserve(gx - 6, gy - 6, gw + 12, gh + 12);

    var fallbackHud = subMode === 'parallel_axis'
      ? [{ text: 'Parallel-Axis Theorem: I = I_cm + M·d² (minimum at CM)', color: INK.emerald }]
      : (subMode === 'shapes'
          ? [{ text: 'Same τ: Larger I (Hoop MR²) gives smaller α = τ / I', color: INK.blue }]
          : [{ text: 'I = Σ m·r² | α = τ / I', color: INK.blue }]);
    drawReadoutHUD(ctx, (scene && scene.hudLines) || fallbackHud, 12, 10, state, scene, W, H, placer);

    if (subMode === 'masses') {
      var cx = W * 0.27, cy = H * 0.57;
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
        var sx = cx + sf * dx, sy = cy + sf * dy;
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
        placer.reserve(sx - mRad, sy - mRad, mRad * 2, mRad * 2);
      });
      drawPivotDot(ctx, cx, cy, 5);
      placer.reserve(cx - 8, cy - 8, 16, 16);
      ctx.restore();
      if (state.showVectors) {
        drawCurvedSpinArc(ctx, cx, cy, halfLen * 0.55 + 14, -Math.PI * 0.72, true, INK.emerald, isOut ? 'τ_const' : 'τ', W, H, placer);
      }
    } else if (subMode === 'parallel_axis') {
      var cxP = W * 0.28, cyP = H * 0.56;
      var L = Math.min(W * 0.42, 250);
      normI = (1 / 12 + axisShift * axisShift) * massScale * 4;
      var alphaP = tauConst / normI;
      var osc = Math.sin(Math.sqrt(alphaP) * u * 1.4) * 0.16;
      var shiftPx = axisShift * L;
      var axX = cxP + shiftPx * Math.cos(osc);

      ctx.save();
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.fillStyle = '#e2e8f0';
      ctx.translate(axX, cyP);
      ctx.rotate(osc);
      roundRect(ctx, -0.5 * L - shiftPx, -8, L, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK.blue;
      ctx.beginPath();
      ctx.arc(-shiftPx, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      var cmScreenX = axX - shiftPx * Math.cos(osc);
      var cmScreenY = cyP - shiftPx * Math.sin(osc);
      placer.reserve(cmScreenX - 6, cmScreenY - 6, 12, 12);
      placer.place(ctx, 'CM', cmScreenX, cmScreenY, { prefDx: 0, prefDy: 18, color: INK.blue, size: 10 });

      ctx.save();
      ctx.strokeStyle = INK.red;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(axX, cyP - H * 0.20);
      ctx.lineTo(axX, cyP + H * 0.20);
      ctx.stroke();
      ctx.setLineDash([]);
      drawPivotDot(ctx, axX, cyP, 5);
      ctx.restore();
      placer.place(ctx, 'Axis (d=' + axisShift.toFixed(2) + 'L)', clamp(axX, 55, W * 0.48), cyP - H * 0.22, {
        prefDx: 0, prefDy: -12, color: INK.red, size: 10, family: '"JetBrains Mono", monospace'
      });
    } else {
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
        ctx.restore();
        drawMathLabel(ctx, sh.name, sh.x, cyS - rw - 16, { size: 10, color: INK.ink, W: W, H: H });
        drawMathLabel(ctx, sh.tag, sh.x, cyS + rw + 18, { size: 10, color: sh.accent, family: '"JetBrains Mono", monospace', W: W, H: H });
      });
    }

    // Right Panel Bar Gauges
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

    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, barX, gy + 34, barMaxW, 18, 5);
    ctx.fill();
    ctx.fillStyle = INK.red;
    roundRect(ctx, barX, gy + 34, Math.max(14, barMaxW * iFill), 18, 5);
    ctx.fill();

    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, barX, gy + gh * 0.54 + 10, barMaxW, 18, 5);
    ctx.fill();
    ctx.fillStyle = INK.blue;
    roundRect(ctx, barX, gy + gh * 0.54 + 10, Math.max(14, barMaxW * aFill), 18, 5);
    ctx.fill();
    ctx.restore();

    drawMathLabel(ctx, 'Rotational Inertia (Resistance to Spin)', barX, gy + 22, { align: 'left', size: 10.5, W: W, H: H });
    drawMathLabel(ctx, isOut ? 'Angular Acceleration α = τ / I' : 'Spin-Up Rate (Under Same Torque)', barX, gy + gh * 0.54 - 2, { align: 'left', size: 10.5, W: W, H: H });
  }

  // LAB 5: Coupled Pulley & Hanging Mass Dynamics Lab (incl. rip_unroll)
  function renderPulleyDynamics(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var subMode = p.subMode || scene.defaultMode || 'single';
    var radiusR = clamp(Number(p.radiusR != null ? p.radiusR : 1.0), 0.6, 1.6);
    var pulleyMass = clamp(Number(p.pulleyMass != null ? p.pulleyMass : 2.0), 0.0, 4.0);
    var hangMass = clamp(Number(p.hangMass != null ? p.hangMass : 1.0), 0.5, 3.0);
    var u = clamp(simTime, 0, MAX_SIM_TIME);
    var uNorm = u / MAX_SIM_TIME;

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

      var bx = Math.round(W * 0.56), bw = W - bx - 18, by = 52, bh = H - by - 26;
      placer.reserve(bx - 6, by - 6, bw + 12, bh + 12);
      drawReadoutHUD(ctx, (scene && scene.hudLines) || [
        { text: 'a = m·g / (m + ½M) = ' + a_g.toFixed(2) + 'g | T < m·g', color: INK.blue },
        { text: 'α = a / R', color: INK.emerald }
      ], 12, 10, state, scene, W, H, placer);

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
      ctx.restore();

      placer.reserve(rx - 18, blkY - 2, 36, 30);
      if (state.showVectors) {
        var fArr = clamp(10 + a_g * 12, 10, 22);
        drawArrow(ctx, rx, blkY + 26, rx, blkY + 26 + fArr, INK.blue, 'a', {
          head: 6, W: W, H: H, placer: placer, labelX: rx + 20, labelY: blkY + 34
        });
        var tArr = clamp(10 + T_mg * 16, 10, 24);
        drawArrow(ctx, rx, blkY, rx, blkY - tArr, INK.emerald, 'T', {
          head: 6, W: W, H: H, placer: placer, labelX: rx + 20, labelY: blkY - 14
        });
      }

      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      roundRect(ctx, bx, by, bw, bh, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      roundRect(ctx, bx + 14, by + 34, bw - 28, 16, 5);
      ctx.fill();
      ctx.fillStyle = INK.blue;
      roundRect(ctx, bx + 14, by + 34, Math.max(10, (bw - 28) * a_g), 16, 5);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      roundRect(ctx, bx + 14, by + bh * 0.54 + 10, bw - 28, 16, 5);
      ctx.fill();
      ctx.fillStyle = INK.emerald;
      roundRect(ctx, bx + 14, by + bh * 0.54 + 10, Math.max(8, (bw - 28) * T_mg), 16, 5);
      ctx.fill();
      ctx.restore();
      drawMathLabel(ctx, 'Linear Acceleration (a / g)', bx + 14, by + 22, { align: 'left', size: 10.5, W: W, H: H });
      drawMathLabel(ctx, 'Cord Tension Ratio (T / mg)', bx + 14, by + bh * 0.54 - 2, { align: 'left', size: 10.5, W: W, H: H });
    } else if (subMode === 'compare') {
      var pyC = H * 0.34;
      var RA = clamp(radiusR * Math.min(28, H * 0.095), 20, Math.min(42, H * 0.14));
      var RB = Math.min(24, H * 0.085);
      var maxDropA = Math.max(24, (H - 58) - (pyC + RA + 10));
      var sameA = Boolean(scene.sameLinearAccel);
      var eqI = Boolean(scene.equalInertia);
      var dropA = uNorm * uNorm * (sameA ? maxDropA * 0.85 : (eqI ? maxDropA * 0.90 : maxDropA * 0.92));
      var dropB = uNorm * uNorm * (sameA ? maxDropA * 0.85 : (eqI ? maxDropA * 0.45 : maxDropA * 0.55));

      drawReadoutHUD(ctx, (scene && scene.hudLines) || [
        { text: sameA ? 'Same linear a = R·α ⇒ larger R has SMALLER α' : 'τ = R·F ⇒ larger R changes angular response', color: INK.emerald }
      ], 12, 10, state, scene, W, H, placer);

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
        ctx.restore();
        placer.reserve(pl.x - pl.R - 4, pyC - pl.R - 4, pl.R * 2 + 8, pl.R * 2 + 8);
        placer.reserve(rx - 17, blkY - 2, 34, 28);

        if (state.showVectors) {
          drawArrow(ctx, rx, blkY + 24, rx, blkY + 42, pl.accent, sameA ? 'a (same)' : 'F', {
            head: 6, W: W, H: H, placer: placer, labelX: rx + 28, labelY: blkY + 34
          });
        }
        drawMathLabel(ctx, pl.name, pl.x, 20, { size: 10.5, color: INK.ink, W: W, H: H });
        if (uNorm > 0.1) {
          drawCurvedSpinArc(ctx, pl.x, pyC, pl.R + 10, -Math.PI * 0.7, false, pl.accent, pl.sym, W, H, placer);
        }
      });
    } else if (subMode === 'rip_unroll') {
      // APPC 5.5 Q6: Single paper roll unrolls until t1=1.6s when strip rips -> constant ω plateau!
      var tRip = 1.6;
      var ripped = u >= tRip;
      var floorY = H - 24;
      var xR = W * 0.27;
      var rR = Math.min(20, H * 0.068);
      var yRoll = lerp(58, floorY - rR, clamp(uNorm * uNorm, 0, 1));
      var wMax = 6.0;
      var thR = ripped ? (0.5 * (wMax / tRip) * tRip * tRip + wMax * (u - tRip)) : (0.5 * (wMax / tRip) * u * u);

      var gxR = Math.round(W * 0.52), gwR = W - gxR - 18, gyR = 50, ghR = H - gyR - 26;
      placer.reserve(gxR - 6, gyR - 6, gwR + 12, ghR + 12);
      drawReadoutHUD(ctx, (scene && scene.hudLines) || [
        { text: 'Held: T creates torque (ω rises) | Ripped: T = 0 ⇒ ω constant!', color: INK.emerald }
      ], 12, 10, state, scene, W, H, placer);

      ctx.save();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(28, floorY, W * 0.44, 10);
      ctx.strokeRect(28, floorY, W * 0.44, 10);

      // Tethered strip (splits visually once ripped!)
      ctx.strokeStyle = INK.ochre;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(xR - rR, 42);
      ctx.lineTo(xR - rR, ripped ? 66 : yRoll);
      ctx.stroke();
      ctx.fillStyle = INK.ink;
      ctx.fillRect(xR - rR - 12, 34, 24, 8);

      ctx.fillStyle = INK.redFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(xR, yRoll, rR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(xR, yRoll);
      ctx.lineTo(xR + rR * Math.cos(thR), yRoll + rR * Math.sin(thR));
      ctx.stroke();
      ctx.restore();
      placer.reserve(xR - rR - 4, yRoll - rR - 4, rR * 2 + 8, rR * 2 + 8);
      placer.place(ctx, ripped ? 'Strip Ripped (τ=0)' : 'Unrolling (T>0)', xR, yRoll, {
        prefDx: rR + 48, prefDy: 0, color: ripped ? INK.emerald : INK.red, size: 10
      });

      // Right synchronized ω(t) ramp-then-plateau graph
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      roundRect(ctx, gxR, gyR, gwR, ghR, 8);
      ctx.fill();
      ctx.stroke();
      var pL = gxR + 30, pR = gxR + gwR - 16, pT = gyR + 26, pB = gyR + ghR - 20;
      var xBreak = lerp(pL, pR, tRip / MAX_SIM_TIME);
      var yTopG = lerp(pB, pT, 0.78);
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(pL, pT); ctx.lineTo(pL, pB); ctx.lineTo(pR, pB);
      ctx.stroke();
      ctx.strokeStyle = INK.blue;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(pL, pB);
      ctx.lineTo(xBreak, yTopG);
      ctx.lineTo(pR, yTopG);
      ctx.stroke();
      ctx.fillStyle = INK.red;
      var dotX = lerp(pL, pR, uNorm);
      var dotY = ripped ? yTopG : lerp(pB, yTopG, u / tRip);
      ctx.beginPath();
      ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawMathLabel(ctx, isOut ? 'ω(t): linear climb until rip t₁, then flat!' : 'Live Angular Speed vs. Time', gxR + 12, gyR + 14, {
        align: 'left', size: 10.5, W: W, H: H
      });
    } else {
      // Unrolling vs free-falling two paper rolls
      var floorY2 = H - 22;
      var x1 = W * 0.30, x2 = W * 0.62;
      var rRoll = Math.min(18, H * 0.062);
      var y1Top = 58;
      var y2Top = lerp(y1Top, floorY2 - rRoll, 0.26);
      var dropFracU = uNorm * uNorm;
      var y1 = lerp(y1Top, floorY2 - rRoll, dropFracU);
      var y2 = lerp(y2Top, floorY2 - rRoll, dropFracU);
      var rotU = dropFracU * 10;

      drawReadoutHUD(ctx, (scene && scene.hudLines) || [
        { text: 'Upward tension T lowers Roll 2 accel: a₂ = ⅔·g < g', color: INK.red }
      ], 12, 10, state, scene, W, H, placer);

      ctx.save();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(36, floorY2, W - 72, 10);
      ctx.strokeRect(36, floorY2, W - 72, 10);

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
        placer.place(ctx, rl.lbl, rl.x, rl.y, { prefDx: rRoll + 38, prefDy: -6, color: INK.ink, size: 10 });
      });
      ctx.restore();
    }
  }

  // LAB 6: Clay Drop, Cue Strike, Turntable Slide & Inward Coriolis Lab
  function renderImpulseCoupling(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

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

      var gx = Math.round(W * 0.52), gw = W - gx - 18, gy = 50, gh = H - gy - 26;
      placer.reserve(gx - 6, gy - 6, gw + 12, gh + 12);
      drawReadoutHUD(ctx, (scene && scene.hudLines) || [
        { text: 'I increases by +' + Math.round((ratioI - 1) * 100) + '% ⇒ ω_f = ω₀ · I₀ / (I₀ + m·r²)', color: INK.emerald }
      ], 12, 10, state, scene, W, H, placer);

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
      ctx.restore();
      placer.reserve(cx - R - 4, cy - R - 4, R * 2 + 8, R * 2 + 8);
      drawCurvedSpinArc(ctx, cx, cy, R + 10, -Math.PI * 0.7, true, dropped ? INK.red : INK.blue, dropped ? 'ω_f' : 'ω₀', W, H, placer);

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
      ctx.fillStyle = INK.red;
      ctx.beginPath();
      ctx.arc(lerp(pL, pR, u / MAX_SIM_TIME), dropped ? yLow : yHigh, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawMathLabel(ctx, isOut ? 'ω drops cleanly when clay sticks at r' : 'Live Disk Speed Before & After Clay Drop', gx + 12, gy + 14, {
        align: 'left', size: 10.5, W: W, H: H
      });
    } else if (subMode === 'cue_strike') {
      var yTable = H - 36;
      var radB = Math.min(22, H * 0.075);
      var hitFrac = hitHeight === 'below' ? -0.55 : (hitHeight === 'above' ? 0.40 : 0.0);
      var uN = u / MAX_SIM_TIME;
      var xBall = lerp(W * 0.18, W * 0.82, uN);
      var yBall = yTable - radB;

      var slipDone = hitHeight === 'above';
      var isConverging = !slipDone && uN < 0.72;
      var rotB = hitHeight === 'below' ? (-uN * 6 + uN * uN * 14) : (uN * 12);

      var cgx = Math.round(W * 0.54), cgw = W - cgx - 18, cgy = 44, cgh = Math.max(76, H * 0.36);
      placer.reserve(cgx - 6, cgy - 6, cgw + 12, cgh + 12);
      drawReadoutHUD(ctx, (scene && scene.hudLines) || [
        { text: hitHeight === 'above' ? 'Sweet spot h = ⅖R ⇒ instant rolling!' : 'f_k slows v_cm and spins up ω until v_cm = ω·R', color: INK.emerald }
      ], 12, 10, state, scene, W, H, placer);

      ctx.save();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(30, yTable, W - 60, 10);
      ctx.strokeRect(30, yTable, W - 60, 10);

      if (uN < 0.16) {
        var cueY = yBall - hitFrac * radB;
        drawArrow(ctx, Math.max(24, xBall - 62), cueY, xBall - radB - 2, cueY, INK.ochre, 'Cue', {
          head: 7, W: W, H: H, placer: placer, labelX: Math.max(24, xBall - 62), labelY: cueY - 14
        });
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
      ctx.restore();
      placer.reserve(xBall - radB, yBall - radB, radB * 2, radB * 2);

      if (state.showVectors) {
        drawArrow(ctx, xBall, yBall, xBall + 34, yBall, INK.blue, 'v_cm', {
          head: 6.5, W: W, H: H, placer: placer, labelX: xBall + 40, labelY: yBall - 12
        });
        if (isConverging) {
          drawArrow(ctx, xBall + 4, yTable - 4, xBall - 26, yTable - 4, INK.red, 'f_k', {
            head: 6, W: W, H: H, placer: placer, labelX: xBall - 32, labelY: yTable - 14
          });
        }
      }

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
      ctx.restore();
      drawMathLabel(ctx, isOut ? 'v_cm & ωR converge at rolling!' : 'Translational (Blue) vs Spin Speed (Green)', cgx + 10, cgy + 12, {
        align: 'left', size: 9.5, W: W, H: H
      });
    } else if (subMode === 'inward_coriolis') {
      // APPC Sem 1 Exam 2 FRQ Part c: Block moving radially inward (dr/dt < 0) across top of CCW const-ω platform!
      // At top position (x=cx, y=cy-r), CCW rotation gives velocity leftward (-x).
      // As r shrinks (dr/dt < 0), speed v = ωr drops while moving left -> tangential deceleration is RIGHTWARD (+x) -> net a is DOWN-AND-RIGHT!
      var cxC = W * 0.28, cyC = H * 0.56;
      var R_C = Math.min(H * 0.27, W * 0.14);
      var rNow = lerp(rFrac, 0.30, u / MAX_SIM_TIME);
      var thC = -Math.PI / 2 - u * 0.35; // keep near top region so inward+rightward net a is crystal clear
      var bxC = cxC + rNow * R_C * Math.cos(thC);
      var byC = cyC + rNow * R_C * Math.sin(thC);

      var txC = Math.round(W * 0.54), twC = W - txC - 18, tyC = 54, thBC = H - tyC - 26;
      placer.reserve(txC - 6, tyC - 6, twC + 12, thBC + 12);
      drawReadoutHUD(ctx, (scene && scene.hudLines) || [
        { text: 'Moving inward at const ω: v = ωr decreases ⇒ a_θ opposes v!', color: INK.emerald },
        { text: 'Net acceleration a_net = a_c (inward) + a_θ (CW) ⇒ down-right', color: INK.blue }
      ], 12, 10, state, scene, W, H, placer);

      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cxC, cyC, R_C, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cxC, cyC);
      ctx.lineTo(cxC + R_C * Math.cos(thC), cyC + R_C * Math.sin(thC));
      ctx.stroke();
      ctx.translate(bxC, byC);
      ctx.rotate(thC);
      ctx.fillStyle = INK.ochreFill;
      ctx.strokeStyle = INK.ink;
      roundRect(ctx, -9, -9, 18, 18, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawPivotDot(ctx, cxC, cyC, 4.5);
      placer.reserve(bxC - 11, byC - 11, 22, 22);
      placer.reserve(cxC - 8, cyC - 8, 16, 16);

      // Radially inward direction unit vector: (-cos thC, -sin thC) [downward at top]
      // Forward tangent direction (CCW): (sin thC, -cos thC) [leftward at top] -> tangential decel a_θ is opposite: (-sin thC, cos thC) [rightward!]
      var inX = -Math.cos(thC), inY = -Math.sin(thC);
      var oppTangX = -Math.sin(thC), oppTangY = Math.cos(thC);
      if (state.showVectors) {
        drawArrow(ctx, bxC, byC, bxC + inX * 28, byC + inY * 28, INK.red, 'a_c', {
          head: 6, width: 1.8, dashed: true, W: W, H: H, placer: placer, labelX: bxC + inX * 26 - 16, labelY: byC + inY * 26
        });
        drawArrow(ctx, bxC, byC, bxC + oppTangX * 24, byC + oppTangY * 24, INK.ochre, 'a_θ', {
          head: 6, width: 1.8, dashed: true, W: W, H: H, placer: placer, labelX: bxC + oppTangX * 28, labelY: byC + oppTangY * 28 - 10
        });
        drawArrow(ctx, bxC, byC, bxC + inX * 28 + oppTangX * 24, byC + inY * 28 + oppTangY * 24, INK.emerald, 'a_net', {
          head: 7.5, width: 2.6, W: W, H: H, placer: placer, labelX: bxC + inX * 32 + oppTangX * 28, labelY: byC + inY * 32 + oppTangY * 28
        });
      }
      drawCurvedSpinArc(ctx, cxC, cyC, R_C + 10, Math.PI * 0.65, true, INK.blue, 'ω (const CCW)', W, H, placer);

      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      roundRect(ctx, txC, tyC, twC, thBC, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      roundRect(ctx, txC + 14, tyC + 36, twC - 28, 16, 5);
      ctx.fill();
      ctx.fillStyle = INK.blue;
      roundRect(ctx, txC + 14, tyC + 36, (twC - 28) * rNow, 16, 5);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      roundRect(ctx, txC + 14, tyC + thBC * 0.56 + 10, twC - 28, 16, 5);
      ctx.fill();
      ctx.fillStyle = INK.emerald;
      roundRect(ctx, txC + 14, tyC + thBC * 0.56 + 10, (twC - 28) * rNow, 16, 5);
      ctx.fill();
      ctx.restore();
      drawMathLabel(ctx, 'Tangential Speed (v = ω·r) Shrinking', txC + 14, tyC + 22, { align: 'left', size: 10.5, W: W, H: H });
      drawMathLabel(ctx, isOut ? 'Coriolis Decel + Centripetal ⇒ a_net' : 'Block Inward Speed Coupling', txC + 14, tyC + thBC * 0.56 - 2, { align: 'left', size: 10.5, W: W, H: H });
    } else {
      // Turntable sliding block + radial spring & L = Iω readout
      var cxT = W * 0.28, cyT = H * 0.56;
      var R_T = Math.min(H * 0.27, W * 0.145);
      var thT = -u * 2.2;
      var bx = cxT + rFrac * R_T * Math.cos(thT);
      var by = cyT + rFrac * R_T * Math.sin(thT);

      var tx = Math.round(W * 0.56), tw = W - tx - 18, ty = 56, thB = H - ty - 28;
      placer.reserve(tx - 6, ty - 6, tw + 12, thB + 12);
      drawReadoutHUD(ctx, (scene && scene.hudLines) || [
        { text: 'v = ω·r and a_c = ω²·r grow with r; total L = I·ω rises with r²', color: INK.blue }
      ], 12, 10, state, scene, W, H, placer);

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
      placer.reserve(cxT - 8, cyT - 8, 16, 16);
      placer.reserve(bx - 11, by - 11, 22, 22);

      if (state.showVectors) {
        var acL = clamp(14 + rFrac * 18, 14, 28);
        drawArrow(ctx, bx, by, bx - acL * Math.cos(thT), by - acL * Math.sin(thT), INK.red, 'a_c', {
          head: 6, W: W, H: H, placer: placer
        });
        var vL = clamp(14 + rFrac * 18, 14, 28);
        drawArrow(ctx, bx, by, bx + vL * Math.sin(thT), by - vL * Math.cos(thT), INK.blue, 'v = ωr', {
          head: 6, W: W, H: H, placer: placer
        });
      }

      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      roundRect(ctx, tx, ty, tw, thB, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      roundRect(ctx, tx + 14, ty + 34, tw - 28, 16, 5);
      ctx.fill();
      ctx.fillStyle = INK.emerald;
      roundRect(ctx, tx + 14, ty + 34, (tw - 28) * rFrac, 16, 5);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      roundRect(ctx, tx + 14, ty + thB * 0.56 + 10, tw - 28, 16, 5);
      ctx.fill();
      ctx.fillStyle = INK.red;
      roundRect(ctx, tx + 14, ty + thB * 0.56 + 10, (tw - 28) * (0.25 + 0.75 * rFrac * rFrac), 16, 5);
      ctx.fill();
      ctx.restore();
      drawMathLabel(ctx, 'Radial Distance (r / R = ' + rFrac.toFixed(2) + ')', tx + 14, ty + 22, { align: 'left', size: 10.5, W: W, H: H });
      drawMathLabel(ctx, isOut ? 'System I = I₀ + m·r² (and L = I·ω)' : 'Resistance & Angular Momentum Demand', tx + 14, ty + thB * 0.56 - 2, { align: 'left', size: 10.5, W: W, H: H });
    }
  }

  // ============================================================================
  // LAB DEFINITIONS & EXTENSIBLE REGISTRATION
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
        { key: 'subMode', type: 'pills', label: 'System', options: [{ v: 'belt', l: 'Belt' }, { v: 'gears', l: 'Meshed Gears' }, { v: 'ramp', l: 'Rolling Ramp' }, { v: 'car_wheels', l: 'Vehicle Tires' }] },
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
        { key: 'subMode', type: 'pills', label: 'System', options: [{ v: 'single', l: 'Single Pulley' }, { v: 'compare', l: 'Compare R_A / R_B' }, { v: 'unroll', l: 'Paper Rolls' }, { v: 'rip_unroll', l: 'Rip & Drop' }] },
        { key: 'radiusR', type: 'range', label: 'Radius R', min: 0.6, max: 1.6, step: 0.1, unit: ' R₀', when: function (p) { return p.subMode === 'single' || p.subMode === 'compare'; } },
        { key: 'pulleyMass', type: 'range', label: 'Pulley Mass M', min: 0.0, max: 4.0, step: 0.5, unit: ' m₀', when: function (p) { return p.subMode === 'single'; } },
        { key: 'hangMass', type: 'range', label: 'Hanging m', min: 0.5, max: 3.0, step: 0.25, unit: ' m₀', when: function (p) { return p.subMode === 'single'; } }
      ]
    },
    impulse_coupling: {
      id: 'impulse_coupling',
      render: renderImpulseCoupling,
      defaults: { subMode: 'clay_drop', rFrac: 0.75, hitHeight: 'center' },
      controls: [
        { key: 'subMode', type: 'pills', label: 'System', options: [{ v: 'clay_drop', l: 'Clay Drop' }, { v: 'cue_strike', l: 'Cue Strike' }, { v: 'turntable_slide', l: 'Turntable' }, { v: 'inward_coriolis', l: 'Inward Move' }] },
        { key: 'rFrac', type: 'range', label: 'Radius r', min: 0.20, max: 0.95, step: 0.05, unit: ' R', when: function (p) { return p.subMode !== 'cue_strike'; } },
        { key: 'hitHeight', type: 'pills', label: 'Strike Height', options: [{ v: 'below', l: 'Below CM' }, { v: 'center', l: 'At CM' }, { v: 'above', l: 'Sweet Spot (+⅖R)' }], when: function (p) { return p.subMode === 'cue_strike'; } }
      ]
    }
  };

  var RENDERERS = {};
  Object.keys(LABS).forEach(function (k) {
    RENDERERS[k] = LABS[k].render;
  });

  function registerLabs(labMap) {
    if (!labMap || typeof labMap !== 'object') return;
    Object.keys(labMap).forEach(function (k) {
      var lab = labMap[k];
      if (!lab || typeof lab.render !== 'function') return;
      lab.id = lab.id || k;
      LABS[k] = lab;
      RENDERERS[k] = lab.render;
    });
  }

  // ============================================================================
  // CATALOG REGISTRY & MODAL ENGINE (Pause-on-Open UX)
  // ============================================================================

  var SCENE_CATALOG = {};

  function registerUnitScenes(entries) {
    if (!entries || typeof entries !== 'object') return;
    Object.keys(entries).forEach(function (qid) {
      var entry = entries[qid];
      if (!entry) return;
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
    playing: false,
    speed: 1,
    showVectors: true,
    params: {},
    lastTs: 0,
    onClose: null,
    _prevLabels: {},
    _prevLabelT: null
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
      '.ink-btn.active{background:#0284c7;border-color:#38bdf8;color:#fff;}',
      '.ink-btn.play-ready{background:#059669;border-color:#34d399;color:#ffffff;font-weight:800;}',
      '.ink-btn.play-ready:hover{background:#10b981;}'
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
            activeState._prevLabels = {};
            activeState._prevLabelT = null;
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
      activeState.playing = false;
      activeState._prevLabels = {};
      activeState._prevLabelT = null;
      syncPlayButton();
      renderParameterControls();
      drawFrame();
    });
    box.appendChild(resetParamsBtn);
  }

  function syncPlayButton() {
    var btn = document.getElementById('ink-anim-play');
    if (!btn) return;
    if (activeState.playing) {
      btn.textContent = '❚❚ Pause';
      btn.className = 'ink-btn active';
    } else {
      btn.textContent = '▶ Play';
      btn.className = 'ink-btn play-ready';
    }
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
        activeState._prevLabels = {};
        activeState._prevLabelT = null;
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
      var obsHtml = '<strong style="color:#fcd34d;">Explore Concept:</strong> ' + formatPhysicsText(scene.explorePrompt || 'Set your parameters above, then press ▶ Play to test what happens.');
      if (!activeState.allowModeToggle) {
        obsHtml += '<div style="margin-top:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:7px;border-top:1px solid #1e293b;">' +
          '<span style="color:#94a3b8;font-size:11.5px;">Tweak parameters &amp; press ▶ Play — answer on the question card to unlock quantitative equations.</span>' +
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
      activeState.playing = false;
      activeState._prevLabels = {};
      activeState._prevLabelT = null;
      syncPlayButton();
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
      '        <button type="button" id="ink-anim-play" class="ink-btn play-ready">▶ Play</button>',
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
      activeState.playing = false;
      activeState._prevLabels = {};
      activeState._prevLabelT = null;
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
    return {
      title: sc.title,
      subtitle: sc.subtitle,
      lab: sc.lab || sc.template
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
    activeState.playing = false;
    activeState._prevLabels = {};
    activeState._prevLabelT = null;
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
    registerLabs: registerLabs,
    registerUnitScenes: registerUnitScenes,
    formatPhysicsText: formatPhysicsText,
    filterHudForTopic: filterHudForTopic,
    hasScene: hasScene,
    getSceneMeta: getSceneMeta,
    openModal: openModal,
    closeModal: closeModal,
    _catalog: SCENE_CATALOG,
    _renderers: RENDERERS,
    _labs: LABS,
    _helpers: {
      INK: INK,
      MAX_SIM_TIME: MAX_SIM_TIME,
      clamp: clamp,
      lerp: lerp,
      roundRect: roundRect,
      clipLineToBox: clipLineToBox,
      drawPaperGrid: drawPaperGrid,
      drawArrow: drawArrow,
      drawCurvedSpinArc: drawCurvedSpinArc,
      drawPivotDot: drawPivotDot,
      drawSpring: drawSpring,
      drawStageBadge: drawStageBadge,
      drawReadoutHUD: drawReadoutHUD,
      drawMathLabel: drawMathLabel,
      createLabelPlacer: createLabelPlacer,
      formatPhysicsText: formatPhysicsText
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
