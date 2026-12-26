(() => {
  'use strict';

  const DATA = window.DEEP_ENERGY_DATA;
  if (!DATA) return;

  // State persisted across all 5 pages
  let currentLang = localStorage.getItem('de_lang') || 'en';
  let currentTheme = localStorage.getItem('de_theme') || 'dark';
  let activeStepIdx = 0;
  let activeAnatomyIdx = 0;
  let activeOrcIdx = 0;
  let activeStratumIdx = 2;
  let activePanoStage = 0;
  let activeCompMetric = 'firm';
  let activeArticleCategory = 'all';
  let sim3dInstance = null;
  let pano25dInstance = null;

  const t = (key) => (DATA.i18n[currentLang] && DATA.i18n[currentLang][key]) || DATA.i18n.en[key] || key;

  // 1. Apply Theme & Language
  const applyTheme = () => {
    document.documentElement.setAttribute('data-theme', currentTheme);
    document.querySelectorAll('[data-toggle-theme]').forEach((btn) => {
      btn.textContent = currentTheme === 'dark' ? '☀' : '☾';
      btn.setAttribute(
        'aria-label',
        currentTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    });
  };

  const applyLanguage = () => {
    const isHe = currentLang === 'he';
    document.documentElement.lang = isHe ? 'he' : 'en';
    document.documentElement.dir = isHe ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });

    document.querySelectorAll('[data-en][data-he]').forEach((el) => {
      el.textContent = isHe ? el.dataset.he : el.dataset.en;
    });

    document.querySelectorAll('[data-toggle-lang]').forEach((btn) => {
      btn.textContent = isHe ? 'EN' : 'עב';
      btn.setAttribute('aria-label', isHe ? 'Switch to English' : 'החלף לעברית');
    });

    renderProcessSteps();
    renderGyrotronAnatomy();
    renderOrcAnatomy();
    renderCrustDiorama();
    renderPanoramaUI();
    updateSim3DTelemetry();
    updateExplorer();
    renderComparisonChart();
    renderFaq();
    renderHomeInsights();
    renderInsightsLibrary();
  };

  // Toggle handlers
  document.querySelectorAll('[data-toggle-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentLang = currentLang === 'en' ? 'he' : 'en';
      localStorage.setItem('de_lang', currentLang);
      applyLanguage();
    });
  });

  document.querySelectorAll('[data-toggle-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('de_theme', currentTheme);
      applyTheme();
    });
  });

  // 2. Header scroll behavior & mobile menu
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
    });
    mobileNav.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        mobileNav.hidden = true;
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. 4-Stage Gyrotron Basalt Drilling & Closed-Loop Process Strip
  const processTabsEl = document.getElementById('process-tabs');
  const processSummaryEl = document.getElementById('process-summary');
  const processMetricsEl = document.getElementById('process-metrics');
  const processImgEl = document.getElementById('process-visual-img');

  function renderProcessSteps() {
    if (!processTabsEl || !processSummaryEl || !processMetricsEl) return;
    processTabsEl.innerHTML = '';
    DATA.closedLoopSteps.forEach((step, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `process-tab${idx === activeStepIdx ? ' is-active' : ''}`;
      btn.textContent = step.title[currentLang];
      btn.addEventListener('click', () => {
        activeStepIdx = idx;
        renderProcessSteps();
      });
      processTabsEl.appendChild(btn);
    });

    const active = DATA.closedLoopSteps[activeStepIdx];
    processSummaryEl.textContent = active.summary[currentLang];
    if (processImgEl && active.image) {
      processImgEl.src = active.image;
      processImgEl.alt = active.title[currentLang];
    }
    processMetricsEl.innerHTML = '';
    active.metrics.forEach((m) => {
      const cell = document.createElement('div');
      cell.className = 'metric-cell';
      const val = typeof m.value === 'string' ? m.value : m.value[currentLang];
      cell.innerHTML = `<span>${m.label[currentLang]}</span><strong>${val}</strong>`;
      processMetricsEl.appendChild(cell);
    });
  }

  // 3b. Interactive Gyrotron Anatomy Cutaway (technology.html)
  const anatomyPinsEl = document.getElementById('anatomy-pins');
  const anatomyListEl = document.getElementById('anatomy-list');
  const anatomyTitleEl = document.getElementById('anatomy-title');
  const anatomySpecEl = document.getElementById('anatomy-spec');
  const anatomyDescEl = document.getElementById('anatomy-desc');

  function renderGyrotronAnatomy() {
    if (!anatomyPinsEl || !anatomyListEl || !DATA.gyrotronAnatomy) return;
    anatomyPinsEl.innerHTML = '';
    anatomyListEl.innerHTML = '';

    DATA.gyrotronAnatomy.forEach((part, idx) => {
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = `anatomy-pin${idx === activeAnatomyIdx ? ' is-active' : ''}`;
      pin.style.left = `${part.x}%`;
      pin.style.top = `${part.y}%`;
      pin.textContent = String(idx + 1);
      pin.setAttribute('aria-label', part.title[currentLang]);
      pin.addEventListener('click', () => {
        activeAnatomyIdx = idx;
        renderGyrotronAnatomy();
      });
      anatomyPinsEl.appendChild(pin);

      const listBtn = document.createElement('button');
      listBtn.type = 'button';
      listBtn.className = `anatomy-list-btn${idx === activeAnatomyIdx ? ' is-active' : ''}`;
      listBtn.textContent = `${idx + 1}. ${part.title[currentLang]}`;
      listBtn.addEventListener('click', () => {
        activeAnatomyIdx = idx;
        renderGyrotronAnatomy();
      });
      anatomyListEl.appendChild(listBtn);
    });

    const active = DATA.gyrotronAnatomy[activeAnatomyIdx];
    if (anatomyTitleEl) anatomyTitleEl.textContent = active.title[currentLang];
    if (anatomySpecEl) anatomySpecEl.textContent = active.spec;
    if (anatomyDescEl) anatomyDescEl.textContent = active.desc[currentLang];
  }

  // 3c. Interactive Binary ORC Surface Plant Cutaway (technology.html)
  const orcPinsEl = document.getElementById('orc-pins');
  const orcListEl = document.getElementById('orc-list');
  const orcTitleEl = document.getElementById('orc-title');
  const orcSpecEl = document.getElementById('orc-spec');
  const orcDescEl = document.getElementById('orc-desc');

  function renderOrcAnatomy() {
    if (!orcPinsEl || !orcListEl || !DATA.orcAnatomy) return;
    orcPinsEl.innerHTML = '';
    orcListEl.innerHTML = '';

    DATA.orcAnatomy.forEach((part, idx) => {
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = `anatomy-pin${idx === activeOrcIdx ? ' is-active' : ''}`;
      pin.style.left = `${part.x}%`;
      pin.style.top = `${part.y}%`;
      pin.textContent = String(idx + 1);
      pin.setAttribute('aria-label', part.title[currentLang]);
      pin.addEventListener('click', () => {
        activeOrcIdx = idx;
        renderOrcAnatomy();
      });
      orcPinsEl.appendChild(pin);

      const listBtn = document.createElement('button');
      listBtn.type = 'button';
      listBtn.className = `anatomy-list-btn${idx === activeOrcIdx ? ' is-active' : ''}`;
      listBtn.textContent = `${idx + 1}. ${part.title[currentLang]}`;
      listBtn.addEventListener('click', () => {
        activeOrcIdx = idx;
        renderOrcAnatomy();
      });
      orcListEl.appendChild(listBtn);
    });

    const active = DATA.orcAnatomy[activeOrcIdx];
    if (orcTitleEl) orcTitleEl.textContent = active.title[currentLang];
    if (orcSpecEl) orcSpecEl.textContent = active.spec;
    if (orcDescEl) orcDescEl.textContent = active.desc[currentLang];
  }

  // 3d. Interactive 2.5D Earth Crust Parallax Diorama (index.html)
  const dioramaPinsEl = document.getElementById('diorama-pins');
  const dioramaListEl = document.getElementById('diorama-strata-list');
  const dioramaTitleEl = document.getElementById('diorama-title');
  const dioramaSpecEl = document.getElementById('diorama-spec');
  const dioramaDescEl = document.getElementById('diorama-desc');
  const dioramaCardEl = document.getElementById('diorama-card-25d');

  function renderCrustDiorama() {
    if (!dioramaPinsEl || !dioramaListEl || !DATA.crustStrata) return;
    dioramaPinsEl.innerHTML = '';
    dioramaListEl.innerHTML = '';

    DATA.crustStrata.forEach((st, idx) => {
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = `diorama-pin${idx === activeStratumIdx ? ' is-active' : ''}`;
      pin.style.left = `${st.x}%`;
      pin.style.top = `${st.y}%`;
      pin.innerHTML = `<span class="diorama-pin-meta">${st.depth} · ${st.temp}</span>`;
      pin.setAttribute('aria-label', st.title[currentLang]);
      pin.addEventListener('click', () => {
        activeStratumIdx = idx;
        renderCrustDiorama();
      });
      dioramaPinsEl.appendChild(pin);

      const listBtn = document.createElement('button');
      listBtn.type = 'button';
      listBtn.className = `diorama-strata-btn${idx === activeStratumIdx ? ' is-active' : ''}`;
      listBtn.innerHTML = `<span>${st.title[currentLang]}</span><span class="diorama-strata-depth">${st.depth}</span>`;
      listBtn.addEventListener('click', () => {
        activeStratumIdx = idx;
        renderCrustDiorama();
      });
      dioramaListEl.appendChild(listBtn);
    });

    const active = DATA.crustStrata[activeStratumIdx];
    if (dioramaTitleEl) dioramaTitleEl.textContent = active.title[currentLang];
    if (dioramaSpecEl) dioramaSpecEl.textContent = `${active.depth} · ${active.temp} · ${active.spec}`;
    if (dioramaDescEl) dioramaDescEl.textContent = active.desc[currentLang];
  }

  if (dioramaCardEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    dioramaCardEl.addEventListener('mousemove', (e) => {
      const rect = dioramaCardEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const scale = dioramaZoomEl ? parseFloat(dioramaZoomEl.value) : 1;
      dioramaCardEl.style.transform = `scale(${scale}) rotateY(${(nx * 14).toFixed(2)}deg) rotateX(${(-ny * 10).toFixed(2)}deg)`;
    });
    dioramaCardEl.addEventListener('mouseleave', () => {
      applyDioramaControls();
    });
  }

  // Manual 2.5D Diorama controls (Tilt, Zoom, Brightness)
  const dioramaTiltEl = document.getElementById('diorama-tilt');
  const dioramaZoomEl = document.getElementById('diorama-zoom');
  const dioramaBrightEl = document.getElementById('diorama-bright');
  const dioramaTiltVal = document.getElementById('diorama-tilt-val');
  const dioramaZoomVal = document.getElementById('diorama-zoom-val');
  const dioramaBrightVal = document.getElementById('diorama-bright-val');

  function applyDioramaControls() {
    if (!dioramaCardEl) return;
    const tilt = dioramaTiltEl ? parseFloat(dioramaTiltEl.value) : 0;
    const zoom = dioramaZoomEl ? parseFloat(dioramaZoomEl.value) : 1;
    const bright = dioramaBrightEl ? parseFloat(dioramaBrightEl.value) : 1.18;
    if (dioramaTiltVal) dioramaTiltVal.textContent = `${tilt}°`;
    if (dioramaZoomVal) dioramaZoomVal.textContent = `${zoom.toFixed(2)}x`;
    if (dioramaBrightVal) dioramaBrightVal.textContent = `${Math.round(bright * 100)}%`;
    dioramaCardEl.style.transform = `scale(${zoom}) rotateY(${tilt}deg)`;
    const img = dioramaCardEl.querySelector('img');
    if (img) img.style.filter = `brightness(${bright}) contrast(1.05)`;
  }

  [dioramaTiltEl, dioramaZoomEl, dioramaBrightEl].forEach((el) => {
    if (el) el.addEventListener('input', applyDioramaControls);
  });
  applyDioramaControls();

  // Hero clean-view inspect toggle
  const heroSection = document.querySelector('.hero');
  const heroInspectBtn = document.getElementById('hero-inspect-btn');
  if (heroSection && heroInspectBtn) {
    heroInspectBtn.addEventListener('click', () => {
      const clean = heroSection.classList.toggle('is-clean-view');
      heroInspectBtn.textContent = t(clean ? 'hero.restore' : 'hero.inspect');
    });
  }

  // 3d-bis. Continuous Left-to-Right 5-Panel Panoramic 2.5D Geothermal World + Live Physics FX
  const panoStagesEl = document.getElementById('pano-stages');
  const panoProgressEl = document.getElementById('pano-progress-fill');
  const panoViewportEl = document.getElementById('pano-viewport');
  const panoZoomStageEl = document.getElementById('pano-zoom-stage');
  const panoWorldTrackEl = document.getElementById('pano-world-track');
  const panoMinimapEl = document.getElementById('pano-world-minimap');
  const panoPanEl = document.getElementById('pano-pan');
  const panoPanVal = document.getElementById('pano-pan-val');
  const panoZoomEl = document.getElementById('pano-zoom');
  const panoZoomVal = document.getElementById('pano-zoom-val');
  const panoBrightEl = document.getElementById('pano-bright');
  const panoBrightVal = document.getElementById('pano-bright-val');
  const panoPlayBtn = document.getElementById('pano-play-btn');
  const panoLabelsBtn = document.getElementById('pano-labels-btn');
  const panoNextBtn = document.getElementById('pano-next-btn');
  const panoTitleEl = document.getElementById('pano-stage-title');
  const panoDescEl = document.getElementById('pano-stage-desc');
  const panoBadgeEl = document.getElementById('pano-stage-badge');
  let panoTourTimer = null;
  let panoLabelsHidden = false;
  let panoWorldPct = 0; // 0 (far left, stage 1) .. 100 (far right, stage 5)
  let panoWorldBuilt = false;
  let panoFxInstance = null;
  let panoPanelImgs = [];
  let panoPanelPinLayers = [];

  function buildPanoWorldOnce() {
    if (panoWorldBuilt || !panoWorldTrackEl || !DATA.panoramaStages) return;
    panoWorldBuilt = true;
    panoWorldTrackEl.innerHTML = '';
    panoPanelImgs = [];
    panoPanelPinLayers = [];
    const fxCanvases = [];
    const stages = DATA.panoramaStages;
    const svgNS = 'http://www.w3.org/2000/svg';

    stages.forEach((st, idx) => {
      const panel = document.createElement('div');
      panel.className = 'pano-world-panel';
      panel.dataset.stageIdx = String(idx);

      const img = document.createElement('img');
      img.src = st.image;
      img.alt = st.title[currentLang];
      img.width = 1600;
      img.height = 900;
      img.draggable = false;
      panel.appendChild(img);
      panoPanelImgs.push(img);

      // Live 60fps Canvas Physics FX layer synced to this panel
      const fxCanvas = document.createElement('canvas');
      fxCanvas.className = 'pano-panel-fx';
      fxCanvas.setAttribute('aria-hidden', 'true');
      panel.appendChild(fxCanvas);
      fxCanvases.push(fxCanvas);

      // Continuous rightward energy/horizon seam bridge connecting this panel to the next panel
      if (idx < stages.length - 1) {
        const bridge = document.createElement('div');
        bridge.className = 'pano-seam-bridge';
        bridge.setAttribute('aria-hidden', 'true');
        bridge.innerHTML = '<span class="pano-seam-pulse"></span>';
        panel.appendChild(bridge);
      }

      // Margin-anchored SVG leader-line callouts for this panel
      const pinLayer = document.createElement('div');
      pinLayer.className = 'pano-panel-pins';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('class', 'pano-callout-svg');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');

      (st.pins || []).forEach((pin) => {
        const line = document.createElementNS(svgNS, 'line');
        line.setAttribute('class', 'pano-callout-line');
        line.setAttribute('x1', String(pin.tx));
        line.setAttribute('y1', String(pin.ty));
        line.setAttribute('x2', String(pin.lx));
        line.setAttribute('y2', String(pin.ly));
        line.setAttribute('vector-effect', 'non-scaling-stroke');
        svg.appendChild(line);
      });
      pinLayer.appendChild(svg);

      (st.pins || []).forEach((pin, pIdx) => {
        const dot = document.createElement('span');
        dot.className = 'pano-callout-dot';
        dot.style.left = `${pin.tx}%`;
        dot.style.top = `${pin.ty}%`;
        pinLayer.appendChild(dot);

        const label = document.createElement('span');
        label.className = `pano-callout-label is-side-${pin.side || 'right'}`;
        label.style.left = `${pin.lx}%`;
        label.style.top = `${pin.ly}%`;
        label.dataset.pinIdx = String(pIdx);
        label.textContent = pin.label[currentLang];
        pinLayer.appendChild(label);
      });

      panel.appendChild(pinLayer);
      panoPanelPinLayers.push(pinLayer);
      panoWorldTrackEl.appendChild(panel);
    });

    if (panoMinimapEl) {
      panoMinimapEl.innerHTML = stages
        .map((_, idx) => `<span class="pano-mm-dot" data-mm-idx="${idx}"></span>`)
        .join('') + '<span class="pano-mm-track"><span class="pano-mm-thumb" id="pano-mm-thumb"></span></span>';
    }

    if (typeof window.DeepEnergyPanoFX === 'function') {
      panoFxInstance = window.DeepEnergyPanoFX(fxCanvases, () => activePanoStage);
    }
  }

  function applyPanoCamera(instant) {
    if (!panoWorldTrackEl || !DATA.panoramaStages) return;
    const count = DATA.panoramaStages.length;
    const maxShiftPct = ((count - 1) / count) * 100; // 80% for 5 panels
    const shiftPct = (panoWorldPct / 100) * maxShiftPct;

    panoWorldTrackEl.classList.toggle('is-dragging', Boolean(instant));
    panoWorldTrackEl.style.transform = `translate3d(-${shiftPct.toFixed(3)}%, 0, 0)`;

    const zoom = panoZoomEl ? parseFloat(panoZoomEl.value) : 1;
    const bright = panoBrightEl ? parseFloat(panoBrightEl.value) : 1.12;
    if (panoPanEl && document.activeElement !== panoPanEl) {
      panoPanEl.value = String(Math.round(panoWorldPct * 2) / 2);
    }
    if (panoPanVal) panoPanVal.textContent = `${Math.round(panoWorldPct)}%`;
    if (panoZoomVal) panoZoomVal.textContent = `${zoom.toFixed(2)}x`;
    if (panoBrightVal) panoBrightVal.textContent = `${Math.round(bright * 100)}%`;

    if (panoZoomStageEl) {
      panoZoomStageEl.style.transform = `scale(${zoom})`;
    }
    panoPanelImgs.forEach((img) => {
      img.style.filter = `brightness(${bright}) contrast(1.04)`;
    });

    const mmThumb = document.getElementById('pano-mm-thumb');
    if (mmThumb) {
      mmThumb.style.left = `${(panoWorldPct * 0.8).toFixed(2)}%`;
    }
    if (panoProgressEl) {
      panoProgressEl.style.width = `${(20 + panoWorldPct * 0.8).toFixed(2)}%`;
    }
  }

  function setPanoStage(idx, instant) {
    const count = DATA.panoramaStages.length;
    activePanoStage = Math.max(0, Math.min(count - 1, idx));
    panoWorldPct = (activePanoStage / (count - 1)) * 100;
    renderPanoramaUI(instant);
  }

  function renderPanoramaUI(instant) {
    if (!panoStagesEl || !DATA.panoramaStages) return;
    buildPanoWorldOnce();

    panoStagesEl.innerHTML = '';
    DATA.panoramaStages.forEach((st, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pano-stage-btn${idx === activePanoStage ? ' is-active' : ''}`;
      btn.textContent = st.title[currentLang];
      btn.addEventListener('click', () => {
        stopPanoTour();
        setPanoStage(idx, false);
      });
      panoStagesEl.appendChild(btn);
    });

    // Update localized callout labels & alt text across all 5 panels in place
    DATA.panoramaStages.forEach((st, idx) => {
      if (panoPanelImgs[idx]) panoPanelImgs[idx].alt = st.title[currentLang];
      const pinLayer = panoPanelPinLayers[idx];
      if (pinLayer) {
        pinLayer.classList.toggle('is-labels-hidden', panoLabelsHidden);
        pinLayer.querySelectorAll('.pano-callout-label').forEach((lbl) => {
          const pIdx = Number(lbl.dataset.pinIdx);
          if (st.pins && st.pins[pIdx]) {
            lbl.textContent = st.pins[pIdx].label[currentLang];
          }
        });
      }
    });

    if (panoMinimapEl) {
      panoMinimapEl.querySelectorAll('.pano-mm-dot').forEach((dot, idx) => {
        dot.classList.toggle('is-active', idx === activePanoStage);
      });
    }

    const cur = DATA.panoramaStages[activePanoStage] || DATA.panoramaStages[0];
    if (panoTitleEl) panoTitleEl.textContent = cur.title[currentLang];
    if (panoDescEl) panoDescEl.textContent = cur.desc[currentLang];
    if (panoBadgeEl) panoBadgeEl.textContent = cur.badge;
    if (panoPlayBtn) {
      panoPlayBtn.textContent = t(panoTourTimer ? 'pano.pause' : 'pano.play');
    }
    if (panoLabelsBtn) {
      panoLabelsBtn.textContent = t(panoLabelsHidden ? 'pano.showLabels' : 'pano.hideLabels');
    }
    applyPanoCamera(instant);
    if (panoFxInstance) panoFxInstance.resize();
  }

  function stopPanoTour() {
    if (panoTourTimer) {
      clearInterval(panoTourTimer);
      panoTourTimer = null;
      if (panoPlayBtn) panoPlayBtn.textContent = t('pano.play');
    }
  }

  // Continuous world scrubbing via World Pan slider (0% far left -> 100% far right)
  if (panoPanEl) {
    panoPanEl.addEventListener('input', () => {
      stopPanoTour();
      panoWorldPct = parseFloat(panoPanEl.value);
      const count = DATA.panoramaStages.length;
      const nearest = Math.round((panoWorldPct / 100) * (count - 1));
      if (nearest !== activePanoStage) {
        activePanoStage = nearest;
        renderPanoramaUI(true);
      } else {
        applyPanoCamera(true);
      }
    });
  }

  // Interactive mouse/touch horizontal drag across the continuous 5-panel world
  if (panoViewportEl) {
    let dragActive = false;
    let dragStartX = 0;
    let dragStartPct = 0;

    panoViewportEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      stopPanoTour();
      dragActive = true;
      dragStartX = e.clientX;
      dragStartPct = panoWorldPct;
      panoViewportEl.classList.add('is-dragging');
      if (panoViewportEl.setPointerCapture) panoViewportEl.setPointerCapture(e.pointerId);
    });

    panoViewportEl.addEventListener('pointermove', (e) => {
      if (dragActive) {
        const dx = e.clientX - dragStartX;
        const vpW = Math.max(300, panoViewportEl.clientWidth);
        const count = DATA.panoramaStages.length;
        const deltaPct = (-dx / vpW) * (100 / (count - 1));
        panoWorldPct = Math.max(0, Math.min(100, dragStartPct + deltaPct));
        const nearest = Math.round((panoWorldPct / 100) * (count - 1));
        if (nearest !== activePanoStage) {
          activePanoStage = nearest;
          renderPanoramaUI(true);
        } else {
          applyPanoCamera(true);
        }
        return;
      }
      // Subtle 2.5D perspective hover tilt when not dragging
      if (panoZoomStageEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const rect = panoViewportEl.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        const zoom = panoZoomEl ? parseFloat(panoZoomEl.value) : 1;
        panoZoomStageEl.style.transform = `scale(${zoom}) rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(-ny * 3.5).toFixed(2)}deg)`;
      }
    });

    const endDrag = () => {
      if (!dragActive) return;
      dragActive = false;
      panoViewportEl.classList.remove('is-dragging');
      // Smoothly glide-snap to the nearest stage
      const count = DATA.panoramaStages.length;
      const nearest = Math.round((panoWorldPct / 100) * (count - 1));
      setPanoStage(nearest, false);
    };

    panoViewportEl.addEventListener('pointerup', endDrag);
    panoViewportEl.addEventListener('pointercancel', endDrag);
    panoViewportEl.addEventListener('mouseleave', () => {
      if (!dragActive) applyPanoCamera(false);
    });
  }

  [panoZoomEl, panoBrightEl].forEach((el) => {
    if (el) el.addEventListener('input', () => applyPanoCamera(true));
  });

  if (panoPlayBtn) {
    panoPlayBtn.addEventListener('click', () => {
      if (panoTourTimer) {
        stopPanoTour();
      } else {
        panoTourTimer = setInterval(() => {
          const next = (activePanoStage + 1) % DATA.panoramaStages.length;
          setPanoStage(next, false);
        }, 4200);
        panoPlayBtn.textContent = t('pano.pause');
      }
    });
  }

  if (panoLabelsBtn) {
    panoLabelsBtn.addEventListener('click', () => {
      panoLabelsHidden = !panoLabelsHidden;
      panoPanelPinLayers.forEach((layer) => {
        layer.classList.toggle('is-labels-hidden', panoLabelsHidden);
      });
      panoLabelsBtn.textContent = t(panoLabelsHidden ? 'pano.showLabels' : 'pano.hideLabels');
    });
  }

  if (panoNextBtn) {
    panoNextBtn.addEventListener('click', () => {
      stopPanoTour();
      const next = (activePanoStage + 1) % DATA.panoramaStages.length;
      setPanoStage(next, false);
    });
  }

  // 3e. Interactive 3D Subsurface & Gyrotron Drilling Simulator
  const sim3dDepthEl = document.getElementById('sim3d-depth');
  const sim3dBeamEl = document.getElementById('sim3d-beam');
  const sim3dDepthVal = document.getElementById('sim3d-depth-val');
  const sim3dBeamVal = document.getElementById('sim3d-beam-val');
  const sim3dBeamRow = document.getElementById('sim3d-beam-row');
  const sim3dStat1Lbl = document.getElementById('sim3d-stat1-lbl');
  const sim3dStat1Val = document.getElementById('sim3d-stat1-val');
  const sim3dStat2Lbl = document.getElementById('sim3d-stat2-lbl');
  const sim3dStat2Val = document.getElementById('sim3d-stat2-val');
  const sim3dStat3Lbl = document.getElementById('sim3d-stat3-lbl');
  const sim3dStat3Val = document.getElementById('sim3d-stat3-val');
  const sim3dStat4Lbl = document.getElementById('sim3d-stat4-lbl');
  const sim3dStat4Val = document.getElementById('sim3d-stat4-val');
  const sim3dNoteEl = document.getElementById('sim3d-note');

  function updateSim3DTelemetry() {
    if (!sim3dInstance || !sim3dDepthEl) return;
    const depth = parseFloat(sim3dDepthEl.value);
    const beam = sim3dBeamEl ? parseFloat(sim3dBeamEl.value) : 1.2;
    const mode = sim3dInstance.state.mode;
    const rockTemp = Math.round(20 + depth * 52);

    if (sim3dDepthVal) sim3dDepthVal.textContent = `${depth.toFixed(1)} km`;
    if (sim3dBeamVal) sim3dBeamVal.textContent = `${beam.toFixed(1)} MW`;
    if (sim3dBeamRow) sim3dBeamRow.style.display = mode === 'drilling' ? '' : 'none';

    const isHe = currentLang === 'he';
    if (mode === 'drilling') {
      const rop = (beam * 4.2).toFixed(1);
      const faceTemp = Math.round(1450 + beam * 380);
      if (sim3dStat1Lbl) sim3dStat1Lbl.textContent = isHe ? 'טמפרטורת סלע בעומק' : 'Ambient rock temp';
      if (sim3dStat1Val) sim3dStat1Val.textContent = `${rockTemp} °C`;
      if (sim3dStat2Lbl) sim3dStat2Lbl.textContent = isHe ? 'חזית אידוי הבזלת' : 'Basalt face temp';
      if (sim3dStat2Val) sim3dStat2Val.textContent = `${faceTemp} °C`;
      if (sim3dStat3Lbl) sim3dStat3Lbl.textContent = isHe ? 'קצב קידוח משוער' : 'Target ROP';
      if (sim3dStat3Val) sim3dStat3Val.textContent = `${rop} m/hr`;
      if (sim3dStat4Lbl) sim3dStat4Lbl.textContent = isHe ? 'תדר אלומה' : 'Beam frequency';
      if (sim3dStat4Val) sim3dStat4Val.textContent = '170 GHz CW';
      if (sim3dNoteEl) {
        sim3dNoteEl.textContent = isHe
          ? 'במצב קידוח, אלומת הג׳יירוטרון יורדת דרך מוליך גלים מחורץ, מאדה את הבזלת ללא מגע מכני ומזגגת את הדופן לזכוכית אטומה.'
          : 'In drilling mode, the surface Gyrotron fires a 170 GHz beam down a corrugated waveguide—vaporizing dense basalt with zero bit wear and vitrifying the borehole wall.';
      }
    } else {
      const netMw = Math.max(2.0, (rockTemp - 90) * 0.085);
      const thermalMw = netMw * 5.8;
      if (sim3dStat1Lbl) sim3dStat1Lbl.textContent = isHe ? 'טמפרטורת סלע בעומק' : 'Bottom-hole temp';
      if (sim3dStat1Val) sim3dStat1Val.textContent = `${rockTemp} °C`;
      if (sim3dStat2Lbl) sim3dStat2Lbl.textContent = isHe ? 'הספק חשמלי נטו' : 'Net electric output';
      if (sim3dStat2Val) sim3dStat2Val.textContent = `${netMw.toFixed(1)} MWe`;
      if (sim3dStat3Lbl) sim3dStat3Lbl.textContent = isHe ? 'הספק תרמי ישיר' : 'Direct thermal output';
      if (sim3dStat3Val) sim3dStat3Val.textContent = `${thermalMw.toFixed(0)} MWth`;
      if (sim3dStat4Lbl) sim3dStat4Lbl.textContent = isHe ? 'מקדם ניצולת' : 'Capacity factor';
      if (sim3dStat4Val) sim3dStat4Val.textContent = '92% · 24/7';
      if (sim3dNoteEl) {
        sim3dNoteEl.textContent = isHe
          ? 'במצב הפקה, נוזל עבודה קר יורד בזרוע הכחולה, מתחמם בשלוש זרועות הלולאה הסגורה בבזלת העמוקה ועולה להנעת תחנת ה-Binary ORC.'
          : 'In production mode, cool working fluid descends the blue leg, absorbs deep basalt heat across 3 sealed multilateral branches, and rises to drive the surface Binary ORC plant.';
      }
    }
  }

  if (window.DeepEnergySim3D && document.getElementById('sim3d-canvas')) {
    sim3dInstance = window.DeepEnergySim3D.init('sim3d-canvas');
    document.querySelectorAll('[data-sim-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!sim3dInstance) return;
        sim3dInstance.setMode(btn.dataset.simMode);
        document.querySelectorAll('[data-sim-mode]').forEach((b) =>
          b.classList.toggle('is-active', b === btn)
        );
        updateSim3DTelemetry();
      });
    });
    document.querySelectorAll('[data-sim-cam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!sim3dInstance) return;
        sim3dInstance.setCamera(btn.dataset.simCam);
        document.querySelectorAll('[data-sim-cam]').forEach((b) =>
          b.classList.toggle('is-active', b === btn)
        );
      });
    });
    if (sim3dDepthEl) {
      sim3dDepthEl.addEventListener('input', () => {
        if (sim3dInstance) sim3dInstance.setDepth(parseFloat(sim3dDepthEl.value));
        updateSim3DTelemetry();
      });
    }
    if (sim3dBeamEl) {
      sim3dBeamEl.addEventListener('input', () => {
        if (sim3dInstance) sim3dInstance.setBeam(parseFloat(sim3dBeamEl.value));
        updateSim3DTelemetry();
      });
    }
  }

  // 4. Inline Subsurface Thermal Depth Explorer + SVG Cross-Section
  const depthSlider = document.getElementById('depth-slider');
  const depthValue = document.getElementById('depth-value');
  const outTemp = document.getElementById('out-temp');
  const outCycle = document.getElementById('out-cycle');
  const outMw = document.getElementById('out-mw');
  const outGwh = document.getElementById('out-gwh');
  const outNote = document.getElementById('out-note');
  const svgWellPath = document.getElementById('svg-well-loop');
  const svgDepthMarker = document.getElementById('svg-depth-label');
  const gradientRadios = document.querySelectorAll('input[name="gradient"]');

  function updateExplorer() {
    if (!depthSlider) return;
    const depthKm = parseFloat(depthSlider.value);
    const checked = document.querySelector('input[name="gradient"]:checked');
    const gradient = checked ? parseFloat(checked.value) : 50;
    const bottomTemp = Math.round(20 + depthKm * gradient);

    depthValue.textContent = `${depthKm.toFixed(1)} km`;
    outTemp.textContent = `${bottomTemp} °C`;

    let cycleEn = 'Direct Thermal Heat';
    let cycleHe = 'חום ישיר לתעשייה';
    let netMw = 0;
    let noteEn = '';
    let noteHe = '';

    if (bottomTemp < 110) {
      netMw = 0;
      noteEn = `At ${bottomTemp} °C, the sealed loop supplies direct industrial process heat, district heating, or greenhouse thermal loads with zero combustion.`;
      noteHe = `בטמפרטורה של ${bottomTemp} °C הלולאה הסגורה מספקת חום תעשייתי ישיר, חימום עירוני או חום לחממות ללא שריפת דלק.`;
    } else if (bottomTemp < 220) {
      cycleEn = 'Closed Binary ORC';
      cycleHe = 'Binary ORC סגור';
      netMw = Math.max(1.4, (bottomTemp - 95) * 0.055);
      noteEn = `At ${bottomTemp} °C, working fluid circulates through a sealed multilateral loop driven by thermosiphon buoyancy, powering a Binary ORC turbine 24/7 with zero water loss.`;
      noteHe = `בטמפרטורה של ${bottomTemp} °C נוזל העבודה מסתחרר בלולאה רב-זרועית אטומה בסיוע אפקט תרמוסיפון ומניע טורבינת Binary ORC 24/7 ללא אובדן מים.`;
    } else if (bottomTemp < 350) {
      cycleEn = 'High-Enthalpy ORC';
      cycleHe = 'ORC עתיר אנתלפיה';
      netMw = (bottomTemp - 95) * 0.07;
      noteEn = `At ${bottomTemp} °C, high-enthalpy conductive heat transfer supports dense closed-loop power generation with minimal surface footprint.`;
      noteHe = `בטמפרטורה של ${bottomTemp} °C הולכת החום הגבוהה מאפשרת צפיפות הספק גבוהה במעגל סגור ובתכסית קרקע מזערית.`;
    } else {
      cycleEn = 'Superhot Closed-Loop';
      cycleHe = 'לולאה סגורה סופר-חמה';
      netMw = (bottomTemp - 95) * 0.11;
      noteEn = `Above 350 °C, supercritical working fluid carries dramatically higher enthalpy per kilogram, multiplying output per closed-loop multilateral well.`;
      noteHe = `מעל 350 °C נוזל על-קריטי נושא אנתלפיה גבוהה משמעותית לקילוגרם ומכפיל את ההספק של כל באר לולאה סגורה.`;
    }

    const annualGwh = (netMw * 8760 * 0.92) / 1000;
    outCycle.textContent = currentLang === 'he' ? cycleHe : cycleEn;
    outMw.textContent = netMw > 0 ? `${netMw.toFixed(1)} MWe` : (currentLang === 'he' ? 'חום בלבד' : 'Thermal only');
    outGwh.textContent = netMw > 0 ? `${annualGwh.toFixed(1)} GWh/yr` : '15–30 MWth';
    outNote.textContent = currentLang === 'he' ? noteHe : noteEn;

    const svgPlantLabel = document.getElementById('svg-plant-label');
    if (svgPlantLabel) {
      if (bottomTemp >= 350) {
        svgPlantLabel.textContent = currentLang === 'he' ? 'טורבינה על-קריטית' : 'SUPERHOT TURBINE';
      } else if (bottomTemp < 110) {
        svgPlantLabel.textContent = currentLang === 'he' ? 'מחליף חום ישיר' : 'DIRECT HEAT STATION';
      } else {
        svgPlantLabel.textContent = currentLang === 'he' ? 'תחנת BINARY ORC' : 'BINARY ORC PLANT';
      }
    }

    // Animate SVG closed-loop U-tube depth (y from 95 at 1km down to 285 at 6km)
    if (svgWellPath) {
      const yBottom = Math.round(70 + ((depthKm - 1) / 5) * 210);
      svgWellPath.setAttribute(
        'd',
        `M 145 36 L 145 ${yBottom - 16} Q 145 ${yBottom} 162 ${yBottom} L 238 ${yBottom} Q 255 ${yBottom} 255 ${yBottom - 16} L 255 36`
      );
      if (svgDepthMarker) {
        svgDepthMarker.setAttribute('y', String(yBottom + 18));
        svgDepthMarker.textContent = `${depthKm.toFixed(1)} km · ${bottomTemp} °C`;
      }
    }
  }

  if (depthSlider) {
    depthSlider.addEventListener('input', updateExplorer);
    gradientRadios.forEach((r) => r.addEventListener('change', updateExplorer));
  }

  // 5. Energy Cost & Performance Comparison Chart
  const compTabsEl = document.getElementById('comp-tabs');
  const compChartEl = document.getElementById('comp-chart');

  const compModes = {
    lcoe: { key: 'lcoe', max: 200, unit: '$/MWh', sortAsc: true },
    firm: { key: 'firmLcoe', max: 210, unit: '$/MWh', sortAsc: true },
    cf: { key: 'capacityFactor', max: 100, unit: '%', sortAsc: false },
    emissions: { key: 'emissions', max: 850, unit: 'g CO2/kWh', sortAsc: true },
    land: { key: 'landKm2Per100MW', max: 14.5, unit: 'km²', sortAsc: true }
  };

  function renderComparisonChart() {
    if (!compChartEl) return;

    if (compTabsEl) {
      compTabsEl.querySelectorAll('.comp-tab').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.metric === activeCompMetric);
      });
    }

    const mode = compModes[activeCompMetric] || compModes.firm;
    const rows = [...DATA.energyComparison].sort((a, b) =>
      mode.sortAsc ? a[mode.key] - b[mode.key] : b[mode.key] - a[mode.key]
    );

    compChartEl.innerHTML = '';
    rows.forEach((item) => {
      const val = item[mode.key];
      const pct = Math.max(3, Math.min(100, (val / mode.max) * 100));
      const barClass = item.highlight ? 'bar-geo' : item.group === 'fossil' ? 'bar-fossil' : 'bar-clean';
      const displayVal =
        activeCompMetric === 'lcoe'
          ? `${item.lcoeLabel[currentLang]}`
          : activeCompMetric === 'firm'
          ? `$${val}/MWh`
          : activeCompMetric === 'cf'
          ? `${val}%`
          : activeCompMetric === 'emissions'
          ? `${val} g`
          : `${val} km²`;

      const row = document.createElement('div');
      row.className = `comp-row${item.highlight ? ' is-highlight' : ''}`;
      row.innerHTML = `
        <div>
          <span class="comp-name">${item.name[currentLang]}</span>
          <span class="comp-sub">${item.note[currentLang]}</span>
        </div>
        <div class="comp-bar-track" aria-hidden="true">
          <div class="comp-bar-fill ${barClass}" style="width: ${pct.toFixed(1)}%"></div>
        </div>
        <div class="comp-val">${displayVal}</div>
      `;
      compChartEl.appendChild(row);
    });
  }

  if (compTabsEl) {
    compTabsEl.querySelectorAll('.comp-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCompMetric = btn.dataset.metric;
        renderComparisonChart();
      });
    });
  }

  // 6. Technical FAQ Accordion
  const faqListEl = document.getElementById('faq-list');

  function renderFaq() {
    if (!faqListEl) return;
    faqListEl.innerHTML = '';
    DATA.faqs.forEach((item, idx) => {
      const wrap = document.createElement('div');
      wrap.className = `faq-item${idx === 0 ? ' is-open' : ''}`;
      wrap.innerHTML = `
        <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}">
          <span>${item.q[currentLang]}</span>
          <span class="faq-icon" aria-hidden="true">+</span>
        </button>
        <div class="faq-answer" ${idx === 0 ? '' : 'hidden'}>${item.a[currentLang]}</div>
      `;
      const btn = wrap.querySelector('.faq-trigger');
      const ans = wrap.querySelector('.faq-answer');
      btn.addEventListener('click', () => {
        const open = wrap.classList.toggle('is-open');
        ans.hidden = !open;
        btn.setAttribute('aria-expanded', String(open));
      });
      faqListEl.appendChild(wrap);
    });
  }

  // 7. Home Insights (1 + 3) & Full Insights Library
  const homeFeaturedEl = document.getElementById('home-insight-featured');
  const homeListEl = document.getElementById('home-insight-list');

  function renderHomeInsights() {
    if (!homeFeaturedEl || !homeListEl) return;
    const [first, ...rest] = DATA.articles;

    homeFeaturedEl.innerHTML = `
      <div class="insight-featured-media">
        <img src="${first.image}" alt="${first.title[currentLang]}" width="1200" height="675" loading="lazy">
      </div>
      <div class="insight-meta">
        <span>${first.author[currentLang]}</span>
        <span>${first.readTime[currentLang]}</span>
      </div>
      <h3>${first.title[currentLang]}</h3>
    `;
    homeFeaturedEl.onclick = () => openArticle(first.id);

    homeListEl.innerHTML = '';
    rest.forEach((art) => {
      const el = document.createElement('article');
      el.className = 'insight-row';
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.innerHTML = `
        <div class="insight-thumb">
          <img src="${art.image}" alt="${art.title[currentLang]}" width="400" height="300" loading="lazy">
        </div>
        <div class="insight-row-body">
          <h3>${art.title[currentLang]}</h3>
          <span class="insight-author">${art.author[currentLang]} · ${art.readTime[currentLang]}</span>
        </div>
      `;
      el.addEventListener('click', () => openArticle(art.id));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openArticle(art.id);
        }
      });
      homeListEl.appendChild(el);
    });
  }

  const libraryGridEl = document.getElementById('insights-library-grid');
  const filterTabsEl = document.getElementById('insights-filter-tabs');

  function renderInsightsLibrary() {
    if (!libraryGridEl) return;
    const items =
      activeArticleCategory === 'all'
        ? DATA.articles
        : DATA.articles.filter((a) => a.category === activeArticleCategory);

    libraryGridEl.innerHTML = '';
    items.forEach((art) => {
      const card = document.createElement('article');
      card.className = 'article-card-full';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.innerHTML = `
        <div class="insight-featured-media">
          <img src="${art.image}" alt="${art.title[currentLang]}" width="1200" height="675" loading="lazy">
        </div>
        <div class="insight-meta">
          <span>${art.categoryLabel[currentLang]}</span>
          <span>${art.author[currentLang]} · ${art.readTime[currentLang]}</span>
        </div>
        <h3>${art.title[currentLang]}</h3>
        <p>${art.excerpt[currentLang]}</p>
      `;
      card.addEventListener('click', () => openArticle(art.id));
      libraryGridEl.appendChild(card);
    });
  }

  if (filterTabsEl) {
    filterTabsEl.querySelectorAll('.comp-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeArticleCategory = btn.dataset.cat;
        filterTabsEl.querySelectorAll('.comp-tab').forEach((b) =>
          b.classList.toggle('is-active', b === btn)
        );
        renderInsightsLibrary();
      });
    });
  }

  // 8. Modals (Contact + Article Reader)
  const modals = {
    contact: document.getElementById('modal-contact'),
    article: document.getElementById('modal-article')
  };
  let activeModal = null;

  const closeActiveModal = () => {
    if (!activeModal) return;
    activeModal.hidden = true;
    document.body.style.overflow = '';
    activeModal = null;
  };

  const openModal = (key) => {
    const target = modals[key];
    if (!target) return;
    closeActiveModal();
    target.hidden = false;
    document.body.style.overflow = 'hidden';
    activeModal = target;
    const first = target.querySelector('button, input, textarea');
    if (first) first.focus();
  };

  function openArticle(id) {
    const art = DATA.articles.find((a) => a.id === id);
    if (!art || !modals.article) return;
    document.getElementById('article-modal-title').textContent = art.title[currentLang];
    document.getElementById('article-modal-meta').textContent = `${art.author[currentLang]} · ${art.readTime[currentLang]}`;
    const body = document.getElementById('article-modal-body');
    body.innerHTML = '';
    art.paragraphs[currentLang].forEach((pText) => {
      const p = document.createElement('p');
      p.textContent = pText;
      body.appendChild(p);
    });
    openModal('article');
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.openModal));
  });
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeActiveModal);
  });
  Object.values(modals).forEach((m) => {
    if (m) m.addEventListener('click', (e) => { if (e.target === m) closeActiveModal(); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeActiveModal();
  });

  // Contact form
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!contactForm.checkValidity()) {
        formStatus.textContent =
          currentLang === 'he'
            ? 'אנא מלאו את כל שדות החובה עם כתובת אימייל תקינה.'
            : 'Please complete all required fields with a valid email.';
        contactForm.reportValidity();
        return;
      }
      formStatus.textContent =
        currentLang === 'he'
          ? 'תודה. צוות ההנדסה שלנו יחזור אליכם תוך יום עסקים אחד.'
          : 'Thank you. Our subsurface engineering team will respond within one business day.';
      contactForm.reset();
    });
  }

  // Initial boot
  applyTheme();
  applyLanguage();
})();
