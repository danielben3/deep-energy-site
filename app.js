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
  let activePanoStage = 0;
  let activeCompMetric = 'firm';
  let activeArticleCategory = 'all';

  const ICON_SVG = {
    sun: '<svg class="icon-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
    moon: '<svg class="icon-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    play: '<svg class="icon-svg" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    pause: '<svg class="icon-svg" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
    arrowRight: '<svg class="icon-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    arrowLeft: '<svg class="icon-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
    plus: '<svg class="icon-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>'
  };

  const ICON_STRIP_KEYS = new Set(['hero.secondaryCta', 'pano.play', 'pano.pause', 'pano.next']);

  const t = (key) => {
    const raw =
      (DATA.i18n[currentLang] && DATA.i18n[currentLang][key]) ||
      DATA.i18n.en[key] ||
      key;
    if (ICON_STRIP_KEYS.has(key) && typeof raw === 'string') {
      return raw.replace(/^[▶⏸👁\s]+|[\s↓→←]+$/g, '').trim();
    }
    return raw;
  };

  const getPageKey = () => {
    const fromBody = document.body && document.body.dataset ? document.body.dataset.page : '';
    if (fromBody && DATA.pageMeta && DATA.pageMeta[fromBody]) return fromBody;
    const p = (window.location.pathname || '').toLowerCase();
    if (p.includes('technology')) return 'technology';
    if (p.includes('applications')) return 'applications';
    if (p.includes('about')) return 'about';
    if (p.includes('insights')) return 'insights';
    return 'home';
  };

  const updateDocumentMeta = () => {
    const meta = DATA.pageMeta && DATA.pageMeta[getPageKey()];
    if (!meta) return;
    if (meta.title && meta.title[currentLang]) {
      document.title = meta.title[currentLang];
    }
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl && meta.description && meta.description[currentLang]) {
      descEl.setAttribute('content', meta.description[currentLang]);
    }
  };

  // 1. Apply Theme & Language
  const applyTheme = () => {
    document.documentElement.setAttribute('data-theme', currentTheme);
    const isHe = currentLang === 'he';
    document.querySelectorAll('[data-toggle-theme]').forEach((btn) => {
      btn.innerHTML = currentTheme === 'dark' ? ICON_SVG.sun : ICON_SVG.moon;
      btn.setAttribute(
        'aria-label',
        currentTheme === 'dark'
          ? (isHe ? 'עבור למצב בהיר' : 'Switch to light mode')
          : (isHe ? 'עבור למצב כהה' : 'Switch to dark mode')
      );
      btn.setAttribute('aria-pressed', String(currentTheme === 'light'));
    });
  };

  const applyLanguage = () => {
    const isHe = currentLang === 'he';
    document.documentElement.lang = isHe ? 'he' : 'en';
    document.documentElement.dir = isHe ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });

    document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
      el.setAttribute('alt', t(el.dataset.i18nAlt));
    });

    document.querySelectorAll('[data-en][data-he]').forEach((el) => {
      el.textContent = isHe ? el.dataset.he : el.dataset.en;
    });

    document.querySelectorAll('[data-toggle-lang]').forEach((btn) => {
      btn.textContent = isHe ? 'EN' : 'עב';
      btn.setAttribute('aria-label', isHe ? 'Switch to English' : 'החלף לעברית');
    });

    updateDocumentMeta();
    applyTheme();
    renderProcessSteps();
    renderGyrotronAnatomy();
    renderOrcAnatomy();
    renderPanoramaUI();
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

  const setMobileNavOpen = (open) => {
    if (!menuToggle || !mobileNav) return;
    mobileNav.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    if (header) header.classList.toggle('is-menu-open', open);
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      setMobileNavOpen(mobileNav.hidden);
    });
    mobileNav.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        setMobileNavOpen(false);
      });
    });
    // Close drawer if user taps the dimmed backdrop scrim below #mobile-nav
    mobileNav.addEventListener('click', (e) => {
      if (e.target === mobileNav && e.clientY > mobileNav.getBoundingClientRect().bottom) {
        setMobileNavOpen(false);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileNav.hidden) {
        setMobileNavOpen(false);
        menuToggle.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && !mobileNav.hidden) {
        setMobileNavOpen(false);
      }
    });
  }

  // 3. 4-Stage Gyrotron Basalt Drilling & Closed-Loop Process Strip
  const processTabsEl = document.getElementById('process-tabs');
  const processSummaryEl = document.getElementById('process-summary');
  const processMetricsEl = document.getElementById('process-metrics');
  const processImgEl = document.getElementById('process-visual-img');
  let lastProcessImgSrc = processImgEl ? processImgEl.getAttribute('src') || '' : '';
  let processImgSwapToken = 0;

  function renderProcessSteps() {
    if (!processTabsEl || !processSummaryEl || !processMetricsEl) return;
    processTabsEl.innerHTML = '';
    DATA.closedLoopSteps.forEach((step, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `process-tab${idx === activeStepIdx ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === activeStepIdx));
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
      processImgEl.alt = active.title[currentLang];
      if (active.image !== lastProcessImgSrc) {
        lastProcessImgSrc = active.image;
        const prefersReducedMotion =
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) {
          processImgEl.src = active.image;
          processImgEl.style.opacity = '1';
        } else {
          const swapToken = ++processImgSwapToken;
          processImgEl.style.opacity = '0.2';
          void processImgEl.offsetWidth;
          const finishFadeIn = () => {
            if (swapToken !== processImgSwapToken) return;
            requestAnimationFrame(() => {
              if (swapToken === processImgSwapToken) {
                processImgEl.style.opacity = '1';
              }
            });
          };
          processImgEl.onload = finishFadeIn;
          processImgEl.onerror = finishFadeIn;
          processImgEl.src = active.image;
          if (processImgEl.complete && processImgEl.naturalWidth > 0) {
            finishFadeIn();
          }
        }
      }
    }
    processMetricsEl.innerHTML = '';
    active.metrics.forEach((m) => {
      const cell = document.createElement('div');
      cell.className = 'metric-cell';
      const isLtrVal = typeof m.value === 'string';
      const val = isLtrVal ? m.value : m.value[currentLang];
      cell.innerHTML = `<span>${m.label[currentLang]}</span><strong${isLtrVal ? ' dir="ltr"' : ''}>${val}</strong>`;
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
    if (anatomySpecEl) {
      anatomySpecEl.textContent = typeof active.spec === 'string' ? active.spec : active.spec[currentLang];
    }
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
    if (orcSpecEl) {
      orcSpecEl.textContent = typeof active.spec === 'string' ? active.spec : active.spec[currentLang];
    }
    if (orcDescEl) orcDescEl.textContent = active.desc[currentLang];
  }

  // 3d-bis. Continuous Left-to-Right 5-Panel Panoramic 2.5D Geothermal World + Live Physics FX
  const panoStagesEl = document.getElementById('pano-stages');
  const panoProgressEl = document.getElementById('pano-progress-fill');
  const panoViewportEl = document.getElementById('pano-viewport');
  const panoZoomStageEl = document.getElementById('pano-zoom-stage');
  const panoWorldTrackEl = document.getElementById('pano-world-track');
  const panoMinimapEl = document.getElementById('pano-world-minimap');
  const panoMobileLegendEl = document.getElementById('pano-mobile-legend');
  const panoPanEl = document.getElementById('pano-pan');
  const panoPanVal = document.getElementById('pano-pan-val');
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
        dot.innerHTML = `<span class="pano-dot-num">${pIdx + 1}</span>`;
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

    if (panoPanEl && document.activeElement !== panoPanEl) {
      panoPanEl.value = String(Math.round(panoWorldPct * 2) / 2);
    }
    if (panoPanVal) panoPanVal.textContent = `${Math.round(panoWorldPct)}%`;

    if (panoZoomStageEl) {
      panoZoomStageEl.style.transform = '';
    }
    panoPanelImgs.forEach((img) => {
      img.style.filter = 'brightness(1.12) contrast(1.04)';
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
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === activePanoStage));
      btn.textContent = st.title[currentLang];
      btn.addEventListener('click', () => {
        stopPanoTour();
        setPanoStage(idx, false);
      });
      panoStagesEl.appendChild(btn);
    });

    // Update localized callout labels, active panel state & alt text across all 5 panels in place
    const panels = panoWorldTrackEl ? panoWorldTrackEl.querySelectorAll('.pano-world-panel') : [];
    DATA.panoramaStages.forEach((st, idx) => {
      if (panels[idx]) panels[idx].classList.toggle('is-active', idx === activePanoStage);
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
    if (panoMobileLegendEl) {
      panoMobileLegendEl.classList.toggle('is-labels-hidden', panoLabelsHidden);
      panoMobileLegendEl.innerHTML = (cur.pins || [])
        .map(
          (pin, pIdx) =>
            `<span class="pano-legend-chip"><span class="pano-legend-num">${pIdx + 1}</span><span class="pano-legend-text">${pin.label[currentLang]}</span></span>`
        )
        .join('');
    }
    if (panoTitleEl) panoTitleEl.textContent = cur.title[currentLang];
    if (panoDescEl) panoDescEl.textContent = cur.desc[currentLang];
    if (panoBadgeEl) {
      panoBadgeEl.textContent = typeof cur.badge === 'string' ? cur.badge : cur.badge[currentLang];
    }
    syncPanoControlButtons();
    applyPanoCamera(instant);
    if (panoFxInstance) panoFxInstance.resize();
  }

  function syncPanoControlButtons() {
    if (panoPlayBtn) {
      const playing = Boolean(panoTourTimer);
      panoPlayBtn.classList.toggle('is-active', playing);
      panoPlayBtn.innerHTML = `${playing ? ICON_SVG.pause : ICON_SVG.play}<span class="btn-label">${t(playing ? 'pano.pause' : 'pano.play')}</span>`;
      panoPlayBtn.setAttribute('aria-pressed', String(playing));
    }
    if (panoLabelsBtn) {
      panoLabelsBtn.textContent = t(panoLabelsHidden ? 'pano.showLabels' : 'pano.hideLabels');
      panoLabelsBtn.setAttribute('aria-pressed', String(!panoLabelsHidden));
    }
    if (panoNextBtn) {
      const arrow = currentLang === 'he' ? ICON_SVG.arrowLeft : ICON_SVG.arrowRight;
      panoNextBtn.innerHTML = `<span class="btn-label">${t('pano.next')}</span>${arrow}`;
    }
  }

  function schedulePanoTourStep() {
    // Hold Stage 1 for 9.2s so the full 9.0s 3-phase beam + vaporization + coaxial purge cycle completes
    const dwellMs = activePanoStage === 0 ? 9200 : 4500;
    panoTourTimer = window.setTimeout(() => {
      if (!panoTourTimer) return;
      const next = (activePanoStage + 1) % DATA.panoramaStages.length;
      setPanoStage(next, false);
      schedulePanoTourStep();
    }, dwellMs);
  }

  function stopPanoTour() {
    if (panoTourTimer) {
      clearTimeout(panoTourTimer);
      panoTourTimer = null;
      syncPanoControlButtons();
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
        panoZoomStageEl.style.transform = `rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(-ny * 3.5).toFixed(2)}deg)`;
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

  if (panoPlayBtn) {
    panoPlayBtn.addEventListener('click', () => {
      if (panoTourTimer) {
        stopPanoTour();
      } else {
        schedulePanoTourStep();
        syncPanoControlButtons();
      }
    });
  }

  if (panoLabelsBtn) {
    panoLabelsBtn.addEventListener('click', () => {
      panoLabelsHidden = !panoLabelsHidden;
      panoPanelPinLayers.forEach((layer) => {
        layer.classList.toggle('is-labels-hidden', panoLabelsHidden);
      });
      if (panoMobileLegendEl) {
        panoMobileLegendEl.classList.toggle('is-labels-hidden', panoLabelsHidden);
      }
      syncPanoControlButtons();
    });
  }

  if (panoNextBtn) {
    panoNextBtn.addEventListener('click', () => {
      stopPanoTour();
      const next = (activePanoStage + 1) % DATA.panoramaStages.length;
      setPanoStage(next, false);
    });
  }

  // 4. Inline Subsurface Thermal Depth Explorer + Animated SVG Cross-Section
  const depthSlider = document.getElementById('depth-slider');
  const depthValue = document.getElementById('depth-value');
  const outTemp = document.getElementById('out-temp');
  const outCycle = document.getElementById('out-cycle');
  const outMw = document.getElementById('out-mw');
  const outGwh = document.getElementById('out-gwh');
  const outNote = document.getElementById('out-note');
  const svgSubsurface = document.getElementById('subsurface-svg');
  const svgWellCasing = document.getElementById('svg-well-casing');
  const svgWellPath = document.getElementById('svg-well-loop');
  const svgWellFlow = document.getElementById('svg-well-flow');
  const svgThermalHalo = document.getElementById('svg-thermal-halo');
  const svgHeatFlux = document.getElementById('svg-heat-flux');
  const svgOrcStatus = document.getElementById('svg-orc-status');
  const svgOrcLed = document.getElementById('svg-orc-led');
  const svgArrowDown = document.getElementById('svg-arrow-down');
  const svgArrowUp = document.getElementById('svg-arrow-up');
  const svgDepthBadge = document.getElementById('svg-depth-badge');
  const svgDepthMarker = document.getElementById('svg-depth-label');
  const svgCrustBottom = document.getElementById('crustHeatBottom');
  const gradientRadios = document.querySelectorAll('input[name="gradient"]');

  function updateExplorer() {
    if (!depthSlider) return;
    const depthKm = parseFloat(depthSlider.value);
    const checked = document.querySelector('input[name="gradient"]:checked');
    const gradient = checked ? parseFloat(checked.value) : 50;
    const bottomTemp = Math.round(20 + depthKm * gradient);

    depthValue.textContent =
      currentLang === 'he' ? `\u2066${depthKm.toFixed(1)}\u2069 ק״מ` : `${depthKm.toFixed(1)} km`;
    outTemp.textContent = `${bottomTemp} °C`;

    let cycleEn = 'Direct Thermal Heat';
    let cycleHe = 'חום ישיר לתעשייה';
    let netMw = 0;
    let noteEn = '';
    let noteHe = '';

    if (bottomTemp < 110) {
      netMw = 0;
      noteEn = `At ${bottomTemp} °C, the sealed loop supplies direct industrial process heat, district heating, or greenhouse thermal loads with zero combustion.`;
      noteHe = `בטמפרטורה של \u2066${bottomTemp} °C\u2069 הלולאה הסגורה מספקת חום תעשייתי ישיר, חימום עירוני או חום לחממות ללא שריפת דלק.`;
    } else if (bottomTemp < 220) {
      cycleEn = 'Closed Binary ORC';
      cycleHe = '\u2066Binary ORC\u2069 סגור';
      netMw = Math.max(1.4, (bottomTemp - 95) * 0.055);
      noteEn = `At ${bottomTemp} °C, working fluid circulates through a sealed multilateral loop driven by thermosiphon buoyancy, powering a Binary ORC turbine 24/7 with zero water loss—or supplying direct industrial process heat and cogeneration.`;
      noteHe = `בטמפרטורה של \u2066${bottomTemp} °C\u2069 נוזל העבודה מסתחרר בלולאה רב-זרועית אטומה בסיוע אפקט תרמוסיפון ומניע טורבינת \u2066Binary ORC 24/7\u2069 ללא אובדן מים — או מספק ישירות חום תעשייתי וקוגנרציה.`;
    } else if (bottomTemp < 350) {
      cycleEn = 'High-Enthalpy ORC';
      cycleHe = '\u2066ORC\u2069 עתיר אנתלפיה';
      netMw = (bottomTemp - 95) * 0.07;
      noteEn = `At ${bottomTemp} °C, high-enthalpy conductive heat transfer supports dense closed-loop power generation with minimal surface footprint.`;
      noteHe = `בטמפרטורה של \u2066${bottomTemp} °C\u2069 הולכת החום הגבוהה מאפשרת צפיפות הספק גבוהה במעגל סגור ובתכסית קרקע מזערית.`;
    } else {
      cycleEn = 'Superhot Closed-Loop';
      cycleHe = 'לולאה סגורה סופר-חמה';
      netMw = (bottomTemp - 95) * 0.11;
      noteEn = `Above 350 °C, supercritical working fluid carries dramatically higher enthalpy per kilogram, multiplying output per closed-loop multilateral well.`;
      noteHe = `מעל \u2066350 °C\u2069 נוזל על-קריטי נושא אנתלפיה גבוהה משמעותית לקילוגרם ומכפיל את ההספק של כל באר לולאה סגורה.`;
    }

    const annualGwh = (netMw * 8760 * 0.92) / 1000;
    outCycle.textContent = currentLang === 'he' ? cycleHe : cycleEn;
    outMw.classList.toggle('is-ltr', netMw > 0);
    outMw.textContent = netMw > 0 ? `${netMw.toFixed(1)} MWe` : (currentLang === 'he' ? 'חום בלבד' : 'Thermal only');
    outGwh.textContent =
      netMw > 0
        ? (currentLang === 'he' ? `${annualGwh.toFixed(1)} GWh/שנה` : `${annualGwh.toFixed(1)} GWh/yr`)
        : '15–30 MWth';
    outNote.textContent = currentLang === 'he' ? noteHe : noteEn;

    const svgPlantLabel = document.getElementById('svg-plant-label');
    if (svgPlantLabel) {
      svgPlantLabel.setAttribute('direction', currentLang === 'he' ? 'rtl' : 'ltr');
      if (bottomTemp >= 350) {
        svgPlantLabel.textContent = currentLang === 'he' ? 'טורבינה על-קריטית' : 'SUPERHOT TURBINE';
      } else if (bottomTemp < 110) {
        svgPlantLabel.textContent = currentLang === 'he' ? 'מחליף חום ישיר' : 'DIRECT HEAT STATION';
      } else {
        svgPlantLabel.textContent = currentLang === 'he' ? 'תחנת \u2066BINARY ORC\u2069' : 'BINARY ORC PLANT';
      }
    }

    const svgDepthLabels = [
      { id: 'svg-depth-0', en: '0 km · Surface', he: '\u20660\u2069 ק״מ · פני הקרקע' },
      { id: 'svg-depth-2', en: '2 km · Sedimentary', he: '\u20662\u2069 ק״מ · שכבות משקע' },
      { id: 'svg-depth-4', en: '4 km · Hot Basalt', he: '\u20664\u2069 ק״מ · סלע גבישי חם' },
      { id: 'svg-depth-6', en: '6 km · Deep Zone', he: '\u20666\u2069 ק״מ · אזור תרמי עמוק' }
    ];
    svgDepthLabels.forEach((lbl) => {
      const el = document.getElementById(lbl.id);
      if (!el) return;
      el.textContent = currentLang === 'he' ? lbl.he : lbl.en;
      el.setAttribute('x', currentLang === 'he' ? '388' : '12');
      el.setAttribute('text-anchor', 'start');
      el.setAttribute('direction', currentLang === 'he' ? 'rtl' : 'ltr');
    });

    // Update SVG closed-loop U-tube geometry & live thermal physics
    if (svgWellPath) {
      const yBottom = Math.round(74 + ((depthKm - 1) / 5) * 198);
      const loopD = `M 145 36 L 145 ${yBottom - 16} Q 145 ${yBottom} 162 ${yBottom} L 238 ${yBottom} Q 255 ${yBottom} 255 ${yBottom - 16} L 255 36`;
      svgWellPath.setAttribute('d', loopD);
      if (svgWellCasing) svgWellCasing.setAttribute('d', loopD);
      if (svgWellFlow) svgWellFlow.setAttribute('d', loopD);

      // Normalized thermal intensity (0 at 50°C .. 1 at 440°C)
      const heatNorm = Math.max(0, Math.min(1, (bottomTemp - 50) / 390));
      const flowDur = (4.4 - heatNorm * 3.05).toFixed(2);
      const fluxDur = (3.1 - heatNorm * 1.65).toFixed(2);
      const fluxOpacity = (0.28 + heatNorm * 0.7).toFixed(2);
      const haloOpacity = (0.2 + heatNorm * 0.72).toFixed(2);
      const turbineDur = (2.8 - Math.max(0, Math.min(1, (bottomTemp - 110) / 330)) * 2.15).toFixed(2);

      if (svgSubsurface) {
        svgSubsurface.style.setProperty('--flow-dur', `${flowDur}s`);
        svgSubsurface.style.setProperty('--flux-dur', `${fluxDur}s`);
        svgSubsurface.style.setProperty('--flux-opacity', fluxOpacity);
        svgSubsurface.style.setProperty('--halo-opacity', haloOpacity);
        svgSubsurface.style.setProperty('--turbine-dur', `${turbineDur}s`);
      }

      if (svgThermalHalo) {
        svgThermalHalo.setAttribute('cy', String(yBottom));
        svgThermalHalo.setAttribute('rx', String(Math.round(62 + heatNorm * 34)));
        svgThermalHalo.setAttribute('ry', String(Math.round(18 + heatNorm * 18)));
      }

      if (svgHeatFlux) {
        svgHeatFlux.setAttribute('transform', `translate(0, ${yBottom})`);
        const fluxColor = bottomTemp >= 300 ? '#FFB067' : bottomTemp >= 160 ? '#FF8A47' : '#C96F48';
        svgHeatFlux.style.color = fluxColor;
      }

      if (svgCrustBottom) {
        svgCrustBottom.setAttribute(
          'stop-color',
          gradient >= 70 ? '#5C2714' : gradient >= 50 ? '#4A2416' : '#38211B'
        );
      }

      // Position directional chevrons at vertical shaft midpoints
      const yMid = Math.round(36 + (yBottom - 46) * 0.5);
      if (svgArrowDown) {
        svgArrowDown.setAttribute('d', `M 141.5 ${yMid - 3} L 145 ${yMid + 2.5} L 148.5 ${yMid - 3}`);
      }
      if (svgArrowUp) {
        svgArrowUp.setAttribute('d', `M 251.5 ${yMid + 2.5} L 255 ${yMid - 3} L 258.5 ${yMid + 2.5}`);
      }

      // Surface ORC power generation vs direct heat operational status
      const isPowerMode = bottomTemp >= 110;
      if (svgOrcStatus) {
        svgOrcStatus.classList.toggle('is-power', isPowerMode);
        svgOrcStatus.classList.toggle('is-heat', !isPowerMode);
      }
      if (svgOrcLed) {
        svgOrcLed.setAttribute('fill', bottomTemp >= 350 ? '#FF944D' : isPowerMode ? '#4ADE80' : '#6F9CEB');
      }

      // Position bottom-hole readout badge cleanly below the conductive heat-flux waves
      if (svgDepthBadge) {
        svgDepthBadge.setAttribute('transform', `translate(200, ${yBottom + 32})`);
      }
      if (svgDepthMarker) {
        svgDepthMarker.setAttribute('direction', currentLang === 'he' ? 'rtl' : 'ltr');
        svgDepthMarker.textContent =
          currentLang === 'he'
            ? `\u2066${depthKm.toFixed(1)}\u2069 ק״מ · \u2066${bottomTemp} °C\u2069`
            : `${depthKm.toFixed(1)} km · ${bottomTemp} °C`;
      }
    }
  }

  if (depthSlider) {
    depthSlider.addEventListener('input', updateExplorer);
    gradientRadios.forEach((r) => r.addEventListener('change', updateExplorer));
  }

  // 5. Energy Cost & Performance Comparison Chart
  const compSectionEl = document.getElementById('energy-comparison');
  const compTabsEl = document.getElementById('comp-tabs');
  const compChartEl = document.getElementById('comp-chart');
  let compHasEnteredView = !compSectionEl || typeof IntersectionObserver !== 'function';
  let compPendingFills = [];
  let compAnimRaf1 = null;
  let compAnimRaf2 = null;

  const compModes = {
    lcoe: { key: 'lcoe', max: 200, unit: '$/MWh', sortAsc: true },
    firm: { key: 'firmLcoe', max: 210, unit: '$/MWh', sortAsc: true },
    cf: { key: 'capacityFactor', max: 100, unit: '%', sortAsc: false },
    emissions: { key: 'emissions', max: 850, unit: 'g CO2/kWh', sortAsc: true },
    land: { key: 'landKm2Per100MW', max: 14.5, unit: 'km²', sortAsc: true }
  };

  function cancelComparisonAnim() {
    if (compAnimRaf1 !== null) {
      cancelAnimationFrame(compAnimRaf1);
      compAnimRaf1 = null;
    }
    if (compAnimRaf2 !== null) {
      cancelAnimationFrame(compAnimRaf2);
      compAnimRaf2 = null;
    }
  }

  function animateComparisonBars(fills) {
    if (!compChartEl || !fills.length) return;
    cancelComparisonAnim();
    // Force reflow at width: 0% before nested double-rAF so CSS transitions always run cleanly
    void compChartEl.offsetWidth;
    compAnimRaf1 = requestAnimationFrame(() => {
      compAnimRaf1 = null;
      compAnimRaf2 = requestAnimationFrame(() => {
        compAnimRaf2 = null;
        fills.forEach(({ el, pct }) => {
          el.style.width = `${pct}%`;
        });
      });
    });
  }

  function renderComparisonChart() {
    if (!compChartEl) return;
    cancelComparisonAnim();

    const metricLabelKey = `comp.tab.${activeCompMetric}`;
    const metricLabel = t(metricLabelKey);

    if (compTabsEl) {
      compTabsEl.querySelectorAll('.comp-tab').forEach((btn) => {
        const isActive = btn.dataset.metric === activeCompMetric;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
      });
    }

    compChartEl.setAttribute('aria-label', metricLabel);

    const mode = compModes[activeCompMetric] || compModes.firm;
    const rows = [...DATA.energyComparison].sort((a, b) =>
      mode.sortAsc ? a[mode.key] - b[mode.key] : b[mode.key] - a[mode.key]
    );

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!compHasEnteredView && compSectionEl) {
      const rect = compSectionEl.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      if (rect.top < vh * 1.05) {
        compHasEnteredView = true;
      }
    }

    compChartEl.innerHTML = '';
    const fillsToAnimate = [];

    rows.forEach((item) => {
      const val = item[mode.key];
      const pct = Math.max(3, Math.min(100, (val / mode.max) * 100));
      const barClass = item.highlight ? 'bar-geo' : item.group === 'fossil' ? 'bar-fossil' : 'bar-clean';
      const displayVal =
        activeCompMetric === 'lcoe'
          ? `${item.lcoeLabel[currentLang]}/MWh`
          : activeCompMetric === 'firm'
          ? `$${val}/MWh`
          : activeCompMetric === 'cf'
          ? `${val}%`
          : activeCompMetric === 'emissions'
          ? `${val} g/kWh`
          : currentLang === 'he'
          ? `\u2067\u2066${val}\u2069 קמ״ר\u2069`
          : `${val} km²`;

      const row = document.createElement('div');
      row.className = `comp-row${item.highlight ? ' is-highlight' : ''}`;
      row.setAttribute('role', 'listitem');
      row.setAttribute('aria-label', `${item.name[currentLang]}: ${displayVal} (${metricLabel})`);
      row.innerHTML = `
        <div>
          <span class="comp-name">${item.name[currentLang]}</span>
          <span class="comp-sub">${item.note[currentLang]}</span>
        </div>
        <div class="comp-bar-track" aria-hidden="true">
          <div class="comp-bar-fill ${barClass}" style="width: ${prefersReducedMotion ? pct.toFixed(1) : '0'}%; transition: width 0.5s cubic-bezier(0.22, 1, 0.36, 1);"></div>
        </div>
        <div class="comp-val is-ltr" dir="ltr">${displayVal}</div>
      `;
      compChartEl.appendChild(row);
      if (!prefersReducedMotion) {
        const fillEl = row.querySelector('.comp-bar-fill');
        if (fillEl) fillsToAnimate.push({ el: fillEl, pct: pct.toFixed(1) });
      }
    });

    if (fillsToAnimate.length) {
      if (compHasEnteredView) {
        compPendingFills = [];
        animateComparisonBars(fillsToAnimate);
      } else {
        compPendingFills = fillsToAnimate;
      }
    } else {
      compPendingFills = [];
    }
  }

  if (compChartEl && compSectionEl && typeof IntersectionObserver === 'function') {
    const compIO = new IntersectionObserver(
      (entries) => {
        const triggered = entries.some(
          (entry) => entry.isIntersecting || entry.boundingClientRect.top < (window.innerHeight || 900)
        );
        if (!triggered) return;
        compHasEnteredView = true;
        compIO.disconnect();
        if (compPendingFills.length) {
          const pending = compPendingFills;
          compPendingFills = [];
          animateComparisonBars(pending);
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );
    compIO.observe(compSectionEl);

    window.addEventListener('beforeprint', () => {
      if (compPendingFills.length) {
        compHasEnteredView = true;
        compIO.disconnect();
        compPendingFills.forEach(({ el, pct }) => {
          el.style.width = `${pct}%`;
        });
        compPendingFills = [];
      }
    });
  }

  if (compTabsEl) {
    compTabsEl.querySelectorAll('.comp-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCompMetric = btn.dataset.metric;
        compHasEnteredView = true;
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
      const ansId = `faq-answer-${idx}`;
      const wrap = document.createElement('div');
      wrap.className = `faq-item${idx === 0 ? ' is-open' : ''}`;
      wrap.innerHTML = `
        <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}" aria-controls="${ansId}">
          <span>${item.q[currentLang]}</span>
          <span class="faq-icon" aria-hidden="true">${ICON_SVG.plus}</span>
        </button>
        <div class="faq-answer" id="${ansId}" ${idx === 0 ? '' : 'hidden'}>${item.a[currentLang]}</div>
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
        <span>${first.date ? `${first.date[currentLang]} · ` : ''}${first.readTime[currentLang]}</span>
      </div>
      <h3>${first.title[currentLang]}</h3>
    `;
    homeFeaturedEl.setAttribute('aria-label', first.title[currentLang]);
    homeFeaturedEl.onclick = () => openArticle(first.id);
    homeFeaturedEl.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openArticle(first.id);
      }
    };

    homeListEl.innerHTML = '';
    rest.slice(0, 3).forEach((art) => {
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
          <span class="insight-author">${art.author[currentLang]}${art.date ? ` · ${art.date[currentLang]}` : ''} · ${art.readTime[currentLang]}</span>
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
    if (filterTabsEl) {
      filterTabsEl.querySelectorAll('.comp-tab').forEach((b) => {
        const isActive = b.dataset.cat === activeArticleCategory;
        b.classList.toggle('is-active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });
    }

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
      card.setAttribute('aria-label', art.title[currentLang]);
      card.innerHTML = `
        <div class="insight-featured-media">
          <img src="${art.image}" alt="${art.title[currentLang]}" width="1200" height="675" loading="lazy">
        </div>
        <div class="insight-meta">
          <span>${art.categoryLabel[currentLang]}</span>
          <span>${art.author[currentLang]}${art.date ? ` · ${art.date[currentLang]}` : ''} · ${art.readTime[currentLang]}</span>
        </div>
        <h3>${art.title[currentLang]}</h3>
        <p>${art.excerpt[currentLang]}</p>
      `;
      card.addEventListener('click', () => openArticle(art.id));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openArticle(art.id);
        }
      });
      libraryGridEl.appendChild(card);
    });
  }

  if (filterTabsEl) {
    filterTabsEl.querySelectorAll('.comp-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeArticleCategory = btn.dataset.cat;
        filterTabsEl.querySelectorAll('.comp-tab').forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('is-active', isActive);
          b.setAttribute('aria-selected', String(isActive));
        });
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
  let lastModalTrigger = null;

  const closeActiveModal = () => {
    if (!activeModal) return;
    activeModal.hidden = true;
    document.body.style.overflow = '';
    activeModal = null;
    if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
      lastModalTrigger.focus();
      lastModalTrigger = null;
    }
  };

  const openModal = (key) => {
    const target = modals[key];
    if (!target) return;
    lastModalTrigger = document.activeElement;
    closeActiveModal();
    target.hidden = false;
    document.body.style.overflow = 'hidden';
    activeModal = target;
    const first = target.querySelector('input, textarea, button');
    if (first) first.focus();
  };

  function openArticle(id) {
    const art = DATA.articles.find((a) => a.id === id);
    if (!art || !modals.article) return;
    document.getElementById('article-modal-title').textContent = art.title[currentLang];
    document.getElementById('article-modal-meta').textContent = `${art.author[currentLang]}${art.date ? ` · ${art.date[currentLang]}` : ''} · ${art.readTime[currentLang]}`;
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
    btn.addEventListener('click', (e) => {
      if (btn.tagName === 'A') e.preventDefault();
      openModal(btn.dataset.openModal);
    });
  });
  document.querySelectorAll('[data-open-contact]').forEach((el) => {
    if (el.hasAttribute('data-open-modal')) return;
    el.addEventListener('click', (e) => {
      if (el.tagName === 'A') e.preventDefault();
      openModal('contact');
    });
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
    contactForm.querySelectorAll('input, textarea').forEach((field) => {
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true' && field.checkValidity()) {
          field.removeAttribute('aria-invalid');
        }
      });
    });

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fields = contactForm.querySelectorAll('input:not([type="hidden"]), textarea');
      fields.forEach((f) => {
        f.setAttribute('aria-invalid', String(!f.checkValidity()));
      });
      if (!contactForm.checkValidity()) {
        formStatus.classList.remove('is-success');
        formStatus.classList.add('is-error');
        formStatus.textContent =
          currentLang === 'he'
            ? 'אנא מלאו את כל שדות החובה עם כתובת אימייל תקינה.'
            : 'Please complete all required fields with a valid email.';
        contactForm.reportValidity();
        return;
      }
      fields.forEach((f) => f.removeAttribute('aria-invalid'));

      const host = window.location.hostname || '';
      const isLocalPreview =
        window.location.protocol === 'file:' ||
        host === '' ||
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '[::1]' ||
        host.endsWith('.local');

      if (isLocalPreview) {
        formStatus.classList.remove('is-error');
        formStatus.classList.add('is-success');
        formStatus.textContent =
          currentLang === 'he'
            ? 'תצוגה מקדימה מקומית: הטופס מאומת ומוכן ל-\u2066Netlify Forms\u2069, אך הפנייה לא נשלחה משרת מקומי.'
            : 'Local preview mode: form validated and ready for Netlify Forms, but no inquiry was sent from localhost.';
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      formStatus.classList.remove('is-error', 'is-success');
      formStatus.textContent = currentLang === 'he' ? 'שולח פנייה...' : 'Sending inquiry...';

      try {
        const formData = new FormData(contactForm);
        if (!formData.get('form-name')) {
          formData.set('form-name', contactForm.getAttribute('name') || 'contact');
        }
        const body = new URLSearchParams(formData).toString();
        const res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        formStatus.classList.remove('is-error');
        formStatus.classList.add('is-success');
        formStatus.textContent =
          currentLang === 'he'
            ? 'תודה, הפנייה התקבלה בהצלחה. צוות ההנדסה שלנו יחזור אליכם בהקדם.'
            : 'Thank you. Your inquiry has been received and our engineering team will follow up.';
        contactForm.reset();
      } catch (_err) {
        formStatus.classList.remove('is-success');
        formStatus.classList.add('is-error');
        formStatus.textContent =
          currentLang === 'he'
            ? 'לא ניתן היה לשלוח את הפנייה כרגע. אנא נסו שוב מאוחר יותר.'
            : 'We could not send your inquiry right now. Please try again shortly.';
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // 9. Smooth Scroll-Reveal Motion (Progressive Enhancement + IntersectionObserver + Passive Scroll Fallback)
  function initScrollReveal() {
    const revealEls = Array.from(document.querySelectorAll('.reveal'));
    if (!revealEls.length) return;

    const revealAll = () => {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
    };

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || typeof IntersectionObserver !== 'function') {
      revealAll();
      return;
    }

    document.documentElement.classList.add('js-reveal');

    let scrollSweepRaf = null;
    let scrollFallbackAttached = false;

    const detachScrollFallback = () => {
      if (!scrollFallbackAttached) return;
      window.removeEventListener('scroll', onScrollSweep);
      window.removeEventListener('resize', onScrollSweep);
      window.removeEventListener('hashchange', onScrollSweep);
      scrollFallbackAttached = false;
    };

    const checkAllRevealed = () => {
      if (revealEls.every((el) => el.classList.contains('is-revealed'))) {
        detachScrollFallback();
        observer.disconnect();
      }
    };

    const markRevealed = (el) => {
      if (el.classList.contains('is-revealed')) return;
      el.classList.add('is-revealed');
      observer.unobserve(el);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const vh = window.innerHeight || 900;
        entries.forEach((entry) => {
          if (
            entry.isIntersecting ||
            entry.boundingClientRect.top < vh * 1.25 ||
            entry.boundingClientRect.bottom <= vh * 1.25
          ) {
            markRevealed(entry.target);
          }
        });
        checkAllRevealed();
      },
      { threshold: 0.01, rootMargin: '120px 0px 120px 0px' }
    );

    const sweepVisibleAndPassed = () => {
      const vh = window.innerHeight || 900;
      revealEls.forEach((el) => {
        if (el.classList.contains('is-revealed')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 1.25 || rect.bottom <= vh * 1.25) {
          markRevealed(el);
        }
      });
      checkAllRevealed();
    };

    const onScrollSweep = () => {
      if (scrollSweepRaf !== null) return;
      scrollSweepRaf = requestAnimationFrame(() => {
        scrollSweepRaf = null;
        sweepVisibleAndPassed();
      });
    };

    const vh = window.innerHeight || 900;
    let unobservedCount = 0;
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.15 || rect.bottom <= vh * 1.15) {
        el.classList.add('is-revealed');
      } else {
        observer.observe(el);
        unobservedCount += 1;
      }
    });

    if (unobservedCount > 0) {
      window.addEventListener('scroll', onScrollSweep, { passive: true });
      window.addEventListener('resize', onScrollSweep, { passive: true });
      window.addEventListener('hashchange', onScrollSweep);
      scrollFallbackAttached = true;

      // Safety fallback: ensure no section ever remains stuck after initial layout or anchor jump
      window.setTimeout(sweepVisibleAndPassed, 1200);
    }
  }

  // Initial boot
  applyTheme();
  applyLanguage();
  initScrollReveal();
})();
