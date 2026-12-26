window.DEEP_ENERGY_DATA = {
  // Real-world reference energy comparison benchmarks (Lazard LCOE+ / NREL ATB / IPCC median lifecycle emissions)
  energyComparison: [
    {
      id: 'geothermal',
      group: 'clean',
      highlight: true,
      name: { en: 'Closed-Loop Geothermal', he: 'גיאותרמית בלולאה סגורה' },
      lcoe: 68,
      lcoeLabel: { en: '$55–$80', he: '$55–$80' },
      firmLcoe: 68,
      capacityFactor: 92,
      emissions: 22,
      landKm2Per100MW: 0.4,
      note: {
        en: '24/7 dispatchable baseload, zero fuel cost, zero fracking, minimal surface footprint.',
        he: 'אנרגיית בסיס רציפה 24/7, אפס עלות דלק, ללא סדיקה הידראולית ותכסית קרקע מזערית.'
      }
    },
    {
      id: 'gas',
      group: 'fossil',
      name: { en: 'Natural Gas (CCGT)', he: 'גז טבעי (מחזור משולב)' },
      lcoe: 74,
      lcoeLabel: { en: '$45–$108', he: '$45–$108' },
      firmLcoe: 86,
      capacityFactor: 62,
      emissions: 490,
      landKm2Per100MW: 0.5,
      note: {
        en: 'Exposed to fuel price volatility, pipeline constraints, and carbon pricing.',
        he: 'חשוף לתנודתיות מחירי דלק, מגבלות צנרת ומיסוי פחמן עתידי.'
      }
    },
    {
      id: 'oil',
      group: 'fossil',
      name: { en: 'Oil / Diesel Generation', he: 'נפט / דיזל (תחנות פסגה)' },
      lcoe: 185,
      lcoeLabel: { en: '$150–$220', he: '$150–$220' },
      firmLcoe: 195,
      capacityFactor: 35,
      emissions: 730,
      landKm2Per100MW: 0.6,
      note: {
        en: 'Highest fuel cost and severe emissions; typically restricted to remote grids and backup.',
        he: 'עלות הדלק הגבוהה ביותר ופליטות מזהמות גבוהות; משמש בעיקר לגיבוי ורשתות מנותקות.'
      }
    },
    {
      id: 'coal',
      group: 'fossil',
      name: { en: 'Coal Thermal', he: 'פחם' },
      lcoe: 118,
      lcoeLabel: { en: '$69–$168', he: '$69–$168' },
      firmLcoe: 125,
      capacityFactor: 54,
      emissions: 820,
      landKm2Per100MW: 1.2,
      note: {
        en: 'Highest lifecycle CO2 intensity and air-quality impact across all utility sources.',
        he: 'עוצמת פליטות הפחמן והזיהום האווירית הגבוהה ביותר מבין כלל מקורות האנרגיה.'
      }
    },
    {
      id: 'solar',
      group: 'clean',
      name: { en: 'Solar PV (Intermittent)', he: 'סולארי פוטו-וולטאי (ללא אגירה)' },
      lcoe: 48,
      lcoeLabel: { en: '$29–$68', he: '$29–$68' },
      firmLcoe: 142,
      capacityFactor: 25,
      emissions: 41,
      landKm2Per100MW: 3.8,
      note: {
        en: 'Lowest raw daytime cost, but cannot supply night or winter baseload without massive storage.',
        he: 'עלות שעות יום נמוכה מאוד, אך ללא יכולת אספקה בלילה או בחורף בלי מערכי אגירה ענקיים.'
      }
    },
    {
      id: 'solar_storage',
      group: 'clean',
      name: { en: 'Solar PV + 24/7 Storage', he: 'סולארי + אגירת סוללות ל-24/7' },
      lcoe: 138,
      lcoeLabel: { en: '$115–$165', he: '$115–$165' },
      firmLcoe: 145,
      capacityFactor: 85,
      emissions: 58,
      landKm2Per100MW: 6.2,
      note: {
        en: 'Requires 3x–4x solar overbuild plus multi-hour battery arrays to approximate firm baseload.',
        he: 'מחייב בניית יתר של פי 3–4 בפאנלים ומערכי סוללות ענקיים כדי להתקרב לאספקה רציפה.'
      }
    },
    {
      id: 'wind',
      group: 'clean',
      name: { en: 'Onshore Wind', he: 'רוח יבשתית' },
      lcoe: 52,
      lcoeLabel: { en: '$27–$73', he: '$27–$73' },
      firmLcoe: 128,
      capacityFactor: 38,
      emissions: 12,
      landKm2Per100MW: 14.0,
      note: {
        en: 'Low raw LCOE in windy corridors, yet highly variable and land-intensive.',
        he: 'עלות גולמית נמוכה במסדרונות רוח, אך תנודתית מאוד ודורשת שטח פריסה נרחב.'
      }
    },
    {
      id: 'nuclear',
      group: 'clean',
      name: { en: 'Nuclear (New Build)', he: 'גרעין (בנייה חדשה)' },
      lcoe: 162,
      lcoeLabel: { en: '$142–$222', he: '$142–$222' },
      firmLcoe: 162,
      capacityFactor: 91,
      emissions: 12,
      landKm2Per100MW: 0.3,
      note: {
        en: 'Reliable zero-carbon baseload, but requires 10–15 years to permit, finance, and construct.',
        he: 'אנרגיית בסיס אמינה ונקייה, אך מחייבת 10–15 שנות רישוי, מימון והקמה מורכבת.'
      }
    }
  ],

  gyrotronAnatomy: [
    {
      id: 'gun',
      x: 21,
      y: 65,
      title: { en: 'Magnetron Injection Electron Gun', he: 'תותח אלקטרונים (Magnetron Injection Gun)' },
      spec: '80–100 kV · 40 A',
      desc: {
        en: 'Accelerates a high-current annular beam of relativistic electrons into the magnetic field, initiating cyclotron oscillation.',
        he: 'מאיץ אלומה טבעתית בעלת זרם גבוה של אלקטרונים לתוך השדה המגנטי ויוצר תנועה ציקלוטרונית מהירה.'
      }
    },
    {
      id: 'magnet',
      x: 47,
      y: 37,
      title: { en: 'Superconducting Cryostat Magnet', he: 'מגנט על-מוליך בקריוסטט' },
      spec: '3.5–6.5 Tesla',
      desc: {
        en: 'Generates the intense axial magnetic field required for electron cyclotron resonance at millimeter-wave frequencies (95–170 GHz).',
        he: 'מייצר שדה מגנטי צירי חזק במיוחד הדרוש לתהודה ציקלוטרונית של האלקטרונים בתדרי גל מילימטרי (95–170 GHz).'
      }
    },
    {
      id: 'cavity',
      x: 48,
      y: 51,
      title: { en: 'Copper Resonant Interaction Cavity', he: 'תא תהודה נחושתי (Resonant Cavity)' },
      spec: '95–170 GHz CW',
      desc: {
        en: 'Transfers kinetic energy from the spiraling electron beam into a coherent, continuous-wave 1 MW+ millimeter-wave electromagnetic field.',
        he: 'ממיר את האנרגיה הקינטית של האלקטרונים המסוחררים לשדה אלקטרומגנטי קוהרנטי ורציף בהספק של מעל 1 מגה-וואט.'
      }
    },
    {
      id: 'converter',
      x: 68,
      y: 41,
      title: { en: 'Quasi-Optical Mode Converter', he: 'ממיר מודים קוואזי-אופטי' },
      spec: '>95% Gaussian purity',
      desc: {
        en: 'Shapes the high-order cavity wave into a clean, tightly focused Gaussian millimeter-wave beam ready for low-loss waveguide launch.',
        he: 'מעצב את הגל מתא התהודה לאלומה גאוסית ממוקדת ונקייה המותאמת לשידור בהפסדים מזעריים אל מוליך הגלים.'
      }
    },
    {
      id: 'window',
      x: 82,
      y: 32,
      title: { en: 'Synthetic Diamond Output Window', he: 'חלון יציאה מיהלום סינתטי (CVD)' },
      spec: '1.0+ MW continuous',
      desc: {
        en: 'Maintains ultra-high vacuum inside the gyrotron while transmitting megawatt-class millimeter-wave energy into the borehole waveguide to disintegrate deep basalt.',
        he: 'שומר על ואקום עמוק בתוך הג׳יירוטרון תוך העברת אלומת המגה-וואט אל מוליך הגלים שבבאר לפירוק סלע הבזלת.'
      }
    }
  ],

  orcAnatomy: [
    {
      id: 'exchanger',
      x: 21,
      y: 55,
      title: { en: 'Primary Geothermal Heat Exchanger', he: 'מחליף חום גיאותרמי ראשי' },
      spec: '160–280 °C · Sealed loop',
      desc: {
        en: 'Transfers thermal energy from the rising deep-crust closed-loop fluid into the secondary organic working circuit without ever exposing the fluid to open air.',
        he: 'מעביר אנרגיה תרמית מהנוזל החם העולה מהלולאה הסגורה אל מעגל הנוזל האורגני המשני — במעגל אטום לחלוטין וללא מגע עם האוויר.'
      }
    },
    {
      id: 'vaporizer',
      x: 36,
      y: 44,
      title: { en: 'Organic Working Fluid Vaporizer', he: 'מאייד נוזל עבודה אורגני (Vaporizer)' },
      spec: 'Low-boiling-point fluid',
      desc: {
        en: 'Boils a high-molecular-weight organic fluid at much lower temperatures than water, creating high-density pressurized vapor ready for silent expansion.',
        he: 'מרתיח נוזל אורגני בעל נקודת רתיחה נמוכה משמעותית ממים, ויוצר קיטור צפוף בלחץ גבוה המוכן להנעת הטורבינה.'
      }
    },
    {
      id: 'turbine',
      x: 52,
      y: 50,
      title: { en: 'Radial-Inflow ORC Turbine', he: 'טורבינת ORC רדיאלית' },
      spec: '85%+ isentropic efficiency',
      desc: {
        en: 'High-pressure organic vapor expands across precision-machined titanium impeller blades, converting continuous subterranean heat into rotational torque 24/7.',
        he: 'האדים האורגניים מתפשטים על פני להבי טיטניום מדויקים והופכים חום תת-קרקעי רציף למומנט סיבובי יציב 24/7.'
      }
    },
    {
      id: 'generator',
      x: 67,
      y: 45,
      title: { en: 'Synchronous Grid Generator', he: 'גנרטור סינכרוני לרשת החשמל' },
      spec: '5–25 MWe modular · 92% CF',
      desc: {
        en: 'Delivers clean utility-grade electricity with real spinning inertia—stabilizing grid frequency and supplying behind-the-meter power to data centers and industry.',
        he: 'מפיק חשמל נקי באיכות רשת יחד עם אינרציה סיבובית אמיתית — המייצבת את תדר הרשת ומזינה ישירות מרכזי נתונים ותעשייה.'
      }
    },
    {
      id: 'condenser',
      x: 84,
      y: 35,
      title: { en: 'Zero-Water Air-Cooled Condenser', he: 'מעבה מקורר אוויר (אפס צריכת מים)' },
      spec: '0 L/MWh evaporative loss',
      desc: {
        en: 'Condenses the spent organic vapor back into liquid using high-efficiency air fans and pumps it back to the heat exchanger—zero cooling towers, zero steam plumes, zero water loss.',
        he: 'מעבה את האדים חזרה לנוזל באמצעות מאווררי אוויר יעילים ומזרים אותו חזרה למחליף החום — ללא מגדלי קירור, ללא ענני אדים וללא אובדן מים.'
      }
    }
  ],

  panoramaStages: [
    {
      image: 'images/lifecycle-1-drilling.jpg',
      title: { en: '1. Gyrotron Basalt Drilling', he: '1. קידוח ג׳יירוטרון בבזלת' },
      badge: '1 MW Vertical · 90° Miter Bend',
      pins: [
        { tx: 43, ty: 24, lx: 20, ly: 8, side: 'top', label: { en: 'Mobile Container · 1 MW Gyrotron', he: 'מכולת ג׳יירוטרון · 1 MW אנכי' } },
        { tx: 55, ty: 41, lx: 54, ly: 10, side: 'top', label: { en: 'Purge-Gas Compressor Skid', he: 'מדחס גז שטיפה (Purge Gas)' } },
        { tx: 67, ty: 31, lx: 73, ly: 20, side: 'right', label: { en: '90° Diffractive Miter Bend & Mast', he: 'ברך מראות 90° ותורן קידוח' } },
        { tx: 68, ty: 80, lx: 76, ly: 86, side: 'right', label: { en: '1,800 °C Basalt Vaporization', he: 'אידוי בזלת 1,800 °C וזיגוג דופן' } }
      ],
      desc: {
        en: 'A mobile 40-ft ISO container houses an upright 1 MW Gyrotron inside a superconducting cryostat, HVPS, and Matching Optics Unit. A horizontal corrugated waveguide routes the beam to a finned 90° diffractive miter bend over the mast—directing millimeter waves straight down to vaporize deep basalt and vitrify the borehole wall while purge gas evacuates rock vapor.',
        he: 'מכולת ISO ניידת (40 רגל) מאכלסת ג׳יירוטרון אנכי בהספק 1 MW בתוך קריוסטט על-מוליך, ספקי מתח גבוה (HVPS) ויחידת אופטיקה (MOU). מוליך גלים מחורץ מעביר את האלומה לברך מראות 90° דיפרקטיבית על התורן — ומשם אנכית מטה לאידוי הבזלת וזיגוג הדופן, בעוד מדחס גז השטיפה מפנה את אדי הסלע.'
      }
    },
    {
      image: 'images/lifecycle-2-loop.jpg',
      title: { en: '2. Sealed Multilateral Loop', he: '2. בניית הלולאה הרב-זרועית' },
      badge: '3–6 km · 0% Fracking',
      pins: [
        { tx: 36, ty: 20, lx: 19, ly: 14, side: 'left', label: { en: 'Cold Injection Wellhead', he: 'ראש באר הזרקה (קר)' } },
        { tx: 35, ty: 42, lx: 19.5, ly: 43, side: 'left', label: { en: 'Cemented Aquifer Seal', he: 'דיפון פלדה וביטון אקוויפר' } },
        { tx: 67, ty: 16, lx: 81.5, ly: 13, side: 'right', label: { en: 'Hot Production Wellhead', he: 'ראש באר הפקה (חם)' } },
        { tx: 56, ty: 71, lx: 80.5, ly: 72, side: 'right', label: { en: '3x Sealed Basalt Loops', he: '3 זרועות אטומות בתוך הבזלת' } }
      ],
      desc: {
        en: 'Telescoping cemented steel casings permanently isolate shallow freshwater aquifers. Deep inside solid crystalline basalt, three parallel sealed multilateral boreholes absorb conductive rock heat—heating cool descending fluid (blue) into hot ascending fluid (orange) with zero fracking.',
        he: 'דיפוני פלדה טלסקופיים מבוטנים מבודדים לצמיתות את האקוויפר העליון. בעומק סלע הבזלת המוצק, שלוש זרועות אופקיות מקבילות ואטומות קולטות חום הולכתי — ומחממות את הנוזל הקר היורד (כחול) לנוזל חם העולה אל פני הקרקע (כתום) ללא סדיקה הידראולית.'
      }
    },
    {
      image: 'images/lifecycle-3-thermosiphon.jpg',
      title: { en: '3. Thermosiphon Circulation', he: '3. סחרור תרמוסיפון טבעי' },
      badge: '220 °C · 0% Water Loss',
      pins: [
        { tx: 52.5, ty: 17.5, lx: 52, ly: 6.5, side: 'top', label: { en: 'Air-Cooled Binary ORC Module', he: 'מודול Binary ORC מקורר אוויר' } },
        { tx: 36.5, ty: 44, lx: 19, ly: 43, side: 'left', label: { en: 'Cold Injection Leg', he: 'זרוע הזרקה קרה' } },
        { tx: 67.2, ty: 40, lx: 81.5, ly: 40, side: 'right', label: { en: 'Hot Buoyant Ascent', he: 'עליית תרמוסיפון חמה' } },
        { tx: 55, ty: 71, lx: 81, ly: 72, side: 'right', label: { en: '220+ °C Basalt Loops', he: 'לולאות בזלת 220+ °C' } }
      ],
      desc: {
        en: 'Once the sealed multilateral basalt loop is completed, cool dense working fluid descends the injection leg, absorbs 220+ °C conductive heat across all three horizontal loops, and rises naturally by thermosiphon buoyancy directly into the compact, zero-emission air-cooled Binary ORC module on the pad.',
        he: 'עם השלמת הלולאה הרב-זרועית בבזלת, נוזל עבודה קר וצפוף יורד בזרוע ההזרקה, סופג חום הולכתי של 220+ °C לאורך שלוש הזרועות האופקיות, ועולה בטבעיות בכוח הציפה התרמית ישירות אל מודול ה-Binary ORC הקומפקטי ומקורר האוויר שעל המשטח — ללא ארובות וללא איבוד מים.'
      }
    },
    {
      image: 'images/orc-plant-cutaway.jpg',
      title: { en: '4. Binary ORC Conversion', he: '4. תחנת Binary ORC עילית' },
      badge: '92% CF · Air-Cooled',
      pins: [
        { tx: 22, ty: 54, lx: 16, ly: 22, side: 'top', label: { en: 'Heat Exchanger', he: 'מחליף חום ראשי' } },
        { tx: 51, ty: 50, lx: 58, ly: 86, side: 'bottom', label: { en: 'Radial ORC Turbine', he: 'טורבינת ORC רדיאלית' } },
        { tx: 84, ty: 33, lx: 84, ly: 13, side: 'top', label: { en: 'Zero-Water Air Condenser', he: 'מעבה אוויר (0 מים)' } }
      ],
      desc: {
        en: 'Sealed heat transfer boils an organic fluid to spin a radial turbine and synchronous generator, while air-cooled finned condensers close the cycle with zero cooling-tower steam plumes.',
        he: 'מחליף חום אטום מאדה נוזל אורגני המסובב טורבינה רדיאלית וגנרטור סינכרוני, ומעבה מקורר אוויר סוגר את המעגל ללא מגדלי קירור או אידוי מים.'
      }
    },
    {
      image: 'images/lifecycle-5-delivery.jpg',
      title: { en: '5. 24/7 Clean Delivery', he: '5. אספקה רציפה 24/7 (50 שנה)' },
      badge: '22 g CO2/kWh · 50 yr',
      pins: [
        { tx: 23, ty: 46, lx: 18, ly: 17, side: 'top', label: { en: 'Closed-Loop ORC Station', he: 'תחנת ORC בלולאה סגורה' } },
        { tx: 62, ty: 32, lx: 78, ly: 14, side: 'top', label: { en: '24/7 AI Data Center', he: 'מרכז נתונים AI 24/7' } },
        { tx: 64, ty: 57, lx: 78, ly: 84, side: 'bottom', label: { en: 'Industrial Heat & Desalination', he: 'חום תעשייתי והתפלה' } }
      ],
      desc: {
        en: 'Continuous carbon-free electricity and direct industrial heat power AI data centers, manufacturing, desalination, and city grids around the clock for 30–50+ years.',
        he: 'חשמל נקי ורציף לצד חום תעשייתי ישיר מזינים מרכזי נתונים של AI, תעשייה, התפלת מים ורשתות עירוניות מסביב לשעון למשך 30–50+ שנה.'
      }
    }
  ],

  crustStrata: [
    {
      id: 'surface',
      x: 54,
      y: 23,
      depth: '0.0 km',
      temp: '20 °C',
      title: { en: 'Surface Basalt Plateau & Compact Station', he: 'פני הקרקע ותחנת Binary ORC קומפקטית' },
      spec: '0.4 km² per 100 MW',
      desc: {
        en: 'A low-profile, zero-emission surface station occupies under 5% of the land required by utility solar or wind for the same 24/7 firm power output.',
        he: 'תחנה שקטה ונמוכת-פרופיל ללא פליטות תופסת פחות מ-5% מהשטח הנדרש לסולארי או רוח עבור אותה תפוקת חשמל רציפה 24/7.'
      }
    },
    {
      id: 'cap',
      x: 34,
      y: 41,
      depth: '0.5–2.0 km',
      temp: '60–110 °C',
      title: { en: 'Sedimentary & Upper Basalt Cap', he: 'שכבות משקע ובזלת עליונה' },
      spec: 'Multi-casing aquifer seal',
      desc: {
        en: 'Freshwater aquifers are permanently isolated behind cemented steel casings. Shallow loops here also supply direct district heating and greenhouse thermal energy.',
        he: 'אקוויפרים של מים מתוקים מבודדים לצמיתות מאחורי דיפוני פלדה מבוטנים. לולאות בעומק זה מתאימות גם לחימום עירוני וחממות.'
      }
    },
    {
      id: 'basalt',
      x: 34,
      y: 59,
      depth: '2.5–4.5 km',
      temp: '150–250 °C',
      title: { en: 'Dense Crystalline Basalt Crust', he: 'קרום הבזלת הגבישי הצפוף' },
      spec: 'Gyrotron vaporization zone',
      desc: {
        en: 'Where mechanical drill bits slow down and wear out, Deep Energy’s millimeter-wave Gyrotron vaporizes dense basalt cleanly while vitrifying the borehole wall into natural glass.',
        he: 'במקום שבו מקדחים מכניים נשחקים ונעצרים, הג׳יירוטרון של Deep Energy מאדה את הבזלת הצפופה ומזגג את הדופן לשכבת זכוכית אטומה.'
      }
    },
    {
      id: 'deep',
      x: 58,
      y: 74,
      depth: '5.0–7.5+ km',
      temp: '280–400+ °C',
      title: { en: 'Deep Conductive & Superhot Zone', he: 'אזור החום העמוק והסופר-חם' },
      spec: 'Multilateral thermosiphon loop',
      desc: {
        en: 'Sealed multilateral branches harvest continuous radiogenic and primordial crust heat. Density differences between cold descending and hot ascending fluid drive natural thermosiphon circulation.',
        he: 'זרועות אופקיות אטומות קולטות חום הולכתי רציף מהקרום העמוק. הפרשי הצפיפות בין הנוזל הקר היורד לחם העולה מניעים סחרור תרמוסיפון טבעי.'
      }
    }
  ],

  closedLoopSteps: [
    {
      id: 'gyrotron',
      image: 'images/gyrotron-cutaway.jpg',
      title: { en: '1. Surface Gyrotron Source', he: '1. מקור הג׳יירוטרון על פני הקרקע' },
      summary: {
        en: 'A megawatt-class industrial Gyrotron sits safely on the surface, converting grid or site electricity into a continuous 95–170 GHz millimeter-wave beam. Because the energy source stays above ground, there are zero downhole electronics or fragile mechanical bits exposed to extreme basalt heat.',
        he: 'ג׳יירוטרון תעשייתי בהספק מגה-וואט ממוקם בבטחה על פני הקרקע וממיר חשמל לאלומת גלים מילימטריים רציפה (95–170 GHz). מאחר שמקור האנרגיה נשאר מעל הקרקע, אין אלקטרוניקה עדינה או מקדחים מכניים שנשחקים בחום הבזלת העמוקה.'
      },
      metrics: [
        { label: { en: 'Beam power & frequency', he: 'הספק ותדר אלומה' }, value: '1.0 MW · 95–170 GHz' },
        { label: { en: 'Downhole bit wear', he: 'שחיקת מקדח מכני' }, value: { en: 'Zero (Non-contact)', he: 'אפס (ללא מגע)' } }
      ]
    },
    {
      id: 'waveguide',
      image: 'images/waveguide-transmission.jpg',
      title: { en: '2. Corrugated Waveguide Downhole', he: '2. מוליך גלים מחורץ אל עומק הבאר' },
      summary: {
        en: 'The focused millimeter-wave beam travels straight down the borehole through a low-loss corrugated metallic waveguide—requiring zero rotating drill string. Simultaneously, a high-pressure purge gas stream flows down the annulus to clear rock vapor and keep the beam path optically transparent.',
        he: 'האלומה הממוקדת משודרת ישירות לתחתית הבאר דרך מוליך גלים מתכתי מחורץ בהפסדים מזעריים — ללא צורך בצינור קידוח מסתובב. במקביל, זרם גז שטיפה מפנה את אדי הסלע ושומר על נתיב האלומה צלול לחלוטין.'
      },
      metrics: [
        { label: { en: 'Transmission efficiency', he: 'נצילות הולכת גל' }, value: '>90% / km' },
        { label: { en: 'Mechanical rotation', he: 'סיבוב מכני בבאר' }, value: { en: 'Not required', he: 'לא נדרש' } }
      ]
    },
    {
      id: 'basalt',
      image: 'images/basalt-vaporization.jpg',
      title: { en: '3. Basalt Disintegration & Vitrification', he: '3. פירוק ואידוי הבזלת וזיגוג הדופן' },
      summary: {
        en: 'At the borehole face, the millimeter-wave beam heats dense basalt above 1,500–2,000 °C—rapidly spalling, melting, and vaporizing the hardest crystalline rock. As the beam advances, a thin molten basalt skin cools into a smooth, glass-like vitrified obsidian liner that naturally seals the borehole wall.',
        he: 'בקצה הבאר, אלומת הגל המילימטרי מחממת את סלע הבזלת הצפוף מעל 1,500–2,000 °C — מפרקת, מתיכה ומאדה גם את הסלע הגבישי הקשה ביותר. תוך כדי התקדמות, שכבה דקה של בזלת מותכת מתקררת לדופן זכוכיתית מזוגגת האוטמת את הבאר באופן טבעי.'
      },
      metrics: [
        { label: { en: 'Rock face temperature', he: 'טמפרטורה בחזית הבזלת' }, value: '1,500–2,200 °C' },
        { label: { en: 'Borehole wall seal', he: 'איטום דופן הבאר' }, value: { en: 'Vitrified basalt glass', he: 'זיגוג בזלת טבעי' } }
      ]
    },
    {
      id: 'closedloop',
      image: 'images/closed-loop-thermal.jpg',
      title: { en: '4. Sealed Closed-Loop & 24/7 Power', he: '4. לולאה סגורה והפקת חשמל 24/7' },
      summary: {
        en: 'Once the gyrotron completes the deep basalt loop (3–8+ km), clean working fluid circulates permanently inside the sealed subterranean conduit. Natural thermosiphon buoyancy drives heated fluid up to a surface Binary ORC turbine—delivering 90%+ capacity-factor power with zero fracking and zero water loss.',
        he: 'עם השלמת הקידוח בבזלת העמוקה (3–8+ ק"מ), נוזל עבודה נקי מסתחרר בקביעות בלולאה הסגורה. אפקט התרמוסיפון מניע את הנוזל החם אל טורבינת Binary ORC על פני הקרקע — להפקת חשמל רציף במקדם ניצולת של מעל 90%, ללא סדיקה הידראולית וללא אובדן מים.'
      },
      metrics: [
        { label: { en: 'Capacity factor', he: 'מקדם ניצולת' }, value: '90–95%' },
        { label: { en: 'Fracking & water loss', he: 'סדיקה ואובדן מים' }, value: { en: 'Zero', he: 'אפס' } }
      ]
    }
  ],

  faqs: [
    {
      q: {
        en: 'How does Closed-Loop Geothermal eliminate induced seismicity?',
        he: 'איך מערכת גיאותרמית בלולאה סגורה מונעת סיסמיות מושרית (רעידות אדמה זעירות)?'
      },
      a: {
        en: 'Traditional Enhanced Geothermal Systems (EGS) pump high-pressure fluid directly into rock fractures, which can alter fault stresses. Deep Energy uses a completely sealed closed-loop heat exchanger: zero fluid is injected into surrounding rock, eliminating hydraulic stimulation and fault pressurization.',
        he: 'בשיטות EGS מסורתיות מזריקים מים בלחץ גבוה ישירות לתוך סדקים בסלע, מה שעלול לשנות מאמצים בהעתקים גיאולוגיים. ב-Deep Energy הלולאה אטומה לחלוטין: אף טיפת נוזל אינה מוזרקת לסלע הסובב, ולכן אין סדיקה הידראולית ואין בניית לחץ בהעתקים.'
      }
    },
    {
      q: {
        en: 'How does the cost of electricity compare to natural gas, solar, and nuclear?',
        he: 'איך עלות הפקת החשמל משתווה לגז טבעי, סולארי וגרעין?'
      },
      a: {
        en: 'At commercial scale, Closed-Loop Geothermal targets an LCOE of $55–$80/MWh with zero fuel exposure. While raw daytime Solar PV can be cheaper ($29–$68/MWh), firming solar with batteries for 24/7 delivery rises to $115–$165/MWh. Geothermal competes directly with Natural Gas CCGT ($45–$108/MWh) without carbon risk, and deploys in 2–3 years versus 10–15 years for new nuclear ($142–$222/MWh).',
        he: 'בקנה מידה מסחרי, גיאותרמית בלולאה סגורה מכוונת לעלות LCOE של $55–$80 למגה-וואט-שעה ללא חשיפה למחירי דלק. אמנם סולארי בשעות היום זול יותר ($29–$68), אך הבטחת אספקה רציפה 24/7 עם סוללות מקפיצה אותו ל-$115–$165. גיאותרמית מתחרה ישירות בגז טבעי ($45–$108) ללא סיכון פחמן, ומוקמת תוך 2–3 שנים לעומת 10–15 שנה בגרעין ($142–$222).'
      }
    },
    {
      q: {
        en: 'Does a closed-loop well consume groundwater or risk aquifer contamination?',
        he: 'האם באר בלולאה סגורה צורכת מי תהום או מסכנת אקוויפרים?'
      },
      a: {
        en: 'No. Upper freshwater zones are isolated behind multiple cemented steel casings, and the deep working fluid remains permanently sealed inside the closed loop. Once charged, the loop operates with near-zero makeup water and zero chemical brine discharge.',
        he: 'לא. שכבות המים המתוקים העליונות מבודדות מאחורי מספר שרוולי פלדה מבוטנים, ונוזל העבודה העמוק נשאר אטום לחלוטין בתוך המעגל הסגור. לאחר המילוי הראשוני, צריכת המים השוטפת אפסית ואין כל פליטת תמלחות.'
      }
    },
    {
      q: {
        en: 'Can Closed-Loop Geothermal ramp output to balance solar and wind?',
        he: 'האם תחנה גיאותרמית בלולאה סגורה יכולה לווסת תפוקה כדי לאזן סולארי ורוח?'
      },
      a: {
        en: 'Yes. Because the deep rock acts as a vast thermal battery, flow rate in the closed loop can be throttled down during midday solar surpluses—allowing the rock to recharge thermally—and ramped above nominal output during evening peak demand.',
        he: 'כן. מאחר שהסלע העמוק מתפקד כסוללה תרמית אדירה, ניתן להאט את קצב הסחרור בלולאה בשעות עודף סולארי בצהריים (ולתת לסלע להיטען מחדש בחום) ולהגביר תפוקה מעל ההספק הנומינלי בשעות השיא של הערב.'
      }
    },
    {
      q: {
        en: 'How does the Binary ORC turbine generate power without steam plumes or water evaporation?',
        he: 'כיצד טורבינת ה-Binary ORC מפיקה חשמל ללא ענני קיטור וללא אידוי מים?'
      },
      a: {
        en: 'In a Binary Organic Rankine Cycle (ORC), the deep geothermal fluid never flashes to open steam. It transfers heat across a sealed shell-and-tube exchanger to a secondary low-boiling-point organic fluid, which spins the turbine and is then re-condensed in an air-cooled finned bank—resulting in zero water evaporation and zero atmospheric emissions.',
        he: 'במחזור Binary ORC הנוזל הגיאותרמי העמוק אינו מתאדה לאוויר הפתוח. הוא מעביר חום דרך מחליף חום אטום לנוזל אורגני משני בעל נקודת רתיחה נמוכה, המסובב את הטורבינה ומתעבה מחדש במעבה מקורר אוויר — אפס אידוי מים ואפס פליטות לאטמוספירה.'
      }
    },
    {
      q: {
        en: 'How many years can a single Closed-Loop Geothermal well produce stable power?',
        he: 'לכמה שנים באר גיאותרמית בלולאה סגורה מסוגלת להפיק חשמל יציב?'
      },
      a: {
        en: 'Closed-loop multilateral wellfields are engineered for 30 to 50+ years of continuous operation. Because heat is drawn conductively from millions of cubic meters of surrounding rock—and because there is zero brine corrosion or mineral scaling inside the sealed loop—output remains predictable over decades.',
        he: 'שדות לולאה סגורה רב-זרועיים מתוכננים ל-30 עד 50+ שנות פעילות רציפה. מאחר שהחום נאסף בהולכה ממליוני מטרים מעוקבים של סלע סובב — וללא קורוזיית תמלחות או אבנית בתוך הצנרת האטומה — התפוקה נשארת יציבה וצפויה לאורך עשורים.'
      }
    }
  ],

  articles: [
    {
      id: 'datacenter',
      category: 'grid',
      categoryLabel: { en: 'AI & Grid', he: 'AI ורשת חשמל' },
      image: 'images/insight-datacenter.jpg',
      author: { en: 'Dr. Maya Ben-David', he: 'ד"ר מאיה בן-דוד' },
      readTime: { en: '6 min read', he: '6 דקות קריאה' },
      title: {
        en: 'Why AI Data Centers Are Turning to 24/7 Closed-Loop Geothermal Baseload',
        he: 'למה מרכזי נתונים של AI עוברים לאנרגיית בסיס גיאותרמית בלולאה סגורה 24/7'
      },
      excerpt: {
        en: 'Hyperscale AI clusters draw 100–500 MW continuously. Closed-loop geothermal pairs directly with compute campuses for hourly carbon-free matching.',
        he: 'אשכולות AI צורכים 100–500 מגה-וואט ברציפות. גיאותרמית בלולאה סגורה מספקת התאמה שעתית נקייה ישירות לצד חוות השרתים.'
      },
      paragraphs: {
        en: [
          'Hyperscale AI training clusters draw 100 to 500 megawatts continuously around the clock. Unlike residential demand, compute loads cannot pause when clouds pass over a solar array or when evening wind speeds drop.',
          'Hourly carbon-free energy matching has pushed hyperscalers toward firm renewable generation. Closed-loop geothermal delivers a 90 to 95 percent capacity factor directly behind the meter or via regional transmission, cutting the need for oversized lithium-ion battery banks.',
          'Because closed-loop systems require neither volcanic geology nor hydraulic stimulation, clean baseload generation can be sited near fiber backbones and substation corridors in under three years.'
        ],
        he: [
          'אשכולות אימון AI בקנה מידה ענק צורכים בין 100 ל-500 מגה-וואט ברציפות מסביב לשעון. בניגוד לצריכה ביתית, עומסי מחשוב אינם יכולים להיעצר כשעננים חולפים מעל שדה סולארי או כשהרוח נחלשת בערב.',
          'הדרישה להתאמה שעתית של חשמל נקי (24/7 CFE) דוחפת את ענקיות הטכנולוגיה לאנרגיה מתחדשת יציבה. גיאותרמית בלולאה סגורה מספקת מקדם ניצולת של 90% עד 95% ישירות באתר או דרך רשת ההולכה, וחוסכת מערכי סוללות ענקיים.',
          'מאחר שלולאה סגורה אינה תלויה בגיאולוגיה געשית ואינה דורשת סדיקה הידראולית, ניתן להקים תחנות בסיס נקיות בסמוך לצירי סיבים ותחנות משנה בתוך פחות משלוש שנים.'
        ]
      }
    },
    {
      id: 'lcoe',
      category: 'economics',
      categoryLabel: { en: 'Economics', he: 'כלכלת אנרגיה' },
      image: 'images/insight-baseload.jpg',
      author: { en: 'Daniela Keren', he: 'דניאלה קרן' },
      readTime: { en: '5 min read', he: '5 דקות קריאה' },
      title: {
        en: 'True 24/7 LCOE: Geothermal vs. Natural Gas, Oil, Solar+Storage, and Nuclear',
        he: 'עלות אמת ל-24/7: גיאותרמית מול גז טבעי, נפט, סולארי+אגירה וגרעין'
      },
      excerpt: {
        en: 'Comparing raw LCOE misses the hidden cost of firming intermittent power. On a 24/7 delivered basis, geothermal outperforms both fossil peakers and battery-firmed solar.',
        he: 'השוואת LCOE גולמי מתעלמת מעלות הייצוב של אנרגיות תנודתיות. בחישוב אספקה רציפה 24/7, גיאותרמית מנצחת הן פוסיליים והן סולארי עם אגירה.'
      },
      paragraphs: {
        en: [
          'Headline Levelized Cost of Electricity (LCOE) figures often compare intermittent daytime generation directly against 24/7 baseload plants. When grid operators price true firm delivery, solar PV jumps from roughly $48/MWh to $138–$165/MWh once overbuild and multi-hour battery storage are included.',
          'Against fossil fuels, closed-loop geothermal eliminates lifetime commodity risk. Natural gas CCGT plants face fuel volatility and rising carbon pricing, while oil and diesel peakers remain among the most expensive power sources on earth at $150–$220/MWh.',
          'Compared to new-build nuclear ($142–$222/MWh and 10–15 year schedules), modular closed-loop geothermal fields scale in 10 to 50 MW increments with predictable capital expenditure.'
        ],
        he: [
          'נתוני LCOE כותרתיים משווים לעיתים קרובות ייצור שעות-יום תנודתי ישירות מול תחנות בסיס של 24/7. כשמתמחרים אספקה רציפה אמיתית, עלות הסולארי קופצת מ-~48 דולר למגה-וואט-שעה לטווח של $138–$165 ברגע שמשקללים בניית יתר ואגירת סוללות.',
          'מול דלקים פוסיליים, לולאה סגורה מבטלת לחלוטין את סיכון מחיר הדלק לאורך 30 שנה. תחנות גז חשופות לתנודתיות ולמיסוי פחמן, בעוד תחנות נפט ודיזל הן מהיקרות בעולם ($150–$220 למגה-וואט-שעה).',
          'מול גרעין חדש ($142–$222 ו-10–15 שנות הקמה), שדות גיאותרמיים מודולריים בלולאה סגורה גדלים במדרגות של 10 עד 50 מגה-וואט בהשקעה הונית צפויה ומהירה.'
        ]
      }
    },
    {
      id: 'closedloop',
      category: 'drilling',
      categoryLabel: { en: 'Drilling & AGS', he: 'קידוח ולולאה סגורה' },
      image: 'images/insight-closedloop.jpg',
      author: { en: 'Noa Levinson', he: 'נועה לוינסון' },
      readTime: { en: '7 min read', he: '7 דקות קריאה' },
      title: {
        en: 'Closed-Loop vs. EGS: Why Sealed Subsurface Radiators Unlock Global Scale',
        he: 'לולאה סגורה מול EGS: למה מחליפי חום אטומים פותחים פריסה גלובלית'
      },
      excerpt: {
        en: 'Eliminating hydraulic stimulation removes induced seismicity, brine scaling, and aquifer risk while harnessing the natural thermosiphon effect.',
        he: 'ביטול הסדיקה ההידראולית מסיר סיכוני סיסמיות, אבנית תמלחות וזיהום מי תהום — תוך ניצול אפקט התרמוסיפון הטבעי.'
      },
      paragraphs: {
        en: [
          'Next-generation geothermal divides into two architectures: Enhanced Geothermal Systems (EGS), which pump water through artificially fractured rock, and Closed-Loop Geothermal (AGS), which circulates working fluid inside sealed deep-earth multilateral pipes.',
          'Closed-loop systems act as a giant subterranean heat exchanger. Because fluid never touches the formation directly, operators avoid mineral scaling, fluid loss, and induced seismicity, dramatically simplifying environmental permitting near population centers.',
          'As drilling speeds in hard crystalline rock continue to double through modern PDC bits and rotary steerable systems, closed-loop economics are crossing the threshold into mainstream utility baseload.'
        ],
        he: [
          'הדור הבא של הגיאותרמיה נחלק לשתי ארכיטקטורות: EGS המזרימה מים דרך סדקים מלאכותיים בסלע, ולולאה סגורה (AGS) המסחררת נוזל עבודה בתוך צנרת תת-קרקעית אטומה ורב-זרועית.',
          'מערכת לולאה סגורה מתפקדת כמחליף חום תת-קרקעי ענק. מכיוון שהנוזל לעולם אינו נוגע ישירות בסלע, נמנעות תופעות של אבנית מינרלית, אובדן מים וסיסמיות מושרית — מה שמקצר דרמטית הליכי רישוי סביבתיים בסמוך לערים.',
          'ככל שמהירות הקידוח בסלע גבישי קשה מוכפלת הודות למקדחי PDC ומערכות ניהוג סיבוביות, הכלכלה של לולאה סגורה חוצה את הסף והופכת לתחרותית לחלוטין כבסיס רשת.'
        ]
      }
    },
    {
      id: 'egs',
      category: 'drilling',
      categoryLabel: { en: 'Drilling & AGS', he: 'קידוח ולולאה סגורה' },
      image: 'images/insight-egs.jpg',
      author: { en: 'Omer Haddad', he: 'עומר חדד' },
      readTime: { en: '5 min read', he: '5 דקות קריאה' },
      title: {
        en: 'Hard-Rock Directional Drilling: Cutting Geothermal Well Costs by Over 50%',
        he: 'קידוח כיווני בסלע קשה: כך חותכים את עלויות הקידוח הגיאותרמי ביותר מ-50%'
      },
      excerpt: {
        en: 'Modern polycrystalline diamond bits, high-temperature electronics, and automated drilling parameters are transforming deep geothermal economics.',
        he: 'מקדחי יהלום סינתטי (PDC), אלקטרוניקה עמידה לחום ואוטומציית קידוח משנים מן היסוד את כלכלת הגיאותרמיה העמוקה.'
      },
      paragraphs: {
        en: [
          'Drilling accounts for roughly half of a deep geothermal project\'s capital cost. Historically, hard granite formations wore down roller-cone bits in hours, driving up rig days and well expenses.',
          'Today, next-generation polycrystalline diamond compact (PDC) bits combined with real-time downhole vibration analytics have cut hard-rock drilling times by more than 50 percent in commercial field trials.',
          'When paired with multi-well pad factory drilling, each subsequent closed-loop doublet benefits from a steep learning curve, steadily driving delivered power costs downward.'
        ],
        he: [
          'הקידוח מהווה כמחצית מההשקעה ההונית בפרויקט גיאותרמי עמוק. בעבר, סלע גרניט קשה שחק מקדחים תוך שעות בודדות והאריך מאוד את ימי העבודה של האסדה.',
          'כיום, שילוב של מקדחי יהלום סינתטיים (PDC) מהדור החדש עם ניתוח רעידות תת-קרקעי בזמן אמת קיצר את זמני הקידוח בסלע קשה ביותר מ-50% בניסויי שדה מסחריים.',
          'בשילוב קידוח סדרתי ממשטח עבודה אחד, כל באר לולאה סגורה נוספת נהנית מעקומת למידה חדה המוזילה בעקביות את עלות החשמל המופק.'
        ]
      }
    },
    {
      id: 'orc',
      category: 'drilling',
      categoryLabel: { en: 'Thermodynamics', he: 'תרמודינמיקה' },
      image: 'images/orc-plant-cutaway.jpg',
      author: { en: 'Dr. Yonatan Shalev', he: 'ד"ר יונתן שלו' },
      readTime: { en: '6 min read', he: '6 דקות קריאה' },
      title: {
        en: 'Inside the Binary ORC Turbine: Turning 180 °C Deep Basalt Into Silent 24/7 Power',
        he: 'בתוך טורבינת ה-Binary ORC: כך הופכים בזלת ב-180 °C לחשמל שקט 24/7'
      },
      excerpt: {
        en: 'Why air-cooled Organic Rankine Cycle plants achieve 92% availability with zero water consumption and zero atmospheric emissions.',
        he: 'כיצד תחנות Organic Rankine Cycle מקוררות אוויר משיגות זמינות של 92% באפס צריכת מים ואפס פליטות.'
      },
      paragraphs: {
        en: [
          'Traditional steam turbines require temperatures well above 250 °C and open-loop geothermal brines that vent non-condensable gases. Binary Organic Rankine Cycle (ORC) plants completely decouple the subsurface loop from the power turbine.',
          'By circulating a secondary organic working fluid with a low boiling point, a Binary ORC unit efficiently converts moderate-to-high rock temperatures (140–280 °C) into continuous utility-grade electricity.',
          'Air-cooled finned condensers close the surface loop completely—allowing Deep Energy to deploy silent, modular power stations in arid desert regions and next to hyperscale data centers without consuming local water.'
        ],
        he: [
          'טורבינות קיטור מסורתיות דורשות טמפרטורות גבוהות מ-250 °C ותמלחות פתוחות הפולטות גזים. תחנות Binary ORC מפרידות לחלוטין בין הלולאה התת-קרקעית לבין טורבינת החשמל.',
          'באמצעות נוזל עבודה אורגני משני בעל נקודת רתיחה נמוכה, יחידת Binary ORC ממירה ביעילות חום סלע בטווח 140–280 °C לחשמל רשת רציף.',
          'מעבים מקוררי אוויר סוגרים את המעגל העילי לחלוטין — ומאפשרים ל-Deep Energy לפרוס תחנות כוח שקטות ומודולריות גם באזורים מדבריים יבשים ובסמוך לחוות שרתים ללא צריכת מים.'
        ]
      }
    },
    {
      id: 'globalcrust',
      category: 'grid',
      categoryLabel: { en: 'Geology & Scale', he: 'גיאולוגיה וקנה מידה' },
      image: 'images/crust-layers-cutaway.jpg',
      author: { en: 'Dr. Maya Ben-David', he: 'ד"ר מאיה בן-דוד' },
      readTime: { en: '5 min read', he: '5 דקות קריאה' },
      title: {
        en: 'The 50,000x Energy Reservoir Beneath Our Feet: Mapping Deep Basalt Potential',
        he: 'מאגר האנרגיה של פי 50,000 מתחת לרגלינו: מיפוי פוטנציאל הבזלת העמוקה'
      },
      excerpt: {
        en: 'Once drilling breaks free from mechanical bit limits via millimeter-wave Gyrotrons, geothermal stops being a volcanic niche and becomes a global baseload resource.',
        he: 'ברגע שהקידוח משתחרר ממגבלת המקדח המכני בעזרת ג׳יירוטרון, הגיאותרמיה מפסיקה להיות נישה געשית והופכת למשאב בסיס עולמי.'
      },
      paragraphs: {
        en: [
          'For a century, geothermal energy was confined to rare tectonic hotspots like Iceland, Kenya, and Northern California—representing less than 2 percent of the Earth\'s landmass.',
          'Yet deep crystalline basalt and granite rock exist beneath every continent. Reaching 4 to 7 kilometers unlocks 180 to 350+ °C heat virtually anywhere, but conventional rotary drill bits suffer exponential cost escalation in ultra-hard rock.',
          'Non-contact Gyrotron millimeter-wave drilling removes mechanical wear from the equation—opening a continuous, sovereign, carbon-free energy supply directly beneath major population and industrial centers.'
        ],
        he: [
          'במשך מאה שנה הייתה האנרגיה הגיאותרמית מוגבלת לנקודות חמות געשיות נדירות כמו איסלנד, קניה וקליפורניה — פחות מ-2% משטח היבשה.',
          'אך שכבות בזלת וגרניט גבישי עמוקות קיימות מתחת לכל יבשת. הגעה לעומק 4 עד 7 ק"מ פותחת טמפרטורות של 180 עד 350+ °C כמעט בכל מקום, אלא שמקדחים מכניים סובלים מעליית עלויות אקספוננציאלית בסלע קשה.',
          'קידוח ג׳יירוטרון ללא מגע מסיר את השחיקה המכנית מהמשוואה — ופותח אספקת אנרגיה עצמאית, רציפה ונקייה ישירות מתחת למרכזי אוכלוסייה ותעשייה.'
        ]
      }
    }
  ],

  i18n: {
    en: {
      'nav.home': 'Home',
      'nav.technology': 'Technology',
      'nav.applications': 'Applications',
      'nav.about': 'About',
      'nav.insights': 'Insights',
      'nav.cta': 'Talk to us',
      'hero.title': 'Closed-Loop Baseload Power From the Earth\'s Crust',
      'hero.subtitle': '24/7 carbon-free electricity and industrial heat via sealed subsurface loops. Zero fracking, zero fuel risk, independent of weather.',
      'why.title': 'Global Power Demand Is Scaling. Firm Clean Energy Is Not.',
      'why.p1': 'AI data centers, electrified manufacturing, and modern grids require uninterrupted baseload power every hour of the year. Solar and wind have lowered daytime generation costs, yet their intermittency still leaves grids reliant on fossil peakers or costly multi-day storage.',
      'why.p2': 'The upper ten kilometers of the Earth\'s crust store over 50,000 times more thermal energy than all known oil and gas reserves combined. By sealing the heat-exchange loop underground, Deep Energy turns that heat into scalable firm power anywhere.',
      'techband.title': 'Gyrotron millimeter-wave drilling. Sealed closed-loop power.',
      'techband.p': 'Instead of grinding mechanical bits against dense basalt, Deep Energy fires a focused millimeter-wave beam from a surface Gyrotron down a corrugated waveguide—vaporizing basalt cleanly and vitrifying the wall for a permanent closed-loop well.',
      'techband.cta': '> Inspect Gyrotron & drilling anatomy',
      'steps.title': 'How Gyrotron Basalt Drilling & Closed-Loop Power Work',
      'steps.lead': 'Step through all four hardware stages—from the surface Gyrotron beam generator to basalt vaporization and 24/7 closed-loop extraction.',
      'explorer.title': 'Subsurface Thermal Depth Explorer',
      'explorer.lead': 'Inspect how drilling depth and local geothermal gradient determine bottom-hole temperature, thermodynamic cycle, and continuous net output of a closed-loop doublet.',
      'explorer.depth': 'Target drilling depth',
      'explorer.grad.30': 'Standard (30 °C/km)',
      'explorer.grad.50': 'High-heat (50 °C/km)',
      'explorer.grad.70': 'Rift margin (70 °C/km)',
      'explorer.out.temp': 'Bottom-hole temperature',
      'explorer.out.cycle': 'Conversion cycle',
      'explorer.out.mw': 'Closed-loop output',
      'explorer.out.gwh': 'Annual firm output',
      'comp.title': 'Power Cost & Performance: Geothermal vs. Fossil & Clean Sources',
      'comp.lead': 'Compare Closed-Loop Geothermal against natural gas, oil, coal, solar PV, battery-firmed solar, wind, and nuclear across cost, reliability, land footprint, and lifecycle emissions.',
      'comp.tab.lcoe': 'Generation cost ($/MWh)',
      'comp.tab.firm': 'Firm 24/7 cost ($/MWh)',
      'comp.tab.cf': 'Capacity factor (%)',
      'comp.tab.emissions': 'CO2 emissions (g/kWh)',
      'comp.tab.land': 'Land per 100 MW (km²)',
      'comp.legend.geo': 'Closed-Loop Geothermal',
      'comp.legend.clean': 'Other clean sources',
      'comp.legend.fossil': 'Fossil fuels',
      'comp.source': 'Benchmarks synthesized from Lazard LCOE+, NREL Annual Technology Baseline, and IPCC median lifecycle emission factors.',
      'apps.title': 'Where 24/7 Firm Geothermal Wins',
      'apps.cta': '> View all applications',
      'apps.1.title': 'AI & Hyperscale Data Centers',
      'apps.1.p': 'Continuous 100+ MW carbon-free power delivered behind the meter or via dedicated PPA, eliminating battery overbuild and enabling thermal absorption cooling.',
      'apps.2.title': 'Industrial Heat & Desalination',
      'apps.2.p': 'Direct 120–220 °C zero-combustion thermal energy for chemical processing, food manufacturing, district heating, and thermal desalination.',
      'apps.3.title': 'Grid-Scale Firm Baseload',
      'apps.3.p': '90%+ capacity factor with rotating turbine inertia that stabilizes grid frequency and ramps flexibly to balance midday solar surpluses.',
      'physics.title': 'How we see the Earth beneath us',
      'physics.p1': 'Beneath every city and industrial corridor lies a continuous thermal engine driven by primordial planetary heat and natural radiogenic decay. Continental rock temperatures climb 25 to 30 °C per kilometer on average, and 50 to 80 °C per kilometer in high-heat-flow basins.',
      'physics.p2': 'At three to five kilometers depth, rock reaches 150 to 250 °C. Circulating working fluid through a sealed closed loop and Binary Organic Rankine Cycle (ORC) turbine converts that heat into silent electricity for 30+ years with lifecycle emissions near 22 g CO2eq/kWh.',
      'faq.title': 'Engineering Questions, Answered',
      'sim3d.title': 'Interactive 3D Subsurface & Gyrotron Simulator',
      'sim3d.lead': 'Drag to orbit in 3D, switch between Gyrotron millimeter-wave basalt drilling and Closed-Loop AGS power production, and adjust target depth or beam power live.',
      'sim3d.mode.drilling': 'Gyrotron Basalt Drilling',
      'sim3d.mode.production': 'Closed-Loop 24/7 Production',
      'sim3d.cam.iso': 'Isometric 3D',
      'sim3d.cam.side': 'Cutaway Side',
      'sim3d.cam.top': 'Top-Down',
      'sim3d.cam.orbit': 'Auto-Orbit',
      'sim3d.depth': 'Wellbore depth',
      'sim3d.beam': 'Gyrotron beam power',
      'sim3d.hint': 'Drag to rotate 3D · Scroll to zoom',
      'diorama.title': '2.5D Earth Crust & Thermal Strata',
      'diorama.lead': 'Move your cursor across the geological cutaway to inspect the 2.5D depth planes, and select any stratum to see how Deep Energy drills and seals each zone.',
      'pano.title': 'Panoramic 2.5D Geothermal Lifecycle',
      'pano.lead': 'Glide smoothly from left to right across one continuous animated geothermal world—from Gyrotron basalt drilling on the left to 24/7 clean power delivery on the right.',
      'pano.play': '▶ Guided Tour',
      'pano.pause': '⏸ Pause Tour',
      'pano.pan': 'World Pan (L → R)',
      'pano.zoom': 'Zoom',
      'pano.depth': 'Brightness',
      'pano.next': 'Next Stage →',
      'pano.hideLabels': 'Hide Labels',
      'pano.showLabels': 'Show Labels',
      'hero.inspect': '👁 Inspect Clean Image',
      'hero.restore': 'Show Headline',
      'orc.title': 'Inside the Binary ORC Surface Plant',
      'orc.lead': 'Select any numbered subsystem to trace how sealed subsurface heat becomes zero-emission, zero-water-loss electricity 24/7.',
      'insights.title': 'Geothermal Insights',
      'insights.cta': '> Explore full library',
      'footer.tagline': 'Closed-loop firm geothermal power',
      'footer.rights': '© 2026 Deep Energy',
      'contact.title': 'Start a conversation',
      'contact.desc': 'Partner with Deep Energy on 24/7 geothermal power purchase agreements, industrial process heat, or subsurface site evaluation.',
      'contact.name': 'Full name',
      'contact.email': 'Work email',
      'contact.org': 'Organization',
      'contact.scope': 'Project scope',
      'contact.submit': 'Send inquiry'
    },
    he: {
      'nav.home': 'בית',
      'nav.technology': 'טכנולוגיה',
      'nav.applications': 'יישומים',
      'nav.about': 'אודות',
      'nav.insights': 'מאמרים',
      'nav.cta': 'דברו איתנו',
      'hero.title': 'אנרגיית בסיס בלולאה סגורה מעומק קרום כדור הארץ',
      'hero.subtitle': 'חשמל נקי וחום תעשייתי 24/7 באמצעות לולאות תת-קרקעיות אטומות. ללא סדיקה הידראולית, ללא תלות בדלק או במזג האוויר.',
      'why.title': 'הביקוש העולמי לחשמל מזנק. אנרגיה נקייה יציבה נשארת מאחור.',
      'why.p1': 'מרכזי נתונים של AI, תעשייה מחושמלת ורשתות חשמל מודרניות זקוקים להספק רציף בכל שעה בשנה. סולארי ורוח הוזילו את ייצור שעות היום, אך התנודתיות שלהם עדיין משאירה את הרשת תלויה בתחנות גז או באגירה יקרה.',
      'why.p2': '10 הקילומטרים העליונים של קרום כדור הארץ אוגרים מעל פי 50,000 יותר אנרגיה תרמית מכל מאגרי הנפט והגז הידועים יחד. באמצעות סגירת מעגל מחליף החום בעומק האדמה, Deep Energy הופכת את החום הזה לאנרגיית בסיס זמינה בכל מקום.',
      'techband.title': 'קידוח ג׳יירוטרון בגלים מילימטריים. חשמל בלולאה סגורה.',
      'techband.p': 'במקום לשחוק מקדחים מכניים מול בזלת קשה, Deep Energy משדרת אלומת גלים מילימטריים מג׳יירוטרון על פני הקרקע דרך מוליך גלים — מפרקת ומאדה את הבזלת ומזגגת את הדופן לבאר בלולאה סגורה.',
      'techband.cta': '< לאנטומיית הג׳יירוטרון וטכנולוגיית הקידוח',
      'steps.title': 'איך פועל קידוח הג׳יירוטרון בבזלת והלולאה הסגורה',
      'steps.lead': 'עברו בין ארבעת שלבי החומרה — ממקור הג׳יירוטרון על פני הקרקע, דרך מוליך הגלים ופירוק הבזלת ועד הפקת חשמל 24/7 בלולאה סגורה.',
      'explorer.title': 'סימולטור עומק תרמי תת-קרקעי',
      'explorer.lead': 'בדקו בזמן אמת כיצד עומק הקידוח והגרדיאנט הגיאותרמי קובעים את הטמפרטורה, סוג מחזור הטורבינה וההספק החשמלי הרציף של באר בלולאה סגורה.',
      'explorer.depth': 'עומק קידוח יעד',
      'explorer.grad.30': 'קרום סטנדרטי (30 °C/km)',
      'explorer.grad.50': 'אגן חם (50 °C/km)',
      'explorer.grad.70': 'אזור בקע (70 °C/km)',
      'explorer.out.temp': 'טמפרטורה בקרקעית הבאר',
      'explorer.out.cycle': 'מחזור המרה תרמודינמי',
      'explorer.out.mw': 'הספק לולאה סגורה',
      'explorer.out.gwh': 'ייצור שנתי רציף',
      'comp.title': 'עלות הפקת חשמל וביצועים: גיאותרמית מול פוסיליים ומתחדשות',
      'comp.lead': 'השוואה ישירה של באר גיאותרמית בלולאה סגורה מול גז טבעי, נפט, פחם, סולארי פוטו-וולטאי, סולארי+אגירה, רוח וגרעין — בעלות, רציפות, שטח קרקע ופליטות.',
      'comp.tab.lcoe': 'עלות הפקה ($/MWh)',
      'comp.tab.firm': 'עלות רציפה 24/7 ($/MWh)',
      'comp.tab.cf': 'מקדם ניצולת (%)',
      'comp.tab.emissions': 'פליטות CO2 (g/kWh)',
      'comp.tab.land': 'שטח ל-100 MW (קמ"ר)',
      'comp.legend.geo': 'גיאותרמית בלולאה סגורה',
      'comp.legend.clean': 'מקורות נקיים אחרים',
      'comp.legend.fossil': 'דלקים פוסיליים',
      'comp.source': 'נתוני ייחוס מעובדים מתוך Lazard LCOE+, NREL ATB ומקדמי פליטות מחזור חיים של ה-IPCC.',
      'apps.title': 'היכן אנרגיה גיאותרמית רציפה מנצחת',
      'apps.cta': '< לכל היישומים והשווקים',
      'apps.1.title': 'מרכזי נתונים של AI ו-Hyperscale',
      'apps.1.p': 'חשמל נקי ורציף מעל 100 MW ישירות באתר או בהסכם PPA ייעודי, תוך חיסכון במערכי סוללות ענקיים ואפשרות לקירור ספיגה תרמי.',
      'apps.2.title': 'חום תעשייתי והתפלת מים',
      'apps.2.p': 'אספקה ישירה של חום נקי ב-120–220 °C לתעשייה כימית, מזון, חימום עירוני והתפלת מים תרמית ללא שריפת דלק.',
      'apps.3.title': 'אנרגיית בסיס וייצוב רשת החשמל',
      'apps.3.p': 'מקדם ניצולת מעל 90% עם אינרציה סיבובית המייצבת את תדר הרשת ומווסתת תפוקה לאיזון עודפי צהריים סולאריים.',
      'physics.title': 'איך אנחנו רואים את כדור הארץ מתחתינו',
      'physics.p1': 'מתחת לכל עיר ואזור תעשייה פועל מנוע תרמי רציף המוזן מחום קדמון ומדעיכה רדיוגנית טבעית. טמפרטורת הסלע היבשתי עולה ב-25 עד 30 °C לכל קילומטר בממוצע, וב-50 עד 80 °C לק"מ באגנים עתירי חום.',
      'physics.p2': 'בעומק של 3 עד 5 קילומטרים הסלע מגיע ל-150 עד 250 °C. סחרור נוזל עבודה בלולאה סגורה ודרך טורבינת Binary ORC ממיר את החום לחשמל שקט ונקי למשך 30+ שנה בפליטות מחזור חיים של כ-22 g CO2eq/kWh.',
      'faq.title': 'שאלות הנדסיות נפוצות',
      'sim3d.title': 'הדמיית 3D אינטראקטיבית: קידוח ג׳יירוטרון ולולאה סגורה',
      'sim3d.lead': 'גררו לסיבוב מלא בתלת-ממד, עברו בין מצב קידוח ג׳יירוטרון בבזלת למצב הפקת חשמל בלולאה סגורה, ושנו בזמן אמת את עומק הבאר והספק האלומה.',
      'sim3d.mode.drilling': 'מצב קידוח ג׳יירוטרון',
      'sim3d.mode.production': 'מצב הפקת חשמל 24/7',
      'sim3d.cam.iso': 'איזומטרי 3D',
      'sim3d.cam.side': 'חתך צד',
      'sim3d.cam.top': 'מבט על',
      'sim3d.cam.orbit': 'סיבוב אוטומטי',
      'sim3d.depth': 'עומק הבאר',
      'sim3d.beam': 'הספק אלומת הג׳יירוטרון',
      'sim3d.hint': 'גררו לסיבוב 3D · גללו לזום',
      'diorama.title': 'הדמיית 2.5D: שכבות קרום כדור הארץ והחום העמוק',
      'diorama.lead': 'הזיזו את הסמן על פני החתך הגיאולוגי כדי לחוות את עומק השכבות ב-2.5D, ולחצו על כל שכבה לבדיקת הטמפרטורה ואופן הקידוח והאיטום.',
      'pano.title': 'מבט פנורמי 2.5D: מחזור החיים הגיאותרמי המלא',
      'pano.lead': 'נווטו ברציפות משמאל לימין לאורך עולם גיאותרמי חי ואחיד — מקידוח הג׳יירוטרון בבזלת בקצה השמאלי ועד אספקת חשמל 24/7 בקצה הימני.',
      'pano.play': '▶ סיור רציף',
      'pano.pause': '⏸ עצור סיור',
      'pano.pan': 'תנועה בעולם (שמאל ← ימין)',
      'pano.zoom': 'זום',
      'pano.depth': 'בהירות',
      'pano.next': 'לשלב הבא ←',
      'pano.hideLabels': 'הסתר תוויות',
      'pano.showLabels': 'הצג תוויות',
      'hero.inspect': '👁 הצג תמונה נקייה',
      'hero.restore': 'הצג כותרת',
      'orc.title': 'בתוך תחנת ה-Binary ORC על פני הקרקע',
      'orc.lead': 'בחרו כל תת-מערכת ממוספרת כדי לעקוב אחר הפיכת החום התת-קרקעי לחשמל נקי 24/7 ללא צריכת מים.',
      'insights.title': 'תובנות ומחקר גיאותרמי',
      'insights.cta': '< לספריית המאמרים המלאה',
      'footer.tagline': 'אנרגיה גיאותרמית רציפה בלולאה סגורה',
      'footer.rights': '© 2026 Deep Energy',
      'contact.title': 'בואו נדבר',
      'contact.desc': 'שתפו פעולה עם Deep Energy להסכמי חשמל 24/7, חום תעשייתי נקי או הערכת היתכנות גיאולוגית לאתר.',
      'contact.name': 'שם מלא',
      'contact.email': 'אימייל עסקי',
      'contact.org': 'ארגון / חברה',
      'contact.scope': 'תיאור הפרויקט',
      'contact.submit': 'שליחת פנייה'
    }
  }
};
