/* Deep Energy — Realistic 60fps Physics FX Layer for the 5-Stage Continuous Panoramic World */
(function () {
  'use strict';

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function samplePolyline(pts, t) {
    if (pts.length < 2) return pts[0] || [0, 0];
    const segs = pts.length - 1;
    const scaled = Math.max(0, Math.min(0.9999, t)) * segs;
    const i = Math.floor(scaled);
    const f = scaled - i;
    return [
      lerp(pts[i][0], pts[i + 1][0], f),
      lerp(pts[i][1], pts[i + 1][1], f)
    ];
  }

  function samplePolylineByLength(pts, t) {
    if (pts.length < 2) return pts[0] || [0, 0];
    let total = 0;
    const lens = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1][0] - pts[i][0];
      const dy = pts[i + 1][1] - pts[i][1];
      const d = Math.hypot(dx, dy);
      lens.push(d);
      total += d;
    }
    if (total <= 0) return pts[0];
    let target = Math.max(0, Math.min(0.9999, t)) * total;
    for (let i = 0; i < lens.length; i++) {
      if (target <= lens[i] || i === lens.length - 1) {
        const f = lens[i] > 0 ? target / lens[i] : 0;
        return [
          lerp(pts[i][0], pts[i + 1][0], f),
          lerp(pts[i][1], pts[i + 1][1], f)
        ];
      }
      target -= lens[i];
    }
    return pts[pts.length - 1];
  }

  function thermalColor(t, alpha) {
    // Smooth physical thermal transition: cool cyan-blue (0) -> warm gold (0.55) -> incandescent orange (1)
    let r, g, b;
    if (t < 0.5) {
      const k = t * 2;
      r = Math.round(lerp(56, 245, k));
      g = Math.round(lerp(189, 178, k));
      b = Math.round(lerp(248, 66, k));
    } else {
      const k = (t - 0.5) * 2;
      r = Math.round(lerp(245, 255, k));
      g = Math.round(lerp(178, 108, k));
      b = Math.round(lerp(66, 36, k));
    }
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function drawGlowingDot(ctx, x, y, radius, color, coreColor) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.6);
    grad.addColorStop(0, coreColor || 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.35, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawStage0(ctx, w, h, time) {
    // Stage 1: 1 MW Gyrotron 170 GHz beam in waveguide + 1,800 °C basalt vaporization plasma + sparks + purge gas
    const beamH = [[0.515, 0.268], [0.648, 0.285]];
    const beamV = [[0.678, 0.41], [0.678, 0.77]];

    // Pulsing horizontal millimeter-wave energy packets inside waveguide
    for (let i = 0; i < 4; i++) {
      const t = (time * 0.72 + i / 4) % 1;
      const [px, py] = samplePolyline(beamH, t);
      drawGlowingDot(ctx, px * w, py * h, 4.2, 'rgba(255, 140, 56, 0.78)', 'rgba(255, 242, 210, 0.92)');
    }

    // Vertical millimeter-wave beam downhole
    const beamPulse = 0.55 + 0.25 * Math.sin(time * 9.5);
    ctx.save();
    const beamGrad = ctx.createLinearGradient(0.678 * w, 0.42 * h, 0.678 * w, 0.80 * h);
    beamGrad.addColorStop(0, 'rgba(255, 160, 70, 0.0)');
    beamGrad.addColorStop(0.55, `rgba(255, 148, 58, ${0.24 * beamPulse})`);
    beamGrad.addColorStop(1, `rgba(255, 224, 150, ${0.72 * beamPulse})`);
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = Math.max(2.5, w * 0.0045);
    ctx.beginPath();
    ctx.moveTo(beamV[0][0] * w, beamV[0][1] * h);
    ctx.lineTo(beamV[1][0] * w, beamV[1][1] * h);
    ctx.stroke();
    ctx.restore();

    for (let i = 0; i < 5; i++) {
      const t = (time * 0.95 + i / 5) % 1;
      const [px, py] = samplePolyline(beamV, t);
      drawGlowingDot(ctx, px * w, py * h, 3.8, 'rgba(255, 165, 68, 0.85)', 'rgba(255, 248, 225, 0.95)');
    }

    // 1,800 °C basalt vaporization plasma core glow
    const cx = 0.679 * w;
    const cy = 0.805 * h;
    const flicker = 0.88 + 0.12 * Math.sin(time * 14.3) + 0.08 * Math.cos(time * 23.1);
    const plasmaR = w * 0.048 * flicker;
    const pGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, plasmaR);
    pGrad.addColorStop(0, 'rgba(255, 252, 232, 0.88)');
    pGrad.addColorStop(0.28, 'rgba(255, 156, 48, 0.62)');
    pGrad.addColorStop(0.65, 'rgba(232, 74, 24, 0.25)');
    pGrad.addColorStop(1, 'rgba(232, 74, 24, 0)');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, plasmaR, 0, Math.PI * 2);
    ctx.fill();

    // Rising incandescent basalt sparks & purge-gas vapor wisps up the borehole annulus
    for (let i = 0; i < 14; i++) {
      const seed = i * 1.731;
      const life = (time * (0.48 + (i % 4) * 0.11) + seed) % 1;
      const sx = cx + Math.sin(seed * 7 + life * 8) * (w * 0.015 * (0.4 + life));
      const sy = cy - life * (h * 0.26);
      const alpha = Math.sin(life * Math.PI) * 0.85;
      if (i % 3 === 0) {
        // Subtle purge-gas rock vapor plume
        ctx.fillStyle = `rgba(255, 196, 138, ${alpha * 0.16})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 3 + life * 7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawGlowingDot(ctx, sx, sy, 1.8 * (1 - life * 0.5), `rgba(255, 146, 42, ${alpha})`, `rgba(255, 245, 200, ${alpha})`);
      }
    }

    // Subtle internal Gyrotron cavity glow inside the mobile container
    const gx = 0.438 * w;
    const gy = 0.245 * h;
    const gPulse = 0.25 + 0.14 * Math.sin(time * 5.2);
    drawGlowingDot(ctx, gx, gy, 7, `rgba(242, 120, 48, ${gPulse})`, `rgba(255, 210, 140, ${gPulse})`);
  }

  function drawStage1(ctx, w, h, time) {
    // Stage 2: Closed-Loop Multilateral Wellbore — cool blue descending left, warming across 3 basalt loops, hot orange rising right
    const loops = [
      [[0.366, 0.30], [0.366, 0.61], [0.405, 0.672], [0.515, 0.662], [0.630, 0.630], [0.668, 0.560], [0.672, 0.27]],
      [[0.366, 0.30], [0.366, 0.66], [0.408, 0.725], [0.520, 0.712], [0.638, 0.678], [0.672, 0.605], [0.672, 0.27]],
      [[0.366, 0.30], [0.366, 0.71], [0.412, 0.778], [0.525, 0.762], [0.646, 0.725], [0.675, 0.650], [0.672, 0.27]]
    ];

    loops.forEach((pts, li) => {
      const count = 9;
      for (let i = 0; i < count; i++) {
        const t = (time * 0.18 + i / count + li * 0.11) % 1;
        const [px, py] = samplePolyline(pts, t);
        // Smooth thermal shift from 0 (blue) on descent -> 1 (hot orange) on ascent
        const heat = Math.max(0, Math.min(1, (t - 0.22) / 0.52));
        const col = thermalColor(heat, 0.82);
        const core = heat < 0.4 ? 'rgba(220, 248, 255, 0.95)' : 'rgba(255, 244, 210, 0.95)';
        drawGlowingDot(ctx, px * w, py * h, 3.4, col, core);
      }
    });

    // Subtle surface pipe flow (blue in left, orange out right)
    const intake = [[0.275, 0.21], [0.352, 0.195]];
    const outlet = [[0.688, 0.150], [0.745, 0.160]];
    for (let i = 0; i < 2; i++) {
      const t = (time * 0.5 + i * 0.5) % 1;
      const [ix, iy] = samplePolyline(intake, t);
      drawGlowingDot(ctx, ix * w, iy * h, 3.0, 'rgba(56, 189, 248, 0.75)', 'rgba(230, 250, 255, 0.9)');
      const [ox, oy] = samplePolyline(outlet, t);
      drawGlowingDot(ctx, ox * w, oy * h, 3.2, 'rgba(255, 128, 42, 0.8)', 'rgba(255, 242, 210, 0.9)');
    }
  }

  function drawStage2(ctx, w, h, time) {
    // Stage 3: Photorealistic 3-Loop Thermosiphon Circulation + Surface Air-Cooled Binary ORC Module (lifecycle-3-thermosiphon.jpg)
    const loops = [
      [[0.366, 0.28], [0.366, 0.61], [0.405, 0.672], [0.515, 0.662], [0.630, 0.630], [0.668, 0.560], [0.672, 0.25]],
      [[0.366, 0.28], [0.366, 0.66], [0.408, 0.725], [0.520, 0.712], [0.638, 0.678], [0.672, 0.605], [0.672, 0.25]],
      [[0.366, 0.28], [0.366, 0.71], [0.412, 0.778], [0.525, 0.762], [0.646, 0.725], [0.675, 0.650], [0.672, 0.25]]
    ];

    loops.forEach((pts, li) => {
      const count = 9;
      for (let i = 0; i < count; i++) {
        const t = (time * 0.20 + i / count + li * 0.11) % 1;
        const [px, py] = samplePolylineByLength(pts, t);
        const heat = Math.max(0, Math.min(1, (t - 0.26) / 0.44));
        const col = thermalColor(heat, 0.85);
        const core = heat < 0.4 ? 'rgba(220, 248, 255, 0.96)' : 'rgba(255, 244, 210, 0.96)';
        drawGlowingDot(ctx, px * w, py * h, 3.4, col, core);
      }
    });

    // Surface ORC hot supply pipe (right wellhead -> overhead steel bridge -> copper heat exchanger)
    const hotSurface = [[0.672, 0.165], [0.625, 0.155], [0.610, 0.118], [0.535, 0.130], [0.538, 0.185]];
    for (let i = 0; i < 4; i++) {
      const t = (time * 0.45 + i / 4) % 1;
      const [hx, hy] = samplePolylineByLength(hotSurface, t);
      drawGlowingDot(ctx, hx * w, hy * h, 3.0, 'rgba(255, 134, 46, 0.84)', 'rgba(255, 244, 215, 0.95)');
    }

    // Surface cool condensate return pipe (air condenser -> left cold wellhead)
    const coldSurface = [[0.515, 0.218], [0.425, 0.225], [0.412, 0.192], [0.372, 0.198]];
    for (let i = 0; i < 4; i++) {
      const t = (time * 0.45 + i / 4) % 1;
      const [cx, cy] = samplePolylineByLength(coldSurface, t);
      drawGlowingDot(ctx, cx * w, cy * h, 2.9, 'rgba(56, 189, 248, 0.82)', 'rgba(225, 248, 255, 0.94)');
    }

    // Copper heat exchanger thermal shimmer
    const orcPulse = 0.26 + 0.12 * Math.sin(time * 4.2);
    drawGlowingDot(ctx, 0.542 * w, 0.190 * h, 7.0, `rgba(245, 148, 62, ${orcPulse})`, `rgba(255, 232, 185, ${orcPulse * 0.7})`);

    // Spinning dual air-cooled condenser fans on top of the surface ORC module
    const fans = [[0.452, 0.138], [0.484, 0.134]];
    fans.forEach(([fx, fy], idx) => {
      ctx.save();
      ctx.translate(fx * w, fy * h);
      ctx.scale(1, 0.46);
      ctx.rotate(time * 8.2 + idx * 1.1);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.46)';
      ctx.lineWidth = 1.6;
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(w * 0.013, 0);
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function drawStage3(ctx, w, h, time) {
    // Stage 4: Binary ORC Surface Plant — Heat Exchanger, Vaporizer rising steam, Radial Turbine spin, Generator pulse, Air Condenser fans
    // 1. Heat exchanger copper warmth
    drawGlowingDot(ctx, 0.215 * w, 0.545 * h, 10 + 2 * Math.sin(time * 3.2), 'rgba(242, 120, 48, 0.34)', 'rgba(255, 210, 150, 0.18)');

    // 2. Organic Vaporizer rising vapor bubbles
    for (let i = 0; i < 10; i++) {
      const life = (time * 0.42 + i / 10) % 1;
      const vx = (0.356 + Math.sin(i * 3.1 + life * 6) * 0.011) * w;
      const vy = (0.58 - life * 0.23) * h;
      const a = Math.sin(life * Math.PI) * 0.55;
      ctx.fillStyle = `rgba(255, 226, 175, ${a})`;
      ctx.beginPath();
      ctx.arc(vx, vy, 2.2 + life * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Radial ORC Turbine spinning blades shimmer
    const tx = 0.522 * w;
    const ty = 0.495 * h;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(time * 5.2);
    for (let b = 0; b < 6; b++) {
      ctx.rotate(Math.PI / 3);
      ctx.strokeStyle = 'rgba(255, 220, 165, 0.34)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(3, 0);
      ctx.lineTo(w * 0.022, 0);
      ctx.stroke();
    }
    ctx.restore();
    drawGlowingDot(ctx, tx, ty, 5.5, 'rgba(242, 138, 56, 0.45)', 'rgba(255, 240, 210, 0.7)');

    // 4. Generator electromagnetic glow
    const genPulse = 0.26 + 0.14 * Math.sin(time * 7.5);
    drawGlowingDot(ctx, 0.672 * w, 0.448 * h, 9, `rgba(96, 195, 255, ${genPulse})`, `rgba(220, 248, 255, ${genPulse})`);

    // 5. Air-Cooled Condenser spinning fans & subtle upward airflow
    const fans = [[0.812, 0.245], [0.875, 0.285]];
    fans.forEach(([fx, fy], idx) => {
      const cx = fx * w;
      const cy = fy * h;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 0.48); // isometric ellipse perspective
      ctx.rotate(time * 7.8 + idx * 1.1);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
      ctx.lineWidth = 2;
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(w * 0.022, 0);
        ctx.stroke();
      }
      ctx.restore();
    });

    // 6. Cool condensate return pipe flow (blue pipe along front bottom)
    const retPipe = [[0.89, 0.51], [0.68, 0.615], [0.475, 0.712], [0.428, 0.665]];
    for (let i = 0; i < 5; i++) {
      const t = (time * 0.28 + i / 5) % 1;
      const [rx, ry] = samplePolylineByLength(retPipe, t);
      drawGlowingDot(ctx, rx * w, ry * h, 2.8, 'rgba(56, 189, 248, 0.75)', 'rgba(224, 248, 255, 0.9)');
    }
  }

  function drawStage4(ctx, w, h, time) {
    // Stage 5: 24/7 Clean Delivery — underground glowing loops, thermal heat pipe to industry, power lines to AI Data Center
    // 1. Underground closed-loop coils warm pulse
    for (let c = 0; c < 4; c++) {
      const px = (0.175 + c * 0.022) * w;
      const py = (0.59 + c * 0.014) * h;
      const p = 0.45 + 0.35 * Math.sin(time * 3.8 + c * 0.8);
      drawGlowingDot(ctx, px, py, 4.5, `rgba(255, 128, 42, ${p})`, `rgba(255, 236, 195, ${p})`);
    }

    // 2. Insulated thermal heat pipeline -> Industrial Heat & Desalination
    const heatPipe = [[0.355, 0.505], [0.488, 0.422], [0.608, 0.488]];
    for (let i = 0; i < 6; i++) {
      const t = (time * 0.35 + i / 6) % 1;
      const [px, py] = samplePolyline(heatPipe, t);
      drawGlowingDot(ctx, px * w, py * h, 3.4, 'rgba(255, 138, 48, 0.84)', 'rgba(255, 246, 215, 0.96)');
    }

    // 3. Clean 24/7 electricity packets along high-voltage transmission lines -> AI Data Center
    const powerLine = [[0.372, 0.255], [0.502, 0.165], [0.595, 0.295]];
    for (let i = 0; i < 5; i++) {
      const t = (time * 0.48 + i / 5) % 1;
      const [px, py] = samplePolyline(powerLine, t);
      drawGlowingDot(ctx, px * w, py * h, 3.2, 'rgba(56, 214, 255, 0.85)', 'rgba(235, 252, 255, 0.98)');
    }

    // 4. Subtle AI Data Center active glow
    const dcPulse = 0.22 + 0.12 * Math.sin(time * 3.0);
    drawGlowingDot(ctx, 0.585 * w, 0.345 * h, 11, `rgba(56, 214, 255, ${dcPulse})`, `rgba(220, 250, 255, ${dcPulse * 0.7})`);
  }

  const RENDERERS = [drawStage0, drawStage1, drawStage2, drawStage3, drawStage4];

  window.DeepEnergyPanoFX = function createPanoWorldFX(canvases, getActiveStage) {
    if (!canvases || !canvases.length) return null;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return null;
    }

    let rafId = null;
    let isVisible = true;
    const start = performance.now();

    function resizeAll() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvases.forEach((cv) => {
        const rect = cv.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const targetW = Math.round(rect.width * dpr);
          const targetH = Math.round(rect.height * dpr);
          if (cv.width !== targetW || cv.height !== targetH) {
            cv.width = targetW;
            cv.height = targetH;
          }
        }
      });
    }

    function frame(now) {
      rafId = requestAnimationFrame(frame);
      if (!isVisible) return;
      const time = (now - start) / 1000;
      const active = typeof getActiveStage === 'function' ? getActiveStage() : 0;

      canvases.forEach((cv, idx) => {
        // Render active panel + immediate neighbors so smooth pans across seams stay alive!
        if (Math.abs(idx - active) > 1) return;
        const ctx = cv.getContext('2d');
        if (!ctx || !cv.width || !cv.height) return;
        ctx.clearRect(0, 0, cv.width, cv.height);
        const fn = RENDERERS[idx];
        if (fn) fn(ctx, cv.width, cv.height, time);
      });
    }

    const host = canvases[0].closest('.pano-viewport');
    if (host && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        isVisible = entries[0] ? entries[0].isIntersecting : true;
      }, { threshold: 0.05 });
      io.observe(host);
    }

    window.addEventListener('resize', resizeAll);
    resizeAll();
    rafId = requestAnimationFrame(frame);

    return {
      resize: resizeAll,
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resizeAll);
      }
    };
  };
})();
