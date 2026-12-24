(() => {
  'use strict';

  /**
   * Deep Energy — Interactive 2.5D Panoramic Geothermal Lifecycle
   * Continuous multi-plane 2.5D parallax panorama spanning all 5 lifecycle stages:
   * 1) Gyrotron Basalt Drilling -> 2) Multilateral Loop -> 3) Thermosiphon Circulation
   * -> 4) Binary ORC Power Plant -> 5) 24/7 Clean Grid, AI Data Center & Industrial Heat.
   * Supports drag-to-pan, scrubber slider, zoom, 2.5D parallax depth control,
   * Daylight/Twilight lighting toggle, and guided panoramic tour.
   */

  function initPanorama25D(canvasId, onStageChange) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const WORLD_W = 2600;
    const WORLD_H = 620;

    const state = {
      pan: 0.0,         // 0..1 across panorama
      targetPan: 0.0,
      zoom: 1.0,        // 1.0..1.7
      depth25d: 0.75,   // 0..1 parallax intensity
      lighting: 'day',  // 'day' | 'twilight'
      playing: false,
      mouseX: 0,        // -0.5..0.5
      mouseY: 0,        // -0.5..0.5
      dragging: false,
      dragStartX: 0,
      dragStartPan: 0,
      time: 0,
      lastStage: -1
    };

    const fluidDots = Array.from({ length: 34 }, (_, i) => i / 34);
    const vaporDots = Array.from({ length: 24 }, (_, i) => ({
      phase: i / 24,
      offset: (Math.random() - 0.5) * 18,
      speed: 0.35 + Math.random() * 0.25
    }));
    const powerPulses = Array.from({ length: 14 }, (_, i) => i / 14);

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function getStageIndex(pan) {
      if (pan < 0.20) return 0;
      if (pan < 0.42) return 1;
      if (pan < 0.62) return 2;
      if (pan < 0.82) return 3;
      return 4;
    }

    function drawRoundedRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function render() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const vw = Math.max(320, Math.floor(rect.width));
      const vh = Math.max(300, Math.floor(rect.height));
      if (canvas.width !== vw * dpr || canvas.height !== vh * dpr) {
        canvas.width = vw * dpr;
        canvas.height = vh * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isDay = state.lighting === 'day';
      const scaleY = (vh / WORLD_H) * state.zoom;
      const visibleWorldW = vw / scaleY;
      const maxScrollX = Math.max(0, WORLD_W - visibleWorldW);
      const camX = state.pan * maxScrollX;
      const camY = ((state.zoom - 1) * WORLD_H * 0.24) + state.mouseY * 26 * state.depth25d;

      const px = (worldX, planeFactor) => {
        const parallaxShift = state.mouseX * 48 * state.depth25d * planeFactor;
        return (worldX - camX * planeFactor) * scaleY + parallaxShift;
      };
      const py = (worldY, planeFactor) => {
        const pY = state.mouseY * 20 * state.depth25d * (planeFactor - 0.5);
        return (worldY - camY) * scaleY + pY;
      };

      const groundY = 235;

      // =====================================================
      // PLANE 0: LUMINOUS SKY & ATMOSPHERE (0.15x Parallax)
      // =====================================================
      const skyH = py(groundY + 12, 1.0);
      const skyGrad = ctx.createLinearGradient(0, 0, 0, Math.max(120, skyH));
      if (isDay) {
        skyGrad.addColorStop(0, '#1B344E');
        skyGrad.addColorStop(0.52, '#3D6889');
        skyGrad.addColorStop(0.84, '#A6C0CE');
        skyGrad.addColorStop(1, '#E8C59E');
      } else {
        skyGrad.addColorStop(0, '#0F1724');
        skyGrad.addColorStop(0.55, '#1F3147');
        skyGrad.addColorStop(0.88, '#4E4148');
        skyGrad.addColorStop(1, '#A66241');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, vw, vh);

      // Soft sun / horizon glow
      const sunX = px(1380, 0.2);
      const sunY = py(125, 0.25);
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 220 * scaleY);
      sunGlow.addColorStop(0, isDay ? 'rgba(255, 244, 214, 0.78)' : 'rgba(255, 178, 118, 0.48)');
      sunGlow.addColorStop(0.45, isDay ? 'rgba(248, 206, 152, 0.28)' : 'rgba(232, 106, 51, 0.18)');
      sunGlow.addColorStop(1, 'rgba(232, 106, 51, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, vw, Math.max(160, skyH + 30));

      // =====================================================
      // PLANE 1: FAR VOLCANIC MOUNTAIN RIDGE (0.35x Parallax)
      // =====================================================
      const farPeaks = [
        [0, 220], [180, 145], [370, 175], [560, 115], [780, 168],
        [1020, 125], [1260, 162], [1500, 110], [1740, 155],
        [1980, 128], [2220, 160], [2440, 132], [2700, 220]
      ];
      ctx.beginPath();
      ctx.moveTo(px(-100, 0.35), py(groundY + 15, 1.0));
      farPeaks.forEach(([x, y]) => ctx.lineTo(px(x, 0.35), py(y, 0.6)));
      ctx.lineTo(px(2800, 0.35), py(groundY + 15, 1.0));
      ctx.closePath();
      ctx.fillStyle = isDay ? '#4B6478' : '#253242';
      ctx.fill();

      // =====================================================
      // PLANE 2: MIDGROUND BASALT RIDGES (0.62x Parallax)
      // =====================================================
      const midPeaks = [
        [-80, 240], [120, 190], [320, 208], [520, 175], [760, 205],
        [980, 185], [1240, 212], [1480, 180], [1720, 206],
        [1960, 184], [2200, 202], [2480, 178], [2750, 240]
      ];
      ctx.beginPath();
      ctx.moveTo(px(-100, 0.62), py(groundY + 15, 1.0));
      midPeaks.forEach(([x, y]) => ctx.lineTo(px(x, 0.62), py(y, 0.8)));
      ctx.lineTo(px(2800, 0.62), py(groundY + 15, 1.0));
      ctx.closePath();
      ctx.fillStyle = isDay ? '#354451' : '#1B232D';
      ctx.fill();

      // =====================================================
      // PLANE 3: EARTH CRUST GEOLOGICAL STRATA (1.0x Main Plane)
      // =====================================================
      ctx.save();
      ctx.translate(-camX * scaleY + state.mouseX * 48 * state.depth25d, -camY * scaleY + state.mouseY * 10 * state.depth25d);
      ctx.scale(scaleY, scaleY);

      // Stratum 1: Topsoil & Sedimentary Basin (0 - 1.5 km)
      const s1Grad = ctx.createLinearGradient(0, groundY, 0, 325);
      s1Grad.addColorStop(0, isDay ? '#5E5850' : '#3C3936');
      s1Grad.addColorStop(1, isDay ? '#48494F' : '#2E3036');
      ctx.fillStyle = s1Grad;
      ctx.fillRect(0, groundY, WORLD_W, 90);

      // Freshwater Aquifer band (protected cyan-slate seam)
      ctx.fillStyle = isDay ? 'rgba(111, 172, 224, 0.22)' : 'rgba(111, 172, 224, 0.16)';
      ctx.fillRect(0, 270, WORLD_W, 22);

      // Stratum 2: Dense Crystalline Basalt Crust (1.5 - 4.0 km)
      const s2Grad = ctx.createLinearGradient(0, 325, 0, 465);
      s2Grad.addColorStop(0, isDay ? '#3C3E46' : '#262830');
      s2Grad.addColorStop(1, isDay ? '#4F3830' : '#36241E');
      ctx.fillStyle = s2Grad;
      ctx.fillRect(0, 325, WORLD_W, 140);

      // Stratum 3: Deep Conductive Hot Rock & Superhot Zone (4.0 - 6.5+ km)
      const s3Grad = ctx.createLinearGradient(0, 465, 0, WORLD_H);
      s3Grad.addColorStop(0, isDay ? '#6C3620' : '#532615');
      s3Grad.addColorStop(0.55, '#A8421B');
      s3Grad.addColorStop(1, '#E86A33');
      ctx.fillStyle = s3Grad;
      ctx.fillRect(0, 465, WORLD_W, WORLD_H - 465);

      // Subtle geological strata contour lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.2;
      [groundY, 325, 465, 545].forEach((y, i) => {
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= WORLD_W; x += 130) {
          const wave = i === 0 ? 0 : Math.sin(x * 0.004 + i) * 5;
          ctx.lineTo(x, y + wave);
        }
        ctx.stroke();
      });

      // Surface ground highlight edge
      ctx.fillStyle = isDay ? '#78736A' : '#4A4947';
      ctx.fillRect(0, groundY - 4, WORLD_W, 7);

      // =====================================================
      // ZONE 1 (x: 80..480): GYROTRON BASALT DRILLING
      // =====================================================
      // Surface Gyrotron unit & cryostat container
      ctx.fillStyle = isDay ? '#DDE2E8' : '#2E323A';
      ctx.strokeStyle = isDay ? '#2A3440' : '#8A94A3';
      ctx.lineWidth = 2;
      drawRoundedRect(120, groundY - 62, 118, 58, 4);
      ctx.fill();
      ctx.stroke();

      // Superconducting magnet coil detail on Gyrotron
      ctx.fillStyle = '#E86A33';
      ctx.fillRect(142, groundY - 76, 46, 16);
      ctx.fillStyle = isDay ? '#2B3A4A' : '#4D5C6E';
      ctx.fillRect(198, groundY - 50, 28, 34);

      // Horizontal waveguide bridge to wellhead
      ctx.strokeStyle = '#FF9C5E';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(238, groundY - 44);
      ctx.lineTo(318, groundY - 44);
      ctx.lineTo(318, groundY - 12);
      ctx.stroke();

      // Wellhead Derrick / Waveguide Mast
      ctx.fillStyle = isDay ? '#C8D0D8' : '#3A404A';
      ctx.fillRect(300, groundY - 78, 36, 74);
      ctx.strokeRect(300, groundY - 78, 36, 74);

      // Vitrified glass-lined borehole (down to 4.5 km = y 505)
      ctx.fillStyle = 'rgba(232, 106, 51, 0.25)';
      ctx.fillRect(304, groundY, 28, 270);
      ctx.strokeStyle = '#E86A33';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(304, groundY, 28, 270);

      // Corrugated waveguide inside borehole
      ctx.fillStyle = 'rgba(111, 156, 235, 0.35)';
      ctx.fillRect(312, groundY - 12, 12, 240);

      // Animated 170 GHz Millimeter-Wave Beam
      const beamPulse = 0.78 + 0.22 * Math.sin(state.time * 10);
      ctx.strokeStyle = `rgba(255, 224, 156, ${beamPulse})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(318, groundY - 10);
      ctx.lineTo(318, 505);
      ctx.stroke();

      // Basalt vaporization plasma glow at tip
      const vapGlow = ctx.createRadialGradient(318, 505, 4, 318, 505, 44 * beamPulse);
      vapGlow.addColorStop(0, '#FFF8E6');
      vapGlow.addColorStop(0.35, 'rgba(255, 150, 74, 0.9)');
      vapGlow.addColorStop(1, 'rgba(232, 106, 51, 0)');
      ctx.fillStyle = vapGlow;
      ctx.beginPath();
      ctx.arc(318, 505, 44 * beamPulse, 0, Math.PI * 2);
      ctx.fill();

      // Rising vapor/purge particles
      vaporDots.forEach((v) => {
        const t = (v.phase + state.time * v.speed) % 1;
        const vy = 500 - t * 255;
        ctx.fillStyle = `rgba(255, 200, 130, ${(1 - t) * 0.85})`;
        ctx.beginPath();
        ctx.arc(318 + v.offset * (0.4 + t * 0.6), vy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // =====================================================
      // ZONE 2 & 3 (x: 560..1460): MULTILATERAL CLOSED-LOOP & THERMOSIPHON
      // =====================================================
      const loopInX = 720;
      const loopOutX = 1360;
      const branchYs = [475, 512, 548];

      // Multi-casing aquifer protection sleeves
      ctx.strokeStyle = isDay ? '#C5CED6' : '#8A94A0';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(loopInX, groundY);
      ctx.lineTo(loopInX, 310);
      ctx.moveTo(loopOutX, groundY);
      ctx.lineTo(loopOutX, 310);
      ctx.stroke();

      // Draw 3 multilateral sealed heat-exchange branches
      branchYs.forEach((by, bi) => {
        const grad = ctx.createLinearGradient(loopInX, groundY, loopOutX, by);
        grad.addColorStop(0, '#5FA3F5');
        grad.addColorStop(0.45, '#8A97E0');
        grad.addColorStop(0.68, '#E86A33');
        grad.addColorStop(1, '#FFB169');

        ctx.strokeStyle = grad;
        ctx.lineWidth = bi === 1 ? 8 : 5.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(loopInX, groundY);
        ctx.lineTo(loopInX, by - 26);
        ctx.quadraticCurveTo(loopInX, by, loopInX + 34, by);
        ctx.lineTo(loopOutX - 34, by);
        ctx.quadraticCurveTo(loopOutX, by, loopOutX, by - 26);
        ctx.lineTo(loopOutX, groundY);
        ctx.stroke();
      });

      // Animated thermosiphon fluid particles flowing through all 3 branches
      fluidDots.forEach((baseT, idx) => {
        const branchIdx = idx % 3;
        const by = branchYs[branchIdx];
        const t = (baseT + state.time * 0.14) % 1;
        let fx, fy;
        if (t < 0.28) {
          const u = t / 0.28;
          fx = loopInX;
          fy = lerp(groundY, by, u);
        } else if (t < 0.72) {
          const u = (t - 0.28) / 0.44;
          fx = lerp(loopInX, loopOutX, u);
          fy = by;
        } else {
          const u = (t - 0.72) / 0.28;
          fx = loopOutX;
          fy = lerp(by, groundY, u);
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(fx, fy, branchIdx === 1 ? 3.8 : 2.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Wellhead manifolds at surface
      [loopInX, loopOutX].forEach((wx, i) => {
        ctx.fillStyle = i === 0 ? '#5FA3F5' : '#E86A33';
        drawRoundedRect(wx - 18, groundY - 30, 36, 26, 3);
        ctx.fill();
      });

      // Surface insulated manifold pipe connecting Production Well -> ORC Station
      ctx.strokeStyle = '#FF9C5E';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(loopOutX, groundY - 22);
      ctx.lineTo(1545, groundY - 22);
      ctx.stroke();

      // Surface cooled return pipe from ORC Station -> Injection Well
      ctx.strokeStyle = '#5FA3F5';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(1895, groundY - 14);
      ctx.lineTo(1895, groundY - 6);
      ctx.lineTo(loopInX, groundY - 6);
      ctx.stroke();

      // =====================================================
      // ZONE 4 (x: 1520..1980): BINARY ORC POWER STATION CUTAWAY
      // =====================================================
      // Architectural plant enclosure frame (bright cutaway)
      ctx.fillStyle = isDay ? 'rgba(236, 240, 245, 0.92)' : 'rgba(34, 38, 46, 0.92)';
      ctx.strokeStyle = isDay ? '#2B3644' : '#7D8794';
      ctx.lineWidth = 2.2;
      drawRoundedRect(1525, groundY - 122, 430, 118, 5);
      ctx.fill();
      ctx.stroke();

      // 4a. Primary Heat Exchanger
      ctx.fillStyle = '#E86A33';
      drawRoundedRect(1548, groundY - 66, 78, 36, 12);
      ctx.fill();
      ctx.strokeStyle = '#FFF0E2';
      ctx.lineWidth = 1.6;
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.moveTo(1558, groundY - 58 + k * 7);
        ctx.lineTo(1616, groundY - 58 + k * 7);
        ctx.stroke();
      }

      // 4b. Organic Fluid Vaporizer Column
      ctx.fillStyle = isDay ? '#54667A' : '#435162';
      drawRoundedRect(1646, groundY - 104, 42, 82, 14);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 160, 88, 0.72)';
      ctx.fillRect(1653, groundY - 90, 28, 48);

      // 4c. Animated Spinning Radial ORC Turbine
      const turbX = 1738, turbY = groundY - 62;
      ctx.fillStyle = isDay ? '#2F3B48' : '#1E242D';
      ctx.beginPath();
      ctx.arc(turbX, turbY, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FF9C5E';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Rotating impeller blades
      ctx.save();
      ctx.translate(turbX, turbY);
      ctx.rotate(state.time * 4.2);
      ctx.strokeStyle = '#E4ECF5';
      ctx.lineWidth = 2.4;
      for (let b = 0; b < 8; b++) {
        const ang = (b / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * 21, Math.sin(ang) * 21);
        ctx.stroke();
      }
      ctx.restore();

      // 4d. Synchronous Generator (copper windings)
      ctx.fillStyle = '#B86A3A';
      drawRoundedRect(1782, groundY - 82, 62, 42, 4);
      ctx.fill();
      ctx.strokeStyle = '#2B3440';
      ctx.strokeRect(1782, groundY - 82, 62, 42);

      // 4e. Air-Cooled Condenser Bank (animated fans, zero water)
      ctx.fillStyle = isDay ? '#6B7E91' : '#3C4856';
      drawRoundedRect(1862, groundY - 98, 76, 74, 3);
      ctx.fill();
      [1881, 1919].forEach((fx) => {
        ctx.save();
        ctx.translate(fx, groundY - 102);
        ctx.strokeStyle = '#DCE8F5';
        ctx.lineWidth = 2.2;
        const wFan = Math.cos(state.time * 6) * 14;
        ctx.beginPath();
        ctx.moveTo(-wFan, 0);
        ctx.lineTo(wFan, 0);
        ctx.stroke();
        ctx.restore();
      });

      // =====================================================
      // ZONE 5 (x: 2040..2540): 24/7 CLEAN DELIVERY — AI DATA CENTER & GRID
      // =====================================================
      // Transmission tower & power lines
      const drawTower = (tx) => {
        ctx.strokeStyle = isDay ? '#2B3642' : '#7D8894';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx - 14, groundY);
        ctx.lineTo(tx, groundY - 104);
        ctx.lineTo(tx + 14, groundY);
        ctx.moveTo(tx - 22, groundY - 82);
        ctx.lineTo(tx + 22, groundY - 82);
        ctx.moveTo(tx - 18, groundY - 58);
        ctx.lineTo(tx + 18, groundY - 58);
        ctx.stroke();
      };
      drawTower(2040);
      drawTower(2190);

      // Power cable arcs with animated clean energy pulses
      ctx.strokeStyle = isDay ? 'rgba(40, 56, 74, 0.7)' : 'rgba(210, 224, 240, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(1955, groundY - 76);
      ctx.quadraticCurveTo(1998, groundY - 62, 2040, groundY - 82);
      ctx.quadraticCurveTo(2115, groundY - 60, 2190, groundY - 82);
      ctx.quadraticCurveTo(2235, groundY - 65, 2280, groundY - 72);
      ctx.stroke();

      powerPulses.forEach((p) => {
        const t = (p + state.time * 0.25) % 1;
        const pxPulse = lerp(1955, 2280, t);
        const pyPulse = groundY - 76 + Math.sin(t * Math.PI * 3) * 8;
        ctx.fillStyle = '#FFB46E';
        ctx.beginPath();
        ctx.arc(pxPulse, pyPulse, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Modern AI Data Center Campus
      ctx.fillStyle = isDay ? '#E4E9EE' : '#252B34';
      ctx.strokeStyle = isDay ? '#2B3644' : '#788496';
      ctx.lineWidth = 2;
      drawRoundedRect(2275, groundY - 88, 138, 84, 3);
      ctx.fill();
      ctx.stroke();
      // Illuminated compute bays
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          ctx.fillStyle = (c + r) % 2 === 0 ? '#6F9CEB' : '#E86A33';
          ctx.fillRect(2290 + c * 19, groundY - 72 + r * 20, 12, 10);
        }
      }

      // Clean Industrial / City District Silhouette
      ctx.fillStyle = isDay ? '#CBD5E0' : '#2E3642';
      drawRoundedRect(2432, groundY - 118, 44, 114, 2);
      ctx.fill();
      drawRoundedRect(2486, groundY - 78, 56, 74, 2);
      ctx.fill();
      ctx.fillStyle = '#FFBE7B';
      for (let row = 0; row < 5; row++) {
        ctx.fillRect(2442, groundY - 106 + row * 18, 24, 6);
      }

      // =====================================================
      // CLEAN SUBSURFACE DEPTH MARKERS (LTR-isolated)
      // =====================================================
      ctx.direction = 'ltr';
      ctx.font = '600 12px "Bai Jamjuree", sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      [30, 620, 1460, 2060].forEach((mx) => {
        ctx.fillText('0 km · 20 °C', mx, groundY + 18);
        ctx.fillText('2 km · 110 °C', mx, 344);
        ctx.fillText('4 km · 220 °C', mx, 484);
        ctx.fillText('6 km · 340+ °C', mx, 578);
      });

      ctx.restore();

      // =====================================================
      // PLANE 4: FOREGROUND 2.5D PARALLAX SILHOUETTE ROCKS (1.22x)
      // =====================================================
      const fgRocks = [
        { x: 60, w: 120, h: 24 },
        { x: 560, w: 150, h: 28 },
        { x: 1120, w: 130, h: 22 },
        { x: 1980, w: 140, h: 26 },
        { x: 2460, w: 160, h: 30 }
      ];
      ctx.fillStyle = isDay ? 'rgba(28, 32, 38, 0.35)' : 'rgba(10, 12, 16, 0.45)';
      fgRocks.forEach((rk) => {
        const rx = px(rk.x, 1.22);
        const ry = vh;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + rk.w * 0.35 * scaleY, ry - rk.h * scaleY);
        ctx.lineTo(rx + rk.w * 0.72 * scaleY, ry - rk.h * 0.75 * scaleY);
        ctx.lineTo(rx + rk.w * scaleY, ry);
        ctx.closePath();
        ctx.fill();
      });
    }

    let lastTs = 0;
    function tick(ts) {
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      state.time += dt;

      if (state.playing && !state.dragging) {
        state.targetPan += dt * 0.048;
        if (state.targetPan > 1) state.targetPan = 0;
      }

      state.pan += (state.targetPan - state.pan) * Math.min(1, dt * 8);

      const stIdx = getStageIndex(state.pan);
      if (stIdx !== state.lastStage) {
        state.lastStage = stIdx;
        if (typeof onStageChange === 'function') onStageChange(stIdx, state.pan);
      }

      render();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    // Drag-to-pan + mouse 2.5D parallax
    canvas.style.cursor = 'grab';
    canvas.addEventListener('mousedown', (e) => {
      state.dragging = true;
      state.playing = false;
      state.dragStartX = e.clientX;
      state.dragStartPan = state.targetPan;
      canvas.style.cursor = 'grabbing';
    });
    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
        state.mouseX = (e.clientX - rect.left) / rect.width - 0.5;
        state.mouseY = (e.clientY - rect.top) / rect.height - 0.5;
      }
      if (state.dragging) {
        const dx = e.clientX - state.dragStartX;
        state.targetPan = Math.max(0, Math.min(1, state.dragStartPan - dx / (rect.width * 1.15)));
        if (typeof onStageChange === 'function') onStageChange(getStageIndex(state.targetPan), state.targetPan);
      }
    });
    window.addEventListener('mouseup', () => {
      state.dragging = false;
      canvas.style.cursor = 'grab';
    });

    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        state.dragging = true;
        state.playing = false;
        state.dragStartX = e.touches[0].clientX;
        state.dragStartPan = state.targetPan;
      }
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (state.dragging && e.touches.length === 1) {
        const rect = canvas.getBoundingClientRect();
        const dx = e.touches[0].clientX - state.dragStartX;
        state.targetPan = Math.max(0, Math.min(1, state.dragStartPan - dx / (rect.width * 1.15)));
        if (typeof onStageChange === 'function') onStageChange(getStageIndex(state.targetPan), state.targetPan);
      }
    }, { passive: true });
    window.addEventListener('touchend', () => { state.dragging = false; });

    return {
      state,
      setPan(p) {
        state.playing = false;
        state.targetPan = Math.max(0, Math.min(1, p));
      },
      setStage(idx) {
        const anchors = [0.0, 0.27, 0.50, 0.74, 1.0];
        state.playing = false;
        state.targetPan = anchors[idx] ?? 0;
      },
      setZoom(z) {
        state.zoom = Math.max(1.0, Math.min(1.7, z));
      },
      setDepth(d) {
        state.depth25d = Math.max(0, Math.min(1, d));
      },
      setLighting(mode) {
        state.lighting = mode === 'twilight' ? 'twilight' : 'day';
      },
      togglePlay() {
        state.playing = !state.playing;
        return state.playing;
      }
    };
  }

  window.DeepEnergyPanorama25D = { init: initPanorama25D };
})();
