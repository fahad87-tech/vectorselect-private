/**
 * Unit 5 Scene Pack — Torque & Rotational Dynamics (125 Scenes across 20 APP1 & APPC Assessments)
 * Registers into window.PhysicsSceneAnimator via registerUnitScenes().
 */
(function (global) {
  'use strict';
  var Anim = global.PhysicsSceneAnimator;
  if (!Anim || typeof Anim.registerUnitScenes !== 'function') return;
  var INK = Anim.INK;

  Anim.registerUnitScenes({
    // --- APP1 5.1: Connecting Linear & Rotational Motion (8 MCQs) ---
    app1_unit5_5_1_q1: {
      title: 'Falling Blocks & Unequal Pulley Radii', subtitle: 'APP1 5.1 • Q1',
      template: 'pulley_hanging_block', subtype: 'compare_pulleys', sameLinearAccel: true,
      hudLines: [
        { text: 'Both blocks fall together (same linear a)', color: INK.emerald },
        { text: 'Non-slipping cord: Delta s = R * Delta theta', color: INK.blue },
        { text: 'a = R * alpha => larger R_A has smaller alpha_A', color: INK.ink }
      ],
      setupHint: 'Pulley A has a larger radius than Pulley B, while both blocks fall with the same downward linear acceleration.',
      outcomeNote: 'Since both blocks move through the same linear distance s = R·θ (with a = R·α), larger-radius Pulley A has a SMALLER angular acceleration α!'
    },
    app1_unit5_5_1_q2: {
      title: 'Ball Rolling Without Slipping Down Ramp', subtitle: 'APP1 5.1 • Q2',
      template: 'belt_gears_rolling', subtype: 'ramp_ball',
      hudLines: [
        { text: 'Rolling without slipping: v_cm = omega * R', color: INK.emerald },
        { text: 'alpha = (v_f / R) / t = v_f / (R * t)', color: INK.blue }
      ],
      setupHint: 'A ball of radius R starts from rest at the top of the ramp and rolls without slipping to the bottom.',
      outcomeNote: 'Rolling without slipping ties linear speed v to ω·R, giving ω_f = v/R and angular acceleration α = v / (R·t).'
    },
    app1_unit5_5_1_q3: {
      title: 'Belt-Connected Wheels (R_2 = 2 R_1)', subtitle: 'APP1 5.1 • Q3',
      template: 'belt_gears_rolling', subtype: 'belt', r1: 72, r2: 36, lbl1: 'Wheel 2 (2R)', lbl2: 'Wheel 1 (R)',
      hudLines: [
        { text: 'Non-slipping belt => v_rim,1 = v_rim,2', color: INK.emerald },
        { text: 'R_1 * omega_1 = R_2 * omega_2 => omega_1 = 2 * omega_2', color: INK.blue }
      ],
      setupHint: 'A single non-slipping belt connects the rims of Wheel 2 (larger radius) and Wheel 1 (smaller radius).',
      outcomeNote: 'Because every point on the belt moves at one linear speed v = R₁·ω₁ = R₂·ω₂, Wheel 1 spins twice as fast (ω₁ = 2ω₂).'
    },
    app1_unit5_5_1_q4: {
      title: 'Insect Walking Down Spinning Cone', subtitle: 'APP1 5.1 • Q4',
      template: 'spinning_disk_points', subMode: 'cone', alphaMode: 'const',
      hudLines: [
        { text: 'Rigid cone: angular speed omega is uniform', color: INK.emerald },
        { text: 'v = r * omega => larger radius B means larger v', color: INK.blue }
      ],
      setupHint: 'The solid cone spins steadily while the insect walks from Point A (near tip) down to Point B (wider base).',
      outcomeNote: 'Every point on the rigid cone has identical angular speed ω, while linear speed v = r·ω is GREATER at Point B.'
    },
    app1_unit5_5_1_q5: {
      title: 'Spinning Disk From Rest: Instantaneous v at P', subtitle: 'APP1 5.1 • Q5',
      template: 'spinning_disk_points', pts: [{ r: 78, label: 'P' }],
      hudLines: [
        { text: 'From rest, constant alpha => omega_f = 2*theta / t', color: INK.emerald },
        { text: 'Instantaneous speed at r: v = 2 * r * theta / t', color: INK.blue }
      ],
      setupHint: 'Point P sits at distance r from the center as the disk speeds up uniformly from rest over time t.',
      outcomeNote: 'With constant angular acceleration from rest, ω_f = 2·ω_avg = 2·θ/t, so instantaneous linear speed is v = 2·r·θ/t.'
    },
    app1_unit5_5_1_q6: {
      title: 'Two People on Park Disk (r/2 vs r)', subtitle: 'APP1 5.1 • Q6',
      template: 'spinning_disk_points', pts: [{ r: 48, label: 'P1 (r/2)' }, { r: 96, label: 'P2 (r)', offsetAng: 1.5 }],
      hudLines: [
        { text: 'Same rigid disk => alpha_1 = alpha_2', color: INK.emerald },
        { text: 'a_t = r * alpha => rim P2 has 2x tangential a_t', color: INK.blue }
      ],
      setupHint: 'Person 1 sits halfway to the rim and Person 2 sits at the rim as the disk speeds up from rest.',
      outcomeNote: 'Both share the exact same angular acceleration α, while Person 2 at radius r has TWICE the tangential acceleration!'
    },
    app1_unit5_5_1_q7: {
      title: 'String Unwinding From Disk Axle', subtitle: 'APP1 5.1 • Q7',
      template: 'spinning_disk_points', subMode: 'axle_pull', alphaMode: 'const',
      variants: [{ label: 'Original Axle r', axleR: 26, pullLabel: 'v' }, { label: 'Larger Axle > r', axleR: 46, pullLabel: 'v_new > v' }],
      hudLines: [
        { text: 'Non-slipping cord: v_string = r_axle * omega_0', color: INK.emerald },
        { text: 'Larger axle radius needs greater pull speed v', color: INK.blue }
      ],
      setupHint: 'Observe how far the string must unwind for each full turn when switching to a larger-radius axle.',
      outcomeNote: 'Keeping the same disk angular speed ω₀ with a larger axle radius requires a GREATER string pull speed (v = r_axle·ω₀).'
    },
    app1_unit5_5_1_q8: {
      title: 'Two Points X & Y on Accelerating Disk', subtitle: 'APP1 5.1 • Q8',
      template: 'spinning_disk_points', pts: [{ r: 42, label: 'X' }, { r: 88, label: 'Y', offsetAng: 2.0 }],
      hudLines: [
        { text: 'Rigid disk: all points share omega_X = omega_Y', color: INK.emerald },
        { text: 'v = r * omega => outer point Y has v_Y > v_X', color: INK.blue }
      ],
      setupHint: 'Compare the rotation angle swept and arc path covered by inner Point X vs outer Point Y.',
      outcomeNote: 'Both points rotate together at the same angular speed ω_X = ω_Y, while outer Point Y moves faster linearly (v_Y > v_X).'
    },

    // --- APP1 5.2: Rotational Kinematics (3 Graph/Diagram MCQs) ---
    app1_unit5_5_2_q1: {
      title: 'Fan Angular Velocity Graph Area', subtitle: 'APP1 5.2 • Q1',
      template: 'spinning_disk_points', graphType: 'omega_curve', graphTitle: 'omega(t) -> Area = Delta theta', setupGraphTitle: 'Fan omega(t) Graph',
      hudLines: [
        { text: 'Angular displacement Delta theta = Area under omega(t)', color: INK.emerald },
        { text: 'Analogous to Delta x = Area under v(t)', color: INK.blue }
      ],
      setupHint: 'Inspect the curve of angular velocity vs. time for the spinning fan.',
      outcomeNote: 'Just like v(t) area equals displacement, the area under ω(t) gives total angular displacement Δθ.'
    },
    app1_unit5_5_2_q2: {
      title: 'Swinging Rod From theta_1 to theta_2', subtitle: 'APP1 5.2 • Q2',
      template: 'torque_rod_pivot', baseAngleDeg: 55, tiltSign: 1, pivotFrac: 0,
      hudLines: [
        { text: 'Average angular speed: omega_avg = Delta theta / Delta t', color: INK.emerald },
        { text: 'omega_avg = (theta_2 - theta_1) / t', color: INK.blue }
      ],
      setupHint: 'Observe the starting angle θ₁ and final angle θ₂ swept over time interval t.',
      outcomeNote: 'Average angular speed is total angular change divided by time: ω_avg = (θ₂ - θ₁) / t.'
    },
    app1_unit5_5_2_q4: {
      title: 'Linear omega(t) vs Constant alpha', subtitle: 'APP1 5.2 • Q4',
      template: 'spinning_disk_points', graphType: 'omega_const_acc', graphTitle: 'omega(t) Linear Slope', setupGraphTitle: 'Wheel omega(t) Graph',
      hudLines: [
        { text: 'Slope of omega(t) equals angular acceleration alpha', color: INK.emerald },
        { text: 'Straight line => constant alpha', color: INK.blue }
      ],
      setupHint: 'Examine the straight-line shape of the wheel angular velocity vs. time graph.',
      outcomeNote: 'A straight line on ω(t) means constant slope, confirming constant angular acceleration α.'
    },

    // --- APP1 5.3: Torque Calculations & Vector Forces (9 MCQs) ---
    app1_unit5_5_3_q1: {
      title: 'Matching Torque at New Distance & Angle', subtitle: 'APP1 5.3 • Q1',
      template: 'torque_rod_pivot', pivotFrac: 0, forces: [{ posFrac: 0.7, angleDeg: -50, label: 'F', color: INK.red }],
      hudLines: [
        { text: 'Torque tau = r * F * sin(theta)', color: INK.red },
        { text: 'Same torque whenever r * sin(theta) stays equal', color: INK.emerald }
      ],
      setupHint: 'Notice both where the force acts along the rod and the angle at which it pushes.',
      outcomeNote: 'Torque depends on the perpendicular force component times lever arm: matching r·sin(θ) yields identical torque.'
    },
    app1_unit5_5_3_q2: {
      title: 'Two Fans on Hexagonal Platform', subtitle: 'APP1 5.3 • Q2',
      template: 'spinning_disk_points', isHex: true, graphType: 'torque_pulse', graphOutcomeOnly: true, graphTitle: 'tau_net vs F_2',
      forces: [{ angDeg: 0, forceDeg: 90, label: 'F_1' }, { angDeg: 180, forceDeg: -90, label: 'F_2' }],
      hudLines: [
        { text: 'Both fans push clockwise (same sign!)', color: INK.red },
        { text: 'tau_net rises linearly from nonzero offset at F_2 = F_1', color: INK.emerald }
      ],
      setupHint: 'Observe the direction each fan pushes relative to the center pivot as F₂ increases.',
      outcomeNote: 'Both fans push clockwise together, so net torque grows linearly starting above zero at 2·r·F₁.'
    },
    app1_unit5_5_3_q3: {
      title: 'Center-Pivoted Rod: Maximum Net Torque', subtitle: 'APP1 5.3 • Q3',
      template: 'torque_rod_pivot', pivotFrac: 0.5,
      variants: [
        { label: 'Opposite Forces (Add!)', tiltSign: 1, forces: [{ posFrac: 0, angleDeg: 90, label: 'F' }, { posFrac: 1, angleDeg: -90, label: 'F' }], hudLines: [{ text: 'Both forces twist CCW => torques ADD to max!', color: INK.emerald }] },
        { label: 'Same Side (Cancel)', tiltSign: 0, forces: [{ posFrac: 0, angleDeg: -90, label: 'F' }, { posFrac: 1, angleDeg: -90, label: 'F' }], hudLines: [{ text: 'Left is CW, right is CCW => torques CANCEL!', color: INK.red }] }
      ],
      hudLines: [{ text: 'Opposite end forces in opposite directions ADD torque', color: INK.emerald }],
      setupHint: 'Notice which direction each end force tends to turn the center-pivoted rod.',
      outcomeNote: 'Opposite vertical forces on opposite ends turn the rod in the same rotational sense and add to maximize net torque.'
    },
    app1_unit5_5_3_q4: {
      title: 'Three Forces on Massless Beam About Center P', subtitle: 'APP1 5.3 • Q4',
      template: 'torque_rod_pivot', pivotFrac: 0.5,
      forces: [{ posFrac: 0, angleDeg: -90, label: 'F_1' }, { posFrac: 0.5, angleDeg: -90, label: 'F_2' }, { posFrac: 1, angleDeg: -45, label: 'F_3' }],
      hudLines: [
        { text: 'F_2 acts at Pivot P => zero lever arm (tau_2 = 0)', color: INK.inkSoft },
        { text: 'Sum signed CCW(+) and CW(-) torques: tau = r * F * sin(theta)', color: INK.emerald }
      ],
      setupHint: 'Notice where each of the three forces acts relative to center pivot Point P.',
      outcomeNote: 'Forces acting at P have zero lever arm; compare clockwise vs. counterclockwise turning effects of the outer forces.'
    },
    app1_unit5_5_3_q5: {
      title: 'Comparing Four Forces on Pivoted Rod', subtitle: 'APP1 5.3 • Q5',
      template: 'torque_rod_pivot', pivotFrac: 0, showLeverArm: true,
      forces: [{ posFrac: 0.35, angleDeg: -90, label: 'F_1' }, { posFrac: 0.65, angleDeg: -45, label: 'F_2' }, { posFrac: 1.0, angleDeg: -90, label: 'F_max', color: INK.emerald }],
      hudLines: [
        { text: 'Equal force magnitudes => compare lever arm r * sin(theta)', color: INK.blue },
        { text: 'Perpendicular force at tip has greatest lever arm!', color: INK.emerald }
      ],
      setupHint: 'Compare both distance from the pivot dot and the angle of each equal-magnitude force arrow.',
      outcomeNote: 'Acting perpendicular to the rod at the greatest distance maximizes lever arm and torque.'
    },
    app1_unit5_5_3_q6: {
      title: 'Where Single Perpendicular Force Maximizes Torque', subtitle: 'APP1 5.3 • Q6',
      template: 'torque_rod_pivot', pivotFrac: 0,
      forces: [{ posFrac: 1.0, angleDeg: -90, label: 'At Right Edge (L)', color: INK.emerald }],
      hudLines: [
        { text: 'Perpendicular F => tau = r * F', color: INK.blue },
        { text: 'Right edge maximizes r = L => maximum torque', color: INK.emerald }
      ],
      setupHint: 'Imagine pushing perpendicular to the rod at the pivot, at its midpoint, or at its right edge.',
      outcomeNote: 'Pushing perpendicular at the farthest edge (r = L) maximizes lever arm and torque.'
    },
    app1_unit5_5_3_q7: {
      title: 'Wall-Pivoted Rod Held by Horizontal Cable', subtitle: 'APP1 5.3 • Q7',
      template: 'torque_rod_pivot', pivotFrac: 0, wallCable: true, horizontalCable: true, baseAngleDeg: -32, tiltSign: 0,
      forces: [{ posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'mg', color: INK.blue }, { posFrac: 1.0, angleDeg: 180, worldFrame: true, label: 'T', color: INK.ochre }],
      hudLines: [
        { text: 'Cable CCW torque: +T * L * sin(theta)', color: INK.ochre },
        { text: 'Gravity CW torque: -mg * (L/2) * cos(theta)', color: INK.blue }
      ],
      setupHint: 'Gravity pulls straight down at the rod midpoint while the horizontal cable pulls left at the tip.',
      outcomeNote: 'CCW cable tension torque balances CW gravity torque about the wall hinge.'
    },
    app1_unit5_5_3_q8: {
      title: '6-Spoke Wheel With Rim Masses: Net Torque', subtitle: 'APP1 5.3 • Q8',
      template: 'inertia_mass_rig', subtype: 'spoke_wheel', masses: [2, 3, 1, 2, 1, 3],
      hudLines: [
        { text: 'Gravity pulls vertically down on each rim sphere', color: INK.blue },
        { text: 'Weight horizontal lever arm = R * cos(theta)', color: INK.emerald }
      ],
      setupHint: 'Compare the hanging weights on the left side of the central axle vs. the right side.',
      outcomeNote: 'Weigh each mass by its horizontal distance from the central vertical axis to compute net torque.'
    },
    app1_unit5_5_3_q9: {
      title: 'Torque Graph as Force Angle Increases 0 -> 90 deg', subtitle: 'APP1 5.3 • Q9',
      template: 'torque_rod_pivot', pivotFrac: 0,
      forces: [{ posFrac: 0.5, angleDeg: -15, sweep: true, sweepEndDeg: -90, label: 'F(theta)' }],
      hudLines: [
        { text: 'tau(theta) = r * F * sin(theta) from 0 to 90 deg', color: INK.red },
        { text: 'Concave-down sine curve rising to peak at 90 deg', color: INK.emerald }
      ],
      setupHint: 'Watch how the force angle opens up from nearly along the rod toward perpendicular.',
      outcomeNote: 'As θ increases from 0 to 90°, the perpendicular component grows sinusoidally toward its peak at 90°.'
    },

    // --- APP1 5.4: Rotational Inertia (8 MCQs — with Dedicated Shapes!) ---
    app1_unit5_5_4_q1: {
      title: 'Three Spheres Rig: Rotational Inertia Sum', subtitle: 'APP1 5.4 • Q1',
      template: 'inertia_mass_rig', subtype: 'spheres_rod', nodes: [{ pos: 0.1, m: 'm' }, { pos: 0.5, m: '2m' }, { pos: 0.9, m: 'm' }],
      hudLines: [
        { text: 'Rotational inertia: I = Sum(m_i * r_i^2)', color: INK.emerald },
        { text: 'Only distance perpendicular to chosen axis counts!', color: INK.blue }
      ],
      setupHint: 'Compare how far each sphere sits from each candidate rotation axis.',
      outcomeNote: 'Only perpendicular distance r_i from the chosen axis contributes m_i·r_i².'
    },
    app1_unit5_5_4_q3: {
      title: 'Cylinder Rotational Inertia About 4 Axes', subtitle: 'APP1 5.4 • Q3',
      template: 'inertia_mass_rig', subtype: 'cylinder_axes',
      variants: [
        { label: 'End Perp Axis (Largest I!)', axisFrac: 0.0, axisLabel: 'Through End (Max I)', hudLines: [{ text: 'End perp axis: max mass farthest out => I = 1/3 ML^2 + 1/4 MR^2', color: INK.emerald }] },
        { label: 'Center Perp Axis (Smaller)', axisFrac: 0.5, axisLabel: 'Through CM', hudLines: [{ text: 'Center perp axis: I_cm = 1/12 ML^2 + 1/4 MR^2', color: INK.blue }] }
      ],
      hudLines: [
        { text: 'Long cylinder (L >> R): end perpendicular axis puts mass farthest', color: INK.emerald },
        { text: 'Parallel axis: I = I_cm + M d^2 maximizes at d = L/2', color: INK.blue }
      ],
      setupHint: 'Notice where the cylinder mass sits relative to an axis through its end vs. through its center.',
      outcomeNote: 'Shifting the perpendicular axis to the end moves most cylinder mass farther away, maximizing I.'
    },
    app1_unit5_5_4_q4: {
      title: 'Parallel-Axis Theorem Comparison', subtitle: 'APP1 5.4 • Q4',
      template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.78, axisLabel: 'Offset Axis (+d)',
      hudLines: [
        { text: 'Parallel-Axis Theorem: I = I_cm + M d^2', color: INK.emerald },
        { text: 'Moving away from CM ALWAYS increases I (d > 0)', color: INK.blue }
      ],
      setupHint: 'Compare an axis passing through the center of mass against a parallel offset axis.',
      outcomeNote: 'Any axis parallel to and shifted from the CM strictly increases rotational inertia by M·d².'
    },
    app1_unit5_5_4_q5: {
      title: 'Rectangle of Four Spheres: Long vs Short Axis', subtitle: 'APP1 5.4 • Q5',
      template: 'inertia_mass_rig', subtype: 'spheres_rod',
      variants: [
        { label: 'Short Bisector Axis (Greater r)', nodes: [{ pos: 0.1, m: '2m', size: 1.5 }, { pos: 0.9, m: '2m', size: 1.5 }], hudLines: [{ text: 'Spheres sit at distance L from axis => 4x larger I!', color: INK.emerald }] },
        { label: 'Long Bisector Axis (Closer r)', nodes: [{ pos: 0.3, m: '2m' }, { pos: 0.7, m: '2m' }], hudLines: [{ text: 'Spheres sit at distance L/2 => smaller I', color: INK.blue }] }
      ],
      hudLines: [{ text: 'Short bisector puts all spheres 2x farther out => 4x larger I!', color: INK.emerald }],
      setupHint: 'Check how far the four equal spheres lie from the short bisecting axis vs. long axis.',
      outcomeNote: 'Rotating about the short bisector places all spheres twice as far out, increasing I by a factor of 4.'
    },
    app1_unit5_5_4_q6: {
      title: 'Three Spheres Along x-Axis Pivoted at x=0', subtitle: 'APP1 5.4 • Q6',
      template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.05, nodes: [{ pos: 0.35, m: 'm_1' }, { pos: 0.65, m: 'm_2' }, { pos: 0.95, m: 'm_3' }],
      hudLines: [
        { text: 'I = m_1 r_1^2 + m_2 r_2^2 + m_3 r_3^2', color: INK.emerald },
        { text: 'Outer sphere x^2 term contributes disproportionately', color: INK.blue }
      ],
      setupHint: 'Measure each sphere distance along the light rod starting from the left-end pivot.',
      outcomeNote: 'Spheres farther from x = 0 dominate because distance enters squared in m·r².'
    },
    app1_unit5_5_4_q7: {
      title: 'Rod + Disk Composite About Dashed Axis', subtitle: 'APP1 5.4 • Q7',
      template: 'inertia_mass_rig', subtype: 'rod_disk',
      hudLines: [
        { text: 'I_sys = I_rod,end + I_disk,edge = 1/3 ML^2 + 3/2 MR^2', color: INK.emerald },
        { text: 'Solid disk mass spreads farther radially at the rim!', color: INK.blue }
      ],
      setupHint: 'Compare how far the rod mass vs. the equal-mass disk sits from the dashed rotation axis.',
      outcomeNote: 'Total I adds both pieces, with the disk contributing extra parallel-axis shift M·R².'
    },
    app1_unit5_5_4_q8: {
      title: 'Square Frame of Four Identical Rods', subtitle: 'APP1 5.4 • Q8',
      template: 'inertia_mass_rig', subtype: 'square_frame', cornerSpheres: false,
      hudLines: [
        { text: '2 vertical sides at r = L/2 => 2 * M(L/2)^2 = 1/2 ML^2', color: INK.blue },
        { text: '2 horizontal center rods => 2*(1/12 ML^2) => Total 2/3 ML^2', color: INK.emerald }
      ],
      setupHint: 'Notice two side rods are parallel to the vertical axis while two horizontal rods cross it.',
      outcomeNote: 'Sum each rod contribution individually about the central vertical axis: Total = ⅔·M·L²!'
    },
    app1_unit5_5_4_q9: {
      title: 'Two-Sphere Dumbbell Rotational Inertia', subtitle: 'APP1 5.4 • Q9',
      template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.5, nodes: [{ pos: 0.1, m: 'm' }, { pos: 0.9, m: 'm' }],
      hudLines: [
        { text: 'Each sphere sits at L/2 from center pivot', color: INK.blue },
        { text: 'I = m(L/2)^2 + m(L/2)^2 = 1/2 m L^2', color: INK.emerald }
      ],
      setupHint: 'Both equal spheres sit equidistant on opposite sides of the central axis.',
      outcomeNote: 'Each sphere at L/2 contributes m(L/2)², summing to ½·m·L².'
    },

    // --- APP1 5.5: Rotational Equilibrium & Newton's 1st Law (8 MCQs) ---
    app1_unit5_5_5_q1: {
      title: 'Hinged Rectangular Block Held in Equilibrium', subtitle: 'APP1 5.5 • Q1',
      template: 'torque_rod_pivot', isBlock: true, pivotFrac: 1.0, tiltSign: 0,
      forces: [{ posFrac: 0.0, angleDeg: -90, label: 'F_hold', color: INK.red }, { posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'Mg', color: INK.blue }],
      hudLines: [{ text: 'Sum tau_hinge = 0 => F_hold * w = Mg * (w/2) => F_hold = Mg/2', color: INK.emerald }],
      setupHint: 'Notice where gravity acts on the rectangular block vs. where F_hold supports the left side.',
      outcomeNote: 'At equilibrium, CCW gravity torque about the right hinge balances CW torque from F_hold.'
    },
    app1_unit5_5_5_q2: {
      title: 'Dual-Rim Pulley Supporting Two Hanging Blocks', subtitle: 'APP1 5.5 • Q2',
      template: 'pulley_hanging_block', subtype: 'dual_rim', cw: true,
      hudLines: [{ text: 'Rotational equilibrium: M_2 g r_in = M_1 g R_out', color: INK.emerald }, { text: 'Smaller mass on larger outer rim balances heavier mass inside!', color: INK.blue }],
      setupHint: 'One block hangs from the inner rim (radius r) while the other hangs from the outer rim (radius R).',
      outcomeNote: 'Balancing opposite torques requires a smaller weight on the outer rim to match a heavier block on the inner rim.'
    },
    app1_unit5_5_5_q3: {
      title: 'Four Equal Forces Applied Briefly to Disk', subtitle: 'APP1 5.5 • Q3',
      template: 'spinning_disk_points', dir: -1,
      forces: [{ angDeg: 0, forceDeg: 90, label: 'F' }, { angDeg: 90, forceDeg: 180, label: 'F' }, { angDeg: 180, forceDeg: -90, label: 'F' }, { angDeg: 270, forceDeg: 180, label: 'F' }],
      hudLines: [{ text: 'Sum CW torques > CCW torques => rotates clockwise!', color: INK.red }, { text: 'Resolve Sum F_x, Sum F_y for net CM force', color: INK.emerald }],
      setupHint: 'Check which forces create turning torque around the center and which point opposite each other.',
      outcomeNote: 'Net clockwise torque produces clockwise spin while unbalanced horizontal/vertical components determine CM motion.'
    },
    app1_unit5_5_5_q4: {
      title: 'Identifying Rotational Equilibrium in omega(t) Graphs', subtitle: 'APP1 5.5 • Q4',
      template: 'spinning_disk_points', alphaMode: 'const', graphType: 'omega_const_acc', graphTitle: 'Flat omega(t) => alpha = 0', setupGraphTitle: 'omega(t) Graph',
      hudLines: [{ text: 'Rotational equilibrium: sum tau = 0 => alpha = 0', color: INK.emerald }, { text: 'Graph of omega(t) must be completely horizontal (constant omega)', color: INK.blue }],
      setupHint: 'Look at what rotational equilibrium implies about how fast the disk spins over time.',
      outcomeNote: 'Rotational equilibrium means α = 0, so angular velocity ω stays completely constant (horizontal line!).'
    },
    app1_unit5_5_5_q6: {
      title: 'Releasing Horizontal vs Angled Bar From Pivot', subtitle: 'APP1 5.5 • Q6',
      template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: -1, showCM: true,
      forces: [{ posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'mg', color: INK.blue }],
      hudLines: [{ text: 'Horizontal orientation gives maximum lever arm r_perp = L/2', color: INK.emerald }],
      setupHint: 'Watch gravity pull straight downward at the bar midpoint as the bar swings down.',
      outcomeNote: 'The horizontal release position maximizes the horizontal lever arm from the pivot to gravity.'
    },
    app1_unit5_5_5_q7: {
      title: 'Massless Meterstick Under Three Forces', subtitle: 'APP1 5.5 • Q7',
      template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 0,
      forces: [{ posFrac: 0.3, angleDeg: -90, label: 'F_1' }, { posFrac: 0.7, angleDeg: -90, label: 'F_2' }, { posFrac: 1.0, angleDeg: 90, label: 'F_3', color: INK.emerald }],
      hudLines: [{ text: 'Rotational equilibrium: sum tau_CCW = sum tau_CW', color: INK.emerald }, { text: 'F_3 * L = F_1 * r_1 + F_2 * r_2', color: INK.blue }],
      setupHint: 'Two forces push upward while F₃ holds the meterstick from turning about its left end.',
      outcomeNote: 'For equilibrium, total clockwise torque must equal total counterclockwise torque about the pivot.'
    },
    app1_unit5_5_5_q8: {
      title: 'Center-Pivoted Rod in Equilibrium Under Two Forces', subtitle: 'APP1 5.5 • Q8',
      template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: 0,
      forces: [{ posFrac: 0.1, angleDeg: -90, label: 'F_L' }, { posFrac: 0.85, angleDeg: -90, label: 'F_R' }],
      hudLines: [{ text: 'Center pivot eq: F_L * r_L = F_R * r_R', color: INK.emerald }],
      setupHint: 'Compare the distances from the central pivot to the left and right applied forces.',
      outcomeNote: 'Equal opposite torques require F_L·r_L = F_R·r_R.'
    },
    app1_unit5_5_5_q9: {
      title: 'Motor + Rim Brake Spinning at Constant omega', subtitle: 'APP1 5.5 • Q9',
      template: 'spinning_disk_points', alphaMode: 'const',
      forces: [{ angDeg: 0, forceDeg: 90, label: 'F_brake', color: INK.red }],
      hudLines: [{ text: 'Steady omega => Rotational N1L (sum tau = 0)', color: INK.emerald }, { text: 'tau_motor = F_brake * R_rim', color: INK.red }],
      setupHint: 'Wheel rotates at a steady speed while the motor drives the axle and a brake rubs the rim.',
      outcomeNote: 'Constant angular speed means zero net torque: motor torque matches rim brake torque.'
    },

    // --- APP1 5.6: Newton's 2nd Law in Rotational Form (9 MCQs) ---
    app1_unit5_5_6_q1: {
      title: 'Stacking Second Identical Disk on Axle', subtitle: 'APP1 5.6 • Q1',
      template: 'spinning_disk_points',
      variants: [
        { label: '1 Disk (I)', radius: 92, forces: [{ angDeg: 90, forceDeg: 0, label: 'F' }], hudLines: [{ text: 'alpha = tau / I = F*R / I', color: INK.blue }] },
        { label: '2 Stacked Disks (2I)', radius: 92, layers: [{ r: 92, fill: INK.blueFill }, { r: 82, fill: INK.redFill }], forces: [{ angDeg: 90, forceDeg: 0, label: 'F' }], hudLines: [{ text: 'Doubled inertia 2I, same tau => alpha_new = alpha / 2!', color: INK.emerald }] }
      ],
      hudLines: [{ text: 'alpha = tau / I => doubling I cuts alpha in half!', color: INK.emerald }],
      setupHint: 'The exact same rim force pushes first one disk, then two identical stacked disks.',
      outcomeNote: 'Doubling rotational inertia under unchanged torque cuts angular acceleration in half (α = τ / I).'
    },
    app1_unit5_5_6_q2: {
      title: 'Comparing Rotational Acceleration About Axes A, B, C', subtitle: 'APP1 5.6 • Q2',
      template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.35, nodes: [{ pos: 0.1, m: 'm' }, { pos: 0.9, m: '2m' }],
      hudLines: [{ text: 'alpha = tau_net / I about each axis', color: INK.emerald }, { text: 'Smaller I and larger lever arm gives largest alpha', color: INK.blue }],
      setupHint: 'Think about how both gravitational turning torque and mass distribution change across axes.',
      outcomeNote: 'Angular acceleration equals net torque divided by rotational inertia about that axis.'
    },
    app1_unit5_5_6_q3: {
      title: 'Motor-Pulley + Hanging Block Tension T', subtitle: 'APP1 5.6 • Q3',
      template: 'pulley_hanging_block', subtype: 'single_pulley', cw: false,
      hudLines: [{ text: 'Pulley: tau_motor - T*R = I * alpha', color: INK.blue }, { text: 'Block: T - mg = m * a (a = R*alpha)', color: INK.red }],
      setupHint: 'Motor drives the pulley as the cord unwinds/lifts the hanging block of mass m.',
      outcomeNote: 'Combine block translation with pulley rotation (a = R·α) to relate tension T to motor torque.'
    },
    app1_unit5_5_6_q4: {
      title: 'Sliding Blocks Outward Along Spinning Pole', subtitle: 'APP1 5.6 • Q4',
      template: 'inertia_mass_rig', subtype: 'sliding_pole',
      hudLines: [{ text: 'As blocks slide outward, I = I_pole + 2 m r^2 grows!', color: INK.red }, { text: 'Same torque / larger I => alpha decreases', color: INK.emerald }],
      setupHint: 'As the pole spins under string tension, both sliding blocks drift outward toward the tips.',
      outcomeNote: 'Moving blocks outward increases total rotational inertia I, reducing α for the same torque!'
    },
    app1_unit5_5_6_q5: {
      title: 'Center-Pivoted Top-View Bar Under Two End Forces', subtitle: 'APP1 5.6 • Q5',
      template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: 1,
      forces: [{ posFrac: 0, angleDeg: -90, label: 'F_1' }, { posFrac: 1, angleDeg: 90, label: 'F_2' }],
      hudLines: [{ text: 'Pivot pin force has zero lever arm (tau_piv = 0)', color: INK.inkSoft }, { text: 'alpha = (r_1 F_1 + r_2 F_2) / I', color: INK.emerald }],
      setupHint: 'Look from above at the fixed central pivot pin and the two end forces acting on the bar.',
      outcomeNote: 'Pivot force has zero lever arm, so net torque comes purely from the two end forces.'
    },
    app1_unit5_5_6_q6: {
      title: 'Spinning vs Rolling Hoop at Constant Speed', subtitle: 'APP1 5.6 • Q6',
      template: 'belt_gears_rolling', subtype: 'hoop_compare',
      variants: [
        { label: 'Fig 1: Spin in Place', rolling: false, hudLines: [{ text: 'Constant omega in place => alpha = 0 => tau_net = 0!', color: INK.emerald }] },
        { label: 'Fig 2: Roll at Constant v', rolling: true, hudLines: [{ text: 'Constant omega & v => alpha = 0 => tau_net = 0!', color: INK.emerald }] }
      ],
      hudLines: [{ text: 'Constant omega in BOTH => net torque is ZERO in both!', color: INK.emerald }],
      setupHint: 'Compare whether angular velocity changes in Figure 1 vs. Figure 2.',
      outcomeNote: 'Since angular velocity stays CONSTANT in both figures, net torque is ZERO in both!'
    },
    app1_unit5_5_6_q7: {
      title: 'Door Pushed by F at Distance d From Hinge', subtitle: 'APP1 5.6 • Q7',
      template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 1,
      forces: [{ posFrac: 0.65, angleDeg: -90, label: 'F' }],
      hudLines: [{ text: 'alpha = d * F / I_hinge', color: INK.blue }, { text: 'Tangential a_t = r * alpha = (r * d * F) / I_hinge', color: INK.emerald }],
      setupHint: 'Door swings open as perpendicular force F pushes at distance d from the hinge.',
      outcomeNote: 'First find angular acceleration α = d·F / I, then find tangential acceleration a_t = r·α.'
    },
    app1_unit5_5_6_q8: {
      title: 'Disk Unwinding String With Hanging Mass', subtitle: 'APP1 5.6 • Q8',
      template: 'pulley_hanging_block', subtype: 'single_pulley', cw: true,
      hudLines: [{ text: 'String tension exerts tau = T * R = I * alpha', color: INK.blue }, { text: 'mg - T = m * R * alpha', color: INK.emerald }],
      setupHint: 'String tension pulls downward at the rim of the pivoted disk as the hanging mass accelerates.',
      outcomeNote: 'Cord tension exerts torque T·R = I·α to accelerate the disk.'
    },
    app1_unit5_5_6_q9: {
      title: 'Disk Net Acceleration vs Net Torque Comparison', subtitle: 'APP1 5.6 • Q9',
      template: 'spinning_disk_points',
      variants: [
        { label: 'Opposite Tangent Forces (Couple!)', forces: [{ angDeg: 0, forceDeg: -90, label: 'F' }, { angDeg: 180, forceDeg: 90, label: 'F' }], hudLines: [{ text: 'F_net = 0 (a_cm = 0), but tau_net = 2*F*R!', color: INK.emerald }] },
        { label: 'Parallel Tangent Forces', forces: [{ angDeg: 0, forceDeg: -90, label: 'F' }, { angDeg: 180, forceDeg: -90, label: 'F' }], hudLines: [{ text: 'F_net = 2F (a_cm != 0), but tau_net = 0!', color: INK.red }] }
      ],
      hudLines: [{ text: 'First gives max torque (a_cm=0); second gives max a_cm (tau=0)', color: INK.emerald }],
      setupHint: 'Check both vector sum of forces on CM and rotational turning tendency around CM in each figure.',
      outcomeNote: 'Opposite rim forces create max torque with F_net = 0; parallel rim forces create 2F CM force with zero torque!'
    },

    // --- APP1 Semester 1 Unit 5 FRQs (13 parts across 3 FRQs) ---
    app1_sem1_frq_u5_3_p1: {
      title: 'Paper Rolls: Dropped Roll 1 vs Unrolling Roll 2 FBD', subtitle: 'APP1 FRQ • Part (a)',
      template: 'pulley_hanging_block', subtype: 'paper_rolls',
      hudLines: [{ text: 'Roll 1 FBD: Mg downward only', color: INK.blue }, { text: 'Roll 2 FBD: Mg downward + upward tension T at edge', color: INK.red }],
      setupHint: 'Roll 1 drops freely from height h₁ while Roll 2 unrolls from a held top strip at lower height h₂.',
      outcomeNote: 'Roll 1 experiences only Mg downward; Roll 2 also feels upward tension T from the held paper strip!'
    },
    app1_sem1_frq_u5_3_p2: {
      title: 'Paper Rolls: Derive Acceleration Ratio a_2 / a_1', subtitle: 'APP1 FRQ • Part (b)',
      template: 'pulley_hanging_block', subtype: 'paper_rolls',
      hudLines: [{ text: 'Roll 2: T*R = (1/2 MR^2)(a_2/R) => T = 1/2 M a_2', color: INK.ochre }, { text: 'Mg - 1/2 M a_2 = M a_2 => a_2 = 2/3 g (a_1 = g)', color: INK.emerald }],
      setupHint: 'Roll 2 starts closer to the floor (h₂ < h₁), yet both rolls hit the floor at the same time t₁.',
      outcomeNote: 'T·R = (½MR²)(a₂/R) gives T = ½Ma₂, so Mg - T = Ma₂ yields a₂ = ⅔g!'
    },
    app1_sem1_frq_u5_3_p3: {
      title: 'Paper Rolls: Comparing v(t) Slopes for Roll 1 & Roll 2', subtitle: 'APP1 FRQ • Part (c)',
      template: 'pulley_hanging_block', subtype: 'paper_rolls',
      hudLines: [{ text: 'Same fall time t_1, constant accelerations a_2 = 2/3 a_1', color: INK.blue }, { text: 'Roll 2 v(t) hits (t_1, 2/3 v_1) with shallower slope', color: INK.emerald }],
      setupHint: 'Compare how rapidly speed increases over time t₁ for Roll 1 vs. unrolling Roll 2.',
      outcomeNote: 'Roll 2 reaches final speed ⅔v₁ at time t₁ with ⅔ the slope of Roll 1.'
    },
    app1_sem1_frq_u5_3_p4: {
      title: 'Paper Rolls: Connecting FBD Tension to Lower Acceleration', subtitle: 'APP1 FRQ • Part (d)',
      template: 'pulley_hanging_block', subtype: 'paper_rolls',
      hudLines: [{ text: 'Upward T reduces F_net on Roll 2 => smaller a = slope of v(t)', color: INK.emerald }],
      setupHint: 'Connect the upward strip force on Roll 2 to how fast its downward speed grows.',
      outcomeNote: 'Upward strip tension lowers downward net force to ⅔Mg, directly matching its smaller v(t) slope!'
    },

    app1_sem1_frq_u5_cue_p1: {
      title: 'Struck Billiard Ball: Linear Speed v(t) While Slipping', subtitle: 'APP1 FRQ • Part (a)',
      template: 'belt_gears_rolling', subtype: 'billiard_cue',
      hudLines: [{ text: 'Slipping: a_cm = -f_k / M = -mu_k g', color: INK.red }, { text: 'v(t) = v_0 - mu_k g t', color: INK.blue }],
      setupHint: 'Ball is struck horizontally through center so it slides initially without spinning across rough felt.',
      outcomeNote: 'Kinetic friction fₖ opposes forward sliding, decreasing CM speed linearly: v(t) = v₀ - μₖgt.'
    },
    app1_sem1_frq_u5_cue_p2: {
      title: 'Struck Billiard Ball: Angular Spin-Up omega(t)', subtitle: 'APP1 FRQ • Part (b)',
      template: 'belt_gears_rolling', subtype: 'billiard_cue',
      hudLines: [{ text: 'tau = R * f_k = (2/5 M R^2) alpha => alpha = 5 mu_k g / (2R)', color: INK.ochre }, { text: 'omega(t) = (5 mu_k g / 2R) t', color: INK.emerald }],
      setupHint: 'Observe the direction of sliding friction at the bottom contact patch relative to the ball center.',
      outcomeNote: 'Friction torque τ = R·fₖ spins the ball up clockwise: α = 5μₖg / (2R).'
    },
    app1_sem1_frq_u5_cue_p3: {
      title: 'Struck Billiard Ball: Time to Transition to Pure Rolling', subtitle: 'APP1 FRQ • Part (c)',
      template: 'belt_gears_rolling', subtype: 'billiard_cue',
      hudLines: [{ text: 'Roll begins when v(t) = omega(t) * R', color: INK.blue }, { text: 'v_0 - mu_k g t = 5/2 mu_k g t => t = 2 v_0 / (7 mu_k g)', color: INK.emerald }],
      setupHint: 'Slipping continues until the bottom of the ball stops sliding relative to the table felt.',
      outcomeNote: 'Pure rolling begins when v(t) = ω(t)·R at t = 2v₀ / (7μₖg) and speed (5/7)v₀!'
    },
    app1_sem1_frq_u5_cue_p4: {
      title: 'Struck Billiard Ball: Angular Momentum About Table Point P', subtitle: 'APP1 FRQ • Part (d)',
      template: 'belt_gears_rolling', subtype: 'billiard_cue',
      hudLines: [{ text: 'f_k passes through floor Pt P; N balances Mg => tau_P = 0!', color: INK.emerald }, { text: 'L_P stays conserved = M v_0 R throughout!', color: INK.blue }],
      setupHint: 'Trace the lines of action of friction, normal force, and gravity relative to fixed table point P.',
      outcomeNote: 'All external torques about table point P vanish, keeping angular momentum L_P constant!'
    },

    app1_sem1_frq_ed_p1a: {
      title: 'ED Platform: Procedure to Measure Unknown I_0', subtitle: 'APP1 ED FRQ • Part (a)',
      template: 'spinning_disk_points', subMode: 'clay_drop',
      hudLines: [{ text: 'Apply varying known torques, record alpha from omega(t) slope', color: INK.emerald }],
      setupHint: 'You can apply known torques to the axle and read angle, ω, and α over time.',
      outcomeNote: 'Vary applied torque across trials, extract slope of ω(t) for α, and plot τ vs. α.'
    },
    app1_sem1_frq_ed_p1b: {
      title: 'ED Platform: Linearization & Graphical Slope for I_0', subtitle: 'APP1 ED FRQ • Part (b)',
      template: 'spinning_disk_points', graphType: 'omega_const_acc', graphOutcomeOnly: true, graphTitle: 'tau = I_0 * alpha',
      hudLines: [{ text: 'tau = I_0 * alpha => slope of tau vs. alpha gives I_0!', color: INK.emerald }],
      setupHint: 'Think how applied torque relates graphically to measured angular acceleration.',
      outcomeNote: 'Plotting τ_net vs. α yields a straight line through the origin with slope I₀.'
    },
    app1_sem1_frq_ed_p2: {
      title: 'ED Clay Drop: Relating Mass M to Spin Slowdown', subtitle: 'APP1 ED FRQ • Part (c)i',
      template: 'spinning_disk_points', subMode: 'clay_drop',
      hudLines: [{ text: 'I_tot = I_0 + M R^2 => 1/alpha = (R^2/tau)M + I_0/tau', color: INK.emerald }],
      setupHint: 'Lumps of clay of varying mass M stick at edge radius R = 0.4 m onto the platform.',
      outcomeNote: 'Added edge inertia M·R² reduces α under constant torque: 1/α = (R²/τ)M + I₀/τ.'
    },
    app1_sem1_frq_ed_p3: {
      title: 'ED Clay Drop: Linear Plot of 1/alpha vs Clay Mass M', subtitle: 'APP1 ED FRQ • Part (c)ii-iii',
      template: 'spinning_disk_points', subMode: 'clay_drop', graphType: 'omega_const_acc', graphOutcomeOnly: true, graphTitle: '1/alpha = (R^2/tau)M + I_0/tau',
      hudLines: [{ text: 'Linear plot 1/alpha vs. M: slope = R^2/tau, intercept = I_0/tau', color: INK.emerald }],
      setupHint: 'Compare how changing clay mass M affects measured angular acceleration under constant torque.',
      outcomeNote: '1/α increases linearly with clay mass M with slope R²/τ and intercept I₀/τ.'
    },
    app1_sem1_frq_ed_p4: {
      title: 'ED Clay Drop: Extracting I_0 From Best-Fit Line', subtitle: 'APP1 ED FRQ • Part (d)',
      template: 'spinning_disk_points', subMode: 'clay_drop',
      hudLines: [{ text: 'I_0 = R^2 * (y-intercept / slope)', color: INK.emerald }],
      setupHint: 'Relate the y-intercept and slope of your linear fit to platform inertia I₀.',
      outcomeNote: 'From slope = R²/τ and y-intercept = I₀/τ, solve I₀ = R²·(intercept / slope).'
    },

    // --- APPC 5.1 (1 Diagram MCQ) ---
    appc_unit5_5_1_q7: {
      title: 'Bike Wheel Braking: Area Under omega(t) Curve', subtitle: 'APPC 5.1 • Q7',
      template: 'spinning_disk_points', alphaMode: 'decel', graphType: 'omega_decel', graphTitle: 'Brake omega(t)', setupGraphTitle: 'Wheel omega(t) Graph',
      hudLines: [{ text: 'Delta theta = Int omega(t) dt (Area under curve)', color: INK.blue }, { text: 'Revolutions = Delta theta / (2 * pi)', color: INK.emerald }],
      setupHint: 'Wheel slows smoothly from initial spin under constant braking until it stops.',
      outcomeNote: 'Total angular displacement equals area under ω(t); divide by 2π for revolutions.'
    },

    // --- APPC 5.2 (4 Diagram MCQs) ---
    appc_unit5_5_2_q5: {
      title: 'Belt-Driven Unequal Disks: Comparing Rim Speed & omega', subtitle: 'APPC 5.2 • Q5',
      template: 'belt_gears_rolling', subtype: 'belt', r1: 76, r2: 40, lbl1: 'Left (Large)', lbl2: 'Right (Small)',
      hudLines: [{ text: 'Non-slipping belt => equal rim linear speed v_L = v_R', color: INK.blue }, { text: 'Smaller right radius => omega_R > omega_L', color: INK.emerald }],
      setupHint: 'A tight non-slipping belt runs over both the large left disk and small right disk.',
      outcomeNote: 'Shared belt speed forces v_rim equal, so the smaller disk turns at higher angular speed.'
    },
    appc_unit5_5_2_q7: {
      title: 'Race Car Moving Left: Small Front vs Large Rear Tire', subtitle: 'APPC 5.2 • Q7',
      template: 'belt_gears_rolling', subtype: 'car_wheels',
      hudLines: [{ text: 'Same axle speed v_car => v = omega * r', color: INK.blue }, { text: 'Smaller front tire spins faster: omega_front > omega_rear', color: INK.emerald }],
      setupHint: 'Both front and rear tires roll without slipping as the car translates leftward.',
      outcomeNote: 'Since both axles travel at identical car speed v, the smaller front tire spins faster (v = ω·r).'
    },
    appc_unit5_5_2_q8: {
      title: 'Two Coins on Spinning Disk: Outer vs Inner', subtitle: 'APPC 5.2 • Q8',
      template: 'spinning_disk_points', pts: [{ r: 36, label: 'Inner' }, { r: 86, label: 'Outer', offsetAng: 2.3 }], alphaMode: 'const',
      hudLines: [{ text: 'Shared omega => outer coin has larger v = r*omega & a_c = r*omega^2', color: INK.emerald }],
      setupHint: 'Both coins ride without slipping on the spinning disk at different radii.',
      outcomeNote: 'Both share ω while linear speed (r·ω) and centripetal acceleration (r·ω²) are larger for the outer coin.'
    },
    appc_unit5_5_2_q9: {
      title: 'Carrot & Pea on Clockwise Plate (r_p > r_c)', subtitle: 'APPC 5.2 • Q9',
      template: 'spinning_disk_points', dir: -1, pts: [{ r: 44, label: 'Carrot' }, { r: 86, label: 'Pea', offsetAng: 1.6 }],
      hudLines: [{ text: 'Same omega => v and a_t scale linearly with radius r', color: INK.emerald }],
      setupHint: 'Pea sits farther from the center than the carrot as the plate rotates clockwise.',
      outcomeNote: 'Tangential speed and acceleration scale proportionally with radial distance r.'
    },

    // --- APPC 5.3 (9 Torque & Cross Product MCQs) ---
    appc_unit5_5_3_q1: {
      title: 'Rightward Force F at Three Pivot Choices on Disk', subtitle: 'APPC 5.3 • Q1',
      template: 'spinning_disk_points', forces: [{ angDeg: 40, forceDeg: 0, label: 'F_right' }],
      hudLines: [{ text: 'tau = r_perp * F => largest vertical offset gives max tau!', color: INK.emerald }],
      setupHint: 'Compare the perpendicular distance from the line of action of F to each pivot choice.',
      outcomeNote: 'Greater perpendicular offset from the force line yields greater torque.'
    },
    appc_unit5_5_3_q2: {
      title: 'Cross-Product Torque r x F on 2D Bar', subtitle: 'APPC 5.3 • Q2',
      template: 'torque_rod_pivot', pivotFrac: 0, showLeverArm: true, baseAngleDeg: -35, forces: [{ posFrac: 1, angleDeg: -55, label: 'F = 10 N' }],
      hudLines: [{ text: 'tau = r * F * sin(phi) = x*F_y - y*F_x', color: INK.emerald }],
      setupHint: 'Note the angle between the bar direction from the origin pivot and the force vector.',
      outcomeNote: 'Compute cross product r × F = r·F·sin(φ) with right-hand rule direction.'
    },
    appc_unit5_5_3_q3: {
      title: 'Wall Pole Held by Angled Rope to Ring', subtitle: 'APPC 5.3 • Q3',
      template: 'torque_rod_pivot', pivotFrac: 0, wallCable: true, forces: [{ posFrac: 1.0, angleDeg: -140, label: 'T_rope' }],
      hudLines: [{ text: 'tau_rope = L * T * sin(theta) where tan(theta) = h / L', color: INK.emerald }],
      setupHint: 'Horizontal pole of length L is anchored by an angled rope attached h meters up the wall.',
      outcomeNote: 'Use pole length L and rope height h to resolve T·sin(θ) at the tip.'
    },
    appc_unit5_5_3_q4: {
      title: '3D Position & Force Cross Product Torque About z-Axis', subtitle: 'APPC 5.3 • Q4',
      template: 'torque_rod_pivot', pivotFrac: 0, showLeverArm: true, baseAngleDeg: -25, forces: [{ posFrac: 0.9, angleDeg: -110, label: 'r x F' }],
      hudLines: [{ text: 'About z-axis: tau_z = x * F_y - y * F_x', color: INK.emerald }],
      setupHint: 'Trace the xy-plane position vector and force vector relative to the z rotation axis.',
      outcomeNote: 'z-torque equals (x·F_y - y·F_x) by the vector cross product.'
    },
    appc_unit5_5_3_q5: {
      title: 'Center-Pivoted Horizontal Bar Under Two End Forces', subtitle: 'APPC 5.3 • Q5',
      template: 'torque_rod_pivot', pivotFrac: 0.5, forces: [{ posFrac: 0, angleDeg: 90, label: 'F_1' }, { posFrac: 1, angleDeg: -90, label: 'F_2' }],
      hudLines: [{ text: 'Sum signed CCW(+) and CW(-) torques about center', color: INK.emerald }],
      setupHint: 'Determine whether each end force twists clockwise or counterclockwise about the center.',
      outcomeNote: 'Add signed CCW (+) and CW (-) torques around the central pivot.'
    },
    appc_unit5_5_3_q6: {
      title: 'Rod Held Horizontal by Tip Force at Angle theta', subtitle: 'APPC 5.3 • Q6',
      template: 'torque_rod_pivot', pivotFrac: 0, baseAngleDeg: 0, showLeverArm: true,
      forces: [{ posFrac: 1.0, angleDeg: -135, label: 'F', color: INK.red }, { posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'Mg', color: INK.blue }],
      hudLines: [{ text: 'L * (F sin theta) == (L sin theta) * F (identical!)', color: INK.emerald }],
      setupHint: 'Compare resolving the tip force perpendicular to the rod vs. extending its line of action to find lever arm.',
      outcomeNote: 'Both L·(F sin θ) and (L sin θ)·F are algebraically identical!'
    },
    appc_unit5_5_3_q7: {
      title: 'Concentric Pulley Wheels Pulled by Two Students', subtitle: 'APPC 5.3 • Q7',
      template: 'spinning_disk_points', layers: [{ r: 94, fill: INK.blueFill }, { r: 52, fill: INK.redFill }],
      forces: [{ r: 94, angDeg: 0, forceDeg: 90, label: 'F_out' }, { r: 52, angDeg: 180, forceDeg: -90, label: 'F_in', color: INK.blue }],
      hudLines: [{ text: 'Must compare BOTH R_1*F_1 and R_2*F_2 to rank torques', color: INK.emerald }],
      setupHint: 'Students pull downward on strings wrapped around inner radius R₁ and outer radius R₂.',
      outcomeNote: 'Both radii and both pull magnitudes are needed to compare torques R₁·F₁ vs R₂·F₂.'
    },
    appc_unit5_5_3_q8: {
      title: 'Right-Hinged Board Under Three Upward Forces', subtitle: 'APPC 5.3 • Q8',
      template: 'torque_rod_pivot', pivotFrac: 1.0, forces: [{ posFrac: 0.1, angleDeg: -90, label: 'F_1' }, { posFrac: 0.45, angleDeg: -90, label: 'F_2' }, { posFrac: 0.8, angleDeg: -90, label: 'F_3' }],
      hudLines: [{ text: 'Measure lever arm r from RIGHT hinge => tau = r * F', color: INK.emerald }],
      setupHint: 'Remember the hinge pivot sits at the RIGHT end of the board!',
      outcomeNote: 'Measure each force distance r from the right hinge to rank torques.'
    },
    appc_unit5_5_3_q9: {
      title: 'Bottom-Pivoted Rod Released From Small Angle', subtitle: 'APPC 5.3 • Q9',
      template: 'torque_rod_pivot', pivotFrac: 0, baseAngleDeg: -72, tiltSign: -1, showCM: true,
      forces: [{ posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'Mg', color: INK.blue }],
      hudLines: [{ text: 'Gravitational lever arm = (L/2) * sin(theta) grows as rod tilts!', color: INK.emerald }],
      setupHint: 'Watch how the horizontal offset from the bottom pivot to the rod CM grows as it tips.',
      outcomeNote: 'Gravitational torque τ = (L/2)·Mg·sin(θ) grows with tilt angle θ from vertical!'
    },

    // --- APPC 5.4: Calculus & Parallel-Axis Inertia (8 MCQs — Dedicated Primitives!) ---
    appc_unit5_5_4_q1: {
      title: 'Four Corner Spheres Forming Square Frame', subtitle: 'APPC 5.4 • Q1',
      template: 'inertia_mass_rig', subtype: 'square_frame', cornerSpheres: true,
      hudLines: [{ text: 'All 4 spheres sit at distance r = L/2 from vertical bisector', color: INK.blue }, { text: 'I = 4 * m (L/2)^2 = m L^2', color: INK.emerald }],
      setupHint: 'Determine the perpendicular distance from the central rotation axis to all four corner spheres.',
      outcomeNote: 'Total I sums m·r_i² across all four equidistant corner masses.'
    },
    appc_unit5_5_4_q3: {
      title: 'Non-Uniform Cone Hung Vertically From Tip: Calculus Integral', subtitle: 'APPC 5.4 • Q3',
      template: 'inertia_mass_rig', subtype: 'hanging_cone',
      hudLines: [{ text: 'I = Int x^2 dm = Int (C x^2) x^2 dx (0 to H) = C H^5 / 5', color: INK.emerald }],
      setupHint: 'Mass density grows as C·x² moving from the tip down toward the wide base.',
      outcomeNote: 'Integrate dI = x² dm = C·x⁴ dx from 0 to H to get tip rotational inertia.'
    },
    appc_unit5_5_4_q4: {
      title: 'Comparing Three Rod-Sphere Systems About Axes', subtitle: 'APPC 5.4 • Q4',
      template: 'inertia_mass_rig', subtype: 'spheres_rod',
      variants: [
        { label: 'One Mass 2m at L', nodes: [{ pos: 0.85, m: '2m' }], hudLines: [{ text: 'I = (2m) L^2 (same!)', color: INK.emerald }] },
        { label: 'Two Masses m Balanced', nodes: [{ pos: 0.15, m: 'm' }, { pos: 0.85, m: 'm' }], hudLines: [{ text: 'I = m L^2 + m L^2 = 2 m L^2 (identical!)', color: INK.emerald }] }
      ],
      hudLines: [{ text: 'r^2 depends only on magnitude of radial distance!', color: INK.emerald }],
      setupHint: 'Notice how masses sit symmetrically or asymmetrically at identical radial distances.',
      outcomeNote: 'Rotational inertia depends only on Σ(m_i·r_i²), regardless of which side mass sits on.'
    },
    appc_unit5_5_4_q5: {
      title: 'Uniform Rod End vs Doubled Same-Material Rod', subtitle: 'APPC 5.4 • Q5',
      template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0, nodes: [{ pos: 0.5, m: 'L, M' }, { pos: 0.95, m: '2L -> 2M, 8I!' }],
      hudLines: [{ text: 'Same linear density: 2L => 2M!', color: INK.red }, { text: 'I_new = 1/3 (2M)(2L)^2 = 8 * (1/3 M L^2) = 8 I!', color: INK.emerald }],
      setupHint: 'Doubling the length of a uniform rod made of the same material also changes its mass!',
      outcomeNote: 'Both mass (×2) and squared length (×4) grow, multiplying rotational inertia by 8!'
    },
    appc_unit5_5_4_q6: {
      title: 'Non-Uniform Rods A, B, C Pivoted at Left End', subtitle: 'APPC 5.4 • Q6',
      template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0, nodes: [{ pos: 0.25, m: 'Dense Near' }, { pos: 0.85, m: 'Dense Far', size: 1.8 }],
      hudLines: [{ text: 'Equal total M => rod heaviest near far tip maximizes Int r^2 dm', color: INK.emerald }],
      setupHint: 'All three rods share total mass M, but concentrate mass differently along the rod.',
      outcomeNote: 'Concentrating more mass near the far tip maximizes ∫ r² dm.'
    },
    appc_unit5_5_4_q7: {
      title: 'Uniform Rectangular Plate: Axes X, Y, Z', subtitle: 'APPC 5.4 • Q7',
      template: 'inertia_mass_rig', subtype: 'rect_plate',
      variants: [
        { label: 'Center Axis (Min I_cm)', axisFrac: 0.5, axisYFrac: 0.5, axisLabel: 'Center Axis', hudLines: [{ text: 'Minimum rotational inertia always passes through CM!', color: INK.blue }] },
        { label: 'Corner Axis (Max I!)', axisFrac: 0.0, axisYFrac: 0.0, axisLabel: 'Corner Axis (Max d!)', hudLines: [{ text: 'Corner axis maximizes d => I = I_cm + M d^2 largest!', color: INK.emerald }] }
      ],
      hudLines: [{ text: 'Parallel-Axis Theorem I = I_cm + M d^2 maximizes at corner!', color: INK.emerald }],
      setupHint: 'Compare how far each axis lies from the plate center of mass.',
      outcomeNote: 'Parallel-Axis Theorem I = I_cm + M·d² makes the corner axis largest.'
    },
    appc_unit5_5_4_q8: {
      title: 'Equal-Mass Disks of Different Radii With Rim Axes', subtitle: 'APPC 5.4 • Q8',
      template: 'spinning_disk_points', layers: [{ r: 96, fill: INK.blueFill }, { r: 64, fill: INK.redFill }],
      hudLines: [{ text: 'Rim axis: I = 1/2 MR^2 + MR^2 = 3/2 M R^2', color: INK.emerald }],
      setupHint: 'Compare shifting the axis from the center to the rim for equal-mass disks.',
      outcomeNote: 'Applying I_cm + M·d² about rim axes scales with R².'
    },
    appc_unit5_5_4_q9: {
      title: 'Comparing Three Two-Sphere Dumbbells', subtitle: 'APPC 5.4 • Q9',
      template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.5, nodes: [{ pos: 0.15, m: 'm' }, { pos: 0.85, m: 'm' }],
      hudLines: [{ text: 'Compare Sum(m_i * r_i^2): r^2 dominates mass tweaks!', color: INK.emerald }],
      setupHint: 'Compare both mass sizes and distances from each dumbbell rotation axis.',
      outcomeNote: 'Radius enters squared (r²), outweighing proportional mass changes.'
    },

    // --- APPC 5.5 (8 MCQs) ---
    appc_unit5_5_5_q2: {
      title: 'Overhanging Board on Platform Verge of Tipping', subtitle: 'APPC 5.5 • Q2',
      template: 'torque_rod_pivot', pivotFrac: 0.33, tiltSign: 0, showCM: true,
      forces: [{ posFrac: 0.0, angleDeg: 90, worldFrame: true, label: 'M_blocks g' }, { posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'mg', color: INK.blue }],
      hudLines: [{ text: 'Verge of tipping => Normal force sits right at edge pivot!', color: INK.emerald }],
      setupHint: 'Right before tipping, the entire support force concentrates right at the platform edge!',
      outcomeNote: 'Balance stabilizing block weight on the left against overhanging board weight on the right.'
    },
    appc_unit5_5_5_q3: {
      title: 'Hanging Art Mobiles: Diamond Masses on Uniform Rod', subtitle: 'APPC 5.5 • Q3',
      template: 'torque_rod_pivot', pivotFrac: 0.42, tiltSign: 0, showCM: true,
      forces: [{ posFrac: 0.1, angleDeg: 90, worldFrame: true, label: 'm_1 g' }, { posFrac: 0.9, angleDeg: 90, worldFrame: true, label: 'm_2 g' }],
      hudLines: [{ text: 'Include uniform rod weight at midpoint L/2 in sum tau = 0!', color: INK.emerald }],
      setupHint: 'Notice the uniform rod itself has mass M centered at its midpoint as well as the two diamonds.',
      outcomeNote: 'Include rod weight at L/2 alongside both diamond torques about the suspension cord.'
    },
    appc_unit5_5_5_q4: {
      title: 'Board Balanced on Pivot With Off-Center Box', subtitle: 'APPC 5.5 • Q4',
      template: 'torque_rod_pivot', pivotFrac: 0.35, tiltSign: 0, showCM: true,
      forces: [{ posFrac: 0.15, angleDeg: 90, worldFrame: true, label: 'm_box g' }, { posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'M_board g', color: INK.blue }],
      hudLines: [{ text: 'Box torque (left) = Board CM torque (right)', color: INK.emerald }],
      setupHint: 'Compare where the box sits left of the pivot vs. the uniform board center on the right.',
      outcomeNote: 'Equal opposite torques about the pivot determine board mass.'
    },
    appc_unit5_5_5_q5: {
      title: 'Right-Angle L-Rods: Maximizing Net Torque', subtitle: 'APPC 5.5 • Q5',
      template: 'inertia_mass_rig', subtype: 'composite_AB',
      hudLines: [{ text: 'Lines pointing through pivot give 0; perpendicular farthest wins', color: INK.emerald }],
      setupHint: 'Look at how each candidate force aims relative to the corner junction pivot.',
      outcomeNote: 'Any force line aimed through the pivot exerts zero torque; maximize perpendicular lever arm.'
    },
    appc_unit5_5_5_q6: {
      title: 'Unrolling Paper Roll Released Mid-Fall', subtitle: 'APPC 5.5 • Q6',
      template: 'pulley_hanging_block', subtype: 'paper_rolls',
      hudLines: [{ text: 'After strip let go: tau_net = 0 => constant omega, a_cm = g!', color: INK.emerald }],
      setupHint: 'Compare motion before release (strip held taut) vs. right after the strip is let go.',
      outcomeNote: 'Once released, strip tension drops to zero so angular velocity stays CONSTANT while CM falls at g!'
    },
    appc_unit5_5_5_q7: {
      title: 'Two-Support Platform With Blocks in 3 Arrangements', subtitle: 'APPC 5.5 • Q7',
      template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 0,
      forces: [{ posFrac: 0, angleDeg: -90, label: 'N_L' }, { posFrac: 0.3, angleDeg: 90, worldFrame: true, label: 'Block 1' }, { posFrac: 0.7, angleDeg: 90, worldFrame: true, label: 'Block 2' }, { posFrac: 1.0, angleDeg: -90, label: 'N_R' }],
      hudLines: [{ text: 'Sum tau_left = 0 => closer blocks raise N_R proportionally', color: INK.emerald }],
      setupHint: 'Notice how shifting the blocks closer to one end support redistributes the load.',
      outcomeNote: 'Moving blocks closer to the right support increases N_R while N_L + N_R stays fixed.'
    },
    appc_unit5_5_5_q8: {
      title: 'Teacher & Student Balanced Seesaw', subtitle: 'APPC 5.5 • Q8',
      template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: 0,
      forces: [{ posFrac: 0.25, angleDeg: 90, worldFrame: true, label: 'W_teacher' }, { posFrac: 0.85, angleDeg: 90, worldFrame: true, label: 'W_student' }],
      hudLines: [{ text: 'Equilibrium: W_T * d_T = W_S * d_S', color: INK.emerald }],
      setupHint: 'Uniform board rests on a central pivot with heavier teacher closer in than lighter student.',
      outcomeNote: 'Teacher torque left of pivot balances student torque right of pivot (W_T·d_T = W_S·d_S).'
    },
    appc_unit5_5_5_q9: {
      title: 'Horizontal Disk Under Varying Net Torque Graph', subtitle: 'APPC 5.5 • Q9',
      template: 'spinning_disk_points', graphType: 'torque_pulse', graphTitle: 'tau_net(t) Graph', setupGraphTitle: 'Applied Torque vs. Time',
      hudLines: [{ text: 'omega changes whenever tau != 0; omega constant ONLY if tau = 0', color: INK.emerald }],
      setupHint: 'Watch how a varying applied torque affects angular speed over time.',
      outcomeNote: 'ω only stays constant where net torque equals zero; nonzero torque accelerates ω.'
    },

    // --- APPC 5.6 (9 MCQs) ---
    appc_unit5_5_6_q1: {
      title: 'Rod L vs Rod 2L (Same Linear Density) Under Same Force F', subtitle: 'APPC 5.6 • Q1',
      template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 1,
      variants: [
        { label: 'Length L, Mass M', rodLen: 180, hudLines: [{ text: 'alpha_1 = (L*F) / (1/3 M L^2) = 3F / (ML)', color: INK.blue }] },
        { label: 'Length 2L, Mass 2M', rodLen: 330, hudLines: [{ text: 'tau x2, I x8 => alpha_2 = 1/4 alpha_1!', color: INK.emerald }] }
      ],
      forces: [{ posFrac: 1, angleDeg: -90, label: 'F' }],
      hudLines: [{ text: 'Torque x2 while I x8 => alpha drops to 1/4!', color: INK.emerald }],
      setupHint: 'Same perpendicular tip force pushes a rod of length L and a uniform rod of length 2L (same density).',
      outcomeNote: 'Torque doubles (×2), while rotational inertia scales by 2·2² = 8, reducing α to ¼!'
    },
    appc_unit5_5_6_q2: {
      title: 'Hinged Board + End Sphere Initial alpha', subtitle: 'APPC 5.6 • Q2',
      template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: -1, showCM: true,
      forces: [{ posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'm_b g' }, { posFrac: 1.0, angleDeg: 90, worldFrame: true, label: 'M_s g', color: INK.red }],
      hudLines: [{ text: 'tau = (m_b g L/2 + M_s g L) / (1/3 m_b L^2 + M_s L^2)', color: INK.emerald }],
      setupHint: 'Board with end sphere is released horizontally from rest about its left hinge.',
      outcomeNote: 'Total torque sums board weight + sphere weight, divided by total hinged rotational inertia.'
    },
    appc_unit5_5_6_q3: {
      title: 'Two Blocks on Heavy Uniform Rod vs Massless Rod', subtitle: 'APPC 5.6 • Q3',
      template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: -1,
      forces: [{ posFrac: 0, angleDeg: 90, worldFrame: true, label: 'm_1 g' }, { posFrac: 1, angleDeg: 90, worldFrame: true, label: 'm_2 g' }],
      hudLines: [{ text: 'Symmetric rod adds 0 torque, but INCREASES I => smaller alpha!', color: INK.emerald }],
      setupHint: 'Compare the massless center-pivoted rod vs. replacing it with a heavy uniform rod.',
      outcomeNote: 'Symmetric heavy rod adds zero net torque about its center while INCREASING total inertia → smaller α!'
    },
    appc_unit5_5_6_q4: {
      title: 'Concentric Disks: Doubling Force on Outer Disk', subtitle: 'APPC 5.6 • Q4',
      template: 'spinning_disk_points', layers: [{ r: 96, fill: INK.blueFill }, { r: 48, fill: INK.redFill }],
      forces: [{ r: 96, angDeg: 0, forceDeg: 90, label: 'F_out' }, { r: 48, angDeg: 180, forceDeg: 90, label: 'F_in', color: INK.blue }],
      hudLines: [{ text: 'alpha scales linearly with net algebraic torque tau_out - tau_in', color: INK.emerald }],
      setupHint: 'Two downward string pulls act on opposite sides of inner and outer concentric disks.',
      outcomeNote: 'Sum CW vs. CCW torques algebraically; changing outer force shifts net torque and α linearly.'
    },
    appc_unit5_5_6_q5: {
      title: 'Non-Uniform Rod on Frictionless Surface: CM vs Rotation', subtitle: 'APPC 5.6 • Q5',
      template: 'torque_rod_pivot', pivotFrac: 0.35, tiltSign: 1,
      forces: [{ posFrac: 0, angleDeg: 90, label: 'F' }, { posFrac: 1, angleDeg: -90, label: 'F' }],
      hudLines: [{ text: 'Sum F_ext = +F - F = 0 => a_cm = 0 (regardless of CM spot!)', color: INK.blue }, { text: 'Nonzero force couple => alpha = tau_couple / I_cm != 0!', color: INK.emerald }],
      setupHint: 'Equal opposite end forces briefly push a non-uniform rod sitting freely on frictionless ice.',
      outcomeNote: 'Equal opposite forces sum to F_net = 0 (a_CM = 0), while creating nonzero turning couple torque!'
    },
    appc_unit5_5_6_q6: {
      title: 'Curving omega(t) Braking Graph: Decreasing Torque', subtitle: 'APPC 5.6 • Q6',
      template: 'spinning_disk_points', alphaMode: 'decel', graphType: 'omega_curve', graphTitle: 'Decreasing Slope |alpha|', setupGraphTitle: 'Disk omega(t) Curve',
      hudLines: [{ text: 'Slope d(omega)/dt = alpha decreases => net torque tau_net decreases!', color: INK.emerald }],
      setupHint: 'Look at how the steepness (slope) of ω(t) changes over time.',
      outcomeNote: 'As curve flattens out over time, slope |α| decreases ⇒ net torque decreases!'
    },
    appc_unit5_5_6_q7: {
      title: 'Two Meshed Gears Without Slipping', subtitle: 'APPC 5.6 • Q7',
      template: 'belt_gears_rolling', subtype: 'gears', r1: 72, r2: 40, lbl1: 'Pulley 1', lbl2: 'Pulley 2',
      hudLines: [{ text: 'Contact rims match linear acceleration: R_1 alpha_1 = R_2 alpha_2', color: INK.emerald }],
      setupHint: 'Outer rims touch without slipping so contact edges move together.',
      outcomeNote: 'Matching tangential accelerations link R₁·α₁ = R₂·α₂.'
    },
    appc_unit5_5_6_q8: {
      title: 'Two Pulleys With Same I but Different Radius R', subtitle: 'APPC 5.6 • Q8',
      template: 'pulley_hanging_block', subtype: 'compare_pulleys', sameLinearAccel: false,
      hudLines: [{ text: 'Same F & same I => torque tau = F * R', color: INK.blue }, { text: 'Larger R_A gives greater tau => greater alpha_A!', color: INK.emerald }],
      setupHint: 'Same rotational inertia I and same downward pull F applied at different radii R.',
      outcomeNote: 'Larger radius increases torque F·R under unchanged I, giving larger angular acceleration α!'
    },
    appc_unit5_5_6_q9: {
      title: 'Off-Center Fulcrum Seesaw Released From Rest', subtitle: 'APPC 5.6 • Q9',
      template: 'torque_rod_pivot', pivotFrac: 0.32, tiltSign: -1,
      forces: [{ posFrac: 0, angleDeg: 90, worldFrame: true, label: 'm_1 g' }, { posFrac: 1, angleDeg: 90, worldFrame: true, label: 'm_2 g' }],
      hudLines: [{ text: 'alpha = (m_2 d_2 - m_1 d_1) g / (m_1 d_1^2 + m_2 d_2^2)', color: INK.emerald }],
      setupHint: 'Light rod with unequal end spheres is held horizontal on an off-center fulcrum and released.',
      outcomeNote: 'Divide net torque about fulcrum by Σ m_i·d_i² for initial α.'
    },

    // --- APPC Unit 5 Progress Check (14 Diagram MCQs) ---
    appc_unit5_unit_5_progress_check_q3: {
      title: 'Three Concentric Disks With Tangential 2 N Forces', subtitle: 'APPC Unit 5 PC • Q3',
      template: 'spinning_disk_points', dir: 1, layers: [{ r: 105, fill: INK.blueFill }, { r: 70, fill: '#cbd5e1' }, { r: 35, fill: INK.redFill }],
      forces: [{ r: 35, angDeg: 0, forceDeg: -90, label: '2N (CCW)' }, { r: 70, angDeg: -90, forceDeg: 0, label: '2N (CW)', color: INK.emerald }, { r: 105, angDeg: 90, forceDeg: 0, label: '2N (CCW)' }],
      hudLines: [{ text: '+0.5(2) - 1.0(2) + 1.5(2) = +2.0 N*m CCW!', color: INK.emerald }],
      setupHint: 'Three 2 N forces push tangentially at 0.5 m, 1.0 m, and 1.5 m. Check which way each pushes!',
      outcomeNote: '+0.5(2) - 1.0(2) + 1.5(2) = +2 N·m net counterclockwise!'
    },
    appc_unit5_unit_5_progress_check_q4: {
      title: 'Parallel-Axis Distance d on Uniform Rod', subtitle: 'APPC Unit 5 PC • Q4',
      template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.75, axisLabel: 'Point P (dist d)',
      hudLines: [{ text: 'Parallel-Axis Theorem: I_P = 1/12 M L^2 + M d^2', color: INK.emerald }],
      setupHint: 'Uniform rod rotational inertia is given about center O and about offset point P.',
      outcomeNote: 'Parallel-axis shift M·d² relates I_P directly to shift distance d.'
    },
    appc_unit5_unit_5_progress_check_q5: {
      title: 'Hinged Rod + 45 deg Support String + Hanging Block', subtitle: 'APPC Unit 5 PC • Q5',
      template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 0, wallCable: true,
      forces: [{ posFrac: 0.5, angleDeg: -135, label: 'T (45 deg)' }, { posFrac: 0.85, angleDeg: 90, worldFrame: true, label: 'm_block g' }],
      hudLines: [{ text: 'Sum tau_hinge = 0 gives T_y = T_x (45 deg)', color: INK.blue }, { text: 'F_pivot = sqrt(F_px^2 + F_py^2)', color: INK.emerald }],
      setupHint: 'Wall hinge supports left end while 45° cord supports center with a block near right end.',
      outcomeNote: 'Solve tension from torque about hinge, then find both x and y components of hinge force.'
    },
    appc_unit5_unit_5_progress_check_q6: {
      title: 'Pulley + Falling Block vs Horizontal Cord Pull F', subtitle: 'APPC Unit 5 PC • Q6',
      template: 'pulley_hanging_block', subtype: 'horiz_pull',
      hudLines: [{ text: 'Clockwise alpha => tau_block > tau_F => F < T_vertical!', color: INK.emerald }],
      setupHint: 'Block accelerates downward on right side as horizontal pull F drags left top cord.',
      outcomeNote: 'Clockwise angular acceleration requires downward cord tension > horizontal pull F!'
    },
    appc_unit5_unit_5_progress_check_q7: {
      title: 'Points A & B on CCW Accelerating Disk', subtitle: 'APPC Unit 5 PC • Q7',
      template: 'spinning_disk_points', pts: [{ r: 42, label: 'A' }, { r: 88, label: 'B', offsetAng: 1.5 }], showAccel: true,
      hudLines: [{ text: 'Both a_t = r*alpha AND a_c = r*omega^2 are GREATER at outer B!', color: INK.emerald }],
      setupHint: 'Point B sits farther from center than Point A on a disk speeding up CCW.',
      outcomeNote: 'Outer Point B has BOTH greater tangential acceleration and greater centripetal acceleration!'
    },
    appc_unit5_unit_5_progress_check_q8: {
      title: 'Four Forces on Regular Hexagon Center Pivot', subtitle: 'APPC Unit 5 PC • Q8',
      template: 'spinning_disk_points', isHex: true, forces: [{ angDeg: 0, forceDeg: 90, label: 'Perp (90 deg!)', color: INK.emerald }, { angDeg: 60, forceDeg: 75, label: 'Slanted' }],
      hudLines: [{ text: 'Perpendicular angle (sin 90 = 1) delivers maximum lever arm!', color: INK.emerald }],
      setupHint: 'Compare the angle each equal-magnitude force makes with the line to the center pivot.',
      outcomeNote: 'Force perpendicular to position vector delivers maximum torque.'
    },
    appc_unit5_unit_5_progress_check_q9: {
      title: 'Two Symmetric Cylinders on Rotating Apparatus', subtitle: 'APPC Unit 5 PC • Q9',
      template: 'inertia_mass_rig', subtype: 'spheres_rod', axisFrac: 0.5, nodes: [{ pos: 0.15, m: 'm' }, { pos: 0.85, m: 'm' }],
      hudLines: [{ text: 'I_tot = I_0 + 2 m r^2 => plot I vs r^2 gives slope 2m', color: INK.emerald }],
      setupHint: 'Two equal cylinders slide symmetrically at distance r on either side of the axle.',
      outcomeNote: 'I_tot = I₀ + 2·m·r² links graphical slope/intercept directly to cylinder mass.'
    },
    appc_unit5_unit_5_progress_check_q10: {
      title: 'Two-Sphere Trials: Balance vs Net Torque', subtitle: 'APPC Unit 5 PC • Q10',
      template: 'torque_rod_pivot', pivotFrac: 0.5,
      variants: [
        { label: 'Trial 1 (Balanced)', tiltSign: 0, forces: [{ posFrac: 0.25, angleDeg: 90, worldFrame: true, label: 'm' }, { posFrac: 0.75, angleDeg: 90, worldFrame: true, label: 'm' }], hudLines: [{ text: 'Trial 1: equal torques => tau_net = 0', color: INK.blue }] },
        { label: 'Trial 2 (Unbalanced)', tiltSign: -1, forces: [{ posFrac: 0.25, angleDeg: 90, worldFrame: true, label: 'm' }, { posFrac: 0.9, angleDeg: 90, worldFrame: true, label: '2m' }], hudLines: [{ text: 'Trial 2: right torque wins => CW alpha!', color: INK.emerald }] }
      ],
      hudLines: [{ text: 'Trial 1 balances; Trial 2 unbalanced torque accelerates CW', color: INK.emerald }],
      setupHint: 'Contrast Trial 1 balanced placement vs. Trial 2 shifted/unequal weights.',
      outcomeNote: 'Symmetric weights balance; shifted or heavier mass accelerates rotationally immediately.'
    },
    appc_unit5_unit_5_progress_check_q11: {
      title: 'Rotating Uniform Bar in Figure 1 (Top View)', subtitle: 'APPC Unit 5 PC • Q11',
      template: 'torque_rod_pivot', pivotFrac: 0, tiltSign: 1, forces: [{ posFrac: 1, angleDeg: -90, label: 'F' }],
      hudLines: [{ text: 'alpha = tau_net / I = r*F*sin(theta) / (1/3 M L^2)', color: INK.emerald }],
      setupHint: 'Bar pivots smoothly at left end under an applied force on a frictionless surface.',
      outcomeNote: 'Changing force angle or position adjusts torque and angular acceleration α.'
    },
    appc_unit5_unit_5_progress_check_q12: {
      title: 'Disk Moving & Spinning on FRICTIONLESS Surface', subtitle: 'APPC Unit 5 PC • Q12',
      template: 'belt_gears_rolling', subtype: 'slip_disk',
      hudLines: [{ text: 'Frictionless table => NO coupling between v_cm & omega*R!', color: INK.red }, { text: 'Disk can slip freely: omega can be faster, slower, or opposite', color: INK.emerald }],
      setupHint: 'Disk translates forward while spinning on a completely FRICTIONLESS table.',
      outcomeNote: 'With zero friction to couple spin and translation, v_cm and ω·R are independent!'
    },
    appc_unit5_unit_5_progress_check_q13: {
      title: 'Three Hanging Objects X, Y, Z Pivoted at Top', subtitle: 'APPC Unit 5 PC • Q13',
      template: 'inertia_mass_rig', subtype: 'hanging_pendulums',
      hudLines: [{ text: 'All equal total mass M: Z places mass farthest from top pivot!', color: INK.red }, { text: 'I_Z > I_X > I_Y directly from mass distribution', color: INK.emerald }],
      setupHint: 'All three equal-mass objects hang from their top ends; notice their CM positions.',
      outcomeNote: 'Concentrating mass farthest from the top pivot yields maximum rotational inertia.'
    },
    appc_unit5_unit_5_progress_check_q16: {
      title: 'Massless Bar Pivoted Off-Center Under F_1 & F_2', subtitle: 'APPC Unit 5 PC • Q16',
      template: 'torque_rod_pivot', pivotFrac: 0.75, tiltSign: 1, forces: [{ posFrac: 0.2, angleDeg: -90, label: 'F_1' }, { posFrac: 0.75, angleDeg: -45, label: 'F_2 (at pivot)', color: INK.track }],
      hudLines: [{ text: 'F_2 line of action intersects pivot => lever arm r_perp = 0!', color: INK.emerald }],
      setupHint: 'Check which applied force passes directly through the pivot pin.',
      outcomeNote: 'F₂ acts directly at the pivot pin, giving zero lever arm and zero torque!'
    },
    appc_unit5_unit_5_progress_check_q17: {
      title: 'Midpoint-Pivoted Beam Under Three Downward Forces', subtitle: 'APPC Unit 5 PC • Q17',
      template: 'torque_rod_pivot', pivotFrac: 0.5, tiltSign: 0, forces: [{ posFrac: 0.15, angleDeg: 90, label: 'F_1' }, { posFrac: 0.35, angleDeg: 90, label: 'F_2' }, { posFrac: 0.85, angleDeg: 90, label: 'F_3' }],
      hudLines: [{ text: 'Equilibrium: F_3 * r_3 = F_1 * r_1 + F_2 * r_2', color: INK.emerald }],
      setupHint: 'Two downward forces push on left of midpoint pivot while F₃ balances from the right.',
      outcomeNote: 'CW torque from F₃ must equal the sum of both CCW torques.'
    },
    appc_unit5_unit_5_progress_check_q18: {
      title: 'Compound Two-Pulley System: Net Rotation Sense', subtitle: 'APPC Unit 5 PC • Q18',
      template: 'spinning_disk_points', dir: 1, layers: [{ r: 94, fill: INK.blueFill }, { r: 46, fill: INK.redFill }],
      forces: [{ r: 46, angDeg: 0, forceDeg: 90, label: '2F (inner)' }, { r: 94, angDeg: 180, forceDeg: 90, label: 'F (outer)' }],
      hudLines: [{ text: 'Inner CW: (R)(2F) = 2RF vs Outer CCW: (2R)(F) = 2RF!', color: INK.emerald }],
      setupHint: 'Compare the stronger force at inner radius vs. half force at double radius.',
      outcomeNote: 'Initial spin matches the sign of net torque from rest.'
    },

    // --- APPC Semester 1 Unit 5 FRQs (14 parts across 4 FRQs) ---
    appc_sem1_frq_rot_p1: {
      title: 'Object A Integral I_A = Int x^2 dm (0 to 2L)', subtitle: 'APPC Rotation FRQ • Part (a)',
      template: 'inertia_mass_rig', subtype: 'composite_AB',
      hudLines: [{ text: 'dm = (M / 2L) dx => I_A = Int (M/2L) x^2 dx = 4/3 M L^2', color: INK.emerald }],
      setupHint: 'Slice thin uniform rod of mass M & length 2L along its length from pivot at x = 0.',
      outcomeNote: 'Integrating (M/2L) x² dx from 0 to 2L gives I_A = (4/3) M·L².'
    },
    appc_sem1_frq_rot_p2: {
      title: 'Composite L-Shaped Object B: Center of Mass (x, y)', subtitle: 'APPC Rotation FRQ • Part (b)-(c)',
      template: 'inertia_mass_rig', subtype: 'composite_AB', showCM: true,
      hudLines: [{ text: 'x_cm = 3L/4, y_cm = -L/4', color: INK.blue }, { text: 'I_B = 1/3(M/2)L^2 + [1/12(M/2)L^2 + (M/2)(5/4 L^2)] = 5/6 ML^2', color: INK.emerald }],
      setupHint: 'Two uniform L-rods each of mass M/2 join at right angle with pivot at origin O.',
      outcomeNote: 'x_cm = ¾L, y_cm = -¼L; total I_B = (5/6) M·L².'
    },
    appc_sem1_frq_rot_p3: {
      title: 'Object B Swinging Down: Graphs of alpha(t) & omega(t)', subtitle: 'APPC Rotation FRQ • Part (d)',
      template: 'inertia_mass_rig', subtype: 'composite_AB',
      hudLines: [{ text: 'Initial max |alpha| decreases to 0 as CM aligns vertically!', color: INK.red }, { text: '|omega| rises concave-down toward peak speed', color: INK.emerald }],
      setupHint: 'Observe how Object B tilts downward after release from rest at horizontal.',
      outcomeNote: '|α| starts maximal and drops toward zero at vertical CM, while |ω| climbs concave-down.'
    },
    appc_sem1_frq_rot_p4: {
      title: 'Why Angular Acceleration Decreases While Swinging Down', subtitle: 'APPC Rotation FRQ • Part (e)-(f)',
      template: 'inertia_mass_rig', subtype: 'composite_AB', showCM: true,
      hudLines: [{ text: 'Horizontal lever arm r_perp from O to CM shrinks as theta grows!', color: INK.emerald }, { text: 'Smaller gravity torque tau => smaller |alpha|', color: INK.blue }],
      setupHint: 'Watch horizontal lever arm from Pivot O to CM change as the L-frame rotates down.',
      outcomeNote: 'Shrinking horizontal lever arm reduces gravitational torque τ, lowering angular acceleration!'
    },

    appc_sem1_frq_e1_u5_p1: {
      title: 'Pivoted Board (L/4) + Ground Spring: Horizontal FBD', subtitle: 'APPC Exam 1 FRQ • Part (a)',
      template: 'torque_rod_pivot', springBoard: true, pivotFrac: 0.25, tiltSign: 0, showCM: true,
      forces: [{ posFrac: 0, angleDeg: 90, label: 'F_spring', color: INK.ochre }, { posFrac: 0.25, angleDeg: -90, label: 'F_pivot', color: INK.emerald }, { posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'mg', color: INK.blue }],
      hudLines: [{ text: 'Left spring pulls DOWN, pivot pushes UP, gravity mg pulls DOWN', color: INK.emerald }],
      setupHint: 'Board pivots at L/4 while left end attaches to ground spring and board settles horizontally.',
      outcomeNote: 'In horizontal equilibrium, spring tension pulls left end downward to balance board CM weight!'
    },
    appc_sem1_frq_e1_u5_p2: {
      title: 'Deriving Equilibrium Spring Stretch Delta x', subtitle: 'APPC Exam 1 FRQ • Part (b)',
      template: 'torque_rod_pivot', springBoard: true, pivotFrac: 0.25, tiltSign: 0,
      forces: [{ posFrac: 0, angleDeg: 90, label: 'F_s' }, { posFrac: 0.5, angleDeg: 90, worldFrame: true, label: 'mg' }],
      hudLines: [{ text: 'Equal lever arms L/4: (k Delta x)(L/4) = mg(L/4) => Delta x = mg / k', color: INK.emerald }],
      setupHint: 'Compare distances from the L/4 pivot to the left spring vs. board midpoint.',
      outcomeNote: '(k·Δx)(L/4) = mg(L/4) ⇒ Δx = mg / k!'
    },
    appc_sem1_frq_e1_u5_p3: {
      title: 'Pushed to Delta x_2 & Released: Direction & Net Torque', subtitle: 'APPC Exam 1 FRQ • Part (c)i',
      template: 'torque_rod_pivot', springBoard: true, oscillate: true, pivotFrac: 0.25,
      hudLines: [{ text: 'Spring pull exceeds gravity torque => net CCW restoring torque!', color: INK.emerald }],
      setupHint: 'Right side is pushed down so left spring stretches farther than equilibrium, then released.',
      outcomeNote: 'Extra spring stretch creates net CCW restoring torque returning the board toward horizontal.'
    },
    appc_sem1_frq_e1_u5_p4: {
      title: 'Deriving Initial alpha_0 & SHM Oscillation Period T', subtitle: 'APPC Exam 1 FRQ • Part (c)ii-(d)',
      template: 'torque_rod_pivot', springBoard: true, oscillate: true, pivotFrac: 0.25,
      hudLines: [{ text: 'tau = -k(L/4)^2 theta => T = 2*pi * sqrt(16 I / k L^2)', color: INK.emerald }],
      setupHint: 'Track the restoring torque on the board during small-angle oscillations around equilibrium.',
      outcomeNote: 'Torsional constant k(L/4)² yields period T = 2π·√(16I / kL²).'
    },

    appc_sem1_frq_e2_u5_p1: {
      title: 'Rotating Platform + Rod + Spring Extension (2d)', subtitle: 'APPC Exam 2 FRQ • Part (a)-(d)',
      template: 'turntable_rod_spring',
      hudLines: [{ text: 'Block orbits at r = d + d/2 + d/2 = 2d', color: INK.blue }, { text: 'Spring force: k(d/2) = m omega^2 (2d) => k = 4 m omega^2', color: INK.emerald }],
      setupHint: 'As the platform speeds up, observe the spring in the groove stretch the block out toward rim radius 2d.',
      outcomeNote: 'Stretched spring tension k(d/2) supplies centripetal force m·ω²·(2d) ⇒ k = 4·m·ω².'
    },
    appc_sem1_frq_e2_u5_p2: {
      title: 'Motor Power & Rod Shifting Slowly Inward', subtitle: 'APPC Exam 2 FRQ • Part (e)-(f)',
      template: 'turntable_rod_spring',
      hudLines: [{ text: 'Total I decreases at fixed omega => L = I*omega drops', color: INK.blue }, { text: 'Requires negative external motor torque & negative power', color: INK.emerald }],
      setupHint: 'Consider how pulling the rod & block radially inward while keeping ω fixed affects inertia.',
      outcomeNote: 'Reduced total rotational inertia at fixed ω means negative external motor torque/work.'
    },
    appc_sem1_frq_e2_u5_p3: {
      title: 'Top-View Block Forces at Top of Circle (Constant omega)', subtitle: 'APPC Exam 2 FRQ • Part (g)',
      template: 'turntable_rod_spring', isFbdTop: true,
      hudLines: [{ text: 'Frictionless groove & const omega => ZERO tangential force!', color: INK.blue }, { text: 'Only inward radial spring force F_s acts downward toward center', color: INK.emerald }],
      setupHint: 'Platform turns steadily CCW at constant angular speed with frictionless radial groove walls.',
      outcomeNote: 'At constant ω without friction, ONLY the inward radial spring force acts at the top position.'
    },

    appc_sem1_frq_e2_u5a_p1: {
      title: 'Bucket + Massive Solid Pulley FBD', subtitle: 'APPC Exam 2A FRQ • Part (a)',
      template: 'pulley_hanging_block', subtype: 'single_pulley', cw: true, massLabel: 'Bucket m',
      hudLines: [{ text: 'Bucket: mg down, T up', color: INK.red }, { text: 'Pulley: T down at rim, Mg down + F_axle up at pivot', color: INK.blue }],
      setupHint: 'Identify every force acting separately on the falling bucket and the massive ceiling pulley.',
      outcomeNote: 'Bucket feels mg down & T up; pulley feels cord tension T at rim, axle reaction, and pulley weight Mg.'
    },
    appc_sem1_frq_e2_u5a_p2: {
      title: 'Deriving Bucket Acceleration a & Cord Tension T', subtitle: 'APPC Exam 2A FRQ • Part (b)-(d)',
      template: 'pulley_hanging_block', subtype: 'single_pulley', cw: true, massLabel: 'Bucket m',
      hudLines: [{ text: 'mg - T = m*a  &  T*R = (1/2 M R^2)(a/R) => T = 1/2 M a', color: INK.blue }, { text: 'a = m*g / (m + M/2),  T = m M g / (2m + M)', color: INK.emerald }],
      setupHint: 'Massive pulley inertia resists spin-up as the bucket unwinds the rope downward.',
      outcomeNote: 'a = m·g / (m + M/2) and T = m·M·g / (2m + M) — pulley inertia lowers acceleration below g!'
    },
    appc_sem1_frq_e2_u5a_p3: {
      title: 'Energy Approach: Bucket Speed After Falling Height H', subtitle: 'APPC Exam 2A FRQ • Part (e)-(f)',
      template: 'pulley_hanging_block', subtype: 'single_pulley', cw: true, massLabel: 'Bucket m',
      hudLines: [{ text: 'm g H = 1/2 m v^2 + 1/2 (1/2 M R^2)(v/R)^2', color: INK.blue }, { text: 'v = sqrt(4 m g H / (2m + M))', color: INK.emerald }],
      setupHint: 'As bucket drops distance H, both bucket and solid pulley gain kinetic energy.',
      outcomeNote: 'm·g·H = ½m·v² + ½I·ω² gives v = √(4m·g·H / (2m + M)).'
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
