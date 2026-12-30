(function () {
  'use strict';

  var B0_MIN = 6.00;
  var B0_MAX = 7.44;
  var B0_PEAK = 6.72;
  var B0_RESONANCE_HALF_WIDTH = 0.14;

  function wrapPi(a) {
    var twoPi = Math.PI * 2;
    var r = (a + Math.PI) % twoPi;
    if (r < 0) r += twoPi;
    return r - Math.PI;
  }

  function resonanceCurveAt(b0) {
    var gamma = 1 + 80000 / 510998.95;
    var detuneOpt = 170.0 / ((27.99249 * B0_PEAK) / gamma);
    var tunedGHz = ((27.99249 * b0) / gamma) * detuneOpt;
    var delta = (tunedGHz - 170.0) / 170.0;
    var sigma = delta > 0 ? 0.048 : 0.085;
    return Math.exp(-Math.pow(delta / sigma, 2));
  }

  var DICT = {
    he: {
      kicker: 'נספח טכני · פיזיקת הקידוח',
      title: 'ג׳יירוטרון \u2066170 GHz\u2069: תהודה והתקבצות פאזה (באנצ׳ינג)',
      lead: 'ראו כיצד אלקטרונים בתנועה אקראית ננעלים על תדר התהודה הציקלוטרונית, מתקבצים לחבילה מלוכדת (באנצ׳ינג) ומשחררים אלומת גלים מילימטריים רציפה בהספק \u20661.2 MW\u2069.',
      stage: {
        cinema: 'סיפור רציף',
        random: 'תנועה אקראית',
        bunching: 'תהודה ובאנצ׳ינג',
        beam: 'אלומת \u2066170 GHz\u2069'
      },
      quick: {
        play: 'נגן',
        pause: 'השהה',
        slowmo: 'הילוך איטי'
      },
      hint: 'גררו לסיבוב · גלילה עם \u2066Ctrl\u2069 לזום',
      hintTouch: 'החליקו לסיבוב · צבטו לזום',
      stat: {
        state: 'מצב תהודה',
        power: 'הספק אלומה',
        freq: 'תדר מוצא',
        random: 'תנועה אקראית',
        detuned: 'מחוץ לתהודה',
        locked: 'בתהודה · באנצ׳ינג'
      },
      slider: {
        b0: 'שדה מגנטי',
        b0Hint: 'הזיזו משיא התהודה כדי לראות את הבאנצ׳ינג מתפרק',
        snap: 'נעל על שיא התהודה',
        cutaway: 'חתך מעטפת'
      },
      scope: {
        bunchTitle: 'חתך פאזה — מתנועה אקראית לבאנצ׳ינג',
        resTitle: 'עקומת תהודה ציקלוטרונית',
        stateRandom: 'פיזור אחיד — שדות מקזזים זה את זה',
        stateDetuned: 'מחוץ לתהודה — האלקטרונים יוצאים מפאזה',
        stateLocked: 'חבילה מלוכדת — פולטת גל \u2066170 GHz\u2069',
        s1: 'תנועה אקראית',
        s2: 'נעילת תהודה',
        s3: 'באנצ׳ינג ואנרגיה',
        rLow: 'מחוץ לתהודה',
        rPeak: 'שיא תהודה',
        rHigh: 'מחוץ לתהודה'
      },
      phase: {
        random: 'שלב 1 · תנועת אלקטרונים אקראית (לפני תהודה)',
        bunching: 'שלב 2 · תדר תהודה והתקבצות פאזה (באנצ׳ינג)',
        beam: 'שלב 3 · שחרור אנרגיה קוהרנטית — אלומת \u2066170 GHz\u2069'
      },
      notes: {
        random: 'בכניסה למערכת האלקטרונים מסתובבים בפאזות אקראיות לחלוטין סביב כל המעגל — כל אחד מבטל את האחר ולכן עדיין אין גל אנרגיה.',
        bunching: 'בשדה המגנטי המדויק נוצרת תהודה: אלקטרונים שמקדימים מאטים ואלו שמאחרים מאיצים, עד שכולם מתקבצים לצביר מלוכד (באנצ׳ינג) המזין את הגל.',
        beam: 'הצביר המלוכד מעביר את האנרגיה הרוחבית שלו לגל התהודה ויוצר אלומת \u2066170 GHz\u2069 ממוקדת בהספק \u20661.20 MW\u2069 היוצאת דרך חלון היהלום לעבר סלע הבזלת.'
      }
    },
    en: {
      kicker: 'Technical Deep-Dive · Drilling Physics',
      title: '170 GHz Gyrotron: Resonance & Phase Bunching',
      lead: 'Watch randomly phased electrons lock into cyclotron resonance, collapse into a coherent rotating bunch, and radiate a continuous 1.2 MW millimeter-wave beam.',
      stage: {
        cinema: 'Guided Story',
        random: 'Random Motion',
        bunching: 'Resonance & Bunching',
        beam: '170 GHz Beam'
      },
      quick: {
        play: 'Play',
        pause: 'Pause',
        slowmo: 'Slow-Mo'
      },
      hint: 'Drag to rotate · Ctrl+scroll to zoom',
      hintTouch: 'Swipe to rotate · Pinch to zoom',
      stat: {
        state: 'Resonance State',
        power: 'RF Output',
        freq: 'Frequency',
        random: 'Random Phase',
        detuned: 'Off Resonance',
        locked: 'In Resonance · Bunched'
      },
      slider: {
        b0: 'Magnetic Field',
        b0Hint: 'Drag off peak to break resonance & disperse bunching',
        snap: 'Lock Resonance',
        cutaway: 'Housing Cutaway'
      },
      scope: {
        bunchTitle: 'Cross-Section: Random Motion to Phase Bunching',
        resTitle: 'Cyclotron Resonance Curve',
        stateRandom: 'Uniform scatter — fields cancel out',
        stateDetuned: 'Detuned — electrons slip out of phase',
        stateLocked: 'Coherent packet — radiating 170 GHz wave',
        s1: 'Random Orbits',
        s2: 'Resonance Lock',
        s3: 'Bunching & Energy',
        rLow: 'Off Resonance',
        rPeak: 'Resonance Peak',
        rHigh: 'Off Resonance'
      },
      phase: {
        random: 'Stage 1 · Random Uncorrelated Electron Motion',
        bunching: 'Stage 2 · Cyclotron Resonance & Phase Bunching',
        beam: 'Stage 3 · Coherent Energy Release — 170 GHz Beam'
      },
      notes: {
        random: 'Electrons leave the emitter spiraling at random orbital phases around the full circle. Opposite fields cancel out, producing zero RF energy.',
        bunching: 'At the resonant magnetic field, relativistic mass shift slows leading electrons and speeds lagging ones—pulling them into a single coherent rotating bunch.',
        beam: 'As the bunched packet transfers its transverse energy, the rotating cavity wave builds into a focused 1.20 MW / 170 GHz beam that exits through the diamond window toward the basalt rock.'
      }
    }
  };

  function getDocLang() {
    var lang = (document.documentElement.getAttribute('lang') || 'en').toLowerCase();
    return lang.indexOf('he') === 0 ? 'he' : 'en';
  }

  function getDocTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function lookupKey(dict, path) {
    var parts = path.split('.');
    var cur = dict;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null || typeof cur !== 'object') return '';
      cur = cur[parts[i]];
    }
    return typeof cur === 'string' ? cur : '';
  }

  function initGyrotronUI() {
    var section = document.getElementById('gyrotron-3d');
    var hostEl = document.getElementById('g3d-canvas-host');
    if (!section || !hostEl) return;

    var state = {
      lang: getDocLang(),
      theme: getDocTheme(),
      stage: 'cinema',
      phase: 'random',
      cinemaPlaying: true,
      slowMo: false,
      b0: B0_PEAK,
      lastTel: null
    };

    var slipPhase = 0;
    var lastScopeSimTime = null;

    var stageButtons = Array.prototype.slice.call(section.querySelectorAll('[data-g3d-stage]'));
    var i18nNodes = Array.prototype.slice.call(section.querySelectorAll('[data-g3d-i18n]'));

    var btnPlay = document.getElementById('g3d-btn-play');
    var btnSlowMo = document.getElementById('g3d-btn-slowmo');
    var btnSnap = document.getElementById('g3d-btn-snap');

    var hudText = document.getElementById('g3d-hud-text');
    var hudPhase = document.getElementById('g3d-hud-phase');
    var hudDot = document.getElementById('g3d-hud-dot');
    var hintEl = document.getElementById('g3d-hint');
    var noteEl = document.getElementById('g3d-note');

    var coarseQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)')
      : null;

    function isTouchHintActive() {
      if (coarseQuery && coarseQuery.matches) return true;
      if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        return window.matchMedia('(hover: none)').matches;
      }
      return false;
    }

    var valPower = document.getElementById('g3d-val-power');
    var valFreq = document.getElementById('g3d-val-freq');
    var statusCoherence = document.getElementById('g3d-coherence-status');
    var fillCoherence = document.getElementById('g3d-coherence-fill');
    var scopeStateEl = document.getElementById('g3d-scope-state');
    var resPillEl = document.getElementById('g3d-res-pill');

    var sliderB0 = document.getElementById('g3d-b0');
    var valB0 = document.getElementById('g3d-b0-val');
    var sliderCutaway = document.getElementById('g3d-cutaway');
    var valCutaway = document.getElementById('g3d-cutaway-val');

    var bunchCanvas = document.getElementById('g3d-bunch-canvas');
    var bunchCtx = bunchCanvas ? bunchCanvas.getContext('2d') : null;
    var resCanvas = document.getElementById('g3d-res-canvas');
    var resCtx = resCanvas ? resCanvas.getContext('2d') : null;

    var ctrl = null;

    var ICON_PLAY = '<svg class="icon-svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
    var ICON_PAUSE = '<svg class="icon-svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';

    // 24 uniformly spaced electrons with deterministic velocity spread for truly uniform random circle
    var RING_ELECTRONS = [];
    for (var ei = 0; ei < 24; ei++) {
      RING_ELECTRONS.push({
        phi0: (ei / 24) * Math.PI * 2 + Math.sin(ei * 3.1) * 0.08,
        omegaJit: 0.72 + ((ei * 29) % 100) / 100 * 0.56
      });
    }

    function sizeCanvasHiDPI(canvas, fallbackW, fallbackH) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var cssW = canvas.clientWidth || fallbackW;
      var cssH = canvas.clientHeight || fallbackH;
      var w = Math.round(cssW * dpr);
      var h = Math.round(cssH * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      return { dpr: dpr, w: cssW, h: cssH };
    }

    // -------------------------------------------------------------------------
    // 1. SPACIOUS 3-STAGE AZIMUTHAL PHASE-BUNCHING CROSS-SECTION SCOPE (60fps)
    //    Ring 1: Truly uniform random cyan orbits (exact wrapPi -> zero clumping!)
    //    Ring 2: Cyclotron Resonance — rotating amber wave vector + relativistic pull arcs
    //    Ring 3: Peak Coherent Phase Bunching — glowing comet packet + shrinking Larmor ring + radiating 170 GHz wavefronts
    // -------------------------------------------------------------------------
    function drawBunchingScope(f) {
      if (!bunchCanvas || !bunchCtx || !f) return;
      var m = sizeCanvasHiDPI(bunchCanvas, 640, 148);
      var ctx = bunchCtx;
      var W = m.w;
      var H = m.h;

      ctx.save();
      ctx.scale(m.dpr, m.dpr);
      ctx.clearRect(0, 0, W, H);

      var isLight = !!f.isLight;
      var ringBase = isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(245, 245, 245, 0.14)';
      var chevronCol = isLight ? 'rgba(15, 23, 42, 0.28)' : 'rgba(245, 245, 245, 0.24)';
      var cxList = [W * 0.167, W * 0.50, W * 0.833];
      var cy = H * 0.50;
      var R = Math.min(H * 0.34, W * 0.112);

      var bunchGain = f.bunchGain;
      var rfAngle = f.rfPhase * 0.42; // Calm, hypnotic rotation easy for the human eye to track!
      // Properly integrated detuning slip phase (zero jump/teleportation when dragging B0 after any elapsed time)
      var dtScope = 0;
      if (lastScopeSimTime !== null && typeof f.simTime === 'number') {
        dtScope = Math.max(0, Math.min(0.1, f.simTime - lastScopeSimTime));
      }
      lastScopeSimTime = typeof f.simTime === 'number' ? f.simTime : 0;
      var detuneSlip = (f.b0 - B0_PEAK) * 2.1;
      slipPhase = (slipPhase + dtScope * detuneSlip) % (Math.PI * 2000);
      var waveAngle = rfAngle + slipPhase;
      var fieldInRes = Math.abs(f.b0 - B0_PEAK) <= B0_RESONANCE_HALF_WIDTH;

      // Subtle animated flow arrows connecting Stage 1 -> 2 -> 3 (responsive gap stays visible on 390px mobile!)
      var arrowGap = Math.max(5, R * 0.22);
      for (var a = 0; a < 2; a++) {
        var x0 = cxList[a] + R + arrowGap;
        var x1 = cxList[a + 1] - R - arrowGap;
        if (x1 > x0 + 4) {
          var headLen = Math.min(5.5, (x1 - x0) * 0.36);
          ctx.strokeStyle = chevronCol;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x0, cy);
          ctx.lineTo(x1, cy);
          ctx.moveTo(x1 - headLen, cy - headLen * 0.82);
          ctx.lineTo(x1, cy);
          ctx.lineTo(x1 - headLen, cy + headLen * 0.82);
          ctx.stroke();

          // Soft travelling pulse dot along the progression connector
          var travel = (f.simTime * 0.55 + a * 0.4) % 1;
          var tx = x0 + (x1 - x0) * travel;
          ctx.fillStyle = (bunchGain > 0.25 && fieldInRes) ? 'rgba(232, 106, 51, 0.72)' : 'rgba(56, 189, 248, 0.58)';
          ctx.beginPath();
          ctx.arc(tx, cy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (var rIdx = 0; rIdx < 3; rIdx++) {
        var cx = cxList[rIdx];
        var ringBunch = rIdx === 0 ? 0.0 : (rIdx === 1 ? 0.56 * bunchGain : 0.94 * bunchGain);
        var orbitR = rIdx === 2 ? R * (1.0 - 0.14 * ringBunch) : R;

        // Ring 3: Smooth concentric 170 GHz electromagnetic wavefront pulses expanding outward when bunched
        if (rIdx === 2 && ringBunch > 0.22) {
          for (var wv = 0; wv < 2; wv++) {
            var wp = (f.simTime * 0.52 + wv * 0.5) % 1;
            var wr = orbitR + wp * (R * 0.62);
            var wAlpha = (1 - wp) * (1 - wp) * 0.55 * ringBunch;
            ctx.strokeStyle = 'rgba(232, 106, 51, ' + wAlpha.toFixed(3) + ')';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(cx, cy, wr, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // Faint original orbit reference ring on Ring 3 so Larmor energy contraction is visible
        if (rIdx === 2 && ringBunch > 0.25) {
          ctx.save();
          ctx.setLineDash([3, 3]);
          ctx.strokeStyle = ringBase;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, R, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Main electron guiding orbit ring
        ctx.strokeStyle = rIdx === 2 && ringBunch > 0.35
          ? 'rgba(232, 106, 51, ' + (0.28 + 0.45 * ringBunch).toFixed(3) + ')'
          : (rIdx === 1 && ringBunch > 0.20
            ? 'rgba(245, 158, 11, ' + (0.22 + 0.32 * ringBunch).toFixed(3) + ')'
            : ringBase);
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
        ctx.stroke();

        // Ring 1 center: subtle muted zero-field crosshair showing opposite phases cancel out
        if (rIdx === 0) {
          ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(245, 245, 245, 0.10)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx - 8, cy);
          ctx.lineTo(cx + 8, cy);
          ctx.moveTo(cx, cy - 8);
          ctx.lineTo(cx, cy + 8);
          ctx.stroke();
        }

        // Rings 2 & 3: Rotating transverse RF electric field arrow (locks with electrons at resonance, slips out of sync when detuned!)
        if (rIdx >= 1 && f.resonanceIgnition > 0.15) {
          var vecLen = orbitR * 0.72;
          var vecAng = (fieldInRes && ringBunch > 0.35) ? rfAngle : waveAngle;
          var vx = cx + Math.cos(vecAng) * vecLen;
          var vy = cy + Math.sin(vecAng) * vecLen;
          var vecAlpha = 0.25 + 0.65 * Math.max(ringBunch, 0.22 * f.resonanceIgnition);
          var vecCol = (fieldInRes && rIdx === 2 && ringBunch > 0.35)
            ? 'rgba(232, 106, 51, ' + vecAlpha.toFixed(3) + ')'
            : (fieldInRes && ringBunch > 0.22
              ? 'rgba(245, 158, 11, ' + vecAlpha.toFixed(3) + ')'
              : (isLight ? 'rgba(154, 68, 7, 0.62)' : 'rgba(245, 158, 11, 0.58)'));
          ctx.strokeStyle = vecCol;
          ctx.fillStyle = vecCol;
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(vx, vy);
          ctx.stroke();

          // Arrowhead
          var ah = 5.5;
          ctx.beginPath();
          ctx.moveTo(vx, vy);
          ctx.lineTo(vx - ah * Math.cos(vecAng - 0.45), vy - ah * Math.sin(vecAng - 0.45));
          ctx.lineTo(vx - ah * Math.cos(vecAng + 0.45), vy - ah * Math.sin(vecAng + 0.45));
          ctx.closePath();
          ctx.fill();

          // Ring 2: Subtle curved convergence arcs showing leading electrons slowing & lagging catching up!
          if (rIdx === 1 && ringBunch > 0.20) {
            ctx.strokeStyle = 'rgba(251, 191, 36, ' + (0.36 * ringBunch).toFixed(3) + ')';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.arc(cx, cy, orbitR + 7, rfAngle - 1.15, rfAngle - 0.25, false);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx, cy, orbitR + 7, rfAngle + 0.25, rfAngle + 1.15, false);
            ctx.stroke();
          }
        }

        // Ring 3: Blazing coherent energy core centered on the bunched electron packet
        if (rIdx === 2 && ringBunch > 0.25) {
          var bx = cx + Math.cos(rfAngle) * orbitR;
          var by = cy + Math.sin(rfAngle) * orbitR;
          var grad = ctx.createRadialGradient(bx, by, 1, bx, by, R * 0.62);
          grad.addColorStop(0, 'rgba(255, 244, 214, ' + (0.85 * ringBunch).toFixed(3) + ')');
          grad.addColorStop(0.38, 'rgba(232, 106, 51, ' + (0.50 * ringBunch).toFixed(3) + ')');
          grad.addColorStop(1, 'rgba(232, 106, 51, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(bx, by, R * 0.62, 0, Math.PI * 2);
          ctx.fill();
        }

        // 24 Smoothly Orbiting Electrons:
        // Ring 1 stays truly uniform 360-deg random (gentle independent phase jitter without accidental lapping gaps),
        // while Rings 2 & 3 lock cleanly into resonance and collapse into a sharp coherent bunch!
        for (var e = 0; e < RING_ELECTRONS.length; e++) {
          var el = RING_ELECTRONS[e];
          var ang;
          if (rIdx === 0 || ringBunch < 0.04) {
            var baseEven = (e / RING_ELECTRONS.length) * Math.PI * 2;
            var jitter = 0.22 * Math.sin(f.simTime * (1.1 + (e % 5) * 0.34) + e * 2.1);
            ang = baseEven + rfAngle * 0.85 + jitter;
          } else {
            var rawAng = (e / RING_ELECTRONS.length) * Math.PI * 2 + rfAngle * (0.86 + 0.14 * el.omegaJit);
            var dAng = wrapPi(rawAng - rfAngle);
            ang = rfAngle + dAng * (1.0 - ringBunch);
          }

          var px = cx + Math.cos(ang) * orbitR;
          var py = cy + Math.sin(ang) * orbitR;

          var dotR = rIdx === 2 ? (2.2 + 1.0 * ringBunch) : (rIdx === 1 ? 2.3 + 0.45 * ringBunch : 2.3);
          var dotColor;
          if (rIdx === 0 || ringBunch < 0.14) {
            dotColor = isLight ? '#0284C7' : '#38BDF8';
          } else if (rIdx === 1) {
            dotColor = isLight ? '#D97706' : '#FBBF24';
          } else {
            dotColor = ringBunch > 0.65 ? (isLight ? '#EA580C' : '#FFF1D0') : '#FF7630';
          }

          ctx.fillStyle = dotColor;
          ctx.beginPath();
          ctx.arc(px, py, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }

    // -------------------------------------------------------------------------
    // 2. LIVE CYCLOTRON RESONANCE PEAK CURVE (60fps)
    //    Makes "Resonance" immediately intuitive: drag B0 onto the peak -> energy ignites!
    // -------------------------------------------------------------------------
    function drawResonanceCurve(f) {
      if (!resCanvas || !resCtx || !f) return;
      var m = sizeCanvasHiDPI(resCanvas, 420, 148);
      var ctx = resCtx;
      var W = m.w;
      var H = m.h;

      ctx.save();
      ctx.scale(m.dpr, m.dpr);
      ctx.clearRect(0, 0, W, H);

      var isLight = !!f.isLight;
      var padL = 22;
      var padR = 22;
      var padT = 18;
      var padB = 22;
      var plotW = W - padL - padR;
      var plotH = H - padT - padB;

      function xForB0(b) {
        return padL + ((b - B0_MIN) / (B0_MAX - B0_MIN)) * plotW;
      }
      function yForVal(v) {
        return padT + plotH * (1 - v);
      }

      // Baseline axis
      ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(245, 245, 245, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, padT + plotH);
      ctx.lineTo(padL + plotW, padT + plotH);
      ctx.stroke();

      // Vertical resonance peak guide line at 6.72 T
      var peakX = xForB0(B0_PEAK);
      ctx.save();
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = isLight ? 'rgba(232, 106, 51, 0.35)' : 'rgba(232, 106, 51, 0.40)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(peakX, padT);
      ctx.lineTo(peakX, padT + plotH);
      ctx.stroke();
      ctx.restore();

      // Filled resonance bell curve
      var curB0 = Math.max(B0_MIN, Math.min(B0_MAX, f.b0));
      var fieldInRes = Math.abs(curB0 - B0_PEAK) <= B0_RESONANCE_HALF_WIDTH;
      var isRandomStage = f.phase === 'random';
      var activeScale = isRandomStage ? 0.40 : (fieldInRes ? 1.0 : 0.62);
      var fillGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      fillGrad.addColorStop(0, 'rgba(232, 106, 51, ' + (0.34 * activeScale).toFixed(3) + ')');
      fillGrad.addColorStop(0.65, 'rgba(232, 106, 51, ' + (0.08 * activeScale).toFixed(3) + ')');
      fillGrad.addColorStop(1, 'rgba(232, 106, 51, 0.0)');

      ctx.beginPath();
      var steps = 96;
      for (var s = 0; s <= steps; s++) {
        var u = s / steps;
        var b = B0_MIN + u * (B0_MAX - B0_MIN);
        var val = resonanceCurveAt(b);
        var x = xForB0(b);
        var y = yForVal(val);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(padL + plotW, padT + plotH);
      ctx.lineTo(padL, padT + plotH);
      ctx.closePath();
      ctx.fillStyle = fillGrad;
      ctx.fill();

      // Crisp resonance curve stroke
      ctx.beginPath();
      for (var s2 = 0; s2 <= steps; s2++) {
        var u2 = s2 / steps;
        var b2 = B0_MIN + u2 * (B0_MAX - B0_MIN);
        var val2 = resonanceCurveAt(b2);
        var x2 = xForB0(b2);
        var y2 = yForVal(val2);
        if (s2 === 0) ctx.moveTo(x2, y2);
        else ctx.lineTo(x2, y2);
      }
      ctx.strokeStyle = isLight ? 'rgba(200, 75, 23, 0.88)' : 'rgba(255, 138, 76, 0.90)';
      ctx.lineWidth = 2.1;
      ctx.stroke();

      // Live operating point: ALWAYS locked mathematically ON resonanceCurveAt(curB0) — never floating below!
      var curRes = resonanceCurveAt(curB0);
      var curX = xForB0(curB0);
      var curY = yForVal(curRes);
      var isLocked = fieldInRes && !isRandomStage;

      // Drop line from live marker to baseline
      ctx.save();
      if (isRandomStage && fieldInRes) {
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = isLight ? 'rgba(3, 105, 161, 0.55)' : 'rgba(56, 189, 248, 0.55)';
      } else if (isLocked) {
        ctx.strokeStyle = isLight ? 'rgba(200, 75, 23, 0.60)' : 'rgba(232, 106, 51, 0.58)';
      } else {
        ctx.strokeStyle = isLight ? 'rgba(180, 83, 9, 0.58)' : 'rgba(245, 158, 11, 0.55)';
      }
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(curX, curY);
      ctx.lineTo(curX, padT + plotH);
      ctx.stroke();
      ctx.restore();

      // Soft pulsing halo only when locked in active resonance (Stage 2/3)
      if (isLocked) {
        var pulseR = 11 + 4 * Math.sin(f.simTime * 5.0);
        var mg = ctx.createRadialGradient(curX, curY, 2, curX, curY, pulseR);
        mg.addColorStop(0, 'rgba(232, 106, 51, 0.58)');
        mg.addColorStop(1, 'rgba(232, 106, 51, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(curX, curY, pulseR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Live operating marker dot (hollow cyan ring on curve during Stage 1 injection; solid orange locked; solid amber detuned)
      if (isRandomStage && fieldInRes) {
        ctx.fillStyle = isLight ? '#FFFFFF' : '#0F1116';
        ctx.beginPath();
        ctx.arc(curX, curY, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isLight ? '#0369A1' : '#38BDF8';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      } else {
        ctx.fillStyle = isLocked
          ? (isLight ? '#C84B17' : '#E86A33')
          : (isLight ? '#B45309' : '#F59E0B');
        ctx.beginPath();
        ctx.arc(curX, curY, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isLight ? '#FFFFFF' : '#0F1116';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      ctx.restore();
    }

    function updatePlayButton() {
      if (!btnPlay) return;
      var t = DICT[state.lang].quick;
      var label = state.cinemaPlaying ? t.pause : t.play;
      var icon = state.cinemaPlaying ? ICON_PAUSE : ICON_PLAY;
      btnPlay.innerHTML = icon + '<span class="btn-label">' + label + '</span>';
      btnPlay.classList.toggle('is-active', state.cinemaPlaying);
      btnPlay.setAttribute('aria-pressed', state.cinemaPlaying ? 'true' : 'false');
    }

    function updatePhaseHUD() {
      var phaseKey = DICT[state.lang].phase[state.phase] ? state.phase : 'bunching';
      if (hudText) hudText.textContent = DICT[state.lang].phase[phaseKey];
      if (hudPhase) hudPhase.setAttribute('data-phase', phaseKey);
      if (hudDot) {
        hudDot.classList.toggle('is-random', phaseKey === 'random');
        hudDot.classList.toggle('is-bunching', phaseKey === 'bunching');
        hudDot.classList.toggle('is-beam', phaseKey === 'beam');
      }
      if (noteEl) {
        var notes = DICT[state.lang].notes;
        noteEl.textContent = notes[phaseKey] || notes.bunching;
      }
    }

    function updateStageButtons(stage) {
      state.stage = stage;
      for (var i = 0; i < stageButtons.length; i++) {
        var btn = stageButtons[i];
        var isMatch = btn.getAttribute('data-g3d-stage') === stage;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      }
    }

    function updateStatusUI(tel) {
      if (!tel) return;
      var st = DICT[state.lang].stat;
      var sc = DICT[state.lang].scope;
      var pct = typeof tel.coherencePct === 'number' && isFinite(tel.coherencePct) ? Math.round(tel.coherencePct) : 0;

      // Determine resonance status directly from live B0 field tuning (zero lag, zero false detune at 6.72 T)
      var liveB0 = typeof tel.b0 === 'number' && isFinite(tel.b0) ? tel.b0 : state.b0;
      var isFieldInResonance = Math.abs(liveB0 - B0_PEAK) <= B0_RESONANCE_HALF_WIDTH;
      var isRandomPhase = tel.phase === 'random';

      var label;
      var scopeSub;
      var cls;
      if (!isFieldInResonance) {
        label = st.detuned;
        scopeSub = sc.stateDetuned;
        cls = 'is-detuned';
      } else if (isRandomPhase) {
        label = st.random;
        scopeSub = sc.stateRandom;
        cls = 'is-random';
      } else {
        label = st.locked;
        scopeSub = sc.stateLocked;
        cls = 'is-locked';
      }

      if (fillCoherence) {
        fillCoherence.style.width = pct + '%';
        fillCoherence.classList.toggle('is-random', cls === 'is-random');
        fillCoherence.classList.toggle('is-detuned', cls === 'is-detuned');
      }

      if (statusCoherence) {
        statusCoherence.textContent = label;
        statusCoherence.className = 'g3d-coherence-status ' + cls;
      }
      if (scopeStateEl) {
        scopeStateEl.textContent = scopeSub;
        scopeStateEl.className = 'g3d-lab-sub ' + cls;
      }
      if (resPillEl) {
        resPillEl.textContent = state.b0.toFixed(2) + ' T';
        resPillEl.classList.toggle('is-locked', cls === 'is-locked');
        resPillEl.classList.toggle('is-detuned', cls === 'is-detuned');
      }
      if (btnSnap) {
        btnSnap.hidden = Math.abs(state.b0 - B0_PEAK) < 0.05;
      }
    }

    function updateHintText() {
      if (!hintEl) return;
      var dict = DICT[state.lang];
      hintEl.textContent = isTouchHintActive() ? dict.hintTouch : dict.hint;
    }

    function applyTranslations() {
      var dict = DICT[state.lang];
      section.setAttribute('dir', state.lang === 'he' ? 'rtl' : 'ltr');

      for (var i = 0; i < i18nNodes.length; i++) {
        var el = i18nNodes[i];
        var key = el.getAttribute('data-g3d-i18n');
        var text = lookupKey(dict, key);
        if (text) el.textContent = text;
      }

      updateHintText();
      updatePlayButton();
      updatePhaseHUD();
      if (state.lastTel) updateStatusUI(state.lastTel);
    }

    function updateTelemetryDOM(tel) {
      if (!tel) return;
      state.lastTel = tel;
      if (valPower && typeof tel.pOutMW === 'number' && isFinite(tel.pOutMW)) {
        valPower.textContent = tel.pOutMW.toFixed(2) + ' MW';
      }
      if (valFreq && typeof tel.fGHz === 'number' && isFinite(tel.fGHz)) {
        valFreq.textContent = tel.fGHz.toFixed(1) + ' GHz';
      }
      updateStatusUI(tel);

      if (typeof tel.phase === 'string' && tel.phase !== state.phase) {
        state.phase = tel.phase;
        updatePhaseHUD();
      }
      if (typeof tel.cinemaPlaying === 'boolean' && tel.cinemaPlaying !== state.cinemaPlaying) {
        state.cinemaPlaying = tel.cinemaPlaying;
        updatePlayButton();
      }
      if (typeof tel.stage === 'string' && tel.stage !== state.stage &&
          (tel.stage === 'cinema' || tel.stage === 'random' || tel.stage === 'bunching' || tel.stage === 'beam')) {
        updateStageButtons(tel.stage);
      }
    }

    // Bind 4 clean stage tabs
    stageButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var stage = btn.getAttribute('data-g3d-stage');
        if (!stage) return;
        updateStageButtons(stage);
        if (stage === 'cinema') {
          state.cinemaPlaying = true;
          updatePlayButton();
          if (ctrl && typeof ctrl.setStage === 'function') ctrl.setStage('cinema');
        } else {
          state.cinemaPlaying = false;
          updatePlayButton();
          if (ctrl && typeof ctrl.setStage === 'function') ctrl.setStage(stage);
        }
        if (ctrl && typeof ctrl.getTelemetry === 'function') {
          updateTelemetryDOM(ctrl.getTelemetry());
        }
      });
    });

    // Bind Play / Pause
    if (btnPlay) {
      btnPlay.addEventListener('click', function () {
        state.cinemaPlaying = !state.cinemaPlaying;
        if (state.cinemaPlaying && state.stage !== 'cinema') {
          updateStageButtons('cinema');
          if (ctrl && typeof ctrl.setStage === 'function') ctrl.setStage('cinema');
        }
        updatePlayButton();
        if (ctrl && typeof ctrl.setCinema === 'function') {
          ctrl.setCinema(state.cinemaPlaying);
        }
      });
    }

    // Bind Slow-Mo (single clean listener — fixes previous duplicate-listener bug!)
    if (btnSlowMo) {
      btnSlowMo.addEventListener('click', function () {
        state.slowMo = !state.slowMo;
        btnSlowMo.classList.toggle('is-active', state.slowMo);
        btnSlowMo.setAttribute('aria-pressed', state.slowMo ? 'true' : 'false');
        if (ctrl && typeof ctrl.setTimeScale === 'function') {
          ctrl.setTimeScale(state.slowMo ? 0.35 : 1.0);
        }
      });
    }

    // Bind Magnetic Field Resonance Slider
    function setB0Value(val) {
      state.b0 = Math.max(B0_MIN, Math.min(B0_MAX, val));
      if (sliderB0) sliderB0.value = state.b0.toFixed(2);
      if (valB0) valB0.textContent = state.b0.toFixed(2) + ' T';
      if (ctrl && typeof ctrl.setParams === 'function') {
        ctrl.setParams({ b0: state.b0 });
        // Ensure resonance phase is active when user actively tunes B0 so they immediately feel resonance lock/unlock
        if (state.phase === 'random') {
          updateStageButtons('bunching');
          state.cinemaPlaying = false;
          updatePlayButton();
          ctrl.setStage('bunching');
        }
        if (typeof ctrl.getTelemetry === 'function') {
          updateTelemetryDOM(ctrl.getTelemetry());
        }
      }
    }

    if (sliderB0) {
      sliderB0.addEventListener('input', function () {
        var v = parseFloat(sliderB0.value);
        if (isFinite(v)) setB0Value(v);
      });
    }

    if (btnSnap) {
      btnSnap.addEventListener('click', function () {
        setB0Value(B0_PEAK);
      });
    }

    // Bind Housing Cutaway Slider
    if (sliderCutaway) {
      sliderCutaway.addEventListener('input', function () {
        var pct = parseFloat(sliderCutaway.value) || 0;
        if (valCutaway) valCutaway.textContent = Math.round(pct) + '%';
        if (ctrl && typeof ctrl.setCutaway === 'function') {
          ctrl.setCutaway(pct / 100);
        }
      });
    }

    applyTranslations();

    if (coarseQuery) {
      if (typeof coarseQuery.addEventListener === 'function') {
        coarseQuery.addEventListener('change', updateHintText);
      } else if (typeof coarseQuery.addListener === 'function') {
        coarseQuery.addListener(updateHintText);
      }
    }

    // Mount 3D engine
    if (window.DeepEnergyGyrotron3D && typeof window.DeepEnergyGyrotron3D.mount === 'function') {
      ctrl = window.DeepEnergyGyrotron3D.mount(hostEl, {
        theme: state.theme,
        lang: state.lang,
        onTelemetry: function (tel) {
          updateTelemetryDOM(tel);
        },
        onFrame: function (ecmFrame) {
          drawBunchingScope(ecmFrame);
          drawResonanceCurve(ecmFrame);
        },
        onPhaseChange: function (phase) {
          if (typeof phase === 'string' && phase) {
            state.phase = phase;
            updatePhaseHUD();
          }
        }
      });

      if (ctrl && typeof ctrl.getTelemetry === 'function') {
        updateTelemetryDOM(ctrl.getTelemetry());
      }
    }

    // Sync with global lang / theme toggles
    if (typeof MutationObserver === 'function') {
      var observer = new MutationObserver(function () {
        var nextLang = getDocLang();
        var nextTheme = getDocTheme();

        if (nextLang !== state.lang) {
          state.lang = nextLang;
          applyTranslations();

    if (coarseQuery) {
      if (typeof coarseQuery.addEventListener === 'function') {
        coarseQuery.addEventListener('change', updateHintText);
      } else if (typeof coarseQuery.addListener === 'function') {
        coarseQuery.addListener(updateHintText);
      }
    }
          if (ctrl && typeof ctrl.setLang === 'function') ctrl.setLang(state.lang);
        }

        if (nextTheme !== state.theme) {
          state.theme = nextTheme;
          if (ctrl && typeof ctrl.setTheme === 'function') ctrl.setTheme(state.theme);
        }
      });

      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['lang', 'dir', 'data-theme']
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGyrotronUI);
  } else {
    initGyrotronUI();
  }
})();
