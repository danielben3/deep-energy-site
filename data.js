window.DEEP_ENERGY_DATA = {
  // Localized <title> and <meta name="description"> per page
  pageMeta: {
    home: {
      title: {
        en: 'Deep Energy | Clean, Reliable, Affordable Geothermal Power',
        he: '\u2066Deep Energy\u2069 | חשמל גיאותרמי נקי, יציב וזול בלולאה סגורה'
      },
      description: {
        en: 'Deep Energy engineers Gyrotron basalt drilling and sealed Closed-Loop Geothermal Systems delivering 24/7 clean electricity and industrial heat with zero fracking.',
        he: '\u2066Deep Energy\u2069 מפתחת קידוח ג׳יירוטרון בבזלת ומערכות גיאותרמיות בלולאה סגורה לאספקת חשמל נקי \u206624/7\u2069 וחום תעשייתי ללא סדיקה הידראולית.'
      }
    },
    technology: {
      title: {
        en: 'Technology | Deep Energy Closed-Loop Geothermal',
        he: 'טכנולוגיה | \u2066Deep Energy\u2069 — קידוח ג׳יירוטרון ולולאה סגורה'
      },
      description: {
        en: 'Explore Deep Energy\'s 170 GHz Gyrotron millimeter-wave basalt drilling, sealed closed-loop subsurface heat exchangers, and Binary ORC power plants.',
        he: 'גלו את קידוח הג׳יירוטרון בתדר \u2066170 GHz\u2069 בבזלת, מחליפי החום האטומים בלולאה סגורה ותחנות ה-\u2066Binary ORC\u2069 של \u2066Deep Energy\u2069.'
      }
    },
    applications: {
      title: {
        en: 'Applications | Deep Energy Closed-Loop Geothermal',
        he: 'יישומים | \u2066Deep Energy\u2069 — אנרגיה נקייה ורציפה'
      },
      description: {
        en: '24/7 firm closed-loop geothermal power and direct process heat for AI data centers, industrial manufacturing, desalination, and utility grids.',
        he: 'חשמל גיאותרמי רציף \u206624/7\u2069 וחום תעשייתי ישיר למרכזי נתונים של \u2066AI\u2069, תעשייה, התפלת מים ורשתות חשמל.'
      }
    },
    about: {
      title: {
        en: 'About | Deep Energy',
        he: 'אודות | \u2066Deep Energy\u2069'
      },
      description: {
        en: 'Meet the subsurface engineering mission and commercial deployment roadmap behind Deep Energy\'s closed-loop geothermal baseload systems.',
        he: 'הכירו את המשימה ההנדסית ומפת הדרכים המסחרית מאחורי מערכות הגיאותרמיה בלולאה סגורה של \u2066Deep Energy\u2069.'
      }
    },
    insights: {
      title: {
        en: 'Insights | Deep Energy',
        he: 'מאמרים ותובנות | \u2066Deep Energy\u2069'
      },
      description: {
        en: 'Technical briefs and engineering research on Gyrotron basalt drilling, closed-loop geothermal economics, and 24/7 grid decarbonization.',
        he: 'תדריכים טכניים ומחקר הנדסי על קידוח ג׳יירוטרון בבזלת, כלכלת חשמל \u206624/7\u2069 ורשתות חשמל נקיות.'
      }
    }
  },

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
        he: 'אנרגיית בסיס רציפה \u206624/7\u2069, אפס עלות דלק, ללא סדיקה הידראולית ותכסית קרקע מזערית.'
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
        en: 'Exposed to fuel price volatility, pipeline constraints, and future carbon pricing.',
        he: 'חשוף לתנודתיות מחירי דלק, מגבלות צנרת ומיסוי פחמן עתידי.'
      }
    },
    {
      id: 'oil',
      group: 'fossil',
      name: { en: 'Oil / Diesel (Peaker Plants)', he: 'נפט / דיזל (תחנות פסגה)' },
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
        he: 'עוצמת פליטות הפחמן וזיהום האוויר הגבוהה ביותר מבין כלל מקורות האנרגיה.'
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
      name: { en: 'Solar PV + 24/7 Storage', he: 'סולארי + אגירת סוללות ל-\u206624/7\u2069' },
      lcoe: 138,
      lcoeLabel: { en: '$115–$165', he: '$115–$165' },
      firmLcoe: 145,
      capacityFactor: 85,
      emissions: 58,
      landKm2Per100MW: 6.2,
      note: {
        en: 'Requires 3x–4x solar overbuild plus multi-hour battery arrays to approximate firm baseload.',
        he: 'מחייב בניית יתר של פי \u20663–4\u2069 בפאנלים ומערכי סוללות ענקיים כדי להתקרב לאספקה רציפה.'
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
        he: 'אנרגיית בסיס אמינה ונקייה, אך מחייבת \u206610–15\u2069 שנות רישוי, מימון והקמה מורכבת.'
      }
    }
  ],

  gyrotronAnatomy: [
    {
      id: 'gun',
      x: 21,
      y: 65,
      title: { en: 'Magnetron Injection Electron Gun', he: 'תותח אלקטרונים \u2066(Magnetron Injection Gun)\u2069' },
      spec: { en: '80–100 kV · 42 A', he: '\u206680–100 kV · 42 A\u2069' },
      desc: {
        en: 'Accelerates a high-current 42 A annular beam of relativistic electrons into the magnetic field, initiating cyclotron oscillation.',
        he: 'מאיץ אלומה טבעתית בזרם גבוה של \u206642 A\u2069 של אלקטרונים יחסותיים לתוך השדה המגנטי ויוצר תנועה ציקלוטרונית מהירה.'
      }
    },
    {
      id: 'magnet',
      x: 47,
      y: 34,
      title: { en: 'Superconducting Cryostat Magnet', he: 'מגנט על-מוליך בקריוסטט' },
      spec: { en: '3.5–7.0 Tesla', he: '\u20663.5–7.0\u2069 טסלה' },
      desc: {
        en: 'Generates the intense axial magnetic field (6.72 T nominal at 170 GHz) required for electron cyclotron resonance at millimeter-wave frequencies (95–170 GHz).',
        he: 'מייצר שדה מגנטי צירי חזק במיוחד (\u20666.72 T\u2069 נומינלי ב-\u2066170 GHz\u2069) הדרוש לתהודה ציקלוטרונית של האלקטרונים בתדרי גל מילימטרי \u2066(95–170 GHz)\u2069.'
      }
    },
    {
      id: 'cavity',
      x: 48,
      y: 52,
      title: { en: 'Copper Resonant Interaction Cavity', he: 'תא תהודה נחושתי \u2066(Resonant Cavity)\u2069' },
      spec: { en: '95–170 GHz CW', he: '\u206695–170 GHz\u2069 גל רציף' },
      desc: {
        en: 'Transfers kinetic energy from the spiraling electron beam into a coherent, continuous-wave 1.0–1.2 MW (1.2 MW nominal at 170 GHz) millimeter-wave electromagnetic field.',
        he: 'ממיר את האנרגיה הקינטית של האלקטרונים המסוחררים לשדה אלקטרומגנטי קוהרנטי ורציף בהספק \u20661.0–1.2 MW\u2069 (\u20661.2 MW\u2069 נומינלי ב-\u2066170 GHz\u2069).'
      }
    },
    {
      id: 'converter',
      x: 68,
      y: 41,
      title: { en: 'Quasi-Optical Mode Converter', he: 'ממיר מודים קוואזי-אופטי' },
      spec: { en: '>95% Gaussian purity', he: '\u2066>95%\u2069 טוהר אלומה גאוסית' },
      desc: {
        en: 'Shapes the high-order cavity wave into a clean, tightly focused Gaussian millimeter-wave beam ready for low-loss waveguide launch.',
        he: 'מעצב את הגל מתא התהודה לאלומה גאוסית ממוקדת ונקייה המותאמת לשידור בהפסדים מזעריים אל מוליך הגלים.'
      }
    },
    {
      id: 'window',
      x: 82,
      y: 32,
      title: { en: 'Synthetic Diamond Output Window', he: 'חלון יציאה מיהלום סינתטי \u2066(CVD)\u2069' },
      spec: { en: '1.0–1.2 MW continuous', he: '\u20661.0–1.2 MW\u2069 רציף' },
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
      spec: { en: '160–280 °C · Sealed loop', he: '\u2066160–280 °C\u2069 · לולאה אטומה' },
      desc: {
        en: 'Transfers thermal energy from the rising deep-crust closed-loop fluid into the secondary organic working circuit without ever exposing the fluid to open air.',
        he: 'מעביר אנרגיה תרמית מהנוזל החם העולה מהלולאה הסגורה אל מעגל הנוזל האורגני המשני — במעגל אטום לחלוטין וללא מגע עם האוויר.'
      }
    },
    {
      id: 'vaporizer',
      x: 36,
      y: 44,
      title: { en: 'Organic Working Fluid Vaporizer', he: 'מאייד נוזל עבודה אורגני \u2066(Vaporizer)\u2069' },
      spec: { en: 'Low-boiling-point fluid', he: 'נוזל בעל נקודת רתיחה נמוכה' },
      desc: {
        en: 'Boils a high-molecular-weight organic fluid at much lower temperatures than water, creating high-density pressurized vapor ready for silent expansion.',
        he: 'מרתיח נוזל אורגני בעל נקודת רתיחה נמוכה משמעותית ממים, ויוצר אדים אורגניים צפופים בלחץ גבוה המוכנים להנעת הטורבינה.'
      }
    },
    {
      id: 'turbine',
      x: 52,
      y: 50,
      title: { en: 'Radial-Inflow ORC Turbine', he: 'טורבינת \u2066ORC\u2069 רדיאלית' },
      spec: { en: '85%+ isentropic efficiency', he: 'נצילות איזנטרופית \u206685%+\u2069' },
      desc: {
        en: 'High-pressure organic vapor expands across precision-machined titanium impeller blades, converting continuous subterranean heat into rotational torque 24/7.',
        he: 'האדים האורגניים מתפשטים על פני להבי טיטניום מדויקים והופכים חום תת-קרקעי רציף למומנט סיבובי יציב \u206624/7\u2069.'
      }
    },
    {
      id: 'generator',
      x: 67,
      y: 45,
      title: { en: 'Synchronous Grid Generator', he: 'גנרטור סינכרוני לרשת החשמל' },
      spec: { en: '5–25 MWe modular · 92% CF', he: '\u20665–25 MWe\u2069 מודולרי · \u206692%\u2069 ניצולת' },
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
      spec: { en: '0 L/MWh evaporative loss', he: '\u20660 L/MWh\u2069 אובדן באידוי' },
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
      badge: { en: '170 GHz · 1.2 MW · Coaxial Purge', he: '\u2066170 GHz · 1.2 MW\u2069 · שטיפה קואקסיאלית' },
      pins: [
        { tx: 42.4, ty: 14.5, lx: 23.0, ly: 15.0, side: 'left', label: { en: 'Mobile 1.2 MW / 170 GHz Gyrotron', he: 'מכולת ג׳יירוטרון · \u20661.2 MW / 170 GHz\u2069' } },
        { tx: 53.5, ty: 19.5, lx: 49.0, ly: 9.2, side: 'top', label: { en: 'Purge-Gas Compressor (Core Flow)', he: 'מדחס גז שטיפה (דרך מרכז הגלבו)' } },
        { tx: 74.9, ty: 11.4, lx: 78.5, ly: 15.5, side: 'right', label: { en: 'Cyclone Cuttings Collector & Filter', he: 'ציקלון הפרדה ואיסוף גרגירי בזלת' } },
        { tx: 67.1, ty: 70.5, lx: 78.0, ly: 70.5, side: 'right', label: { en: '1,800 °C Basalt Vaporization', he: 'פירוק בזלת ב-\u20661,800 °C\u2069 וזיגוג דופן' } }
      ],
      desc: {
        en: 'A mobile 40-ft container houses an upright 1.0–1.2 MW (1.2 MW nominal), 170 GHz Gyrotron paired with a compact over-wellhead drilling derrick and vertical waveguide-extension magazine: (1) millimeter waves travel down the corrugated waveguide via a 90° miter bend while the derrick couples new waveguide extension stands as the borehole deepens; (2) the beam shatters and melts deep basalt at 1,500–2,000 °C (~1,800 °C nominal) while vitrifying the borehole wall; (3) high-pressure purge gas is injected down the waveguide core to lift rock cuttings up the outer annulus into the surface cyclone collector & HEPA filter.',
        he: 'מכולת \u206640\u2069 רגל ניידת מאכלסת ג׳יירוטרון אנכי בהספק \u20661.0–1.2 MW\u2069 (\u20661.2 MW\u2069 נומינלי ב-\u2066170 GHz\u2069) לצד מגדל קידוח המוצב ישירות מעל פתח הבאר עם מחסנית מקטעי הארכה (גלבו) וראשי חיבור מהירים: (1) אלומת הגל המילימטרי משודרת מטה דרך מוליך הגלים המחורץ וברך \u206690°\u2069 בזמן שהמגדל מחבר ומאריך מקטעי גלבו נוספים עם העמקת הקידוח; (2) האלומה מפרקת ומתיכה בזלת עמוקה ב-\u20661,500–2,000 °C\u2069 (כ-\u20661,800 °C\u2069 נומינלי) ומזגגת את הדופן; (3) גז שטיפה בלחץ גבוה מוזרק מטה דרך ליבת הגלבו ומעלה את גרגירי הסלע בטבעת החיצונית \u2066(Annulus)\u2069 אל ציקלון ההפרדה והמסנן שעל פני הקרקע.'
      }
    },
    {
      image: 'images/lifecycle-2-loop.jpg',
      title: { en: '2. Sealed Multilateral Closed-Loop', he: '2. הקמה ואיטום הלולאה הרב-זרועית' },
      badge: { en: '3–6 km · Sealed & Pressure-Tested', he: '\u20663–6\u2069 ק״מ · אטום ונבדק בלחץ' },
      pins: [
        { tx: 36.4, ty: 19.4, lx: 23.0, ly: 13.5, side: 'left', label: { en: 'Injection Wellhead & Test Crossover', he: 'ראש באר הזרקה ומעקף בדיקת לחץ' } },
        { tx: 36.5, ty: 44.4, lx: 22.5, ly: 44.5, side: 'left', label: { en: 'Multi-Casing Aquifer Isolation', he: 'דיפון רב-שכבתי ובידוד אקוויפר' } },
        { tx: 67.2, ty: 15.0, lx: 77.5, ly: 13.0, side: 'right', label: { en: 'Production Wellhead (Pre-Station)', he: 'ראש באר הפקה (לפני חיבור לתחנה)' } },
        { tx: 55.0, ty: 70.5, lx: 77.5, ly: 71.0, side: 'right', label: { en: '3x Sealed Multilateral Branches', he: '\u20663\u2069 זרועות לולאה סגורה בבזלת חמה' } }
      ],
      desc: {
        en: 'Before connecting the surface power station in Stage 3, three parallel multilateral closed-loop branches are constructed, sealed, and pressure-tested at 3–6 km depth inside hot crystalline basalt. Telescoping cemented steel casings permanently isolate shallow freshwater aquifers, verifying 100% leak-free circulation with zero fracking.',
        he: 'לפני חיבור תחנת הכוח העילית בשלב \u20663\u2069, מוקמות, נאטמות ונבדקות בלחץ שלוש זרועות מקבילות בלולאה סגורה בעומק \u20663–6\u2069 ק״מ בבזלת החמה. דיפוני פלדה מבוטנים ורב-שכבתיים מבודדים לצמיתות את אקוויפרי המים המתוקים, ומאמתים סחרור אטום לחלוטין וללא סדיקה הידראולית.'
      }
    },
    {
      image: 'images/lifecycle-3-thermosiphon.jpg',
      title: { en: '3. Thermosiphon Loop & Surface ORC Module', he: '3. תרמוסיפון בלולאה סגורה ומודול \u2066ORC\u2069 עילי' },
      badge: { en: '220+ °C · Closed Primary Loop', he: '\u2066220+ °C\u2069 · מעגל ראשי סגור' },
      pins: [
        { tx: 52.5, ty: 17.5, lx: 52.0, ly: 9.2, side: 'top', label: { en: 'Modular Binary ORC Station & Heat Exchanger', he: 'תחנת \u2066Binary ORC\u2069 מודולרית ומחליף חום' } },
        { tx: 36.5, ty: 44.0, lx: 22.5, ly: 43.0, side: 'left', label: { en: 'Cold Dense Fluid Descent (Left Well)', he: 'ירידת נוזל קר וצפוף (באר שמאלית)' } },
        { tx: 67.2, ty: 40.0, lx: 78.0, ly: 40.0, side: 'right', label: { en: 'Hot Buoyant Ascent (Right Well)', he: 'עליית נוזל חם בציפה (באר ימנית)' } },
        { tx: 55.0, ty: 71.0, lx: 78.0, ly: 72.0, side: 'right', label: { en: '220+ °C Conductive Basalt Heating', he: 'חימום הולכתי בבזלת \u2066220+ °C\u2069' } }
      ],
      desc: {
        en: 'The sealed subsurface loop now connects to the compact modular Binary ORC station on the surface. Cold, dense fluid descends the left well, absorbs 220+ °C conductive basalt heat across all three branches, rises hot up the right well into the surface heat exchanger, and returns cooled to the left wellhead—closing the primary loop with zero water loss.',
        he: 'הלולאה התת-קרקעית האטומה מתחברת כעת למודול ה-\u2066Binary ORC\u2069 הקומפקטי שעל פני הקרקע. נוזל קר וצפוף יורד בבאר השמאלית, סופג חום הולכתי של \u2066220+ °C\u2069 לאורך שלוש הזרועות, עולה חם בבאר הימנית אל מחליף החום העילי, וחוזר מקורר אל ראש הבאר השמאלית — סגירה מלאה של המעגל הראשי ללא אובדן מים.'
      }
    },
    {
      image: 'images/lifecycle-4-orc-zoom.jpg',
      title: { en: '4. Zoom-In: Inside the Binary ORC Station', he: '4. תקריב הנדסי: בתוך תחנת ה-\u2066Binary ORC\u2069' },
      badge: { en: 'Stage 3 Module Zoom-In · 0 Water Loss', he: 'תקריב מודול שלב \u20663\u2069 · \u20660\u2069 אובדן מים' },
      pins: [
        { tx: 23.8, ty: 68.0, lx: 21.0, ly: 88.0, side: 'bottom', label: { en: 'Sealed Primary Wells & Aquifer Seal', he: 'בארות מעגל ראשי ובידוד האקוויפר' } },
        { tx: 36.0, ty: 41.8, lx: 22.0, ly: 14.0, side: 'top', label: { en: 'Primary Geothermal HX → Vaporizer', he: 'מחליף חום ראשי ← מאייד אורגני' } },
        { tx: 60.2, ty: 36.5, lx: 56.0, ly: 9.5, side: 'top', label: { en: 'Radial ORC Turbine & Grid Generator', he: 'טורבינת \u2066ORC\u2069 רדיאלית וגנרטור' } },
        { tx: 78.5, ty: 25.0, lx: 81.5, ly: 13.0, side: 'top', label: { en: 'Zero-Water 2-Fan Air Condenser', he: 'מעבה אוויר (\u20660\u2069 מים) והחזרת נוזל מעובה' } }
      ],
      desc: {
        en: 'An engineering zoom-in inside the surface ORC module from Stage 3: hot fluid from the primary geothermal loop transfers heat into a separate closed Organic Rankine Cycle—vaporizer → radial turbine → synchronous generator → zero-water air condenser → condensate return. Zero steam or water ever leaves either closed loop.',
        he: 'תקריב הנדסי אל תוך מודול ה-\u2066Binary ORC\u2069 העילי משלב \u20663\u2069: הלולאה הגיאותרמית הראשית מעבירה חום אל מעגל \u2066Organic Rankine Cycle\u2069 משני וסגור — מאייד ← טורבינה רדיאלית ← גנרטור סינכרוני ← מעבה מקורר אוויר (\u20660\u2069 מים) ← החזרת נוזל מעובה. אף טיפת מים או קיטור אינה נפלטת מאף אחד משני המעגלים הסגורים.'
      }
    },
    {
      image: 'images/lifecycle-5-delivery.jpg',
      title: { en: '5. 24/7 Clean Delivery (50 yr)', he: '5. אספקה רציפה \u206624/7\u2069 (\u206650\u2069 שנה)' },
      badge: { en: '22 g CO2eq/kWh lifecycle · 50 yr', he: '\u206622 g CO2eq/kWh\u2069 מחזור חיים · \u206650\u2069 שנה' },
      pins: [
        { tx: 29.5, ty: 42.5, lx: 21.5, ly: 15.0, side: 'top', label: { en: 'Closed-Loop Binary ORC Station', he: 'תחנת \u2066Binary ORC\u2069 בלולאה סגורה' } },
        { tx: 33.8, ty: 77.3, lx: 22.0, ly: 82.0, side: 'left', label: { en: '3x Deep Multilateral Basalt Loops', he: '\u20663\u2069 זרועות עומק בבזלת ובידוד אקוויפר' } },
        { tx: 65.5, ty: 24.5, lx: 78.0, ly: 10.5, side: 'top', label: { en: '24/7 AI Data Center (Clean Power)', he: 'מרכז נתונים \u2066AI 24/7\u2069 (חשמל נקי)' } },
        { tx: 66.0, ty: 37.5, lx: 77.5, ly: 82.0, side: 'bottom', label: { en: 'Industrial Heat, Desalination & Eco-District', he: 'חום תעשייתי, התפלה ורובע אקולוגי' } }
      ],
      desc: {
        en: 'Continuous electricity with zero direct operational emissions and direct industrial heat power AI data centers, manufacturing, desalination, and city grids around the clock for 30–50+ years.',
        he: 'חשמל רציף עם אפס פליטות ישירות בתפעול לצד חום תעשייתי ישיר מזינים מרכזי נתונים של \u2066AI\u2069, תעשייה, התפלת מים ורשתות עירוניות מסביב לשעון למשך \u206630–50+\u2069 שנה.'
      }
    }
  ],

  closedLoopSteps: [
    {
      id: 'gyrotron',
      image: 'images/gyrotron-cutaway.jpg',
      title: { en: '1. Surface Gyrotron Source', he: '1. מקור הג׳יירוטרון על פני הקרקע' },
      summary: {
        en: 'A megawatt-class industrial Gyrotron (1.0–1.2 MW, nominal 1.2 MW at 170 GHz) sits safely on the surface, converting grid or site electricity into a continuous 95–170 GHz millimeter-wave beam. Because the energy source stays above ground, there are zero downhole electronics or fragile mechanical bits exposed to extreme basalt heat.',
        he: 'ג׳יירוטרון תעשייתי בהספק \u20661.0–1.2 MW\u2069 (\u20661.2 MW\u2069 נומינלי ב-\u2066170 GHz\u2069) ממוקם בבטחה על פני הקרקע וממיר חשמל לאלומת גלים מילימטריים רציפה \u2066(95–170 GHz)\u2069. מאחר שמקור האנרגיה נשאר מעל הקרקע, אין אלקטרוניקה עדינה או מקדחים מכניים שנשחקים בחום הבזלת העמוקה.'
      },
      metrics: [
        { label: { en: 'Beam power & frequency', he: 'הספק ותדר אלומה' }, value: '1.0–1.2 MW · 95–170 GHz' },
        { label: { en: 'Downhole bit wear', he: 'שחיקת מקדח מכני' }, value: { en: 'Zero (Non-contact)', he: 'אפס (ללא מגע)' } }
      ]
    },
    {
      id: 'waveguide',
      image: 'images/waveguide-transmission.jpg',
      title: { en: '2. Corrugated Waveguide Downhole', he: '2. מוליך גלים מחורץ אל עומק הבאר' },
      summary: {
        en: 'The focused millimeter-wave beam travels straight down the borehole through a low-loss corrugated metallic waveguide—requiring zero rotating drill string. Simultaneously, a high-pressure purge gas stream flows down the waveguide core to clear rock vapor and lift basalt cuttings up the outer annulus while keeping the beam path optically transparent.',
        he: 'האלומה הממוקדת משודרת ישירות לתחתית הבאר דרך מוליך גלים מתכתי מחורץ (גלבו) בהפסדים מזעריים — ללא צורך בצינור קידוח מסתובב. במקביל, זרם גז שטיפה בלחץ גבוה מוזרק מטה דרך ליבת הגלבו, מפנה את אדי הסלע ומעלה את גרגירי הבזלת בטבעת החיצונית \u2066(Annulus)\u2069 אל ציקלון האיסוף — תוך שמירה על נתיב אלומה צלול לחלוטין.'
      },
      metrics: [
        { label: { en: 'Transmission efficiency', he: 'נצילות הולכת גל' }, value: { en: '>90% / km', he: '\u2066>90%\u2069 לק״מ' } },
        { label: { en: 'Mechanical rotation', he: 'סיבוב מכני בבאר' }, value: { en: 'Not required', he: 'לא נדרש' } }
      ]
    },
    {
      id: 'basalt',
      image: 'images/basalt-vaporization.jpg',
      title: { en: '3. Basalt Disintegration & Vitrification', he: '3. פירוק ואידוי הבזלת וזיגוג הדופן' },
      summary: {
        en: 'At the borehole face, the millimeter-wave beam heats dense basalt to 1,500–2,000 °C (~1,800 °C nominal)—rapidly spalling, melting, and vaporizing the hardest crystalline rock. As the beam advances, a thin molten basalt skin cools into a smooth, glass-like vitrified obsidian liner that naturally seals the borehole wall.',
        he: 'בקצה הבאר, אלומת הגל המילימטרי מחממת את סלע הבזלת הצפוף ל-\u20661,500–2,000 °C\u2069 (כ-\u20661,800 °C\u2069 נומינלי) — מפרקת, מתיכה ומאדה גם את הסלע הגבישי הקשה ביותר. תוך כדי התקדמות, שכבה דקה של בזלת מותכת מתקררת לדופן זכוכיתית מזוגגת האוטמת את הבאר באופן טבעי.'
      },
      metrics: [
        { label: { en: 'Rock face temperature', he: 'טמפרטורה בחזית הבזלת' }, value: '1,500–2,000 °C' },
        { label: { en: 'Borehole wall seal', he: 'איטום דופן הבאר' }, value: { en: 'Vitrified basalt glass', he: 'זיגוג בזלת טבעי' } }
      ]
    },
    {
      id: 'closedloop',
      image: 'images/lifecycle-3-thermosiphon.jpg',
      title: { en: '4. Sealed Closed-Loop & 24/7 Power', he: '4. לולאה סגורה והפקת חשמל \u206624/7\u2069' },
      summary: {
        en: 'Once the Gyrotron completes the deep basalt loop (3–6 km commercial target, up to 8 km for superhot formations), clean working fluid circulates permanently inside the sealed subterranean conduit. Natural thermosiphon buoyancy drives heated fluid up to a surface Binary ORC turbine—delivering 90%+ capacity-factor power with zero fracking and zero water loss.',
        he: 'עם השלמת הקידוח בבזלת העמוקה (\u20663–6\u2069 ק״מ ביעד מסחרי, ועד \u20668\u2069 ק״מ בתצורות סופר-חמות), נוזל עבודה נקי מסתחרר בקביעות בלולאה הסגורה. אפקט התרמוסיפון מניע את הנוזל החם אל טורבינת \u2066Binary ORC\u2069 על פני הקרקע — להפקת חשמל רציף במקדם ניצולת של מעל \u206690%\u2069, ללא סדיקה הידראולית וללא אובדן מים.'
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
        he: 'בשיטות \u2066EGS\u2069 מסורתיות מזריקים מים בלחץ גבוה ישירות לתוך סדקים בסלע, מה שעלול לשנות מאמצים בהעתקים גיאולוגיים. ב-\u2066Deep Energy\u2069 הלולאה אטומה לחלוטין: אף טיפת נוזל אינה מוזרקת לסלע הסובב, ולכן אין סדיקה הידראולית ואין בניית לחץ בהעתקים.'
      }
    },
    {
      q: {
        en: 'How does the cost of electricity compare to natural gas, solar, and nuclear?',
        he: 'איך עלות הפקת החשמל משתווה לגז טבעי, סולארי וגרעין?'
      },
      a: {
        en: 'At commercial scale, Closed-Loop Geothermal targets an LCOE of $55–$80/MWh with zero fuel exposure. While raw daytime Solar PV can be cheaper ($29–$68/MWh), firming solar with batteries for 24/7 delivery rises to $115–$165/MWh. Geothermal competes directly with Natural Gas CCGT ($45–$108/MWh) without carbon risk, and deploys in 2–3 years versus 10–15 years for new nuclear ($142–$222/MWh).',
        he: 'בקנה מידה מסחרי, גיאותרמית בלולאה סגורה מכוונת לעלות \u2066LCOE\u2069 של \u2066$55–$80/MWh\u2069 ללא חשיפה למחירי דלק. אמנם סולארי בשעות היום זול יותר \u2066($29–$68/MWh)\u2069, אך הבטחת אספקה רציפה \u206624/7\u2069 עם סוללות מקפיצה אותו ל-\u2066$115–$165/MWh\u2069. גיאותרמית מתחרה ישירות בגז טבעי \u2066($45–$108/MWh)\u2069 ללא סיכון פחמן, ומוקמת תוך \u20662–3\u2069 שנים לעומת \u206610–15\u2069 שנה בגרעין \u2066($142–$222/MWh)\u2069.'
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
        he: 'כיצד טורבינת ה-\u2066Binary ORC\u2069 מפיקה חשמל ללא ענני קיטור וללא אידוי מים?'
      },
      a: {
        en: 'In a Binary Organic Rankine Cycle (ORC), the deep geothermal fluid never flashes to open steam. It transfers heat across a sealed shell-and-tube exchanger to a secondary low-boiling-point organic fluid, which spins the turbine and is then re-condensed in an air-cooled finned bank—resulting in zero water evaporation and zero direct operational emissions.',
        he: 'במחזור \u2066Binary ORC\u2069 הנוזל הגיאותרמי העמוק אינו מתאדה לאוויר הפתוח. הוא מעביר חום דרך מחליף חום אטום לנוזל אורגני משני בעל נקודת רתיחה נמוכה, המסובב את הטורבינה ומתעבה מחדש במעבה מקורר אוויר — אפס אידוי מים ואפס פליטות ישירות בתפעול.'
      }
    },
    {
      q: {
        en: 'How many years can a single Closed-Loop Geothermal well produce stable power?',
        he: 'לכמה שנים באר גיאותרמית בלולאה סגורה מסוגלת להפיק חשמל יציב?'
      },
      a: {
        en: 'Closed-loop multilateral wellfields are engineered for 30 to 50+ years of continuous operation. Because heat is drawn conductively from millions of cubic meters of surrounding rock—and because there is zero brine corrosion or mineral scaling inside the sealed loop—output remains predictable over decades.',
        he: 'שדות לולאה סגורה רב-זרועיים מתוכננים ל-\u206630\u2069 עד \u206650+\u2069 שנות פעילות רציפה. מאחר שהחום נאסף בהולכה ממיליוני מטרים מעוקבים של סלע סובב — וללא קורוזיית תמלחות או אבנית בתוך הצנרת האטומה — התפוקה נשארת יציבה וצפויה לאורך עשורים.'
      }
    }
  ],

  articles: [
    {
      id: 'datacenter',
      category: 'grid',
      categoryLabel: { en: 'Grid & Scale', he: 'רשת וקנה מידה' },
      image: 'images/insight-datacenter.jpg',
      author: { en: 'Dr. Maya Ben-David', he: 'ד״ר מאיה בן-דוד' },
      date: { en: 'Q4 2026', he: '\u2066Q4 2026\u2069' },
      readTime: { en: '2 min brief', he: 'סקירה · \u20662\u2069 דק׳' },
      title: {
        en: 'Why AI Data Centers Are Turning to 24/7 Closed-Loop Geothermal Baseload',
        he: 'למה מרכזי נתונים של \u2066AI\u2069 עוברים לאנרגיית בסיס גיאותרמית בלולאה סגורה \u206624/7\u2069'
      },
      excerpt: {
        en: 'Hyperscale AI clusters draw 100–500 MW continuously. Closed-loop geothermal pairs directly with compute campuses for hourly carbon-free matching.',
        he: 'אשכולות \u2066AI\u2069 צורכים \u2066100–500\u2069 מגה-וואט ברציפות. גיאותרמית בלולאה סגורה מספקת התאמה שעתית נקייה ישירות לצד חוות השרתים.'
      },
      paragraphs: {
        en: [
          'Hyperscale AI training clusters draw 100 to 500 megawatts continuously around the clock. Unlike residential demand, compute loads cannot pause when clouds pass over a solar array or when evening wind speeds drop.',
          'Hourly carbon-free energy matching has pushed hyperscalers toward firm renewable generation. Closed-loop geothermal delivers a 90 to 95 percent capacity factor directly behind the meter or via regional transmission, cutting the need for oversized lithium-ion battery banks.',
          'Because closed-loop systems require neither volcanic geology nor hydraulic stimulation, clean baseload generation can be sited near fiber backbones and substation corridors in under three years.'
        ],
        he: [
          'אשכולות אימון \u2066AI\u2069 בקנה מידה ענק צורכים בין \u2066100\u2069 ל-\u2066500\u2069 מגה-וואט ברציפות מסביב לשעון. בניגוד לצריכה ביתית, עומסי מחשוב אינם יכולים להיעצר כשעננים חולפים מעל שדה סולארי או כשהרוח נחלשת בערב.',
          'הדרישה להתאמה שעתית של חשמל נקי \u2066(24/7 CFE)\u2069 דוחפת את ענקיות הטכנולוגיה לאנרגיה מתחדשת יציבה. גיאותרמית בלולאה סגורה מספקת מקדם ניצולת של \u206690%\u2069 עד \u206695%\u2069 ישירות באתר או דרך רשת ההולכה, וחוסכת מערכי סוללות ענקיים.',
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
      date: { en: 'Q3 2026', he: '\u2066Q3 2026\u2069' },
      readTime: { en: '2 min brief', he: 'סקירה · \u20662\u2069 דק׳' },
      title: {
        en: 'True 24/7 LCOE: Geothermal vs. Natural Gas, Oil, Solar+Storage, and Nuclear',
        he: 'עלות אמת ל-\u206624/7\u2069: גיאותרמית מול גז טבעי, נפט, סולארי+אגירה וגרעין'
      },
      excerpt: {
        en: 'Comparing raw LCOE misses the hidden cost of firming intermittent power. On a 24/7 delivered basis, geothermal outperforms both fossil peakers and battery-firmed solar.',
        he: 'השוואת \u2066LCOE\u2069 גולמי מתעלמת מעלות הייצוב של אנרגיות תנודתיות. בחישוב אספקה רציפה \u206624/7\u2069, גיאותרמית מנצחת הן פוסיליים והן סולארי עם אגירה.'
      },
      paragraphs: {
        en: [
          'Headline Levelized Cost of Electricity (LCOE) figures often compare intermittent daytime generation directly against 24/7 baseload plants. When grid operators price true firm delivery, solar PV jumps from roughly $48/MWh to $115–$165/MWh once overbuild and multi-hour battery storage are included.',
          'Against fossil fuels, closed-loop geothermal eliminates lifetime commodity risk over 30+ years. Natural gas CCGT plants face fuel volatility and rising carbon pricing, while oil and diesel peakers remain among the most expensive power sources on earth at $150–$220/MWh.',
          'Compared to new-build nuclear ($142–$222/MWh and 10–15 year schedules), modular closed-loop geothermal fields scale in 10 to 50 MW increments with predictable capital expenditure.'
        ],
        he: [
          'נתוני \u2066LCOE\u2069 מוצהרים משווים לעיתים קרובות ייצור שעות-יום תנודתי ישירות מול תחנות בסיס של \u206624/7\u2069. כשמתמחרים אספקה רציפה אמיתית, עלות הסולארי קופצת מכ-\u2066$48/MWh\u2069 לטווח של \u2066$115–$165/MWh\u2069 ברגע שמשקללים בניית יתר ואגירת סוללות.',
          'מול דלקים פוסיליים, לולאה סגורה מבטלת לחלוטין את סיכון מחיר הדלק לאורך \u206630+\u2069 שנה. תחנות גז חשופות לתנודתיות ולמיסוי פחמן, בעוד תחנות נפט ודיזל הן מהיקרות בעולם \u2066($150–$220/MWh)\u2069.',
          'מול גרעין חדש (\u2066$142–$222/MWh\u2069 ו-\u206610–15\u2069 שנות הקמה), שדות גיאותרמיים מודולריים בלולאה סגורה גדלים במדרגות של \u206610\u2069 עד \u206650 MW\u2069 בהשקעה הונית צפויה ומהירה.'
        ]
      }
    },
    {
      id: 'closedloop',
      category: 'drilling',
      categoryLabel: { en: 'Drilling & ORC', he: 'קידוח ו-\u2066ORC\u2069' },
      image: 'images/insight-closedloop.jpg',
      author: { en: 'Noa Levinson', he: 'נועה לוינסון' },
      date: { en: 'Q3 2026', he: '\u2066Q3 2026\u2069' },
      readTime: { en: '2 min brief', he: 'סקירה · \u20662\u2069 דק׳' },
      title: {
        en: 'Closed-Loop vs. EGS: Why Sealed Subsurface Radiators Unlock Global Scale',
        he: 'לולאה סגורה מול \u2066EGS\u2069: למה מחליפי חום אטומים פותחים פריסה גלובלית'
      },
      excerpt: {
        en: 'Eliminating hydraulic stimulation removes induced seismicity, brine scaling, and aquifer risk while harnessing the natural thermosiphon effect.',
        he: 'ביטול הסדיקה ההידראולית מסיר סיכוני סיסמיות, אבנית תמלחות וזיהום מי תהום — תוך ניצול אפקט התרמוסיפון הטבעי.'
      },
      paragraphs: {
        en: [
          'Next-generation geothermal divides into two architectures: Enhanced Geothermal Systems (EGS), which pump water through artificially fractured rock, and Closed-Loop Geothermal (AGS), which circulates working fluid inside sealed deep-earth multilateral pipes.',
          'Closed-loop systems act as a giant subterranean heat exchanger. Because fluid never touches the formation directly, operators avoid mineral scaling, fluid loss, and induced seismicity, dramatically simplifying environmental permitting near population centers.',
          'Replacing legacy mechanical PDC bits and fragile downhole electronics with surface-mounted megawatt Gyrotron millimeter-wave drilling eliminates hard-rock bit wear—driving deep basalt closed-loop economics into mainstream utility baseload.'
        ],
        he: [
          'הדור הבא של הגיאותרמיה נחלק לשתי ארכיטקטורות: \u2066EGS\u2069 המזרימה מים דרך סדקים מלאכותיים בסלע, ולולאה סגורה \u2066(AGS)\u2069 המסחררת נוזל עבודה בתוך צנרת תת-קרקעית אטומה ורב-זרועית.',
          'מערכת לולאה סגורה מתפקדת כמחליף חום תת-קרקעי ענק. מכיוון שהנוזל לעולם אינו נוגע ישירות בסלע, נמנעות תופעות של אבנית מינרלית, אובדן מים וסיסמיות מושרית — מה שמקצר דרמטית הליכי רישוי סביבתיים בסמוך לערים.',
          'החלפת מקדחי ה-\u2066PDC\u2069 המכניים המסורתיים והאלקטרוניקה הרגישה בעומק הבאר בקידוח ג׳יירוטרון בגלים מילימטריים המוצב על פני הקרקע מבטלת את שחיקת המקדח בבזלת קשה — ומביאה את כלכלת הלולאה הסגורה לתחרותיות מלאה כבסיס רשת.'
        ]
      }
    },
    {
      id: 'egs',
      category: 'drilling',
      categoryLabel: { en: 'Drilling & ORC', he: 'קידוח ו-\u2066ORC\u2069' },
      image: 'images/insight-egs.jpg',
      author: { en: 'Omer Haddad', he: 'עומר חדד' },
      date: { en: 'Q2 2026', he: '\u2066Q2 2026\u2069' },
      readTime: { en: '2 min brief', he: 'סקירה · \u20662\u2069 דק׳' },
      title: {
        en: 'Contactless Gyrotron Drilling: Cutting Deep Hard-Rock Well Costs by Over 50%',
        he: 'קידוח ג׳יירוטרון ללא מגע: כך חותכים ביותר מ-\u206650%\u2069 את עלויות הקידוח בסלע קשה'
      },
      excerpt: {
        en: 'Replacing legacy mechanical PDC drill bits and downhole electronics with a surface 170 GHz Gyrotron millimeter-wave beam eliminates hard-rock bit wear and reshapes deep geothermal economics.',
        he: 'החלפת מקדחי ה-\u2066PDC\u2069 המכניים המסורתיים והאלקטרוניקה שבעומק הבאר בג׳יירוטרון \u2066170 GHz\u2069 על פני הקרקע מבטלת את שחיקת המקדח ומשנה מן היסוד את כלכלת הגיאותרמיה העמוקה.'
      },
      paragraphs: {
        en: [
          'Drilling accounts for roughly half of a deep geothermal project\'s capital cost. In dense crystalline basalt and granite at 3–6 km depth, legacy mechanical roller-cone and PDC drill bits wear down rapidly, triggering costly pipe trips and stalling penetration rates.',
          'Deep Energy replaces mechanical rock grinding with a surface-mounted 1.0–1.2 MW, 170 GHz Gyrotron that guides a millimeter-wave beam down a corrugated waveguide—melting and vaporizing basalt at 1,500–2,000 °C with zero downhole electronics or fragile rotating bits exposed to extreme heat.',
          'Because the beam vitrifies the borehole wall while purge gas lifts rock cuttings cleanly up the annulus, non-contact Gyrotron drilling removes bit-wear trips and sets up repeatable multi-well pad economics that cut deep hard-rock well costs by over 50 percent.'
        ],
        he: [
          'הקידוח מהווה כמחצית מההשקעה ההונית בפרויקט גיאותרמי עמוק. בבזלת ובגרניט גבישי צפוף בעומק \u20663–6\u2069 ק״מ, מקדחים מכניים מסורתיים (כולל מקדחי \u2066PDC\u2069) נשחקים במהירות, מאלצים שליפות צנרת יקרות ומאטים דרמטית את קצב החדירה.',
          '\u2066Deep Energy\u2069 מחליפה את הטחינה המכנית בג׳יירוטרון עילי בהספק \u20661.0–1.2 MW\u2069 ובתדר \u2066170 GHz\u2069 המשדר אלומת גלים מילימטריים דרך מוליך גלים מחורץ — ומאדה סלע בזלת ב-\u20661,500–2,000 °C\u2069 ללא אלקטרוניקה תת-קרקעית וללא מקדח מסתובב הנשחק בחום.',
          'מאחר שהאלומה מזגגת את דופן הבאר תוך שגז שטיפה מפנה את גרגירי הבזלת בטבעת החיצונית, קידוח ג׳יירוטרון ללא מגע מבטל עצירות להחלפת מקדחים ופותח קידוח סדרתי החותך את עלויות הקידוח בסלע קשה ביותר מ-\u206650%\u2069.'
        ]
      }
    },
    {
      id: 'orc',
      category: 'drilling',
      categoryLabel: { en: 'Drilling & ORC', he: 'קידוח ו-\u2066ORC\u2069' },
      image: 'images/orc-plant-cutaway.jpg',
      author: { en: 'Dr. Yonatan Shalev', he: 'ד״ר יונתן שלו' },
      date: { en: 'Q2 2026', he: '\u2066Q2 2026\u2069' },
      readTime: { en: '2 min brief', he: 'סקירה · \u20662\u2069 דק׳' },
      title: {
        en: 'Inside the Binary ORC Turbine: Turning 180 °C Deep Basalt Into Silent 24/7 Power',
        he: 'בתוך טורבינת ה-\u2066Binary ORC\u2069: כך הופכים בזלת ב-\u2066180 °C\u2069 לחשמל שקט \u206624/7\u2069'
      },
      excerpt: {
        en: 'Why air-cooled Organic Rankine Cycle plants achieve 92% availability with zero water consumption and zero direct operational emissions.',
        he: 'כיצד תחנות \u2066Organic Rankine Cycle\u2069 מקוררות אוויר משיגות זמינות של \u206692%\u2069 באפס צריכת מים ואפס פליטות ישירות בתפעול.'
      },
      paragraphs: {
        en: [
          'Traditional steam turbines require temperatures well above 250 °C and open-loop geothermal brines that vent non-condensable gases. Binary Organic Rankine Cycle (ORC) plants completely decouple the subsurface loop from the power turbine.',
          'By circulating a secondary organic working fluid with a low boiling point, a Binary ORC unit efficiently converts moderate-to-high rock temperatures (140–280 °C) into continuous utility-grade electricity.',
          'Air-cooled finned condensers close the surface loop completely—allowing Deep Energy to deploy silent, modular power stations in arid desert regions and next to hyperscale data centers without consuming local water.'
        ],
        he: [
          'טורבינות קיטור מסורתיות דורשות טמפרטורות גבוהות מ-\u2066250 °C\u2069 ותמלחות פתוחות הפולטות גזים. תחנות \u2066Binary ORC\u2069 מפרידות לחלוטין בין הלולאה התת-קרקעית לבין טורבינת החשמל.',
          'באמצעות נוזל עבודה אורגני משני בעל נקודת רתיחה נמוכה, יחידת \u2066Binary ORC\u2069 ממירה ביעילות חום סלע בטווח \u2066140–280 °C\u2069 לחשמל רשת רציף.',
          'מעבים מקוררי אוויר סוגרים את המעגל העילי לחלוטין — ומאפשרים ל-\u2066Deep Energy\u2069 לפרוס תחנות כוח שקטות ומודולריות גם באזורים מדבריים יבשים ובסמוך לחוות שרתים ללא צריכת מים.'
        ]
      }
    },
    {
      id: 'globalcrust',
      category: 'grid',
      categoryLabel: { en: 'Grid & Scale', he: 'רשת וקנה מידה' },
      image: 'images/crust-layers-cutaway.jpg',
      author: { en: 'Dr. Maya Ben-David', he: 'ד״ר מאיה בן-דוד' },
      date: { en: 'Q1 2026', he: '\u2066Q1 2026\u2069' },
      readTime: { en: '2 min brief', he: 'סקירה · \u20662\u2069 דק׳' },
      title: {
        en: 'The 50,000x Energy Reservoir Beneath Our Feet: Mapping Deep Basalt Potential',
        he: 'מאגר האנרגיה של פי \u206650,000\u2069 מתחת לרגלינו: מיפוי פוטנציאל הבזלת העמוקה'
      },
      excerpt: {
        en: 'Once drilling breaks free from mechanical bit limits via millimeter-wave Gyrotrons, geothermal stops being a volcanic niche and becomes a global baseload resource.',
        he: 'ברגע שהקידוח משתחרר ממגבלת המקדח המכני בעזרת ג׳יירוטרון, הגיאותרמיה מפסיקה להיות נישה געשית והופכת למשאב בסיס עולמי.'
      },
      paragraphs: {
        en: [
          'For a century, geothermal energy was confined to rare tectonic hotspots like Iceland, Kenya, and Northern California—representing less than 2 percent of the Earth\'s landmass.',
          'Yet deep crystalline basalt and granite rock exist beneath every continent. Reaching 3 to 6 kilometers commercially (and up to 8 kilometers in superhot formations) unlocks 150 to 350+ °C heat virtually anywhere, whereas conventional rotary drill bits suffer exponential cost escalation in ultra-hard rock.',
          'Non-contact Gyrotron millimeter-wave drilling removes mechanical wear from the equation—opening a continuous, sovereign, carbon-free energy supply directly beneath major population and industrial centers.'
        ],
        he: [
          'במשך מאה שנה הייתה האנרגיה הגיאותרמית מוגבלת לנקודות חמות געשיות נדירות כמו איסלנד, קניה וקליפורניה — פחות מ-\u20662%\u2069 משטח היבשה.',
          'אך שכבות בזלת וגרניט גבישי עמוקות קיימות מתחת לכל יבשת. הגעה מסחרית לעומק \u20663–6\u2069 ק״מ (ועד \u20668\u2069 ק״מ בתצורות סופר-חמות) פותחת טמפרטורות של \u2066150\u2069 עד \u2066350+ °C\u2069 כמעט בכל מקום, בעוד שמקדחים מכניים סובלים מעליית עלויות אקספוננציאלית בסלע קשה.',
          'קידוח ג׳יירוטרון ללא מגע מסיר את השחיקה המכנית מהמשוואה — ופותח אספקת אנרגיה עצמאית, רציפה ונקייה ישירות מתחת למרכזי אוכלוסייה ותעשייה.'
        ]
      }
    }
  ],

  i18n: {
    en: {
      'nav.skip': 'Skip to main content',
      'nav.home': 'Home',
      'nav.technology': 'Technology',
      'nav.applications': 'Applications',
      'nav.about': 'About',
      'nav.insights': 'Insights',
      'nav.cta': 'Talk to us',
      'hero.title': 'Clean, Reliable, Affordable Power Everywhere.',
      'hero.subtitle': '100% clean power with zero direct operational emissions, 24/7 firm reliability, and competitive cost—via Gyrotron basalt drilling and sealed closed-loop geothermal wells. Zero fuel, zero fracking, independent of weather.',
      'hero.secondaryCta': 'See how it works ↓',
      'hero.m1.val': '100%',
      'hero.m1.label': 'Clean · Zero operational emissions',
      'hero.m2.val': '24/7',
      'hero.m2.label': 'Firm & reliable · 92% availability',
      'hero.m3.val': '$55–$80',
      'hero.m3.label': 'Competitive cost per MWh',
      'why.title': 'Energy Independence Everywhere: Lower Cost, Higher Reliability, 100% Clean.',
      'why.p1': 'Closed-loop geothermal beats fossil fuels on their own turf: lower cost, stronger 24/7 reliability, and 100% clean power with zero direct operational emissions. No gas pipelines, no supply-chain dependency, and no geopolitical risk.',
      'why.p2': 'While solar and wind depend on weather and costly storage, the upper 10 kilometers of the Earth\'s crust store over 50,000 times more energy than all known oil and gas reserves combined. Deep Energy turns the heat beneath our feet into complete energy independence—anywhere.',
      'why.c1.kicker': 'Fossil Fuels',
      'why.c1.title': 'Natural Gas, Oil & Coal',
      'why.c1.b1': 'High CO2 & air pollutants · fails ESG',
      'why.c1.b2': 'Supply-chain, import & geopolitical risk',
      'why.c1.b3': 'Volatile fuel & carbon pricing',
      'why.c2.kicker': 'Weather-Dependent Renewables',
      'why.c2.title': 'Solar PV & Wind',
      'why.c2.b1': 'Clean during sun or wind',
      'why.c2.b2': 'Weather-dependent · 25–38% CF',
      'why.c2.b3': 'Costly for 24/7 due to massive storage',
      'why.c3.kicker': 'Deep Energy · Energy Independence',
      'why.c3.title': '24/7 Geothermal Everywhere',
      'why.c3.b1': '100% clean · zero direct emissions & fracking',
      'why.c3.b2': 'More reliable than fossils · 92% 24/7 availability',
      'why.c3.b3': 'Competitive $55–$80/MWh · zero supply-chain risk',
      'techband.title': 'Gyrotron millimeter-wave drilling. Sealed closed-loop power.',
      'techband.p': 'Instead of grinding mechanical bits against dense basalt, Deep Energy fires a focused millimeter-wave beam from a surface Gyrotron down a corrugated waveguide—vaporizing basalt cleanly and vitrifying the wall for a permanent closed-loop well.',
      'techband.cta': '→ Inspect Gyrotron & drilling anatomy',
      'steps.title': 'How Gyrotron Basalt Drilling & Closed-Loop Power Work',
      'steps.lead': 'Step through all four hardware stages—from the surface Gyrotron beam generator to basalt vaporization and 24/7 closed-loop extraction.',
      'explorer.title': 'Subsurface Thermal Depth Explorer',
      'explorer.lead': 'Inspect how drilling depth and local geothermal gradient determine bottom-hole temperature, thermodynamic cycle, and continuous net output of a closed-loop doublet.',
      'explorer.depth': 'Target drilling depth',
      'explorer.grad.legend': 'Basin thermal gradient',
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
      'apps.cta': '→ View all applications',
      'apps.1.title': 'AI & Hyperscale Data Centers',
      'apps.1.p': 'Continuous 100+ MW carbon-free power delivered behind the meter or via dedicated PPA, eliminating battery overbuild and enabling thermal absorption cooling.',
      'apps.2.title': 'Industrial Heat & Desalination',
      'apps.2.p': 'Direct 120–220 °C zero-combustion thermal energy for chemical processing, food manufacturing, district heating, and thermal desalination.',
      'apps.3.title': 'Grid-Scale Firm Baseload',
      'apps.3.p': '90%+ capacity factor with rotating turbine inertia that stabilizes grid frequency and ramps flexibly to balance midday solar surpluses.',
      'physics.title': 'How we see the Earth beneath us',
      'physics.p1': 'Beneath every city and industrial corridor lies a continuous thermal engine driven by primordial planetary heat and natural radiogenic decay. Continental rock temperatures climb 25 to 30 °C per kilometer on average, and 50 to 80 °C per kilometer in high-heat-flow basins.',
      'physics.p2': 'At 3 to 6 kilometers depth (and up to 8 km in superhot formations), rock reaches 150 to 300+ °C. Circulating working fluid through a sealed closed loop and Binary Organic Rankine Cycle (ORC) turbine converts that heat into silent electricity for 30+ years with lifecycle emissions near 22 g CO2eq/kWh.',
      'faq.title': 'Engineering Questions, Answered',
      'pano.title': 'Panoramic 2.5D Geothermal Lifecycle',
      'pano.lead': 'Glide smoothly from left to right across one continuous animated geothermal world—from Gyrotron basalt drilling on the left to 24/7 clean power delivery on the right.',
      'pano.play': '▶ Guided Tour',
      'pano.pause': '⏸ Pause Tour',
      'pano.pan': 'World Pan (L → R)',
      'pano.next': 'Next Stage →',
      'pano.hideLabels': 'Hide Labels',
      'pano.showLabels': 'Show Labels',
      'orc.title': 'Inside the Binary ORC Surface Plant',
      'orc.lead': 'Select any numbered subsystem to trace how sealed subsurface heat becomes electricity 24/7 with zero direct operational emissions and zero water loss.',
      'insights.title': 'Geothermal Insights',
      'insights.cta': '→ Explore full library',
      'footer.tagline': 'Closed-loop firm geothermal power',
      'footer.rights': '© 2026 Deep Energy',
      'footer.lcoe': 'LCOE Comparison',
      'footer.contact': 'Direct engineering inquiry',
      'contact.title': 'Start a conversation',
      'contact.desc': 'Partner with Deep Energy on 24/7 geothermal power purchase agreements, industrial process heat, or subsurface site evaluation.',
      'contact.name': 'Full name',
      'contact.email': 'Work email',
      'contact.org': 'Organization',
      'contact.scope': 'Project scope',
      'contact.submit': 'Send inquiry',
      'aria.brandHome': 'Deep Energy home',
      'aria.primaryNav': 'Primary navigation',
      'aria.toggleMenu': 'Toggle navigation menu',
      'aria.heroMetrics': 'Key system metrics',
      'aria.panoStages': 'Panoramic lifecycle stages',
      'aria.panoLegend': 'Stage callouts',
      'aria.processTabs': 'Closed-loop process stages',
      'aria.subsurfaceSvg': 'Closed-loop subsurface cross-section diagram',
      'aria.compTabs': 'Energy comparison metrics',
      'aria.interlude': 'Geothermal facility on dark basalt plateau',
      'aria.closeArticle': 'Close article',
      'aria.closeContact': 'Close contact dialog',
      'aria.g3dStage': 'Gyrotron physics stage',
      'aria.g3dCanvas': 'Interactive 3D 170 GHz Gyrotron Physics Simulation',
      'aria.g3dBunch': 'Live cross-section animation from random electron orbits to cyclotron resonance and coherent phase bunching',
      'aria.g3dRes': 'Live cyclotron resonance peak curve showing output power versus magnetic field',
      'aria.insightsFilter': 'Filter insights by topic',
      'alt.hero': 'Minimalist closed-loop geothermal power station at twilight on a volcanic basalt ridge',
      'alt.techBand': 'Precision steel geothermal wellhead and concentric closed-loop casing assembly',
      'alt.interlude': 'Aerial twilight view of a low-profile geothermal station on a dark basalt plateau',
      'alt.gyrotronCutaway': 'Technical isometric cutaway of Deep Energy high-power Gyrotron millimeter-wave source',
      'alt.orcCutaway': 'Technical isometric cutaway of Deep Energy closed-loop Binary ORC geothermal power plant'
    },
    he: {
      'nav.skip': 'דלג לתוכן הראשי',
      'nav.home': 'בית',
      'nav.technology': 'טכנולוגיה',
      'nav.applications': 'יישומים',
      'nav.about': 'אודות',
      'nav.insights': 'מאמרים',
      'nav.cta': 'דברו איתנו',
      'hero.title': 'חשמל נקי, יציב וזול בכל מקום.',
      'hero.subtitle': '\u2066100%\u2069 אנרגיה נקייה עם אפס פליטות ישירות בתפעול, אמינה ויציבה \u206624/7\u2069 ובעלות תחרותית — באמצעות קידוח ג׳יירוטרון בבזלת ולולאה גיאותרמית סגורה. בלי דלק, בלי סדיקה הידראולית ובלי תלות במזג האוויר.',
      'hero.secondaryCta': 'ראו איך זה עובד ↓',
      'hero.m1.val': '100%',
      'hero.m1.label': 'נקי · אפס פליטות ישירות בתפעול',
      'hero.m2.val': '24/7',
      'hero.m2.label': 'יציב ואמין · \u206692%\u2069 זמינות',
      'hero.m3.val': '$55–$80',
      'hero.m3.label': 'עלות תחרותית ל-\u2066MWh\u2069',
      'why.title': 'עצמאות אנרגטית בכל מקום: יותר זול, יותר יציב ו-\u2066100%\u2069 נקי.',
      'why.p1': 'אנרגיה גיאותרמית בלולאה סגורה מנצחת דלקים פוסיליים במגרש שלהם: היא זולה יותר, יציבה ואמינה יותר \u206624/7\u2069, ונקייה ב-\u2066100%\u2069 עם אפס פליטות ישירות בתפעול. בלי צינורות גז, בלי תלות בשרשראות אספקה ובלי סיכונים גיאופוליטיים.',
      'why.p2': 'בעוד שסולארי ורוח תלויים במזג האוויר ובאגירה יקרה, \u206610\u2069 הקילומטרים העליונים של קרום כדור הארץ אוגרים מעל פי \u206650,000\u2069 יותר אנרגיה מכל מאגרי הנפט והגז בעולם. \u2066Deep Energy\u2069 הופכת את החום שמתחת לרגלינו לעצמאות אנרגטית מלאה — בכל מקום.',
      'why.c1.kicker': 'דלקים פוסיליים',
      'why.c1.title': 'גז טבעי, נפט ופחם',
      'why.c1.b1': 'פליטות מזהמים ו-\u2066CO2\u2069 גבוהות · נכשל ב-\u2066ESG\u2069',
      'why.c1.b2': 'תלות בשרשראות אספקה, ייבוא וגיאופוליטיקה',
      'why.c1.b3': 'מחיר דלק תנודתי וחשיפה למיסוי פחמן',
      'why.c2.kicker': 'מתחדשות תלויות מזג אוויר',
      'why.c2.title': 'סולארי ורוח',
      'why.c2.b1': 'נקי בזמן שמש או רוח',
      'why.c2.b2': 'לא יציב · תלות במזג אוויר (\u206625–38%\u2069 ניצולת)',
      'why.c2.b3': 'יקר מאוד ל-\u206624/7\u2069 בגלל מערכי אגירה ענקיים',
      'why.c3.kicker': '\u2066Deep Energy\u2069 · עצמאות אנרגטית',
      'why.c3.title': 'גיאותרמיה \u206624/7\u2069 בכל מקום',
      'why.c3.b1': '\u2066100%\u2069 נקי · אפס פליטות ישירות וסדיקה',
      'why.c3.b2': 'יציב ואמין יותר מפוסיליים · \u206692%\u2069 זמינות \u206624/7\u2069',
      'why.c3.b3': 'זול ותחרותי \u2066($55–$80/MWh)\u2069 · אפס תלות בשרשראות אספקה',
      'techband.title': 'קידוח ג׳יירוטרון בגלים מילימטריים. חשמל בלולאה סגורה.',
      'techband.p': 'במקום לשחוק מקדחים מכניים מול בזלת קשה, \u2066Deep Energy\u2069 משדרת אלומת גלים מילימטריים מג׳יירוטרון על פני הקרקע דרך מוליך גלים — מפרקת ומאדה את הבזלת ומזגגת את הדופן לבאר בלולאה סגורה.',
      'techband.cta': '← לאנטומיית הג׳יירוטרון וטכנולוגיית הקידוח',
      'steps.title': 'איך פועל קידוח הג׳יירוטרון בבזלת והלולאה הסגורה',
      'steps.lead': 'עברו בין ארבעת שלבי החומרה — ממקור הג׳יירוטרון על פני הקרקע, דרך מוליך הגלים ופירוק הבזלת ועד הפקת חשמל \u206624/7\u2069 בלולאה סגורה.',
      'explorer.title': 'סימולטור עומק תרמי תת-קרקעי',
      'explorer.lead': 'בדקו בזמן אמת כיצד עומק הקידוח והגרדיאנט הגיאותרמי קובעים את הטמפרטורה, סוג מחזור הטורבינה וההספק החשמלי הרציף של באר בלולאה סגורה.',
      'explorer.depth': 'עומק קידוח יעד',
      'explorer.grad.legend': 'גרדיאנט תרמי באגן',
      'explorer.grad.30': 'קרום סטנדרטי \u2066(30 °C/km)\u2069',
      'explorer.grad.50': 'אגן חם \u2066(50 °C/km)\u2069',
      'explorer.grad.70': 'אזור בקע \u2066(70 °C/km)\u2069',
      'explorer.out.temp': 'טמפרטורה בקרקעית הבאר',
      'explorer.out.cycle': 'מחזור המרה תרמודינמי',
      'explorer.out.mw': 'הספק לולאה סגורה',
      'explorer.out.gwh': 'ייצור שנתי רציף',
      'comp.title': 'עלות הפקת חשמל וביצועים: גיאותרמית מול פוסיליים ומתחדשות',
      'comp.lead': 'השוואה ישירה של באר גיאותרמית בלולאה סגורה מול גז טבעי, נפט, פחם, סולארי פוטו-וולטאי, סולארי+אגירה, רוח וגרעין — בעלות, רציפות, שטח קרקע ופליטות.',
      'comp.tab.lcoe': 'עלות הפקה \u2066($/MWh)\u2069',
      'comp.tab.firm': 'עלות רציפה \u206624/7 ($/MWh)\u2069',
      'comp.tab.cf': 'מקדם ניצולת \u2066(%)\u2069',
      'comp.tab.emissions': 'פליטות \u2066CO2 (g/kWh)\u2069',
      'comp.tab.land': 'שטח ל-\u2066100 MW\u2069 (קמ״ר)',
      'comp.legend.geo': 'גיאותרמית בלולאה סגורה',
      'comp.legend.clean': 'מקורות נקיים אחרים',
      'comp.legend.fossil': 'דלקים פוסיליים',
      'comp.source': 'נתוני ייחוס מעובדים מתוך \u2066Lazard LCOE+\u2069, \u2066NREL ATB\u2069 ומקדמי פליטות מחזור חיים של ה-\u2066IPCC\u2069.',
      'apps.title': 'היכן אנרגיה גיאותרמית רציפה מנצחת',
      'apps.cta': '← לכל היישומים והשווקים',
      'apps.1.title': 'מרכזי נתונים של \u2066AI\u2069 ו-\u2066Hyperscale\u2069',
      'apps.1.p': 'חשמל נקי ורציף מעל \u2066100 MW\u2069 ישירות באתר או בהסכם \u2066PPA\u2069 ייעודי, תוך חיסכון במערכי סוללות ענקיים ואפשרות לקירור ספיגה תרמי.',
      'apps.2.title': 'חום תעשייתי והתפלת מים',
      'apps.2.p': 'אספקה ישירה של חום נקי ב-\u2066120–220 °C\u2069 לתעשייה כימית, מזון, חימום עירוני והתפלת מים תרמית ללא שריפת דלק.',
      'apps.3.title': 'אנרגיית בסיס וייצוב רשת החשמל',
      'apps.3.p': 'מקדם ניצולת מעל \u206690%\u2069 עם אינרציה סיבובית המייצבת את תדר הרשת ומווסתת תפוקה לאיזון עודפי צהריים סולאריים.',
      'physics.title': 'איך אנחנו רואים את כדור הארץ מתחתינו',
      'physics.p1': 'מתחת לכל עיר ואזור תעשייה פועל מנוע תרמי רציף המוזן מחום קדמון ומדעיכה רדיוגנית טבעית. טמפרטורת הסלע היבשתי עולה ב-\u206625\u2069 עד \u206630 °C\u2069 לכל קילומטר בממוצע, וב-\u206650\u2069 עד \u206680 °C\u2069 לק״מ באגנים עתירי חום.',
      'physics.p2': 'בעומק של \u20663–6\u2069 ק״מ (ועד \u20668\u2069 ק״מ בתצורות סופר-חמות) הסלע מגיע ל-\u2066150\u2069 עד \u2066300+ °C\u2069. סחרור נוזל עבודה בלולאה סגורה ודרך טורבינת \u2066Binary ORC\u2069 ממיר את החום לחשמל שקט ונקי למשך \u206630+\u2069 שנה בפליטות מחזור חיים של כ-\u206622 g CO2eq/kWh\u2069.',
      'faq.title': 'שאלות הנדסיות נפוצות',
      'pano.title': 'מבט פנורמי \u20662.5D\u2069: מחזור החיים הגיאותרמי המלא',
      'pano.lead': 'נווטו ברציפות משמאל לימין לאורך עולם גיאותרמי חי ואחיד — מקידוח הג׳יירוטרון בבזלת בקצה השמאלי ועד אספקת חשמל \u206624/7\u2069 בקצה הימני.',
      'pano.play': '▶ סיור רציף',
      'pano.pause': '⏸ עצור סיור',
      'pano.pan': 'תנועה בעולם (משמאל לימין)',
      'pano.next': 'לשלב הבא ←',
      'pano.hideLabels': 'הסתר תוויות',
      'pano.showLabels': 'הצג תוויות',
      'orc.title': 'בתוך תחנת ה-\u2066Binary ORC\u2069 על פני הקרקע',
      'orc.lead': 'בחרו כל תת-מערכת ממוספרת כדי לעקוב אחר הפיכת החום התת-קרקעי לחשמל \u206624/7\u2069 עם אפס פליטות ישירות בתפעול ואפס אובדן מים.',
      'insights.title': 'תובנות ומחקר גיאותרמי',
      'insights.cta': '← לספריית המאמרים המלאה',
      'footer.tagline': 'אנרגיה גיאותרמית רציפה בלולאה סגורה',
      'footer.rights': '\u2066© 2026 Deep Energy\u2069',
      'footer.lcoe': 'השוואת עלויות \u2066LCOE\u2069',
      'footer.contact': 'פנייה ישירה לצוות ההנדסה',
      'contact.title': 'בואו נדבר',
      'contact.desc': 'שתפו פעולה עם \u2066Deep Energy\u2069 להסכמי חשמל \u206624/7\u2069, חום תעשייתי נקי או הערכת היתכנות גיאולוגית לאתר.',
      'contact.name': 'שם מלא',
      'contact.email': 'אימייל עסקי',
      'contact.org': 'ארגון / חברה',
      'contact.scope': 'תיאור הפרויקט',
      'contact.submit': 'שליחת פנייה',
      'aria.brandHome': 'דף הבית של \u2066Deep Energy\u2069',
      'aria.primaryNav': 'ניווט ראשי',
      'aria.toggleMenu': 'פתיחה או סגירה של תפריט הניווט',
      'aria.heroMetrics': 'מדדי מערכת עיקריים',
      'aria.panoStages': 'שלבי מחזור החיים הפנורמי',
      'aria.panoLegend': 'תוויות השלב הנוכחי',
      'aria.processTabs': 'שלבי תהליך הלולאה הסגורה',
      'aria.subsurfaceSvg': 'תרשים חתך תת-קרקעי של באר בלולאה סגורה',
      'aria.compTabs': 'מדדי השוואת מקורות אנרגיה',
      'aria.interlude': 'מתקן גיאותרמי על רמת בזלת כהה',
      'aria.closeArticle': 'סגירת המאמר',
      'aria.closeContact': 'סגירת חלון יצירת הקשר',
      'aria.g3dStage': 'שלבי פיזיקת הג׳יירוטרון',
      'aria.g3dCanvas': 'הדמיית תלת-ממד אינטראקטיבית של ג׳יירוטרון \u2066170 GHz\u2069',
      'aria.g3dBunch': 'הנפשת חתך פאזה ממסלולי אלקטרונים אקראיים לתהודה ציקלוטרונית ובאנצ׳ינג קוהרנטי',
      'aria.g3dRes': 'עקומת תהודה ציקלוטרונית חיה המציגה הספק מוצא מול עוצמת השדה המגנטי',
      'aria.insightsFilter': 'סינון מאמרים לפי נושא',
      'alt.hero': 'תחנת כוח גיאותרמית בלולאה סגורה בשעת דמדומים על רכס בזלת',
      'alt.techBand': 'ראש באר גיאותרמית מפלדה מדויקת ומערך דיפון קונצנטרי בלולאה סגורה',
      'alt.interlude': 'מבט עילי בשעת דמדומים על תחנה גיאותרמית שקטה על רמת בזלת כהה',
      'alt.gyrotronCutaway': 'חתך איזומטרי הנדסי של מקור ג׳יירוטרון עתיר-הספק בגלים מילימטריים של \u2066Deep Energy\u2069',
      'alt.orcCutaway': 'חתך איזומטרי הנדסי של תחנת \u2066Binary ORC\u2069 בלולאה סגורה של \u2066Deep Energy\u2069'
    }
  }
};
