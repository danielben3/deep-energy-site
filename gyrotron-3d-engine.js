(function (global) {
  'use strict';

  /**
   * Deep Energy — 170 GHz / 1.2 MW CW Gyrotron 3D CAD & Relativistic Physics Engine
   * Upgraded from gyrotron_machine_sim.html for Three.js r128.
   * Exports: window.DeepEnergyGyrotron3D = { mount(containerEl, opts) }
   */

  function col(hex) {
    return new THREE.Color(hex).convertSRGBToLinear();
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function smoothstep(e0, e1, x) {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function wrapPi(a) {
    const twoPi = Math.PI * 2;
    let r = (a + Math.PI) % twoPi;
    if (r < 0) r += twoPi;
    return r - Math.PI;
  }

  function normalizeUnit(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 0;
    return clamp01(n > 1 ? n / 100 : n);
  }

  // Procedural PBR texture generators (shared per mount, disposed cleanly on unmount)
  function makeBrushedTexture(baseHex, streakAlpha, horizontal) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1200; i++) {
      const v = Math.floor(92 + Math.random() * 158);
      ctx.fillStyle = `rgba(${v},${v},${v},${streakAlpha * Math.random()})`;
      if (horizontal) ctx.fillRect(0, Math.random() * 512, 512, 1);
      else ctx.fillRect(Math.random() * 512, 0, 1, 512);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  function makeCopperWindingTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#2b0f05';
    ctx.fillRect(0, 0, 512, 512);
    const wires = 84;
    const h = 512 / wires;
    for (let i = 0; i < wires; i++) {
      const y = i * h;
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0.0, '#290d04');
      g.addColorStop(0.25, '#a8471c');
      g.addColorStop(0.50, '#ec945c');
      g.addColorStop(0.78, '#853210');
      g.addColorStop(1.0, '#1f0902');
      ctx.fillStyle = g;
      ctx.fillRect(0, y, 512, h);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeCopperWindingBump() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    const wires = 84;
    const h = 512 / wires;
    for (let i = 0; i < wires; i++) {
      const y = i * h;
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0.0, '#000000');
      g.addColorStop(0.5, '#ffffff');
      g.addColorStop(1.0, '#000000');
      ctx.fillStyle = g;
      ctx.fillRect(0, y, 512, h);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function makeFloorTexture(mode) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    if (mode === 'light') {
      ctx.fillStyle = '#e8eaee';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(20, 24, 32, 0.08)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(1, 1, 510, 510);
    } else if (mode === 'hall') {
      ctx.fillStyle = '#606670';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(24, 28, 34, 0.30)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, 510, 510);
    } else {
      ctx.fillStyle = '#111319';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      ctx.strokeRect(1, 1, 510, 510);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(18, 18);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createStudioEnvMap(renderer, mode) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const w = 512;
    const h = 256;
    const data = new Uint8Array(w * h * 4);
    const isLight = mode === 'light';
    const isHall = mode === 'hall';

    for (let y = 0; y < h; y++) {
      const v = y / (h - 1);
      const theta = v * Math.PI;
      for (let x = 0; x < w; x++) {
        const u = x / (w - 1);
        const phi = u * Math.PI * 2;

        // Base studio cyclorama (keep dark reflection flags even in light mode for crisp metal contrast)
        let r = isLight ? 115 : (isHall ? 30 : 9);
        let g = isLight ? 120 : (isHall ? 33 : 10);
        let b = isLight ? 128 : (isHall ? 38 : 13);

        // Dark architectural flags in light mode so brushed steel & copper have rich reflections
        if (isLight && theta > 0.72 && theta < 1.55 && ((phi > 2.0 && phi < 3.1) || (phi > 5.0 && phi < 5.9))) {
          r *= 0.28;
          g *= 0.29;
          b *= 0.32;
        }

        // Overhead main studio softbox strip
        if (theta > 0.18 && theta < 0.70 && ((phi > 0.25 && phi < 2.8) || (phi > 3.5 && phi < 5.9))) {
          const edge = Math.sin(((theta - 0.18) / 0.52) * Math.PI);
          r += (isLight ? 155 : 238) * edge;
          g += (isLight ? 154 : 235) * edge;
          b += (isLight ? 152 : 228) * edge;
        }

        // Front-right warm copper/Deep-Energy amber kicker softbox
        if (theta > 0.76 && theta < 1.38 && phi > 0.55 && phi < 1.85) {
          const edge = Math.sin(((theta - 0.76) / 0.62) * Math.PI) * Math.sin(((phi - 0.55) / 1.30) * Math.PI);
          r += (isLight ? 140 : 245) * edge;
          g += (isLight ? 95 : 165) * edge;
          b += (isLight ? 60 : 105) * edge;
        }

        // Back-left cool steel-blue rim softbox
        if (theta > 0.65 && theta < 1.35 && phi > 3.5 && phi < 4.9) {
          const edge = Math.sin(((theta - 0.65) / 0.70) * Math.PI) * Math.sin(((phi - 3.5) / 1.4) * Math.PI);
          r += (isLight ? 95 : 145) * edge;
          g += (isLight ? 115 : 185) * edge;
          b += (isLight ? 150 : 240) * edge;
        }

        // Lower bounce strip
        if (theta > 1.92 && theta < 2.58) {
          const edge = Math.sin(((theta - 1.92) / 0.66) * Math.PI);
          r += (isLight ? 85 : (isHall ? 54 : 28)) * edge;
          g += (isLight ? 86 : (isHall ? 54 : 26)) * edge;
          b += (isLight ? 90 : (isHall ? 58 : 28)) * edge;
        }

        const idx = (y * w + x) * 4;
        data[idx] = Math.min(255, Math.round(r));
        data[idx + 1] = Math.min(255, Math.round(g));
        data[idx + 2] = Math.min(255, Math.round(b));
        data[idx + 3] = 255;
      }
    }

    const eqTex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
    eqTex.encoding = THREE.sRGBEncoding;
    eqTex.mapping = THREE.EquirectangularReflectionMapping;
    eqTex.needsUpdate = true;

    const rt = pmrem.fromEquirectangular(eqTex);
    eqTex.dispose();
    pmrem.dispose();
    return rt;
  }

  // Adiabatic axial magnetic field profile B(x) / B0
  // Low at MIG cathode (x = -3.72, compression ratio ~8x), flat plateau 1.0 in cavity [-0.95, +0.85], diverging into collector
  function magneticProfile(x) {
    if (x < -0.95) {
      const t = clamp01((x + 3.85) / 2.90);
      return 0.14 + 0.86 * (t * t * (3 - 2 * t));
    }
    if (x <= 0.85) {
      // Slight flat-top cavity profile
      return 1.0 - 0.015 * Math.pow((x + 0.05) / 0.90, 2);
    }
    const d = (x - 0.85) / 1.95;
    return Math.max(0.11, 1.0 / (1.0 + 3.2 * d * d));
  }

  function mount(containerEl, opts) {
    if (!containerEl) return null;
    if (typeof THREE === 'undefined') {
      console.warn('[DeepEnergyGyrotron3D] Three.js (THREE) is not loaded.');
      return null;
    }

    const options = opts || {};
    const DURATION = 14.0;
    const F_NOMINAL_GHZ = 170.0;
    const B0_PEAK = 6.72;
    const B0_RESONANCE_HALF_WIDTH = 0.14;
    // At B0 = 6.72 T, Vb = 80 kV -> gamma = 1.156558, fc = 162.645 GHz -> positive magnetic detuning ratio ~1.04522
    const DETUNE_OPT_RATIO = 170.0 / ((27.99249 * B0_PEAK) / (1 + 80000 / 510998.95));

    const reducedMotionQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    let prefersReducedMotion = !!(reducedMotionQuery && reducedMotionQuery.matches);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false
      });
    } catch (err) {
      console.warn('[DeepEnergyGyrotron3D] WebGL initialization failed:', err);
      return null;
    }

    const initW = Math.max(containerEl.clientWidth || 800, 1);
    const initH = Math.max(containerEl.clientHeight || 520, 1);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.34;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.physicallyCorrectLights = true;

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.style.cursor = 'grab';
    containerEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const darkBg = col(0x0c0d10);
    const lightBg = col(0xf2f3f5);
    const hallBg = col(0x282d36);
    const physicsDarkBg = col(0x080a0e);

    scene.background = darkBg.clone();
    scene.fog = new THREE.FogExp2(darkBg.getHex(), 0.011);

    const camera = new THREE.PerspectiveCamera(35, initW / initH, 0.1, 160);
    camera.position.set(1.8, 3.6, 11.4);

    // PMREM studio environments
    const darkEnvRT = createStudioEnvMap(renderer, 'dark');
    const lightEnvRT = createStudioEnvMap(renderer, 'light');
    const hallEnvRT = createStudioEnvMap(renderer, 'hall');
    scene.environment = darkEnvRT.texture;

    // 3-point studio lighting
    const ambientLight = new THREE.HemisphereLight(col(0xe2eeff), col(0x242833), 0.88);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(col(0xfff4e6), 4.3);
    keyLight.position.set(6.5, 10.5, 8.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -9.5;
    keyLight.shadow.camera.right = 9.5;
    keyLight.shadow.camera.top = 7.5;
    keyLight.shadow.camera.bottom = -7.5;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(col(0xa8ceff), 2.1);
    fillLight.position.set(-8.5, 4.5, 6.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(col(0xffc996), 2.5);
    rimLight.position.set(3.5, 5.5, -9.5);
    scene.add(rimLight);

    // Internal dynamic physics lights (Deep Energy #E86A33 signature)
    const cavityLight = new THREE.PointLight(col(0xe86a33), 0, 5.4, 2.0);
    cavityLight.position.set(-0.05, 0.0, 0.35);
    scene.add(cavityLight);

    const beamLight = new THREE.PointLight(col(0xff7e38), 0, 9.5, 1.8);
    beamLight.position.set(5.5, 0.0, 0.4);
    scene.add(beamLight);

    const cathodeLight = new THREE.PointLight(col(0xff5e1a), 0, 3.8, 2.0);
    cathodeLight.position.set(-3.9, 0.0, 0.3);
    scene.add(cathodeLight);

    // Procedural PBR textures & materials
    const steelBump = makeBrushedTexture('#808080', 0.22, true);
    const copperWindingColor = makeCopperWindingTexture();
    const copperWindingBump = makeCopperWindingBump();
    const darkFloorTex = makeFloorTexture('dark');
    const lightFloorTex = makeFloorTexture('light');
    const hallFloorTex = makeFloorTexture('hall');

    const MAT = {
      steel: new THREE.MeshStandardMaterial({
        color: col(0xbac2cc), metalness: 0.90, roughness: 0.23,
        envMapIntensity: 1.45, bumpMap: steelBump, bumpScale: 0.005, side: THREE.DoubleSide
      }),
      steelDark: new THREE.MeshStandardMaterial({
        color: col(0x3a404a), metalness: 0.86, roughness: 0.35,
        envMapIntensity: 1.25, bumpMap: steelBump, bumpScale: 0.006, side: THREE.DoubleSide
      }),
      steelPocket: new THREE.MeshStandardMaterial({
        color: col(0x181b21), metalness: 0.72, roughness: 0.55,
        envMapIntensity: 0.7, side: THREE.DoubleSide
      }),
      chrome: new THREE.MeshStandardMaterial({
        color: col(0xe2e8f0), metalness: 0.96, roughness: 0.11,
        envMapIntensity: 1.75, side: THREE.DoubleSide
      }),
      copper: new THREE.MeshStandardMaterial({
        color: col(0xc86a3b), metalness: 0.93, roughness: 0.20,
        envMapIntensity: 1.55, bumpMap: steelBump, bumpScale: 0.004, side: THREE.DoubleSide
      }),
      copperBright: new THREE.MeshStandardMaterial({
        color: col(0xe2834d), metalness: 0.95, roughness: 0.15,
        envMapIntensity: 1.65, side: THREE.DoubleSide
      }),
      copperWinding: new THREE.MeshStandardMaterial({
        map: copperWindingColor, bumpMap: copperWindingBump, bumpScale: 0.04,
        metalness: 0.86, roughness: 0.28, envMapIntensity: 1.35, side: THREE.DoubleSide
      }),
      ceramic: new THREE.MeshPhysicalMaterial({
        color: col(0xefeae0), metalness: 0.02, roughness: 0.18,
        clearcoat: 0.75, clearcoatRoughness: 0.15, side: THREE.DoubleSide
      }),
      brass: new THREE.MeshStandardMaterial({
        color: col(0xcfa03e), metalness: 0.93, roughness: 0.20, envMapIntensity: 1.5
      }),
      standBlack: new THREE.MeshStandardMaterial({
        color: col(0x14171c), metalness: 0.55, roughness: 0.48
      }),
      bolt: new THREE.MeshStandardMaterial({
        color: col(0xd0d7e0), metalness: 0.94, roughness: 0.19, envMapIntensity: 1.45
      }),
      cryoAccent: new THREE.MeshStandardMaterial({
        color: col(0x38bdf8), metalness: 0.45, roughness: 0.35,
        emissive: col(0x0ea5e9), emissiveIntensity: 0.18
      }),
      windowGlass: new THREE.MeshPhysicalMaterial({
        color: col(0xe4f3ff), metalness: 0.06, roughness: 0.04,
        transmission: 0.78, transparent: true, opacity: 0.72,
        clearcoat: 1.0, clearcoatRoughness: 0.05,
        emissive: col(0xe86a33), emissiveIntensity: 0.06, side: THREE.DoubleSide
      }),
      cathodeGlow: new THREE.MeshStandardMaterial({
        color: col(0xd0d6de), metalness: 0.9, roughness: 0.22,
        emissive: col(0xff5512), emissiveIntensity: 0.0
      })
    };

    // Seamless Studio Floor & Toggleable Industrial Lab Hall
    const floorMat = new THREE.MeshStandardMaterial({
      map: darkFloorTex, roughness: 0.68, metalness: 0.10
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(76, 76), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.35;
    floor.receiveShadow = true;
    scene.add(floor);

    const hallGroup = new THREE.Group();
    hallGroup.visible = false;
    scene.add(hallGroup);

    (function buildIndustrialHall() {
      const wallMat = new THREE.MeshStandardMaterial({ color: col(0x3a3f48), roughness: 0.8, metalness: 0.15 });
      const pillarMat = new THREE.MeshStandardMaterial({ color: col(0x23272e), roughness: 0.65, metalness: 0.4 });
      const craneMat = new THREE.MeshStandardMaterial({ color: col(0xe86a33), roughness: 0.42, metalness: 0.35 });
      const skylightMat = new THREE.MeshBasicMaterial({ color: col(0xeef5ff) });

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(46, 14, 0.5), wallMat);
      backWall.position.set(0, 4.65, -14);
      hallGroup.add(backWall);

      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 14, 34), wallMat);
      leftWall.position.set(-23, 4.65, 3);
      hallGroup.add(leftWall);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 14, 34), wallMat);
      rightWall.position.set(23, 4.65, 3);
      hallGroup.add(rightWall);

      for (let x = -20; x <= 20; x += 8) {
        const colMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 14, 0.55), pillarMat);
        colMesh.position.set(x, 4.65, -13.6);
        hallGroup.add(colMesh);
        if (x < 20) {
          const win = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 2.2), skylightMat);
          win.position.set(x + 4, 8.8, -13.7);
          hallGroup.add(win);
        }
      }
      const craneBeam = new THREE.Mesh(new THREE.BoxGeometry(44, 0.65, 0.55), craneMat);
      craneBeam.position.set(0, 7.6, -5.5);
      hallGroup.add(craneBeam);
    })();

    // =========================================================================
    // CAD GYROTRON PART REGISTRY & BUILDERS
    // =========================================================================
    const gyroRoot = new THREE.Group();
    scene.add(gyroRoot);
    const parts = [];

    function registerPart(mesh, cfg) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      gyroRoot.add(mesh);

      const homePos = mesh.position.clone();
      const homeRot = mesh.rotation.clone();
      const spread = cfg.spread || 1.0;
      const dir = cfg.explodeDir
        ? new THREE.Vector3(cfg.explodeDir[0], cfg.explodeDir[1], cfg.explodeDir[2])
        : new THREE.Vector3(
            homePos.x * 0.55 + (Math.random() - 0.5) * 1.8,
            homePos.y * 0.85 + 0.6 + Math.random() * 2.0,
            homePos.z * 0.85 + (Math.random() - 0.5) * 3.0
          );

      const explodePos = homePos.clone().add(dir.multiplyScalar(spread));
      const explodeRot = new THREE.Euler(
        homeRot.x + (Math.random() - 0.5) * 0.55,
        homeRot.y + (Math.random() - 0.5) * 0.55,
        homeRot.z + (Math.random() - 0.5) * 0.35
      );

      parts.push({
        mesh,
        homePos,
        homeRot,
        explodePos,
        explodeRot,
        order: cfg.order !== undefined ? cfg.order : 0.5,
        isCutawayHalf: !!cfg.isCutawayHalf,
        cutOffset: cfg.cutOffset ? new THREE.Vector3(...cfg.cutOffset) : new THREE.Vector3(0, 2.5, 2.2)
      });
      return mesh;
    }

    function cylX(rTop, rBot, len, segs, openEnded) {
      const g = new THREE.CylinderGeometry(rTop, rBot, len, segs || 40, 1, !!openEnded);
      g.rotateZ(-Math.PI / 2);
      return g;
    }

    function latheX(rzPoints, segs, isKeepHalf, full360) {
      const pts = rzPoints.map(([r, x]) => new THREE.Vector2(Math.max(0.001, r), x));
      let phiStart = 0;
      let phiLen = Math.PI * 2;
      if (!full360) {
        phiStart = isKeepHalf ? 0 : Math.PI;
        phiLen = Math.PI;
      }
      const geo = new THREE.LatheGeometry(pts, segs || 48, phiStart, phiLen);
      geo.rotateZ(-Math.PI / 2);
      geo.computeVertexNormals();
      return geo;
    }

    const KEEP_START = -Math.PI * 0.50;
    const KEEP_END = Math.PI * 0.50;
    const CUT_START = Math.PI * 0.50;
    const CUT_END = Math.PI * 1.50;

    function hollowArcX(rOuter, rInner, len, startAngle, endAngle, segs) {
      const shape = new THREE.Shape();
      shape.absarc(0, 0, rOuter, startAngle, endAngle, false);
      shape.lineTo(Math.cos(endAngle) * rInner, Math.sin(endAngle) * rInner);
      shape.absarc(0, 0, rInner, endAngle, startAngle, true);
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: len,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.014,
        bevelSegments: 2,
        curveSegments: segs || 36
      });
      geo.translate(0, 0, -len / 2);
      geo.rotateY(Math.PI / 2);
      return geo;
    }

    function addFlangeBolts(xPos, radius, count, mat, orderBase, cutawayAware) {
      const boltGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.14, 6);
      boltGeo.rotateZ(-Math.PI / 2);
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        const y = Math.sin(ang) * radius;
        const z = -Math.cos(ang) * radius;
        const isFront = z > 0.06;
        const bolt = new THREE.Mesh(boltGeo, mat || MAT.bolt);
        bolt.position.set(xPos, y, z);
        registerPart(bolt, {
          order: orderBase + (i / count) * 0.05,
          explodeDir: [xPos * 0.35 + (Math.random() - 0.5) * 0.4, y * 2.1 + 0.5, z * 2.1],
          spread: 1.3,
          isCutawayHalf: cutawayAware && isFront,
          cutOffset: [0, 2.4, 2.6]
        });
      }
    }

    // --- A. MATTE-BLACK TEST CRADLE (Order 0.00 - 0.10) ---
    (function buildStand() {
      const railGeo = new THREE.BoxGeometry(8.8, 0.14, 0.16);
      [-1.12, 1.12].forEach((z, idx) => {
        const rail = new THREE.Mesh(railGeo, MAT.standBlack);
        rail.position.set(0.2, -2.27, z);
        registerPart(rail, { order: 0.01 + idx * 0.01, explodeDir: [0, -0.6, z * 2.5], spread: 1.0 });
      });

      const crossGeo = new THREE.BoxGeometry(0.16, 0.14, 2.40);
      [-3.8, -1.3, 1.5, 4.1].forEach((x, idx) => {
        const bar = new THREE.Mesh(crossGeo, MAT.standBlack);
        bar.position.set(x, -2.27, 0);
        registerPart(bar, { order: 0.03 + idx * 0.01, explodeDir: [x * 0.4, -0.8, 0], spread: 1.0 });
      });

      [
        { x: -3.15, h: 1.48, zOff: 0.72 },
        { x: 2.72, h: 1.56, zOff: 0.68 }
      ].forEach((s, si) => {
        [-s.zOff, s.zOff].forEach((z, zi) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, s.h, 0.14), MAT.standBlack);
          leg.position.set(s.x, -2.27 + s.h / 2, z);
          registerPart(leg, { order: 0.06 + si * 0.02 + zi * 0.005, explodeDir: [s.x * 0.3, -0.4, z * 2.5], spread: 1.0 });
        });
        const saddle = new THREE.Mesh(hollowArcX(0.92, 0.78, 0.22, -Math.PI * 0.85, -Math.PI * 0.15, 20), MAT.standBlack);
        saddle.position.set(s.x, 0, 0);
        registerPart(saddle, { order: 0.09 + si * 0.01, explodeDir: [s.x * 0.3, -1.2, 0], spread: 1.2 });
      });
    })();

    // --- B. SMOOTH TAPERED OPEN INTERACTION CAVITY (OFHC COPPER, Order 0.12 - 0.30) ---
    // Physically accurate high-power 170 GHz open resonator:
    // Beam tunnel -> cutoff downtaper -> smooth straight cylindrical cavity -> parabolic uptaper
    (function buildOpenCavityCore() {
      const profilePts = [
        // Inner smooth open-cavity profile
        [0.42, -2.35],
        [0.36, -2.05],
        [0.31, -1.55],
        [0.245, -1.25], // Cutoff throat (prevents RF leakage toward MIG gun)
        [0.235, -1.05],
        [0.268, -0.92], // Smooth transition into straight interaction resonator
        [0.268,  0.84], // High-Q straight cylindrical interaction section
        [0.305,  1.12], // Smooth parabolic uptaper
        [0.365,  1.54],
        [0.440,  2.02],
        // Outer machined copper jacket with external water-cooling relief steps
        [0.560,  2.02],
        [0.560,  1.15],
        [0.640,  1.05],
        [0.640,  0.72],
        [0.585,  0.66],
        [0.585,  0.34],
        [0.640,  0.28],
        [0.640, -0.28],
        [0.585, -0.34],
        [0.585, -0.66],
        [0.640, -0.72],
        [0.640, -1.22],
        [0.520, -1.32],
        [0.520, -2.35],
        [0.420, -2.35]
      ];

      const coreKeep = new THREE.Mesh(latheX(profilePts, 56, true, false), MAT.copperBright);
      registerPart(coreKeep, { order: 0.14, explodeDir: [0, 1.1, -2.2], spread: 1.15 });

      const coreCut = new THREE.Mesh(latheX(profilePts, 56, false, false), MAT.copperBright);
      registerPart(coreCut, {
        order: 0.16,
        explodeDir: [0, 1.6, 2.6],
        spread: 1.15,
        isCutawayHalf: true,
        cutOffset: [0, 2.0, 2.4]
      });

      // Solid machined cutaway cap plates on the Z=0 plane matching exact smooth profile
      function makeCopperCutCap(signY) {
        const sh = new THREE.Shape();
        sh.moveTo(profilePts[0][1], signY * profilePts[0][0]);
        for (let i = 1; i < profilePts.length; i++) {
          sh.lineTo(profilePts[i][1], signY * profilePts[i][0]);
        }
        sh.closePath();
        return new THREE.Mesh(new THREE.ShapeGeometry(sh), MAT.copper);
      }

      registerPart(makeCopperCutCap(1), { order: 0.20, explodeDir: [0, 1.5, -1.8], spread: 1.1 });
      registerPart(makeCopperCutCap(-1), { order: 0.21, explodeDir: [0, -1.5, -1.8], spread: 1.1 });

      // Outer copper cooling manifold collars flanking the resonator
      [-1.48, 1.38].forEach((x, idx) => {
        const collarK = new THREE.Mesh(hollowArcX(0.84, 0.55, 0.18, KEEP_START, KEEP_END, 36), MAT.copper);
        collarK.position.set(x, 0, 0);
        registerPart(collarK, { order: 0.25 + idx * 0.02, explodeDir: [x * 1.4, -1.2, -1.6], spread: 1.1 });

        const collarC = new THREE.Mesh(hollowArcX(0.84, 0.55, 0.18, CUT_START, CUT_END, 36), MAT.copper);
        collarC.position.set(x, 0, 0);
        registerPart(collarC, {
          order: 0.26 + idx * 0.02,
          explodeDir: [x * 1.4, 1.5, 2.2],
          spread: 1.1,
          isCutawayHalf: true,
          cutOffset: [0, 2.0, 2.4]
        });
      });
    })();

    // --- C. MAGNETRON INJECTION GUN (MIG) & ALUMINA HV INSULATOR (Order 0.31 - 0.50) ---
    (function buildElectronGun() {
      const chamberBack = new THREE.Mesh(hollowArcX(0.62, 0.52, 2.25, KEEP_START, KEEP_END, 32), MAT.steelPocket);
      chamberBack.position.set(-3.75, 0, 0);
      registerPart(chamberBack, { order: 0.32, explodeDir: [-3.8, -1.0, -2.0], spread: 1.1 });

      const cathodeStem = new THREE.Mesh(cylX(0.14, 0.14, 1.05, 28), MAT.ceramic);
      cathodeStem.position.set(-4.60, 0, 0);
      registerPart(cathodeStem, { order: 0.33, explodeDir: [-4.4, 0.4, 0], spread: 1.2 });

      // Conical MIG thermionic emitter with glowing LaB6 emitter ring
      const cathodeEmitter = new THREE.Mesh(cylX(0.22, 0.11, 0.88, 32), MAT.cathodeGlow);
      cathodeEmitter.position.set(-3.72, 0, 0);
      registerPart(cathodeEmitter, { order: 0.35, explodeDir: [-3.6, 0.9, 0.4], spread: 1.2 });

      [1, -1].forEach((sgn, idx) => {
        const leadCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-5.05, sgn * 0.54, 0),
          new THREE.Vector3(-4.72, sgn * 0.50, 0),
          new THREE.Vector3(-4.52, sgn * 0.24, 0),
          new THREE.Vector3(-4.22, sgn * 0.16, 0)
        ]);
        const lead = new THREE.Mesh(new THREE.TubeGeometry(leadCurve, 20, 0.038, 10, false), MAT.copperBright);
        registerPart(lead, { order: 0.36 + idx * 0.01, explodeDir: [-5.2, sgn * 1.4, 0.5], spread: 1.2 });
      });

      const anodePts = [
        [0.34, -3.55], [0.43, -3.20], [0.36, -2.85], [0.35, -2.35],
        [0.54, -2.35], [0.54, -3.55], [0.34, -3.55]
      ];
      const anodeKeep = new THREE.Mesh(latheX(anodePts, 40, true, false), MAT.steel);
      registerPart(anodeKeep, { order: 0.37, explodeDir: [-3.4, -1.2, -1.8], spread: 1.1 });

      const anodeCut = new THREE.Mesh(latheX(anodePts, 40, false, false), MAT.steel);
      registerPart(anodeCut, {
        order: 0.38,
        explodeDir: [-3.4, 1.4, 2.4],
        spread: 1.1,
        isCutawayHalf: true,
        cutOffset: [0, 2.1, 2.3]
      });

      const ribCount = 8;
      for (let i = 0; i < ribCount; i++) {
        const x = -4.25 + i * 0.145;
        const ribGeoKeep = new THREE.TorusGeometry(0.76, 0.082, 16, 32, Math.PI * 1.02);
        ribGeoKeep.rotateY(Math.PI / 2);
        ribGeoKeep.rotateX(-Math.PI * 0.51);
        const ribKeep = new THREE.Mesh(ribGeoKeep, MAT.ceramic);
        ribKeep.position.set(x, 0, 0);
        registerPart(ribKeep, { order: 0.39 + (i / ribCount) * 0.06, explodeDir: [-4.2 - i * 0.14, 1.2, -1.6], spread: 1.15 });

        const ribGeoCut = new THREE.TorusGeometry(0.76, 0.082, 16, 32, Math.PI * 0.98);
        ribGeoCut.rotateY(Math.PI / 2);
        ribGeoCut.rotateX(Math.PI * 0.51);
        const ribCut = new THREE.Mesh(ribGeoCut, MAT.ceramic);
        ribCut.position.set(x, 0, 0);
        registerPart(ribCut, {
          order: 0.40 + (i / ribCount) * 0.06,
          explodeDir: [-4.2 - i * 0.14, 1.6, 2.2],
          spread: 1.15,
          isCutawayHalf: true,
          cutOffset: [0, 2.2, 2.4]
        });
      }

      [-4.36, -3.12].forEach((x, idx) => {
        const collar = new THREE.Mesh(hollowArcX(0.84, 0.64, 0.14, KEEP_START, KEEP_END, 32), MAT.copper);
        collar.position.set(x, 0, 0);
        registerPart(collar, { order: 0.45 + idx * 0.01, explodeDir: [-4.0, -1.4, -1.5], spread: 1.1 });

        const collarC = new THREE.Mesh(hollowArcX(0.84, 0.64, 0.14, CUT_START, CUT_END, 32), MAT.copper);
        collarC.position.set(x, 0, 0);
        registerPart(collarC, {
          order: 0.455 + idx * 0.01,
          explodeDir: [-4.0, 1.4, 2.2],
          spread: 1.1,
          isCutawayHalf: true,
          cutOffset: [0, 2.2, 2.4]
        });
      });

      const leftFlangeK = new THREE.Mesh(hollowArcX(1.08, 0.46, 0.24, KEEP_START, KEEP_END, 36), MAT.steel);
      leftFlangeK.position.set(-4.95, 0, 0);
      registerPart(leftFlangeK, { order: 0.46, explodeDir: [-5.2, 0.6, -1.4], spread: 1.2 });

      const leftFlangeC = new THREE.Mesh(hollowArcX(1.08, 0.46, 0.24, CUT_START, CUT_END, 36), MAT.steel);
      leftFlangeC.position.set(-4.95, 0, 0);
      registerPart(leftFlangeC, {
        order: 0.47,
        explodeDir: [-5.2, 1.2, 2.2],
        spread: 1.2,
        isCutawayHalf: true,
        cutOffset: [0, 2.2, 2.5]
      });

      const midGunFlangeK = new THREE.Mesh(hollowArcX(1.04, 0.54, 0.28, KEEP_START, KEEP_END, 36), MAT.steel);
      midGunFlangeK.position.set(-2.58, 0, 0);
      registerPart(midGunFlangeK, { order: 0.47, explodeDir: [-3.0, -1.4, -1.4], spread: 1.1 });

      const midGunFlangeC = new THREE.Mesh(hollowArcX(1.04, 0.54, 0.28, CUT_START, CUT_END, 36), MAT.steel);
      midGunFlangeC.position.set(-2.58, 0, 0);
      registerPart(midGunFlangeC, {
        order: 0.48,
        explodeDir: [-3.0, 1.4, 2.2],
        spread: 1.1,
        isCutawayHalf: true,
        cutOffset: [0, 2.2, 2.5]
      });

      [[0, 0], [0.55, 0], [-0.55, 0]].forEach(([y, z], idx) => {
        const grp = new THREE.Group();
        grp.position.set(-5.22, y, z);
        const stud = new THREE.Mesh(cylX(0.055, 0.055, 0.56, 16), MAT.brass);
        const hexNut1 = new THREE.Mesh(cylX(0.12, 0.12, 0.12, 6), MAT.brass);
        hexNut1.position.x = 0.06;
        const hexNut2 = new THREE.Mesh(cylX(0.095, 0.095, 0.10, 6), MAT.brass);
        hexNut2.position.x = -0.10;
        grp.add(stud, hexNut1, hexNut2);
        registerPart(grp, { order: 0.49 + idx * 0.005, explodeDir: [-6.0, y * 2.5, 0.4], spread: 1.2 });
      });

      addFlangeBolts(-5.06, 0.92, 10, MAT.bolt, 0.48, true);

      // --- C2. HIGH-VOLTAGE POWER SUPPLY CABINET (HVPS: 80 kV / 42 A · 3.4 MW DC) ---
      // Positioned cleanly beside the MIG gun, feeding the 3 rear HV studs via shielded cables
      const hvpsGrp = new THREE.Group();
      hvpsGrp.position.set(-7.15, -1.16, 0);

      // Main industrial solid-state PSM cabinet body (rests on floor y = -2.35)
      const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.34, 1.52), MAT.steelDark);
      cabBody.castShadow = true;
      cabBody.receiveShadow = true;
      hvpsGrp.add(cabBody);

      // Brushed steel base plinth & top cap
      const cabPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.14, 1.60), MAT.steel);
      cabPlinth.position.y = -1.11;
      const cabTop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.10, 1.58), MAT.steel);
      cabTop.position.y = 1.18;
      hvpsGrp.add(cabPlinth, cabTop);

      // Front ventilation louver bars & subtle Deep Energy HV-active status strip
      for (let lv = 0; lv < 5; lv++) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.035, 0.04), MAT.steel);
        louver.position.set(0, -0.58 + lv * 0.11, 0.77);
        hvpsGrp.add(louver);
      }
      const hvStatusMat = new THREE.MeshStandardMaterial({
        color: col(0xe86a33),
        emissive: col(0xe86a33),
        emissiveIntensity: 1.35,
        roughness: 0.25,
        metalness: 0.2
      });
      const hvStatusBar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.055, 0.04), hvStatusMat);
      hvStatusBar.position.set(0, 0.86, 0.77);
      hvpsGrp.add(hvStatusBar);

      // Side HV oil-insulated termination manifold on +X face
      const hvTermBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.44, 0.54), MAT.steel);
      hvTermBox.position.set(0.76, 1.16, 0);
      hvpsGrp.add(hvTermBox);

      // 3 Ceramic HV output bushings exiting toward the MIG gun rear studs
      [0, 0.55, -0.55].forEach((by) => {
        const bush = new THREE.Mesh(cylX(0.085, 0.095, 0.26, 16), MAT.ceramic);
        bush.position.set(0.96, 1.16 + by, 0);
        const lug = new THREE.Mesh(cylX(0.055, 0.055, 0.10, 12), MAT.brass);
        lug.position.set(1.11, 1.16 + by, 0);
        hvpsGrp.add(bush, lug);
      });

      registerPart(hvpsGrp, { order: 0.495, explodeDir: [-7.2, 0.2, -0.6], spread: 1.05 });

      // 3 Heavy shielded HV DC feed cables connecting HVPS bushings -> MIG gun rear studs
      [0, 0.55, -0.55].forEach((cy, idx) => {
        const cableCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-6.04, cy, 0),
          new THREE.Vector3(-5.80, cy - 0.10, idx === 0 ? 0.08 : 0),
          new THREE.Vector3(-5.58, cy - 0.06, idx === 0 ? 0.04 : 0),
          new THREE.Vector3(-5.38, cy, 0)
        ]);
        const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 22, 0.044, 12, false), MAT.steelDark);
        registerPart(cable, { order: 0.498 + idx * 0.002, explodeDir: [-6.4, cy * 1.6, 0.3], spread: 1.1 });
      });
    })();

    // --- D. COAXIAL DENISOV/VLASOV LAUNCHER, QUASI-OPTICAL MIRROR & UPPER DEPRESSED COLLECTOR (Order 0.51 - 0.66) ---
    (function buildModeConverterAndCollector() {
      // Physically accurate straight coaxial OFHC copper waveguide continuing out of the cavity uptaper
      // (replaces the unphysical curved ribbed chrome hose)
      const launcherKeep = new THREE.Mesh(hollowArcX(0.45, 0.37, 0.96, KEEP_START, KEEP_END, 40), MAT.copperBright);
      launcherKeep.position.set(2.48, 0, 0);
      registerPart(launcherKeep, { order: 0.53, explodeDir: [3.0, 1.2, -1.6], spread: 1.15 });

      const launcherCut = new THREE.Mesh(hollowArcX(0.45, 0.37, 0.96, CUT_START, CUT_END, 40), MAT.copperBright);
      launcherCut.position.set(2.48, 0, 0);
      registerPart(launcherCut, {
        order: 0.54,
        explodeDir: [3.0, 1.6, 2.2],
        spread: 1.15,
        isCutawayHalf: true,
        cutOffset: [0, 2.0, 2.4]
      });

      // Precision helical-cut Vlasov bevel aperture (radiates TE_m,n mode sideways onto the quasi-optical mirror)
      const apertureUpper = new THREE.Mesh(hollowArcX(0.45, 0.37, 0.48, -Math.PI * 0.05, Math.PI * 0.95, 32), MAT.copper);
      apertureUpper.position.set(3.16, 0, 0);
      registerPart(apertureUpper, { order: 0.56, explodeDir: [3.4, 1.6, -1.0], spread: 1.15 });

      const bevelLip = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.022, 12, 32, Math.PI * 1.1), MAT.copperBright);
      bevelLip.position.set(3.18, 0, 0);
      bevelLip.rotation.set(0, Math.PI / 2, -0.45);
      registerPart(bevelLip, { order: 0.565, explodeDir: [3.5, 1.7, -0.8], spread: 1.15 });

      // Concave Polished Copper Quasi-Optical Mirror directing Gaussian RF through CVD diamond window
      const mirrorGeo = new THREE.SphereGeometry(0.86, 32, 24, -Math.PI * 0.35, Math.PI * 0.72, Math.PI * 0.28, Math.PI * 0.48);
      const mirror = new THREE.Mesh(mirrorGeo, MAT.copperBright);
      mirror.position.set(3.65, -0.06, -0.05);
      mirror.rotation.set(0.15, Math.PI * 0.82, -0.25);
      registerPart(mirror, { order: 0.58, explodeDir: [4.4, -1.5, -1.6], spread: 1.15 });

      // Upper Water-Cooled Depressed Collector (captures spent annular electron beam for ~16% energy recovery)
      const collGrp = new THREE.Group();
      collGrp.position.set(3.05, 1.56, 0.0);
      collGrp.rotation.z = -0.34;

      const collIsolator = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.44, 0.16, 32), MAT.ceramic);
      collIsolator.position.y = -0.46;
      const collBody = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.46, 0.86, 36, 1, false), MAT.copper);
      collBody.position.y = 0.05;
      const collCap = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.12, 36), MAT.steel);
      collCap.position.y = 0.52;
      collGrp.add(collIsolator, collBody, collCap);

      // Radial heat-sink fins on depressed collector
      for (let f = 0; f < 5; f++) {
        const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.60, 0.035, 32), MAT.copperBright);
        fin.position.y = -0.22 + f * 0.14;
        collGrp.add(fin);
      }
      registerPart(collGrp, { order: 0.60, explodeDir: [3.6, 3.2, 0.0], spread: 1.15 });

      // Bolted steel converter housing (keep + cutaway)
      const convKeep = new THREE.Mesh(hollowArcX(0.86, 0.68, 1.90, KEEP_START, KEEP_END, 36), MAT.steel);
      convKeep.position.set(2.94, 0, 0);
      registerPart(convKeep, { order: 0.61, explodeDir: [3.2, -1.5, -2.0], spread: 1.1 });

      const convCut = new THREE.Mesh(hollowArcX(0.86, 0.68, 1.90, CUT_START, CUT_END, 36), MAT.steel);
      convCut.position.set(2.94, 0, 0);
      registerPart(convCut, {
        order: 0.62,
        explodeDir: [3.2, 1.8, 2.6],
        spread: 1.1,
        isCutawayHalf: true,
        cutOffset: [0, 2.3, 2.5]
      });

      [2.14, 3.38].forEach((x, idx) => {
        const fk = new THREE.Mesh(hollowArcX(1.06, 0.80, 0.22, KEEP_START, KEEP_END, 36), MAT.steel);
        fk.position.set(x, 0, 0);
        registerPart(fk, { order: 0.63 + idx * 0.01, explodeDir: [x * 1.1, -1.6, -1.8], spread: 1.1 });

        const fc = new THREE.Mesh(hollowArcX(1.06, 0.80, 0.22, CUT_START, CUT_END, 36), MAT.steel);
        fc.position.set(x, 0, 0);
        registerPart(fc, {
          order: 0.635 + idx * 0.01,
          explodeDir: [x * 1.1, 1.8, 2.6],
          spread: 1.1,
          isCutawayHalf: true,
          cutOffset: [0, 2.3, 2.5]
        });
        addFlangeBolts(x + 0.12, 0.94, 10, MAT.bolt, 0.64, true);
      });

      const brassGrp = new THREE.Group();
      brassGrp.position.set(3.62, -1.04, 0.12);
      const bStem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.56, 16), MAT.brass);
      const bHex = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.16, 6), MAT.brass);
      bHex.position.y = 0.06;
      brassGrp.add(bStem, bHex);
      registerPart(brassGrp, { order: 0.65, explodeDir: [3.8, -2.6, 0.8], spread: 1.15 });
    })();

    // --- E. SUPERCONDUCTING NbTi SOLENOID & LIQUID-He CRYOSTAT (6.72 T, Order 0.66 - 0.88) ---
    (function buildMagnetAndCryostat() {
      const pocketKeep = new THREE.Mesh(hollowArcX(1.56, 0.72, 2.68, KEEP_START, KEEP_END, 40), MAT.steelPocket);
      pocketKeep.position.set(-0.05, 0, 0);
      registerPart(pocketKeep, { order: 0.66, explodeDir: [0, -2.0, -2.4], spread: 1.1 });

      const coilKeep = new THREE.Mesh(hollowArcX(1.38, 0.82, 2.28, KEEP_START, KEEP_END, 42), MAT.copperWinding);
      coilKeep.position.set(-0.05, 0, 0);
      registerPart(coilKeep, { order: 0.68, explodeDir: [0, 2.8, -2.8], spread: 1.15 });

      const coilCut = new THREE.Mesh(hollowArcX(1.38, 0.82, 2.28, CUT_START, CUT_END, 42), MAT.copperWinding);
      coilCut.position.set(-0.05, 0, 0);
      registerPart(coilCut, {
        order: 0.70,
        explodeDir: [0, 3.2, 3.2],
        spread: 1.15,
        isCutawayHalf: true,
        cutOffset: [0, 2.9, 2.9]
      });

      const bobbinKeep = new THREE.Mesh(hollowArcX(1.48, 1.40, 2.44, KEEP_START, KEEP_END, 38), MAT.steelDark);
      bobbinKeep.position.set(-0.05, 0, 0);
      registerPart(bobbinKeep, { order: 0.72, explodeDir: [0, -2.2, -2.6], spread: 1.15 });

      const bobbinCut = new THREE.Mesh(hollowArcX(1.48, 1.40, 2.44, CUT_START, CUT_END, 38), MAT.steelDark);
      bobbinCut.position.set(-0.05, 0, 0);
      registerPart(bobbinCut, {
        order: 0.73,
        explodeDir: [0, 2.9, 3.1],
        spread: 1.15,
        isCutawayHalf: true,
        cutOffset: [0, 3.0, 2.9]
      });

      const shellKeep = new THREE.Mesh(hollowArcX(1.78, 1.58, 2.94, KEEP_START, KEEP_END, 46), MAT.steel);
      shellKeep.position.set(-0.05, 0, 0);
      registerPart(shellKeep, { order: 0.75, explodeDir: [0, -2.4, -3.4], spread: 1.2 });

      const shellCut = new THREE.Mesh(hollowArcX(1.78, 1.58, 2.94, CUT_START, CUT_END, 46), MAT.steel);
      shellCut.position.set(-0.05, 0, 0);
      registerPart(shellCut, {
        order: 0.77,
        explodeDir: [0, 3.4, 3.6],
        spread: 1.2,
        isCutawayHalf: true,
        cutOffset: [0, 3.2, 3.1]
      });

      [-1.56, 1.46].forEach((x, idx) => {
        const flKeep = new THREE.Mesh(hollowArcX(2.06, 1.56, 0.24, KEEP_START, KEEP_END, 44), MAT.steel);
        flKeep.position.set(x, 0, 0);
        registerPart(flKeep, { order: 0.79 + idx * 0.02, explodeDir: [x * 1.4, -1.8, -2.8], spread: 1.2 });

        const flCut = new THREE.Mesh(hollowArcX(2.06, 1.56, 0.24, CUT_START, CUT_END, 44), MAT.steel);
        flCut.position.set(x, 0, 0);
        registerPart(flCut, {
          order: 0.80 + idx * 0.02,
          explodeDir: [x * 1.4, 3.1, 3.3],
          spread: 1.2,
          isCutawayHalf: true,
          cutOffset: [0, 3.2, 3.1]
        });

        addFlangeBolts(x + (idx === 0 ? -0.14 : 0.14), 1.90, 14, MAT.bolt, 0.82 + idx * 0.03, true);
      });

      // Top Cryo-Cooler / Liquid-Helium Turret on Superconducting Cryostat
      const cryoTurret = new THREE.Group();
      cryoTurret.position.set(-0.05, 1.98, 0);
      const turretNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.44, 24), MAT.steel);
      const turretRing = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 24), MAT.cryoAccent);
      turretRing.position.y = 0.22;
      const turretHead = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.28, 24), MAT.steelDark);
      turretHead.position.y = 0.38;
      cryoTurret.add(turretNeck, turretRing, turretHead);
      registerPart(cryoTurret, { order: 0.85, explodeDir: [0, 3.8, 0], spread: 1.15 });

      // Bottom flanged vacuum port
      const vacNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.56, 28), MAT.steel);
      vacNeck.position.set(0.0, -1.86, 0);
      registerPart(vacNeck, { order: 0.86, explodeDir: [0, -3.2, 0], spread: 1.15 });

      const vacFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.60, 0.12, 28), MAT.steel);
      vacFlange.position.set(0.0, -2.14, 0);
      registerPart(vacFlange, { order: 0.87, explodeDir: [0, -3.6, 0], spread: 1.15 });
    })();

    // --- F. BOLTED COPPER OUTPUT WINDOW FLANGE & CVD DIAMOND WINDOW (Order 0.88 - 1.00) ---
    let diamondGlintMat = null;
    (function buildOutputWindow() {
      const barrelKeep = new THREE.Mesh(hollowArcX(0.94, 0.74, 0.94, KEEP_START, KEEP_END, 38), MAT.copper);
      barrelKeep.position.set(4.36, 0, 0);
      registerPart(barrelKeep, { order: 0.89, explodeDir: [5.0, -1.2, -1.8], spread: 1.15 });

      const barrelCut = new THREE.Mesh(hollowArcX(0.94, 0.74, 0.94, CUT_START, CUT_END, 38), MAT.copper);
      barrelCut.position.set(4.36, 0, 0);
      registerPart(barrelCut, {
        order: 0.90,
        explodeDir: [5.0, 1.8, 2.5],
        spread: 1.15,
        isCutawayHalf: true,
        cutOffset: [0, 2.2, 2.5]
      });

      const exitFlange = new THREE.Mesh(hollowArcX(1.30, 0.72, 0.26, 0, Math.PI * 2, 40), MAT.copperBright);
      exitFlange.position.set(4.84, 0, 0);
      registerPart(exitFlange, { order: 0.92, explodeDir: [6.2, 0.6, 0], spread: 1.2 });

      addFlangeBolts(4.98, 1.08, 12, MAT.brass, 0.94, false);

      // CVD Diamond Output Window Disc + Fresnel Glint Overlay
      const winDisc = new THREE.Mesh(cylX(0.71, 0.71, 0.08, 44), MAT.windowGlass);
      winDisc.position.set(4.80, 0, 0);
      registerPart(winDisc, { order: 0.98, explodeDir: [7.0, 0.2, 0.5], spread: 1.25 });

      diamondGlintMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPower: { value: 0 },
          uAccent: { value: col(0xe86a33) },
          uIce: { value: col(0xbae6fd) }
        },
        vertexShader: `
          varying vec3 vNormalV;
          varying vec3 vViewDir;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormalV = normalize(normalMatrix * normal);
            vViewDir = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uPower;
          uniform vec3 uAccent;
          uniform vec3 uIce;
          varying vec3 vNormalV;
          varying vec3 vViewDir;
          varying vec2 vUv;
          void main() {
            vec2 p = vUv * 2.0 - 1.0;
            float r = length(p);
            if (r > 1.0) discard;
            float fresnel = pow(1.0 - abs(dot(normalize(vNormalV), normalize(vViewDir))), 2.2);
            float coreGauss = exp(-r * r * 3.8) * uPower;
            float ringGlint = smoothstep(0.78, 0.98, r) * (0.45 + 0.55 * fresnel);
            float shimmer = 0.85 + 0.15 * sin(uTime * 4.5 + p.x * 6.0 - p.y * 6.0);
            vec3 c = mix(uIce, uAccent, clamp(coreGauss * 1.4, 0.0, 1.0));
            float alpha = (ringGlint * 0.65 + coreGauss * 0.55 + fresnel * 0.25) * shimmer;
            gl_FragColor = vec4(c, clamp(alpha, 0.0, 0.88));
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const glintPlane = new THREE.Mesh(new THREE.CircleGeometry(0.71, 44), diamondGlintMat);
      glintPlane.rotation.y = Math.PI / 2;
      glintPlane.position.set(4.855, 0, 0);
      registerPart(glintPlane, { order: 0.99, explodeDir: [7.1, 0.2, 0.5], spread: 1.25 });
    })();

    // =========================================================================
    // RELATIVISTIC GYROTRON PHYSICS VISUALIZATION
    // =========================================================================
    const physicsGroup = new THREE.Group();
    gyroRoot.add(physicsGroup);

    // 1. Adiabatic Axial Magnetic Field Lines B(z) compressing into 6.72 T cavity & diverging to collector
    const bFieldGroup = new THREE.Group();
    physicsGroup.add(bFieldGroup);
    (function buildBFieldLines() {
      const lineMat = new THREE.LineBasicMaterial({
        color: col(0x38bdf8),
        transparent: true,
        opacity: 0.0
      });
      const rings = 8;
      for (let i = 0; i < rings; i++) {
        const ang = (i / rings) * Math.PI * 2;
        const pts = [];
        for (let s = 0; s <= 56; s++) {
          const t = s / 56;
          const x = -3.72 + t * 6.95;
          const bRel = magneticProfile(x);
          // Flux conservation: r(x) = r_cavity / sqrt(B(x)/B0)
          const r = clamp(0.19 / Math.sqrt(bRel), 0.16, 0.56);
          const collectLift = smoothstep(1.35, 3.25, x) * 1.15;
          pts.push(new THREE.Vector3(x, Math.sin(ang) * r + collectLift, Math.cos(ang) * r));
        }
        bFieldGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
      }
      bFieldGroup.userData.mat = lineMat;
    })();

    // 2. Relativistic Hollow Annular Electron Beam:
    //    Zone 1 (MIG/Tunnel): Truly Random Uncorrelated Phases (fine cyan particles, zero RF)
    //    Zone 2 (Cavity Entry): Cyclotron Resonance Lock-In (omega ~= Omega_c(gamma))
    //    Zone 3 (Peak Cavity): Sharp Helical Phase Bunching -> Coherent 170 GHz Energy Extraction
    //    Zone 4 (Collector): Cool Spent Electrons Expanding Along Diverging B(z) Lines
    const ELECTRON_COUNT = 380;
    const electronData = [];
    for (let i = 0; i < ELECTRON_COUNT; i++) {
      electronData.push({
        s0: (i + Math.random() * 0.85) / ELECTRON_COUNT,
        phi0: Math.random() * Math.PI * 2,
        guideAng: Math.random() * Math.PI * 2,
        radialJitter: (Math.random() - 0.5) * 0.036,
        omegaJitter: 0.70 + Math.random() * 0.60,
        speedJitter: 0.94 + Math.random() * 0.12
      });
    }

    const electronSphereGeo = new THREE.SphereGeometry(0.0185, 10, 10);
    const electronMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.16,
      metalness: 0.05,
      emissive: col(0x3a3a3a),
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.0
    });
    const electronMesh = new THREE.InstancedMesh(electronSphereGeo, electronMat, ELECTRON_COUNT);
    electronMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const _dummyObj = new THREE.Object3D();
    const _tmpColor = new THREE.Color();
    const _cyanColor = col(0x38bdf8);
    const _amberColor = col(0xfbbf24);
    const _deepOrangeColor = col(0xff6b24);
    const _hotWhiteColor = col(0xfff4d6);
    const _spentColor = col(0x60a5fa);

    // High-contrast light-mode electron palette (deep cerulean -> vivid copper-orange, zero white-out)
    const _lightCyanColor = col(0x0284c7);
    const _lightAmberColor = col(0xd97706);
    const _lightDeepOrangeColor = col(0xc2410c);
    const _lightPeakColor = col(0xea580c);
    const _lightSpentColor = col(0x0369a1);

    for (let i = 0; i < ELECTRON_COUNT; i++) {
      electronMesh.setColorAt(i, _cyanColor);
    }
    physicsGroup.add(electronMesh);

    // 2b. Subtle Additive Coherent Bunch-Packet Core Halos riding strictly on the single coherent spiral bunch
    const BUNCH_HALO_COUNT = 5;
    const bunchHaloGeo = new THREE.SphereGeometry(0.072, 14, 14);
    const bunchHaloMats = [];
    const bunchHaloMeshes = [];
    for (let b = 0; b < BUNCH_HALO_COUNT; b++) {
      const hm = new THREE.MeshBasicMaterial({
        color: col(0xff8a3d),
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const hmMesh = new THREE.Mesh(bunchHaloGeo, hm);
      hmMesh.visible = false;
      physicsGroup.add(hmMesh);
      bunchHaloMats.push(hm);
      bunchHaloMeshes.push(hmMesh);
    }

    // Adiabatic Helical Guide-Track Curves (following compression into cavity & expansion into depressed collector)
    const helixTrailMat = new THREE.LineBasicMaterial({
      color: col(0x38bdf8),
      transparent: true,
      opacity: 0.0
    });
    const helixTrails = [];
    for (let h = 0; h < 3; h++) {
      const pts = [];
      const baseAng = (h / 3) * Math.PI * 2;
      for (let sIdx = 0; sIdx <= 150; sIdx++) {
        const sNorm = sIdx / 150;
        const x = -3.72 + sNorm * 6.85;
        const bRel = magneticProfile(x);
        const rGuide = clamp(0.145 / Math.sqrt(bRel), 0.135, 0.36);
        const rLarmor = clamp(0.055 / Math.sqrt(bRel), 0.042, 0.095);
        const collectLift = smoothstep(1.35, 3.15, x) * 1.28;
        const phi = baseAng + sNorm * 44.0;
        pts.push(new THREE.Vector3(
          x,
          Math.sin(baseAng) * rGuide + Math.sin(phi) * rLarmor + collectLift,
          Math.cos(baseAng) * rGuide + Math.cos(phi) * rLarmor
        ));
      }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), helixTrailMat);
      physicsGroup.add(line);
      helixTrails.push(line);
    }

    // 3. Custom GLSL Axially-Amplifying Standing/Rotating TE_{m,n} Caustic Cavity Shader
    //    Physically grows from ~0 at cavity entry -> peak coherent 170 GHz wave at cavity exit as bunching transfers energy
    const rfGroup = new THREE.Group();
    physicsGroup.add(rfGroup);

    const cavityModeMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uRfPhase: { value: 0 },
        uOpacity: { value: 0 },
        uBunching: { value: 0 },
        uCoreColor: { value: col(0xfff1cc) },
        uAccentColor: { value: col(0xe86a33) }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormalV;
        varying vec3 vViewDir;
        varying vec3 vLocalPos;
        void main() {
          vUv = uv;
          vLocalPos = position;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormalV = normalize(normalMatrix * normal);
          vViewDir = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uRfPhase;
        uniform float uOpacity;
        uniform float uBunching;
        uniform vec3 uCoreColor;
        uniform vec3 uAccentColor;
        varying vec2 vUv;
        varying vec3 vNormalV;
        varying vec3 vViewDir;
        varying vec3 vLocalPos;
        void main() {
          // Cylinder rotated -90 deg around Z: local x spans -0.91..+0.91 -> normalize zNorm = 0 (entry) -> 1 (exit)
          float zNorm = clamp((vLocalPos.x + 0.91) / 1.82, 0.0, 1.0);
          // Skewed growth envelope: energy builds up strictly as electron bunching develops along cavity length
          float growth = smoothstep(0.04, 0.58, zNorm) * sin(zNorm * 3.14159265);
          float axialEnv = pow(max(0.0, growth), 0.92);

          // Rotating helical TE wave locked to the coherent electron bunching spiral
          float theta = atan(vLocalPos.y, vLocalPos.z);
          float worldX = vLocalPos.x - 0.05;
          float az = 0.5 + 0.5 * cos(theta - (uRfPhase - worldX * 2.4));
          float caustic = pow(az, 2.2);

          // Longitudinal energy-extraction wave crests streaming toward Vlasov launcher
          float wavePulse = 0.76 + 0.24 * sin(zNorm * 14.0 - uTime * 9.0);

          // Soft Fresnel grazing highlight
          float ndotv = abs(dot(normalize(vNormalV), normalize(vViewDir)));
          float rim = mix(0.45, 1.0, pow(1.0 - ndotv, 1.3));

          vec3 c = mix(uAccentColor, uCoreColor, caustic * axialEnv * (0.45 + 0.55 * uBunching));
          float alpha = axialEnv * (0.16 + 0.76 * caustic) * wavePulse * rim * uOpacity * uBunching;
          gl_FragColor = vec4(c, clamp(alpha, 0.0, 0.86));
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    // Outer & inner concentric TE_{m,n} caustic shells inside the smooth open cavity [-0.95, +0.85]
    const cavityModeOuter = new THREE.Mesh(cylX(0.245, 0.245, 1.82, 48, true), cavityModeMat);
    cavityModeOuter.position.set(-0.05, 0, 0);
    rfGroup.add(cavityModeOuter);

    const cavityModeInner = new THREE.Mesh(cylX(0.165, 0.165, 1.76, 40, true), cavityModeMat);
    cavityModeInner.position.set(-0.05, 0, 0);
    rfGroup.add(cavityModeInner);

    // Internal coaxial Vlasov launcher -> helical cut -> quasi-optical mirror -> CVD diamond window RF beam path
    const launcherBeamPts = [
      new THREE.Vector3(0.85, 0.00, 0.00),
      new THREE.Vector3(2.05, 0.00, 0.00),
      new THREE.Vector3(2.95, 0.00, 0.00),
      new THREE.Vector3(3.48, -0.05, 0.00),
      new THREE.Vector3(3.88, -0.02, 0.00),
      new THREE.Vector3(4.25, 0.00, 0.00),
      new THREE.Vector3(4.85, 0.00, 0.00)
    ];
    const launcherCurve = new THREE.CatmullRomCurve3(launcherBeamPts);
    const internalBeamMat = new THREE.MeshBasicMaterial({
      color: col(0xe86a33),
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const internalBeam = new THREE.Mesh(new THREE.TubeGeometry(launcherCurve, 48, 0.115, 16, false), internalBeamMat);
    rfGroup.add(internalBeam);

    // Gaussian 170 GHz Output Beam with Traveling Millimeter-Wave Wavefront Ripples
    function makeVolumetricBeamMat(coreColorHex, edgeColorHex, rippleStrength) {
      return new THREE.ShaderMaterial({
        uniforms: {
          uOpacity: { value: 0.0 },
          uTime: { value: 0.0 },
          uCoreColor: { value: col(coreColorHex) },
          uEdgeColor: { value: col(edgeColorHex) },
          uRipple: { value: rippleStrength }
        },
        vertexShader: `
          varying vec3 vNormalV;
          varying vec3 vViewDir;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vNormalV = normalize(normalMatrix * normal);
            vViewDir = normalize(-mvPos.xyz);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform float uOpacity;
          uniform float uTime;
          uniform vec3 uCoreColor;
          uniform vec3 uEdgeColor;
          uniform float uRipple;
          varying vec3 vNormalV;
          varying vec3 vViewDir;
          varying vec2 vUv;
          void main() {
            float ndotv = abs(dot(normalize(vNormalV), normalize(vViewDir)));
            float radial = pow(ndotv, 1.6);
            float axialFade = smoothstep(0.0, 0.04, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
            float wave = 0.5 + 0.5 * sin(vUv.y * 54.0 - uTime * 16.0);
            float ripple = (1.0 - uRipple) + uRipple * (0.75 + 0.5 * pow(wave, 2.0));
            vec3 colOut = mix(uEdgeColor, uCoreColor, pow(ndotv, 1.3));
            float alpha = radial * axialFade * ripple * uOpacity;
            gl_FragColor = vec4(colOut, clamp(alpha, 0.0, 1.0));
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
    }

    const outBeamInnerMat = makeVolumetricBeamMat(0xfff1d6, 0xe86a33, 0.22);
    const outBeamInner = new THREE.Mesh(cylX(0.36, 0.22, 9.2, 36, true), outBeamInnerMat);
    outBeamInner.position.set(9.44, 0, 0);
    rfGroup.add(outBeamInner);

    const outBeamOuterMat = makeVolumetricBeamMat(0xe86a33, 0x9a2d08, 0.14);
    const outBeamOuter = new THREE.Mesh(cylX(0.76, 0.46, 9.2, 36, true), outBeamOuterMat);
    outBeamOuter.position.set(9.44, 0, 0);
    rfGroup.add(outBeamOuter);

    // =========================================================================
    // ENGINE STATE, PHYSICS TELEMETRY & CAMERA PRESETS (CLEAN — ZERO 3D LABELS)
    // =========================================================================
    const state = {
      theme: options.theme === 'light' ? 'light' : 'dark',
      lang: options.lang === 'he' ? 'he' : 'en',
      env: 'studio',
      cinemaPlaying: !prefersReducedMotion,
      cameraPreset: prefersReducedMotion ? 'beam' : 'cinema', // 'cinema' | 'random' | 'bunching' | 'beam' | 'hero'
      timelineSec: prefersReducedMotion ? 11.2 : 0.0,         // Start cleanly at t=0 (Stage 1 Random) or static beam frame when reduced-motion
      manualOverride: prefersReducedMotion,
      explode: 0.0,
      cutawayTarget: 1.0,
      cutaway: 1.0,
      beamInjectionTarget: 1.0,
      beamInjection: 1.0,
      resonanceIgnitionTarget: prefersReducedMotion ? 1.0 : 0.0,
      resonanceIgnition: prefersReducedMotion ? 1.0 : 0.0,
      rfLaunchTarget: prefersReducedMotion ? 1.0 : 0.0,
      rfLaunch: prefersReducedMotion ? 1.0 : 0.0,
      physicsPower: 1.0,
      timeScale: 1.0,
      b0Target: B0_PEAK,
      b0: B0_PEAK,
      vb: 80.0,
      ib: 42.0,
      showBField: true,
      showElectrons: true,
      showRF: true,
      lastPhase: ''
    };

    const PRESETS = {
      hero:     { theta: 0.34, phi: 1.20, radius: 13.8, target: new THREE.Vector3(-0.35, 0.00, 0) },
      random:   { theta: -0.22, phi: 1.26, radius: 6.7, target: new THREE.Vector3(-1.55, 0.05, 0) },
      bunching: { theta: 0.10, phi: 1.26, radius: 6.0, target: new THREE.Vector3(-0.35, 0.05, 0) },
      beam:     { theta: 0.42, phi: 1.20, radius: 9.6, target: new THREE.Vector3(1.55, 0.08, 0) }
    };

    const initPreset = prefersReducedMotion ? PRESETS.beam : PRESETS.random;
    const camState = {
      theta: initPreset.theta,
      phi: initPreset.phi,
      radius: initPreset.radius,
      target: initPreset.target.clone(),
      targetTheta: initPreset.theta,
      targetPhi: initPreset.phi,
      targetRadius: initPreset.radius,
      targetLook: initPreset.target.clone(),
      userDragging: false,
      userMoved: prefersReducedMotion,
      lastX: 0,
      lastY: 0,
      touchStartX: 0,
      touchStartY: 0,
      gestureLock: null,
      pinchDist: 0
    };

    // Continuous 14s C1 cutaway physics story:
    // 0.0-3.6s: Random Uncorrelated MIG Electron Injection (zero RF glow)
    // 3.6-8.8s: Cyclotron Resonance Ignition (omega ~= Omega_c) & Azimuthal Phase Bunching inside Open Cavity
    // 8.8-14.0s: Coherent 170 GHz / 1.20 MW Beam Extraction through Vlasov & CVD Diamond Window
    const camPosCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.0, 1.85, 6.4),  // 0.0s: Cutaway view of MIG & random cyan stream
      new THREE.Vector3(-1.9, 1.65, 6.1),  // 3.6s: Glide onto open cavity entry as resonance locks in
      new THREE.Vector3(-0.2, 1.50, 5.7),  // 6.4s: Architectural close-up across cavity bunching & growing wave
      new THREE.Vector3( 0.8, 1.55, 5.9),  // 8.8s: Peak bunching at cavity exit -> Vlasov transition
      new THREE.Vector3( 4.6, 2.30, 8.8)   // 14.0s: Hero 3/4 view of 170 GHz beam exiting CVD diamond window
    ], false, 'centripetal');

    const camLookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.85, 0.04, 0.0),
      new THREE.Vector3(-0.95, 0.04, 0.0),
      new THREE.Vector3(-0.15, 0.04, 0.0),
      new THREE.Vector3( 0.65, 0.08, 0.0),
      new THREE.Vector3( 1.95, 0.10, 0.0)
    ], false, 'centripetal');

    // Align initial camera pose cleanly on frame 0 (no abrupt jump on load)
    if (prefersReducedMotion) {
      const sinP = Math.sin(camState.phi);
      camera.position.set(
        camState.target.x + camState.radius * sinP * Math.sin(camState.theta),
        camState.target.y + camState.radius * Math.cos(camState.phi),
        camState.target.z + camState.radius * sinP * Math.cos(camState.theta)
      );
      camera.lookAt(camState.target);
    } else {
      camera.position.copy(camPosCurve.getPoint(0));
      camState.target.copy(camLookCurve.getPoint(0));
      camera.lookAt(camState.target);
    }

    function getPhaseFromState() {
      if (!state.manualOverride) {
        if (state.timelineSec >= 8.8) return 'beam';
        if (state.timelineSec >= 3.6) return 'bunching';
        return 'random';
      }
      if (state.cameraPreset === 'beam') return 'beam';
      if (state.resonanceIgnitionTarget > 0.35) return 'bunching';
      return 'random';
    }

    function computePhysics() {
      const gamma = 1 + (state.vb * 1e3) / 510998.95;
      const fcGHz = (27.99249 * state.b0) / gamma;
      const tunedGHz = fcGHz * DETUNE_OPT_RATIO;
      const fGHz = F_NOMINAL_GHZ + 0.35 * (tunedGHz - F_NOMINAL_GHZ);

      // Asymmetric gyrotron magnetic-detuning efficiency & ECM bunching coherence curve
      const detuneGHz = tunedGHz - F_NOMINAL_GHZ;
      const delta = detuneGHz / F_NOMINAL_GHZ;
      const sigma = delta > 0 ? 0.048 : 0.085;
      const resonanceFactor = Math.exp(-Math.pow(delta / sigma, 2));
      const etaEl = Math.max(0.04, 0.35714 * resonanceFactor);
      const effTotalPct = clamp((etaEl / (1 - 0.16)) * 100, 4.5, 48.0);
      const pBeamMW = (state.vb * state.ib) / 1000.0;

      const phase = getPhaseFromState();
      const rfScale = clamp01(resonanceFactor);
      const activeBunch = state.resonanceIgnition * rfScale;
      const coherencePct = clamp(
        state.beamInjection > 0.05 ? (8 + activeBunch * 86) : 0,
        0,
        96
      );
      const pOutMW = pBeamMW * etaEl * activeBunch * Math.max(state.rfLaunch, state.resonanceIgnition * 0.25);

      // Strict magnetic-field resonance lock (immediate on B0 tuning — never lagged or falsely detuned in Stage 1/2)
      const isFieldInResonance = Math.abs(state.b0 - B0_PEAK) <= B0_RESONANCE_HALF_WIDTH;
      const inResonance = isFieldInResonance && (phase !== 'random');

      return {
        gamma,
        fcGHz,
        fGHz,
        detuneGHz,
        etaEl,
        effPct: effTotalPct,
        pOutMW,
        rfScale,
        activeBunch,
        coherencePct,
        isFieldInResonance,
        inResonance,
        phase
      };
    }

    function getTelemetry() {
      const phys = computePhysics();
      return {
        fGHz: Number(phys.fGHz.toFixed(1)),
        pOutMW: Number(phys.pOutMW.toFixed(2)),
        effPct: Number(phys.effPct.toFixed(1)),
        gamma: Number(phys.gamma.toFixed(3)),
        b0: Number(state.b0.toFixed(2)),
        coherencePct: Math.round(phys.coherencePct),
        detuneGHz: Number(phys.detuneGHz.toFixed(1)),
        isFieldInResonance: phys.isFieldInResonance,
        inResonance: phys.inResonance,
        rfScale: Number(phys.rfScale.toFixed(3)),
        beamInjection: Number(state.beamInjection.toFixed(3)),
        resonanceIgnition: Number(state.resonanceIgnition.toFixed(3)),
        phase: phys.phase,
        stage: state.manualOverride ? state.cameraPreset : 'cinema',
        timelineSec: Number(state.timelineSec.toFixed(2)),
        durationSec: DURATION,
        cinemaPlaying: state.cinemaPlaying,
        timeScale: state.timeScale,
        reducedMotion: prefersReducedMotion
      };
    }

    // Pre-allocated live ECM frame packet (zero per-frame GC allocation) for 60fps Phase-Bunching & Resonance Scopes
    const _ecmFrame = {
      rfPhase: 0,
      simTime: 0,
      beamInjection: 1,
      resonanceIgnition: 0,
      bunchGain: 0,
      rfAmplitude: 0,
      coherencePct: 0,
      rfScale: 1,
      b0: B0_PEAK,
      b0Peak: B0_PEAK,
      pOutMW: 0,
      isFieldInResonance: true,
      inResonance: false,
      phase: 'random',
      isLight: false
    };

    function applyThemeAndEnv() {
      const isLight = state.theme === 'light';
      const isHall = state.env === 'hall';
      const useLightMaterials = isLight && !isHall;

      hallGroup.visible = isHall;
      if (isHall) {
        scene.environment = hallEnvRT.texture;
        floorMat.map = hallFloorTex;
        renderer.toneMappingExposure = 1.28;
      } else if (isLight) {
        scene.environment = lightEnvRT.texture;
        floorMat.map = lightFloorTex;
        renderer.toneMappingExposure = 1.18;
      } else {
        scene.environment = darkEnvRT.texture;
        floorMat.map = darkFloorTex;
        renderer.toneMappingExposure = 1.34;
      }
      floorMat.needsUpdate = true;

      // Switch emissive RF/beam/halo materials between NormalBlending (high-contrast copper-orange on light backdrop)
      // and AdditiveBlending (luminous plasma on dark backdrop) so nothing washes out to white in Light mode.
      const beamBlend = useLightMaterials ? THREE.NormalBlending : THREE.AdditiveBlending;

      cavityModeMat.blending = beamBlend;
      cavityModeMat.uniforms.uCoreColor.value.copy(useLightMaterials ? col(0xea580c) : col(0xfff1cc));
      cavityModeMat.uniforms.uAccentColor.value.copy(useLightMaterials ? col(0xc2410c) : col(0xe86a33));
      cavityModeMat.needsUpdate = true;

      internalBeamMat.blending = beamBlend;
      internalBeamMat.color.copy(useLightMaterials ? col(0xc2410c) : col(0xe86a33));
      internalBeamMat.needsUpdate = true;

      outBeamInnerMat.blending = beamBlend;
      outBeamInnerMat.uniforms.uCoreColor.value.copy(useLightMaterials ? col(0xf97316) : col(0xfff1d6));
      outBeamInnerMat.uniforms.uEdgeColor.value.copy(useLightMaterials ? col(0xd94e14) : col(0xe86a33));
      outBeamInnerMat.needsUpdate = true;

      outBeamOuterMat.blending = beamBlend;
      outBeamOuterMat.uniforms.uCoreColor.value.copy(useLightMaterials ? col(0xea580c) : col(0xe86a33));
      outBeamOuterMat.uniforms.uEdgeColor.value.copy(useLightMaterials ? col(0xc2410c) : col(0x9a2d08));
      outBeamOuterMat.needsUpdate = true;

      for (let b = 0; b < bunchHaloMats.length; b++) {
        bunchHaloMats[b].blending = beamBlend;
        bunchHaloMats[b].color.copy(useLightMaterials ? col(0xd94e14) : col(0xff8a3d));
        bunchHaloMats[b].needsUpdate = true;
      }

      if (diamondGlintMat) {
        diamondGlintMat.blending = beamBlend;
        diamondGlintMat.uniforms.uAccent.value.copy(useLightMaterials ? col(0xd94e14) : col(0xe86a33));
        diamondGlintMat.uniforms.uIce.value.copy(useLightMaterials ? col(0x0284c7) : col(0xbae6fd));
        diamondGlintMat.needsUpdate = true;
      }

      // Deepen magnetic field lines, helix trails, and electron emissive shading in Light mode
      bFieldGroup.userData.mat.color.copy(useLightMaterials ? col(0x0284c7) : col(0x38bdf8));
      helixTrailMat.color.copy(useLightMaterials ? col(0x0284c7) : col(0x38bdf8));
      electronMat.emissive.copy(useLightMaterials ? col(0x161616) : col(0x3a3a3a));
      electronMat.emissiveIntensity = useLightMaterials ? 0.22 : 0.9;
      electronMat.roughness = useLightMaterials ? 0.26 : 0.16;
    }

    // =========================================================================
    // POINTER, TOUCH (1-FINGER ORBIT + 2-FINGER PINCH) & SCROLL-SAFE WHEEL
    // =========================================================================
    const domEl = renderer.domElement;

    function syncOrbitFromCamera() {
      const offset = camera.position.clone().sub(camState.target);
      const r = Math.max(3.6, offset.length());
      camState.radius = camState.targetRadius = r;
      camState.phi = camState.targetPhi = clamp(Math.acos(clamp(offset.y / r, -1, 1)), 0.24, Math.PI * 0.48);
      camState.theta = camState.targetTheta = Math.atan2(offset.x, offset.z);
      camState.targetLook.copy(camState.target);
    }

    function engageManualOrbit() {
      if (state.cameraPreset === 'cinema' && !camState.userMoved) {
        syncOrbitFromCamera();
      }
      camState.userMoved = true;
      state.cameraPreset = 'custom';
    }

    function onPointerDown(e) {
      if (e.pointerType === 'touch') return; // handled by dedicated touch listeners for 1-finger + 2-finger pinch
      engageManualOrbit();
      camState.userDragging = true;
      camState.lastX = e.clientX;
      camState.lastY = e.clientY;
      domEl.style.cursor = 'grabbing';
    }

    function onPointerMove(e) {
      if (!camState.userDragging || e.pointerType === 'touch') return;
      const dx = e.clientX - camState.lastX;
      const dy = e.clientY - camState.lastY;
      camState.lastX = e.clientX;
      camState.lastY = e.clientY;
      camState.targetTheta -= dx * 0.0065;
      camState.targetPhi = clamp(camState.targetPhi - dy * 0.0055, 0.24, Math.PI * 0.48);
      if (rafId === null) renderNow(true);
    }

    function onPointerUp() {
      if (camState.userDragging) {
        camState.userDragging = false;
        domEl.style.cursor = 'grab';
      }
    }

    // Scroll-safe wheel: NEVER hijack normal page scroll! Only zoom when Ctrl/Meta is pressed.
    function onWheel(e) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      engageManualOrbit();
      camState.targetRadius = clamp(camState.targetRadius + e.deltaY * 0.01, 3.6, 20.0);
      if (rafId === null) renderNow(true);
    }

    function getTouchDist(t0, t1) {
      const dx = t0.clientX - t1.clientX;
      const dy = t0.clientY - t1.clientY;
      return Math.hypot(dx, dy);
    }

    // Directional gesture-locked touch controls:
    // - 2-finger pinch locks immediately to 'pinch' and prevents browser zoom
    // - 1-finger drag waits > 8px: horizontal locks 'orbit' (preventDefault), vertical locks 'scroll' (native page scroll)
    function onTouchStart(e) {
      if (e.touches.length === 1) {
        camState.touchStartX = e.touches[0].clientX;
        camState.touchStartY = e.touches[0].clientY;
        camState.lastX = e.touches[0].clientX;
        camState.lastY = e.touches[0].clientY;
        camState.gestureLock = null;
        camState.userDragging = false;
        camState.pinchDist = 0;
      } else if (e.touches.length === 2) {
        camState.gestureLock = 'pinch';
        camState.userDragging = false;
        if (e.cancelable) e.preventDefault();
        engageManualOrbit();
        camState.pinchDist = getTouchDist(e.touches[0], e.touches[1]);
      }
    }

    function onTouchMove(e) {
      if (e.touches.length === 2) {
        camState.gestureLock = 'pinch';
        if (e.cancelable) e.preventDefault();
        engageManualOrbit();
        const dist = getTouchDist(e.touches[0], e.touches[1]);
        if (camState.pinchDist > 0) {
          const delta = camState.pinchDist - dist;
          camState.targetRadius = clamp(camState.targetRadius + delta * 0.028, 3.6, 20.0);
          if (rafId === null) renderNow(true);
        }
        camState.pinchDist = dist;
        return;
      }

      if (e.touches.length === 1) {
        if (camState.gestureLock === 'scroll') return;

        const x = e.touches[0].clientX;
        const y = e.touches[0].clientY;

        if (camState.gestureLock === null) {
          const totalDx = x - camState.touchStartX;
          const totalDy = y - camState.touchStartY;
          if (Math.hypot(totalDx, totalDy) <= 8) return;

          if (Math.abs(totalDx) > Math.abs(totalDy)) {
            camState.gestureLock = 'orbit';
            camState.userDragging = true;
            engageManualOrbit();
            camState.lastX = x;
            camState.lastY = y;
          } else {
            camState.gestureLock = 'scroll';
            camState.userDragging = false;
            return;
          }
        }

        if (camState.gestureLock === 'orbit') {
          if (e.cancelable) e.preventDefault();
          const dx = x - camState.lastX;
          const dy = y - camState.lastY;
          camState.lastX = x;
          camState.lastY = y;
          camState.targetTheta -= dx * 0.0075;
          camState.targetPhi = clamp(camState.targetPhi - dy * 0.0065, 0.24, Math.PI * 0.48);
          if (rafId === null) renderNow(true);
        }
      }
    }

    function onTouchEnd(e) {
      if (e.touches.length < 2) camState.pinchDist = 0;
      if (e.touches.length === 0) {
        camState.userDragging = false;
        camState.gestureLock = null;
      } else if (e.touches.length === 1) {
        camState.gestureLock = null;
        camState.userDragging = false;
        camState.touchStartX = camState.lastX = e.touches[0].clientX;
        camState.touchStartY = camState.lastY = e.touches[0].clientY;
      }
    }

    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('wheel', onWheel, { passive: false });
    domEl.addEventListener('touchstart', onTouchStart, { passive: false });
    domEl.addEventListener('touchmove', onTouchMove, { passive: false });
    domEl.addEventListener('touchend', onTouchEnd, { passive: true });
    domEl.addEventListener('touchcancel', onTouchEnd, { passive: true });

    // =========================================================================
    // SIMULATION UPDATE LOOP + INTERSECTION / VISIBILITY / RESIZE OBSERVERS
    // =========================================================================
    let rafId = null;
    let isVisible = true;
    let isDocumentHidden = typeof document !== 'undefined' ? !!document.hidden : false;
    let isDisposed = false;
    let lastNow = performance.now();
    let telemetryTimer = 0;
    let simTimeSec = 0;
    let rfPhaseGlobal = 0.6;

    function applyCameraImmediate() {
      const useSpline = state.cameraPreset === 'cinema' && !camState.userMoved;
      if (useSpline) {
        const u = clamp01(state.timelineSec / DURATION);
        const uSmooth = u < 0.05
          ? smoothstep(0, 0.05, u) * 0.05
          : (u > 0.95 ? 0.95 + smoothstep(0.95, 1, u) * 0.05 : u);
        camera.position.copy(camPosCurve.getPoint(uSmooth));
        camState.target.copy(camLookCurve.getPoint(uSmooth));
        camera.lookAt(camState.target);
      } else {
        camState.theta = camState.targetTheta;
        camState.phi = camState.targetPhi;
        camState.radius = camState.targetRadius;
        camState.target.copy(camState.targetLook);
        const sinPhi = Math.sin(camState.phi);
        camera.position.set(
          camState.target.x + camState.radius * sinPhi * Math.sin(camState.theta),
          camState.target.y + camState.radius * Math.cos(camState.phi),
          camState.target.z + camState.radius * sinPhi * Math.cos(camState.theta)
        );
        camera.lookAt(camState.target);
      }
    }

    function updateDirector(dt) {
      if (state.cinemaPlaying) {
        state.timelineSec += dt * state.timeScale;
        if (state.timelineSec > DURATION) {
          state.timelineSec = 0.0;
          if (state.cameraPreset === 'cinema') camState.userMoved = false;
        }
      }

      const t = state.timelineSec;
      const b0Rate = 1 - Math.exp(-dt * 28.0);
      state.b0 = lerp(state.b0, state.b0Target, b0Rate);
      state.explode = lerp(state.explode, 0.0, 1 - Math.exp(-dt * 12.0));

      if (!state.manualOverride) {
        // 14s silky 3-stage ECM story (always cleanly cutaway so the internal beam & bunching are immediately visible):
        // 0.0-3.6s: Random uncorrelated MIG electrons (ZERO RF)
        // 3.6-8.8s: Cyclotron Resonance Ignition (omega ~= Omega_c) -> Phase Bunching -> Cavity RF buildup
        // 8.8-14.0s: Full 170 GHz / 1.20 MW coherent beam launch through diamond window
        const storyRate = 1 - Math.exp(-dt * 12.0);
        state.cutaway = lerp(state.cutaway, state.cutawayTarget, storyRate);
        state.beamInjection = lerp(state.beamInjection, 1.0, storyRate);
        const resGoal = smoothstep(3.6, 4.8, t);
        const rfGoal = 0.25 * smoothstep(3.8, 5.2, t) + 0.75 * smoothstep(8.2, 9.8, t);
        state.resonanceIgnition = lerp(state.resonanceIgnition, resGoal, storyRate);
        state.rfLaunch = lerp(state.rfLaunch, rfGoal, storyRate);
        state.physicsPower = 1.0;
      } else {
        // Crisp, responsive convergence when switching stages or dragging controls manually
        const manualRate = 1 - Math.exp(-dt * 18.0);
        state.cutaway = lerp(state.cutaway, state.cutawayTarget, manualRate);
        state.beamInjection = lerp(state.beamInjection, state.beamInjectionTarget, manualRate);
        state.resonanceIgnition = lerp(state.resonanceIgnition, state.resonanceIgnitionTarget, manualRate);
        state.rfLaunch = lerp(state.rfLaunch, state.rfLaunchTarget, manualRate);
        state.physicsPower = Math.max(state.beamInjection, state.resonanceIgnition);
      }

      const phase = getPhaseFromState();
      if (phase !== state.lastPhase) {
        state.lastPhase = phase;
        if (typeof options.onPhaseChange === 'function') {
          options.onPhaseChange(phase, getTelemetry());
        }
      }

      // Camera update: cinema spline vs damped spherical orbit
      const useSpline = state.cameraPreset === 'cinema' && !camState.userMoved;
      const damp = 1 - Math.exp(-dt * 7.5);

      if (useSpline) {
        const u = clamp01(t / DURATION);
        const uSmooth = u < 0.05
          ? smoothstep(0, 0.05, u) * 0.05
          : (u > 0.95 ? 0.95 + smoothstep(0.95, 1, u) * 0.05 : u);
        const pos = camPosCurve.getPoint(uSmooth);
        const look = camLookCurve.getPoint(uSmooth);
        camera.position.lerp(pos, damp);
        camState.target.lerp(look, damp);
        camera.lookAt(camState.target);
      } else {
        camState.theta = lerp(camState.theta, camState.targetTheta, damp);
        camState.phi = lerp(camState.phi, camState.targetPhi, damp);
        camState.radius = lerp(camState.radius, camState.targetRadius, damp);
        camState.target.lerp(camState.targetLook, damp);

        const sinPhi = Math.sin(camState.phi);
        camera.position.set(
          camState.target.x + camState.radius * sinPhi * Math.sin(camState.theta),
          camState.target.y + camState.radius * Math.cos(camState.phi),
          camState.target.z + camState.radius * sinPhi * Math.cos(camState.theta)
        );
        camera.lookAt(camState.target);
      }
    }

    function updatePartsAndPhysics(nowSec, stepDt) {
      const globalAssemble = 1.0 - state.explode;

      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const localAssemble = smoothstep(p.order * 0.78, p.order * 0.78 + 0.22, globalAssemble);
        const expT = 1.0 - localAssemble;

        p.mesh.position.lerpVectors(p.homePos, p.explodePos, expT);
        p.mesh.rotation.set(
          lerp(p.homeRot.x, p.explodeRot.x, expT),
          lerp(p.homeRot.y, p.explodeRot.y, expT),
          lerp(p.homeRot.z, p.explodeRot.z, expT)
        );

        if (p.isCutawayHalf) {
          const cT = state.cutaway;
          if (cT > 0.001) {
            p.mesh.position.addScaledVector(p.cutOffset, cT * cT);
            p.mesh.scale.setScalar(Math.max(0.001, 1.0 - smoothstep(0.55, 0.98, cT)));
            p.mesh.visible = cT < 0.98;
          } else {
            p.mesh.scale.setScalar(1.0);
            p.mesh.visible = true;
          }
        }
      }

      const pwr = state.physicsPower;
      const inj = state.beamInjection;
      const resIgn = state.resonanceIgnition;
      const launch = state.rfLaunch;
      const extLaunch = smoothstep(0.28, 0.96, launch);
      const phys = computePhysics();
      const bunchGain = resIgn * phys.rfScale;
      const rfActive = bunchGain * Math.max(launch, resIgn * 0.25);

      // Background & lighting balance for dark / light / hall
      const isLight = state.theme === 'light';
      const isHall = state.env === 'hall';
      const useLightColors = isLight && !isHall;
      const baseBg = isHall ? hallBg : (isLight ? lightBg : darkBg);
      if (isLight && !isHall) {
        scene.background.copy(baseBg);
      } else {
        scene.background.copy(baseBg).lerp(physicsDarkBg, pwr * 0.30);
      }
      scene.fog.color.copy(scene.background);

      const lightScale = isLight ? lerp(1.18, 1.08, pwr) : lerp(isHall ? 1.25 : 1.05, 0.88, pwr);
      keyLight.intensity = 4.3 * lightScale;
      fillLight.intensity = 2.1 * lightScale;
      rimLight.intensity = 2.5 * lerp(1.0, 0.92, pwr);
      ambientLight.intensity = (isLight ? 1.15 : 0.88) * lightScale;

      // Dynamic internal physics lights (RF cavity builds in Stage 2; external output beam fires in Stage 3!)
      const pulse = 0.92 + 0.08 * Math.sin(nowSec * 10.5);
      cavityLight.intensity = bunchGain * 1.95 * pulse * (state.showRF ? 1 : 0);
      beamLight.intensity = bunchGain * extLaunch * 3.1 * pulse * (state.showRF ? 1 : 0);
      cathodeLight.intensity = inj * 1.65 * (state.showElectrons ? 1 : 0);
      MAT.cathodeGlow.emissiveIntensity = inj * 1.75;
      MAT.windowGlass.emissiveIntensity = 0.06 + bunchGain * extLaunch * 0.62 * (state.showRF ? 1 : 0);

      if (diamondGlintMat) {
        diamondGlintMat.uniforms.uTime.value = nowSec;
        diamondGlintMat.uniforms.uPower.value = bunchGain * extLaunch * (state.showRF ? 1 : 0);
      }

      // Magnetic field lines softly visible inside cutaway bore
      bFieldGroup.visible = state.showBField && (inj > 0.02 || state.cutaway > 0.35);
      bFieldGroup.userData.mat.opacity = Math.max(inj, state.cutaway * 0.55) * (useLightColors ? 0.28 : 0.16) * (state.b0 / B0_PEAK);

      // Properly integrated RF phase (zero phase jump/teleportation when dragging B0 after any elapsed time)
      const omegaC = 5.6 * (state.b0 / B0_PEAK) / phys.gamma;
      if (stepDt > 0) {
        rfPhaseGlobal = (rfPhaseGlobal + stepDt * omegaC) % (Math.PI * 2000);
      }

      // Cavity RF mode grows from electron bunching (Stage 2+); external 170 GHz beam fires in Stage 3!
      rfGroup.visible = state.showRF && bunchGain > 0.015;
      cavityModeMat.uniforms.uTime.value = nowSec;
      cavityModeMat.uniforms.uRfPhase.value = rfPhaseGlobal;
      cavityModeMat.uniforms.uBunching.value = bunchGain;
      cavityModeMat.uniforms.uOpacity.value = bunchGain * (useLightColors ? 0.72 : 0.78) * pulse;

      internalBeamMat.opacity = bunchGain * launch * (useLightColors ? 0.56 : 0.42) * pulse;
      outBeamInnerMat.uniforms.uOpacity.value = bunchGain * extLaunch * (useLightColors ? 0.88 : 0.96);
      outBeamInnerMat.uniforms.uTime.value = nowSec;
      outBeamOuterMat.uniforms.uOpacity.value = bunchGain * extLaunch * (useLightColors ? 0.38 : 0.60);
      outBeamOuterMat.uniforms.uTime.value = nowSec;

      // Relativistic Electron Beam: Random Uncorrelated MIG -> Cyclotron Resonance -> Sharp Single-Spiral Azimuthal Phase Bunching -> Depressed Collector
      const elecVis = state.showElectrons && inj > 0.02;
      electronMesh.visible = elecVis;
      electronMat.opacity = inj;
      helixTrailMat.opacity = inj * (useLightColors ? 0.18 : 0.09);
      for (let h = 0; h < helixTrails.length; h++) {
        helixTrails[h].visible = elecVis;
      }

      if (elecVis) {
        const axialSpeed = 0.19 * Math.sqrt(state.vb / 80.0);
        const cCyan = useLightColors ? _lightCyanColor : _cyanColor;
        const cAmber = useLightColors ? _lightAmberColor : _amberColor;
        const cDeepOrange = useLightColors ? _lightDeepOrangeColor : _deepOrangeColor;
        const cPeak = useLightColors ? _lightPeakColor : _hotWhiteColor;
        const cSpent = useLightColors ? _lightSpentColor : _spentColor;

        for (let i = 0; i < ELECTRON_COUNT; i++) {
          const d = electronData[i];
          const sPos = (d.s0 + nowSec * axialSpeed * d.speedJitter) % 1.0;
          const xBase = -3.72 + sPos * 6.85; // MIG (-3.72) -> Cavity (-0.95..+0.85) -> Depressed Collector (+3.13)

          const bRel = magneticProfile(xBase);
          const rGuideBase = clamp(0.142 / Math.sqrt(bRel), 0.128, 0.34);

          // Axial envelopes:
          // - Before x = -1.00: pure random incoherent motion (localBunch = 0)
          // - x = -1.00..-0.10: cyclotron resonance onset & relativistic phase convergence
          // - x = -0.10..+0.88: razor-sharp helical phase bunching & energy transfer
          // - x > +1.15: spent electrons diverging into upper depressed collector
          const bunchEnv = smoothstep(-1.00, -0.05, xBase) * (1.0 - smoothstep(0.84, 1.55, xBase));
          const peakExtract = smoothstep(-0.35, 0.68, xBase) * (1.0 - smoothstep(1.02, 1.80, xBase));
          const spentEnv = smoothstep(1.12, 2.45, xBase);

          const localBunch = bunchEnv * bunchGain;
          const localExtract = peakExtract * bunchGain;

          // Larmor orbit visibly contracts ~42% as transverse kinetic energy transfers into coherent 170 GHz wave
          const larmorBase = clamp(0.062 / Math.sqrt(bRel), 0.038, 0.11) * (B0_PEAK / state.b0);
          const rLarmor = larmorBase * (1.0 - 0.42 * localExtract);
          const rGuide = rGuideBase + d.radialJitter * (1.0 - 0.85 * localBunch);

          // Exact negative-safe periodic wrapping (wrapPi) — zero jumps, smooth liquid compression into 1 crisp rotating helical bunch!
          const targetWaveAng = rfPhaseGlobal - xBase * 2.4;
          const rawGuideAng = d.guideAng + rfPhaseGlobal * 0.28 * d.omegaJitter;
          const dGuide = wrapPi(rawGuideAng - targetWaveAng);
          const guideBunchAng = targetWaveAng + dGuide * (1.0 - 0.88 * localBunch);

          const rawPhi = d.phi0 + rfPhaseGlobal * d.omegaJitter + sPos * 20.0 * d.omegaJitter;
          const dPhi = wrapPi(rawPhi - targetWaveAng);
          const bunchedPhi = targetWaveAng + dPhi * (1.0 - 0.94 * localBunch);

          // Subtle axial density compression reinforcing the discrete bunch ribbon
          const x = xBase - Math.sin(dGuide) * 0.055 * localBunch;
          const collectLift = smoothstep(1.25, 3.08, x) * 1.32;

          const gy = Math.sin(guideBunchAng) * rGuide + Math.sin(bunchedPhi) * rLarmor + collectLift;
          const gz = Math.cos(guideBunchAng) * rGuide + Math.cos(bunchedPhi) * rLarmor;

          _dummyObj.position.set(x, gy, gz);
          const pScale = 0.82 + 0.44 * localExtract + 0.12 * localBunch - 0.14 * spentEnv;
          _dummyObj.scale.setScalar(pScale);
          _dummyObj.updateMatrix();
          electronMesh.setMatrixAt(i, _dummyObj.matrix);

          // Unmistakable visual energy transition (high-contrast in both Dark and Light themes)
          if (spentEnv > 0.05) {
            _tmpColor.copy(bunchGain > 0.15 ? cDeepOrange : cCyan).lerp(cSpent, spentEnv);
          } else if (localExtract > 0.06) {
            _tmpColor.copy(cAmber).lerp(cDeepOrange, clamp01(localExtract * 1.15));
            if (localExtract > 0.62) {
              _tmpColor.lerp(cPeak, clamp01((localExtract - 0.62) * 1.4));
            }
          } else {
            _tmpColor.copy(cCyan).lerp(cAmber, localBunch);
          }
          electronMesh.setColorAt(i, _tmpColor);
        }
        electronMesh.instanceMatrix.needsUpdate = true;
        if (electronMesh.instanceColor) electronMesh.instanceColor.needsUpdate = true;
      }

      // 2b. Coherent Bunch-Core Energy Halos riding the exact coherent helical ridge inside the cavity
      const haloActive = elecVis && state.showRF && bunchGain > 0.14;
      for (let b = 0; b < BUNCH_HALO_COUNT; b++) {
        const hmMesh = bunchHaloMeshes[b];
        const hmMat = bunchHaloMats[b];
        hmMesh.visible = haloActive;
        if (!haloActive) continue;
        const u = ((nowSec * 0.34 + b / BUNCH_HALO_COUNT) % 1.0);
        const hx = -0.35 + u * 1.22;
        const hEnv = Math.sin(u * Math.PI) * smoothstep(0.05, 0.50, u);
        const waveAng = rfPhaseGlobal - hx * 2.4;
        const rH = 0.14;
        hmMesh.position.set(hx, Math.sin(waveAng) * rH, Math.cos(waveAng) * rH);
        const hScale = 0.72 + 0.58 * hEnv * bunchGain;
        hmMesh.scale.set(1.25 * hScale, hScale, hScale);
        hmMat.opacity = hEnv * bunchGain * (useLightColors ? 0.34 : 0.42) * pulse;
      }

      // Push zero-allocation live ECM state to the 60fps Phase-Bunching & Resonance Scopes
      if (typeof options.onFrame === 'function') {
        _ecmFrame.rfPhase = rfPhaseGlobal;
        _ecmFrame.simTime = nowSec;
        _ecmFrame.beamInjection = inj;
        _ecmFrame.resonanceIgnition = resIgn;
        _ecmFrame.bunchGain = bunchGain;
        _ecmFrame.rfAmplitude = rfActive;
        _ecmFrame.coherencePct = phys.coherencePct;
        _ecmFrame.rfScale = phys.rfScale;
        _ecmFrame.b0 = state.b0;
        _ecmFrame.b0Peak = B0_PEAK;
        _ecmFrame.pOutMW = phys.pOutMW;
        _ecmFrame.isFieldInResonance = phys.isFieldInResonance;
        _ecmFrame.inResonance = phys.inResonance;
        _ecmFrame.phase = phys.phase;
        _ecmFrame.isLight = useLightColors;
        options.onFrame(_ecmFrame);
      }
    }

    function renderNow(snapToTargets) {
      if (isDisposed) return;
      if (snapToTargets) {
        state.b0 = state.b0Target;
        state.cutaway = state.cutawayTarget;
        if (state.manualOverride) {
          state.beamInjection = state.beamInjectionTarget;
          state.resonanceIgnition = state.resonanceIgnitionTarget;
          state.rfLaunch = state.rfLaunchTarget;
          state.physicsPower = Math.max(state.beamInjection, state.resonanceIgnition);
        }
        applyCameraImmediate();
      }
      const phase = getPhaseFromState();
      if (phase !== state.lastPhase) {
        state.lastPhase = phase;
        if (typeof options.onPhaseChange === 'function') {
          options.onPhaseChange(phase, getTelemetry());
        }
      }
      updatePartsAndPhysics(simTimeSec, 0);
      renderer.render(scene, camera);
      if (typeof options.onTelemetry === 'function') {
        options.onTelemetry(getTelemetry());
      }
    }

    function shouldRunLoop() {
      return !isDisposed && isVisible && !isDocumentHidden && (!prefersReducedMotion || state.cinemaPlaying);
    }

    function frame(now) {
      if (!shouldRunLoop()) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(frame);

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const stepDt = dt * state.timeScale;
      simTimeSec += stepDt;

      updateDirector(dt);
      updatePartsAndPhysics(simTimeSec, stepDt);
      renderer.render(scene, camera);

      telemetryTimer += dt;
      if (telemetryTimer >= 0.1 && typeof options.onTelemetry === 'function') {
        telemetryTimer = 0;
        options.onTelemetry(getTelemetry());
      }
    }

    function startLoop() {
      if (!shouldRunLoop() || rafId !== null) return;
      lastNow = performance.now();
      rafId = requestAnimationFrame(frame);
    }

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function syncLoopState() {
      if (shouldRunLoop()) startLoop();
      else stopLoop();
    }

    function onVisibilityChange() {
      isDocumentHidden = !!document.hidden;
      syncLoopState();
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibilityChange);
    }

    function onReducedMotionChange(e) {
      prefersReducedMotion = !!(e && e.matches);
      if (prefersReducedMotion) {
        state.cinemaPlaying = false;
        syncLoopState();
        renderNow(true);
      } else {
        syncLoopState();
      }
    }
    if (reducedMotionQuery) {
      if (typeof reducedMotionQuery.addEventListener === 'function') {
        reducedMotionQuery.addEventListener('change', onReducedMotionChange);
      } else if (typeof reducedMotionQuery.addListener === 'function') {
        reducedMotionQuery.addListener(onReducedMotionChange);
      }
    }

    // ResizeObserver for clean desktop & mobile resizing
    function handleResize() {
      if (isDisposed) return;
      const w = Math.max(containerEl.clientWidth || 1, 1);
      const h = Math.max(containerEl.clientHeight || 1, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      if (rafId === null) renderNow(false);
    }

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(containerEl);
    } else {
      window.addEventListener('resize', handleResize);
    }

    // Observe the entire .g3d-shell (3D canvas + sliders + 2D Lab Strip) so scrolling to the
    // Dual Physics Lab Strip or B0 slider on mobile keeps the simulation & 2D canvases live!
    const observeEl = (typeof containerEl.closest === 'function' && containerEl.closest('.g3d-shell')) || containerEl;
    let intersectionObserver = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isVisible = !!(entry && entry.isIntersecting);
          syncLoopState();
        },
        { threshold: 0.01 }
      );
      intersectionObserver.observe(observeEl);
    }

    // Initial setup & immediate first-frame render (populates 3D + 2D scopes cleanly on load)
    applyThemeAndEnv();
    renderNow(prefersReducedMotion);
    syncLoopState();

    // =========================================================================
    // PUBLIC CONTROLLER API
    // =========================================================================
    const controller = {
      setTheme(theme) {
        state.theme = theme === 'light' ? 'light' : 'dark';
        applyThemeAndEnv();
        renderNow(false);
      },

      setLang(lang) {
        state.lang = lang === 'he' ? 'he' : 'en';
      },

      setCinema(playing) {
        state.cinemaPlaying = !!playing;
        if (state.cinemaPlaying) {
          state.manualOverride = false;
          if (state.cameraPreset === 'cinema') camState.userMoved = false;
        }
        syncLoopState();
        renderNow(false);
      },

      setPlaying(playing) {
        this.setCinema(playing);
      },

      setTimeline(tSec) {
        const val = Number(tSec);
        if (!Number.isFinite(val)) return;
        state.timelineSec = clamp(val, 0, DURATION);
        state.manualOverride = false;
        renderNow(false);
      },

      setStage(stage) {
        if (stage === 'cinema') {
          state.cameraPreset = 'cinema';
          camState.userMoved = false;
          state.manualOverride = false;
          state.cinemaPlaying = true;
          syncLoopState();
          renderNow(false);
          return;
        }
        const p = PRESETS[stage] || PRESETS.bunching;
        if (state.cameraPreset === 'cinema' && !camState.userMoved) {
          syncOrbitFromCamera();
        }
        state.cameraPreset = stage;
        camState.userMoved = true;
        camState.targetTheta = p.theta;
        camState.targetPhi = p.phi;
        camState.targetRadius = p.radius;
        camState.targetLook.copy(p.target);

        state.manualOverride = true;
        state.cinemaPlaying = false;
        state.beamInjectionTarget = 1.0;
        if (stage === 'random') {
          state.resonanceIgnitionTarget = 0.0;
          state.rfLaunchTarget = 0.0;
        } else if (stage === 'bunching') {
          // Intense coherent bunching & cavity standing wave without full external beam launch
          state.resonanceIgnitionTarget = 1.0;
          state.rfLaunchTarget = 0.25;
        } else {
          // Full 1.20 MW / 170 GHz beam launching out the CVD diamond window
          state.resonanceIgnitionTarget = 1.0;
          state.rfLaunchTarget = 1.0;
        }

        // Snap physics states immediately to stage targets so telemetry (0.00 / 0.30 / 1.20 MW) & 2D scopes respond instantaneously while camera glides smoothly
        state.beamInjection = state.beamInjectionTarget;
        state.resonanceIgnition = state.resonanceIgnitionTarget;
        state.rfLaunch = state.rfLaunchTarget;
        state.physicsPower = Math.max(state.beamInjection, state.resonanceIgnition);

        syncLoopState();
        renderNow(prefersReducedMotion);
      },

      setCameraPreset(preset) {
        this.setStage(preset);
      },

      setTimeScale(scale) {
        const s = Number(scale);
        if (!Number.isFinite(s)) return;
        state.timeScale = clamp(s, 0.15, 2.0);
      },

      zoomStep(delta) {
        const step = Number(delta) || 0;
        if (step === 0) return;
        engageManualOrbit();
        camState.targetRadius = clamp(camState.targetRadius - step * 1.45, 3.4, 18.0);
        if (rafId === null) renderNow(true);
      },

      setExplode(v) {
        state.explode = normalizeUnit(v);
        if (rafId === null) renderNow(false);
      },

      setCutaway(v) {
        state.cutawayTarget = normalizeUnit(v);
        if (rafId === null || prefersReducedMotion) {
          state.cutaway = state.cutawayTarget;
          renderNow(false);
        }
      },

      setBeam(v) {
        const val = normalizeUnit(v);
        state.manualOverride = true;
        state.cinemaPlaying = false;
        state.beamInjectionTarget = val;
        state.resonanceIgnitionTarget = val;
        state.rfLaunchTarget = val;
        syncLoopState();
        renderNow(prefersReducedMotion);
      },

      setB0(val) {
        this.setParams({ b0: val });
      },

      setParams(params) {
        if (!params || typeof params !== 'object') return;
        const b0 = params.b0 !== undefined ? params.b0 : params.B0;
        const vb = params.vb !== undefined ? params.vb : params.Vb;
        const ib = params.ib !== undefined ? params.ib : params.Ib;
        if (b0 !== undefined && Number.isFinite(Number(b0))) {
          const clampedB0 = clamp(Number(b0), 5.6, 7.8);
          state.b0Target = clampedB0;
          state.b0 = clampedB0; // Sync immediately so Resonance Status, 2D Curve Dot & HUD never lag behind slider!
        }
        if (vb !== undefined && Number.isFinite(Number(vb))) state.vb = clamp(Number(vb), 40, 110);
        if (ib !== undefined && Number.isFinite(Number(ib))) state.ib = clamp(Number(ib), 10, 75);
        renderNow(false);
      },

      setToggles(toggles) {
        if (!toggles || typeof toggles !== 'object') return;
        if (toggles.electrons !== undefined) state.showElectrons = !!toggles.electrons;
        if (toggles.bfield !== undefined) state.showBField = !!toggles.bfield;
        if (toggles.bField !== undefined) state.showBField = !!toggles.bField;
        if (toggles.rfMode !== undefined) state.showRF = !!toggles.rfMode;
        if (toggles.rf !== undefined) state.showRF = !!toggles.rf;
        if (toggles.env !== undefined) {
          state.env = toggles.env === 'hall' || toggles.env === true ? 'hall' : 'studio';
          applyThemeAndEnv();
        }
        renderNow(false);
      },

      getTelemetry,

      dispose() {
        isDisposed = true;
        stopLoop();
        if (resizeObserver) resizeObserver.disconnect();
        else window.removeEventListener('resize', handleResize);
        if (intersectionObserver) intersectionObserver.disconnect();
        if (typeof document !== 'undefined') {
          document.removeEventListener('visibilitychange', onVisibilityChange);
        }
        if (reducedMotionQuery) {
          if (typeof reducedMotionQuery.removeEventListener === 'function') {
            reducedMotionQuery.removeEventListener('change', onReducedMotionChange);
          } else if (typeof reducedMotionQuery.removeListener === 'function') {
            reducedMotionQuery.removeListener(onReducedMotionChange);
          }
        }

        domEl.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        domEl.removeEventListener('wheel', onWheel);
        domEl.removeEventListener('touchstart', onTouchStart);
        domEl.removeEventListener('touchmove', onTouchMove);
        domEl.removeEventListener('touchend', onTouchEnd);
        domEl.removeEventListener('touchcancel', onTouchEnd);

        scene.traverse((obj) => {
          if (obj.geometry && typeof obj.geometry.dispose === 'function') obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose && m.dispose());
            else if (typeof obj.material.dispose === 'function') obj.material.dispose();
          }
        });

        [steelBump, copperWindingColor, copperWindingBump, darkFloorTex, lightFloorTex, hallFloorTex].forEach((t) => {
          if (t && t.dispose) t.dispose();
        });
        [darkEnvRT, lightEnvRT, hallEnvRT].forEach((rt) => {
          if (rt && rt.dispose) rt.dispose();
        });

        renderer.dispose();
        if (domEl.parentNode === containerEl) containerEl.removeChild(domEl);
      }
    };
    return controller;
  }

  global.DeepEnergyGyrotron3D = { mount };
})(window);
