/**
 * Strictly QC-Audited Unit 5 Scene Pack — APP1 (31) & APPC (34) = 65 High-Value Scenes
 * Every entry matches its real AP apparatus & physical mechanism; low-value/redundant items omitted.
 */
(function (global) {
  'use strict';
  var Anim = global.PhysicsSceneAnimator;
  if (!Anim || typeof Anim.registerUnitScenes !== 'function') return;
  var INK = Anim.INK;

  Anim.registerUnitScenes({
    // =========================================================================
    // APP1 5.1: Connecting Linear and Rotational Motion (5 PASS/FIX)
    // =========================================================================
    app1_unit5_5_1_q1: {
      title: 'Coupled Pulley Radius vs. Angular Accel', subtitle: 'APP1 5.1 • Q1',
      lab: 'pulley_dynamics', defaultMode: 'compare', sameLinearAccel: true,
      hudLines: [
        { text: 'Both blocks share the same linear acceleration a', color: INK.emerald },
        { text: 'Non-slipping cord: a = R·alpha ⇒ larger R gives smaller alpha', color: INK.blue }
      ],
      explorePrompt: 'Adjust Pulley Radius R, then press ▶ Play to compare angular acceleration α when both cords fall at equal linear acceleration a.',
      outcomeNote: 'With equal linear acceleration a = R·α, a larger-radius pulley needs a SMALLER angular acceleration α.'
    },
    app1_unit5_5_1_q3: {
      title: 'Belt-Linked Wheels & Rim Coupling', subtitle: 'APP1 5.1 • Q3',
      lab: 'coupled_motion', defaultMode: 'belt',
      hudLines: [
        { text: 'Non-slipping belt forces v_rim,1 = v_rim,2', color: INK.emerald },
        { text: 'R_1·omega_1 = R_2·omega_2 (smaller R spins faster)', color: INK.blue }
      ],
      explorePrompt: 'Slide the R₁ / R₂ ratio, then press ▶ Play to see how equal belt speed makes the smaller wheel spin faster.',
      outcomeNote: 'A shared non-slipping belt forces equal rim speed v = R₁·ω₁ = R₂·ω₂, so a wheel with half the radius spins at twice the angular speed.'
    },
    app1_unit5_5_1_q4: {
      title: '3D Spinning Cone: Radius r vs. Speed v', subtitle: 'APP1 5.1 • Q4',
      lab: 'spinning_cone',
      hudLines: [
        { text: 'Rigid cone spins at one angular speed omega everywhere', color: INK.emerald },
        { text: 'v = r·omega ⇒ wider base Point 1 has larger tangential speed than Point 2', color: INK.blue }
      ],
      explorePrompt: 'Move the insect position up and down the cone and press ▶ Play to compare horizontal orbit radius r and tangential speed v = r·ω.',
      outcomeNote: 'Every point on the rigid cone has identical angular speed ω, while tangential speed v = r·ω is GREATER at the wider base.'
    },
    app1_unit5_5_1_q6: {
      title: 'Uniform α & Tangential Acceleration a_t', subtitle: 'APP1 5.1 • Q6',
      lab: 'disk_kinematics', defaultParams: { w0: 0.5, alpha: 1.5, rFrac: 0.85 },
      hudLines: [
        { text: 'Rigid disk: identical angular acceleration alpha everywhere', color: INK.emerald },
        { text: 'Tangential acceleration a_t = r·alpha scales with radial distance r', color: INK.blue }
      ],
      explorePrompt: 'Adjust Point P Radius and Angular α, then press ▶ Play to compare inner Point A against outer Point P.',
      outcomeNote: 'Both points share identical angular acceleration α, so an outer point experiences larger tangential acceleration a_t = r·α.'
    },
    app1_unit5_5_1_q7: {
      title: 'Constant-Speed Pull on Central Variable Axle', subtitle: 'APP1 5.1 • Q7',
      lab: 'driven_rotation', defaultMode: 'axle_pull',
      hudLines: [
        { text: 'Non-slipping cord on central axle: v_pull = r_axle·omega', color: INK.emerald },
        { text: 'To hold omega fixed when axle radius r increases, v_pull must rise proportionally', color: INK.blue }
      ],
      explorePrompt: 'Slide Axle Radius r wider and press ▶ Play — see how pull speed v must increase to keep disk angular speed ω unchanged.',
      outcomeNote: 'Because string speed equals v = r_axle·ω, keeping disk angular speed ω constant requires scaling pull speed proportionally with axle radius r.'
    },

    // =========================================================================
    // APP1 5.2: Rotational Kinematics (1 PASS)
    // =========================================================================
    app1_unit5_5_2_q6: {
      title: 'CCW Rotation Slowing Under CW Acceleration', subtitle: 'APP1 5.2 • Q6',
      lab: 'disk_kinematics', defaultParams: { w0: 3.5, alpha: -2.0, rFrac: 0.75 },
      hudLines: [
        { text: 'Opposite signs (omega_0 > 0, alpha < 0) ⇒ speed decreases while angle keeps advancing', color: INK.emerald },
        { text: 'Crosses omega = 0 before reversing spin direction', color: INK.blue }
      ],
      explorePrompt: 'Set ω₀ positive and α negative, then press ▶ Play to watch when the disk slows down, hits ω = 0, and reverses.',
      outcomeNote: 'Even while CW acceleration opposes CCW spin, the disk continues turning CCW (though more slowly) until ω reaches zero.'
    },

    // =========================================================================
    // APP1 5.3: Torque Calculations & Vector Forces (4 PASS/FIX)
    // =========================================================================
    app1_unit5_5_3_q1: {
      title: 'Trading Lever Distance r and Angle θ for Torque', subtitle: 'APP1 5.3 • Q1',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.75, angleDeg: 60, forceMag: 1.25 },
      hudLines: [
        { text: 'tau = r·F·sin theta (only perpendicular lever arm r_perp produces twist)', color: INK.emerald }
      ],
      explorePrompt: 'Adjust Distance r and Angle θ, then press ▶ Play to explore how doubling r or changing sin θ affects rotational twist.',
      outcomeNote: 'Torque scales as r·F·sin θ — pulling closer to the pivot at 90° can match pushing farther out at a shallow angle.'
    },
    app1_unit5_5_3_q2: {
      title: 'Hexagonal Platform With Opposite-Edge Fans', subtitle: 'APP1 5.3 • Q2',
      lab: 'multi_force_body', defaultMode: 'hex_fans',
      hudLines: [
        { text: 'Opposite-side opposite forces create same-sense CW torques that ADD: tau_net = r_perp·(F_0 + F_1)', color: INK.emerald }
      ],
      explorePrompt: 'Adjust top fan Force F₁ from minimum up to 2.5 and press ▶ Play — watch τ_net vs. F₁ keep a nonzero vertical intercept!',
      outcomeNote: 'Both fans twist clockwise so τ_net = r_⊥·(F₀ + F₁): the graph vs. F₁ has positive slope AND nonzero y-intercept r_⊥·F₀.'
    },
    app1_unit5_5_3_q7: {
      title: 'Wall-Hinged Inclined Rod + Horizontal Cable', subtitle: 'APP1 5.3 • Q7',
      lab: 'wall_cable_boom', defaultMode: 'angled_horiz_cable',
      hudLines: [
        { text: 'Horizontal tip cable lever arm: l·sin theta | CM weight lever arm: (l/2)·cos theta', color: INK.emerald }
      ],
      explorePrompt: 'Adjust Boom Angle θ and press ▶ Play — observe both lever arms and how steeper angles require less cable tension T.',
      outcomeNote: 'About the wall hinge, balancing torques gives T·l·sin θ = mg·(l/2)·cos θ — vertical/horizontal trig factors flip between tip cable and gravity!'
    },
    app1_unit5_5_3_q9: {
      title: 'Sweeping Force Angle θ Toward 90°', subtitle: 'APP1 5.3 • Q9',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.50, angleDeg: 45, forceMag: 1.50 },
      hudLines: [
        { text: 'tau = r·F·sin theta increases smoothly with concave-down curvature toward theta = 90°', color: INK.emerald }
      ],
      explorePrompt: 'Sweep Angle θ from 30° → 60° → 90° and press ▶ Play — notice torque grows quickly at low angles and flattens near 90°.',
      outcomeNote: 'Torque follows sin θ, so it rises from θ = 45° to 90° along a curved concave-down path (slope drops toward zero at peak).'
    },

    // =========================================================================
    // APP1 5.4: Rotational Inertia (5 PASS/FIX)
    // =========================================================================
    app1_unit5_5_4_q2: {
      title: 'Parallel-Axis Shift Always Increases I', subtitle: 'APP1 5.4 • Q2',
      lab: 'inertia_lab', defaultMode: 'parallel_axis', defaultParams: { axisShift: 0.25, massScale: 1.0 },
      hudLines: [
        { text: 'I = I_cm + M·d² ≥ I_cm (minimum occurs strictly at Center of Mass)', color: INK.emerald }
      ],
      explorePrompt: 'Drag Axis Shift d away from 0 (CM) and press ▶ Play to confirm rotational inertia increases for any off-CM shift.',
      outcomeNote: 'Shifting the parallel axis away from the center of mass moves overall mass distribution farther away, adding M·d² to I_cm.'
    },
    app1_unit5_5_4_q3: {
      title: 'Long Uniform Cylinder: 4 Selectable Spin Axes', subtitle: 'APP1 5.4 • Q3',
      lab: 'inertia_3d_compare', defaultMode: 'cyl_axes',
      hudLines: [
        { text: 'End perpendicular axis puts mass up to full L away ⇒ maximum I = ⅓M·L²', color: INK.blue }
      ],
      explorePrompt: 'Switch Config A (End Perp), B (Center Perp), C (Rim Long), and D (Center Long) and compare Rotational Inertia I.',
      outcomeNote: 'Spinning perpendicular about the end (Axis A) puts mass up to full length L from the axis, yielding much larger I than longitudinal or centered axes.'
    },
    app1_unit5_5_4_q5: {
      title: 'Rotating 4-Mass Rectangular Frame 90°', subtitle: 'APP1 5.4 • Q5',
      lab: 'inertia_3d_compare', defaultMode: 'rect_frame',
      hudLines: [
        { text: 'Vertical height has zero radial leverage; doubling horizontal span quadruples I (r²!)', color: INK.blue }
      ],
      explorePrompt: 'Toggle Config A (Tall Frame) vs. B (Wide Frame) to see how flipping 90° moves all 4 masses twice as far from the vertical axis.',
      outcomeNote: 'Rotational inertia depends only on perpendicular distance r from the spin axis: flipping tall-to-wide doubles r and multiplies I by 4!'
    },
    app1_unit5_5_4_q7: {
      title: 'Coaxial Equal-Mass Narrow Rod & Wide Disk', subtitle: 'APP1 5.4 • Q7',
      lab: 'inertia_3d_compare', defaultMode: 'rod_disk',
      hudLines: [
        { text: 'Equal mass: wide disk spreads mass to outer radius R ⇒ much larger I than narrow rod', color: INK.blue }
      ],
      explorePrompt: 'Toggle Config A (Wide Disk) vs. B (Narrow Rod) to compare radial mass distribution about the shared vertical axis.',
      outcomeNote: 'With equal total mass spinning about a shared central axis, the wide disk places far more mass farther out than the narrow rod.'
    },
    app1_unit5_5_4_q9: {
      title: '2-Mass Barbell: Center Axis vs. End Axis', subtitle: 'APP1 5.4 • Q9',
      lab: 'inertia_3d_compare', defaultMode: 'barbell_axis',
      hudLines: [
        { text: 'Center pivot: 2·m·(L/2)² = ½m·L² | End pivot: 0 + m·L² = 2·I_center!', color: INK.emerald }
      ],
      explorePrompt: 'Switch Config A (Center Axis) vs. B (End Axis) and tweak ω to compare rotational inertia and rotational kinetic energy ½Iω².',
      outcomeNote: 'Moving the pivot of a 2-mass massless bar from center to one sphere doubles inertia (I_2 = 2·I_1), so halving ω cuts K = ½Iω² in half.'
    },

    // =========================================================================
    // APP1 5.5: Rotational Equilibrium & Newton's 1st Law (5 PASS/FIX)
    // =========================================================================
    app1_unit5_5_5_q1: {
      title: 'Corner-Hinged Rectangular Block on Table Edge', subtitle: 'APP1 5.5 • Q1',
      lab: 'multi_force_body', defaultMode: 'corner_block',
      hudLines: [
        { text: 'About bottom-right corner pivot: F·y balances Weight·(w/2)', color: INK.emerald }
      ],
      explorePrompt: 'Adjust Push Height y up and down the left face — observe how larger vertical lever arm y reduces horizontal push F needed to hold balance.',
      outcomeNote: 'Horizontal force F at height y has lever arm y about the corner hinge; weight mg has horizontal lever arm w/2.'
    },
    app1_unit5_5_5_q2: {
      title: 'Coaxial Dual-Rim Compound Pulley Equilibrium', subtitle: 'APP1 5.5 • Q2',
      lab: 'compound_pulley', defaultParams: { rInner: 0.50, fLeft: 2.00, fRight: 1.00, stringLen: 1.0 },
      hudLines: [
        { text: 'Balanced compound pulley (α = 0) ⇒ r₁·F_L = r₂·F_R', color: INK.emerald }
      ],
      explorePrompt: 'Adjust Inner r₁ and Forces F_L / F_R, then press ▶ Play to find when opposing rim torques cancel to equilibrium!',
      outcomeNote: 'At static rotational balance on a concentric dual-rim pulley, inner-rim force must exceed outer-rim force proportionally (r₁·F_L = r₂·F_R).'
    },
    app1_unit5_5_5_q3: {
      title: 'Torque Cancels to Coasting Constant ω', subtitle: 'APP1 5.5 • Q3',
      lab: 'multi_force_body', defaultMode: 'disk_pivots',
      hudLines: [
        { text: 'During unbalanced force pulse, τ_net accelerates ω; once released (τ_net = 0), ω stays constant!', color: INK.emerald }
      ],
      explorePrompt: 'Test different pivots/lever arms, then press ▶ Play to connect nonzero net torque directly to changes in ω vs. steady coasting.',
      outcomeNote: 'Angular speed only changes while net torque is nonzero; once forces stop exerting net torque, α = 0 and rotation continues steadily.'
    },
    app1_unit5_5_5_q6: {
      title: 'Swinging Physical Pendulum: τ_g vs. Motion', subtitle: 'APP1 5.5 • Q6',
      lab: 'physical_pendulum', defaultMode: 'top_bar',
      hudLines: [
        { text: 'At lowest point (vertical), τ_g = 0 while ω is max; at turning apex, ω = 0 while τ_g is max!', color: INK.emerald }
      ],
      explorePrompt: 'Set Release θ₀ and press ▶ Play — track when |α(t)| drops to zero (rotational equilibrium instant) vs. when motion stops!',
      outcomeNote: 'A swinging bar passes through rotational equilibrium (τ_net = 0) at the bottom where it moves fastest, NOT at the turning endpoints.'
    },
    app1_unit5_5_5_q8: {
      title: 'Off-Center Coordinate Seesaw Equilibrium', subtitle: 'APP1 5.5 • Q8',
      lab: 'torque_lever_lab', defaultMode: 'balance', defaultParams: { rFrac: 0.50, angleDeg: 90, forceMag: 1.75 },
      hudLines: [
        { text: 'Measure r from the CENTER PIVOT (r_i = |x_i - L/2|), not from x = 0!', color: INK.emerald }
      ],
      explorePrompt: 'Vary Distance r in Equilibrium mode — notice how forces closer to the pivot demand proportionally larger Force to balance.',
      outcomeNote: 'Both lever arms must be measured from the center pivot: a force halfway to the rim (r/2) requires twice the magnitude (2F) to balance F at full radius.'
    },

    // =========================================================================
    // APP1 5.6: Newton's 2nd Law in Rotational Form (7 FIX/PASS)
    // =========================================================================
    app1_unit5_5_6_q1: {
      title: '1 vs. 2 Stacked Identical Disks Under Equal F', subtitle: 'APP1 5.6 • Q1',
      lab: 'inertia_3d_compare', defaultMode: 'stacked_disks',
      hudLines: [
        { text: 'Same rim force F ⇒ same τ = R·F, while 2 stacked disks have 2·I ⇒ α halves!', color: INK.blue }
      ],
      explorePrompt: 'Switch Config A (1 Disk) vs. B (2 Stacked Disks) and press ▶ Play under identical tangential pull F.',
      outcomeNote: 'Stacking a second identical disk leaves τ = R·F unchanged while doubling total rotational inertia I, cutting angular acceleration α in half.'
    },
    app1_unit5_5_6_q2: {
      title: 'Asymmetric m–3m Dumbbell & Shifted ±d Axes', subtitle: 'APP1 5.6 • Q2',
      lab: 'inertia_3d_compare', defaultMode: 'asym_dumbbell',
      hudLines: [
        { text: 'Symmetric ±d shifts around CM give EQUAL I_A = I_C = I_cm + M_tot·d² > I_B ⇒ α_B > α_A = α_C', color: INK.emerald }
      ],
      explorePrompt: 'Test Axis A (-d from CM), Axis B (at CM), and Axis C (+d from CM) — notice symmetric shifts around CM share identical inertia!',
      outcomeNote: 'Even on an asymmetric dumbbell, any equal shift ±d from the actual CM adds identical M_tot·d² to I_cm, so α_B > α_A = α_C.'
    },
    app1_unit5_5_6_q4: {
      title: 'Motor-Driven Pole Enforcing Constant α With Sliding Masses', subtitle: 'APP1 5.6 • Q4',
      lab: 'driven_rotation', defaultMode: 'const_alpha_pole',
      hudLines: [
        { text: 'As blocks slide outward, I(t) rises ⇒ holding α constant demands rising motor force F(t)!', color: INK.emerald }
      ],
      explorePrompt: 'Press ▶ Play to watch blocks slide outward while motor holds α constant — track what must happen to motor torque and force F(t).',
      outcomeNote: 'With blocks sliding outward, total inertia I increases steadily; keeping α fixed requires increasing τ_net = I·α, so motor pull F must increase.'
    },
    app1_unit5_5_6_q5: {
      title: 'Pivot Support Reaction F_pivot Under Unequal End Forces', subtitle: 'APP1 5.6 • Q5',
      lab: 'multi_force_body', defaultMode: 'rod_forces',
      hudLines: [
        { text: 'Pivot exerts zero torque about itself (r = 0) while supplying F_pivot so F_net = M·a_cm', color: INK.emerald }
      ],
      explorePrompt: 'Switch pivot positions and tweak F₀, then press ▶ Play to track both angular acceleration α and the hinge reaction force vector.',
      outcomeNote: 'The hinge contributes zero torque about the pivot axis, while pushing radially to satisfy ΣF = M·a_cm.'
    },
    app1_unit5_5_6_q6: {
      title: 'Spinning on Ice vs. Constant-ω Rolling Hoop', subtitle: 'APP1 5.6 • Q6',
      lab: 'rolling_vs_spin',
      hudLines: [
        { text: 'Constant ω and constant v_cm ⇒ α = 0 & a_cm = 0 ⇒ static friction f_s = 0!', color: INK.emerald }
      ],
      explorePrompt: 'Adjust Spin ω and press ▶ Play — compare the forces acting on a stationary smooth-ice hoop vs. constant-ω rolling hoop.',
      outcomeNote: 'When rolling without slipping on flat level ground at constant ω, neither linear nor angular acceleration exists, so friction force is zero!'
    },
    app1_unit5_5_6_q8: {
      title: 'Massive Fixed-Axle Disk Unwound by Falling Mass m', subtitle: 'APP1 5.6 • Q8',
      lab: 'pulley_dynamics', defaultMode: 'single', defaultParams: { radiusR: 1.0, pulleyMass: 2.0, hangMass: 1.0 },
      hudLines: [
        { text: 'm·g − T = m·a and T·R = (½M·R²)·(a/R) ⇒ a_t = α·R < g', color: INK.blue }
      ],
      explorePrompt: 'Vary Pulley Mass M and Hanging m, then press ▶ Play to see how pulley inertia steals acceleration and alters tension T.',
      outcomeNote: 'Rope tension creates torque T·R = I·α on the disk while holding T < mg so the block falls slower than g.'
    },
    app1_unit5_5_6_q9: {
      title: 'Two-Force Line of Action Lever Arms on Free Disk', subtitle: 'APP1 5.6 • Q9',
      lab: 'multi_force_body', defaultMode: 'disk_pivots',
      hudLines: [
        { text: 'About disk CM, lever arms along opposite rims add (2R·F) while centerline force gives 0 torque', color: INK.emerald }
      ],
      explorePrompt: 'Switch Pivot A/B/C on the disk and press ▶ Play to compare lever arm r_⊥ relative to horizontal force line of action.',
      outcomeNote: 'Only perpendicular offset from the force line of action to the rotation axis creates torque; forces aimed through CM contribute zero torque.'
    },

    // =========================================================================
    // APP1 Semester 1 Rotational FRQs (4 Highest-Value Parts)
    // =========================================================================
    app1_sem1_frq_u5_3_p1: {
      title: 'Paper Rolls: Dropped vs. Unrolling Force Compare', subtitle: 'APP1 Sem 1 FRQ • Paper Rolls (a)',
      lab: 'pulley_dynamics', defaultMode: 'unroll',
      hudLines: [
        { text: 'Dropped Roll 1 feels m·g only | Tethered Roll 2 feels m·g down + tension T up', color: INK.emerald }
      ],
      explorePrompt: 'Press ▶ Play to race Dropped Roll 1 vs. Tethered Roll 2 from unequal heights and observe why Roll 2 lags.',
      outcomeNote: 'Roll 1 falls freely under gravity alone; Roll 2 has upward rim strip tension T that slows its fall while spinning it up.'
    },
    app1_sem1_frq_u5_3_p3: {
      title: 'Paper Rolls: Linear Velocity-Time Graph Comparison', subtitle: 'APP1 Sem 1 FRQ • Paper Rolls (c)',
      lab: 'pulley_dynamics', defaultMode: 'unroll',
      hudLines: [
        { text: 'Roll 2 acceleration a_2 = ⅔·g < g ⇒ shallower v(t) slope reaching lower final speed!', color: INK.emerald }
      ],
      explorePrompt: 'Press ▶ Play and notice Roll 2 falls from ⅔h₁ in the exact same time t₁, proving smaller slope dv/dt = ⅔g.',
      outcomeNote: 'Both hit at t₁, but tethered Roll 2 falls shorter distance at smaller acceleration a₂ = ⅔g, giving a gentler v(t) slope.'
    },
    app1_sem1_frq_u5_cue_p3: {
      title: 'Cue-Struck Billiard Ball: Slip-to-Roll Convergence', subtitle: 'APP1 Sem 1 FRQ • Cue Ball (c)',
      lab: 'impulse_coupling', defaultMode: 'cue_strike', defaultParams: { hitHeight: 'center' },
      hudLines: [
        { text: 'Kinetic friction slows v(t) and spins up ω(t)·R until v(t) = ω(t)·R', color: INK.blue }
      ],
      explorePrompt: 'Switch Strike Height (Below CM, At CM, Sweet Spot +⅖R) and press ▶ Play to watch v_cm and ωR converge!',
      outcomeNote: 'Friction acts until sliding stops at v_cm = ωR (immediately at the Sweet Spot +⅖R; after slipping when struck at or below CM).'
    },
    app1_sem1_frq_ed_p2: {
      title: 'Rotating Platform & Clay Drop Mass Linearization', subtitle: 'APP1 Sem 1 ED FRQ • Platform (c)',
      lab: 'impulse_coupling', defaultMode: 'clay_drop', defaultParams: { rFrac: 0.75 },
      hudLines: [
        { text: 'L conserved on drop: I_0·ω_0 = (I_0 + M·r²)·ω_f ⇒ ω_0/ω_f = 1 + (r²/I_0)·M', color: INK.blue }
      ],
      explorePrompt: 'Adjust Clay Radius r and press ▶ Play to observe the step drop in angular speed ω when clay sticks to the spinning disk.',
      outcomeNote: 'Added inertia M·r² increases system I, dropping angular velocity linearly according to ω₀/ω_f = 1 + (r²/I₀)·M.'
    },

    // =========================================================================
    // APPC 5.2: Connecting Linear and Rotational Quantities (4 PASS/FIX)
    // =========================================================================
    appc_unit5_5_2_q1: {
      title: 'Coin Accelerating From Rest: a_t and Growing a_c', subtitle: 'APPC 5.2 • Q1',
      lab: 'disk_kinematics', defaultParams: { w0: 0.0, alpha: 1.5, rFrac: 0.85 },
      hudLines: [
        { text: 'a_t = r·alpha (constant tangent) and a_c = r·omega² (inward, grows as t²) ⇒ a = sqrt(a_t² + a_c²)', color: INK.blue }
      ],
      explorePrompt: 'Set ω₀ = 0, turn Vectors ON, and press ▶ Play — watch constant gold a_t stay fixed while red inward a_c grows quadratically!',
      outcomeNote: 'Total linear acceleration vector combines perpendicular tangential a_t = rα and centripetal a_c = rω² = r(αt)².'
    },
    appc_unit5_5_2_q5: {
      title: 'Non-Slipping Belt Drive Angular Speed Ratio', subtitle: 'APPC 5.2 • Q5',
      lab: 'coupled_motion', defaultMode: 'belt',
      hudLines: [
        { text: 'Non-slipping belt forces identical rim speed: R_1·omega_1 = R_2·omega_2', color: INK.emerald }
      ],
      explorePrompt: 'Adjust R₁ / R₂ ratio and press ▶ Play to confirm belt rim coupling sets ω₂ / ω₁ = R₁ / R₂.',
      outcomeNote: 'Every point on the belt and rims moves at one linear speed v, forcing angular speed inversely proportional to radius (ω ∝ 1/R).'
    },
    appc_unit5_5_2_q7: {
      title: 'Rolling Vehicle Tires: Small Front R_F vs. Large Rear R_R', subtitle: 'APPC 5.2 • Q7',
      lab: 'coupled_motion', defaultMode: 'car_wheels',
      hudLines: [
        { text: 'Vehicle moves left ⇒ both tires spin CCW; equal road v ⇒ small R_F has LARGER ω_F', color: INK.emerald }
      ],
      explorePrompt: 'Adjust wheel size ratio R₁ / R₂ and press ▶ Play — watch the smaller front tire spin faster CCW than the larger rear tire.',
      outcomeNote: 'Moving left without slipping makes both tires rotate CCW; equal ground speed v = R·ω gives faster angular speed ω to the smaller front wheel.'
    },
    appc_unit5_5_2_q8: {
      title: 'Two Coins on CCW Disk: Same ω, Different v', subtitle: 'APPC 5.2 • Q8',
      lab: 'disk_kinematics', defaultParams: { w0: 2.2, alpha: 0.0, rFrac: 0.85 },
      hudLines: [
        { text: 'Rigid CCW disk: identical omega at inner A and outer P, while tangential v = r·omega scales with r', color: INK.emerald }
      ],
      explorePrompt: 'Slide Point P inward/outward and press ▶ Play to compare inner Point A against outer Point P on the same spoke.',
      outcomeNote: 'Both coins share identical angular velocity ω and α on a rigid turntable, while inner coin speed v = rω is smaller.'
    },

    // =========================================================================
    // APPC 5.3: Torque Calculation & Vector Cross Products (5 PASS/FIX)
    // =========================================================================
    appc_unit5_5_3_q1: {
      title: 'Horizontal Force & 3 Candidate Disk Pivots A, B, C', subtitle: 'APPC 5.3 • Q1',
      lab: 'multi_force_body', defaultMode: 'disk_pivots',
      hudLines: [
        { text: 'Lever arm r_perp is shortest perpendicular distance from chosen pivot to F’s dashed line of action', color: INK.emerald }
      ],
      explorePrompt: 'Switch Axis/Pivot between A, B, and C and compare green perpendicular lever arm r_⊥ to the horizontal force line.',
      outcomeNote: 'Pivot B sits farthest below the horizontal force line (greatest r_⊥), producing greater torque than symmetric upper pivots A and C.'
    },
    appc_unit5_5_3_q3: {
      title: 'Wall-Hinged Boom & Fixed Overhead Ring Rope', subtitle: 'APPC 5.3 • Q3',
      lab: 'wall_cable_boom', defaultMode: 'overhead_anchor',
      hudLines: [
        { text: 'Moving rope outward increases lever arm r_perp from wall hinge ⇒ lowers needed tension T!', color: INK.emerald }
      ],
      explorePrompt: 'Drag Rope Point along the boom from near wall outward and track both emerald lever arm r_⊥ and Tension bar T.',
      outcomeNote: 'Attaching the angled rope farther out from the hinge grows lever arm r_⊥, cutting the tension force required to hold the rod.'
    },
    appc_unit5_5_3_q6: {
      title: 'Equivalence of r·(F sin θ) and F·(r sin θ)', subtitle: 'APPC 5.3 • Q6',
      lab: 'torque_lever_lab', defaultMode: 'free', defaultParams: { rFrac: 0.80, angleDeg: 55, forceMag: 1.25 },
      hudLines: [
        { text: '|r × F| = r·(F·sin theta) = F·(r·sin theta) = r·F_perp = F·r_perp', color: INK.emerald }
      ],
      explorePrompt: 'Toggle Vectors ON, adjust Angle θ, and compare perpendicular force component F_⊥ against emerald lever arm r_⊥.',
      outcomeNote: 'Lever-arm projection F·r_⊥ and perpendicular-component projection r·F_⊥ yield identical torque magnitude r·F·sin θ.'
    },
    appc_unit5_5_3_q7: {
      title: 'Concentric Coupled Pulleys With Different Cord Lengths', subtitle: 'APPC 5.3 • Q7',
      lab: 'compound_pulley', defaultParams: { rInner: 0.50, fLeft: 1.50, fRight: 1.00, stringLen: 0.75 },
      hudLines: [
        { text: 'Vertical cord length does NOT alter line of action; only rim radius r enters torque τ = r·F!', color: INK.emerald }
      ],
      explorePrompt: 'Slide Cord Length up and down — confirm Torque gauges never change when string length varies, only when r or F changes!',
      outcomeNote: 'Since downward force acts vertically along the cord, extending cord length changes neither r nor sin θ — only radius r and force F set torque.'
    },
    appc_unit5_5_3_q9: {
      title: 'Falling Bottom-Hinged Rod: Nonlinear Torque τ(θ)', subtitle: 'APPC 5.3 • Q9',
      lab: 'physical_pendulum', defaultMode: 'bottom_fall',
      hudLines: [
        { text: 'CM lever arm (L/2)·sin theta grows as rod tips past vertical ⇒ torque τ = (L/2)·mg·sin theta rises nonlinearly', color: INK.emerald }
      ],
      explorePrompt: 'Adjust Release θ₀ and press ▶ Play to watch CM lever arm (L/2)sin θ and angular acceleration |α(t)| grow as the rod tips outward.',
      outcomeNote: 'Gravity pulls at midpoint L/2 from the floor pivot, producing increasing torque (L/2)·mg·sin θ as tilt angle θ from vertical increases.'
    },

    // =========================================================================
    // APPC 5.4: Rotational Inertia (4 FIX)
    // =========================================================================
    appc_unit5_5_4_q6: {
      title: 'Non-Uniform Tapered Density Profiles λ(x)', subtitle: 'APPC 5.4 • Q6',
      lab: 'inertia_3d_compare', defaultMode: 'nonuniform_rod',
      hudLines: [
        { text: 'I = ∫ x² dm: equal total mass shifted toward far end from pivot yields highest I!', color: INK.blue }
      ],
      explorePrompt: 'Switch Config A (heavy near pivot), B (uniform), and C (heavy near far end) to see why far-end density raises ∫ x² dm.',
      outcomeNote: 'Even when total mass M and length L match, weighting density λ(x) toward large x far from the pivot maximizes rotational inertia.'
    },
    appc_unit5_5_4_q7: {
      title: '2D Plate Parallel-Axis Theorem (Center vs. Mid-Edge vs. Corner)', subtitle: 'APPC 5.4 • Q7',
      lab: 'inertia_3d_compare', defaultMode: 'plate_2d',
      hudLines: [
        { text: 'I = I_cm + M·(x² + y²): Corner P₂ has largest 2D distance d ⇒ largest rotational inertia!', color: INK.emerald }
      ],
      explorePrompt: 'Switch Config A (Center P₁), B (Corner P₂), and C (Mid-Edge P₃) and compare true 2D radial offset d = √(x² + y²).',
      outcomeNote: 'On a 2D rectangular plate, a corner sits √(x² + y²) farther from the CM than a mid-edge, giving strictly larger rotational inertia.'
    },
    appc_unit5_5_4_q8: {
      title: 'Three Equal-Mass Disks With Varying R and Shift d', subtitle: 'APPC 5.4 • Q8',
      lab: 'inertia_3d_compare', defaultMode: 'three_disks',
      hudLines: [
        { text: 'Apply I = ½M·R² + M·d² cleanly to each disk (small disk far from pivot can beat big centered disk!)', color: INK.blue }
      ],
      explorePrompt: 'Toggle Config A, B, C to compare how M·d² shift competes directly against ½M·R² disk size.',
      outcomeNote: 'An edge-shifted or rod-offset disk gains M·d² — the small disk pivoted 3r₀ out has 9.5Mr₀², exceeding the 4r₀ centered disk (8Mr₀²)!'
    },
    appc_unit5_5_4_q9: {
      title: '2-Mass Rotor: Rotational Inertia Independence From Angle φ', subtitle: 'APPC 5.4 • Q9',
      lab: 'inertia_3d_compare', defaultMode: 'angle_rotor',
      hudLines: [
        { text: 'Scalar sum I = Σ m·r² depends ONLY on radial distances r, NEVER on inter-arm angle φ!', color: INK.emerald }
      ],
      explorePrompt: 'Sweep Arm Angle φ between 60° and 180° — watch the Inertia bar stay 100% locked while geometry bends!',
      outcomeNote: 'Because I = Σ m·r² is scalar and isotropic around the spin axis, bending the arms to any angle φ at equal radii leaves I identical.'
    },

    // =========================================================================
    // APPC 5.5: Rotational Dynamics & 1st Law (4 FIX)
    // =========================================================================
    appc_unit5_5_5_q6: {
      title: 'Unrolling Paper Roll Rips Mid-Fall → Constant ω', subtitle: 'APPC 5.5 • Q6',
      lab: 'pulley_dynamics', defaultMode: 'rip_unroll',
      hudLines: [
        { text: 'While held, tension torque ramps ω up linearly; once ripped (T = 0), ω stays constant!', color: INK.emerald }
      ],
      explorePrompt: 'Press ▶ Play to watch the strip rip mid-fall and see angular speed ω(t) immediately flatten into a horizontal plateau!',
      outcomeNote: 'Once the strip breaks at t₁, upward tension and torque both drop to zero — angular velocity becomes constant while linear fall speeds up to g.'
    },
    appc_unit5_5_5_q7: {
      title: 'Two-Support Bridge Beam With Movable Load', subtitle: 'APPC 5.5 • Q7',
      lab: 'multi_force_body', defaultMode: 'two_supports',
      hudLines: [
        { text: 'Pivot about left support to solve right support F_R: load closer to right end raises F_R', color: INK.emerald }
      ],
      explorePrompt: 'Drag Load Pos left and right across the beam and watch how F_L and F_R normal vectors share the total weight.',
      outcomeNote: 'Taking moments about the left support directly shows F_R grows linearly as load moves toward the right end.'
    },
    appc_unit5_5_5_q8: {
      title: 'Massive Uniform Seesaw With Off-Center Balance', subtitle: 'APPC 5.5 • Q8',
      lab: 'multi_force_body', defaultMode: 'two_supports',
      hudLines: [
        { text: 'Equal m·r around fulcrum can STILL tip if massive board’s own CM weight sits off-pivot!', color: INK.emerald }
      ],
      explorePrompt: 'Shift Load Pos off-center to see why board CM overhang creates extra torque even when riders look balanced.',
      outcomeNote: 'With an off-center pivot, don’t forget the board’s own weight m_board·g acting at the board’s midpoint.'
    },
    appc_unit5_5_5_q9: {
      title: 'Trapezoidal Torque τ(t) Profile → Angular Speed ω(t)', subtitle: 'APPC 5.5 • Q9',
      lab: 'driven_rotation', defaultMode: 'trapezoid_tau',
      hudLines: [
        { text: 'Zero torque (τ = 0) ⇒ constant ω! Whenever τ(t) ≠ 0, ω(t) keeps changing', color: INK.blue }
      ],
      explorePrompt: 'Press ▶ Play — notice ω(t) still rises during the falling torque ramp and ONLY goes flat once τ(t) hits zero!',
      outcomeNote: 'Even when torque is decreasing or steady nonzero, ω still increases; angular velocity stays constant ONLY when τ(t) = 0.'
    },

    // =========================================================================
    // APPC 5.6: Combined Translation & Rotation (4 PASS/FIX)
    // =========================================================================
    appc_unit5_5_6_q4: {
      title: 'Compound Pulley: Tripling Force Reverses Net Torque', subtitle: 'APPC 5.6 • Q4',
      lab: 'compound_pulley', defaultParams: { rInner: 0.67, fLeft: 1.00, fRight: 2.00, stringLen: 1.0 },
      hudLines: [
        { text: 'Initially 2r_0·2F_0 > 3r_0·F_0 (CW α_0); tripling left F jumps to 9r_0·F_0 - 4r_0·F_0 = +5·tau_net CCW!', color: INK.emerald }
      ],
      explorePrompt: 'Set Left F_L = 1.0 (CW) vs. 3.0 (CCW) while holding Right F_R = 2.0, then press ▶ Play to compare spin reversal and α magnitude!',
      outcomeNote: 'Compute initial signed net torque carefully: flipping from −F₀r₀ to +5F₀r₀ multiplies angular acceleration magnitude by 5!'
    },
    appc_unit5_5_6_q5: {
      title: 'Unpivoted Non-Uniform Rod Under Equal Opposite Forces', subtitle: 'APPC 5.6 • Q5',
      lab: 'multi_force_body', defaultMode: 'rod_forces',
      hudLines: [
        { text: 'Equal opposite forces ⇒ ΣF = 0 (a_cm = 0) while both push same rotation sense ⇒ α ≠ 0!', color: INK.emerald }
      ],
      explorePrompt: 'Compare pivot placements and forces, then press ▶ Play to observe net torque without net linear force (a_cm = 0, α ≠ 0).',
      outcomeNote: 'Equal and opposite end forces cancel translationally (a_cm = 0) while reinforcing rotationally about CM (τ_net = L·F ≠ 0).'
    },
    appc_unit5_5_6_q7: {
      title: 'Contacting No-Slip Pulleys Driven by String Force F₁', subtitle: 'APPC 5.6 • Q7',
      lab: 'driven_rotation', defaultMode: 'contact_pulleys',
      hudLines: [
        { text: 'Rim slip coupling locks a_t: r₁·alpha₁ = r₂·alpha₂ while internal rim contact force opposes Pulley 1', color: INK.emerald }
      ],
      explorePrompt: 'Adjust Radius r and press ▶ Play — watch larger Pulley 1 accelerate more slowly than smaller meshed Pulley 2.',
      outcomeNote: 'The coupled contact force adds load inertia to Pulley 1 while driving Pulley 2 at α₂ = (r₁/r₂)·α₁.'
    },
    appc_unit5_5_6_q8: {
      title: 'Two Equal-Inertia Pulleys Pulled by Same Force F₀', subtitle: 'APP1 / APPC 5.6 • Q8',
      lab: 'pulley_dynamics', defaultMode: 'compare', equalInertia: true,
      hudLines: [
        { text: 'Identical I₀ and equal pull F₀ ⇒ larger radius R gives larger τ = R·F₀ ⇒ LARGER α!', color: INK.emerald }
      ],
      explorePrompt: 'Adjust Radius R in Compare mode and press ▶ Play — larger radius produces greater torque τ = R·F₀ on identical inertia I₀.',
      outcomeNote: 'When two pulleys have equal rotational inertia I₀ and equal applied force F₀, the larger-radius pulley gets larger torque and larger α.'
    },

    // =========================================================================
    // APPC Unit 5 Progress Check MCQ (7 Strictly Audited PASS/FIX)
    // =========================================================================
    appc_unit5_unit_5_progress_check_q2: {
      title: 'PC Q2: Linking a_c, a_t, v = ω·r & a_t = r·α', subtitle: 'APPC 5.2 • PC Q2',
      lab: 'disk_kinematics', defaultParams: { w0: 1.5, alpha: 1.5, rFrac: 0.80 },
      hudLines: [
        { text: 'Centripetal a_c = v²/r = omega²·r | Tangential a_t = r·alpha', color: INK.blue }
      ],
      explorePrompt: 'Turn Vectors ON and press ▶ Play to track how inward a_c (red) and tangential a_t (gold) evolve together at Point P.',
      outcomeNote: 'Centripetal acceleration grows quadratically with speed (a_c = ω²r) while tangential acceleration tracks angular α (a_t = rα).'
    },
    appc_unit5_unit_5_progress_check_q4: {
      title: 'PC Q4: Solving Axis Offset From Parallel-Axis Inertia', subtitle: 'APPC 5.4 • PC Q4',
      lab: 'inertia_lab', defaultMode: 'parallel_axis', defaultParams: { axisShift: 0.20, massScale: 1.0 },
      hudLines: [
        { text: 'I_P = 1/12 M·L² + M·x² ⇒ match target I_P by adjusting axis distance x', color: INK.emerald }
      ],
      explorePrompt: 'Slide Axis Shift d outward from CM and watch total rotational inertia climb rapidly with M·d².',
      outcomeNote: 'Setting (1/12)ML² + Mx² = (1/9)ML² solves directly for M·x² = (1/36)ML², giving x = L/6.'
    },
    appc_unit5_unit_5_progress_check_q5: {
      title: 'PC Q5: Wall-Hinged Boom, 45° Cable & Load Hinge Force', subtitle: 'APPC 5.5 • PC Q5',
      lab: 'wall_cable_boom', defaultMode: 'diag_cable_load',
      hudLines: [
        { text: 'Sum τ_hinge = 0 gives T; then ΣF_x = 0 and ΣF_y = 0 give 2D wall reaction (F_x, F_y)!', color: INK.emerald }
      ],
      explorePrompt: 'Move Load Point and Rope Point along the boom, press ▶ Play, and inspect how 2D hinge force balances tension & weight.',
      outcomeNote: 'Wall hinge reaction force has BOTH horizontal compression F_x and vertical shear F_y components satisfying ΣF = 0.'
    },
    appc_unit5_unit_5_progress_check_q7: {
      title: 'PC Q7: Comparing |a_t| and |a_c| at Inner vs. Rim Points', subtitle: 'APPC 5.2 • PC Q7',
      lab: 'disk_kinematics', defaultParams: { w0: 1.5, alpha: 1.5, rFrac: 0.85 },
      hudLines: [
        { text: 'Both a_t = r·alpha and a_c = r·omega² scale proportionally with radial distance r!', color: INK.emerald }
      ],
      explorePrompt: 'Compare inner Point A vs. outer Point P, turn Vectors ON, and press ▶ Play — larger radius scales BOTH a_t and a_c upward.',
      outcomeNote: 'At any instant, outer Point 2 has larger r and therefore BOTH larger tangential |a_t| and larger centripetal |a_c| than inner Point 1.'
    },
    appc_unit5_unit_5_progress_check_q9: {
      title: 'PC Q9: T-Spindle Cylinders: Slope of I vs. r²', subtitle: 'APPC 5.6 • PC Q9',
      lab: 'inertia_lab', defaultMode: 'masses', defaultParams: { rFrac: 0.75, massScale: 1.25 },
      hudLines: [
        { text: 'I = I_spindle + 2·m·r² ⇒ slope of I vs. r² equals 2·m (heavier cylinders give steeper I)', color: INK.blue }
      ],
      explorePrompt: 'Vary Mass M and Radius r, then press ▶ Play to see how doubling r multiplies cylinder inertia by 4.',
      outcomeNote: 'Each symmetric pair contributes 2·m·r², so linearizing I vs. r² produces a slope equal to total added mass 2m.'
    },
    appc_unit5_unit_5_progress_check_q11: {
      title: 'PC Q11: Shifting Rod Pivot L/2 → L/3 With Constant F₀', subtitle: 'APPC 5.6 • PC Q11',
      lab: 'multi_force_body', defaultMode: 'rod_forces',
      hudLines: [
        { text: 'Pivot L/2: τ = F₀·(L/2), I = 1/12 ML² ⇒ α = 6F₀/(ML) | Pivot L/3: τ = F₀·(2L/3), I = 1/9 ML² ⇒ SAME α!', color: INK.emerald }
      ],
      explorePrompt: 'Switch Axis/Pivot between A (L/2) and B (L/3) with constant tip Force F₀, then press ▶ Play — notice τ AND I BOTH grow 4/3×!',
      outcomeNote: 'Shifting pivot from L/2 to L/3 grows lever arm r by 4/3× AND grows parallel-axis inertia I by 4/3× — the ratio α = τ/I cancels identically (α₂/α₁ = 1)!'
    },
    appc_unit5_unit_5_progress_check_q18: {
      title: 'PC Q18: Compound Dual-Rim Pulley With 3 Tangential Forces', subtitle: 'APPC 5.6 • PC Q18',
      lab: 'compound_pulley', threeForces: true, defaultParams: { rInner: 0.50, fLeft: 2.50, fRight: 1.00, stringLen: 1.0 },
      hudLines: [
        { text: 'CCW τ = 0.1·(10N) = 1.0 N·m vs. CW τ = 0.1·(4N) + 0.2·(4N) = 1.2 N·m ⇒ spins CW!', color: INK.red }
      ],
      explorePrompt: 'Adjust Inner r₁ and Forces F_L vs. F_R, then press ▶ Play — large force on a small inner rim can lose to smaller force on outer rim!',
      outcomeNote: 'Even though 10 N is larger than 4 N, the outer 4 N pulls at twice the radius (0.2 m vs 0.1 m), giving CW net torque overall!'
    },

    // =========================================================================
    // APPC Semester 1 Rotational FRQs (6 Flagship Highest-Value Parts)
    // =========================================================================
    appc_sem1_frq_rot_p3: {
      title: 'Swinging Bent L-Rod: Decreasing |α(t)| & Rising ω(t)', subtitle: 'APPC Sem 1 Rotation FRQ (c)',
      lab: 'physical_pendulum', defaultMode: 'bent_L',
      hudLines: [
        { text: 'As L-rod swings down toward CM equilibrium, lever arm r_⊥ shrinks ⇒ |α| drops while ω keeps rising!', color: INK.emerald }
      ],
      explorePrompt: 'Press ▶ Play to watch the bent L-shaped rod swing down while live |α(t)| curve decreases toward zero.',
      outcomeNote: 'Decreasing gravity torque as CM approaches vertical lowers |α(t)| toward zero while ω(t) rises along a concave-down curve.'
    },
    appc_sem1_frq_e1_u5_p3: {
      title: 'Off-Center (L/4) Spring-Board Oscillation |α(t)|', subtitle: 'APPC Sem 1 Exam 1 FRQ (c)i',
      lab: 'spring_board_osc', defaultParams: { theta0Deg: 14, addBlocks: 'no' },
      hudLines: [
        { text: 'Pushed down & released from rest: |α| starts at max α₀, hits 0 at horizontal equilibrium (cos curve)', color: INK.blue }
      ],
      explorePrompt: 'Adjust Release Angle θ₀ and press ▶ Play to track board oscillation and live cosine-shaped |α(t)| plot.',
      outcomeNote: 'For small oscillations around horizontal equilibrium, restoring spring torque is proportional to −θ, making |α(t)| follow |cos(ω_osc·t)|.'
    },
    appc_sem1_frq_e1_u5_p4: {
      title: 'Adding Symmetric Blocks ±d Around L/4 Pivot Lowers |α|', subtitle: 'APPC Sem 1 Exam 1 FRQ (c)ii',
      lab: 'spring_board_osc', defaultParams: { theta0Deg: 14, addBlocks: 'yes' },
      hudLines: [
        { text: 'Symmetric blocks around pivot add ZERO net gravity torque (Δτ = 0) while adding +2m·d² to I ⇒ smaller α′!', color: INK.emerald }
      ],
      explorePrompt: 'Toggle Load between Board Only and +2 Symmetric m, then press ▶ Play to see peak |α(t)| shrink cleanly.',
      outcomeNote: 'Placing equal masses symmetrically on opposite sides of the pivot leaves net restoring torque unchanged while increasing total I, cutting peak α′.'
    },
    appc_sem1_frq_e2_u5_p2: {
      title: 'Inward Radial Shift Under Constant Motor ω ⇒ Dropping L', subtitle: 'APPC Sem 1 Exam 2 FRQ • Platform (b)',
      lab: 'impulse_coupling', defaultMode: 'turntable_slide', defaultParams: { rFrac: 0.70 },
      hudLines: [
        { text: 'Constant motor ω with shrinking radius r lowers system I ⇒ L = I·ω drops ⇒ motor does negative work!', color: INK.emerald }
      ],
      explorePrompt: 'Slide Radius r inward while watching system Inertia I and angular momentum L = Iω decrease together.',
      outcomeNote: 'Holding platform ω fixed while pulling blocks inward lowers total angular momentum L = I(r)ω, requiring a braking motor torque.'
    },
    appc_sem1_frq_e2_u5_p3: {
      title: 'Net Acceleration Vector of Inward-Moving Block on CCW Turntable', subtitle: 'APPC Sem 1 Exam 2 FRQ • Platform (c)',
      lab: 'impulse_coupling', defaultMode: 'inward_coriolis',
      hudLines: [
        { text: 'At top: inward a_c points DOWN while slowing v = ωr points a_θ RIGHT ⇒ net a points DOWN-RIGHT!', color: INK.emerald }
      ],
      explorePrompt: 'Turn Vectors ON and press ▶ Play — watch inward a_c (down) combine with Coriolis deceleration a_θ (right) as r shrinks!',
      outcomeNote: 'Even at constant ω, shrinking r slows tangential speed v = ωr (giving clockwise tangential deceleration a_θ right), tilting net a down-and-right.'
    },
    appc_sem1_frq_e2_u5a_p2: {
      title: 'Falling Bucket + Massive Pulley: a = m·g / (m + ½M)', subtitle: 'APPC Sem 1 Exam 2 FRQ • Bucket (b)',
      lab: 'pulley_dynamics', defaultMode: 'single', defaultParams: { radiusR: 1.0, pulleyMass: 2.0, hangMass: 1.5 },
      hudLines: [
        { text: 'a = m·g / (m + I/R²) = m·g / (m + ½M)', color: INK.blue }
      ],
      explorePrompt: 'Adjust Pulley Mass M and Hanging m, then press ▶ Play to explore how (m + ½M) governs acceleration a/g and tension T/mg.',
      outcomeNote: 'Combining m·g − T = m·a with T·R = (½M·R²)(a/R) gives a = m·g / (m + ½M) < g.'
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
