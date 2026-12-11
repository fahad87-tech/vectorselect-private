/**
 * Specialized Unit 5 Interactive Concept Labs (9 Question-Matched Apparatuses)
 * Registers via window.PhysicsSceneAnimator.registerLabs({...}).
 * Uses core helpers (_helpers) for auto-fitting, true subscripts, and collision-free labels.
 */
(function (global) {
  'use strict';
  var Anim = global.PhysicsSceneAnimator;
  if (!Anim || typeof Anim.registerLabs !== 'function' || !Anim._helpers) return;
  var HLP = Anim._helpers;
  var INK = HLP.INK;
  var MAX_T = HLP.MAX_SIM_TIME;
  var clamp = HLP.clamp;
  var lerp = HLP.lerp;
  var roundRect = HLP.roundRect;
  var clipLineToBox = HLP.clipLineToBox;
  var drawPaperGrid = HLP.drawPaperGrid;
  var drawArrow = HLP.drawArrow;
  var drawCurvedSpinArc = HLP.drawCurvedSpinArc;
  var drawPivotDot = HLP.drawPivotDot;
  var drawSpring = HLP.drawSpring;
  var drawStageBadge = HLP.drawStageBadge;
  var drawReadoutHUD = HLP.drawReadoutHUD;
  var drawMathLabel = HLP.drawMathLabel;
  var createLabelPlacer = HLP.createLabelPlacer;

  function drawGaugeBox(ctx, gx, gy, gw, gh, titleTop, fillTop, colTop, titleBot, fillBot, colBot, W, H) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.4;
    roundRect(ctx, gx, gy, gw, gh, 8);
    ctx.fill();
    ctx.stroke();
    var bx = gx + 14;
    var bw = gw - 28;
    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, bx, gy + 34, bw, 16, 5);
    ctx.fill();
    ctx.fillStyle = colTop;
    roundRect(ctx, bx, gy + 34, Math.max(8, bw * clamp(fillTop, 0.04, 1)), 16, 5);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, bx, gy + gh * 0.56 + 10, bw, 16, 5);
    ctx.fill();
    ctx.fillStyle = colBot;
    roundRect(ctx, bx, gy + gh * 0.56 + 10, Math.max(8, bw * clamp(fillBot, 0.04, 1)), 16, 5);
    ctx.fill();
    ctx.restore();
    drawMathLabel(ctx, titleTop, bx, gy + 22, { align: 'left', size: 10, W: W, H: H });
    drawMathLabel(ctx, titleBot, bx, gy + gh * 0.56 - 2, { align: 'left', size: 10, W: W, H: H });
  }

  // ============================================================================
  // LAB 7: 3D Spinning Cone With Movable Surface Point (APP1 5.1 Q4)
  // ============================================================================
  function renderSpinningCone(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var hFrac = clamp(Number(p.heightFrac != null ? p.heightFrac : 0.30), 0.15, 0.88);
    var omega = clamp(Number(p.omega != null ? p.omega : 2.5), 1.0, 4.0);
    var u = clamp(simTime, 0, MAX_T);

    var gx = Math.round(W * 0.55), gw = W - gx - 18, gy = 54, gh = H - gy - 26;
    placer.reserve(gx - 6, gy - 6, gw + 12, gh + 12);
    drawReadoutHUD(ctx, (scene && scene.hudLines) || [
      { text: 'Rigid cone spins at one ω; horizontal orbit r widens downward', color: INK.emerald },
      { text: 'v = r·ω ⇒ wider Point 1 has larger linear speed than narrow Point 2', color: INK.blue }
    ], 12, 10, state, scene, W, H, placer);

    var cx = W * 0.27;
    var topY = 66;
    var botY = H - 36;
    var baseRx = Math.min(76, W * 0.115);
    var baseRy = Math.min(16, H * 0.052);

    ctx.save();
    // Vertical rotation axis
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(cx, topY - 14);
    ctx.lineTo(cx, botY + 14);
    ctx.stroke();
    ctx.setLineDash([]);

    // Solid cone body + base ellipse
    ctx.fillStyle = INK.blueFill;
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx - baseRx, botY);
    ctx.ellipse(cx, botY, baseRx, baseRy, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dashed upper half of base ellipse for 3D depth
    ctx.strokeStyle = 'rgba(22, 27, 38, 0.35)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.ellipse(cx, botY, baseRx, baseRy, 0, 0, Math.PI, true);
    ctx.stroke();
    ctx.setLineDash([]);

    // Rotating surface meridian stripe
    var phi = -omega * u;
    var cosP = Math.cos(phi);
    var sinP = Math.sin(phi);
    ctx.strokeStyle = 'rgba(47, 125, 225, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx + baseRx * cosP, botY + baseRy * sinP);
    ctx.stroke();

    // Orbit ring & moving insect at Point 2 (adjustable hFrac) and Point 1 (near wide base h = 0.85)
    var pts = [
      { f: 0.85, lbl: '1 (Base)', col: INK.emerald, vTag: 'v₁' },
      { f: hFrac, lbl: '2 (Bug)', col: INK.red, vTag: 'v₂' }
    ];
    pts.forEach(function (pt) {
      var yH = lerp(topY, botY, pt.f);
      var rxH = baseRx * pt.f;
      var ryH = baseRy * pt.f;
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(cx, yH, rxH, ryH, 0, 0, Math.PI * 2);
      ctx.stroke();

      var px = cx + rxH * cosP;
      var py = yH + ryH * sinP;
      ctx.strokeStyle = pt.col;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([3, 2]);
      ctx.beginPath();
      ctx.moveTo(cx, yH);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = pt.col;
      ctx.beginPath();
      ctx.arc(px, py, 4.8, 0, Math.PI * 2);
      ctx.fill();
      placer.reserve(px - 7, py - 7, 14, 14);
      placer.place(ctx, pt.lbl, px, py, { prefDx: cosP >= 0 ? 28 : -28, prefDy: -10, color: pt.col, size: 10 });

      if (state.showVectors) {
        var vLen = clamp(pt.f * omega * 7.2, 8, 28);
        var vx = -sinP * vLen;
        drawArrow(ctx, px, py, px + vx, py, pt.col, pt.vTag, {
          head: 6, W: W, H: H, placer: placer, labelX: px + vx + (vx >= 0 ? 12 : -12), labelY: py + 12
        });
      }
    });
    ctx.restore();

    drawCurvedSpinArc(ctx, cx, topY + 8, 24, -Math.PI * 0.85, true, INK.blue, 'ω', W, H, placer);
    drawGaugeBox(
      ctx, gx, gy, gw, gh,
      'Point 1 Speed v₁ = r₁·ω (Wide Base)', 0.85 * (omega / 4), INK.emerald,
      (isOut ? 'Bug Speed v₂ = r₂·ω = ' + (hFrac / 0.85).toFixed(2) + '·v₁' : 'Bug Speed v₂ at Height Slice'),
      hFrac * (omega / 4), INK.red, W, H
    );
  }

  // ============================================================================
  // LAB 8: Wall-Hinged Boom & Cable Statics (APP1 5.3 Q7, APPC 5.3 Q3, PC Q5)
  // ============================================================================
  function renderWallCableBoom(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var subMode = p.subMode || scene.defaultMode || 'angled_horiz_cable';
    var angleDeg = clamp(Number(p.angleDeg != null ? p.angleDeg : 40), 20, 65);
    var attachFrac = clamp(Number(p.attachFrac != null ? p.attachFrac : 0.60), 0.35, 0.95);
    var loadFrac = clamp(Number(p.loadFrac != null ? p.loadFrac : 0.75), 0.25, 0.95);

    var bx = Math.round(W * 0.58), bw = W - bx - 18, by = 54, bh = H - by - 26;
    placer.reserve(bx - 6, by - 6, bw + 12, bh + 12);

    var wallX = Math.max(76, W * 0.13);
    var pivY = subMode === 'angled_horiz_cable' ? H - 52 : H * 0.62;
    var radA = (angleDeg * Math.PI) / 180;
    var boomLen = subMode === 'angled_horiz_cable'
      ? Math.min(W * 0.35, (pivY - 64) / Math.sin(radA))
      : Math.min(W * 0.35, 220);

    var tipX = wallX + boomLen * (subMode === 'angled_horiz_cable' ? Math.cos(radA) : 1);
    var tipY = subMode === 'angled_horiz_cable' ? pivY - boomLen * Math.sin(radA) : pivY;

    drawReadoutHUD(ctx, (scene && scene.hudLines) || [
      { text: 'Static equilibrium: Στ_pivot = 0 and ΣF = 0 (hinge supplies F_x, F_y)', color: INK.emerald }
    ], 12, 10, state, scene, W, H, placer);

    ctx.save();
    // Vertical wall
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(wallX, 46);
    ctx.lineTo(wallX, H - 28);
    ctx.stroke();

    // Boom bar
    ctx.save();
    ctx.translate(wallX, pivY);
    if (subMode === 'angled_horiz_cable') ctx.rotate(-radA);
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.2;
    roundRect(ctx, 0, -6, boomLen, 12, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    var tensionScale = 0.5;
    var pivotFy = 0.5;
    if (subMode === 'angled_horiz_cable') {
      // Horizontal cable from tip to wall
      ctx.strokeStyle = INK.ochre;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(wallX, tipY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      var cmX = (wallX + tipX) / 2, cmY = (pivY + tipY) / 2;
      tensionScale = clamp((0.5 / Math.tan(radA)) * 0.45, 0.12, 1.0);
      pivotFy = 0.5;
      drawArrow(ctx, cmX, cmY, cmX, cmY + 34, INK.blue, 'm·g', { head: 6.5, W: W, H: H, placer: placer });
      drawArrow(ctx, tipX, tipY, tipX - 38, tipY, INK.red, 'T', { head: 7, W: W, H: H, placer: placer });

      // Green lever arms
      ctx.strokeStyle = INK.emerald;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(wallX, pivY);
      ctx.lineTo(wallX, tipY);
      ctx.stroke();
      ctx.setLineDash([]);
      placer.place(ctx, isOut ? 'l·sin θ' : 'r_⊥,T', wallX - 24, (pivY + tipY) / 2, { color: INK.emerald, size: 10 });
    } else if (subMode === 'overhead_anchor') {
      var ancY = Math.max(54, pivY - 108);
      var qX = wallX + attachFrac * boomLen;
      var qY = pivY;
      ctx.strokeStyle = INK.ochre;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(wallX, ancY);
      ctx.lineTo(qX, qY);
      ctx.stroke();
      drawPivotDot(ctx, wallX, ancY, 4);

      // Exact perpendicular lever arm r_⊥ from P to line A-Q
      var rdx = qX - wallX, rdy = qY - ancY;
      var rLen = Math.hypot(rdx, rdy) || 1;
      var ux = rdx / rLen, uy = rdy / rLen;
      var proj = (wallX - wallX) * ux + (pivY - ancY) * uy;
      var pxDrop = wallX + proj * ux;
      var pyDrop = ancY + proj * uy;
      ctx.strokeStyle = INK.emerald;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(wallX, pivY);
      ctx.lineTo(pxDrop, pyDrop);
      ctx.stroke();
      ctx.setLineDash([]);
      placer.place(ctx, 'r_⊥', (wallX + pxDrop) / 2, (pivY + pyDrop) / 2, { prefDx: 12, prefDy: -10, color: INK.emerald, size: 10 });

      var rSin = (qX - wallX) * (pivY - ancY) / (rLen * boomLen);
      tensionScale = clamp(0.28 / Math.max(0.18, rSin), 0.15, 1.0);
      drawArrow(ctx, wallX + 0.5 * boomLen, pivY, wallX + 0.5 * boomLen, pivY + 34, INK.blue, 'm·g', { head: 6.5, W: W, H: H, placer: placer });
      drawArrow(ctx, qX, qY, qX - ux * 36, qY - uy * 36, INK.red, 'T', { head: 7, W: W, H: H, placer: placer });
    } else {
      // diag_cable_load: APPC PC Q5 (diagonal cable + hanging block load + 2D hinge reaction)
      var cX = wallX + attachFrac * boomLen;
      var cAncY = Math.max(52, pivY - attachFrac * boomLen * 0.9);
      ctx.strokeStyle = INK.ochre;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(wallX, cAncY);
      ctx.lineTo(cX, pivY);
      ctx.stroke();

      var lx = wallX + loadFrac * boomLen;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(lx, pivY);
      ctx.lineTo(lx, pivY + 28);
      ctx.stroke();
      ctx.fillStyle = INK.redFill;
      ctx.fillRect(lx - 13, pivY + 28, 26, 22);
      ctx.strokeRect(lx - 13, pivY + 28, 26, 22);
      placer.reserve(lx - 15, pivY + 26, 30, 26);

      tensionScale = clamp((0.25 + 0.5 * loadFrac) / Math.max(0.25, attachFrac), 0.15, 1.0);
      pivotFy = clamp(1 - tensionScale * 0.6, 0.15, 0.85);
      drawArrow(ctx, wallX + 0.5 * boomLen, pivY, wallX + 0.5 * boomLen, pivY + 28, INK.blue, 'm·g', { head: 6, W: W, H: H, placer: placer });
      drawArrow(ctx, lx, pivY + 50, lx, pivY + 72, INK.red, '2m·g', { head: 6, W: W, H: H, placer: placer });
      var duX = wallX - cX, duY = cAncY - pivY;
      var dLen = Math.hypot(duX, duY) || 1;
      drawArrow(ctx, cX, pivY, cX + (duX / dLen) * 34, pivY + (duY / dLen) * 34, INK.red, 'T', { head: 7, W: W, H: H, placer: placer });
    }

    drawPivotDot(ctx, wallX, pivY, 5.5);
    placer.reserve(wallX - 8, pivY - 8, 16, 16);
    if (state.showVectors) {
      drawArrow(ctx, wallX, pivY, wallX + 26, pivY - 20, INK.purple, 'F_hinge', {
        head: 6.5, W: W, H: H, placer: placer, labelX: wallX + 22, labelY: pivY - 30
      });
    }
    ctx.restore();

    drawGaugeBox(
      ctx, bx, by, bw, bh,
      isOut ? 'Required Cable Tension T' : 'Cable Tension Response', tensionScale, INK.red,
      isOut ? 'Vertical Hinge Support F_y' : 'Hinge Constraint Load', pivotFy, INK.purple, W, H
    );
  }

  // ============================================================================
  // LAB 9: Concentric Dual-Rim Compound Pulley (APP1 5.5 Q2, APPC 5.3 Q7, 5.6 Q4, PC Q18)
  // ============================================================================
  function renderCompoundPulley(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var rInFrac = clamp(Number(p.rInner != null ? p.rInner : 0.50), 0.35, 0.70);
    var fLeft = clamp(Number(p.fLeft != null ? p.fLeft : 1.50), 0.5, 3.0);
    var fRight = clamp(Number(p.fRight != null ? p.fRight : 1.00), 0.5, 3.0);
    var strScale = clamp(Number(p.stringLen != null ? p.stringLen : 1.0), 0.5, 1.5);
    var threeForces = Boolean(scene && scene.threeForces);
    var u = clamp(simTime, 0, MAX_T);

    var bx = Math.round(W * 0.56), bw = W - bx - 18, by = 54, bh = H - by - 26;
    placer.reserve(bx - 6, by - 6, bw + 12, bh + 12);

    var tauCCW = rInFrac * fLeft;
    var tauCW = 1.0 * fRight + (threeForces ? rInFrac * 0.8 : 0);
    var tauNet = tauCCW - tauCW;
    var th = -0.5 * tauNet * u * u * 1.4;

    drawReadoutHUD(ctx, (scene && scene.hudLines) || [
      { text: 'Net torque τ_net = r₁·F_L − r₂·F_R (string length L does NOT enter τ!)', color: INK.emerald }
    ], 12, 10, state, scene, W, H, placer);

    var cx = W * 0.28;
    var cy = Math.max(88, H * 0.38);
    var R2 = Math.min(H * 0.20, W * 0.11);
    var R1 = R2 * rInFrac;

    ctx.save();
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, 32);
    ctx.lineTo(cx, cy);
    ctx.stroke();

    // Outer wheel (R2) & inner concentric wheel (R1)
    ctx.fillStyle = INK.redFill;
    ctx.beginPath();
    ctx.arc(cx, cy, R2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK.blueFill;
    ctx.beginPath();
    ctx.arc(cx, cy, R1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + R2 * Math.cos(th), cy + R2 * Math.sin(th));
    ctx.stroke();
    drawPivotDot(ctx, cx, cy, 4.5);

    var maxDrop = Math.max(24, (H - 46) - (cy + R2));
    var sLenL = clamp(24 + strScale * 20, 22, maxDrop);
    var sLenR = clamp(24 + (2.0 - strScale) * 18, 22, maxDrop);
    var xL = cx - R1;
    var xR = cx + R2;
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(xL, cy);
    ctx.lineTo(xL, cy + R2 + sLenL);
    ctx.moveTo(xR, cy);
    ctx.lineTo(xR, cy + R2 + sLenR);
    ctx.stroke();
    ctx.restore();

    placer.reserve(cx - R2 - 4, cy - R2 - 4, R2 * 2 + 8, R2 * 2 + 8);
    drawArrow(ctx, xL, cy + R2 + sLenL - 6, xL, cy + R2 + sLenL + 22, INK.blue, 'F_L (' + fLeft.toFixed(1) + ')', {
      head: 6.5, W: W, H: H, placer: placer, labelX: xL - 26, labelY: cy + R2 + sLenL + 14
    });
    drawArrow(ctx, xR, cy + R2 + sLenR - 6, xR, cy + R2 + sLenR + 22, INK.red, 'F_R (' + fRight.toFixed(1) + ')', {
      head: 6.5, W: W, H: H, placer: placer, labelX: xR + 28, labelY: cy + R2 + sLenR + 14
    });

    if (Math.abs(tauNet) > 0.05) {
      drawCurvedSpinArc(ctx, cx, cy, R2 + 10, -Math.PI * 0.72, tauNet > 0, tauNet > 0 ? INK.blue : INK.red, tauNet > 0 ? 'CCW α' : 'CW α', W, H, placer);
    }

    drawGaugeBox(
      ctx, bx, by, bw, bh,
      isOut ? 'CCW Torque (r₁·F_L)' : 'Left Rim Spin Drive', tauCCW / 2.2, INK.blue,
      isOut ? 'CW Torque (r₂·F_R)' : 'Right Rim Spin Drive', tauCW / 3.2, INK.red, W, H
    );
  }

  // ============================================================================
  // LAB 10: Gravity Physical Pendulum & Bent Rod (APP1 5.5 Q6, APPC 5.3 Q9, Rot FRQ c)
  // ============================================================================
  function renderPhysicalPendulum(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var subMode = p.subMode || scene.defaultMode || 'top_bar';
    var th0Deg = clamp(Number(p.theta0Deg != null ? p.theta0Deg : 55), 15, 65);
    var th0 = (th0Deg * Math.PI) / 180;
    var u = clamp(simTime, 0, MAX_T);
    var uN = u / MAX_T;

    var gx = Math.round(W * 0.52), gw = W - gx - 18, gy = 52, gh = H - gy - 26;
    placer.reserve(gx - 6, gy - 6, gw + 12, gh + 12);
    drawReadoutHUD(ctx, (scene && scene.hudLines) || [
      { text: 'Gravity torque τ_g = r_cm·Mg·sin φ shrinks to 0 at vertical!', color: INK.emerald }
    ], 12, 10, state, scene, W, H, placer);

    // Live angle trajectory by subMode (φ = angle from vertical)
    var phi = 0;
    if (subMode === 'top_bar') {
      phi = th0 * Math.cos(uN * Math.PI); // swings smoothly from +th0 through bottom (0) to -th0
    } else if (subMode === 'bottom_fall') {
      phi = lerp(0.14, th0, uN * uN); // falls outward from near-vertical top angle
    } else {
      // bent_L swings downward toward vertical equilibrium of its CM
      phi = lerp(th0, 0.08, uN * uN);
    }

    var pivX = W * 0.25;
    var pivY = subMode === 'bottom_fall' ? H - 40 : (subMode === 'bent_L' ? Math.max(98, H * 0.37) : 66);
    var L = Math.min(H * 0.50, 148);

    ctx.save();
    // Vertical reference line
    ctx.strokeStyle = '#cbd5e1';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pivX, subMode === 'bottom_fall' ? pivY - L - 14 : pivY);
    ctx.lineTo(pivX, subMode === 'bottom_fall' ? pivY : pivY + L + 14);
    ctx.stroke();
    ctx.setLineDash([]);

    var cmX, cmY;
    if (subMode === 'top_bar') {
      var tipX = pivX + L * Math.sin(phi), tipY = pivY + L * Math.cos(phi);
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pivX, pivY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      cmX = (pivX + tipX) / 2;
      cmY = (pivY + tipY) / 2;
    } else if (subMode === 'bottom_fall') {
      var tX = pivX + L * Math.sin(phi), tY = pivY - L * Math.cos(phi);
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pivX, pivY);
      ctx.lineTo(tX, tY);
      ctx.stroke();
      cmX = (pivX + tX) / 2;
      cmY = (pivY + tY) / 2;
    } else {
      // bent_L: two perpendicular arms L_arm x L_arm
      var arm = Math.min(H * 0.27, 82);
      var elbowX = pivX + arm * Math.sin(phi), elbowY = pivY + arm * Math.cos(phi);
      var footX = elbowX + arm * Math.cos(phi), footY = elbowY - arm * Math.sin(phi);
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pivX, pivY);
      ctx.lineTo(elbowX, elbowY);
      ctx.lineTo(footX, footY);
      ctx.stroke();
      cmX = (pivX + 2 * elbowX + footX) / 4;
      cmY = (pivY + 2 * elbowY + footY) / 4;
    }

    ctx.fillStyle = INK.blue;
    ctx.beginPath();
    ctx.arc(cmX, cmY, 5, 0, Math.PI * 2);
    ctx.fill();
    drawPivotDot(ctx, pivX, pivY, 5);
    ctx.restore();

    placer.reserve(cmX - 7, cmY - 7, 14, 14);
    drawArrow(ctx, cmX, cmY, cmX, cmY + 32, INK.red, 'm·g', { head: 6.5, W: W, H: H, placer: placer });

    // Right panel: Live |α(t)| & ω(t) plot
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#cbd5e1';
    roundRect(ctx, gx, gy, gw, gh, 8);
    ctx.fill();
    ctx.stroke();
    var pL = gx + 30, pR = gx + gw - 16, pT = gy + 26, pB = gy + gh - 20;
    ctx.strokeStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(pL, pT); ctx.lineTo(pL, pB); ctx.lineTo(pR, pB);
    ctx.stroke();

    ctx.strokeStyle = INK.red;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (var i = 0; i <= 40; i++) {
      var f = i / 40;
      var phI = subMode === 'top_bar' ? th0 * Math.cos(f * Math.PI) : (subMode === 'bottom_fall' ? lerp(0.14, th0, f * f) : lerp(th0, 0.08, f * f));
      var aMag = Math.abs(Math.sin(phI));
      var pxP = lerp(pL, pR, f), pyP = lerp(pB, pT, aMag * 0.85);
      if (i === 0) ctx.moveTo(pxP, pyP); else ctx.lineTo(pxP, pyP);
    }
    ctx.stroke();

    var curDotX = lerp(pL, pR, uN);
    var curDotY = lerp(pB, pT, Math.abs(Math.sin(phi)) * 0.85);
    ctx.fillStyle = INK.red;
    ctx.beginPath();
    ctx.arc(curDotX, curDotY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawMathLabel(ctx, isOut ? '|α(t)| ∝ sin φ (0 when CM directly vertical!)' : 'Live Angular Acceleration |α(t)|', gx + 12, gy + 14, {
      align: 'left', size: 10, W: W, H: H
    });
  }

  // ============================================================================
  // LAB 11: Off-Center (L/4) Spring-Pivoted Oscillating Board (APPC Sem 1 E1 U5)
  // ============================================================================
  function renderSpringBoardOsc(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var th0Deg = clamp(Number(p.theta0Deg != null ? p.theta0Deg : 14), 8, 22);
    var addBlocks = p.addBlocks || (scene && scene.defaultParams && scene.defaultParams.addBlocks) || 'no';
    var th0 = (th0Deg * Math.PI) / 180;
    var u = clamp(simTime, 0, MAX_T);

    var gx = Math.round(W * 0.54), gw = W - gx - 18, gy = 54, gh = H - gy - 26;
    placer.reserve(gx - 6, gy - 6, gw + 12, gh + 12);
    drawReadoutHUD(ctx, (scene && scene.hudLines) || [
      { text: 'Symmetric blocks around pivot add +2mr² to I while Δτ_net = 0 ⇒ smaller |α|!', color: INK.emerald }
    ], 12, 10, state, scene, W, H, placer);

    var hasBlk = addBlocks === 'yes';
    var wOsc = hasBlk ? 2.1 : 3.2;
    var rodAng = th0 * Math.cos(wOsc * u);

    var L = Math.min(W * 0.40, 240);
    var pivX = W * 0.22;
    var pivY = H * 0.52;
    var groundY = H - 30;
    var xLeft = pivX - 0.25 * L * Math.cos(rodAng);
    var yLeft = pivY - 0.25 * L * Math.sin(rodAng);

    ctx.save();
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = INK.ink;
    ctx.fillRect(28, groundY, W * 0.44, 10);
    ctx.strokeRect(28, groundY, W * 0.44, 10);
    drawSpring(ctx, xLeft, groundY, xLeft, yLeft, 7, 6, INK.ochre);

    ctx.save();
    ctx.translate(xLeft, yLeft);
    ctx.rotate(rodAng);
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = INK.ink;
    ctx.lineWidth = 2.2;
    roundRect(ctx, 0, -6, L, 12, 3);
    ctx.fill();
    ctx.stroke();

    if (hasBlk) {
      // Equal masses placed symmetrically at ±0.20 L from pivot (pivot sits at 0.25 L)
      [0.05 * L, 0.45 * L].forEach(function (bx) {
        ctx.fillStyle = INK.blueFill;
        ctx.fillRect(bx - 10, -20, 20, 14);
        ctx.strokeRect(bx - 10, -20, 20, 14);
      });
    }
    ctx.restore();
    drawPivotDot(ctx, pivX, pivY, 5);
    ctx.restore();

    placer.place(ctx, hasBlk ? 'Board + 2m (Larger I)' : 'Board Only (Base I)', pivX + L * 0.35, pivY - 26, {
      color: hasBlk ? INK.blue : INK.ink, size: 10
    });

    // Right synchronized |α(t)| curve comparing Board Only vs +2 Blocks
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#cbd5e1';
    roundRect(ctx, gx, gy, gw, gh, 8);
    ctx.fill();
    ctx.stroke();
    var pL = gx + 28, pR = gx + gw - 14, pT = gy + 26, pB = gy + gh - 20;
    ctx.strokeStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(pL, pT); ctx.lineTo(pL, pB); ctx.lineTo(pR, pB);
    ctx.stroke();

    // Baseline Board Only dashed
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    for (var j = 0; j <= 40; j++) {
      var fj = j / 40, tj = fj * MAX_T;
      var amp0 = Math.abs(Math.cos(3.2 * tj));
      var px0 = lerp(pL, pR, fj), py0 = lerp(pB, pT, amp0 * 0.85);
      if (j === 0) ctx.moveTo(px0, py0); else ctx.lineTo(px0, py0);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Active |α(t)|
    var relScale = hasBlk ? 0.50 : 0.85;
    ctx.strokeStyle = hasBlk ? INK.blue : INK.red;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (var k = 0; k <= 40; k++) {
      var fk = k / 40, tk = fk * MAX_T;
      var amp = Math.abs(Math.cos(wOsc * tk));
      var pxk = lerp(pL, pR, fk), pyk = lerp(pB, pT, amp * relScale);
      if (k === 0) ctx.moveTo(pxk, pyk); else ctx.lineTo(pxk, pyk);
    }
    ctx.stroke();

    ctx.fillStyle = INK.red;
    ctx.beginPath();
    ctx.arc(lerp(pL, pR, u / MAX_T), lerp(pB, pT, Math.abs(Math.cos(wOsc * u)) * relScale), 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawMathLabel(ctx, isOut ? '|α(t)|: Symmetric +2m drops peak α₀' : 'Live Angular Acceleration |α(t)|', gx + 12, gy + 14, {
      align: 'left', size: 10, W: W, H: H
    });
  }

  // ============================================================================
  // LAB 12: Multi-Force 2D Bodies (Hex Fans, Corner Block, Disk Pivots, Supports, Rod Pivot)
  // ============================================================================
  function renderMultiForceBody(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var subMode = p.subMode || scene.defaultMode || 'hex_fans';
    var fRatio = clamp(Number(p.fRatio != null ? p.fRatio : 1.5), 0.5, 2.5);
    var pushY = clamp(Number(p.pushY != null ? p.pushY : 0.65), 0.25, 0.95);
    var pivotIdx = p.pivotChoice || 'B';
    var loadX = clamp(Number(p.loadX != null ? p.loadX : 0.72), 0.20, 0.85);
    var u = clamp(simTime, 0, MAX_T);

    var gx = Math.round(W * 0.55), gw = W - gx - 18, gy = 54, gh = H - gy - 26;
    placer.reserve(gx - 6, gy - 6, gw + 12, gh + 12);

    drawReadoutHUD(ctx, (scene && scene.hudLines) || [
      { text: 'Compare lever arms r_⊥ and net torque across multi-force points', color: INK.emerald }
    ], 12, 10, state, scene, W, H, placer);

    if (subMode === 'hex_fans') {
      var cxH = W * 0.25, cyH = H * 0.57, rH = Math.min(68, H * 0.22);
      var tauHex = 1.0 + fRatio;
      var thH = 0.22 * tauHex * u * u;
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (var i = 0; i < 6; i++) {
        var ang = thH + (i * Math.PI) / 3;
        var vx = cxH + rH * Math.cos(ang), vy = cyH + rH * Math.sin(ang);
        if (i === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawPivotDot(ctx, cxH, cyH, 4.5);
      ctx.restore();
      placer.reserve(cxH - rH, cyH - rH, rH * 2, rH * 2);

      // Opposite-edge CW couple fans!
      drawArrow(ctx, cxH - 18, cyH - rH + 4, cxH + 18 + fRatio * 10, cyH - rH + 4, INK.red, 'F₁ (Top)', { head: 6.5, W: W, H: H, placer: placer });
      drawArrow(ctx, cxH + 18, cyH + rH - 4, cxH - 18, cyH + rH - 4, INK.blue, 'F₀ (Bottom)', { head: 6.5, W: W, H: H, placer: placer });

      // Right plot τ_net(F1) showing positive nonzero y-intercept!
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      roundRect(ctx, gx, gy, gw, gh, 8);
      ctx.fill();
      ctx.stroke();
      var xL = gx + 30, xR = gx + gw - 16, yT = gy + 26, yB = gy + gh - 20;
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(xL, yT); ctx.lineTo(xL, yB); ctx.lineTo(xR, yB);
      ctx.stroke();
      var yInt = lerp(yB, yT, 0.35);
      ctx.strokeStyle = INK.emerald;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(xL, yInt);
      ctx.lineTo(xR, lerp(yB, yT, 0.90));
      ctx.stroke();
      var dotF = lerp(xL, xR, (fRatio - 0.5) / 2.0);
      ctx.fillStyle = INK.red;
      ctx.beginPath();
      ctx.arc(dotF, lerp(yInt, lerp(yB, yT, 0.90), (fRatio - 0.5) / 2.0), 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawMathLabel(ctx, isOut ? 'τ_net = r_⊥·(F₀ + F₁) > 0 at F₁ = 0!' : 'Net Torque vs. Top Fan F₁', gx + 12, gy + 14, { align: 'left', size: 10, W: W, H: H });
    } else if (subMode === 'corner_block') {
      var tblY = H - 36;
      var bwBlk = Math.min(72, W * 0.11), bhBlk = Math.min(96, H * 0.33);
      var xEdge = W * 0.33;
      var xLeftB = xEdge - bwBlk;
      ctx.save();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      ctx.fillRect(36, tblY, xEdge - 36, 12);
      ctx.strokeRect(36, tblY, xEdge - 36, 12);
      ctx.fillStyle = INK.blueFill;
      ctx.fillRect(xLeftB, tblY - bhBlk, bwBlk, bhBlk);
      ctx.strokeRect(xLeftB, tblY - bhBlk, bwBlk, bhBlk);
      drawPivotDot(ctx, xEdge, tblY, 5);
      ctx.restore();
      placer.reserve(xLeftB, tblY - bhBlk, bwBlk + 4, bhBlk + 4);

      var yPush = tblY - pushY * bhBlk;
      drawArrow(ctx, xLeftB - 36, yPush, xLeftB, yPush, INK.red, 'F', { head: 7, W: W, H: H, placer: placer });
      drawArrow(ctx, xLeftB + bwBlk * 0.5, tblY - bhBlk * 0.5, xLeftB + bwBlk * 0.5, tblY - bhBlk * 0.5 + 32, INK.blue, 'm·g', { head: 6.5, W: W, H: H, placer: placer });

      var reqF = clamp(0.32 / pushY, 0.25, 1.0);
      drawGaugeBox(ctx, gx, gy, gw, gh, isOut ? 'Push Lever Arm y (Vertical)' : 'Push Height y', pushY, INK.emerald, 'Tipping Force Needed F', reqF, INK.red, W, H);
    } else if (subMode === 'disk_pivots') {
      var cxD = W * 0.26, cyD = H * 0.56, rD = Math.min(68, H * 0.23);
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cxD, cyD, rD, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Horizontal force F applied at right edge + extended dashed line of action
      var clipD = clipLineToBox(cxD - 180, cyD, cxD + 180, cyD, 24, 44, W * 0.51, H - 20);
      if (clipD) {
        ctx.strokeStyle = 'rgba(229, 72, 47, 0.45)';
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(clipD.x1, clipD.y1); ctx.lineTo(clipD.x2, clipD.y2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      var pivMap = {
        A: { x: cxD - rD * 0.70, y: cyD - rD * 0.70 },
        B: { x: cxD, y: cyD + rD },
        C: { x: cxD, y: cyD - rD * 0.70 }
      };
      var actP = pivMap[pivotIdx] || pivMap.B;
      ctx.strokeStyle = INK.emerald;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(actP.x, actP.y);
      ctx.lineTo(actP.x, cyD);
      ctx.stroke();
      ctx.setLineDash([]);
      drawPivotDot(ctx, actP.x, actP.y, 5);
      ctx.restore();
      placer.reserve(actP.x - 8, actP.y - 8, 16, 16);
      placer.place(ctx, 'Pivot ' + pivotIdx, actP.x, actP.y, { prefDx: -30, prefDy: actP.y > cyD ? 18 : -16, color: INK.ink, size: 10 });
      placer.place(ctx, 'r_⊥', actP.x, (actP.y + cyD) / 2, { prefDx: 20, prefDy: 0, color: INK.emerald, size: 10.5 });
      drawArrow(ctx, cxD + rD, cyD, cxD + rD + 36, cyD, INK.red, 'F', { head: 7, W: W, H: H, placer: placer });

      var levFrac = Math.abs(actP.y - cyD) / rD;
      drawGaugeBox(ctx, gx, gy, gw, gh, 'Perpendicular Lever Arm r_⊥', levFrac, INK.emerald, 'Torque Magnitude |τ|', levFrac, INK.blue, W, H);
    } else if (subMode === 'two_supports') {
      var bLen = Math.min(W * 0.40, 240);
      var xL = W * 0.08, xR = xL + bLen, yB = H * 0.54;
      var pivRatio = loadX;
      var blkX = lerp(xL + 16, xR - 16, pivRatio);

      ctx.save();
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      roundRect(ctx, xL, yB - 7, bLen, 14, 3);
      ctx.fill();
      ctx.stroke();

      // Supports at left edge & right edge
      [xL + 8, xR - 8].forEach(function (sx) {
        ctx.beginPath();
        ctx.moveTo(sx, yB + 7);
        ctx.lineTo(sx - 8, yB + 24);
        ctx.lineTo(sx + 8, yB + 24);
        ctx.closePath();
        ctx.fillStyle = INK.track;
        ctx.fill();
      });

      ctx.fillStyle = INK.ochreFill;
      ctx.fillRect(blkX - 13, yB - 31, 26, 24);
      ctx.strokeRect(blkX - 13, yB - 31, 26, 24);
      ctx.restore();
      placer.reserve(blkX - 14, yB - 33, 28, 26);

      var fracR = 0.2 + 0.65 * pivRatio;
      var fracL = 0.85 - 0.65 * pivRatio;
      drawArrow(ctx, xL + 8, yB + 24, xL + 8, yB + 24 - 16 - fracL * 24, INK.blue, 'F_L', { head: 6.5, W: W, H: H, placer: placer });
      drawArrow(ctx, xR - 8, yB + 24, xR - 8, yB + 24 - 16 - fracR * 24, INK.red, 'F_R', { head: 6.5, W: W, H: H, placer: placer });

      drawGaugeBox(ctx, gx, gy, gw, gh, 'Left Support Normal Force F_L', fracL, INK.blue, 'Right Support Normal Force F_R', fracR, INK.red, W, H);
    } else {
      // rod_forces: Top-view rod with movable pivot (L/2 vs L/3 vs Free) + constant end force F0 (APPC PC Q11, APP1 5.6 Q5, APPC 5.6 Q5)
      var rLen = Math.min(W * 0.34, H * 0.46, 195);
      var pivFracR = pivotIdx === 'A' ? 0.50 : (pivotIdx === 'B' ? 0.33 : 0.67);
      var pivXR = W * 0.26;
      var pivYR = H * 0.52;
      var rLever = 1 - pivFracR;
      var iNorm = 1 / 12 + (0.5 - pivFracR) * (0.5 - pivFracR);
      var alphaR = (rLever * fRatio) / iNorm;
      var thR = -Math.min(0.45, 0.03 * alphaR * u * u);
      var cosR = Math.cos(thR), sinR = Math.sin(thR);

      ctx.save();
      ctx.translate(pivXR, pivYR);
      ctx.rotate(thR);
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = INK.ink;
      roundRect(ctx, -pivFracR * rLen, -7, rLen, 14, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawPivotDot(ctx, pivXR, pivYR, 5);
      placer.reserve(pivXR - 8, pivYR - 8, 16, 16);

      var endX = pivXR + rLever * rLen * cosR;
      var endY = pivYR + rLever * rLen * sinR;
      drawArrow(ctx, endX, endY, endX + sinR * 30, endY - cosR * 30, INK.red, 'F₀', { head: 7, W: W, H: H, placer: placer });
      if (state.showVectors) {
        drawArrow(ctx, pivXR, pivYR, pivXR - sinR * 22, pivYR + cosR * 22, INK.purple, 'F_pivot', { head: 6, W: W, H: H, placer: placer });
      }
      drawGaugeBox(ctx, gx, gy, gw, gh, isOut ? 'Lever Arm r = ' + rLever.toFixed(2) + 'L | I = I_cm + Md²' : 'Shifted Pivot Inertia I(d)', clamp(iNorm * 3.5, 0.1, 1), INK.red, 'Angular Accel α = τ / I', clamp(alphaR / 6.0, 0.1, 1), INK.blue, W, H);
    }
  }

  // ============================================================================
  // LAB 13: 3D & Multi-Body Rotational Inertia Showcase (10 Question-Matched Modes)
  // ============================================================================
  function renderInertia3DCompare(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var subMode = p.subMode || (scene && scene.defaultMode) || 'barbell_axis';
    var axisChoice = p.axisChoice || 'A';
    var armAngleDeg = clamp(Number(p.armAngleDeg != null ? p.armAngleDeg : 120), 60, 180);
    var omegaIn = clamp(Number(p.omega != null ? p.omega : 2.0), 0.5, 4.0);
    var u = clamp(simTime, 0, MAX_T);

    var gx = Math.round(W * 0.55), gw = W - gx - 18, gy = 54, gh = H - gy - 26;
    placer.reserve(gx - 6, gy - 6, gw + 12, gh + 12);
    drawReadoutHUD(ctx, (scene && scene.hudLines) || [
      { text: 'Compare radial mass distribution r² relative to chosen axis', color: INK.emerald }
    ], 12, 10, state, scene, W, H, placer);

    var cx = W * 0.27, cy = H * 0.56;
    var iRel = 0.5;
    var aRel = 0.5;
    var lblTop = 'Rotational Inertia I';
    var lblBot = 'Angular Response α = τ / I';

    if (subMode === 'barbell_axis') {
      // APP1 5.4 Q9 FIX: Massless rod length L with 2 spheres m -> I_center = ½mL², I_end = mL² = 2·I_cm!
      var halfL = Math.min(84, W * 0.14);
      var atEnd = axisChoice === 'B';
      iRel = atEnd ? 1.0 : 0.5;
      var kRot = iRel * (omegaIn / 4) * (omegaIn / 4);
      var thB = -omegaIn * u * 0.9;
      var axX = atEnd ? cx - halfL * 0.45 : cx;
      var rS1 = atEnd ? 0 : -halfL;
      var rS2 = atEnd ? 2 * halfL * 0.72 : halfL;

      ctx.save();
      ctx.strokeStyle = INK.track;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(axX + rS1 * Math.cos(thB), cy + rS1 * Math.sin(thB));
      ctx.lineTo(axX + rS2 * Math.cos(thB), cy + rS2 * Math.sin(thB));
      ctx.stroke();
      [rS1, rS2].forEach(function (rr) {
        var sx = axX + rr * Math.cos(thB), sy = cy + rr * Math.sin(thB);
        ctx.fillStyle = INK.blueFill;
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        placer.reserve(sx - 12, sy - 12, 24, 24);
      });
      drawPivotDot(ctx, axX, cy, 5);
      ctx.restore();
      drawCurvedSpinArc(ctx, axX, cy, 32, -Math.PI * 0.7, true, INK.blue, 'ω=' + omegaIn.toFixed(1), W, H, placer);
      lblTop = isOut ? (atEnd ? 'End Axis: I = m·L² (2·I_cm)' : 'Center Axis: I = ½·m·L²') : 'Selected Axis Inertia I';
      aRel = kRot;
      lblBot = isOut ? 'Rotational KE: K = ½·I·ω²' : 'Spin Speed ω Scale';
    } else if (subMode === 'cyl_axes') {
      // APP1 5.4 Q3: Long cylinder with 4 axes (A=End Perp, B=Center Perp, C=Edge Long, D=Center Long)
      var cLen = Math.min(180, W * 0.25), cRad = 18;
      var mapCyl = {
        A: { i: 1.0, nm: isOut ? 'Axis 1: End Perp (⅓ML²)' : 'Axis 1: End Perpendicular' },
        B: { i: 0.35, nm: isOut ? 'Axis 2: CM Perp (1/12 ML²)' : 'Axis 2: Center Perpendicular' },
        C: { i: 0.22, nm: 'Axis 3: Rim Longitudinal' },
        D: { i: 0.12, nm: isOut ? 'Axis 4: Center Long (½MR²)' : 'Axis 4: Center Longitudinal' }
      };
      var mc = mapCyl[axisChoice] || mapCyl.A;
      iRel = mc.i;
      aRel = clamp(0.18 / iRel, 0.12, 1.0);
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      roundRect(ctx, cx - cLen / 2, cy - cRad, cLen, cRad * 2, 10);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = INK.red;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      if (axisChoice === 'A') {
        ctx.moveTo(cx - cLen / 2 + 8, cy - 64); ctx.lineTo(cx - cLen / 2 + 8, cy + 64);
      } else if (axisChoice === 'B') {
        ctx.moveTo(cx, cy - 64); ctx.lineTo(cx, cy + 64);
      } else if (axisChoice === 'C') {
        ctx.moveTo(cx - cLen / 2 - 14, cy - cRad); ctx.lineTo(cx + cLen / 2 + 14, cy - cRad);
      } else {
        ctx.moveTo(cx - cLen / 2 - 14, cy); ctx.lineTo(cx + cLen / 2 + 14, cy);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      lblTop = mc.nm;
    } else if (subMode === 'rect_frame') {
      // APP1 5.4 Q5: 4-sphere rectangular frame flipping 90° (Tall narrow vs Wide)
      var wide = axisChoice === 'B';
      var rw = wide ? 88 : 44, rh = wide ? 44 : 88;
      iRel = wide ? 1.0 : 0.25;
      aRel = wide ? 0.25 : 1.0;
      ctx.save();
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, cy - 72); ctx.lineTo(cx, cy + 72);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeRect(cx - rw, cy - rh * 0.72, rw * 2, rh * 1.44);
      [[-rw, -rh * 0.72], [rw, -rh * 0.72], [-rw, rh * 0.72], [rw, rh * 0.72]].forEach(function (pt) {
        ctx.fillStyle = INK.blueFill;
        ctx.beginPath();
        ctx.arc(cx + pt[0], cy + pt[1], 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
      lblTop = isOut ? (wide ? 'Wide Frame (r = 2a ⇒ 4× I)' : 'Tall Frame (r = a ⇒ Base I)') : (wide ? 'Wide Horizontal Span' : 'Tall Vertical Span');
    } else if (subMode === 'rod_disk') {
      // APP1 5.4 Q7: Equal-mass tall narrow rod atop wide flat disk
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      // Wide disk at bottom
      ctx.beginPath();
      ctx.ellipse(cx, cy + 34, 78, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Narrow vertical rod atop disk
      roundRect(ctx, cx - 10, cy - 66, 20, 100, 4);
      ctx.fillStyle = INK.redFill;
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = INK.emerald;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, cy - 82); ctx.lineTo(cx, cy + 56);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      iRel = axisChoice === 'A' ? 0.90 : 0.14;
      aRel = 1 - iRel * 0.8;
      lblTop = isOut ? (axisChoice === 'A' ? 'Wide Disk Contribution (½MR²)' : 'Narrow Rod Contribution (Small r²)') : (axisChoice === 'A' ? 'Wide Flat Disk Radius' : 'Narrow Vertical Rod Radius');
    } else if (subMode === 'stacked_disks') {
      var nDisks = axisChoice === 'B' ? 2 : 1;
      var radS = Math.min(62, H * 0.21);
      iRel = nDisks === 2 ? 0.95 : 0.475;
      aRel = nDisks === 2 ? 0.475 : 0.95;
      var thS = -0.5 * aRel * u * u * 2.2;
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, radS, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (nDisks === 2) {
        ctx.beginPath();
        ctx.arc(cx + 8, cy - 6, radS * 0.94, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + radS * Math.cos(thS), cy + radS * Math.sin(thS));
      ctx.stroke();
      drawPivotDot(ctx, cx, cy, 5);
      ctx.restore();
      drawArrow(ctx, cx + radS, cy, cx + radS, cy - 36, INK.red, 'F (Same)', { head: 7, W: W, H: H, placer: placer });
      lblTop = nDisks === 2 ? '2 Stacked Disks (2·I)' : '1 Single Disk (I)';
    } else if (subMode === 'asym_dumbbell') {
      // APP1 5.6 Q2: Asymmetric m and 3m rod with shiftable axis A (-d from CM), B (CM), C (+d from CM)
      var dL = Math.min(180, W * 0.26);
      var x3m = cx - dL * 0.35, xm = cx + dL * 0.55, xCm = cx - dL * 0.125;
      var axMap = { A: xCm - 32, B: xCm, C: xCm + 32 };
      var axX = axMap[axisChoice] || xCm;
      iRel = axisChoice === 'B' ? 0.45 : 0.88;
      aRel = axisChoice === 'B' ? 0.92 : 0.48;
      ctx.save();
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(x3m, cy); ctx.lineTo(xm, cy);
      ctx.stroke();
      ctx.fillStyle = INK.redFill;
      ctx.beginPath(); ctx.arc(x3m, cy, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK.blueFill;
      ctx.beginPath(); ctx.arc(xm, cy, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = INK.emerald;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(axX, cy - 56); ctx.lineTo(axX, cy + 56); ctx.stroke();
      ctx.setLineDash([]);
      drawPivotDot(ctx, axX, cy, 4.5);
      ctx.restore();
      placer.place(ctx, '3m', x3m, cy - 22, { color: INK.red, size: 10 });
      placer.place(ctx, 'm', xm, cy - 16, { color: INK.blue, size: 10 });
      lblTop = isOut ? (axisChoice === 'B' ? 'Axis B (CM): Minimum I_B' : 'Shifted ±d: I_A = I_C = I_cm + 4md²') : (axisChoice === 'B' ? 'Axis Through Center of Mass (B)' : 'Axis Shifted by ±d From CM');
    } else if (subMode === 'nonuniform_rod') {
      // APPC 5.4 Q6: Left-pivoted tapered density rods λA (heavy left), λB (uniform), λC (heavy far right)
      var rLenN = Math.min(200, W * 0.28);
      var xN = cx - rLenN * 0.45;
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      if (axisChoice === 'A') {
        ctx.moveTo(xN, cy - 18); ctx.lineTo(xN + rLenN, cy - 4); ctx.lineTo(xN + rLenN, cy + 4); ctx.lineTo(xN, cy + 18);
        iRel = 0.25; aRel = 0.92; lblTop = isOut ? 'λ_A (Mass Near Pivot ⇒ Small I)' : 'Profile λ_A (Heavier Near Pivot)';
      } else if (axisChoice === 'B') {
        ctx.rect(xN, cy - 10, rLenN, 20);
        iRel = 0.55; aRel = 0.55; lblTop = isOut ? 'λ_B (Uniform Density ⇒ Mid I)' : 'Profile λ_B (Uniform Density)';
      } else {
        ctx.moveTo(xN, cy - 4); ctx.lineTo(xN + rLenN, cy - 18); ctx.lineTo(xN + rLenN, cy + 18); ctx.lineTo(xN, cy + 4);
        iRel = 0.95; aRel = 0.28; lblTop = isOut ? 'λ_C (Mass Far From Pivot ⇒ Max I)' : 'Profile λ_C (Heavier Near Far End)';
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawPivotDot(ctx, xN, cy, 5);
      ctx.restore();
    } else if (subMode === 'plate_2d') {
      // APPC 5.4 Q7: 2D narrow rectangular plate with movable pin P1 (Center), P2 (Corner), P3 (Mid-edge)
      var pw = 130, ph = 66;
      var pins = { A: { x: 0, y: 0, i: 0.25, nm: 'Center P₁ (d=0)' }, B: { x: pw / 2, y: -ph / 2, i: 0.95, nm: 'Corner P₂ (Max d)' }, C: { x: pw / 2, y: 0, i: 0.62, nm: 'Mid-Edge P₃ (Mid d)' } };
      var sel = pins[axisChoice] || pins.B;
      iRel = sel.i; aRel = 1 - iRel * 0.7;
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.fillRect(cx - pw / 2, cy - ph / 2, pw, ph);
      ctx.strokeRect(cx - pw / 2, cy - ph / 2, pw, ph);
      ctx.strokeStyle = INK.emerald;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + sel.x, cy + sel.y); ctx.stroke();
      ctx.setLineDash([]);
      drawPivotDot(ctx, cx + sel.x, cy + sel.y, 5);
      ctx.restore();
      lblTop = sel.nm;
    } else if (subMode === 'three_disks') {
      // APPC 5.4 Q8: Three equal-mass disks (r0, 2r0, 4r0) with shifted axes (3r0, 2r0, 0)
      var dSpecs = [
        { x: W * 0.11, r: 16, d: 30, col: INK.blueFill, lbl: isOut ? 'I_A (9.5Mr²)' : 'Disk A (r₀, d=3r₀)' },
        { x: W * 0.27, r: 24, d: 24, col: INK.emeraldFill, lbl: isOut ? 'I_B (6Mr²)' : 'Disk B (2r₀, d=2r₀)' },
        { x: W * 0.43, r: 34, d: 0, col: INK.redFill, lbl: isOut ? 'I_C (8Mr²)' : 'Disk C (4r₀, d=0)' }
      ];
      dSpecs.forEach(function (ds) {
        ctx.save();
        ctx.fillStyle = ds.col;
        ctx.strokeStyle = INK.ink;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ds.x, cy, ds.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawPivotDot(ctx, ds.x + ds.d, cy, 4);
        ctx.restore();
        drawMathLabel(ctx, ds.lbl, ds.x, cy + 48, { size: 9.5, W: W, H: H });
      });
      iRel = axisChoice === 'A' ? 0.95 : (axisChoice === 'B' ? 0.60 : 0.80);
      aRel = 1 - iRel * 0.6;
      lblTop = isOut ? 'Parallel-Axis Comparison: ½MR² + Md²' : 'Comparing Equal-Mass Disks & Axis Offsets';
    } else {
      // angle_rotor (APPC 5.4 Q9): 2-sphere rotor with tunable angle φ -> I depends only on r², NOT φ!
      var radR = Math.min(72, H * 0.23);
      var phiRad = (armAngleDeg * Math.PI) / 180;
      ctx.save();
      ctx.strokeStyle = INK.track;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx + radR, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + radR * Math.cos(phiRad), cy - radR * Math.sin(phiRad));
      ctx.stroke();
      [[radR, 0], [radR * Math.cos(phiRad), -radR * Math.sin(phiRad)]].forEach(function (pt) {
        ctx.fillStyle = INK.blueFill;
        ctx.strokeStyle = INK.ink;
        ctx.beginPath(); ctx.arc(cx + pt[0], cy + pt[1], 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      drawPivotDot(ctx, cx, cy, 5);
      ctx.restore();
      iRel = 0.65;
      aRel = 0.65;
      lblTop = isOut ? 'I = Σ m·r² (UNCHANGED by arm angle φ!)' : 'Arm Angle φ (' + armAngleDeg + '°)';
    }

    drawGaugeBox(ctx, gx, gy, gw, gh, lblTop, iRel, INK.red, lblBot, aRel, INK.blue, W, H);
  }

  // ============================================================================
  // LAB 14: Driven Rotation (Axle Pull, Const-α Pole, Trapezoidal τ(t), Contacting Pulleys)
  // ============================================================================
  function renderDrivenRotation(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var subMode = p.subMode || (scene && scene.defaultMode) || 'axle_pull';
    var rScale = clamp(Number(p.axleR != null ? p.axleR : 1.0), 0.5, 1.8);
    var u = clamp(simTime, 0, MAX_T);
    var uN = u / MAX_T;

    var gx = Math.round(W * 0.54), gw = W - gx - 18, gy = 52, gh = H - gy - 26;
    placer.reserve(gx - 6, gy - 6, gw + 12, gh + 12);
    drawReadoutHUD(ctx, (scene && scene.hudLines) || [
      { text: 'Compare external drive torque, angular velocity & rotational inertia', color: INK.emerald }
    ], 12, 10, state, scene, W, H, placer);

    var cx = W * 0.25, cy = H * 0.56;

    if (subMode === 'axle_pull') {
      // APP1 5.1 Q7: Horizontal disk with variable central axle pulled horizontally at v = ωr
      var R_out = Math.min(68, H * 0.23);
      var R_ax = clamp(18 * rScale, 10, 34);
      var wAx = 2.0; // constant target ω
      var vNeed = wAx * rScale;
      var th = -wAx * u;
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, R_out, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK.ochreFill;
      ctx.beginPath(); ctx.arc(cx, cy, R_ax, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R_out * Math.cos(th), cy + R_out * Math.sin(th)); ctx.stroke();
      drawPivotDot(ctx, cx, cy, 4);
      ctx.restore();
      drawArrow(ctx, cx, cy + R_ax, cx + 60, cy + R_ax, INK.red, 'v_pull', { head: 7, W: W, H: H, placer: placer });
      drawGaugeBox(ctx, gx, gy, gw, gh, 'Target Disk Spin Rate ω (Fixed)', 0.55, INK.emerald, isOut ? 'Required Pull Speed v = ω·r' : 'Required String Speed v', vNeed / 3.6, INK.red, W, H);
    } else if (subMode === 'const_alpha_pole') {
      // APP1 5.6 Q4: Motor drives pole at CONSTANT α while blocks slide outward -> I(t) & Force F(t) MUST RISE!
      var halfL = Math.min(82, W * 0.14);
      var rBlk = lerp(0.25, 0.95, uN);
      var thC = -0.5 * 1.4 * u * u;
      ctx.save();
      ctx.strokeStyle = INK.track;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - halfL * Math.cos(thC), cy - halfL * Math.sin(thC));
      ctx.lineTo(cx + halfL * Math.cos(thC), cy + halfL * Math.sin(thC));
      ctx.stroke();
      [-rBlk, rBlk].forEach(function (sf) {
        var bx = cx + sf * halfL * Math.cos(thC), by = cy + sf * halfL * Math.sin(thC);
        ctx.fillStyle = INK.redFill;
        ctx.strokeStyle = INK.ink;
        ctx.fillRect(bx - 9, by - 9, 18, 18);
        ctx.strokeRect(bx - 9, by - 9, 18, 18);
      });
      drawPivotDot(ctx, cx, cy, 5);
      ctx.restore();
      drawCurvedSpinArc(ctx, cx, cy, halfL * 0.45 + 14, -Math.PI * 0.7, true, INK.blue, 'const α', W, H, placer);
      drawGaugeBox(ctx, gx, gy, gw, gh, 'Rising System Inertia I(t)', 0.25 + 0.75 * rBlk * rBlk, INK.red, isOut ? 'Motor Pull Needed F(t) ∝ I(t)·α' : 'Required Motor Drive Torque τ(t)', 0.25 + 0.75 * rBlk * rBlk, INK.emerald, W, H);
    } else if (subMode === 'trapezoid_tau') {
      // APPC 5.5 Q9: Disk driven by trapezoidal τ(t) profile -> ω constant ONLY where τ = 0
      var thT = u < 1.2 ? -0.8 * u * u : (-0.8 * 1.44 - 1.92 * (u - 1.2));
      var radD = Math.min(62, H * 0.21);
      ctx.save();
      ctx.fillStyle = INK.blueFill;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, cy, radD, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + radD * Math.cos(thT), cy + radD * Math.sin(thT)); ctx.stroke();
      drawPivotDot(ctx, cx, cy, 4.5);
      ctx.restore();
      drawCurvedSpinArc(ctx, cx, cy, radD + 10, -Math.PI * 0.7, true, u > 2.4 ? INK.emerald : INK.red, u > 2.4 ? 'τ = 0 (const ω)' : 'τ ≠ 0', W, H, placer);

      // Right dual chart τ(t) + ω(t)
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      roundRect(ctx, gx, gy, gw, gh, 8);
      ctx.fill();
      ctx.stroke();
      var x0 = gx + 28, x1 = gx + gw - 16, yT = gy + 26, yB = gy + gh - 20;
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath(); ctx.moveTo(x0, yT); ctx.lineTo(x0, yB); ctx.lineTo(x1, yB); ctx.stroke();
      // Trapezoidal torque τ(t) in red
      ctx.strokeStyle = INK.red;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0, yB);
      ctx.lineTo(lerp(x0, x1, 0.25), lerp(yB, yT, 0.75));
      ctx.lineTo(lerp(x0, x1, 0.55), lerp(yB, yT, 0.75));
      ctx.lineTo(lerp(x0, x1, 0.75), yB);
      ctx.lineTo(x1, yB);
      ctx.stroke();
      // ω(t) curve in blue (rises while τ>0, flat only when τ=0!)
      ctx.strokeStyle = INK.blue;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x0, yB);
      ctx.lineTo(lerp(x0, x1, 0.75), lerp(yB, yT, 0.88));
      ctx.lineTo(x1, lerp(yB, yT, 0.88));
      ctx.stroke();
      ctx.restore();
      drawMathLabel(ctx, isOut ? 'ω(t) (Blue) stays flat ONLY when τ(t) (Red) = 0' : 'Applied Torque τ(t) & Resulting ω(t)', gx + 12, gy + 14, { align: 'left', size: 9.5, W: W, H: H });
    } else {
      // contact_pulleys (APPC 5.6 Q7): Two contacting no-slip pulleys with string force F1 on Pulley 1
      var r1 = clamp(32 * rScale, 22, 44), r2 = 24;
      var x1 = W * 0.21, x2 = x1 + r1 + r2 + 2;
      var al1 = 1.6 / Math.max(0.5, rScale);
      var al2 = al1 * (r1 / r2);
      var th1 = -0.5 * al1 * u * u, th2 = 0.5 * al2 * u * u;
      ctx.save();
      [
        { x: x1, r: r1, th: th1, col: INK.blueFill, nm: 'Pulley 1' },
        { x: x2, r: r2, th: th2, col: INK.redFill, nm: 'Pulley 2' }
      ].forEach(function (pl) {
        ctx.fillStyle = pl.col; ctx.strokeStyle = INK.ink; ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.arc(pl.x, cy, pl.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(pl.x, cy); ctx.lineTo(pl.x + pl.r * Math.cos(pl.th), cy + pl.r * Math.sin(pl.th)); ctx.stroke();
        drawPivotDot(ctx, pl.x, cy, 4);
      });
      ctx.strokeStyle = INK.ink;
      ctx.beginPath(); ctx.moveTo(x1 - r1, cy); ctx.lineTo(x1 - r1, cy + r1 + 32); ctx.stroke();
      ctx.restore();
      drawArrow(ctx, x1 - r1, cy + r1 + 30, x1 - r1, cy + r1 + 52, INK.red, 'F₁', { head: 6.5, W: W, H: H, placer: placer });
      drawGaugeBox(ctx, gx, gy, gw, gh, 'Pulley 1 Angular Accel α₁', clamp(al1 / 3.2, 0.1, 1), INK.blue, 'Contact Pulley 2 Accel α₂ = (r₁/r₂)·α₁', clamp(al2 / 3.2, 0.1, 1), INK.red, W, H);
    }
  }

  // ============================================================================
  // LAB 15: Side-by-Side Spinning in Place vs Constant-ω Rolling Hoop (APP1 5.6 Q6)
  // ============================================================================
  function renderRollingVsSpin(ctx, W, H, scene, simTime, state) {
    var placer = createLabelPlacer(W, H, state);
    drawPaperGrid(ctx, W, H);
    drawStageBadge(ctx, W, state, placer);

    var p = state.params || {};
    var isOut = state.mode === 'outcome';
    var omega = clamp(Number(p.omega != null ? p.omega : 2.5), 1.0, 4.0);
    var u = clamp(simTime, 0, MAX_T);

    drawReadoutHUD(ctx, (scene && scene.hudLines) || [
      { text: 'Constant ω ⇒ α = 0 & a_cm = 0 ⇒ static friction f_s = 0 in BOTH!', color: INK.emerald }
    ], 12, 10, state, scene, W, H, placer);

    var groundY = H - 36;
    var rad = Math.min(42, H * 0.145);
    var xSpin = W * 0.24;
    var xRollStart = W * 0.56;
    var xRoll = clamp(xRollStart + (omega * rad * u * 0.35), xRollStart, W * 0.84);
    var thSpin = -omega * u;
    var thRoll = (xRoll - xRollStart) / rad;

    ctx.save();
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = INK.ink;
    ctx.fillRect(28, groundY, W - 56, 10);
    ctx.strokeRect(28, groundY, W - 56, 10);

    [
      { x: xSpin, th: thSpin, ccw: true, col: INK.blueFill, acc: INK.blue, title: 'Smooth Ice (Spin in Place)', sub: 'v_cm = 0, ω = const' },
      { x: xRoll, th: thRoll, ccw: false, col: INK.emeraldFill, acc: INK.emerald, title: 'Rough Floor (Rolling const ω)', sub: 'v_cm = ωR, α = 0 ⇒ f_s = 0!' }
    ].forEach(function (hp) {
      var hy = groundY - rad;
      ctx.fillStyle = hp.col;
      ctx.strokeStyle = INK.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(hp.x, hy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK.paper;
      ctx.beginPath(); ctx.arc(hp.x, hy, rad * 0.65, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hp.x + rad * 0.65 * Math.cos(hp.th), hy + rad * 0.65 * Math.sin(hp.th));
      ctx.lineTo(hp.x + rad * Math.cos(hp.th), hy + rad * Math.sin(hp.th)); ctx.stroke();

      placer.reserve(hp.x - rad, hy - rad, rad * 2, rad * 2);
      drawMathLabel(ctx, hp.title, hp.x, hy - rad - 30, { size: 10.5, color: INK.ink, W: W, H: H });
      drawMathLabel(ctx, isOut ? hp.sub : 'Constant ω Motion', hp.x, groundY + 22, { size: 10, color: hp.acc, W: W, H: H });

      if (state.showVectors) {
        drawArrow(ctx, hp.x - 10, hy, hp.x - 10, hy + 24, INK.red, 'F_g', {
          head: 6, W: W, H: H, placer: placer, labelX: hp.x - 26, labelY: hy + 22
        });
        drawArrow(ctx, hp.x + 10, groundY, hp.x + 10, groundY - 24, INK.blue, 'F_N', {
          head: 6, W: W, H: H, placer: placer, labelX: hp.x + 28, labelY: groundY - 20
        });
      }
      drawCurvedSpinArc(ctx, hp.x, hy, rad + 8, -Math.PI * 0.72, hp.ccw, hp.acc, 'ω', W, H, placer);
    });
    ctx.restore();
  }

  // Register all 9 specialized Unit 5 labs into core engine
  Anim.registerLabs({
    spinning_cone: {
      id: 'spinning_cone',
      render: renderSpinningCone,
      defaults: { heightFrac: 0.30, omega: 2.5 },
      controls: [
        { key: 'heightFrac', type: 'range', label: 'Bug Position', min: 0.15, max: 0.88, step: 0.05, unit: ' H' },
        { key: 'omega', type: 'range', label: 'Spin ω', min: 1.0, max: 4.0, step: 0.5, unit: ' rad/s' }
      ]
    },
    wall_cable_boom: {
      id: 'wall_cable_boom',
      render: renderWallCableBoom,
      defaults: { subMode: 'angled_horiz_cable', angleDeg: 40, attachFrac: 0.60, loadFrac: 0.75 },
      controls: [
        { key: 'subMode', type: 'pills', label: 'Rig', options: [{ v: 'angled_horiz_cable', l: 'Angled + Cable' }, { v: 'overhead_anchor', l: 'Overhead Rope' }, { v: 'diag_cable_load', l: 'Diag Cable + Load' }] },
        { key: 'angleDeg', type: 'range', label: 'Boom θ', min: 20, max: 65, step: 5, unit: '°', when: function (p) { return p.subMode === 'angled_horiz_cable'; } },
        { key: 'attachFrac', type: 'range', label: 'Rope Point', min: 0.35, max: 0.95, step: 0.05, unit: ' L', when: function (p) { return p.subMode !== 'angled_horiz_cable'; } },
        { key: 'loadFrac', type: 'range', label: 'Load Point', min: 0.25, max: 0.95, step: 0.05, unit: ' L', when: function (p) { return p.subMode === 'diag_cable_load'; } }
      ]
    },
    compound_pulley: {
      id: 'compound_pulley',
      render: renderCompoundPulley,
      defaults: { rInner: 0.50, fLeft: 1.50, fRight: 1.00, stringLen: 1.0 },
      controls: [
        { key: 'rInner', type: 'range', label: 'Inner r₁', min: 0.35, max: 0.70, step: 0.05, unit: ' R₂' },
        { key: 'fLeft', type: 'range', label: 'Left F_L', min: 0.5, max: 3.0, step: 0.25, unit: ' F₀' },
        { key: 'fRight', type: 'range', label: 'Right F_R', min: 0.5, max: 3.0, step: 0.25, unit: ' F₀' },
        { key: 'stringLen', type: 'range', label: 'Cord Length', min: 0.5, max: 1.5, step: 0.25, unit: ' L₀' }
      ]
    },
    physical_pendulum: {
      id: 'physical_pendulum',
      render: renderPhysicalPendulum,
      defaults: { subMode: 'top_bar', theta0Deg: 60 },
      controls: [
        { key: 'subMode', type: 'pills', label: 'Pivot', options: [{ v: 'top_bar', l: 'Top Swing Bar' }, { v: 'bottom_fall', l: 'Falling Rod' }, { v: 'bent_L', l: 'Bent L-Rod' }] },
        { key: 'theta0Deg', type: 'range', label: 'Release θ₀', min: 15, max: 65, step: 5, unit: '°' }
      ]
    },
    spring_board_osc: {
      id: 'spring_board_osc',
      render: renderSpringBoardOsc,
      defaults: { theta0Deg: 14, addBlocks: 'no' },
      controls: [
        { key: 'addBlocks', type: 'pills', label: 'Load', options: [{ v: 'no', l: 'Board Only' }, { v: 'yes', l: '+2 Symmetric m' }] },
        { key: 'theta0Deg', type: 'range', label: 'Push Angle θ₀', min: 8, max: 22, step: 2, unit: '°' }
      ]
    },
    multi_force_body: {
      id: 'multi_force_body',
      render: renderMultiForceBody,
      defaults: { subMode: 'hex_fans', fRatio: 1.5, pushY: 0.65, pivotChoice: 'B', loadX: 0.72 },
      controls: [
        { key: 'subMode', type: 'pills', label: 'Apparatus', options: [{ v: 'hex_fans', l: 'Hex Fans' }, { v: 'corner_block', l: 'Corner Block' }, { v: 'disk_pivots', l: 'Disk Pivots' }, { v: 'two_supports', l: '2-Support Beam' }, { v: 'rod_forces', l: 'Movable Pivot Rod' }] },
        { key: 'fRatio', type: 'range', label: 'Force F', min: 0.5, max: 2.5, step: 0.25, unit: ' F₀', when: function (p) { return p.subMode === 'hex_fans' || p.subMode === 'rod_forces'; } },
        { key: 'pushY', type: 'range', label: 'Push Height y', min: 0.25, max: 0.95, step: 0.05, unit: ' h', when: function (p) { return p.subMode === 'corner_block'; } },
        { key: 'pivotChoice', type: 'pills', label: 'Axis/Pivot', options: [{ v: 'A', l: 'A' }, { v: 'B', l: 'B' }, { v: 'C', l: 'C' }], when: function (p) { return p.subMode === 'disk_pivots' || p.subMode === 'rod_forces'; } },
        { key: 'loadX', type: 'range', label: 'Load Pos', min: 0.20, max: 0.85, step: 0.05, unit: ' L', when: function (p) { return p.subMode === 'two_supports'; } }
      ]
    },
    inertia_3d_compare: {
      id: 'inertia_3d_compare',
      render: renderInertia3DCompare,
      defaults: { subMode: 'barbell_axis', axisChoice: 'A', armAngleDeg: 120, omega: 2.0 },
      controls: [
        { key: 'subMode', type: 'pills', label: 'Shape', options: [{ v: 'barbell_axis', l: 'Barbell' }, { v: 'cyl_axes', l: 'Cylinder Axes' }, { v: 'rect_frame', l: '4-Mass Frame' }, { v: 'rod_disk', l: 'Rod+Disk' }, { v: 'stacked_disks', l: 'Stacked Disks' }, { v: 'asym_dumbbell', l: 'm-3m Rod' }, { v: 'nonuniform_rod', l: 'Tapered λ(x)' }, { v: 'plate_2d', l: '2D Plate' }, { v: 'three_disks', l: '3 Disks' }, { v: 'angle_rotor', l: 'Bent Rotor' }] },
        { key: 'axisChoice', type: 'pills', label: 'Config', options: [{ v: 'A', l: 'A' }, { v: 'B', l: 'B' }, { v: 'C', l: 'C' }, { v: 'D', l: 'D' }] },
        { key: 'omega', type: 'range', label: 'Spin ω', min: 0.5, max: 4.0, step: 0.5, unit: ' rad/s', when: function (p) { return p.subMode === 'barbell_axis'; } },
        { key: 'armAngleDeg', type: 'range', label: 'Arm Angle φ', min: 60, max: 180, step: 15, unit: '°', when: function (p) { return p.subMode === 'angle_rotor'; } }
      ]
    },
    driven_rotation: {
      id: 'driven_rotation',
      render: renderDrivenRotation,
      defaults: { subMode: 'axle_pull', axleR: 1.0 },
      controls: [
        { key: 'subMode', type: 'pills', label: 'Drive', options: [{ v: 'axle_pull', l: 'Axle Pull' }, { v: 'const_alpha_pole', l: 'Const-α Pole' }, { v: 'trapezoid_tau', l: 'τ(t) Profile' }, { v: 'contact_pulleys', l: '2 Contact Pulleys' }] },
        { key: 'axleR', type: 'range', label: 'Radius r', min: 0.5, max: 1.8, step: 0.1, unit: ' r₀', when: function (p) { return p.subMode === 'axle_pull' || p.subMode === 'contact_pulleys'; } }
      ]
    },
    rolling_vs_spin: {
      id: 'rolling_vs_spin',
      render: renderRollingVsSpin,
      defaults: { omega: 2.5 },
      controls: [
        { key: 'omega', type: 'range', label: 'Spin ω', min: 1.0, max: 4.0, step: 0.5, unit: ' rad/s' }
      ]
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
