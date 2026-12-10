/**
 * Curated Unit 5 Concept-Lab Mappings — APP1 & APPC (Selective Coverage: Diagram + Text-Only Conceptual)
 * Pure arithmetic/plug-and-chug/integration-mechanics items are intentionally omitted.
 * Every lab launches with neutral parameters (no spoilers) and topic-safe equation gating.
 */
(function (global) {
  'use strict';
  var Anim = global.PhysicsSceneAnimator;
  if (!Anim || typeof Anim.registerUnitScenes !== 'function') return;
  var INK = Anim.INK;

  Anim.registerUnitScenes({
    // =========================================================================
    // APP1 5.1: Connecting Linear and Rotational Motion (8 curated)
    // =========================================================================
    app1_unit5_5_1_q1: {
      title: 'Coupled Pulley Radius vs. Angular Accel', subtitle: 'APP1 5.1 • Q1',
      lab: 'pulley_dynamics', defaultMode: 'compare', sameLinearAccel: true,
      hudLines: [
        { text: 'Both blocks share the same linear a', color: INK.emerald },
        { text: 'Non-slipping cord: a = R·alpha ⇒ larger R gives smaller alpha', color: INK.blue }
      ],
      explorePrompt: 'Adjust Pulley Radius R and observe how changing R alters angular speed and α when cords unroll.',
      outcomeNote: 'With equal linear acceleration a = R·α, a larger-radius pulley needs a SMALLER angular acceleration α.'
    },
    app1_unit5_5_1_q2: {
      title: 'Rolling Without Slipping on an Incline', subtitle: 'APP1 5.1 • Q2',
      lab: 'coupled_motion', defaultMode: 'ramp',
      hudLines: [
        { text: 'Rolling without slipping: v_cm = omega·R', color: INK.emerald },
        { text: 'alpha = (v_f / R) / t = v_f / (R·t)', color: INK.blue }
      ],
      explorePrompt: 'Adjust Incline θ and compare Sphere, Disk, and Hoop rolling without slipping down the ramp.',
      outcomeNote: 'Non-slipping rolling ties CM motion to rotation: v_cm = ω·R and α = a / R = v_f / (R·t).'
    },
    app1_unit5_5_1_q3: {
      title: 'Belt-Linked Wheels & Rim Coupling', subtitle: 'APP1 5.1 • Q3',
      lab: 'coupled_motion', defaultMode: 'belt',
      hudLines: [
        { text: 'Non-slipping belt: v_rim,1 = v_rim,2', color: INK.emerald },
        { text: 'R_1·omega_1 = R_2·omega_2 (smaller R spins faster)', color: INK.blue }
      ],
      explorePrompt: 'Slide the R₁ / R₂ ratio and watch how rim coupling locks linear belt speed while changing angular speeds.',
      outcomeNote: 'A shared non-slipping belt forces equal rim speed v = R₁·ω₁ = R₂·ω₂, so a smaller wheel spins faster.'
    },
    app1_unit5_5_1_q4: {
      title: 'Linear Speed v vs. Radial Distance r', subtitle: 'APP1 5.1 • Q4',
      lab: 'disk_kinematics', defaultParams: { w0: 2.5, alpha: 0.0, rFrac: 0.80 },
      hudLines: [
        { text: 'Rigid body: angular speed omega is uniform everywhere', color: INK.emerald },
        { text: 'Tangential speed: v = r·omega (larger r ⇒ larger v)', color: INK.blue }
      ],
      explorePrompt: 'Move Point P outward and inward while ω is constant, comparing inner Point A against Point P.',
      outcomeNote: 'Every point on a rigid rotating body has identical ω, while tangential speed v = r·ω scales linearly with radius r.'
    },
    app1_unit5_5_1_q5: {
      title: 'Spinning From Rest: Tangential v(r, θ, t)', subtitle: 'APP1 5.1 • Q5',
      lab: 'disk_kinematics', defaultParams: { w0: 0.0, alpha: 1.5, rFrac: 0.85 },
      hudLines: [
        { text: 'From rest, constant alpha ⇒ omega_f = 2·Delta theta / t', color: INK.emerald },
        { text: 'Tangential speed at P: v = r·omega = 2·r·Delta theta / t', color: INK.blue }
      ],
      explorePrompt: 'Start ω₀ at 0 with nonzero α, and sweep Point P radius to watch both ω(t) and tangential speed v grow.',
      outcomeNote: 'With uniform α from rest, average ω is half of final ω, giving v = r·ω_f = 2·r·Δθ / t.'
    },
    app1_unit5_5_1_q6: {
      title: 'Uniform α & Tangential Acceleration a_t', subtitle: 'APP1 5.1 • Q6',
      lab: 'disk_kinematics', defaultParams: { w0: 0.5, alpha: 1.5, rFrac: 0.85 },
      hudLines: [
        { text: 'Rigid rotation: same alpha at every radius', color: INK.emerald },
        { text: 'Tangential acceleration: a_t = r·alpha (scales with r)', color: INK.blue }
      ],
      explorePrompt: 'Compare inner Point A vs. adjustable outer Point P as angular acceleration α spins up the disk.',
      outcomeNote: 'Both points share the same α, so outer radii experience greater tangential speed v = r·ω and tangential acceleration a_t = r·α.'
    },
    app1_unit5_5_1_q7: {
      title: 'Unwinding Cord Speed vs. Axle Radius', subtitle: 'APP1 5.1 • Q7',
      lab: 'pulley_dynamics', defaultMode: 'compare', sameLinearAccel: false,
      hudLines: [
        { text: 'String speed equals rim tangential speed: v = R·omega', color: INK.emerald },
        { text: 'For fixed omega, larger radius R gives faster linear v', color: INK.blue }
      ],
      explorePrompt: 'Adjust Radius R and notice how unwinding speed and angular rate couple along a taut string.',
      outcomeNote: 'For a given angular speed ω, string speed v = R·ω is directly proportional to axle radius R.'
    },
    app1_unit5_5_1_q8: {
      title: 'Rigid Rotation: Uniform ω vs. Varying v', subtitle: 'APP1 5.1 • Q8',
      lab: 'disk_kinematics', defaultParams: { w0: 2.0, alpha: 0.0, rFrac: 0.80 },
      hudLines: [
        { text: 'All points on rigid body share the same omega', color: INK.emerald },
        { text: 'Linear speed scales with distance: v = r·omega', color: INK.blue }
      ],
      explorePrompt: 'Slide Point P along the radial spoke to compare angular motion vs. tangential velocity arrows.',
      outcomeNote: 'Outer points move at higher tangential speed v = r·ω while sweeping through identical Δθ and ω.'
    },

    // =========================================================================
    // APP1 5.2: Rotational Kinematics (3 curated conceptual/graph questions)
    // =========================================================================
    app1_unit5_5_2_q1: {
      title: 'Angular Displacement From ω(t) Area', subtitle: 'APP1 5.2 • Q1',
      lab: 'disk_kinematics', defaultParams: { w0: 3.0, alpha: -1.0, rFrac: 0.70 },
      hudLines: [
        { text: 'Area under omega(t) curve equals Delta theta', color: INK.emerald },
        { text: 'Delta theta = ½(omega_0 + omega_f)·t', color: INK.blue }
      ],
      explorePrompt: 'Adjust initial ω₀ and α and watch how the shaded area under ω(t) corresponds to total angle swept.',
      outcomeNote: 'Just like v(t) area gives Δx, the shaded area under ω(t) equals the net angular displacement Δθ.'
    },
    app1_unit5_5_2_q4: {
      title: 'Linear ω(t) Graph & Constant α Slope', subtitle: 'APP1 5.2 • Q4',
      lab: 'disk_kinematics', defaultParams: { w0: 1.0, alpha: 1.5, rFrac: 0.75 },
      hudLines: [
        { text: 'Slope of omega(t) line = angular acceleration alpha', color: INK.emerald },
        { text: 'omega(t) = omega_0 + alpha·t (constant slope)', color: INK.blue }
      ],
      explorePrompt: 'Vary α between negative, zero, and positive values and inspect the slope of the ω(t) graph.',
      outcomeNote: 'A straight-line ω(t) graph means constant slope Δω/Δt, i.e., constant angular acceleration α.'
    },
    app1_unit5_5_2_q6: {
      title: 'CCW Spin With CW Angular Acceleration', subtitle: 'APP1 5.2 • Q6',
      lab: 'disk_kinematics', defaultParams: { w0: 3.5, alpha: -2.0, rFrac: 0.75 },
      hudLines: [
        { text: 'Opposite signs (omega_0 > 0, alpha < 0) ⇒ slows down first', color: INK.emerald },
        { text: 'Reaches omega = 0 before reversing direction', color: INK.blue }
      ],
      explorePrompt: 'Give ω₀ and α opposite signs (e.g., ω₀ > 0, α < 0) and watch when the disk stops and reverses.',
      outcomeNote: 'When ω and α have opposite signs, rotation slows toward zero before reversing into the direction of α.'
    },

    // =========================================================================
    // APP1 5.3: Torque Calculations and Vector Forces (9 curated)
    // =========================================================================
    app1_unit5_5_3_q1: {
      title: 'Torque Magnitude vs. Angle θ & Radius r', subtitle: 'APP1 5.3 • Q1',
      lab: 'torque_lever_lab', defaultMode: 'free',
      hudLines: [
        { text: 'tau = r·F·sin theta (only perpendicular force counts)', color: INK.emerald }
      ],
      explorePrompt: 'Drag Distance r and Angle θ from 0° to 180° and watch how the lever arm r_⊥ changes rotation.',
      outcomeNote: 'Torque τ = r·F·sin θ depends on both r and sin θ — radial components (θ = 0° or 180°) create zero torque.'
    },
    app1_unit5_5_3_q2: {
      title: 'Combined Torques About a Common Axis', subtitle: 'APP1 5.3 • Q2',
      lab: 'torque_lever_lab', defaultMode: 'balance',
      hudLines: [
        { text: 'Same-sense torques add: tau_net = tau_1 + tau_2', color: INK.emerald }
      ],
      explorePrompt: 'Toggle Equilibrium mode and vary both r and θ to test how opposing vs. assisting torques combine.',
      outcomeNote: 'Torques tending to rotate in the same sense (both CW or both CCW) add; opposite-sense torques subtract.'
    },
    app1_unit5_5_3_q3: {
      title: 'Comparing Forces Across Radii on a Beam', subtitle: 'APP1 5.3 • Q3',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.65, angleDeg: 90, forceMag: 1.25 },
      hudLines: [
        { text: 'For perpendicular F, tau = r·F (scales linearly with r)', color: INK.emerald }
      ],
      explorePrompt: 'Keep θ near 90° and sweep Distance r from pivot to tip to compare spin-up torque.',
      outcomeNote: 'When F is perpendicular (sin θ = 1), torque scales directly with lever-arm distance r from the pivot.'
    },
    app1_unit5_5_3_q4: {
      title: 'Perpendicular Force Component F_⊥', subtitle: 'APP1 5.3 • Q4',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.80, angleDeg: 45, forceMag: 1.50 },
      hudLines: [
        { text: 'tau = r·F_perp = r·F·sin theta (parallel component does 0 torque)', color: INK.emerald }
      ],
      explorePrompt: 'Turn Vectors on and drag Angle θ — compare the dashed F_⊥ component against total force F.',
      outcomeNote: 'Only the perpendicular component F_⊥ = F·sin θ twists the bar; the radial component pulls straight through the hinge.'
    },
    app1_unit5_5_3_q5: {
      title: 'Line of Action & Lever Arm r_⊥', subtitle: 'APP1 5.3 • Q5',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.85, angleDeg: 55, forceMag: 1.25 },
      hudLines: [
        { text: 'Lever arm r_perp = perpendicular distance from pivot to force line', color: INK.emerald },
        { text: 'tau = F·r_perp', color: INK.blue }
      ],
      explorePrompt: 'Trace the green dashed r_⊥ line from the pivot to the red force line of action as you sweep θ.',
      outcomeNote: 'The shortest distance from pivot to the force line of action is the lever arm r_⊥ = r·sin θ.'
    },
    app1_unit5_5_3_q6: {
      title: 'Zero Torque Through the Pivot Axis', subtitle: 'APP1 5.3 • Q6',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.90, angleDeg: 10, forceMag: 1.50 },
      hudLines: [
        { text: 'Force line aimed through pivot (theta = 0° or 180°) ⇒ r_perp = 0', color: INK.red }
      ],
      explorePrompt: 'Drag Angle θ all the way to 0° or 180° — observe what happens to the rod’s spin even with max Force F!',
      outcomeNote: 'Any force whose line of action passes through the pivot has r_⊥ = 0 and produces ZERO torque.'
    },
    app1_unit5_5_3_q7: {
      title: 'Balancing Gravity Torque With a Support Force', subtitle: 'APP1 5.3 • Q7',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.85, angleDeg: 45, forceMag: 1.25 },
      hudLines: [
        { text: 'Vertical equilibrium: r_support·F·sin theta balances CM weight torque', color: INK.emerald }
      ],
      explorePrompt: 'In Equilibrium mode, lower Angle θ and watch the balancing force needed to keep Στ = 0.',
      outcomeNote: 'Tilted support cables supply τ = r·T·sin θ; shallower angles reduce sin θ, requiring larger tension.'
    },
    app1_unit5_5_3_q8: {
      title: 'Net Sign of Multi-Force Torques on a Rod', subtitle: 'APP1 5.3 • Q8',
      lab: 'torque_lever_lab', defaultMode: 'balance',
      hudLines: [
        { text: 'Net torque = Sum(r_i·F_i·sin theta_i) with CCW (+), CW (-)', color: INK.emerald }
      ],
      explorePrompt: 'Vary Force F, r, and θ in Equilibrium vs. Free Spin mode to compare competing clockwise/CCW torques.',
      outcomeNote: 'Each force contributes ±r·F·sin θ; only an imbalance in signed torques changes angular motion.'
    },
    app1_unit5_5_3_q9: {
      title: 'Angle θ Between Force F and Position Vector r', subtitle: 'APP1 5.3 • Q9',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.75, angleDeg: 35, forceMag: 1.50 },
      hudLines: [
        { text: 'tau = r·F·sin theta peaks at theta = 90° and vanishes at 0° / 180°', color: INK.emerald }
      ],
      explorePrompt: 'Sweep Angle θ across 30°, 60°, 90°, and 150° — note which angle yields the fastest spin-up.',
      outcomeNote: 'Torque varies as sin θ: maximum at 90°, equal magnitude at supplementary angles (e.g. 30° & 150°), zero at 0°/180°.'
    },

    // =========================================================================
    // APP1 5.4: Rotational Inertia (9 curated — includes q2 text-only)
    // =========================================================================
    app1_unit5_5_4_q1: {
      title: 'Point Masses & r² Inertia Scaling', subtitle: 'APP1 5.4 • Q1',
      lab: 'inertia_lab', defaultMode: 'masses', defaultParams: { rFrac: 0.75, massScale: 1.0 },
      hudLines: [
        { text: 'Rotational inertia of particles: I = Sum m·r²', color: INK.blue }
      ],
      explorePrompt: 'Slide Mass Radius r outward vs. inward and watch the Rotational Inertia and Spin-Up bars respond.',
      outcomeNote: 'Because I = Σ m·r², moving mass twice as far from the axis multiplies its rotational inertia by 4.'
    },
    app1_unit5_5_4_q2: {
      title: 'Shifting Axis Away From Center of Mass', subtitle: 'APP1 5.4 • Q2',
      lab: 'inertia_lab', defaultMode: 'parallel_axis', defaultParams: { axisShift: 0.25, massScale: 1.0 },
      hudLines: [
        { text: 'Parallel-axis theorem: I = I_cm + M·d² (minimum at CM!)', color: INK.emerald }
      ],
      explorePrompt: 'Slide Axis Shift d from 0 (Center of Mass) outward toward the end and watch inertia I grow.',
      outcomeNote: 'Rotational inertia is ALWAYS smallest about the CM axis; any shift d adds M·d² to I.'
    },
    app1_unit5_5_4_q3: {
      title: 'Same Mass Along vs. Across Symmetry Axes', subtitle: 'APP1 5.4 • Q3',
      lab: 'inertia_lab', defaultMode: 'shapes',
      hudLines: [
        { text: 'More mass located farther from axis ⇒ larger I ⇒ smaller alpha', color: INK.blue }
      ],
      explorePrompt: 'Compare how Sphere, Disk, and Hoop accelerate under identical torque when mass is placed farther out.',
      outcomeNote: 'Mass distributed farther from the rotation axis yields larger rotational inertia I.'
    },
    app1_unit5_5_4_q4: {
      title: 'Parallel-Axis Theorem I = I_cm + M·d²', subtitle: 'APP1 5.4 • Q4',
      lab: 'inertia_lab', defaultMode: 'parallel_axis', defaultParams: { axisShift: 0.35, massScale: 1.0 },
      hudLines: [
        { text: 'I = I_cm + M·d² scales quadratically with axis offset d', color: INK.emerald }
      ],
      explorePrompt: 'Compare d = 0, d = 0.25 L, and d = 0.50 L on the Inertia bar to see quadratic growth with shift d.',
      outcomeNote: 'Moving the parallel axis by d adds M·d² to I_cm, sharply slowing angular oscillation/acceleration.'
    },
    app1_unit5_5_4_q5: {
      title: 'Symmetric Sphere-Rod Mass Distribution', subtitle: 'APP1 5.4 • Q5',
      lab: 'inertia_lab', defaultMode: 'masses', defaultParams: { rFrac: 0.65, massScale: 1.25 },
      hudLines: [
        { text: 'I = m_1·r_1² + m_2·r_2² depends on squared distance from pivot', color: INK.blue }
      ],
      explorePrompt: 'Tweak both Mass M and Radius r — notice which parameter changes Inertia I more dramatically.',
      outcomeNote: 'Radial distance r enters squared (r²), dominating linear changes in mass m.'
    },
    app1_unit5_5_4_q6: {
      title: 'Effect of Pivot Axis Placement on I', subtitle: 'APP1 5.4 • Q6',
      lab: 'inertia_lab', defaultMode: 'parallel_axis', defaultParams: { axisShift: 0.50, massScale: 1.0 },
      hudLines: [
        { text: 'Only distances from the ACTUAL pivot axis enter I = Sum m·r²', color: INK.emerald }
      ],
      explorePrompt: 'Shift the axis away from CM and watch how off-center mass slows down rotational response.',
      outcomeNote: 'Moving the pivot from CM to one end moves the CM half a length away, greatly raising I.'
    },
    app1_unit5_5_4_q7: {
      title: 'Hollow vs. Solid Distribution Comparison', subtitle: 'APP1 5.4 • Q7',
      lab: 'inertia_lab', defaultMode: 'shapes',
      hudLines: [
        { text: 'Rim-heavy Hoop (I = M·R²) resists spin more than Disk (½M·R²)', color: INK.blue }
      ],
      explorePrompt: 'Watch Sphere, Disk, and Hoop respond to identical torque — notice which wheel winds up slowest.',
      outcomeNote: 'Having a higher fraction of mass near the outer rim gives a hoop larger I than a solid disk or sphere.'
    },
    app1_unit5_5_4_q8: {
      title: 'Composite Rigid Frame Inertia Summation', subtitle: 'APP1 5.4 • Q8',
      lab: 'inertia_lab', defaultMode: 'masses', defaultParams: { rFrac: 0.85, massScale: 1.0 },
      hudLines: [
        { text: 'Total inertia adds cleanly: I_total = I_1 + I_2 + ...', color: INK.emerald }
      ],
      explorePrompt: 'Explore how moving outer frame elements farther from the rotation axis multiplies total inertia I.',
      outcomeNote: 'Rotational inertia is scalar and additive: sum mr² + I_cm + Md² for every segment about the same axis.'
    },
    app1_unit5_5_4_q9: {
      title: 'Combining Rod and Mass Components', subtitle: 'APP1 5.4 • Q9',
      lab: 'inertia_lab', defaultMode: 'parallel_axis', defaultParams: { axisShift: 0.30, massScale: 1.25 },
      hudLines: [
        { text: 'Shift axis ⇒ apply I = I_cm + M·d² to each component', color: INK.emerald }
      ],
      explorePrompt: 'Sweep Axis Shift d and Mass M together to see how total system inertia sums every piece.',
      outcomeNote: 'Each rigid component contributes its own CM inertia plus M·d² relative to the shared pivot axis.'
    },

    // =========================================================================
    // APP1 5.5: Rotational Equilibrium & Newton's 1st Law (9 curated — incl q5)
    // =========================================================================
    app1_unit5_5_5_q1: {
      title: 'Static Equilibrium With Hinge Reaction Force', subtitle: 'APP1 5.5 • Q1',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.90, angleDeg: 90, forceMag: 1.25 },
      hudLines: [
        { text: 'Equilibrium requires BOTH Sum F = 0 AND Sum tau = 0', color: INK.emerald }
      ],
      explorePrompt: 'Use Equilibrium mode to see how a balancing torque matches a downward load to keep the bar level.',
      outcomeNote: 'A hinge supplies whatever linear reaction force keeps ΣF = 0 while exerting zero torque about itself.'
    },
    app1_unit5_5_5_q2: {
      title: 'Static Pulley System Balancing Equal Torques', subtitle: 'APP1 5.5 • Q2',
      lab: 'pulley_dynamics', defaultMode: 'compare',
      hudLines: [
        { text: 'Zero angular acceleration ⇒ equal opposing torques on wheel', color: INK.emerald }
      ],
      explorePrompt: 'Compare unequal radii R_A vs. R_B to see why equal forces on unequal radii cannot stay at rest.',
      outcomeNote: 'In rotational equilibrium (α = 0), tensions must satisfy R₁·T₁ = R₂·T₂ so net torque is zero.'
    },
    app1_unit5_5_5_q3: {
      title: 'Zero Net Torque ⇒ Constant ω (Newton 1st)', subtitle: 'APP1 5.5 • Q3',
      lab: 'disk_kinematics', defaultParams: { w0: 2.5, alpha: 0.0, rFrac: 0.75 },
      hudLines: [
        { text: 'tau_net = 0 ⇒ alpha = 0 ⇒ angular velocity omega stays constant', color: INK.emerald }
      ],
      explorePrompt: 'Set Angular α = 0 while ω₀ ≠ 0 and observe the flat ω(t) line and steady spin.',
      outcomeNote: 'Once opposing torques balance to Στ = 0, angular acceleration stops (α = 0) and the object coasts at constant ω.'
    },
    app1_unit5_5_5_q4: {
      title: 'Reading Rotational Equilibrium From ω(t)', subtitle: 'APP1 5.5 • Q4',
      lab: 'disk_kinematics', defaultParams: { w0: 2.0, alpha: 0.0, rFrac: 0.70 },
      hudLines: [
        { text: 'Rotational equilibrium means alpha = slope of omega(t) = 0', color: INK.emerald }
      ],
      explorePrompt: 'Compare α = 0 (horizontal ω graph) vs. any nonzero α slope on the ω(t) plotter.',
      outcomeNote: 'Rotational equilibrium (Στ = 0) means constant angular velocity — a flat horizontal line on an ω(t) graph.'
    },
    app1_unit5_5_5_q5: {
      title: 'Door & Spring Rotational Equilibrium', subtitle: 'APP1 5.5 • Q5',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.80, angleDeg: 60, forceMag: 1.50 },
      hudLines: [
        { text: 'At rest: counter-torque matches max applied torque', color: INK.emerald }
      ],
      explorePrompt: 'Change Distance r and Angle θ in Equilibrium mode to observe how counter-torque holds the bar still.',
      outcomeNote: 'To keep a hinged door/bar stationary, applied torque must match the resisting torque about the hinge.'
    },
    app1_unit5_5_5_q6: {
      title: 'Lever Arm Orientation & Balance Condition', subtitle: 'APP1 5.5 • Q6',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.70, angleDeg: 40, forceMag: 1.25 },
      hudLines: [
        { text: 'Only pivot-to-line lever arm r_perp produces gravity/normal torque', color: INK.emerald }
      ],
      explorePrompt: 'Tilt Force Angle θ away from 90° in Equilibrium mode and track the shrinking emerald r_⊥ segment.',
      outcomeNote: 'Balancing torques requires r₁·F₁·sin θ₁ = r₂·F₂·sin θ₂; forces through the pivot add zero torque.'
    },
    app1_unit5_5_5_q7: {
      title: 'Finding the Third Balancing Torque', subtitle: 'APP1 5.5 • Q7',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.75, angleDeg: 90, forceMag: 1.50 },
      hudLines: [
        { text: 'Sigma tau = tau_1 + tau_2 + tau_3 = 0 ⇒ tau_3 opposes tau_1 + tau_2', color: INK.emerald }
      ],
      explorePrompt: 'Adjust F and r in Equilibrium mode to watch how opposing torques cancel to zero net rotation.',
      outcomeNote: 'When two torques act in the same sense, the third balancing force must supply equal magnitude in the opposite sense.'
    },
    app1_unit5_5_5_q8: {
      title: 'Unequal Lever Arms in Static Balance', subtitle: 'APP1 5.5 • Q8',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.50, angleDeg: 90, forceMag: 1.75 },
      hudLines: [
        { text: 'F_1·r_1 = F_2·r_2 ⇒ closer to pivot requires larger Force', color: INK.emerald }
      ],
      explorePrompt: 'Move r closer to the pivot in Equilibrium mode and notice how much stronger the Force must become.',
      outcomeNote: 'Shorter lever arm demands proportionally larger force (r₁·F₁ = r₂·F₂) to maintain rotational balance.'
    },
    app1_unit5_5_5_q9: {
      title: 'Steady Spin ⇒ Zero Net Torque', subtitle: 'APP1 5.5 • Q9',
      lab: 'disk_kinematics', defaultParams: { w0: 3.0, alpha: 0.0, rFrac: 0.75 },
      hudLines: [
        { text: 'Constant omega ⇒ alpha = 0 ⇒ braking torque balances drive torque', color: INK.emerald }
      ],
      explorePrompt: 'Watch steady rotation (α = 0) and confirm that tangential acceleration a_t vanishes even while moving.',
      outcomeNote: 'A wheel turning at constant angular velocity is in rotational equilibrium (Στ = 0), so opposing torques match.'
    },

    // =========================================================================
    // APP1 5.6: Newton's 2nd Law in Rotational Form (9 curated)
    // =========================================================================
    app1_unit5_5_6_q1: {
      title: 'Equal Torque on Unequal Lever / Inertia', subtitle: 'APP1 5.6 • Q1',
      lab: 'inertia_lab', defaultMode: 'shapes',
      hudLines: [
        { text: 'alpha = tau_net / I (for equal tau, larger I gives smaller alpha)', color: INK.blue }
      ],
      explorePrompt: 'Observe three objects receiving identical torque — watch how rotational inertia sets angular acceleration.',
      outcomeNote: 'Newton’s 2nd Law for rotation gives α = τ_net / I: doubling inertia I halves α for the same torque.'
    },
    app1_unit5_5_6_q2: {
      title: 'Moving Masses Inward Boosts α = τ / I', subtitle: 'APP1 5.6 • Q2',
      lab: 'inertia_lab', defaultMode: 'masses', defaultParams: { rFrac: 0.85, massScale: 1.0 },
      hudLines: [
        { text: 'Smaller radius r sharply lowers I = Sum m·r², boosting alpha = tau / I', color: INK.emerald }
      ],
      explorePrompt: 'Slide Mass Radius r from 0.95 down to 0.25 and watch the Spin-Up Rate bar (α) jump!',
      outcomeNote: 'Under constant torque τ, pulling masses closer to the axis shrinks I = Σ m·r² and boosts α = τ / I.'
    },
    app1_unit5_5_6_q3: {
      title: 'Coupled Block + Massive Pulley Dynamics', subtitle: 'APP1 5.6 • Q3',
      lab: 'pulley_dynamics', defaultMode: 'single', defaultParams: { radiusR: 1.0, pulleyMass: 2.0, hangMass: 1.0 },
      hudLines: [
        { text: 'm·g - T = m·a and T·R = I·alpha (with a = R·alpha)', color: INK.blue },
        { text: 'Larger pulley mass M lowers acceleration a < g', color: INK.emerald }
      ],
      explorePrompt: 'Increase Pulley Mass M from 0 (ideal) to 4 m₀ and watch both acceleration a/g and tension T/mg change.',
      outcomeNote: 'Spinning up a massive pulley steals part of m·g, so T is nonzero and block acceleration a < g.'
    },
    app1_unit5_5_6_q4: {
      title: 'Sliding Blocks Outward Raises I & Slows Spin', subtitle: 'APP1 5.6 • Q4',
      lab: 'impulse_coupling', defaultMode: 'turntable_slide', defaultParams: { rFrac: 0.35 },
      hudLines: [
        { text: 'As blocks move outward, I = I_0 + m·r² rises ⇒ smaller alpha = tau / I', color: INK.emerald }
      ],
      explorePrompt: 'Slide Radius r outward on the rotating turntable and track total Rotational Inertia I.',
      outcomeNote: 'Moving mass radially outward increases system rotational inertia I, reducing α = τ / I for a fixed torque.'
    },
    app1_unit5_5_6_q5: {
      title: 'Free-Body Pivot Force vs. Rotational Dynamics', subtitle: 'APP1 5.6 • Q5',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.70, angleDeg: 90, forceMag: 1.50 },
      hudLines: [
        { text: 'Pivot force enters Sum F = m·a_cm even while exerting zero torque', color: INK.emerald }
      ],
      explorePrompt: 'Explore how off-center forces both accelerate the CM and spin the rod around its hinge.',
      outcomeNote: 'The hinge supplies zero torque about itself (r = 0) while supplying the linear constraint force so CM follows a = α·r_cm.'
    },
    app1_unit5_5_6_q6: {
      title: 'Rolling at Constant Speed ⇒ Zero Net τ', subtitle: 'APP1 5.6 • Q6',
      lab: 'disk_kinematics', defaultParams: { w0: 2.5, alpha: 0.0, rFrac: 0.75 },
      hudLines: [
        { text: 'Constant omega and v ⇒ a = 0 and alpha = 0 ⇒ Sigma tau = 0', color: INK.emerald }
      ],
      explorePrompt: 'Check α = 0 on the disk explorer — note that zero net torque sustains steady motion without slowing.',
      outcomeNote: 'Constant translational and rotational speed implies a = 0 and α = 0, so both ΣF = 0 and Στ = 0.'
    },
    app1_unit5_5_6_q7: {
      title: 'Torque → α → Tangential Accel a_t = r·α', subtitle: 'APP1 5.6 • Q7',
      lab: 'disk_kinematics', defaultParams: { w0: 0.0, alpha: 1.5, rFrac: 0.80 },
      hudLines: [
        { text: 'alpha = tau / I, then tangential a_t = r·alpha scales with r', color: INK.blue }
      ],
      explorePrompt: 'Adjust both Angular α and Point P Radius r to watch the yellow a_t arrow scale proportionally.',
      outcomeNote: 'Applied torque sets angular acceleration α = τ / I, which gives tangential acceleration a_t = r·α at radius r.'
    },
    app1_unit5_5_6_q8: {
      title: 'Tension Torque Unwinding a Uniform Disk', subtitle: 'APP1 5.6 • Q8',
      lab: 'pulley_dynamics', defaultMode: 'single', defaultParams: { radiusR: 1.0, pulleyMass: 2.0, hangMass: 1.0 },
      hudLines: [
        { text: 'Cord tension torque tau = R·T ⇒ alpha = R·T / I ⇒ a_t = R²·T / I', color: INK.blue }
      ],
      explorePrompt: 'Vary Radius R and Pulley Mass M to inspect how disk inertia controls unwinding acceleration.',
      outcomeNote: 'String tension exerts τ = R·T on a solid disk (I = ½MR²), coupling angular acceleration α directly to rim motion.'
    },
    app1_unit5_5_6_q9: {
      title: 'Opposing vs. Assisting Tangential Forces', subtitle: 'APP1 5.6 • Q9',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.90, angleDeg: 90, forceMag: 1.25 },
      hudLines: [
        { text: 'Same-sense rim torques add (tau_net = tau_1 + tau_2); opposing cancel', color: INK.emerald }
      ],
      explorePrompt: 'Switch between Free Spin and Equilibrium mode to see adding vs. canceling torques at the rim.',
      outcomeNote: 'Net torque determines α = τ_net / I: equal-radius tangential forces add when aligned in spin sense and subtract when opposed.'
    },

    // =========================================================================
    // APP1 Semester 1 Rotational FRQs (13 curated parts)
    // =========================================================================
    app1_sem1_frq_u5_3_p1: {
      title: 'Paper Rolls: Free-Body Forces Compare', subtitle: 'APP1 Sem 1 FRQ • Paper Rolls (a)',
      lab: 'pulley_dynamics', defaultMode: 'unroll',
      hudLines: [
        { text: 'Dropped roll: m·g only | Tethered roll: m·g down + T up', color: INK.emerald }
      ],
      explorePrompt: 'Observe the left (dropped) vs. right (tethered) paper rolls and identify which forces act on each.',
      outcomeNote: 'The dropped roll experiences only gravity m·g; the tethered roll also feels upward strip tension T.'
    },
    app1_sem1_frq_u5_3_p2: {
      title: 'Paper Rolls: Linear Accel Ratio a_2 = ⅔ g', subtitle: 'APP1 Sem 1 FRQ • Paper Rolls (b)',
      lab: 'pulley_dynamics', defaultMode: 'unroll',
      hudLines: [
        { text: 'm·g - T = m·a and T·R = ½M·R²·(a/R) ⇒ a_2 = ⅔·g', color: INK.blue }
      ],
      explorePrompt: 'Watch how Roll 2 unwinds more slowly than Roll 1 yet starts lower so they reach the floor together.',
      outcomeNote: 'Strip tension delivers torque T·R = I·α, absorbing one-third of gravitational acceleration (a₂ = ⅔g).'
    },
    app1_sem1_frq_u5_3_p3: {
      title: 'Paper Rolls: Velocity-Time Graph Slopes', subtitle: 'APP1 Sem 1 FRQ • Paper Rolls (c)',
      lab: 'pulley_dynamics', defaultMode: 'unroll',
      hudLines: [
        { text: 'Slope dv/dt = a ⇒ Roll 2 slope (⅔·g) is smaller than Roll 1 (g)', color: INK.emerald }
      ],
      explorePrompt: 'Compare the speed-up rate (acceleration) of Roll 1 vs. tethered Roll 2 over identical fall times.',
      outcomeNote: 'A smaller downward acceleration (a₂ = ⅔g < g) gives Roll 2 a shallower v(t) slope reaching a lower final speed.'
    },
    app1_sem1_frq_u5_3_p4: {
      title: 'Paper Rolls: Linking Force to Kinematics', subtitle: 'APP1 Sem 1 FRQ • Paper Rolls (d)',
      lab: 'pulley_dynamics', defaultMode: 'unroll',
      hudLines: [
        { text: 'Upward tension T reduces net force ⇒ smaller slope on v(t)', color: INK.blue }
      ],
      explorePrompt: 'Re-run the Paper Rolls lab and connect upward strip tension T directly to Roll 2’s smaller acceleration.',
      outcomeNote: 'Because upward tension T opposes weight, F_net = mg − T < mg, explaining Roll 2’s smaller v(t) slope.'
    },
    app1_sem1_frq_u5_cue_p1: {
      title: 'Billiard Ball Sliding: Linear Slowdown v(t)', subtitle: 'APP1 Sem 1 FRQ • Cue Ball (a)',
      lab: 'impulse_coupling', defaultMode: 'cue_strike', defaultParams: { hitHeight: 'center' },
      hudLines: [
        { text: 'Kinetic friction f_k = mu_k·m·g opposes forward sliding ⇒ v(t) = v_0 - mu_k·g·t', color: INK.red }
      ],
      explorePrompt: 'Compare Striking At CM vs. Below CM vs. Sweet Spot — track the blue v_cm curve as f_k acts.',
      outcomeNote: 'When struck at center height (ω₀ = 0), backward friction f_k = μₖmg linearly reduces v(t) while spinning up the ball.'
    },
    app1_sem1_frq_u5_cue_p2: {
      title: 'Billiard Ball: Friction Spins Up ω(t)', subtitle: 'APP1 Sem 1 FRQ • Cue Ball (b)',
      lab: 'impulse_coupling', defaultMode: 'cue_strike', defaultParams: { hitHeight: 'center' },
      hudLines: [
        { text: 'Friction torque tau = R·f_k ⇒ alpha = 5·mu_k·g / (2R)', color: INK.emerald }
      ],
      explorePrompt: 'Watch the green ωR curve climb until it meets the blue v_cm curve — notice when f_k disappears!',
      outcomeNote: 'Backward f_k exerts forward-rolling torque R·f_k = (⅖MR²)α, spinning up ω(t) linearly until slipping stops.'
    },
    app1_sem1_frq_u5_cue_p3: {
      title: 'Time to Reach Pure Rolling (v_cm = ω·R)', subtitle: 'APP1 Sem 1 FRQ • Cue Ball (c)',
      lab: 'impulse_coupling', defaultMode: 'cue_strike', defaultParams: { hitHeight: 'center' },
      hudLines: [
        { text: 'Slipping ends when v(t) = R·omega(t) ⇒ t = 2·v_0 / (7·mu_k·g)', color: INK.blue }
      ],
      explorePrompt: 'Test different strike heights (Below, At CM, Sweet Spot) and watch where v_cm and ωR lock together.',
      outcomeNote: 'Pure rolling begins the instant v(t) = ω(t)R, after which contact velocity is zero and static friction does no work.'
    },
    app1_sem1_frq_u5_cue_p4: {
      title: 'Angular Momentum About Table Point P', subtitle: 'APP1 Sem 1 FRQ • Cue Ball (d)',
      lab: 'impulse_coupling', defaultMode: 'cue_strike', defaultParams: { hitHeight: 'center' },
      hudLines: [
        { text: 'About surface point P, f_k line passes right through P ⇒ tau_P = 0 ⇒ L_P conserved', color: INK.emerald }
      ],
      explorePrompt: 'Notice the red f_k vector runs right along the table surface (through P) — what torque does it exert about P?',
      outcomeNote: 'Because friction acts right along the tabletop, its lever arm about table point P is zero, conserving L_P.'
    },
    app1_sem1_frq_ed_p1a: {
      title: 'ED Procedure: Rotating Platform & Clay', subtitle: 'APP1 Sem 1 ED FRQ • Platform (a)',
      lab: 'impulse_coupling', defaultMode: 'clay_drop', defaultParams: { rFrac: 0.75 },
      hudLines: [
        { text: 'Drop clay of mass m at radius r onto platform; measure omega_0 and omega_f', color: INK.emerald }
      ],
      explorePrompt: 'Adjust Clay Drop Radius r and observe how initial ω₀ and final ω_f change upon sticking.',
      outcomeNote: 'Dropping clay vertically creates no external axial torque; measuring ω₀, ω_f, m, and r lets you solve for I₀.'
    },
    app1_sem1_frq_ed_p1b: {
      title: 'ED Linearization: Solving for Platform I₀', subtitle: 'APP1 Sem 1 ED FRQ • Platform (b)',
      lab: 'impulse_coupling', defaultMode: 'clay_drop', defaultParams: { rFrac: 0.75 },
      hudLines: [
        { text: 'I_0·omega_0 = (I_0 + m·r²)·omega_f ⇒ omega_0/omega_f = 1 + (m·r²)/I_0', color: INK.blue }
      ],
      explorePrompt: 'Slide Radius r outward and watch the ratio ω₀/ω_f step drop increase as added m·r² grows.',
      outcomeNote: 'Conservation of L gives ω₀/ω_f = 1 + (m·r²)/I₀, so plotting ω₀/ω_f vs. m·r² has slope 1/I₀.'
    },
    app1_sem1_frq_ed_p2: {
      title: 'Clay Mass Effect on Angular Speed Ratio', subtitle: 'APP1 Sem 1 ED FRQ • Platform (c)',
      lab: 'impulse_coupling', defaultMode: 'clay_drop', defaultParams: { rFrac: 0.85 },
      hudLines: [
        { text: 'Larger added m·r² slows omega_f more steeply per drop', color: INK.emerald }
      ],
      explorePrompt: 'Vary Radius r to simulate larger vs. smaller added rotational inertia m·r² on the ω(t) step chart.',
      outcomeNote: 'Increasing dropped inertia m·r² directly increases (ω₀ − ω_f)/ω_f, giving linear data to extract I₀.'
    },
    app1_sem1_frq_ed_p3: {
      title: 'Linearized Inertia Analysis vs. r', subtitle: 'APP1 Sem 1 ED FRQ • Platform (d)',
      lab: 'impulse_coupling', defaultMode: 'clay_drop', defaultParams: { rFrac: 0.75 },
      hudLines: [
        { text: 'Slope of (omega_0 / omega_f) vs. M gives R² / I_0', color: INK.blue }
      ],
      explorePrompt: 'Verify qualitatively how doubling r quadruples the drop in ω_f due to the r² factor.',
      outcomeNote: 'Using ω₀/ω_f = 1 + (R²/I₀)·M yields slope R²/I₀ on a linear best-fit plot.'
    },
    app1_sem1_frq_ed_p4: {
      title: 'Extracting Platform Rotational Inertia I₀', subtitle: 'APP1 Sem 1 ED FRQ • Platform (e)',
      lab: 'impulse_coupling', defaultMode: 'clay_drop', defaultParams: { rFrac: 0.75 },
      hudLines: [
        { text: 'I_0 = R² / slope (smaller fractional drop ⇒ larger platform I_0)', color: INK.emerald }
      ],
      explorePrompt: 'Compare small vs. large drops in ω_f and interpret what a steeper ω(t) step says about platform inertia I₀.',
      outcomeNote: 'Smaller fractional speed loss after impact means platform inertia I₀ is large compared to added m·r².'
    },

    // =========================================================================
    // APPC 5.1: Rotational Kinematics (Conceptual/Graph/Reversal — q7, q8)
    // =========================================================================
    appc_unit5_5_1_q7: {
      title: 'Derivative of θ(t): Positive ω Sign', subtitle: 'APPC 5.1 • Q7',
      lab: 'disk_kinematics', defaultParams: { w0: 1.5, alpha: 0.5, rFrac: 0.75 },
      hudLines: [
        { text: 'omega(t) = d theta / dt > 0 ⇒ angular position theta is increasing', color: INK.emerald }
      ],
      explorePrompt: 'Observe positive ω(t) on the graph and confirm that the disk sweeps continuously forward in +θ.',
      outcomeNote: 'Whenever angular velocity ω = dθ/dt is positive, angular displacement θ increases.'
    },
    appc_unit5_5_1_q8: {
      title: 'Negative α From Rest: Spin Direction', subtitle: 'APPC 5.1 • Q8',
      lab: 'disk_kinematics', defaultParams: { w0: 0.0, alpha: -2.0, rFrac: 0.75 },
      hudLines: [
        { text: 'From rest (omega_0 = 0), negative alpha accelerates in negative direction', color: INK.red }
      ],
      explorePrompt: 'Set Initial ω₀ = 0 and drag Angular α negative to watch spin develop below the ω = 0 axis.',
      outcomeNote: 'Starting from rest with negative α (CCW/CW by sign convention) accelerates rotation steadily into negative ω.'
    },

    // =========================================================================
    // APPC 5.2: Connecting Linear and Rotational Quantities (6 curated)
    // =========================================================================
    appc_unit5_5_2_q1: {
      title: 'Total Linear Acceleration: a_t + a_c', subtitle: 'APPC 5.2 • Q1',
      lab: 'disk_kinematics', defaultParams: { w0: 1.5, alpha: 1.5, rFrac: 0.85 },
      hudLines: [
        { text: 'Perpendicular components: a_t = r·alpha (tangent) and a_c = r·omega² (inward)', color: INK.blue },
        { text: 'Total magnitude: a = sqrt(a_t² + a_c²)', color: INK.emerald }
      ],
      explorePrompt: 'Toggle Vectors ON and inspect both tangent a_t (gold) and inward centripetal a_c (red) at Point P.',
      outcomeNote: 'Because tangential and centripetal accelerations are always perpendicular, total |a| = √(a_t² + a_c²).'
    },
    appc_unit5_5_2_q2: {
      title: 'Acceleration Vector at t = 0 From Rest', subtitle: 'APPC 5.2 • Q2',
      lab: 'disk_kinematics', defaultParams: { w0: 0.0, alpha: 2.0, rFrac: 0.85 },
      hudLines: [
        { text: 'At rest (omega_0 = 0): a_c = r·omega² = 0, only a_t = r·alpha acts!', color: INK.ochre }
      ],
      explorePrompt: 'Set ω₀ = 0 and scrub back toward t = 0.0s — watch which acceleration arrow is nonzero at start!',
      outcomeNote: 'At t = 0 from rest, ω = 0 so centripetal acceleration a_c = 0; initial acceleration is purely tangential a_t = r·α.'
    },
    appc_unit5_5_2_q4: {
      title: 'Same Rim Speed v From Equal Radii', subtitle: 'APPC 5.2 • Q4',
      lab: 'disk_kinematics', defaultParams: { w0: 2.5, alpha: 0.0, rFrac: 0.80 },
      hudLines: [
        { text: 'v = r·omega ⇒ equal r and equal omega produce equal tangential v', color: INK.emerald }
      ],
      explorePrompt: 'Compare Points A and P as you adjust P’s radial fraction r/R.',
      outcomeNote: 'Points at equal radial distance on disks with matching ω move at equal tangential speed v = r·ω.'
    },
    appc_unit5_5_2_q5: {
      title: 'Non-Slipping Belt Drive Velocity Ratio', subtitle: 'APPC 5.2 • Q5',
      lab: 'coupled_motion', defaultMode: 'belt',
      hudLines: [
        { text: 'Belt locks tangential speed: R_1·omega_1 = R_2·omega_2', color: INK.emerald }
      ],
      explorePrompt: 'Vary the R₁ / R₂ ratio and watch the smaller pulley spin faster to match belt speed.',
      outcomeNote: 'Every point along a non-slip belt has identical speed v, forcing ω₂ / ω₁ = R₁ / R₂.'
    },
    appc_unit5_5_2_q7: {
      title: 'Rolling Tires: Smaller Wheel Needs Higher ω', subtitle: 'APPC 5.2 • Q7',
      lab: 'coupled_motion', defaultMode: 'belt', defaultParams: { ratio: 1.75 },
      hudLines: [
        { text: 'Rolling without slipping on same vehicle: v = R_front·omega_front = R_rear·omega_rear', color: INK.emerald }
      ],
      explorePrompt: 'Set R₁ / R₂ away from 1.0 and see how the smaller wheel spins much faster for equal linear travel speed.',
      outcomeNote: 'Small front tires match the same vehicle speed v = ωR only by rotating at a higher angular speed ω.'
    },
    appc_unit5_5_2_q8: {
      title: 'Rigid System: ω Uniform, v ∝ r', subtitle: 'APPC 5.2 • Q8',
      lab: 'disk_kinematics', defaultParams: { w0: 2.2, alpha: 0.5, rFrac: 0.85 },
      hudLines: [
        { text: 'Smaller distance r from pivot ⇒ smaller v = r·omega and smaller a', color: INK.blue }
      ],
      explorePrompt: 'Drag Point P closer to the center and compare its speed arrow with outer rim speed.',
      outcomeNote: 'On one rigid rotating object, all points have equal ω and α, while v, a_t, and a_c all scale with r.'
    },
    appc_unit5_5_2_q9: {
      title: 'Rigid Rotation: Identical ω and α Everywhere', subtitle: 'APPC 5.2 • Q9',
      lab: 'disk_kinematics', defaultParams: { w0: 1.0, alpha: 1.5, rFrac: 0.75 },
      hudLines: [
        { text: 'Every point on a rigid body has identical omega and alpha', color: INK.emerald }
      ],
      explorePrompt: 'Watch Points A and P rotate on the same radial line — notice they sweep identical angles Δθ in equal time.',
      outcomeNote: 'All points on a rigid body share the exact same angular velocity ω and angular acceleration α.'
    },

    // =========================================================================
    // APPC 5.3: Torque Calculation & Vector Cross Products (9 curated)
    // =========================================================================
    appc_unit5_5_3_q1: {
      title: 'Lever Arm r_⊥ = Pivot-to-Line Distance', subtitle: 'APPC 5.3 • Q1',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.80, angleDeg: 55, forceMag: 1.25 },
      hudLines: [
        { text: 'r_perp is the perpendicular drop from pivot to F’s line of action', color: INK.emerald }
      ],
      explorePrompt: 'Change Angle θ and track the green r_⊥ line intersecting the red force line at 90°.',
      outcomeNote: 'Torque magnitude equals |r × F| = r_⊥·F, where r_⊥ is the perpendicular distance from pivot to line of action.'
    },
    appc_unit5_5_3_q2: {
      title: 'Cross Product Torque Magnitude |r × F|', subtitle: 'APPC 5.3 • Q2',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.85, angleDeg: 45, forceMag: 1.50 },
      hudLines: [
        { text: '|tau| = r·F·sin theta = F·r_perp', color: INK.emerald }
      ],
      explorePrompt: 'Adjust r, θ, and F to test how cross product magnitude |r × F| drives angular acceleration.',
      outcomeNote: 'Torque is the vector cross product τ = r × F with magnitude r·F·sin θ.'
    },
    appc_unit5_5_3_q3: {
      title: 'Minimum Force Needed at Max Lever Arm', subtitle: 'APPC 5.3 • Q3',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.85, angleDeg: 90, forceMag: 1.0 },
      hudLines: [
        { text: 'Fixed target tau ⇒ larger r_perp needs smaller Force F', color: INK.emerald }
      ],
      explorePrompt: 'In Equilibrium mode, drag Distance r outward and θ toward 90° to minimize required Force F.',
      outcomeNote: 'Since τ = F·r_⊥, maximizing distance r and pushing at 90° minimizes the required force.'
    },
    appc_unit5_5_3_q4: {
      title: 'Resolving Torque via Perpendicular F_⊥', subtitle: 'APPC 5.3 • Q4',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.75, angleDeg: 50, forceMag: 1.50 },
      hudLines: [
        { text: 'tau = r·(F·sin theta) = r·F_perp', color: INK.blue }
      ],
      explorePrompt: 'Enable Vectors and compare F_⊥ (blue dashed) against total force F (red) as you sweep Angle θ.',
      outcomeNote: 'Multiplying total distance r by perpendicular force F_⊥ = F·sin θ gives exact cross-product torque.'
    },
    appc_unit5_5_3_q5: {
      title: 'Multiple Forces: Pivot-Line Forces Give τ = 0', subtitle: 'APPC 5.3 • Q5',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.80, angleDeg: 5, forceMag: 1.50 },
      hudLines: [
        { text: 'When r || F (sin 0° = 0), force adds ZERO torque; only angled forces twist', color: INK.red }
      ],
      explorePrompt: 'Slide Angle θ down to 0° vs. 90° to confirm radial forces create zero net rotation.',
      outcomeNote: 'A force whose line of action goes through the rotation axis yields r × F = 0 regardless of magnitude.'
    },
    appc_unit5_5_3_q6: {
      title: 'Equivalence of r·(F sin θ) and F·(r sin θ)', subtitle: 'APPC 5.3 • Q6',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.80, angleDeg: 55, forceMag: 1.25 },
      hudLines: [
        { text: 'tau = r·(F·sin theta) = F·(r·sin theta) = r·F_perp = F·r_perp', color: INK.emerald }
      ],
      explorePrompt: 'Watch both the blue F_⊥ arrow and green r_⊥ segment grow together as θ approaches 90°.',
      outcomeNote: 'Lever-arm method (F·r_⊥) and perpendicular-force method (r·F_⊥) are mathematically identical.'
    },
    appc_unit5_5_3_q7: {
      title: 'Comparing Two Forces: Need Both r and θ', subtitle: 'APPC 5.3 • Q7',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.55, angleDeg: 75, forceMag: 1.25 },
      hudLines: [
        { text: 'Larger F at small r or shallow angle can lose to smaller F with larger r_perp', color: INK.emerald }
      ],
      explorePrompt: 'Try balancing smaller r + larger θ against larger r + shallow θ to compare resulting torques.',
      outcomeNote: 'Both radial distance r and force angle θ enter τ = r·F·sin θ — you cannot rank torques without knowing both.'
    },
    appc_unit5_5_3_q8: {
      title: 'Perpendicular Spokes & Tangential Cross Products', subtitle: 'APPC 5.3 • Q8',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.90, angleDeg: 90, forceMag: 1.25 },
      hudLines: [
        { text: 'For perpendicular vectors: |r × F| = r·F', color: INK.emerald }
      ],
      explorePrompt: 'Set θ = 90° and compare how distance r scales torque directly.',
      outcomeNote: 'When r and F are perpendicular everywhere, torque simplifies directly to r·F.'
    },
    appc_unit5_5_3_q9: {
      title: 'Gravity Torque Acts at Rod Midpoint (L/2)', subtitle: 'APPC 5.3 • Q9',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.50, angleDeg: 65, forceMag: 1.25 },
      hudLines: [
        { text: 'Uniform rod weight M·g acts at CM (r = L/2): tau_g = (L/2)·M·g·sin theta', color: INK.emerald }
      ],
      explorePrompt: 'Place Distance r at 0.50 L (Center of Mass) and vary tilt angle θ to explore gravitational torque.',
      outcomeNote: 'For a uniform rod, gravity acts effectively at the geometric midpoint r = L/2 from the end hinge.'
    },

    // =========================================================================
    // APPC 5.4: Rotational Inertia (Calculus & Parallel Axis — 8 curated, omit q3)
    // =========================================================================
    appc_unit5_5_4_q1: {
      title: 'Zero Inertia Contribution On the Axis (r = 0)', subtitle: 'APPC 5.4 • Q1',
      lab: 'inertia_lab', defaultMode: 'masses', defaultParams: { rFrac: 0.20, massScale: 1.0 },
      hudLines: [
        { text: 'Masses sitting ON the axis have r = 0 ⇒ contribute zero to I = Sum m·r²', color: INK.blue }
      ],
      explorePrompt: 'Slide Mass Radius r down toward the center axis and watch its contribution to I drop rapidly as r².',
      outcomeNote: 'Only off-axis masses contribute m·r²; particles sitting along the rotation axis contribute zero inertia.'
    },
    appc_unit5_5_4_q2: {
      title: 'Compressing Shape Closer to Axis Cuts I', subtitle: 'APPC 5.4 • Q2',
      lab: 'inertia_lab', defaultMode: 'masses', defaultParams: { rFrac: 0.85, massScale: 1.0 },
      hudLines: [
        { text: 'Pulling equal mass closer to axis decreases r ⇒ decreases I', color: INK.emerald }
      ],
      explorePrompt: 'Drag Mass Radius r inward at fixed Mass M to model crushing mass closer to the center.',
      outcomeNote: 'Redistributing existing mass closer to the spin axis decreases every m·r² term and lowers rotational inertia I.'
    },
    appc_unit5_5_4_q4: {
      title: 'Comparing Discrete Systems I = Σ m·r²', subtitle: 'APPC 5.4 • Q4',
      lab: 'inertia_lab', defaultMode: 'masses', defaultParams: { rFrac: 0.70, massScale: 1.50 },
      hudLines: [
        { text: 'Sum m·r² across all particles (doubling r multiplies I by 4!)', color: INK.blue }
      ],
      explorePrompt: 'Compare doubling Mass M (2× I) vs. doubling Radius r (4× I) on the Rotational Inertia bar.',
      outcomeNote: 'Two different mass/radius combinations can produce equal total Σ m·r².'
    },
    appc_unit5_5_4_q5: {
      title: 'Mass & Length Scaling in Thin Rods (ML²)', subtitle: 'APPC 5.4 • Q5',
      lab: 'inertia_lab', defaultMode: 'masses', defaultParams: { rFrac: 0.90, massScale: 1.50 },
      hudLines: [
        { text: 'Rod inertia scales as M·L²: doubling both M and L multiplies I by 2·2² = 8!', color: INK.emerald }
      ],
      explorePrompt: 'Simultaneously double Mass M and Radius r on the sliders to see how fast Inertia I explodes.',
      outcomeNote: 'Because I ∝ M·L², doubling both mass and length multiplies rotational inertia by 8.'
    },
    appc_unit5_5_4_q6: {
      title: 'Non-Uniform Density Concentrates Mass Outward', subtitle: 'APPC 5.4 • Q6',
      lab: 'inertia_lab', defaultMode: 'shapes',
      hudLines: [
        { text: 'Same total M and L: mass farther from axis produces larger I', color: INK.blue }
      ],
      explorePrompt: 'Compare Sphere, Disk, and Hoop (all equal mass M & radius R) — outward mass resists spin most.',
      outcomeNote: 'If two rods have equal mass and length, whichever puts more mass density near the far end has greater I.'
    },
    appc_unit5_5_4_q7: {
      title: 'Minimum Rotational Inertia Occurs at CM', subtitle: 'APPC 5.4 • Q7',
      lab: 'inertia_lab', defaultMode: 'parallel_axis', defaultParams: { axisShift: 0.0, massScale: 1.0 },
      hudLines: [
        { text: 'Parallel-axis theorem: I = I_cm + M·d² is strictly minimum at d = 0 (CM)', color: INK.emerald }
      ],
      explorePrompt: 'Move Axis Shift d back to 0.00 (CM) vs. any nonzero offset — observe the minimum of Inertia I.',
      outcomeNote: 'No parallel axis can ever give smaller rotational inertia than the axis passing through the center of mass.'
    },
    appc_unit5_5_4_q8: {
      title: 'Shifted Disk Inertia via I_cm + M·d²', subtitle: 'APPC 5.4 • Q8',
      lab: 'inertia_lab', defaultMode: 'parallel_axis', defaultParams: { axisShift: 0.35, massScale: 1.0 },
      hudLines: [
        { text: 'Add M·d² to I_cm for any parallel axis distance d from center', color: INK.emerald }
      ],
      explorePrompt: 'Shift Axis d outward along the rod and track how M·d² dominates total inertia I.',
      outcomeNote: 'About a parallel edge or rim axis, add M·d² cleanly to the center-of-mass inertia I_cm.'
    },
    appc_unit5_5_4_q9: {
      title: 'Axis Choice Changes System Inertia Ranking', subtitle: 'APPC 5.4 • Q9',
      lab: 'inertia_lab', defaultMode: 'parallel_axis', defaultParams: { axisShift: 0.45, massScale: 1.0 },
      hudLines: [
        { text: 'Same objects rotated about different axes have different I = Sum m·r²', color: INK.blue }
      ],
      explorePrompt: 'Compare d = 0 vs. d = 0.50 L — inertia is never an intrinsic constant without specifying the axis!',
      outcomeNote: 'Because each r is measured from the chosen axis, changing the pivot location alters Σ m·r².'
    },

    // =========================================================================
    // APPC 5.5: Rotational Dynamics & Newton's 2nd Law (9 curated)
    // =========================================================================
    appc_unit5_5_5_q1: {
      title: 'Free-Fall CM Force Produces Zero Torque', subtitle: 'APPC 5.5 • Q1',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.50, angleDeg: 0, forceMag: 1.25 },
      hudLines: [
        { text: 'Gravity acts at CM (r = 0 about CM) ⇒ tau_cm = 0 ⇒ no spin develops', color: INK.emerald }
      ],
      explorePrompt: 'Drag Angle θ to 0° so the force line cuts through the pivot — confirm rotation stays zero.',
      outcomeNote: 'Gravity pulls through the bar’s center of mass, giving r_⊥ = 0 about the CM and zero angular acceleration.'
    },
    appc_unit5_5_5_q2: {
      title: 'Tipping Threshold: Normal Force Shifts to Edge', subtitle: 'APPC 5.5 • Q2',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.70, angleDeg: 90, forceMag: 1.25 },
      hudLines: [
        { text: 'At verge of tipping: support normal force acts solely at pivot edge', color: INK.emerald }
      ],
      explorePrompt: 'Explore static balance about the edge pivot where CM overhang weight balances overhanging load.',
      outcomeNote: 'Right before tipping off a ledge, all contact normal force concentrates at the platform edge pivot.'
    },
    appc_unit5_5_5_q3: {
      title: 'Balancing Tilted Beam With Vertical Cord', subtitle: 'APPC 5.5 • Q3',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.85, angleDeg: 65, forceMag: 1.25 },
      hudLines: [
        { text: 'Sum tau = 0 eliminates unknown hinge forces cleanly', color: INK.emerald }
      ],
      explorePrompt: 'Sweep Angle θ in Equilibrium mode to observe how tilted lever arms still balance cleanly at Στ = 0.',
      outcomeNote: 'Placing the pivot at the unknown reaction force eliminates it from Στ = 0, letting you solve cord tension directly.'
    },
    appc_unit5_5_5_q4: {
      title: 'Pivot Load Balancing Two Boxes', subtitle: 'APPC 5.5 • Q4',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.65, angleDeg: 90, forceMag: 1.50 },
      hudLines: [
        { text: 'Clockwise vs. CCW weight torques match: Sum r_i·W_i = 0', color: INK.emerald }
      ],
      explorePrompt: 'Adjust Distance r and Force F in Equilibrium mode to keep the beam level.',
      outcomeNote: 'Even a uniform board’s own CM torque must be included unless the pivot sits right at the board’s midpoint.'
    },
    appc_unit5_5_5_q5: {
      title: 'Radial Push Through Axis Yields α = 0', subtitle: 'APPC 5.5 • Q5',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.85, angleDeg: 0, forceMag: 1.75 },
      hudLines: [
        { text: 'Force aimed toward or away from axis ⇒ r_perp = 0 ⇒ alpha = 0', color: INK.red }
      ],
      explorePrompt: 'Slide Angle θ from 90° down to 0°/180° and see rotation drop to zero despite large Force F.',
      outcomeNote: 'A purely radial force directed toward or away from the pivot produces zero torque and zero α.'
    },
    appc_unit5_5_5_q6: {
      title: 'Unrolling Paper: Torque Vanishes at Rip Time', subtitle: 'APPC 5.5 • Q6',
      lab: 'pulley_dynamics', defaultMode: 'unroll',
      hudLines: [
        { text: 'While held, T creates torque & alpha; once ripped (T = 0), alpha = 0', color: INK.emerald }
      ],
      explorePrompt: 'Compare tethered Roll 2 (tension acting) vs. free-falling Roll 1 (zero strip tension).',
      outcomeNote: 'Once the strip breaks, tension drops to zero: angular velocity freezes at constant ω while downward accel jumps to g.'
    },
    appc_unit5_5_5_q7: {
      title: 'Two Supports Sharing a Non-Centered Load', subtitle: 'APP1 / APPC 5.5 • Q7',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.60, angleDeg: 90, forceMag: 1.50 },
      hudLines: [
        { text: 'Take torques about one support to isolate the normal force at the other', color: INK.emerald }
      ],
      explorePrompt: 'Move load position r in Equilibrium mode — notice loads closer to one support put greater force on that support.',
      outcomeNote: 'Choosing the pivot at one support removes its unknown normal force from Στ = 0.'
    },
    appc_unit5_5_5_q8: {
      title: 'Seesaw Balance Condition m₁·r₁ = m₂·r₂', subtitle: 'APPC 5.5 • Q8',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.45, angleDeg: 90, forceMag: 1.75 },
      hudLines: [
        { text: 'Static balance: m_1·g·r_1 = m_2·g·r_2 ⇒ heavier person sits closer', color: INK.emerald }
      ],
      explorePrompt: 'In Equilibrium mode, drag Distance r inward and watch how much larger Force F balances the opposite arm.',
      outcomeNote: 'Rotational equilibrium holds when m₁·r₁ = m₂·r₂, regardless of overall mass magnitude.'
    },
    appc_unit5_5_5_q9: {
      title: 'When Net Torque ≠ 0, Angular Velocity Must Change', subtitle: 'APPC 5.5 • Q9',
      lab: 'disk_kinematics', defaultParams: { w0: 1.0, alpha: 1.5, rFrac: 0.75 },
      hudLines: [
        { text: 'alpha = tau_net / I ≠ 0 whenever net torque is nonzero', color: INK.blue }
      ],
      explorePrompt: 'Test α = 0 vs. α ≠ 0 on the ω(t) plot to link constant ω strictly to zero net torque.',
      outcomeNote: 'Angular speed stays constant if and only if Στ = 0; any unbalanced torque causes sloped ω(t).'
    },

    // =========================================================================
    // APPC 5.6: Combined Translation and Rotation (9 curated)
    // =========================================================================
    appc_unit5_5_6_q1: {
      title: 'Longer Rod: L vs. 2L Length Scaling of α', subtitle: 'APPC 5.6 • Q1',
      lab: 'inertia_lab', defaultMode: 'masses', defaultParams: { rFrac: 0.50, massScale: 1.0 },
      hudLines: [
        { text: 'tau scales with L while I = ⅓M·L² scales with L² ⇒ alpha ∝ 1 / L!', color: INK.emerald }
      ],
      explorePrompt: 'Double Radius r (while τ grows with r and I grows with r²) and notice net spin-up slows down!',
      outcomeNote: 'Doubling rod length doubles end torque (2×) but quadruples rotational inertia (4×), cutting α in half.'
    },
    appc_unit5_5_6_q2: {
      title: 'Coupled Pulley & Board Torque Dynamics', subtitle: 'APPC 5.6 • Q2',
      lab: 'pulley_dynamics', defaultMode: 'single', defaultParams: { radiusR: 1.0, pulleyMass: 2.0, hangMass: 1.5 },
      hudLines: [
        { text: 'Net torque sums CM weight torque + hanging block torque ⇒ alpha = tau_net / I', color: INK.blue }
      ],
      explorePrompt: 'Adjust Pulley Mass M and Hanging m to explore how total inertia controls α and linear a.',
      outcomeNote: 'Include every external torque (including board/rod CM weight) divided by total system rotational inertia.'
    },
    appc_unit5_5_6_q3: {
      title: 'Same Torques, Unequal Block Inertias ⇒ α', subtitle: 'APPC 5.6 • Q3',
      lab: 'inertia_lab', defaultMode: 'masses', defaultParams: { rFrac: 0.80, massScale: 1.50 },
      hudLines: [
        { text: 'Equal net torque, larger I_total ⇒ smaller initial alpha = tau / I', color: INK.emerald }
      ],
      explorePrompt: 'Increase Mass M or Radius r under constant torque and observe how I lowers angular acceleration α.',
      outcomeNote: 'When driving torques match, whichever system has larger rotational inertia I accelerates slower angularly.'
    },
    appc_unit5_5_6_q4: {
      title: 'Fixed Inertia With Varying Net Torque', subtitle: 'APPC 5.6 • Q4',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.75, angleDeg: 60, forceMag: 1.50 },
      hudLines: [
        { text: 'At constant I, angular acceleration alpha is directly proportional to Sum tau', color: INK.blue }
      ],
      explorePrompt: 'Drag Force F and Angle θ to see how increasing net torque linearly scales angular response.',
      outcomeNote: 'With fixed rotational inertia I, α = Στ / I scales proportionally with net torque.'
    },
    appc_unit5_5_6_q5: {
      title: 'Pure Couple: Equal Opposite Forces (a_cm = 0)', subtitle: 'APPC 5.6 • Q5',
      lab: 'inertia_lab', defaultMode: 'masses', defaultParams: { rFrac: 0.70, massScale: 1.0 },
      hudLines: [
        { text: 'Equal opposite forces ⇒ F_net = 0 (a_cm = 0), but torques add ⇒ alpha ≠ 0!', color: INK.emerald }
      ],
      explorePrompt: 'Observe a spinning couple: center of mass remains stationary while net torque spins the assembly.',
      outcomeNote: 'Two equal, opposite off-axis forces give ΣF = 0 (stationary CM) while creating nonzero net torque.'
    },
    appc_unit5_5_6_q6: {
      title: 'Curved ω(t) Slope Reveals Decreasing Torque', subtitle: 'APPC 5.6 • Q6',
      lab: 'disk_kinematics', defaultParams: { w0: 0.5, alpha: 1.5, rFrac: 0.75 },
      hudLines: [
        { text: 'Slope d omega / dt = alpha = tau_net / I', color: INK.blue }
      ],
      explorePrompt: 'Watch how the slope of ω(t) equals α — decreasing net torque flattens the ω(t) curve.',
      outcomeNote: 'Since τ_net = I·α = I·(dω/dt), a flattening ω(t) slope directly indicates shrinking net torque.'
    },
    appc_unit5_5_6_q7: {
      title: 'Equal Rim Force on Unequal Disks', subtitle: 'APPC 5.6 • Q7',
      lab: 'pulley_dynamics', defaultMode: 'compare',
      hudLines: [
        { text: 'Compare tau = R·F against I = ½M·R² ⇒ alpha = 2·F / (M·R)', color: INK.emerald }
      ],
      explorePrompt: 'Adjust Radius R in Compare mode and track how both torque (∝ R) and inertia (∝ R²) compete.',
      outcomeNote: 'Because torque grows with R while disk inertia grows with R², α = 2F/(MR) is LARGER on smaller-R disks of equal mass!'
    },
    appc_unit5_5_6_q8: {
      title: 'Larger Radius With Same Force & Fixed I', subtitle: 'APPC 5.6 • Q8',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.90, angleDeg: 90, forceMag: 1.25 },
      hudLines: [
        { text: 'Same force at larger R ⇒ larger tau = R·F ⇒ larger alpha', color: INK.emerald }
      ],
      explorePrompt: 'Slide Distance r outward at fixed Force F and observe faster angular acceleration.',
      outcomeNote: 'If system inertia stays fixed, applying the same force farther out increases τ = R·F and boosts α.'
    },
    appc_unit5_5_6_q9: {
      title: 'Rolling Down an Incline: Disk vs. Sphere vs. Hoop', subtitle: 'APPC 5.6 • Q9',
      lab: 'coupled_motion', defaultMode: 'ramp', defaultParams: { inclineDeg: 22, rollShape: 'disk' },
      hudLines: [
        { text: 'a = g·sin theta / (1 + I / M·R²): Sphere (5/7) > Disk (2/3) > Hoop (1/2)', color: INK.emerald }
      ],
      explorePrompt: 'Switch between Sphere, Disk, and Hoop on the Rolling Ramp — test which shape wins to the bottom!',
      outcomeNote: 'Smaller shape factor c = I/(MR²) puts more potential energy into translation instead of spin, giving faster descent.'
    },

    // =========================================================================
    // APPC Unit 5 Progress Check MCQ (16 curated — incl text-only q2, q15; omit q1, q14)
    // =========================================================================
    appc_unit5_unit_5_progress_check_q2: {
      title: 'PC Q2: Linking a_c, a_t, v = ω·r & a = α·r', subtitle: 'APPC 5.2 • PC Q2',
      lab: 'disk_kinematics', defaultParams: { w0: 1.5, alpha: 1.5, rFrac: 0.80 },
      hudLines: [
        { text: 'Centripetal a_c = v²/r = omega²·r | Tangential a_t = r·alpha', color: INK.blue }
      ],
      explorePrompt: 'Turn Vectors ON and track how both a_c (inward) and a_t (tangent) evolve together at Point P.',
      outcomeNote: 'Combining a_c = ω²r and a_t = rα connects radial force, speed, and angular acceleration on rotating paths.'
    },
    appc_unit5_unit_5_progress_check_q3: {
      title: 'PC Q3: Net Signed Torque Across Multi-Disk System', subtitle: 'APPC 5.3 • PC Q3',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.80, angleDeg: 90, forceMag: 1.25 },
      hudLines: [
        { text: 'Add CCW torques and subtract CW torques by respective radii', color: INK.emerald }
      ],
      explorePrompt: 'Use Equilibrium vs. Free Spin mode to test opposing vs. reinforcing torques at different radii.',
      outcomeNote: 'Carefully sum signed torques ±r_i·F_i about the shared central axle before computing net rotation.'
    },
    appc_unit5_unit_5_progress_check_q4: {
      title: 'PC Q4: Parallel-Axis Shift From Center', subtitle: 'APPC 5.4 • PC Q4',
      lab: 'inertia_lab', defaultMode: 'parallel_axis', defaultParams: { axisShift: 0.40, massScale: 1.0 },
      hudLines: [
        { text: 'I = I_cm + M·d² increases with squared offset d²', color: INK.emerald }
      ],
      explorePrompt: 'Move Axis Shift d away from 0 to watch total rotational inertia grow above I_cm.',
      outcomeNote: 'Applying I = I_cm + M·d² adds M·d² whenever the pivot shifts distance d parallel to the CM axis.'
    },
    appc_unit5_unit_5_progress_check_q5: {
      title: 'PC Q5: Balanced Tilted Bar Pivot & Tension', subtitle: 'APPC 5.5 • PC Q5',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.85, angleDeg: 55, forceMag: 1.25 },
      hudLines: [
        { text: 'Static equilibrium: both Sum F_x,y = 0 AND Sum tau = 0 hold simultaneously', color: INK.emerald }
      ],
      explorePrompt: 'Adjust Angle θ in Equilibrium mode and see how lever arm changes force balance.',
      outcomeNote: 'Use Στ = 0 about the hinge first to solve unknown tension, then ΣF_x = 0 and ΣF_y = 0 for hinge components.'
    },
    appc_unit5_unit_5_progress_check_q6: {
      title: 'PC Q6: Cord Tension Difference Across Massive Pulley', subtitle: 'APPC 5.6 • PC Q6',
      lab: 'pulley_dynamics', defaultMode: 'single', defaultParams: { radiusR: 1.0, pulleyMass: 2.5, hangMass: 1.25 },
      hudLines: [
        { text: 'T_1 ≠ T_2 on a massive accelerating pulley: (T_v - T_h)·R = I·alpha', color: INK.blue }
      ],
      explorePrompt: 'Compare Pulley Mass M = 0 vs. M > 0 and see why net torque requires unequal tensions on two sides!',
      outcomeNote: 'Unlike a massless pulley, an accelerating massive pulley requires unequal cord tensions to supply net torque I·α/R.'
    },
    appc_unit5_unit_5_progress_check_q7: {
      title: 'PC Q7: Angle of Net Acceleration Vector on Disk', subtitle: 'APPC 5.2 • PC Q7',
      lab: 'disk_kinematics', defaultParams: { w0: 1.5, alpha: 1.5, rFrac: 0.85 },
      hudLines: [
        { text: 'Both a_t = r·alpha and a_c = r·omega² scale linearly with r ⇒ direction stays identical!', color: INK.emerald }
      ],
      explorePrompt: 'Compare Point A and adjustable Point P — notice ratio a_t / a_c depends ONLY on α / ω², not radius r!',
      outcomeNote: 'Because both a_t and a_c are proportional to r, the angle of total acceleration vector is the same at every radius!'
    },
    appc_unit5_unit_5_progress_check_q8: {
      title: 'PC Q8: Maximum Torque via Largest r_⊥', subtitle: 'APPC 5.3 • PC Q8',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.90, angleDeg: 90, forceMag: 1.25 },
      hudLines: [
        { text: 'Same force magnitude ⇒ pick largest r·sin theta (greatest lever arm)', color: INK.emerald }
      ],
      explorePrompt: 'Sweep Distance r and Angle θ — watch the green lever arm r_⊥ reach maximum at full radius & 90°.',
      outcomeNote: 'For equal-magnitude forces, torque is maximized where the perpendicular distance from pivot to force line is greatest.'
    },
    appc_unit5_unit_5_progress_check_q9: {
      title: 'PC Q9: Experimental Slope & Cylinder Mass Inertia', subtitle: 'APPC 5.6 • PC Q9',
      lab: 'inertia_lab', defaultMode: 'masses', defaultParams: { rFrac: 0.80, massScale: 1.25 },
      hudLines: [
        { text: 'Total I = I_0 + N·(m·r²) ⇒ increasing cylinder mass m raises total inertia', color: INK.blue }
      ],
      explorePrompt: 'Raise Mass M at fixed radius r to see how added cylinder inertia lowers α for fixed torque.',
      outcomeNote: 'Placing identical masses on the rotating arms adds N·m·r² directly to system rotational inertia.'
    },
    appc_unit5_unit_5_progress_check_q10: {
      title: 'PC Q10: Symmetric vs. Shifted Balance Torques', subtitle: 'APPC 5.5 • PC Q10',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.65, angleDeg: 90, forceMag: 1.25 },
      hudLines: [
        { text: 'Balanced torques cancel (alpha = 0); unbalanced shift produces net torque', color: INK.emerald }
      ],
      explorePrompt: 'Toggle Free Spin vs. Equilibrium to verify how shifting one mass off symmetry breaks Στ = 0.',
      outcomeNote: 'Only unequal m·r products create nonzero net torque and angular acceleration about the central fulcrum.'
    },
    appc_unit5_unit_5_progress_check_q11: {
      title: 'PC Q11: Doubling Applied Torque Doubles α', subtitle: 'APPC 5.6 • PC Q11',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.85, angleDeg: 90, forceMag: 1.75 },
      hudLines: [
        { text: 'Same I, doubled lever arm/force ⇒ doubled net torque ⇒ 2× alpha', color: INK.blue }
      ],
      explorePrompt: 'Double Force F (from 0.75 to 1.50 F₀) at fixed r and watch the bar’s angular response double.',
      outcomeNote: 'Holding system rotational inertia constant, doubling applied torque directly doubles angular acceleration α.'
    },
    appc_unit5_unit_5_progress_check_q12: {
      title: 'PC Q12: Frictionless Ice ⇒ Translation Decoupled From Spin', subtitle: 'APPC 5.6 • PC Q12',
      lab: 'impulse_coupling', defaultMode: 'cue_strike', defaultParams: { hitHeight: 'below' },
      hudLines: [
        { text: 'Zero friction means slip persists (v ≠ omega·R) while a_cm = F/M and alpha = tau/I', color: INK.emerald }
      ],
      explorePrompt: 'Test non-sweet-spot strike heights on the billiard explorer — notice how friction is needed to enforce v = ω·R.',
      outcomeNote: 'Without surface friction, spinning motion and CM translation remain independent — non-slipping condition v = ωR does not apply.'
    },
    appc_unit5_unit_5_progress_check_q13: {
      title: 'PC Q13: Comparing 3 Hanging Objects About Top Pivot', subtitle: 'APPC 5.4 • PC Q13',
      lab: 'inertia_lab', defaultMode: 'shapes',
      hudLines: [
        { text: 'Object with greatest mass far from pivot has largest I ⇒ slowest swing', color: INK.blue }
      ],
      explorePrompt: 'Compare how shifting mass farther from the rotation axis lowers angular acceleration α under gravity/torque.',
      outcomeNote: 'When total mass is equal, placing mass farther from the pivot maximizes I = Σ m·r².'
    },
    appc_unit5_unit_5_progress_check_q15: {
      title: 'PC Q15: Scaling Radius & Spin Time Under Constant τ', subtitle: 'APPC 5.6 • PC Q15',
      lab: 'pulley_dynamics', defaultMode: 'single', defaultParams: { radiusR: 1.4, pulleyMass: 2.0, hangMass: 1.0 },
      hudLines: [
        { text: 'Same τ on larger-I disk reduces alpha = tau / I ⇒ needs more time for Delta theta', color: INK.emerald }
      ],
      explorePrompt: 'Increase Radius R and Pulley Mass M together and track how system acceleration drops.',
      outcomeNote: 'Increasing disk size and mass sharply raises rotational inertia I ∝ MR², cutting angular acceleration for fixed torque.'
    },
    appc_unit5_unit_5_progress_check_q16: {
      title: 'PC Q16: Force Line Cutting Pivot Has Zero Lever Arm', subtitle: 'APPC 5.3 • PC Q16',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.85, angleDeg: 0, forceMag: 1.75 },
      hudLines: [
        { text: 'Line of action through pivot ⇒ r_perp = 0 ⇒ tau = 0', color: INK.red }
      ],
      explorePrompt: 'Set Angle θ = 0° or 180° — note the dotted line passes straight through the pivot so lever arm r_⊥ = 0.',
      outcomeNote: 'Any force aligned radially through the pivot produces zero torque.'
    },
    appc_unit5_unit_5_progress_check_q17: {
      title: 'PC Q17: Balancing Beam Where Torques Sum to Zero', subtitle: 'APPC 5.5 • PC Q17',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.70, angleDeg: 90, forceMag: 1.25 },
      hudLines: [
        { text: 'When tau_1 + tau_2 = tau_3 in equilibrium, each part < |tau_3|', color: INK.emerald }
      ],
      explorePrompt: 'Adjust Force and radius in Equilibrium mode to observe how opposing torques cancel cleanly.',
      outcomeNote: 'If two torques share the same direction to balance a third opposite torque, neither alone exceeds the opposing torque.'
    },
    appc_unit5_unit_5_progress_check_q18: {
      title: 'PC Q18: Initial Spin Direction From Net Torque Sign', subtitle: 'APPC 5.6 • PC Q18',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.85, angleDeg: 75, forceMag: 1.50 },
      hudLines: [
        { text: 'Initially at rest ⇒ initial spin follows direction of net torque Sum tau', color: INK.emerald }
      ],
      explorePrompt: 'Test positive vs. zero net torque in Free Spin mode to confirm rotation begins strictly along Στ.',
      outcomeNote: 'Starting from rest, α = Στ / I points strictly in the sign/sense of net torque.'
    },

    // =========================================================================
    // APPC Semester 1 Rotational FRQs (Curated conceptual/dynamics parts; omit pure calculus p1, p2)
    // =========================================================================
    appc_sem1_frq_rot_p3: {
      title: 'Object B Swing: Decreasing |τ| = r_cm·Mg cos θ', subtitle: 'APPC Sem 1 Rotation FRQ (c)',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.65, angleDeg: 90, forceMag: 1.50 },
      hudLines: [
        { text: 'As bar swings downward toward vertical, lever arm shrinks ⇒ |alpha| drops', color: INK.emerald }
      ],
      explorePrompt: 'Observe how tilting θ away from 90° shrinks lever arm r_⊥ and reduces torque as a bar swings vertical.',
      outcomeNote: 'As Object B swings downward toward vertical, CM lever arm shrinks (r cos θ → 0), so angular acceleration decreases while speed rises.'
    },
    appc_sem1_frq_rot_p4: {
      title: 'Decreasing α While Angular Speed ω Still Grows', subtitle: 'APPC Sem 1 Rotation FRQ (e)',
      lab: 'disk_kinematics', defaultParams: { w0: 0.5, alpha: 1.5, rFrac: 0.80 },
      hudLines: [
        { text: 'Decreasing positive alpha still makes omega increase (curving upward less steeply)', color: INK.blue }
      ],
      explorePrompt: 'Adjust α downward to a smaller positive number — notice ω still increases even when α shrinks!',
      outcomeNote: 'Nonzero downward torque keeps α > 0 all the way to the bottom, so ω keeps rising at a decreasing rate.'
    },
    appc_sem1_frq_e1_u5_p1: {
      title: 'Pivoted Board & Spring: Free-Body Forces', subtitle: 'APPC Sem 1 Exam 1 FRQ (a)',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.75, angleDeg: 90, forceMag: 1.25 },
      hudLines: [
        { text: 'Weight at CM, spring force at end, and hinge reaction force at pivot', color: INK.emerald }
      ],
      explorePrompt: 'Use Equilibrium mode to visualize balancing torques about the pivot from weight vs. spring.',
      outcomeNote: 'In equilibrium, hinge exerts force at the pivot while spring force balances board weight torque.'
    },
    appc_sem1_frq_e1_u5_p2: {
      title: 'Spring Stretch Δx for Rotational Balance', subtitle: 'APPC Sem 1 Exam 1 FRQ (b)',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.50, angleDeg: 90, forceMag: 1.50 },
      hudLines: [
        { text: 'k·Delta x·r_spring = M·g·(L/2) ⇒ balance spring torque against CM weight', color: INK.emerald }
      ],
      explorePrompt: 'Slide application radius r in Equilibrium mode — closer spring attachment demands larger Δx!',
      outcomeNote: 'Balancing moments about the hinge gives spring stretch Δx directly from k·Δx·r_s = Mg·r_cm.'
    },
    appc_sem1_frq_e1_u5_p3: {
      title: 'Push & Release: Net Restoring Torque', subtitle: 'APPC Sem 1 Exam 1 FRQ (c)i',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.80, angleDeg: 90, forceMag: 1.75 },
      hudLines: [
        { text: 'Extra stretch creates excess upward spring torque ⇒ upward alpha_0', color: INK.blue }
      ],
      explorePrompt: 'Switch to Free Spin mode and increase Force F to model extra spring pull kicking the board upward.',
      outcomeNote: 'Extra spring stretch Δx₂ creates net torque τ_net = r_s·k·(Δx₂ − Δx_eq), launching upward α₀.'
    },
    appc_sem1_frq_e1_u5_p4: {
      title: 'Initial α₀ = τ_net / I About Pivot', subtitle: 'APPC Sem 1 Exam 1 FRQ (c)ii',
      lab: 'inertia_lab', defaultMode: 'parallel_axis', defaultParams: { axisShift: 0.25, massScale: 1.0 },
      hudLines: [
        { text: 'alpha_0 = tau_net / I_pivot (parallel-axis I = I_cm + M·d² enters I)', color: INK.emerald }
      ],
      explorePrompt: 'Shift Axis d off CM and notice how off-center board pivot increases rotational inertia I.',
      outcomeNote: 'Compute I about the actual off-center pivot via I_cm + M·d², then α₀ = τ_net / I_pivot.'
    },
    appc_sem1_frq_e2_u5_p1: {
      title: 'Rotating Platform + Sliding Block System I', subtitle: 'APPC Sem 1 Exam 2 FRQ • Platform (a)',
      lab: 'impulse_coupling', defaultMode: 'turntable_slide', defaultParams: { rFrac: 0.70 },
      hudLines: [
        { text: 'System inertia I_total = I_rod + m·d² increases cleanly with block radius d', color: INK.blue }
      ],
      explorePrompt: 'Slide Radius r outward on the rotating turntable and track how system rotational inertia rises as r².',
      outcomeNote: 'Treat each rotating element separately and sum about the central axis: I = I_rod + m·r².'
    },
    appc_sem1_frq_e2_u5_p2: {
      title: 'Motor Holding Constant ω While r Changes', subtitle: 'APPC Sem 1 Exam 2 FRQ • Platform (b)',
      lab: 'impulse_coupling', defaultMode: 'turntable_slide', defaultParams: { rFrac: 0.50 },
      hudLines: [
        { text: 'Constant motor omega + shrinking r ⇒ L = I·omega drops ⇒ external motor torque acts!', color: INK.emerald }
      ],
      explorePrompt: 'Slide Radius r inward while watching the turntable Inertia bar drop — what must happen to L if ω stays fixed?',
      outcomeNote: 'As block moves inward at fixed ω, total L = I(r)·ω decreases, meaning the motor applies backward braking torque.'
    },
    appc_sem1_frq_e2_u5_p3: {
      title: 'Constant ω Circular Path: Inward a_c Only', subtitle: 'APPC Sem 1 Exam 2 FRQ • Platform (c)',
      lab: 'disk_kinematics', defaultParams: { w0: 2.5, alpha: 0.0, rFrac: 0.80 },
      hudLines: [
        { text: 'Constant omega ⇒ a_t = 0; net inward radial force provides F_c = m·omega²·r', color: INK.red }
      ],
      explorePrompt: 'Keep α = 0 with Vectors ON — confirm the acceleration vector points strictly inward (red a_c).',
      outcomeNote: 'At constant angular speed, tangential acceleration is zero; net horizontal force points radially inward.'
    },
    appc_sem1_frq_e2_u5a_p1: {
      title: 'Bucket & Massive Pulley: Coupled Forces', subtitle: 'APPC Sem 1 Exam 2 FRQ • Bucket (a)',
      lab: 'pulley_dynamics', defaultMode: 'single', defaultParams: { radiusR: 1.0, pulleyMass: 2.0, hangMass: 1.0 },
      hudLines: [
        { text: 'Bucket: m·g > T so it accelerates downward | Pulley: T·R spins cylinder', color: INK.emerald }
      ],
      explorePrompt: 'Toggle Vectors ON in Single Pulley mode and compare downward acceleration vs. upward cord tension T.',
      outcomeNote: 'Upward cord tension T is strictly less than bucket weight m·g because the bucket accelerates downward.'
    },
    appc_sem1_frq_e2_u5a_p2: {
      title: 'Linear Accel a = m·g / (m + ½M)', subtitle: 'APPC Sem 1 Exam 2 FRQ • Bucket (b)',
      lab: 'pulley_dynamics', defaultMode: 'single', defaultParams: { radiusR: 1.0, pulleyMass: 2.0, hangMass: 1.5 },
      hudLines: [
        { text: 'a = m·g / (m + I/R²) = m·g / (m + ½M)', color: INK.blue }
      ],
      explorePrompt: 'Vary Pulley Mass M and Hanging m sliders to explore how the denominator (m + ½M) governs a/g.',
      outcomeNote: 'Combining m·g − T = m·a with T·R = (½M·R²)(a/R) yields a = m·g / (m + ½M).'
    },
    appc_sem1_frq_e2_u5a_p3: {
      title: 'Drop Distance H ⇒ Final Bucket Speed v', subtitle: 'APPC Sem 1 Exam 2 FRQ • Bucket (e)',
      lab: 'pulley_dynamics', defaultMode: 'single', defaultParams: { radiusR: 1.0, pulleyMass: 2.0, hangMass: 1.0 },
      hudLines: [
        { text: 'v = sqrt(2·a·H) is lower than sqrt(2·g·H) due to pulley rotational KE', color: INK.emerald }
      ],
      explorePrompt: 'Compare Pulley Mass M = 0 (no rotational inertia) vs. M = 3 m₀ and see how bucket drop speed slows.',
      outcomeNote: 'Part of gravitational m·g·H converts into pulley rotational kinetic energy ½Iω², reducing final linear speed v.'
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
