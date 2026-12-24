(() => {
  'use strict';

  /**
   * Deep Energy — Interactive 3D Subsurface & Gyrotron Drilling Simulator
   * Pure zero-dependency 3D perspective engine (mouse/touch orbit, zoom, strata,
   * Gyrotron millimeter-wave basalt vaporization mode & Closed-Loop AGS production mode).
   */

  function init3DSimulator(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const state = {
      mode: 'drilling', // 'drilling' | 'production'
      depthKm: 4.0,     // 1.0 - 6.0 km
      beamMw: 1.2,      // 0.5 - 2.0 MW
      yaw: -0.62,       // radians
      pitch: 0.34,      // radians
      zoom: 1.0,
      autoOrbit: true,
      dragging: false,
      lastX: 0,
      lastY: 0,
      time: 0
    };

    // Particle pools
    const vaporParticles = Array.from({ length: 44 }, (_, i) => ({
      phase: i / 44,
      angle: Math.random() * Math.PI * 2,
      radius: 0.04 + Math.random() * 0.09,
      speed: 0.22 + Math.random() * 0.25
    }));

    const loopParticles = Array.from({ length: 48 }, (_, i) => ({
      t: i / 48,
      branch: i % 3 // 3 multilateral horizontal branches
    }));

    // 3D math helpers
    function project(x, y, z, w, h) {
      const cosY = Math.cos(state.yaw);
      const sinY = Math.sin(state.yaw);
      const cosP = Math.cos(state.pitch);
      const sinP = Math.sin(state.pitch);

      // Rotate around Y (yaw)
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      // Rotate around X (pitch)
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;

      const fov = Math.min(w, h) * 0.92 * state.zoom;
      const camDist = 5.4;
      const scale = fov / (camDist + z2);
      return {
        x: w * 0.5 + x1 * scale,
        y: h * 0.5 + y2 * scale,
        z: z2,
        s: scale
      };
    }

    function drawPoly3D(pts, fill, stroke, lineWidth, w, h) {
      const p2 = pts.map((p) => project(p[0], p[1], p[2], w, h));
      ctx.beginPath();
      ctx.moveTo(p2[0].x, p2[0].y);
      for (let i = 1; i < p2.length; i++) ctx.lineTo(p2[i].x, p2[i].y);
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth || 1;
        ctx.stroke();
      }
      return p2;
    }

    function drawLine3D(a, b, stroke, width, w, h, dash) {
      const pa = project(a[0], a[1], a[2], w, h);
      const pb = project(b[0], b[1], b[2], w, h);
      ctx.save();
      ctx.beginPath();
      if (dash) ctx.setLineDash(dash);
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    function drawCylinder3D(x, z, yTop, yBot, r, colorFill, colorStroke, w, h) {
      const segs = 12;
      const topPts = [];
      const botPts = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        topPts.push([x + Math.cos(a) * r, yTop, z + Math.sin(a) * r]);
        botPts.push([x + Math.cos(a) * r, yBot, z + Math.sin(a) * r]);
      }
      const pTop = topPts.map((p) => project(p[0], p[1], p[2], w, h));
      const pBot = botPts.map((p) => project(p[0], p[1], p[2], w, h));

      // Draw side quads sorted by depth
      const quads = [];
      for (let i = 0; i < segs; i++) {
        const n = (i + 1) % segs;
        const avgZ = (pTop[i].z + pTop[n].z + pBot[i].z + pBot[n].z) * 0.25;
        quads.push({ i, n, avgZ });
      }
      quads.sort((a, b) => b.avgZ - a.avgZ);

      quads.forEach(({ i, n }) => {
        ctx.beginPath();
        ctx.moveTo(pTop[i].x, pTop[i].y);
        ctx.lineTo(pTop[n].x, pTop[n].y);
        ctx.lineTo(pBot[n].x, pBot[n].y);
        ctx.lineTo(pBot[i].x, pBot[i].y);
        ctx.closePath();
        ctx.fillStyle = colorFill;
        ctx.fill();
        if (colorStroke) {
          ctx.strokeStyle = colorStroke;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      });

      // Top cap
      ctx.beginPath();
      ctx.moveTo(pTop[0].x, pTop[0].y);
      for (let i = 1; i < segs; i++) ctx.lineTo(pTop[i].x, pTop[i].y);
      ctx.closePath();
      ctx.fillStyle = colorFill;
      ctx.fill();
      if (colorStroke) {
        ctx.strokeStyle = colorStroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    function drawBox3D(cx, cy, cz, sx, sy, sz, faceColors, stroke, w, h) {
      const hx = sx / 2, hy = sy / 2, hz = sz / 2;
      const v = [
        [cx - hx, cy - hy, cz - hz],
        [cx + hx, cy - hy, cz - hz],
        [cx + hx, cy + hy, cz - hz],
        [cx - hx, cy + hy, cz - hz],
        [cx - hx, cy - hy, cz + hz],
        [cx + hx, cy - hy, cz + hz],
        [cx + hx, cy + hy, cz + hz],
        [cx - hx, cy + hy, cz + hz]
      ];
      const faces = [
        { idx: [0, 1, 2, 3], c: faceColors.front },
        { idx: [4, 5, 6, 7], c: faceColors.back },
        { idx: [0, 4, 7, 3], c: faceColors.left },
        { idx: [1, 5, 6, 2], c: faceColors.right },
        { idx: [0, 1, 5, 4], c: faceColors.top },
        { idx: [3, 2, 6, 7], c: faceColors.bottom }
      ];
      const projV = v.map((p) => project(p[0], p[1], p[2], w, h));
      faces.forEach((f) => {
        f.avgZ = f.idx.reduce((s, i) => s + projV[i].z, 0) / 4;
      });
      faces.sort((a, b) => b.avgZ - a.avgZ);
      faces.forEach((f) => {
        ctx.beginPath();
        ctx.moveTo(projV[f.idx[0]].x, projV[f.idx[0]].y);
        for (let k = 1; k < 4; k++) ctx.lineTo(projV[f.idx[k]].x, projV[f.idx[k]].y);
        ctx.closePath();
        ctx.fillStyle = f.c;
        ctx.fill();
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      });
    }

    // Closed-loop 3D path evaluator (t in 0..1)
    function sampleClosedLoop(t, branchIdx, depthY) {
      const xIn = -0.78;
      const xOut = 0.78;
      const yTop = -1.18;
      const zOff = (branchIdx - 1) * 0.34; // -0.34, 0, +0.34

      if (t < 0.33) {
        // Descending cold leg
        const u = t / 0.33;
        return { x: xIn, y: yTop + (depthY - yTop) * u, z: zOff * Math.pow(u, 2), temp: u * 0.35 };
      } else if (t < 0.67) {
        // Horizontal multilateral heat-exchanger branch in deep basalt
        const u = (t - 0.33) / 0.34;
        const curve = Math.sin(u * Math.PI) * 0.14;
        return { x: xIn + (xOut - xIn) * u, y: depthY + curve, z: zOff, temp: 0.35 + u * 0.65 };
      } else {
        // Ascending hot production leg
        const u = (t - 0.67) / 0.33;
        return { x: xOut, y: depthY - (depthY - yTop) * u, z: zOff * (1 - u * u), temp: 1.0 - u * 0.12 };
      }
    }

    function tempColor(temp) {
      // 0 = cool blue (#6F9CEB) -> 0.5 = ember (#E86A33) -> 1.0 = superhot (#FFB067)
      if (temp < 0.5) {
        const k = temp * 2;
        const r = Math.round(111 + (232 - 111) * k);
        const g = Math.round(156 + (106 - 156) * k);
        const b = Math.round(235 + (51 - 235) * k);
        return `rgb(${r},${g},${b})`;
      } else {
        const k = (temp - 0.5) * 2;
        const r = Math.round(232 + (255 - 232) * k);
        const g = Math.round(106 + (176 - 106) * k);
        const b = Math.round(51 + (103 - 51) * k);
        return `rgb(${r},${g},${b})`;
      }
    }

    function render() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, Math.floor(rect.width));
      const h = Math.max(260, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      ctx.fillStyle = isLight ? '#EFEFED' : '#0D0D0F';
      ctx.fillRect(0, 0, w, h);

      // Subtle radial thermal glow behind deep crust
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.72, 10, w * 0.5, h * 0.72, Math.min(w, h) * 0.55);
      glow.addColorStop(0, isLight ? 'rgba(232,106,51,0.14)' : 'rgba(232,106,51,0.18)');
      glow.addColorStop(1, 'rgba(232,106,51,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Crust block coordinates: X in [-1.55, 1.55], Z in [-1.05, 1.05], Y from -1.15 (surface) to +1.35 (6 km)
      const bx = 1.55, bz = 1.05;
      const ySurf = -1.15;
      const yStrata = [-1.15, -0.55, 0.15, 0.80, 1.35]; // 0km, 1.5km, 3.2km, 4.7km, 6km
      const strataFills = isLight
        ? [
            'rgba(96, 104, 118, 0.13)',
            'rgba(78, 80, 92, 0.16)',
            'rgba(165, 86, 52, 0.18)',
            'rgba(220, 96, 44, 0.24)'
          ]
        : [
            'rgba(78, 86, 102, 0.22)',
            'rgba(62, 58, 66, 0.26)',
            'rgba(130, 58, 34, 0.28)',
            'rgba(218, 88, 36, 0.32)'
          ];
      const gridStroke = isLight ? 'rgba(20, 20, 24, 0.16)' : 'rgba(245, 245, 245, 0.14)';

      // Draw translucent strata planes (from bottom to top)
      for (let i = 0; i < strataFills.length; i++) {
        const y0 = yStrata[i];
        const y1 = yStrata[i + 1];
        // Back & side cutaway walls for depth perception
        drawPoly3D(
          [[-bx, y0, bz], [bx, y0, bz], [bx, y1, bz], [-bx, y1, bz]],
          strataFills[i],
          gridStroke,
          0.7,
          w,
          h
        );
        drawPoly3D(
          [[-bx, y0, -bz], [-bx, y0, bz], [-bx, y1, bz], [-bx, y1, -bz]],
          strataFills[i],
          gridStroke,
          0.7,
          w,
          h
        );
        // Horizontal stratum floor plane
        drawPoly3D(
          [[-bx, y1, -bz], [bx, y1, -bz], [bx, y1, bz], [-bx, y1, bz]],
          i === strataFills.length - 1 ? (isLight ? 'rgba(232,106,51,0.22)' : 'rgba(232,106,51,0.26)') : null,
          i === strataFills.length - 1 ? 'rgba(232,106,51,0.45)' : gridStroke,
          0.8,
          w,
          h
        );
      }

      // Surface ground grid
      drawPoly3D(
        [[-bx, ySurf, -bz], [bx, ySurf, -bz], [bx, ySurf, bz], [-bx, ySurf, bz]],
        isLight ? 'rgba(40,42,48,0.08)' : 'rgba(255,255,255,0.04)',
        isLight ? 'rgba(20,20,24,0.3)' : 'rgba(245,245,245,0.28)',
        1.1,
        w,
        h
      );

      // Depth vertical scale wire on front-right edge
      drawLine3D([bx, ySurf, -bz], [bx, 1.35, -bz], gridStroke, 1, w, h, [3, 4]);
      const depthTicks = [
        { y: -1.15, lbl: '0 km' },
        { y: -0.32, lbl: '2 km' },
        { y: 0.52, lbl: '4 km' },
        { y: 1.35, lbl: '6 km' }
      ];
      ctx.direction = 'ltr';
      ctx.font = '600 11px "Bai Jamjuree", sans-serif';
      ctx.fillStyle = isLight ? '#55555B' : '#9B9BA2';
      depthTicks.forEach((tk) => {
        const pt = project(bx + 0.14, tk.y, -bz, w, h);
        ctx.fillText(tk.lbl, pt.x, pt.y + 4);
      });

      // Target depth Y in 3D space (-0.73 at 1km -> +1.35 at 6km)
      const depthY = ySurf + ((state.depthKm) / 6.0) * (1.35 - ySurf);

      if (state.mode === 'drilling') {
        // === MODE 1: GYROTRON MILLIMETER-WAVE BASALT DRILLING ===

        // Surface Gyrotron unit & superconducting cryostat housing
        drawBox3D(
          -0.46, ySurf - 0.16, 0, 0.52, 0.30, 0.38,
          {
            top: isLight ? '#3B3D44' : '#2E3036',
            bottom: '#1A1B1F',
            front: isLight ? '#2C2E35' : '#24252B',
            back: '#1C1D22',
            left: '#212228',
            right: '#34363E'
          },
          isLight ? 'rgba(20,20,24,0.5)' : 'rgba(245,245,245,0.28)',
          w,
          h
        );
        // Cryostat coil rings & waveguide bridge
        drawCylinder3D(-0.46, 0, ySurf - 0.42, ySurf - 0.18, 0.14, 'rgba(232,106,51,0.52)', 'rgba(255,165,112,0.8)', w, h);
        drawLine3D([-0.32, ySurf - 0.30, 0], [0, ySurf - 0.30, 0], '#E86A33', 3.5, w, h);

        // Wellhead mast & corrugated waveguide launch collar
        drawCylinder3D(0, 0, ySurf - 0.38, ySurf, 0.11, isLight ? 'rgba(42,44,50,0.8)' : 'rgba(210,214,222,0.22)', isLight ? '#222' : 'rgba(245,245,245,0.5)', w, h);

        // Vitrified obsidian glass borehole wall (outer translucent shell)
        drawCylinder3D(0, 0, ySurf, depthY, 0.13, 'rgba(232,106,51,0.16)', 'rgba(232,106,51,0.5)', w, h);

        // Inner corrugated waveguide conduit
        drawCylinder3D(0, 0, ySurf - 0.30, depthY - 0.18, 0.055, 'rgba(111,156,235,0.28)', 'rgba(111,156,235,0.65)', w, h);

        // Coherent 95–170 GHz Millimeter-Wave Beam
        const pulse = 0.72 + 0.28 * Math.sin(state.time * 9);
        const beamW = (2.2 + state.beamMw * 1.8) * pulse;
        drawLine3D([0, ySurf - 0.28, 0], [0, depthY, 0], 'rgba(255, 198, 120, 0.92)', beamW, w, h);
        drawLine3D([0, ySurf - 0.28, 0], [0, depthY, 0], 'rgba(232, 106, 51, 0.55)', beamW * 2.4, w, h);

        // Basalt Vaporization & Melting Front Glow
        const tip = project(0, depthY, 0, w, h);
        const plumeR = (16 + state.beamMw * 12) * (0.88 + 0.12 * Math.sin(state.time * 12)) * state.zoom;
        const tipGlow = ctx.createRadialGradient(tip.x, tip.y, 2, tip.x, tip.y, plumeR * 1.9);
        tipGlow.addColorStop(0, 'rgba(255, 245, 220, 0.96)');
        tipGlow.addColorStop(0.32, 'rgba(255, 142, 83, 0.85)');
        tipGlow.addColorStop(0.7, 'rgba(232, 106, 51, 0.35)');
        tipGlow.addColorStop(1, 'rgba(232, 106, 51, 0)');
        ctx.fillStyle = tipGlow;
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, plumeR * 1.9, 0, Math.PI * 2);
        ctx.fill();

        // Rising rock-vapor & purge-gas particles in annulus
        vaporParticles.forEach((p) => {
          const prog = (p.phase + state.time * p.speed * (0.7 + state.beamMw * 0.35)) % 1;
          const py = depthY - prog * (depthY - ySurf);
          const ang = p.angle + state.time * 1.8;
          const px = Math.cos(ang) * p.radius;
          const pz = Math.sin(ang) * p.radius;
          const pt = project(px, py, pz, w, h);
          const alpha = (1 - prog) * 0.85;
          ctx.fillStyle = prog < 0.25
            ? `rgba(255, 210, 140, ${alpha})`
            : `rgba(232, 106, 51, ${alpha * 0.7})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, Math.max(1.2, 2.8 * (1 - prog * 0.5)), 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        // === MODE 2: CLOSED-LOOP GEOTHERMAL (AGS) + BINARY ORC PRODUCTION ===

        // Surface Binary ORC Station (left exchanger + center turbine + right air condenser)
        drawBox3D(
          0, ySurf - 0.14, 0, 1.38, 0.24, 0.42,
          {
            top: isLight ? '#383B44' : '#2C2E36',
            bottom: '#18191D',
            front: isLight ? '#282A31' : '#212228',
            back: '#191A20',
            left: '#23252C',
            right: '#343640'
          },
          isLight ? 'rgba(20,20,24,0.45)' : 'rgba(245,245,245,0.28)',
          w,
          h
        );

        // Glowing heat-exchanger accent strip on surface station
        drawLine3D([-0.78, ySurf - 0.08, 0], [-0.45, ySurf - 0.18, 0], '#6F9CEB', 3.2, w, h);
        drawLine3D([0.45, ySurf - 0.18, 0], [0.78, ySurf - 0.08, 0], '#FF8E53', 3.2, w, h);

        // Draw 3 multilateral sealed closed-loop heat exchanger pipes
        for (let b = 0; b < 3; b++) {
          const steps = 36;
          for (let s = 0; s < steps; s++) {
            const p0 = sampleClosedLoop(s / steps, b, depthY);
            const p1 = sampleClosedLoop((s + 1) / steps, b, depthY);
            const col = tempColor((p0.temp + p1.temp) * 0.5);
            drawLine3D([p0.x, p0.y, p0.z], [p1.x, p1.y, p1.z], col, b === 1 ? 3.8 : 2.5, w, h);
          }
        }

        // Animated thermosiphon working-fluid particles flowing through all 3 branches
        loopParticles.forEach((lp) => {
          const t = (lp.t + state.time * 0.19) % 1;
          const pos = sampleClosedLoop(t, lp.branch, depthY);
          const pt = project(pos.x, pos.y, pos.z, w, h);
          ctx.fillStyle = '#FFF5EB';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, lp.branch === 1 ? 3.1 : 2.2, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }

    // Animation loop
    let lastTs = 0;
    function tick(ts) {
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      state.time += dt;
      if (state.autoOrbit && !state.dragging) {
        state.yaw += dt * 0.24;
      }
      render();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    // Pointer orbit controls (mouse + touch)
    const onDown = (x, y) => {
      state.dragging = true;
      state.autoOrbit = false;
      state.lastX = x;
      state.lastY = y;
      canvas.style.cursor = 'grabbing';
    };
    const onMove = (x, y) => {
      if (!state.dragging) return;
      const dx = x - state.lastX;
      const dy = y - state.lastY;
      state.lastX = x;
      state.lastY = y;
      state.yaw += dx * 0.008;
      state.pitch = Math.max(-0.25, Math.min(1.15, state.pitch + dy * 0.006));
    };
    const onUp = () => {
      state.dragging = false;
      canvas.style.cursor = 'grab';
    };

    canvas.style.cursor = 'grab';
    canvas.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', onUp);

    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (state.dragging && e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    window.addEventListener('touchend', onUp);

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      state.zoom = Math.max(0.72, Math.min(1.65, state.zoom - e.deltaY * 0.0008));
    }, { passive: false });

    // Expose control API
    return {
      state,
      setMode(m) {
        state.mode = m;
      },
      setDepth(km) {
        state.depthKm = km;
      },
      setBeam(mw) {
        state.beamMw = mw;
      },
      setCamera(preset) {
        state.autoOrbit = false;
        if (preset === 'iso') {
          state.yaw = -0.62;
          state.pitch = 0.34;
          state.zoom = 1.0;
        } else if (preset === 'side') {
          state.yaw = 0.0;
          state.pitch = 0.08;
          state.zoom = 1.06;
        } else if (preset === 'top') {
          state.yaw = -0.35;
          state.pitch = 1.08;
          state.zoom = 1.02;
        } else if (preset === 'orbit') {
          state.autoOrbit = true;
        }
      }
    };
  }

  window.DeepEnergySim3D = { init: init3DSimulator };
})();
