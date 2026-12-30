/* Deep Energy — Realistic 60fps Physics FX Layer for the 5-Stage Continuous Panoramic World */
(function () {
  'use strict';

  const TWO_PI = Math.PI * 2;
  const _ptA = [0, 0];
  const _ptB = [0, 0];
  const _tan = [0, 0];

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  // Precompile polyline cumulative lengths once at load time (zero per-frame allocations)
  function compilePath(pts) {
    const n = pts.length;
    const cumLens = new Float32Array(n);
    let total = 0;
    for (let i = 1; i < n; i++) {
      const dx = pts[i][0] - pts[i - 1][0];
      const dy = pts[i][1] - pts[i - 1][1];
      total += Math.hypot(dx, dy);
      cumLens[i] = total;
    }
    return { pts, cumLens, total };
  }

  // Build a smooth parabolic catenary polyline between waypoints
  function compileCatenary(waypoints, sagList, stepsPerSpan) {
    const pts = [];
    const steps = stepsPerSpan || 14;
    for (let s = 0; s < waypoints.length - 1; s++) {
      const p0 = waypoints[s];
      const p1 = waypoints[s + 1];
      const sag = sagList[s] || 0;
      for (let i = 0; i < steps; i++) {
        const u = i / steps;
        const x = lerp(p0[0], p1[0], u);
        const y = lerp(p0[1], p1[1], u) + 4 * sag * u * (1 - u);
        pts.push([x, y]);
      }
    }
    pts.push(waypoints[waypoints.length - 1]);
    return compilePath(pts);
  }

  function samplePath(path, t, out, tanOut) {
    const pts = path.pts;
    const n = pts.length;
    if (n < 2 || path.total <= 0) {
      out[0] = pts[0] ? pts[0][0] : 0;
      out[1] = pts[0] ? pts[0][1] : 0;
      if (tanOut) { tanOut[0] = 1; tanOut[1] = 0; }
      return out;
    }
    const target = clamp01(t) * path.total;
    const cum = path.cumLens;
    let lo = 0;
    let hi = n - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= target) lo = mid;
      else hi = mid;
    }
    const segLen = cum[hi] - cum[lo];
    const f = segLen > 0 ? (target - cum[lo]) / segLen : 0;
    const ax = pts[lo][0];
    const ay = pts[lo][1];
    const bx = pts[hi][0];
    const by = pts[hi][1];
    out[0] = ax + (bx - ax) * f;
    out[1] = ay + (by - ay) * f;
    if (tanOut) {
      if (segLen > 0) {
        tanOut[0] = (bx - ax) / segLen;
        tanOut[1] = (by - ay) / segLen;
      } else {
        tanOut[0] = 1;
        tanOut[1] = 0;
      }
    }
    return out;
  }

  // Smooth physical thermal palette: dense cool cyan-blue (0) -> warm amber (0.52) -> incandescent orange-gold (1)
  function thermalRGBA(t, alpha) {
    const u = clamp01(t);
    let r, g, b;
    if (u < 0.5) {
      const k = u * 2;
      r = (56 + (246 - 56) * k) | 0;
      g = (189 + (176 - 189) * k) | 0;
      b = (248 + (62 - 248) * k) | 0;
    } else {
      const k = (u - 0.5) * 2;
      r = (246 + (255 - 246) * k) | 0;
      g = (176 + (104 - 176) * k) | 0;
      b = (62 + (32 - 62) * k) | 0;
    }
    return `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
  }

  function drawGlowingDot(ctx, x, y, radius, color, coreColor) {
    const rOuter = radius * 2.6;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, rOuter);
    grad.addColorStop(0, coreColor || 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.34, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, rOuter, 0, TWO_PI);
    ctx.fill();
  }

  // Draw a continuous fluid/energy comet with smooth tapered ribbon tail along a compiled path
  function drawFlowComet(ctx, path, t, w, h, radius, r, g, b, alpha, coreColor, tailSpan) {
    const span = tailSpan || 0.048;
    const steps = 6;
    ctx.save();
    ctx.lineCap = 'round';
    for (let s = steps; s >= 1; s--) {
      const t0 = Math.max(0, t - (span * s) / steps);
      const t1 = Math.max(0, t - (span * (s - 1)) / steps);
      samplePath(path, t0, _ptA);
      samplePath(path, t1, _ptB);
      const frac = 1 - s / (steps + 1);
      ctx.strokeStyle = `rgba(${r},${g},${b},${(alpha * frac * 0.62).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.2, radius * (0.55 + frac * 1.05));
      ctx.beginPath();
      ctx.moveTo(_ptA[0] * w, _ptA[1] * h);
      ctx.lineTo(_ptB[0] * w, _ptB[1] * h);
      ctx.stroke();
    }
    ctx.restore();
    samplePath(path, t, _ptA);
    drawGlowingDot(
      ctx,
      _ptA[0] * w,
      _ptA[1] * h,
      radius,
      `rgba(${r},${g},${b},${alpha.toFixed(3)})`,
      coreColor
    );
  }

  // Draw a thermal-evolving comet (color shifts smoothly along the tail & head)
  function drawThermalComet(ctx, path, t, w, h, radius, heatFn, alpha, tailSpan) {
    const span = tailSpan || 0.052;
    const steps = 6;
    ctx.save();
    ctx.lineCap = 'round';
    for (let s = steps; s >= 1; s--) {
      const t0 = Math.max(0, t - (span * s) / steps);
      const t1 = Math.max(0, t - (span * (s - 1)) / steps);
      samplePath(path, t0, _ptA);
      samplePath(path, t1, _ptB);
      const frac = 1 - s / (steps + 1);
      const hVal = heatFn((t0 + t1) * 0.5);
      ctx.strokeStyle = thermalRGBA(hVal, alpha * frac * 0.6);
      ctx.lineWidth = Math.max(1.2, radius * (0.5 + frac * 1.1));
      ctx.beginPath();
      ctx.moveTo(_ptA[0] * w, _ptA[1] * h);
      ctx.lineTo(_ptB[0] * w, _ptB[1] * h);
      ctx.stroke();
    }
    ctx.restore();
    samplePath(path, t, _ptA);
    const headHeat = heatFn(t);
    const core = headHeat < 0.42
      ? `rgba(222,248,255,${(alpha * 1.05).toFixed(3)})`
      : `rgba(255,246,214,${(alpha * 1.05).toFixed(3)})`;
    drawGlowingDot(ctx, _ptA[0] * w, _ptA[1] * h, radius, thermalRGBA(headHeat, alpha), core);
  }

  // Draw a perspective-accurate multi-blade industrial condenser fan with swept airfoil blades, hub & motion-blur disc
  function drawPerspectiveFan(ctx, cx, cy, rx, ry, angle, blades, alpha, tiltRad) {
    ctx.save();
    ctx.translate(cx, cy);
    if (tiltRad) ctx.rotate(tiltRad);
    ctx.scale(1, ry / Math.max(1, rx));

    // Soft aerodynamic motion-blur rotor disc
    const disc = ctx.createRadialGradient(0, 0, rx * 0.14, 0, 0, rx);
    disc.addColorStop(0, `rgba(210,235,250,${(alpha * 0.22).toFixed(3)})`);
    disc.addColorStop(0.55, `rgba(160,210,242,${(alpha * 0.14).toFixed(3)})`);
    disc.addColorStop(0.92, `rgba(186,230,253,${(alpha * 0.28).toFixed(3)})`);
    disc.addColorStop(1, 'rgba(186,230,253,0)');
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TWO_PI);
    ctx.fill();

    // Swept airfoil blades
    ctx.rotate(angle);
    const step = TWO_PI / blades;
    for (let i = 0; i < blades; i++) {
      ctx.rotate(step);
      // Motion-blur trailing wake behind each blade
      ctx.fillStyle = `rgba(175,222,248,${(alpha * 0.18).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(rx * 0.18, -rx * 0.04);
      ctx.quadraticCurveTo(rx * 0.56, -rx * 0.24, rx * 0.94, -rx * 0.14);
      ctx.lineTo(rx * 0.92, rx * 0.05);
      ctx.quadraticCurveTo(rx * 0.54, -rx * 0.04, rx * 0.18, rx * 0.05);
      ctx.closePath();
      ctx.fill();

      // Solid metallic airfoil blade
      ctx.fillStyle = `rgba(218,240,255,${(alpha * 0.56).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(rx * 0.18, -rx * 0.03);
      ctx.quadraticCurveTo(rx * 0.55, -rx * 0.13, rx * 0.94, -rx * 0.04);
      ctx.lineTo(rx * 0.92, rx * 0.08);
      ctx.quadraticCurveTo(rx * 0.52, rx * 0.04, rx * 0.18, rx * 0.05);
      ctx.closePath();
      ctx.fill();

      // Specular leading-edge highlight
      ctx.strokeStyle = `rgba(240,250,255,${(alpha * 0.62).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.8, rx * 0.045);
      ctx.beginPath();
      ctx.moveTo(rx * 0.2, -rx * 0.02);
      ctx.quadraticCurveTo(rx * 0.55, -rx * 0.12, rx * 0.93, -rx * 0.04);
      ctx.stroke();
    }

    // Center hub cap
    ctx.fillStyle = `rgba(226,242,255,${(alpha * 0.65).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(0, 0, rx * 0.19, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }

  // Subtle rising warm-air convection wisps above air-cooled condensers
  function drawConvectionPlume(ctx, cx, cy, spreadX, heightY, time, seed, count, maxAlpha) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const life = (time * 0.34 + i / count + seed * 0.17) % 1;
      const env = Math.sin(life * Math.PI);
      const xBase = cx + Math.sin(seed * 7.3 + i * 2.4) * spreadX * 0.65;
      const yBot = cy - life * heightY * 0.35;
      const yTop = yBot - heightY * (0.35 + life * 0.45);
      const sway1 = Math.sin(time * 2.4 + i * 1.9 + seed) * spreadX * 0.28;
      const sway2 = Math.cos(time * 2.1 + i * 2.7 + seed) * spreadX * 0.36;
      const a = env * (1 - life * 0.45) * maxAlpha;

      ctx.strokeStyle = `rgba(225,240,255,${a.toFixed(3)})`;
      ctx.lineWidth = Math.max(1.1, spreadX * (0.06 + life * 0.07));
      ctx.beginPath();
      ctx.moveTo(xBase, yBot);
      ctx.bezierCurveTo(
        xBase + sway1, lerp(yBot, yTop, 0.35),
        xBase + sway2, lerp(yBot, yTop, 0.72),
        xBase + sway1 * 0.5, yTop
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  // =========================================================================
  // PRECOMPILED GEOMETRY & DETERMINISTIC PARTICLE POOLS (Zero Per-Frame Alloc)
  // =========================================================================

  // --- Stage 1 (Gyrotron Drilling & Coaxial Purge Gas — pixel-calibrated 3D coords) ---
  // Beam: gyrotron copper cavity -> copper RF launcher elbow -> bulkhead -> horizontal corrugated waveguide center -> 90° miter bend -> straight down vertical bore (x=0.672..0.671)
  const S0_BEAM_PATH = compilePath([
    [0.424, 0.155], // Gyrotron copper resonant cavity
    [0.433, 0.164], // Lower copper launcher exit
    [0.439, 0.161], // Launcher lower elbow
    [0.441, 0.130], // Vertical copper launcher riser
    [0.448, 0.125], // Upper copper launcher elbow
    [0.458, 0.126], // Container wall bulkhead feedthrough
    [0.474, 0.124], // Horizontal corrugated waveguide exit at container wall
    [0.585, 0.110], // Horizontal corrugated waveguide centerline (pre-magazine)
    [0.624, 0.101], // Horizontal corrugated waveguide centerline (post-magazine)
    [0.656, 0.096], // Pre-bend horizontal flange
    [0.668, 0.098], // 90° diffractive miter bend
    [0.674, 0.108], // Vertical turn into corrugated waveguide
    [0.673, 0.140], // Upper wellhead entry
    [0.672, 0.175], // Wellhead vertical alignment
    [0.672, 0.670], // Waveguide nozzle tip
    [0.671, 0.720]  // 1,800 °C basalt vaporization target at borehole bottom
  ]);

  // Phase 3 TRUE COAXIAL PHYSICS: Pressurized purge gas from Compressor Skid -> REAL 3D stainless supply pipe (behind 3-stand magazine) -> REAL 3D upper coaxial gas-injection collar -> STRAIGHT DOWN THROUGH CORRUGATED WAVEGUIDE CORE -> basalt bottom
  const S0_AIR_DOWN_PATH = compilePath([
    [0.573, 0.202], // Compressor skid discharge flange
    [0.581, 0.198], // Lower riser elbow
    [0.582, 0.156], // Vertical riser
    [0.587, 0.147], // Top riser elbow entering behind spare magazine
    [0.624, 0.143], // Emerging right of 3-stand spare waveguide magazine
    [0.644, 0.141], // Overhead stainless supply pipe through mast
    [0.663, 0.139], // Upper collar flange
    [0.673, 0.139], // Upper coaxial gas-injection collar (directly below miter bend)
    [0.672, 0.450], // Down center of corrugated waveguide
    [0.672, 0.670], // Waveguide nozzle tip
    [0.671, 0.720]  // Impinges on basalt bottom and deflects outward
  ]);

  // Phase 3 TRUE COAXIAL PHYSICS: Deflected gas + shattered basalt granules swept UP BOTH OUTER ANNULUS CHANNELS (x_annL=0.662 & x_annR=0.681) -> lower wellhead diverter -> REAL 3D flanged blooie exhaust pipe (riser x=0.721) -> REAL 3D cyclone separator barrel
  const S0_EVAC_LEFT_PATH = compilePath([
    [0.671, 0.720], // Bottom center deflection
    [0.662, 0.704], // Swept outward into left outer annulus
    [0.662, 0.450], // Rising up left outer annulus (between waveguide & rock/casing)
    [0.662, 0.212], // Reaching lower wellhead bolted pad ring
    [0.672, 0.184], // Lower wellhead annular diverter manifold
    [0.686, 0.181], // Right exhaust exit flange
    [0.708, 0.178], // Blooie horizontal run
    [0.718, 0.173], // Blooie lower elbow
    [0.721, 0.163], // Blooie vertical riser base
    [0.721, 0.114], // Blooie vertical riser centerline
    [0.724, 0.103], // Blooie top elbow
    [0.731, 0.098], // Blooie horizontal top transition
    [0.740, 0.098], // Cyclone tangential inlet duct
    [0.749, 0.106], // Cyclone barrel entry
    [0.749, 0.114]  // Inside real 3D cyclone separator barrel
  ]);

  const S0_EVAC_RIGHT_PATH = compilePath([
    [0.671, 0.720], // Bottom center deflection
    [0.681, 0.704], // Swept outward into right outer annulus
    [0.681, 0.450], // Rising up right outer annulus (between waveguide & rock/casing)
    [0.681, 0.212], // Reaching lower wellhead bolted pad ring
    [0.686, 0.181], // Right exhaust exit flange
    [0.708, 0.178], // Blooie horizontal run
    [0.718, 0.173], // Blooie lower elbow
    [0.721, 0.163], // Blooie vertical riser base
    [0.721, 0.114], // Blooie vertical riser centerline
    [0.724, 0.103], // Blooie top elbow
    [0.731, 0.098], // Blooie horizontal top transition
    [0.740, 0.098], // Cyclone tangential inlet duct
    [0.749, 0.106], // Cyclone barrel entry
    [0.749, 0.114]  // Inside real 3D cyclone separator barrel
  ]);

  // Dedicated blooie exhaust pipe path (lower wellhead exhaust flange -> real 3D flanged blooie pipe -> cyclone tangential inlet)
  const S0_BLOOIE_PATH = compilePath([
    [0.686, 0.181], // Right exhaust exit flange
    [0.708, 0.178], // Blooie horizontal run
    [0.718, 0.173], // Blooie lower elbow
    [0.721, 0.163], // Blooie vertical riser base
    [0.721, 0.114], // Blooie vertical riser centerline
    [0.724, 0.103], // Blooie top elbow
    [0.731, 0.098], // Blooie horizontal top transition
    [0.740, 0.098], // Cyclone tangential inlet duct
    [0.749, 0.106], // Cyclone barrel entry
    [0.749, 0.114]  // Inside real 3D cyclone separator barrel
  ]);

  // Clip helper that excludes the foreground 3-stand spare waveguide magazine (x=0.587..0.624, y=0.060..0.215)
  // so pipes running behind the rack are visibly occluded by the spare stands
  function applyStage0MagazineMask(ctx, w, h) {
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.rect(0.587 * w, 0.060 * h, 0.037 * w, 0.155 * h);
    ctx.clip('evenodd');
  }

  const STAGE0_CHIPS = Array.from({ length: 36 }, (_, i) => ({
    seed: i * 1.6180339,
    offsetX: ((i * 37) % 100) / 100 - 0.5,
    size: 1.65 + ((i * 19) % 10) * 0.17,
    speed: 0.92 + ((i * 23) % 10) * 0.025,
    phase: (i / 36 + ((i * 17) % 10) * 0.008) % 1,
    delay: ((i * 13) % 36) / 36 * 0.34,
    swirlDir: i % 2 === 0 ? 1 : -1,
    channel: i % 2 // 0 = left outer annulus, 1 = right outer annulus
  }));

  // --- Stage 2 & Stage 3 (3-Loop Multilateral Thermosiphon — aligned dead-center on 3D pipes) ---
  const S1_LOOPS = [
    compilePath([[0.365, 0.285], [0.365, 0.595], [0.382, 0.652], [0.418, 0.678], [0.520, 0.658], [0.628, 0.625], [0.658, 0.588], [0.671, 0.530], [0.671, 0.245]]),
    compilePath([[0.365, 0.285], [0.365, 0.640], [0.384, 0.706], [0.422, 0.733], [0.525, 0.709], [0.634, 0.676], [0.664, 0.635], [0.674, 0.575], [0.671, 0.245]]),
    compilePath([[0.365, 0.285], [0.365, 0.688], [0.386, 0.758], [0.426, 0.786], [0.530, 0.761], [0.640, 0.725], [0.668, 0.680], [0.676, 0.618], [0.671, 0.245]])
  ];
  // Stage 2: Exact centerline of the REAL 3D brushed stainless-steel hydrostatic pressure-test crossover header (right -> central manifold -> left)
  const S1_CROSSOVER = compilePath([
    [0.672, 0.150], // Right production wellhead crossover tee
    [0.654, 0.153],
    [0.635, 0.156],
    [0.601, 0.160],
    [0.556, 0.166],
    [0.524, 0.171], // Central hydrostatic pressure-test manifold
    [0.494, 0.175],
    [0.435, 0.184],
    [0.405, 0.188],
    [0.381, 0.192],
    [0.364, 0.194]  // Left injection wellhead crossover tee
  ]);

  // Stage 3: Same exact subsurface multilateral loops + painted surface ORC module connections (untouched, pixel-accurate)
  const S2_LOOPS = [
    compilePath([[0.365, 0.280], [0.365, 0.595], [0.382, 0.652], [0.418, 0.678], [0.520, 0.658], [0.628, 0.625], [0.658, 0.588], [0.671, 0.530], [0.671, 0.242]]),
    compilePath([[0.365, 0.280], [0.365, 0.640], [0.384, 0.706], [0.422, 0.733], [0.525, 0.709], [0.634, 0.676], [0.664, 0.635], [0.674, 0.575], [0.671, 0.242]]),
    compilePath([[0.365, 0.280], [0.365, 0.688], [0.386, 0.758], [0.426, 0.786], [0.530, 0.761], [0.640, 0.725], [0.668, 0.680], [0.676, 0.618], [0.671, 0.242]])
  ];
  // Dead-center along painted elevated silver/orange bridge: right wellhead -> copper Heat Exchanger
  const S2_HOT_SURFACE = compilePath([
    [0.671, 0.151],
    [0.630, 0.159],
    [0.620, 0.155],
    [0.616, 0.146],
    [0.616, 0.126],
    [0.615, 0.116],
    [0.604, 0.114],
    [0.545, 0.123],
    [0.535, 0.126],
    [0.532, 0.136],
    [0.532, 0.168],
    [0.534, 0.180],
    [0.548, 0.183]
  ]);
  // Dead-center along painted lower blue return pipe: Heat Exchanger -> front of condenser -> left injection wellhead
  const S2_COLD_SURFACE = compilePath([
    [0.518, 0.224],
    [0.470, 0.232],
    [0.428, 0.240],
    [0.420, 0.238],
    [0.417, 0.227],
    [0.416, 0.200],
    [0.412, 0.191],
    [0.404, 0.189],
    [0.365, 0.193]
  ]);
  const S2_FANS = [[0.450, 0.135], [0.484, 0.130]];

  // --- Stage 4 (Binary ORC Architectural Zoom-In on Stage 3 Concrete Pad & Aquifer — lifecycle-4-orc-zoom.jpg) ---
  // Loop 1 (Primary Geothermal Loop — left cased wells only): Hot supply riser UP through pad & aquifer -> Copper HX -> cooled blue return DOWN through pad & aquifer
  const S3_GEO_SUPPLY = compilePath([
    [0.214, 0.770],
    [0.214, 0.650],
    [0.213, 0.550],
    [0.211, 0.475],
    [0.211, 0.435],
    [0.211, 0.365],
    [0.213, 0.346],
    [0.224, 0.339],
    [0.265, 0.330],
    [0.300, 0.323],
    [0.314, 0.328],
    [0.320, 0.345],
    [0.321, 0.376]
  ]);
  const S3_GEO_RETURN = compilePath([
    [0.289, 0.436],
    [0.273, 0.440],
    [0.264, 0.454],
    [0.262, 0.480],
    [0.263, 0.560],
    [0.263, 0.650],
    [0.264, 0.755]
  ]);

  // Loop 2 (Secondary Closed Organic Rankine Cycle — left -> right -> front-bottom blue return):
  // Upper HX-to-Vaporizer feed line
  const S3_HX_TO_VAP = compilePath([
    [0.383, 0.364],
    [0.383, 0.300],
    [0.390, 0.280],
    [0.406, 0.274],
    [0.425, 0.269]
  ]);
  // Lower HX circulation pump loop
  const S3_PUMP_FEED = compilePath([
    [0.343, 0.484],
    [0.345, 0.504],
    [0.358, 0.512],
    [0.389, 0.507],
    [0.408, 0.500],
    [0.406, 0.464],
    [0.398, 0.451]
  ]);
  // Superheated organic vapor from Vaporizer top -> copper elbow -> Radial Turbine axial inlet
  const S3_VAPOR_ELBOW = compilePath([
    [0.459, 0.192],
    [0.459, 0.162],
    [0.468, 0.144],
    [0.484, 0.136],
    [0.503, 0.134],
    [0.517, 0.148],
    [0.519, 0.180],
    [0.519, 0.340],
    [0.522, 0.376],
    [0.538, 0.388],
    [0.548, 0.384]
  ]);
  // Low-pressure exhaust vapor from Radial Turbine -> overhead silver duct -> 2-Fan Air-Cooled Condenser
  const S3_EXHAUST_DUCT = compilePath([
    [0.571, 0.312],
    [0.571, 0.270],
    [0.574, 0.242],
    [0.584, 0.229],
    [0.598, 0.224],
    [0.650, 0.214],
    [0.708, 0.202],
    [0.722, 0.203],
    [0.735, 0.215],
    [0.740, 0.236],
    [0.740, 0.248]
  ]);
  // Subcooled blue liquid condensate returning right-to-left along front-bottom blue pipe -> inline booster pump -> Vaporizer
  const S3_CONDENSATE_RETURN = compilePath([
    [0.762, 0.432],
    [0.779, 0.444],
    [0.781, 0.453],
    [0.768, 0.460],
    [0.695, 0.478],
    [0.625, 0.495],
    [0.601, 0.500],
    [0.576, 0.506],
    [0.556, 0.511],
    [0.538, 0.496],
    [0.514, 0.456],
    [0.506, 0.440],
    [0.494, 0.438]
  ]);
  const S3_BUBBLES = Array.from({ length: 24 }, (_, i) => ({
    phase: (i * 0.6180339) % 1,
    xOff: (((i * 29) % 100) / 100 - 0.5) * 0.036,
    speed: 0.36 + ((i * 17) % 10) * 0.024,
    wobble: 2.8 + (i % 5) * 0.7,
    size: 1.3 + (i % 4) * 0.48
  }));
  const S3_FANS = [
    [0.760, 0.255, 0.0235, 0.0115],
    [0.811, 0.245, 0.0235, 0.0115]
  ];

  // --- Stage 5 (24/7 Clean Delivery — Wide Architectural Zoom-Out on Master Block with EXACT 3 Multilateral Loops) ---
  const S4_UG_LOOPS = [
    compilePath([[0.237, 0.540], [0.237, 0.718], [0.244, 0.746], [0.264, 0.761], [0.335, 0.742], [0.402, 0.722], [0.422, 0.695], [0.429, 0.655], [0.430, 0.500]]),
    compilePath([[0.237, 0.540], [0.237, 0.746], [0.245, 0.778], [0.268, 0.793], [0.338, 0.773], [0.406, 0.752], [0.425, 0.723], [0.431, 0.680], [0.430, 0.500]]),
    compilePath([[0.237, 0.540], [0.237, 0.774], [0.246, 0.808], [0.272, 0.824], [0.342, 0.804], [0.410, 0.782], [0.428, 0.749], [0.433, 0.705], [0.430, 0.500]])
  ];
  // Surface primary ORC loop connections matching Stage 3 on left concrete pad (pixel-calibrated)
  const S4_ORC_HOT = compilePath([
    [0.429, 0.426], [0.402, 0.432], [0.395, 0.428], [0.392, 0.420],
    [0.391, 0.408], [0.386, 0.404], [0.379, 0.405], [0.345, 0.413],
    [0.339, 0.417], [0.337, 0.425], [0.337, 0.443], [0.346, 0.448]
  ]);
  const S4_ORC_COLD = compilePath([
    [0.328, 0.480], [0.282, 0.491], [0.273, 0.490], [0.270, 0.482],
    [0.269, 0.469], [0.264, 0.465], [0.256, 0.466], [0.237, 0.470]
  ]);
  // Elevated insulated industrial thermal pipeline: ORC station -> Industrial/Desalination plant -> Eco-District
  const S4_HEAT_PIPE = compilePath([
    [0.236, 0.340], [0.236, 0.378], [0.242, 0.391], [0.254, 0.399],
    [0.300, 0.391], [0.370, 0.376], [0.450, 0.359], [0.461, 0.359],
    [0.468, 0.364], [0.518, 0.413], [0.527, 0.418], [0.538, 0.418],
    [0.578, 0.408], [0.612, 0.399], [0.623, 0.382], [0.652, 0.375]
  ]);
  const S4_DISTRICT_HEAT_PIPE = compilePath([
    [0.706, 0.370], [0.745, 0.362], [0.780, 0.354]
  ]);
  // 3-Phase high-voltage catenary lines across 3 steel lattice towers -> AI Data Center
  const S4_POWER_LINES = [
    compileCatenary([[0.336, 0.260], [0.390, 0.175], [0.485, 0.147], [0.580, 0.121], [0.624, 0.188]], [0.006, 0.0065, 0.0065, 0.003], 12),
    compileCatenary([[0.341, 0.270], [0.391, 0.190], [0.485, 0.161], [0.580, 0.136], [0.618, 0.194]], [0.006, 0.0065, 0.0065, 0.003], 12),
    compileCatenary([[0.346, 0.280], [0.391, 0.205], [0.485, 0.175], [0.580, 0.150], [0.612, 0.200]], [0.006, 0.0065, 0.0065, 0.003], 12)
  ];
  // Front Stage-3 2-fan condenser + Rear 6-fan (2x3) modular condenser bank [x, y, rx, ry]
  const S4_CONDENSER_FANS = [
    [0.292, 0.427, 0.0098, 0.0044], [0.312, 0.422, 0.0098, 0.0044],
    [0.197, 0.304, 0.0082, 0.0038], [0.218, 0.299, 0.0082, 0.0038], [0.239, 0.294, 0.0082, 0.0038],
    [0.211, 0.320, 0.0082, 0.0038], [0.232, 0.314, 0.0082, 0.0038], [0.253, 0.308, 0.0082, 0.0038]
  ];

  // =========================================================================
  // STAGE 1 HUD HELPER (Top-left dark studio anchor on desktop; non-overlapping docked strip on mobile <=768px)
  // =========================================================================

  function syncDrillHudPlacement(hud) {
    if (!hud) return;
    const isMobile = window.innerWidth <= 768;
    const viewport = document.getElementById('pano-viewport');
    const shell = viewport ? viewport.closest('.pano-shell') : null;
    const mobileLegend = document.getElementById('pano-mobile-legend');
    const minimap = document.getElementById('pano-world-minimap');

    if (isMobile && shell && mobileLegend) {
      if (hud.parentNode !== shell) {
        shell.insertBefore(hud, mobileLegend);
      }
      hud.classList.add('is-mobile-docked');
    } else if (viewport) {
      if (hud.parentNode !== viewport) {
        if (minimap && minimap.parentNode === viewport) {
          viewport.insertBefore(hud, minimap);
        } else {
          viewport.appendChild(hud);
        }
      }
      hud.classList.remove('is-mobile-docked');
    }
  }

  function updateDrillHud(hudId, dotId, textId, phaseKey, visible) {
    const hud = document.getElementById(hudId);
    if (!hud) return;
    hud.classList.toggle('is-hidden', !visible);
    syncDrillHudPlacement(hud);
    if (!visible) return;
    const dot = document.getElementById(dotId);
    const txt = document.getElementById(textId);
    const isHe = document.documentElement.lang === 'he';
    const labels = {
      beam: isHe
        ? '\u20661/3\u2069 · שידור אלומת ג׳יירוטרון לתחתית הבאר'
        : '1/3 · Gyrotron Beam Emission & Downhole Delivery',
      fracture: isHe
        ? '\u20662/3\u2069 · פירוק סלע הבזלת (\u20661,800 °C\u2069)'
        : '2/3 · Basalt Thermal Spallation (1,800 °C)',
      purge: isHe
        ? '\u20663/3\u2069 · גז שטיפה בגלבו והעלאת גרגירים לציקלון'
        : '3/3 · Down-Waveguide Purge Gas & Annulus Cuttings Lift'
    };
    if (dot) {
      dot.className = `drill-hud-dot${phaseKey === 'fracture' ? ' is-fracture' : phaseKey === 'purge' ? ' is-purge' : ''}`;
    }
    if (txt && txt.textContent !== labels[phaseKey]) {
      txt.textContent = labels[phaseKey];
    }
  }

  // =========================================================================
  // STAGE 1: GYROTRON MILLIMETER-WAVE DRILLING (9.0s 3-Phase Cycle)
  // Zero 2D drawn hardware — all pipes, flanges, gauge & cyclone are real 3D PBR!
  // =========================================================================

  function drawStage0(ctx, w, h, time, isActive, stageElapsed) {
    const CYCLE = 9.0;
    const ct = (typeof stageElapsed === 'number' ? stageElapsed : time) % CYCLE;
    const phaseKey = ct < 2.8 ? 'beam' : ct < 5.2 ? 'fracture' : 'purge';
    updateDrillHud('pano-drill-hud', 'pano-drill-dot', 'pano-drill-text', phaseKey, isActive);

    const cx = 0.671 * w;
    const cyCore = 0.708 * h;
    const cyBot = 0.720 * h;

    // Smooth phase envelopes (eliminates abrupt pops at 0.0s, 2.8s, 5.2s, 9.0s)
    const beamEnv = smoothstep(0.0, 0.25, ct) * (1 - smoothstep(5.0, 5.38, ct));
    const fracEnv = smoothstep(2.45, 2.85, ct) * (1 - smoothstep(5.05, 5.45, ct));
    const purgeEnv = smoothstep(5.15, 5.55, ct) * (1 - smoothstep(8.58, 9.0, ct));

    // --- PHASES 1 & 2: GYROTRON BEAM EMISSION + 1,800 °C BASALT SPALLATION ---
    if (beamEnv > 0.005) {
      const pBeam = clamp01(ct / 2.65);
      const frontT = Math.min(1, smoothstep(0.0, 0.94, pBeam));

      // 1. Gyrotron copper resonant cavity glow inside 40-ft container
      const gPulse = (0.46 + 0.22 * Math.sin(time * 13)) * beamEnv;
      drawGlowingDot(ctx, 0.424 * w, 0.155 * h, 8.2, `rgba(248,132,48,${gPulse.toFixed(3)})`, `rgba(255,240,202,${gPulse.toFixed(3)})`);

      // 2. Millimeter-wave beam core + outer plasma sheath along real 3D corrugated waveguide
      //    Masked behind the foreground 3-stand spare waveguide magazine
      ctx.save();
      applyStage0MagazineMask(ctx, w, h);
      ctx.beginPath();
      const segSamples = 44;
      for (let s = 0; s <= segSamples; s++) {
        samplePath(S0_BEAM_PATH, (s / segSamples) * frontT, _ptA);
        if (s === 0) ctx.moveTo(_ptA[0] * w, _ptA[1] * h);
        else ctx.lineTo(_ptA[0] * w, _ptA[1] * h);
      }
      ctx.strokeStyle = `rgba(255,142,48,${(0.44 * beamEnv).toFixed(3)})`;
      ctx.lineWidth = Math.max(4.0, w * 0.0056);
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.strokeStyle = `rgba(255,242,204,${(0.88 * beamEnv).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.6, w * 0.0020);
      ctx.stroke();

      // Traveling millimeter-wave energy packets
      for (let i = 0; i < 6; i++) {
        const pt = ((time * 0.88 + i / 6) % 1) * frontT;
        drawFlowComet(ctx, S0_BEAM_PATH, pt, w, h, 3.1, 255, 152, 54, 0.84 * beamEnv, 'rgba(255,252,232,0.95)', 0.046);
      }

      // Leading tip ionization flash while beam is propagating downhole
      if (frontT < 0.985) {
        samplePath(S0_BEAM_PATH, frontT, _ptA);
        drawGlowingDot(ctx, _ptA[0] * w, _ptA[1] * h, 5.8, `rgba(255,184,74,${(0.90 * beamEnv).toFixed(3)})`, 'rgba(255,255,242,0.98)');
      }
      ctx.restore();

      // 90° diffractive miter-bend reflection glint once beam reaches the bend (~t=0.33)
      if (frontT > 0.32) {
        const bendGlow = (0.34 + 0.20 * Math.sin(time * 19)) * beamEnv;
        drawGlowingDot(ctx, 0.668 * w, 0.098 * h, 4.8, `rgba(255,176,78,${bendGlow.toFixed(3)})`, `rgba(255,248,225,${bendGlow.toFixed(3)})`);
      }

      // 3. Basalt thermal spallation & angular rock-chip fracture inside borehole bottom cavity
      if (fracEnv > 0.01) {
        const fracU = clamp01((ct - 2.65) / 2.55);
        const flicker = 0.90 + 0.11 * Math.sin(time * 24) + 0.06 * Math.cos(time * 39);
        const plasmaR = w * (0.032 + 0.014 * Math.sin(fracU * Math.PI)) * flicker;
        const pGrad = ctx.createRadialGradient(cx, cyCore, 0, cx, cyCore, plasmaR);
        pGrad.addColorStop(0, `rgba(255,254,240,${(0.95 * fracEnv).toFixed(3)})`);
        pGrad.addColorStop(0.28, `rgba(255,166,52,${(0.78 * fracEnv).toFixed(3)})`);
        pGrad.addColorStop(0.64, `rgba(232,74,24,${(0.34 * fracEnv).toFixed(3)})`);
        pGrad.addColorStop(1, 'rgba(232,74,24,0)');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.arc(cx, cyCore, plasmaR, 0, TWO_PI);
        ctx.fill();

        // Dual thermal-stress spallation shock rings
        for (let r = 0; r < 2; r++) {
          const ringP = (ct * 1.7 + r * 0.5) % 1;
          ctx.save();
          ctx.strokeStyle = `rgba(255,212,134,${((1 - ringP) * 0.62 * fracEnv).toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(cx, cyCore, w * (0.006 + ringP * 0.026), 0, TWO_PI);
          ctx.stroke();
          ctx.restore();
        }

        // Angular shattered basalt chips popping off the incandescent rock face
        for (let idx = 0; idx < STAGE0_CHIPS.length; idx++) {
          const chip = STAGE0_CHIPS[idx];
          const burst = clamp01(fracU * 1.45 - chip.delay);
          if (burst <= 0) continue;
          const bounceY = Math.sin(burst * Math.PI) * (h * (0.034 + (idx % 4) * 0.013));
          const sx = cx + chip.offsetX * (w * 0.022) * (0.35 + burst * 0.85);
          const sy = cyBot - bounceY - (idx % 3) * 1.8;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(chip.seed + burst * 5.2);
          ctx.globalAlpha = fracEnv;
          ctx.fillStyle = idx % 3 === 0 ? 'rgba(255,190,96,0.92)' : 'rgba(42,44,50,0.95)';
          ctx.strokeStyle = 'rgba(255,138,52,0.78)';
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(-chip.size, -chip.size * 0.6);
          ctx.lineTo(chip.size * 0.9, -chip.size * 0.4);
          ctx.lineTo(chip.size * 0.5, chip.size * 0.8);
          ctx.lineTo(-chip.size * 0.7, chip.size * 0.6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // --- PHASE 3: TRUE COAXIAL PURGE PHYSICS (REAL 3D SUPPLY PIPE -> WAVEGUIDE CORE -> DUAL ANNULUS -> BLOOIE -> CYCLONE + HEPA) ---
    if (purgeEnv > 0.005) {
      const purgeU = clamp01((ct - 5.2) / 3.8);

      // 1. Cooling ember glow at borehole bottom (amber -> deep cherry red)
      const coolFactor = 1 - purgeU * 0.82;
      const emberPulse = 0.88 + 0.12 * Math.sin(time * 9.5);
      const emberR = w * (0.028 * (0.65 + 0.35 * coolFactor));
      const eGrad = ctx.createRadialGradient(cx, cyCore, 0, cx, cyCore, emberR);
      eGrad.addColorStop(0, `rgba(255,186,96,${(0.54 * coolFactor * emberPulse * purgeEnv).toFixed(3)})`);
      eGrad.addColorStop(0.42, `rgba(218,72,24,${(0.38 * coolFactor * purgeEnv).toFixed(3)})`);
      eGrad.addColorStop(1, 'rgba(160,34,12,0)');
      ctx.fillStyle = eGrad;
      ctx.beginPath();
      ctx.arc(cx, cyCore, emberR, 0, TWO_PI);
      ctx.fill();

      // 2. Compressor skid discharge pulse & upper coaxial gas-injection collar pulse
      const compPulse = (0.48 + 0.24 * Math.sin(time * 16)) * purgeEnv;
      drawGlowingDot(ctx, 0.573 * w, 0.202 * h, 6.5, `rgba(56,189,248,${compPulse.toFixed(3)})`, `rgba(224,248,255,${compPulse.toFixed(3)})`);
      drawGlowingDot(ctx, 0.673 * w, 0.139 * h, 4.6, `rgba(56,189,248,${(compPulse * 0.9).toFixed(3)})`, `rgba(232,250,255,${(compPulse * 0.9).toFixed(3)})`);

      // 3. High-pressure cyan purge gas flowing inside real 3D supply pipe (masked behind 3-stand spare magazine) & STRAIGHT DOWN CENTER OF CORRUGATED WAVEGUIDE
      ctx.save();
      ctx.strokeStyle = `rgba(56,189,248,${(0.30 * purgeEnv).toFixed(3)})`;
      ctx.lineWidth = Math.max(2.2, w * 0.0030);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0.673 * w, 0.139 * h);
      ctx.lineTo(0.672 * w, 0.670 * h);
      ctx.lineTo(0.671 * w, 0.720 * h);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      applyStage0MagazineMask(ctx, w, h);
      for (let i = 0; i < 9; i++) {
        const t = (time * 1.24 + i / 9) % 1;
        drawFlowComet(ctx, S0_AIR_DOWN_PATH, t, w, h, 2.5, 56, 189, 248, 0.84 * purgeEnv, 'rgba(232,251,255,0.96)', 0.075);
      }
      ctx.restore();

      // 4. Outward bottom-hole deflection arcs (waveguide core jet -> left x=0.662 & right x=0.681 outer annulus channels)
      ctx.save();
      const defAlpha = 0.54 * purgeEnv * Math.sin(purgeU * Math.PI);
      ctx.strokeStyle = `rgba(125,211,252,${defAlpha.toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, cyBot - 1);
      ctx.quadraticCurveTo(cx - w * 0.008, cyBot + 3, 0.662 * w, cyBot - h * 0.018);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cyBot - 1);
      ctx.quadraticCurveTo(cx + w * 0.008, cyBot + 3, 0.681 * w, cyBot - h * 0.018);
      ctx.stroke();
      ctx.restore();

      // 5. Rising annulus air streamlines up BOTH outer annulus channels -> lower diverter -> REAL 3D flanged blooie pipe -> cyclone inlet
      const evacPaths = [S0_EVAC_LEFT_PATH, S0_EVAC_RIGHT_PATH];
      for (let ch = 0; ch < 2; ch++) {
        const ePath = evacPaths[ch];
        ctx.save();
        ctx.strokeStyle = `rgba(148,218,252,${(0.36 * purgeEnv).toFixed(3)})`;
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        const helixSteps = 26;
        for (let s = 0; s <= helixSteps; s++) {
          const u = s / helixSteps;
          samplePath(ePath, u * 0.98, _ptA);
          const swirlAmp = u < 0.72 ? w * 0.0020 : w * 0.0010;
          const hx = _ptA[0] * w + Math.sin(u * 22 - time * 14 + ch * Math.PI) * swirlAmp;
          const hy = _ptA[1] * h;
          if (s === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.stroke();
        ctx.restore();

        // Rising cyan purge-air comets along each outer annulus channel & blooie pipe
        for (let k = 0; k < 4; k++) {
          const tUp = (time * 0.98 + k / 4 + ch * 0.13) % 1;
          drawFlowComet(ctx, ePath, tUp, w, h, 2.2, 110, 214, 255, 0.68 * purgeEnv, 'rgba(232,251,255,0.88)', 0.062);
        }
      }

      // Dedicated high-clarity flow comets along the real 3D flanged blooie exhaust pipe into the cyclone inlet
      for (let b = 0; b < 3; b++) {
        const tBlooie = (time * 1.45 + b / 3) % 1;
        drawFlowComet(ctx, S0_BLOOIE_PATH, tBlooie, w, h, 2.3, 86, 206, 255, 0.74 * purgeEnv, 'rgba(240,253,255,0.94)', 0.16);
      }

      // 6. Swirling tangential vortex inside the REAL 3D cyclone separator barrel + clean HEPA filtered air wisp above cap
      const colX = 0.749 * w;
      const colY = 0.114 * h;
      const cycAlpha = purgeEnv * smoothstep(0.05, 0.20, purgeU);
      if (cycAlpha > 0.02) {
        ctx.save();
        for (let ring = 0; ring < 4; ring++) {
          const rf = ring / 3;
          const ryPos = colY + h * (-0.011 + rf * 0.024);
          const radX = w * (0.012 * (1 - rf * 0.34));
          const radY = radX * 0.36;
          const ang = time * (11.0 + ring * 2.4) + ring * 1.85;
          ctx.strokeStyle = `rgba(125,216,255,${(0.72 * cycAlpha * (1 - rf * 0.18)).toFixed(3)})`;
          ctx.lineWidth = 1.65 - rf * 0.22;
          ctx.beginPath();
          ctx.ellipse(colX, ryPos, radX, radY, 0, ang, ang + Math.PI * 1.45);
          ctx.stroke();

          // Crisp leading edge specular highlight on each cyclone swirl arc
          ctx.strokeStyle = `rgba(235,251,255,${(0.62 * cycAlpha * (1 - rf * 0.22)).toFixed(3)})`;
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          ctx.ellipse(colX, ryPos, radX, radY, 0, ang + Math.PI * 1.05, ang + Math.PI * 1.45);
          ctx.stroke();
        }
        // Subtle swirling translucent mist inside the cyclone barrel & tapered cone
        const dustGrad = ctx.createRadialGradient(colX, colY + h * 0.008, 1, colX, colY + h * 0.008, w * 0.017);
        dustGrad.addColorStop(0, `rgba(110,192,238,${(0.38 * cycAlpha).toFixed(3)})`);
        dustGrad.addColorStop(0.58, `rgba(148,197,232,${(0.18 * cycAlpha).toFixed(3)})`);
        dustGrad.addColorStop(1, 'rgba(148,197,232,0)');
        ctx.fillStyle = dustGrad;
        ctx.beginPath();
        ctx.arc(colX, colY + h * 0.008, w * 0.017, 0, TWO_PI);
        ctx.fill();

        // Subtle dark basalt settling glint inside real 3D hopper sight-window (no fake mound outside bin)
        const winGlow = (0.24 + 0.14 * Math.sin(time * 8.5)) * cycAlpha;
        drawGlowingDot(ctx, 0.753 * w, 0.194 * h, 4.2, `rgba(125,211,252,${winGlow.toFixed(3)})`, `rgba(224,248,255,${(winGlow * 0.65).toFixed(3)})`);
        ctx.restore();

        // Whisper-subtle translucent clean filtered air convection wisp rising vertically from top pleated HEPA exhaust filter cap
        drawConvectionPlume(ctx, 0.749 * w, 0.046 * h, w * 0.011, h * 0.042, time, 2.7, 3, 0.30 * cycAlpha);
      }

      // 7. Continuous coaxial transport of shattered dark basalt granules across ALL stages throughout Phase 3:
      //    Every chip emerges smoothly from the bottom of the borehole (p = 0) once purgeU * 1.85 * speed >= phase
      for (let idx = 0; idx < STAGE0_CHIPS.length; idx++) {
        const chip = STAGE0_CHIPS[idx];
        const progress = purgeU * 1.85 * chip.speed;
        if (progress < chip.phase) continue;
        const p = (progress - chip.phase) % 1;
        if (p <= 0.004 || p >= 0.996) continue;
        const ePath = chip.channel === 0 ? S0_EVAC_LEFT_PATH : S0_EVAC_RIGHT_PATH;
        let sx, sy;
        if (p < 0.70) {
          // 0.00..0.525 = outer annulus lift; 0.525..0.70 = real 3D flanged blooie exhaust pipe
          const uPath = p / 0.70;
          samplePath(ePath, uPath, _ptA);
          sx = _ptA[0] * w;
          sy = _ptA[1] * h;
          if (uPath < 0.72) {
            sx += Math.sin(chip.seed * 5 + uPath * 24 - time * 8) * (w * 0.0024);
          }
        } else if (p < 0.88) {
          // Centrifugal tangential vortex spiraling down inside real 3D cyclone barrel (y=0.104..0.132) & cone (y=0.132..0.168)
          const cU = (p - 0.70) / 0.18;
          const spiralR = w * (0.0112 * (1 - cU * 0.76));
          const spiralA = chip.seed * 3 + cU * TWO_PI * 2.4 * chip.swirlDir + time * 9;
          sx = 0.749 * w + Math.cos(spiralA) * spiralR;
          sy = lerp(0.104, 0.168, cU) * h + Math.sin(spiralA) * spiralR * 0.32;
        } else {
          // Dark basalt cuttings settling cleanly inside the REAL 3D cuttings hopper sight-window (x=0.745..0.761, y=0.185..0.201)
          const sU = (p - 0.88) / 0.12;
          sx = (0.753 + chip.offsetX * 0.015) * w;
          sy = lerp(0.184, 0.201, sU) * h;
        }
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(chip.seed + time * 8);
        ctx.globalAlpha = purgeEnv * (p > 0.94 ? (1 - (p - 0.94) / 0.06) : 1);
        ctx.fillStyle = p < 0.20 ? 'rgba(232,130,56,0.95)' : 'rgba(38,42,50,0.96)';
        ctx.strokeStyle = p < 0.24 ? 'rgba(255,198,124,0.88)' : 'rgba(135,214,255,0.84)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(-chip.size, -chip.size * 0.6);
        ctx.lineTo(chip.size * 0.85, -chip.size * 0.35);
        ctx.lineTo(chip.size * 0.45, chip.size * 0.8);
        ctx.lineTo(-chip.size * 0.65, chip.size * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // =========================================================================
  // SHARED SUBSURFACE THERMOSIPHON RENDERER (Used by Stages 2 & 3)
  // =========================================================================

  function drawThermosiphonSubsurface(ctx, w, h, time, loops, speed) {
    // 1. Conductive geothermal heat-flux waves radiating from deep hot basalt into all 3 lateral loops
    ctx.save();
    for (let wv = 0; wv < 4; wv++) {
      const waveLife = (time * 0.28 + wv * 0.25) % 1;
      const env = Math.sin(waveLife * Math.PI);
      const yBase = (0.825 - waveLife * 0.165) * h;
      const xStart = 0.405 * w;
      const xEnd = 0.652 * w;
      const grad = ctx.createLinearGradient(xStart, yBase, xEnd, yBase - h * 0.04);
      grad.addColorStop(0, 'rgba(255,112,38,0)');
      grad.addColorStop(0.25, `rgba(255,126,44,${(0.24 * env).toFixed(3)})`);
      grad.addColorStop(0.7, `rgba(255,152,52,${(0.32 * env).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255,112,38,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(2.2, h * 0.0055);
      ctx.beginPath();
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        const wx = lerp(xStart, xEnd, u);
        const wy = yBase - u * (h * 0.042) + Math.sin(u * 9 - time * 2.5 + wv) * (h * 0.006);
        if (s === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 2. Continuous thermal fluid stream + buoyant accelerated fluid parcels along all 3 lateral loops
    const heatFn = (t) => smoothstep(0.22, 0.72, t);

    for (let li = 0; li < loops.length; li++) {
      const path = loops[li];

      // Subtle continuous luminous core stream inside each lateral pipe
      ctx.save();
      ctx.lineCap = 'round';
      const streamSegs = 20;
      for (let s = 0; s < streamSegs; s++) {
        const t0 = s / streamSegs;
        const t1 = (s + 1) / streamSegs;
        samplePath(path, t0, _ptA);
        samplePath(path, t1, _ptB);
        const hVal = heatFn((t0 + t1) * 0.5);
        const pulse = 0.14 + 0.05 * Math.sin(time * 3.2 - t0 * 10 + li * 1.4);
        ctx.strokeStyle = thermalRGBA(hVal, pulse);
        ctx.lineWidth = Math.max(2.8, w * 0.0046);
        ctx.beginPath();
        ctx.moveTo(_ptA[0] * w, _ptA[1] * h);
        ctx.lineTo(_ptB[0] * w, _ptB[1] * h);
        ctx.stroke();
      }
      ctx.restore();

      // Buoyant-accelerated fluid comets: denser slower descent on left -> faster buoyant hot ascent on right
      const count = 10;
      for (let i = 0; i < count; i++) {
        const u = (time * speed + i / count + li * 0.11) % 1;
        // Nonlinear velocity warp: slower on cold descent (u < 0.35), accelerated buoyancy on hot ascent (u > 0.6)
        const t = u + 0.045 * Math.sin(u * Math.PI) * (u - 0.35);
        const tc = clamp01(t);
        const isAscent = tc > 0.62;
        const tail = isAscent ? 0.068 : 0.042;
        const rad = isAscent ? 3.6 : 3.2;
        drawThermalComet(ctx, path, tc, w, h, rad, heatFn, 0.88, tail);
      }
    }

    // 3. Subtle buoyant thermal shimmer rising in right production casing
    const ascPulse = 0.18 + 0.08 * Math.sin(time * 5.2);
    drawGlowingDot(ctx, 0.672 * w, 0.42 * h, 10, `rgba(255,134,44,${ascPulse.toFixed(3)})`, `rgba(255,235,190,${(ascPulse * 0.5).toFixed(3)})`);
  }

  // =========================================================================
  // STAGE 2: SEALED MULTILATERAL CLOSED-LOOP CONSTRUCTION & INTEGRITY TEST
  // Zero 2D drawn hardware — crossover header & gauge are real 3D PBR!
  // =========================================================================

  function drawStage1(ctx, w, h, time) {
    drawThermosiphonSubsurface(ctx, w, h, time, S1_LOOPS, 0.185);

    // Subtle metallic pressure-gauge dial glint & central hydrostatic manifold shimmer
    const gaugeGlint = 0.24 + 0.18 * Math.sin(time * 3.8);
    drawGlowingDot(ctx, 0.509 * w, 0.130 * h, 4.5, `rgba(210,238,255,${gaugeGlint.toFixed(3)})`, `rgba(255,255,255,${(gaugeGlint * 0.85).toFixed(3)})`);
    const manPulse = 0.16 + 0.08 * Math.sin(time * 4.4);
    drawGlowingDot(ctx, 0.524 * w, 0.171 * h, 6.2, `rgba(248,162,74,${manPulse.toFixed(3)})`, `rgba(255,240,210,${(manPulse * 0.6).toFixed(3)})`);

    // Sealed circulation flow closing right production wellhead (hot orange) -> REAL 3D brushed stainless-steel crossover header (cooling) -> left injection wellhead (cool blue)
    const crossoverHeat = (t) => 1 - smoothstep(0.12, 0.88, t);
    for (let i = 0; i < 6; i++) {
      const t = (time * 0.36 + i / 6) % 1;
      drawThermalComet(ctx, S1_CROSSOVER, t, w, h, 2.8, crossoverHeat, 0.84, 0.095);
    }
  }

  // =========================================================================
  // STAGE 3: SYNCHRONIZED 3-LOOP THERMOSIPHON + SURFACE ORC MODULE
  // =========================================================================

  function drawStage2(ctx, w, h, time) {
    drawThermosiphonSubsurface(ctx, w, h, time, S2_LOOPS, 0.205);

    // 1. Hot fluid ascending right wellhead -> elevated steel bridge -> copper heat exchanger
    for (let i = 0; i < 6; i++) {
      const t = (time * 0.42 + i / 6) % 1;
      drawFlowComet(ctx, S2_HOT_SURFACE, t, w, h, 2.9, 255, 134, 46, 0.86, 'rgba(255,246,216,0.96)', 0.095);
    }

    // 2. Copper heat exchanger thermal shimmer + micro-turbine/generator hum
    const hxPulse = 0.28 + 0.12 * Math.sin(time * 4.5);
    drawGlowingDot(ctx, 0.548 * w, 0.186 * h, 7.5, `rgba(248,142,56,${hxPulse.toFixed(3)})`, `rgba(255,234,188,${(hxPulse * 0.72).toFixed(3)})`);
    const genPulse = 0.20 + 0.10 * Math.sin(time * 8.0);
    drawGlowingDot(ctx, 0.585 * w, 0.180 * h, 5.2, `rgba(96,195,255,${genPulse.toFixed(3)})`, `rgba(225,248,255,${genPulse.toFixed(3)})`);

    // 3. Perspective-accurate 6-blade condenser fans + gentle UPWARD warm-air convection plumes (never pushing downward)
    for (let idx = 0; idx < S2_FANS.length; idx++) {
      const fx = S2_FANS[idx][0] * w;
      const fy = S2_FANS[idx][1] * h;
      const rx = w * 0.0135;
      const ry = rx * 0.36;
      drawPerspectiveFan(ctx, fx, fy, rx, ry, time * 7.8 + idx * 1.4, 6, 0.78, -0.06);
      drawConvectionPlume(ctx, fx, fy - ry * 0.5, rx * 1.05, h * 0.052, time, idx + 1.3, 3, 0.22);
    }

    // 4. Cool dense fluid returning right-to-left along lower surface pipe directly into left injection wellhead
    for (let i = 0; i < 6; i++) {
      const t = (time * 0.42 + i / 6) % 1;
      drawFlowComet(ctx, S2_COLD_SURFACE, t, w, h, 2.8, 56, 189, 248, 0.86, 'rgba(225,248,255,0.96)', 0.10);
    }
  }

  // =========================================================================
  // STAGE 4: BINARY ORC SURFACE PLANT (Architectural Zoom-In on Stage 3 Pad & Aquifer)
  // =========================================================================

  function drawStage3(ctx, w, h, time) {
    // --- LOOP 1: PRIMARY GEOTHERMAL LOOP (Left cased wells through concrete pad & blue aquifer) ---
    // (a) Hot orange geothermal fluid rising UP left cased supply riser -> entering Copper Heat Exchanger
    const geoSupplyHeat = (t) => 1 - smoothstep(0.68, 1.0, t) * 0.32;
    for (let i = 0; i < 6; i++) {
      const t = (time * 0.36 + i / 6) % 1;
      drawThermalComet(ctx, S3_GEO_SUPPLY, t, w, h, 3.0, geoSupplyHeat, 0.88, 0.085);
    }

    // Multi-tube copper heat-exchanger thermal transfer shimmer across the tube bundle
    ctx.save();
    for (let row = 0; row < 4; row++) {
      const yOff = (row - 1.5) * 0.011;
      const wave = (time * 0.55 + row * 0.24) % 1;
      const tx = lerp(0.320, 0.398, wave) * w;
      const ty = (lerp(0.428, 0.410, wave) + yOff) * h;
      const a = Math.sin(wave * Math.PI) * 0.48;
      drawGlowingDot(ctx, tx, ty, 3.2, `rgba(255,148,58,${a.toFixed(3)})`, `rgba(255,234,190,${(a * 0.72).toFixed(3)})`);
    }
    ctx.restore();
    drawGlowingDot(ctx, 0.359 * w, 0.419 * h, 9.5 + 1.8 * Math.sin(time * 3.4), 'rgba(242,122,46,0.26)', 'rgba(255,216,155,0.14)');

    // Cooled blue geothermal fluid exiting the Heat Exchanger DOWN through the adjacent cased injection well
    const geoReturnHeat = (t) => 0.38 * (1 - smoothstep(0.0, 0.55, t));
    for (let i = 0; i < 5; i++) {
      const t = (time * 0.34 + i / 5) % 1;
      drawThermalComet(ctx, S3_GEO_RETURN, t, w, h, 2.7, geoReturnHeat, 0.84, 0.09);
    }

    // --- LOOP 2: SECONDARY ORGANIC RANKINE CYCLE (ORC — Left -> Right -> Front-Bottom Return) ---
    // Heated organic working fluid flowing from HX top & lower circulation pump into vertical Vaporizer
    for (let i = 0; i < 4; i++) {
      const tTop = (time * 0.42 + i / 4) % 1;
      drawFlowComet(ctx, S3_HX_TO_VAP, tTop, w, h, 2.5, 255, 162, 68, 0.80, 'rgba(255,244,216,0.92)', 0.14);
      const tPump = (time * 0.36 + i / 4) % 1;
      drawFlowComet(ctx, S3_PUMP_FEED, tPump, w, h, 2.3, 245, 148, 62, 0.74, 'rgba(255,236,198,0.86)', 0.12);
    }

    // (b) Organic working fluid boiling inside vertical cutaway vaporizer (x=0.440..0.486, y=0.450 -> 0.260)
    ctx.save();
    for (let i = 0; i < S3_BUBBLES.length; i++) {
      const b = S3_BUBBLES[i];
      const life = (time * b.speed + b.phase) % 1;
      const vx = (0.463 + b.xOff + Math.sin(time * b.wobble + i * 2.1) * 0.0032) * w;
      const vy = (0.450 - life * 0.190) * h;
      const env = Math.sin(life * Math.PI);
      const rad = b.size * (0.68 + life * 1.9);
      if (life < 0.35) {
        // Crisp nucleate boiling bubbles in bottom liquid pool
        ctx.strokeStyle = `rgba(210,242,255,${(env * 0.65).toFixed(3)})`;
        ctx.fillStyle = `rgba(180,228,255,${(env * 0.26).toFixed(3)})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(vx, vy, rad, 0, TWO_PI);
        ctx.fill();
        ctx.stroke();
      } else {
        // Expanding superheated organic vapor wisps rising into upper vapor chamber
        const heat = (life - 0.35) / 0.65;
        const vGrad = ctx.createRadialGradient(vx, vy, 0, vx, vy, rad * 2.0);
        vGrad.addColorStop(0, `rgba(255,${(236 - heat * 30) | 0},${(200 - heat * 50) | 0},${(env * 0.44).toFixed(3)})`);
        vGrad.addColorStop(1, 'rgba(255,180,90,0)');
        ctx.fillStyle = vGrad;
        ctx.beginPath();
        ctx.arc(vx, vy, rad * 2.0, 0, TWO_PI);
        ctx.fill();
      }
    }
    ctx.restore();

    // Superheated vapor rushing through top copper elbow into Radial Turbine axial inlet
    for (let i = 0; i < 6; i++) {
      const t = (time * 0.56 + i / 6) % 1;
      drawFlowComet(ctx, S3_VAPOR_ELBOW, t, w, h, 2.7, 255, 198, 118, 0.84, 'rgba(255,252,238,0.95)', 0.09);
    }

    // (c) Realistic Radial-Inflow Titanium Turbine impeller motion blur & swept blades
    const tx = 0.556 * w;
    const ty = 0.376 * h;
    const tr = w * 0.025;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(-0.18);
    ctx.scale(0.78, 1.0);

    const blurGrad = ctx.createRadialGradient(0, 0, tr * 0.18, 0, 0, tr);
    blurGrad.addColorStop(0, 'rgba(255,244,218,0.50)');
    blurGrad.addColorStop(0.45, 'rgba(255,188,108,0.26)');
    blurGrad.addColorStop(0.85, 'rgba(242,146,66,0.22)');
    blurGrad.addColorStop(1, 'rgba(242,146,66,0)');
    ctx.fillStyle = blurGrad;
    ctx.beginPath();
    ctx.arc(0, 0, tr, 0, TWO_PI);
    ctx.fill();

    ctx.rotate(time * 9.5);
    const vanes = 9;
    for (let b = 0; b < vanes; b++) {
      ctx.rotate(TWO_PI / vanes);
      ctx.strokeStyle = 'rgba(255,232,190,0.44)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(tr * 0.22, 0);
      ctx.quadraticCurveTo(tr * 0.58, tr * 0.18, tr * 0.94, tr * 0.06);
      ctx.stroke();
    }
    ctx.restore();
    drawGlowingDot(ctx, tx, ty, 4.4, 'rgba(248,156,72,0.42)', 'rgba(255,244,218,0.72)');

    // Spinning drive shaft torque shimmer connecting Turbine -> Generator
    ctx.save();
    for (let s = 0; s < 3; s++) {
      const su = (time * 1.4 + s / 3) % 1;
      const sx = lerp(0.583, 0.614, su) * w;
      const sy = lerp(0.370, 0.362, su) * h;
      const sa = Math.sin(su * Math.PI) * 0.62;
      drawGlowingDot(ctx, sx, sy, 2.2, `rgba(210,238,255,${sa.toFixed(3)})`, `rgba(255,255,255,${sa.toFixed(3)})`);
    }
    ctx.restore();

    // Synchronous Grid Generator stator electromagnetic field & rotating magnetic flux arcs
    const gx = 0.648 * w;
    const gy = 0.354 * h;
    const genPulse = 0.24 + 0.14 * Math.sin(time * 8.2);
    drawGlowingDot(ctx, gx, gy, 9.2, `rgba(82,192,255,${genPulse.toFixed(3)})`, `rgba(224,248,255,${(genPulse * 0.85).toFixed(3)})`);
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(-0.26);
    ctx.scale(0.72, 1.0);
    for (let f = 0; f < 3; f++) {
      const fAng = time * 6.5 + (f * TWO_PI) / 3;
      const fR = w * (0.016 + f * 0.004);
      ctx.strokeStyle = `rgba(96,208,255,${(0.32 + 0.18 * Math.sin(time * 9 + f)).toFixed(3)})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, 0, fR, fAng, fAng + Math.PI * 0.72);
      ctx.stroke();
    }
    ctx.restore();

    // (d) Low-pressure vapor exhaust through overhead silver duct into 2-Fan Air-Cooled Condenser
    for (let i = 0; i < 6; i++) {
      const t = (time * 0.42 + i / 6) % 1;
      drawFlowComet(ctx, S3_EXHAUST_DUCT, t, w, h, 2.7, 210, 232, 248, 0.56, 'rgba(248,252,255,0.82)', 0.10);
    }

    // Perspective-tilted 6-blade condenser fans + gentle UPWARD warm-air convection wisps
    for (let idx = 0; idx < S3_FANS.length; idx++) {
      const [fxN, fyN, rxN, ryN] = S3_FANS[idx];
      const fx = fxN * w;
      const fy = fyN * h;
      const rx = rxN * w;
      const ry = ryN * h;
      drawPerspectiveFan(ctx, fx, fy, rx, ry, time * 7.4 + idx * 1.5, 6, 0.82, -0.08);
      drawConvectionPlume(ctx, fx, fy - ry * 0.45, rx * 1.10, h * 0.085, time, idx + 4.1, 4, 0.24);
    }

    // (e) Subcooled blue liquid condensate flowing right-to-left along front-bottom blue pipe -> booster pump -> Vaporizer
    for (let i = 0; i < 7; i++) {
      const t = (time * 0.30 + i / 7) % 1;
      drawFlowComet(ctx, S3_CONDENSATE_RETURN, t, w, h, 2.8, 56, 189, 248, 0.86, 'rgba(226,248,255,0.96)', 0.085);
    }
    const pumpGlint = 0.24 + 0.12 * Math.sin(time * 7.0);
    drawGlowingDot(ctx, 0.601 * w, 0.500 * h, 4.8, `rgba(56,189,248,${pumpGlint.toFixed(3)})`, `rgba(226,248,255,${(pumpGlint * 0.8).toFixed(3)})`);
  }

  // =========================================================================
  // STAGE 5: 24/7 CLEAN DELIVERY (3 Deep Multilateral Loops, ORC Bank, Heat Pipe, 3-Phase Grid, AI DC)
  // =========================================================================

  function drawStage4(ctx, w, h, time) {
    // 1. EXACT 3 deep horizontal multilateral closed-loop branches (identical thermosiphon physics to Stages 2 & 3)
    const heatFn = (t) => smoothstep(0.22, 0.72, t);
    for (let li = 0; li < S4_UG_LOOPS.length; li++) {
      const loopPath = S4_UG_LOOPS[li];

      // Subtle luminous core stream inside each deep basalt branch
      ctx.save();
      ctx.lineCap = 'round';
      const streamSegs = 16;
      for (let s = 0; s < streamSegs; s++) {
        const t0 = s / streamSegs;
        const t1 = (s + 1) / streamSegs;
        samplePath(loopPath, t0, _ptA);
        samplePath(loopPath, t1, _ptB);
        const hVal = heatFn((t0 + t1) * 0.5);
        const pulse = 0.13 + 0.05 * Math.sin(time * 3.2 - t0 * 9 + li * 1.4);
        ctx.strokeStyle = thermalRGBA(hVal, pulse);
        ctx.lineWidth = Math.max(2.2, w * 0.0034);
        ctx.beginPath();
        ctx.moveTo(_ptA[0] * w, _ptA[1] * h);
        ctx.lineTo(_ptB[0] * w, _ptB[1] * h);
        ctx.stroke();
      }
      ctx.restore();

      // Buoyant-accelerated fluid comets: cool cyan descent (x=0.237) -> conductive heating -> buoyant orange ascent (x=0.430)
      const count = 8;
      for (let p = 0; p < count; p++) {
        const u = (time * 0.21 + p / count + li * 0.11) % 1;
        const tc = clamp01(u + 0.04 * Math.sin(u * Math.PI) * (u - 0.35));
        const isAscent = tc > 0.62;
        drawThermalComet(ctx, loopPath, tc, w, h, isAscent ? 2.8 : 2.5, heatFn, 0.86, isAscent ? 0.072 : 0.048);
      }
    }

    // Subtle surface ORC primary loop connections on left concrete pad (matching Stage 3)
    for (let i = 0; i < 4; i++) {
      const t = (time * 0.42 + i / 4) % 1;
      drawFlowComet(ctx, S4_ORC_HOT, t, w, h, 2.2, 255, 134, 46, 0.80, 'rgba(255,246,216,0.92)', 0.11);
      drawFlowComet(ctx, S4_ORC_COLD, t, w, h, 2.1, 56, 189, 248, 0.80, 'rgba(225,248,255,0.92)', 0.11);
    }

    // Subtle ORC HX & generator shimmer on left pad
    const hxPulse = 0.22 + 0.10 * Math.sin(time * 4.5);
    drawGlowingDot(ctx, 0.346 * w, 0.452 * h, 5.8, `rgba(248,142,56,${hxPulse.toFixed(3)})`, `rgba(255,234,188,${(hxPulse * 0.7).toFixed(3)})`);
    const genPulse = 0.18 + 0.09 * Math.sin(time * 7.8);
    drawGlowingDot(ctx, 0.368 * w, 0.446 * h, 4.4, `rgba(96,195,255,${genPulse.toFixed(3)})`, `rgba(225,248,255,${genPulse.toFixed(3)})`);

    // 2. Directional thermal-wave pulses along elevated insulated industrial thermal pipeline -> Desalination & Eco-District
    ctx.save();
    ctx.strokeStyle = `rgba(255,142,52,${(0.16 + 0.05 * Math.sin(time * 3.2)).toFixed(3)})`;
    ctx.lineWidth = Math.max(2.6, w * 0.0034);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let s = 0; s <= 24; s++) {
      samplePath(S4_HEAT_PIPE, s / 24, _ptA);
      if (s === 0) ctx.moveTo(_ptA[0] * w, _ptA[1] * h);
      else ctx.lineTo(_ptA[0] * w, _ptA[1] * h);
    }
    ctx.stroke();
    ctx.restore();

    for (let i = 0; i < 8; i++) {
      const t = (time * 0.30 + i / 8) % 1;
      drawFlowComet(ctx, S4_HEAT_PIPE, t, w, h, 2.8, 255, 138, 48, 0.86, 'rgba(255,248,218,0.95)', 0.065);
    }
    for (let i = 0; i < 3; i++) {
      const t = (time * 0.42 + i / 3) % 1;
      drawFlowComet(ctx, S4_DISTRICT_HEAT_PIPE, t, w, h, 2.4, 255, 162, 68, 0.78, 'rgba(255,248,218,0.90)', 0.18);
    }

    // Subtle desalination/industrial facility process shimmer
    const indPulse = 0.18 + 0.08 * Math.sin(time * 2.6 + 1.1);
    drawGlowingDot(ctx, 0.658 * w, 0.376 * h, 7.2, `rgba(255,168,84,${indPulse.toFixed(3)})`, `rgba(255,238,200,${(indPulse * 0.6).toFixed(3)})`);
    drawGlowingDot(ctx, 0.606 * w, 0.348 * h, 5.2, `rgba(255,178,96,${(indPulse * 0.75).toFixed(3)})`, `rgba(255,242,212,${(indPulse * 0.5).toFixed(3)})`);

    // 3. Smooth 3-phase high-voltage power pulses along overhead catenary lines -> 24/7 AI Data Center
    for (let ph = 0; ph < S4_POWER_LINES.length; ph++) {
      const linePath = S4_POWER_LINES[ph];
      const phaseShift = ph / 3; // True 120° 3-phase offset

      ctx.save();
      ctx.strokeStyle = `rgba(96,214,255,${(0.12 + 0.05 * Math.sin(time * 5 + ph * 2.09)).toFixed(3)})`;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      for (let s = 0; s <= 28; s++) {
        samplePath(linePath, s / 28, _ptA);
        if (s === 0) ctx.moveTo(_ptA[0] * w, _ptA[1] * h);
        else ctx.lineTo(_ptA[0] * w, _ptA[1] * h);
      }
      ctx.stroke();
      ctx.restore();

      for (let k = 0; k < 3; k++) {
        const t = (time * 0.44 + k / 3 + phaseShift * 0.33) % 1;
        drawFlowComet(ctx, linePath, t, w, h, 2.3, 56, 214, 255, 0.88, 'rgba(238,253,255,0.98)', 0.072);
      }
    }

    // Subtle substation & 3 HV tower insulator corona glints (middle cross-arms)
    const subGlow = 0.20 + 0.10 * Math.sin(time * 6.5);
    drawGlowingDot(ctx, 0.320 * w, 0.320 * h, 5.5, `rgba(96,214,255,${subGlow.toFixed(3)})`, 'rgba(232,250,255,0.75)');
    const towers = [[0.391, 0.190], [0.485, 0.161], [0.580, 0.136]];
    for (let tw = 0; tw < towers.length; tw++) {
      const ins = 0.20 + 0.12 * Math.sin(time * 7.2 + tw * 2.0);
      drawGlowingDot(ctx, towers[tw][0] * w, towers[tw][1] * h, 3.4, `rgba(110,224,255,${ins.toFixed(3)})`, 'rgba(240,252,255,0.85)');
    }

    // 4. Front 2-fan condenser & rear 6-fan modular condenser bank spinning fans + gentle upward warm-air plumes
    for (let f = 0; f < S4_CONDENSER_FANS.length; f++) {
      const [fxN, fyN, rxN, ryN] = S4_CONDENSER_FANS[f];
      drawPerspectiveFan(ctx, fxN * w, fyN * h, rxN * w, ryN * h, time * 7.4 + f * 0.9, 5, 0.62, -0.10);
    }
    drawConvectionPlume(ctx, 0.302 * w, 0.416 * h, w * 0.018, h * 0.038, time, 5.1, 3, 0.16);
    drawConvectionPlume(ctx, 0.225 * w, 0.295 * h, w * 0.028, h * 0.048, time, 7.2, 4, 0.15);

    // 5. Realistic 24/7 AI Data Center operational shimmer & Eco-District warm glow
    const dcPulse1 = 0.19 + 0.09 * Math.sin(time * 3.1);
    const dcPulse2 = 0.17 + 0.08 * Math.sin(time * 3.8 + 1.4);
    drawGlowingDot(ctx, 0.618 * w, 0.270 * h, 8.5, `rgba(56,214,255,${dcPulse1.toFixed(3)})`, `rgba(220,250,255,${(dcPulse1 * 0.7).toFixed(3)})`);
    drawGlowingDot(ctx, 0.684 * w, 0.256 * h, 7.5, `rgba(72,218,255,${dcPulse2.toFixed(3)})`, `rgba(225,250,255,${(dcPulse2 * 0.65).toFixed(3)})`);

    const ecoPulse = 0.15 + 0.06 * Math.sin(time * 2.2 + 0.5);
    drawGlowingDot(ctx, 0.818 * w, 0.325 * h, 8.0, `rgba(255,196,112,${ecoPulse.toFixed(3)})`, `rgba(255,244,216,${(ecoPulse * 0.5).toFixed(3)})`);
    drawGlowingDot(ctx, 0.802 * w, 0.342 * h, 6.2, `rgba(255,196,112,${(ecoPulse * 0.85).toFixed(3)})`, `rgba(255,244,216,${(ecoPulse * 0.45).toFixed(3)})`);
  }

  // =========================================================================
  // RUNTIME CONTROLLER
  // =========================================================================

  const RENDERERS = [drawStage0, drawStage1, drawStage2, drawStage3, drawStage4];

  window.DeepEnergyPanoFX = function createPanoWorldFX(canvases, getActiveStage) {
    if (!canvases || !canvases.length) return null;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      updateDrillHud('pano-drill-hud', 'pano-drill-dot', 'pano-drill-text', 'beam', false);
      return null;
    }

    let rafId = null;
    let isVisible = true;
    let isPageHidden = Boolean(document.hidden);
    let destroyed = false;
    let io = null;
    let stage0WasActive = false;
    let stage0StartTime = 0;
    const start = performance.now();
    const canvasMetrics = canvases.map(() => ({ cssW: 0, cssH: 0, dpr: 1 }));

    function canRun() {
      return !destroyed && isVisible && !isPageHidden;
    }

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function startLoop() {
      if (!canRun() || rafId !== null) return;
      rafId = requestAnimationFrame(frame);
    }

    function resizeAll() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvases.forEach((cv, idx) => {
        const cssW = cv.clientWidth;
        const cssH = cv.clientHeight;
        if (cssW > 0 && cssH > 0) {
          const targetW = Math.round(cssW * dpr);
          const targetH = Math.round(cssH * dpr);
          if (cv.width !== targetW || cv.height !== targetH) {
            cv.width = targetW;
            cv.height = targetH;
          }
          canvasMetrics[idx].cssW = cssW;
          canvasMetrics[idx].cssH = cssH;
          canvasMetrics[idx].dpr = dpr;
        }
      });
      const hud = document.getElementById('pano-drill-hud');
      if (hud) syncDrillHudPlacement(hud);
    }

    function frame(now) {
      rafId = null;
      if (!canRun()) return;
      const time = (now - start) / 1000;
      const active = typeof getActiveStage === 'function' ? getActiveStage() : 0;
      const stage0Active = active === 0;
      if (stage0Active && !stage0WasActive) {
        stage0StartTime = time;
      }
      stage0WasActive = stage0Active;
      const stage0Elapsed = Math.max(0, time - stage0StartTime);

      if (!stage0Active) {
        updateDrillHud('pano-drill-hud', 'pano-drill-dot', 'pano-drill-text', 'beam', false);
      }

      canvases.forEach((cv, idx) => {
        // Render active panel + immediate neighbors so smooth pans across seams stay alive
        if (Math.abs(idx - active) > 1) return;
        const m = canvasMetrics[idx];
        const ctx = cv.getContext('2d');
        if (!ctx || !m.cssW || !m.cssH || !cv.width || !cv.height) return;
        ctx.setTransform(m.dpr, 0, 0, m.dpr, 0, 0);
        ctx.clearRect(0, 0, m.cssW, m.cssH);
        const fn = RENDERERS[idx];
        if (fn) {
          if (idx === 0) fn(ctx, m.cssW, m.cssH, time, stage0Active, stage0Elapsed);
          else fn(ctx, m.cssW, m.cssH, time, idx === active);
        }
      });

      if (canRun()) {
        rafId = requestAnimationFrame(frame);
      }
    }

    const host = canvases[0].closest('.pano-viewport');
    if (host && 'IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        isVisible = entries[0] ? entries[0].isIntersecting : true;
        if (canRun()) startLoop();
        else stopLoop();
      }, { threshold: 0.05 });
      io.observe(host);
    }

    function onVisibilityChange() {
      isPageHidden = Boolean(document.hidden);
      if (canRun()) startLoop();
      else stopLoop();
    }

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', resizeAll);
    resizeAll();
    startLoop();

    return {
      resize: resizeAll,
      destroy() {
        destroyed = true;
        stopLoop();
        if (io) {
          io.disconnect();
          io = null;
        }
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('resize', resizeAll);
      }
    };
  };
})();
