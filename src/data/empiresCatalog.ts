import type { HistoricalCityMarker } from './historicalWorld';
import type { HistoricalWorldMeta } from './moroccoWorld';

export type ExtraWorldId = 'grecia' | 'egipto' | 'al-andalus' | 'espana' | 'portugal' | 'francia' | 'reino-unido';

export const EXTRA_HISTORICAL_WORLDS: Record<ExtraWorldId, HistoricalWorldMeta> = {
  "grecia": {
    "id": "grecia",
    "code": "MVNDVS III",
    "epigraphTitle": "HELLAS · GRECIA",
    "title": {
      "es": "Grecia Clásica y Helenística",
      "en": "Classical & Hellenistic Greece",
      "fr": "Grèce Antique",
      "pt": "Grécia Clássica",
      "de": "Antikes Griechenland",
      "ar": "اليونان الكلاسيكية",
      "zh": "古希腊与希腊化时代"
    },
    "subtitle": {
      "es": "De las poleis al imperio de Alejandro · 800–30 a.C.",
      "en": "From poleis to Alexander’s empire · 800–30 BC"
    },
    "spanLabel": "800 – 30 a.C.",
    "accent": "#2563A6",
    "accentHover": "#2F75C2",
    "accentSoft": "rgba(37,99,166,0.3)",
    "accentBorder": "#93C5FD",
    "accentText": "#93C5FD",
    "primaryLegend": {
      "es": "HELLAS · GRECIA",
      "en": "HELLAS · GRECIA"
    },
    "secondaryLegend": {
      "es": "Área de influencia",
      "en": "Sphere of influence"
    },
    "peakAreaScale": 5.2,
    "defaultExploreIndex": 1,
    "epochs": [
      {
        "id": "grecia-st-0",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "1 / 5",
        "phaseTitle": {
          "es": "Poleis y colonización mediterránea y del mar Negro",
          "en": "Poleis y colonización mediterránea y del mar Negro"
        },
        "rulersLabel": {
          "es": "Sin gobernante único: poleis independientes (Atenas, Esparta, Corinto, Mileto, Calcis, Megara, Focea), Oikistai fundadores, p. ej. Arquias de Corinto en Siracusa (trad. 733 a.C.), Bato de Tera en Cirene (c. 631 a.C.)",
          "en": "Sin gobernante único: poleis independientes (Atenas, Esparta, Corinto, Mileto, Calcis, Megara, Focea), Oikistai fundadores, p. ej. Arquias de Corinto en Siracusa (trad. 733 a.C.), Bato de Tera en Cirene (c. 631 a.C.)"
        },
        "headline": {
          "es": "Poleis y colonización mediterránea y del mar Negro (Sin capital única; metrópolis fundadoras: Corinto, Mileto, Calcis, Megara, Focea, Esparta, Atenas) — Ganados (enclaves): Magna Grecia — Cumas c.740, Naxos 734, Siracusa",
          "en": "Poleis y colonización mediterránea y del mar Negro (Sin capital única; metrópolis fundadoras: Corinto, Mileto, Calcis, Megara, Focea, Esparta, Atenas) — Ganados (enclaves): Magna Grecia — Cumas c.740, Naxos 734, Siracusa"
        },
        "summary": {
          "es": "Ganados (enclaves): Magna Grecia — Cumas c.740, Naxos 734, Siracusa 733, Síbaris c.720, Crotona c.710, Tarento 706 a.C.; Corcira c.733; Bizancio 668 y Calcedón c.685; Cirene 631 (Libia); Masalia c.600 y Emporion c.575 (Galia/Hispania); costas del mar Negro (Mileto, 75-90+ colonias atribuidas). Perdidos/ disputados: Sicilia occidental y sur de Hispania frente a Cartago/fenicios.",
          "en": "Ganados (enclaves): Magna Grecia — Cumas c.740, Naxos 734, Siracusa 733, Síbaris c.720, Crotona c.710, Tarento 706 a.C.; Corcira c.733; Bizancio 668 y Calcedón c.685; Cirene 631 (Libia); Masalia c.600 y Emporion c.575 (Galia/Hispania); costas del mar Negro (Mileto, 75-90+ colonias atribuidas). Perdidos/ disputados: Sicilia occidental y sur de Hispania frente a Cartago/fenicios."
        },
        "documentaryCaption": {
          "es": "1000 · Poleis y colonización mediterránea y del mar Negro: Ganados (enclaves): Magna Grecia — Cumas c.740, Naxos 734, Siracusa 733, Síbaris c.720, Crotona c.710, Tarento 706 a.C.; Corcira c.733; Bizancio 668 y ",
          "en": "1000 · Poleis y colonización mediterránea y del mar Negro: Ganados (enclaves): Magna Grecia — Cumas c.740, Naxos 734, Siracusa 733, Síbaris c.720, Crotona c.710, Tarento 706 a.C.; Corcira c.733; Bizancio 668 y "
        },
        "areaSqKm": "2.20 M km²",
        "areaSqKmNumeric": 2.2,
        "camera": {
          "lat": 38.0,
          "lng": 23.7,
          "zoom": 4.8,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              19.4,
              39.8
            ],
            [
              23.8,
              41.0
            ],
            [
              26.4,
              40.4
            ],
            [
              25.6,
              36.8
            ],
            [
              22.4,
              36.4
            ],
            [
              20.5,
              38.0
            ],
            [
              19.4,
              39.8
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "HELLAS · GRECIA",
            "lat": 38.0,
            "lng": 23.7
          }
        ],
        "contemporaries": []
      },
      {
        "id": "grecia-st-1",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "2 / 5",
        "phaseTitle": {
          "es": "Grecia clásica: Liga de Delos / imperio ateniense y guerra del Peloponeso",
          "en": "Grecia clásica: Liga de Delos / imperio ateniense y guerra del Peloponeso"
        },
        "rulersLabel": {
          "es": "Pericles (Atenas, apogeo s. V), Cleón, Alcibíades, Nicias (Atenas), Arquidamo II, Brásidas, Lisandro (Esparta)",
          "en": "Pericles (Atenas, apogeo s. V), Cleón, Alcibíades, Nicias (Atenas), Arquidamo II, Brásidas, Lisandro (Esparta)"
        },
        "headline": {
          "es": "Grecia clásica: Liga de Delos / imperio ateniense y guerra del Peloponeso (Atenas (Liga de Delos, tesoro en Delos hasta 454 a.C.); Esparta lidera la Liga del Peloponeso) — Ganados: Jonia y ciudades egeas liberadas de Per",
          "en": "Grecia clásica: Liga de Delos / imperio ateniense y guerra del Peloponeso (Atenas (Liga de Delos, tesoro en Delos hasta 454 a.C.); Esparta lidera la Liga del Peloponeso) — Ganados: Jonia y ciudades egeas liberadas de Per"
        },
        "summary": {
          "es": "Ganados: Jonia y ciudades egeas liberadas de Persia tras 479 a.C., control de rutas y tributo; colonias/cleruqías (Anfípolis c.437, Turios c.443). Perdidos: expedición a Sicilia 415-413 a.C. destruida en Siracusa; derrota en Egospótamos 405 y pérdida de imperio, muros y flota en 404 a.C.",
          "en": "Ganados: Jonia y ciudades egeas liberadas de Persia tras 479 a.C., control de rutas y tributo; colonias/cleruqías (Anfípolis c.437, Turios c.443). Perdidos: expedición a Sicilia 415-413 a.C. destruida en Siracusa; derrota en Egospótamos 405 y pérdida de imperio, muros y flota en 404 a.C."
        },
        "documentaryCaption": {
          "es": "1000 · Grecia clásica: Liga de Delos / imperio ateniense y guerra del Peloponeso: Ganados: Jonia y ciudades egeas liberadas de Persia tras 479 a.C., control de rutas y tributo; colonias/cleruqías (Anfípolis c.4",
          "en": "1000 · Grecia clásica: Liga de Delos / imperio ateniense y guerra del Peloponeso: Ganados: Jonia y ciudades egeas liberadas de Persia tras 479 a.C., control de rutas y tributo; colonias/cleruqías (Anfípolis c.4"
        },
        "areaSqKm": "2.95 M km²",
        "areaSqKmNumeric": 2.95,
        "camera": {
          "lat": 38.0,
          "lng": 23.7,
          "zoom": 4.8,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              19.4,
              40.6
            ],
            [
              26.8,
              41.4
            ],
            [
              29.4,
              39.2
            ],
            [
              28.4,
              36.4
            ],
            [
              24.0,
              35.2
            ],
            [
              21.2,
              36.6
            ],
            [
              19.4,
              40.6
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "HELLAS · GRECIA",
            "lat": 38.0,
            "lng": 23.7
          }
        ],
        "contemporaries": []
      },
      {
        "id": "grecia-st-2",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "3 / 5",
        "phaseTitle": {
          "es": "Hegemonías del s. IV y ascenso de Macedonia (Filipo II)",
          "en": "Hegemonías del s. IV y ascenso de Macedonia (Filipo II)"
        },
        "rulersLabel": {
          "es": "Esparta hegemónica tras 404; Epaminondas de Tebas (Leuctra 371 a.C. quiebra a Esparta), Filipo II de Macedonia (359-336 a.C.)",
          "en": "Esparta hegemónica tras 404; Epaminondas de Tebas (Leuctra 371 a.C. quiebra a Esparta), Filipo II de Macedonia (359-336 a.C.)"
        },
        "headline": {
          "es": "Hegemonías del s. IV y ascenso de Macedonia (Filipo II) (Pella (Macedonia); Tebas/Atenas/Esparta como poleis rivales) — Ganados por Macedonia: norte del Egeo, minas de Tracia, Tesalia; victoria de Queronea (agosto 338 a.",
          "en": "Hegemonías del s. IV y ascenso de Macedonia (Filipo II) (Pella (Macedonia); Tebas/Atenas/Esparta como poleis rivales) — Ganados por Macedonia: norte del Egeo, minas de Tracia, Tesalia; victoria de Queronea (agosto 338 a."
        },
        "summary": {
          "es": "Ganados por Macedonia: norte del Egeo, minas de Tracia, Tesalia; victoria de Queronea (agosto 338 a.C.) sobre Atenas y Tebas; Liga de Corinto une a casi toda Grecia (excepto Esparta) bajo liderazgo macedonio para guerra contra Persia. Perdidos: autonomía efectiva de las poleis.",
          "en": "Ganados por Macedonia: norte del Egeo, minas de Tracia, Tesalia; victoria de Queronea (agosto 338 a.C.) sobre Atenas y Tebas; Liga de Corinto une a casi toda Grecia (excepto Esparta) bajo liderazgo macedonio para guerra contra Persia. Perdidos: autonomía efectiva de las poleis."
        },
        "documentaryCaption": {
          "es": "1000 · Hegemonías del s. IV y ascenso de Macedonia (Filipo II): Ganados por Macedonia: norte del Egeo, minas de Tracia, Tesalia; victoria de Queronea (agosto 338 a.C.) sobre Atenas y Tebas; Liga de Corinto une ",
          "en": "1000 · Hegemonías del s. IV y ascenso de Macedonia (Filipo II): Ganados por Macedonia: norte del Egeo, minas de Tracia, Tesalia; victoria de Queronea (agosto 338 a.C.) sobre Atenas y Tebas; Liga de Corinto une "
        },
        "areaSqKm": "5.20 M km²",
        "areaSqKmNumeric": 5.2,
        "camera": {
          "lat": 38.0,
          "lng": 23.7,
          "zoom": 3.2,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              20.0,
              41.4
            ],
            [
              28.5,
              41.6
            ],
            [
              39.0,
              40.2
            ],
            [
              54.0,
              40.0
            ],
            [
              72.0,
              36.0
            ],
            [
              73.5,
              25.0
            ],
            [
              56.0,
              26.8
            ],
            [
              46.0,
              29.8
            ],
            [
              35.4,
              31.2
            ],
            [
              33.5,
              24.5
            ],
            [
              27.0,
              31.2
            ],
            [
              21.5,
              36.5
            ],
            [
              20.0,
              41.4
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "HELLAS · GRECIA",
            "lat": 38.0,
            "lng": 23.7
          }
        ],
        "contemporaries": []
      },
      {
        "id": "grecia-st-3",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "4 / 5",
        "phaseTitle": {
          "es": "Imperio de Alejandro Magno: máxima expansión",
          "en": "Imperio de Alejandro Magno: máxima expansión"
        },
        "rulersLabel": {
          "es": "Alejandro III de Macedonia (336-323 a.C.)",
          "en": "Alejandro III de Macedonia (336-323 a.C.)"
        },
        "headline": {
          "es": "Imperio de Alejandro Magno: máxima expansión (Pella de origen; Babilonia como capital de facto al morir; Alejandría de Egipto fundada 331 a.C.) — Ganados por campañas: 334 Gránico/Anatolia; 333 Iso (Darío III); 332 Tiro,",
          "en": "Imperio de Alejandro Magno: máxima expansión (Pella de origen; Babilonia como capital de facto al morir; Alejandría de Egipto fundada 331 a.C.) — Ganados por campañas: 334 Gránico/Anatolia; 333 Iso (Darío III); 332 Tiro,"
        },
        "summary": {
          "es": "Ganados por campañas: 334 Gránico/Anatolia; 333 Iso (Darío III); 332 Tiro, Gaza y Egipto; 331 Gaugamela, Mesopotamia, Persia, fundación de Alejandría; 329-327 Bactria y Sogdiana hasta el Sir Daria; 326 Indo/Hidaspes contra Poros, retorno en el Beas/Hífasis. De los Balcanes/Adriático al Indo, del Danubio/Sir Daria a Egipto/mar Arábigo. Perdidos: ninguno en vida; el Indo fue lo primero en desprenderse tras su muerte.",
          "en": "Ganados por campañas: 334 Gránico/Anatolia; 333 Iso (Darío III); 332 Tiro, Gaza y Egipto; 331 Gaugamela, Mesopotamia, Persia, fundación de Alejandría; 329-327 Bactria y Sogdiana hasta el Sir Daria; 326 Indo/Hidaspes contra Poros, retorno en el Beas/Hífasis. De los Balcanes/Adriático al Indo, del Danubio/Sir Daria a Egipto/mar Arábigo. Perdidos: ninguno en vida; el Indo fue lo primero en desprenderse tras su muerte."
        },
        "documentaryCaption": {
          "es": "1000 · Imperio de Alejandro Magno: máxima expansión: Ganados por campañas: 334 Gránico/Anatolia; 333 Iso (Darío III); 332 Tiro, Gaza y Egipto; 331 Gaugamela, Mesopotamia, Persia, fundación de Alejandría; 329-32",
          "en": "1000 · Imperio de Alejandro Magno: máxima expansión: Ganados por campañas: 334 Gránico/Anatolia; 333 Iso (Darío III); 332 Tiro, Gaza y Egipto; 331 Gaugamela, Mesopotamia, Persia, fundación de Alejandría; 329-32"
        },
        "areaSqKm": "4.45 M km²",
        "areaSqKmNumeric": 4.45,
        "camera": {
          "lat": 38.0,
          "lng": 23.7,
          "zoom": 4.8,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              20.2,
              41.0
            ],
            [
              28.5,
              41.2
            ],
            [
              37.0,
              37.8
            ],
            [
              36.0,
              31.4
            ],
            [
              33.0,
              25.0
            ],
            [
              27.5,
              31.2
            ],
            [
              22.0,
              36.6
            ],
            [
              20.2,
              41.0
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "HELLAS · GRECIA",
            "lat": 38.0,
            "lng": 23.7
          }
        ],
        "contemporaries": []
      },
      {
        "id": "grecia-st-4",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "5 / 5",
        "phaseTitle": {
          "es": "Reinos helenísticos (diádocos): fragmentación y absorción romana",
          "en": "Reinos helenísticos (diádocos): fragmentación y absorción romana"
        },
        "rulersLabel": {
          "es": "Ptolomeos en Egipto: Ptolomeo I (rey 305-282) a Cleopatra VII (51-30 a.C.), Seléucidas: Seleuco I (312/305-281) a Antíoco XIII, fin 64-63 a.C. por Pompeyo, Antigónidas en Macedonia: Antígono II Gónatas desde 277 a Perseo, derrota en Pidna 168 a.C. (provincia 148)",
          "en": "Ptolomeos en Egipto: Ptolomeo I (rey 305-282) a Cleopatra VII (51-30 a.C.), Seléucidas: Seleuco I (312/305-281) a Antíoco XIII, fin 64-63 a.C. por Pompeyo, Antigónidas en Macedonia: Antígono II Gónatas desde 277 a Perseo, derrota en Pidna 168 a.C. (provincia 148)"
        },
        "headline": {
          "es": "Reinos helenísticos (diádocos): fragmentación y absorción romana (Alejandría (ptolemaica); Antioquía y Seleucia del Tigris (seléucida); Pella (antigónida); Pérgamo (atálida)) — Reparto: Ptolomeo-Egipto (+Cirenaica, Chipr",
          "en": "Reinos helenísticos (diádocos): fragmentación y absorción romana (Alejandría (ptolemaica); Antioquía y Seleucia del Tigris (seléucida); Pella (antigónida); Pérgamo (atálida)) — Reparto: Ptolomeo-Egipto (+Cirenaica, Chipr"
        },
        "summary": {
          "es": "Reparto: Ptolomeo-Egipto (+Cirenaica, Chipre, a veces costa siria/Celesiria); Seleuco-Siria, Mesopotamia, Irán hasta Bactria/India (cede el Indo a Chandragupta Maurya c.305 a.C.); Antigónidas-Macedonia/Grecia; Pérgamo-Anatolia occidental. Perdidos progresivamente: Bactria y Partia se independizan a mediados s. III a.C.; seléucidas pierden Anatolia tras Magnesia 190 a.C. y quedan reducidos a Siria; Roma absorbe Macedonia 168/148, Pérgamo 133, Siria 64-63 y Egipto 30 a.C.",
          "en": "Reparto: Ptolomeo-Egipto (+Cirenaica, Chipre, a veces costa siria/Celesiria); Seleuco-Siria, Mesopotamia, Irán hasta Bactria/India (cede el Indo a Chandragupta Maurya c.305 a.C.); Antigónidas-Macedonia/Grecia; Pérgamo-Anatolia occidental. Perdidos progresivamente: Bactria y Partia se independizan a mediados s. III a.C.; seléucidas pierden Anatolia tras Magnesia 190 a.C. y quedan reducidos a Siria; Roma absorbe Macedonia 168/148, Pérgamo 133, Siria 64-63 y Egipto 30 a.C."
        },
        "documentaryCaption": {
          "es": "1000 · Reinos helenísticos (diádocos): fragmentación y absorción romana: Reparto: Ptolomeo-Egipto (+Cirenaica, Chipre, a veces costa siria/Celesiria); Seleuco-Siria, Mesopotamia, Irán hasta Bactria/India (cede ",
          "en": "1000 · Reinos helenísticos (diádocos): fragmentación y absorción romana: Reparto: Ptolomeo-Egipto (+Cirenaica, Chipre, a veces costa siria/Celesiria); Seleuco-Siria, Mesopotamia, Irán hasta Bactria/India (cede "
        },
        "areaSqKm": "5.20 M km²",
        "areaSqKmNumeric": 5.2,
        "camera": {
          "lat": 38.0,
          "lng": 23.7,
          "zoom": 4.8,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              19.4,
              39.8
            ],
            [
              23.8,
              41.0
            ],
            [
              26.4,
              40.4
            ],
            [
              25.6,
              36.8
            ],
            [
              22.4,
              36.4
            ],
            [
              20.5,
              38.0
            ],
            [
              19.4,
              39.8
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "HELLAS · GRECIA",
            "lat": 38.0,
            "lng": 23.7
          }
        ],
        "contemporaries": []
      }
    ],
    "majorCityIds": [
      "gr-athenae",
      "gr-epidaurus",
      "gr-alexandria",
      "gr-delphi"
    ]
  },
  "egipto": {
    "id": "egipto",
    "code": "MVNDVS IV",
    "epigraphTitle": "KEMET · EGIPTO",
    "title": {
      "es": "Egipto Faraónico",
      "en": "Pharaonic Egypt",
      "fr": "Égypte Pharaonique",
      "pt": "Egito Faraónico",
      "de": "Pharaonisches Ägypten",
      "ar": "مصر الفرعونية",
      "zh": "古埃及法老时代"
    },
    "subtitle": {
      "es": "Reino Antiguo, Medio, Nuevo y Ptolemaico · 3100–30 a.C.",
      "en": "Old, Middle, New & Ptolemaic Kingdoms · 3100–30 BC"
    },
    "spanLabel": "3100 – 30 a.C.",
    "accent": "#B6822A",
    "accentHover": "#CC9536",
    "accentSoft": "rgba(182,130,42,0.3)",
    "accentBorder": "#F3D082",
    "accentText": "#F3D082",
    "primaryLegend": {
      "es": "KEMET · EGIPTO",
      "en": "KEMET · EGIPTO"
    },
    "secondaryLegend": {
      "es": "Área de influencia",
      "en": "Sphere of influence"
    },
    "peakAreaScale": 1.2,
    "defaultExploreIndex": 1,
    "epochs": [
      {
        "id": "egipto-st-0",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "1 / 6",
        "phaseTitle": {
          "es": "Unificación y Periodo Dinástico Temprano",
          "en": "Unificación y Periodo Dinástico Temprano"
        },
        "rulersLabel": {
          "es": "Narmer (unificación, c.3150/3100 a.C.), Dinastías I-II",
          "en": "Narmer (unificación, c.3150/3100 a.C.), Dinastías I-II"
        },
        "headline": {
          "es": "Unificación y Periodo Dinástico Temprano (Menfis (en formación como capital); centros en Abidos/Hieracómpolis) — Ganados: unificación de Alto y Bajo Egipto en un reino; contactos/comercio con Levante. Perdidos: ninguno e",
          "en": "Unificación y Periodo Dinástico Temprano (Menfis (en formación como capital); centros en Abidos/Hieracómpolis) — Ganados: unificación de Alto y Bajo Egipto en un reino; contactos/comercio con Levante. Perdidos: ninguno e"
        },
        "summary": {
          "es": "Ganados: unificación de Alto y Bajo Egipto en un reino; contactos/comercio con Levante. Perdidos: ninguno estructural, consolidación interna.",
          "en": "Ganados: unificación de Alto y Bajo Egipto en un reino; contactos/comercio con Levante. Perdidos: ninguno estructural, consolidación interna."
        },
        "documentaryCaption": {
          "es": "1000 · Unificación y Periodo Dinástico Temprano: Ganados: unificación de Alto y Bajo Egipto en un reino; contactos/comercio con Levante. Perdidos: ninguno estructural, consolidación interna.",
          "en": "1000 · Unificación y Periodo Dinástico Temprano: Ganados: unificación de Alto y Bajo Egipto en un reino; contactos/comercio con Levante. Perdidos: ninguno estructural, consolidación interna."
        },
        "areaSqKm": "0.48 M km²",
        "areaSqKmNumeric": 0.48,
        "camera": {
          "lat": 27.5,
          "lng": 31.2,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              29.2,
              31.4
            ],
            [
              32.8,
              31.4
            ],
            [
              34.2,
              27.2
            ],
            [
              33.2,
              23.8
            ],
            [
              30.2,
              23.8
            ],
            [
              29.0,
              27.6
            ],
            [
              29.2,
              31.4
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "KEMET · EGIPTO",
            "lat": 27.5,
            "lng": 31.2
          }
        ],
        "contemporaries": []
      },
      {
        "id": "egipto-st-1",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "2 / 6",
        "phaseTitle": {
          "es": "Reino Antiguo (edad de las pirámides)",
          "en": "Reino Antiguo (edad de las pirámides)"
        },
        "rulersLabel": {
          "es": "Zoser/Djoser (din. III, Imhotep), Snefru, Keops/Khufu, Kefrén/Khafre, Micerino/Menkaure (din. IV), Pepi II (din. VI, reinado muy largo, descentralización)",
          "en": "Zoser/Djoser (din. III, Imhotep), Snefru, Keops/Khufu, Kefrén/Khafre, Micerino/Menkaure (din. IV), Pepi II (din. VI, reinado muy largo, descentralización)"
        },
        "headline": {
          "es": "Reino Antiguo (edad de las pirámides) (Menfis) — Ganados: control centralizado del valle y Delta, expediciones a Sinaí (cobre/turquesa), Nubia y Biblos (madera). Perdidos al final: poder de nomarcas, fragmentación en el ",
          "en": "Reino Antiguo (edad de las pirámides) (Menfis) — Ganados: control centralizado del valle y Delta, expediciones a Sinaí (cobre/turquesa), Nubia y Biblos (madera). Perdidos al final: poder de nomarcas, fragmentación en el "
        },
        "summary": {
          "es": "Ganados: control centralizado del valle y Delta, expediciones a Sinaí (cobre/turquesa), Nubia y Biblos (madera). Perdidos al final: poder de nomarcas, fragmentación en el Primer Periodo Intermedio.",
          "en": "Ganados: control centralizado del valle y Delta, expediciones a Sinaí (cobre/turquesa), Nubia y Biblos (madera). Perdidos al final: poder de nomarcas, fragmentación en el Primer Periodo Intermedio."
        },
        "documentaryCaption": {
          "es": "1000 · Reino Antiguo (edad de las pirámides): Ganados: control centralizado del valle y Delta, expediciones a Sinaí (cobre/turquesa), Nubia y Biblos (madera). Perdidos al final: poder de nomarcas, fragmentación",
          "en": "1000 · Reino Antiguo (edad de las pirámides): Ganados: control centralizado del valle y Delta, expediciones a Sinaí (cobre/turquesa), Nubia y Biblos (madera). Perdidos al final: poder de nomarcas, fragmentación"
        },
        "areaSqKm": "0.62 M km²",
        "areaSqKmNumeric": 0.62,
        "camera": {
          "lat": 27.5,
          "lng": 31.2,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              29.2,
              31.4
            ],
            [
              32.8,
              31.4
            ],
            [
              34.2,
              27.2
            ],
            [
              33.2,
              23.8
            ],
            [
              30.2,
              23.8
            ],
            [
              29.0,
              27.6
            ],
            [
              29.2,
              31.4
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "KEMET · EGIPTO",
            "lat": 27.5,
            "lng": 31.2
          }
        ],
        "contemporaries": []
      },
      {
        "id": "egipto-st-2",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "3 / 6",
        "phaseTitle": {
          "es": "Primer Periodo Intermedio y Reino Medio (reunificación y expansión a Nubia)",
          "en": "Primer Periodo Intermedio y Reino Medio (reunificación y expansión a Nubia)"
        },
        "rulersLabel": {
          "es": "Mentuhotep II (reunifica desde Tebas c.2055 a.C.), Senusret I (Karnak), Senusret III (fortalezas en Nubia), Amenemhat III (El Fayum)",
          "en": "Mentuhotep II (reunifica desde Tebas c.2055 a.C.), Senusret I (Karnak), Senusret III (fortalezas en Nubia), Amenemhat III (El Fayum)"
        },
        "headline": {
          "es": "Primer Periodo Intermedio y Reino Medio (reunificación y expansión a Nubia) (Tebas, luego Itj-tawy cerca de Menfis (din. XII) — verificar en ficha) — Perdidos primero: unidad, rivalidad Heracleópolis/Tebas. Ganados: reun",
          "en": "Primer Periodo Intermedio y Reino Medio (reunificación y expansión a Nubia) (Tebas, luego Itj-tawy cerca de Menfis (din. XII) — verificar en ficha) — Perdidos primero: unidad, rivalidad Heracleópolis/Tebas. Ganados: reun"
        },
        "summary": {
          "es": "Perdidos primero: unidad, rivalidad Heracleópolis/Tebas. Ganados: reunificación; expansión a Baja Nubia hasta la 2ª catarata con fortalezas (Buhen, Semna); control del Sinaí y contactos con Levante; obras hidráulicas en El Fayum.",
          "en": "Perdidos primero: unidad, rivalidad Heracleópolis/Tebas. Ganados: reunificación; expansión a Baja Nubia hasta la 2ª catarata con fortalezas (Buhen, Semna); control del Sinaí y contactos con Levante; obras hidráulicas en El Fayum."
        },
        "documentaryCaption": {
          "es": "1000 · Primer Periodo Intermedio y Reino Medio (reunificación y expansión a Nubia): Perdidos primero: unidad, rivalidad Heracleópolis/Tebas. Ganados: reunificación; expansión a Baja Nubia hasta la 2ª catarata c",
          "en": "1000 · Primer Periodo Intermedio y Reino Medio (reunificación y expansión a Nubia): Perdidos primero: unidad, rivalidad Heracleópolis/Tebas. Ganados: reunificación; expansión a Baja Nubia hasta la 2ª catarata c"
        },
        "areaSqKm": "0.77 M km²",
        "areaSqKmNumeric": 0.77,
        "camera": {
          "lat": 27.5,
          "lng": 31.2,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              29.2,
              31.4
            ],
            [
              32.8,
              31.4
            ],
            [
              34.2,
              27.2
            ],
            [
              33.2,
              23.8
            ],
            [
              30.2,
              23.8
            ],
            [
              29.0,
              27.6
            ],
            [
              29.2,
              31.4
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "KEMET · EGIPTO",
            "lat": 27.5,
            "lng": 31.2
          }
        ],
        "contemporaries": []
      },
      {
        "id": "egipto-st-3",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "4 / 6",
        "phaseTitle": {
          "es": "Segundo Periodo Intermedio (hicsos)",
          "en": "Segundo Periodo Intermedio (hicsos)"
        },
        "rulersLabel": {
          "es": "Reyes hicsos en el Delta (Avaris), Reyes tebanos din. XVII (Seqenenre, Kamose) y Ahmose I (expulsa hicsos)",
          "en": "Reyes hicsos en el Delta (Avaris), Reyes tebanos din. XVII (Seqenenre, Kamose) y Ahmose I (expulsa hicsos)"
        },
        "headline": {
          "es": "Segundo Periodo Intermedio (hicsos) (Avaris (hicsos, Delta) frente a Tebas (sur)) — Perdidos: Delta y norte bajo hicsos, Nubia bajo Kerma. Ganados al final: Ahmose I toma Avaris c.1550 a.C., reunifica y persigue hicsos h",
          "en": "Segundo Periodo Intermedio (hicsos) (Avaris (hicsos, Delta) frente a Tebas (sur)) — Perdidos: Delta y norte bajo hicsos, Nubia bajo Kerma. Ganados al final: Ahmose I toma Avaris c.1550 a.C., reunifica y persigue hicsos h"
        },
        "summary": {
          "es": "Perdidos: Delta y norte bajo hicsos, Nubia bajo Kerma. Ganados al final: Ahmose I toma Avaris c.1550 a.C., reunifica y persigue hicsos hasta el Levante.",
          "en": "Perdidos: Delta y norte bajo hicsos, Nubia bajo Kerma. Ganados al final: Ahmose I toma Avaris c.1550 a.C., reunifica y persigue hicsos hasta el Levante."
        },
        "documentaryCaption": {
          "es": "1000 · Segundo Periodo Intermedio (hicsos): Perdidos: Delta y norte bajo hicsos, Nubia bajo Kerma. Ganados al final: Ahmose I toma Avaris c.1550 a.C., reunifica y persigue hicsos hasta el Levante.",
          "en": "1000 · Segundo Periodo Intermedio (hicsos): Perdidos: Delta y norte bajo hicsos, Nubia bajo Kerma. Ganados al final: Ahmose I toma Avaris c.1550 a.C., reunifica y persigue hicsos hasta el Levante."
        },
        "areaSqKm": "0.91 M km²",
        "areaSqKmNumeric": 0.91,
        "camera": {
          "lat": 27.5,
          "lng": 31.2,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              26.5,
              31.6
            ],
            [
              32.6,
              31.4
            ],
            [
              36.8,
              35.4
            ],
            [
              38.2,
              34.0
            ],
            [
              35.6,
              29.5
            ],
            [
              35.4,
              22.0
            ],
            [
              32.5,
              18.2
            ],
            [
              29.6,
              20.5
            ],
            [
              26.5,
              31.6
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "KEMET · EGIPTO",
            "lat": 27.5,
            "lng": 31.2
          }
        ],
        "contemporaries": []
      },
      {
        "id": "egipto-st-4",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "5 / 6",
        "phaseTitle": {
          "es": "Reino Nuevo / Imperio egipcio: máxima expansión",
          "en": "Reino Nuevo / Imperio egipcio: máxima expansión"
        },
        "rulersLabel": {
          "es": "Ahmose I (fundador din. XVIII), Tutmosis I (llega al Éufrates y más allá de la 4ª catarata, Kurgus), Hatshepsut (1479-1458 a.C., expedición a Punt)",
          "en": "Ahmose I (fundador din. XVIII), Tutmosis I (llega al Éufrates y más allá de la 4ª catarata, Kurgus), Hatshepsut (1479-1458 a.C., expedición a Punt)"
        },
        "headline": {
          "es": "Reino Nuevo / Imperio egipcio: máxima expansión (Tebas (Luxor/Karnak) como centro religioso; Menfis administrativa; Amarna breve capital de Akhenatón; Pi-Ramsés en época ramésida — verificar en ficha) — Ganados: Nubia ha",
          "en": "Reino Nuevo / Imperio egipcio: máxima expansión (Tebas (Luxor/Karnak) como centro religioso; Menfis administrativa; Amarna breve capital de Akhenatón; Pi-Ramsés en época ramésida — verificar en ficha) — Ganados: Nubia ha"
        },
        "summary": {
          "es": "Ganados: Nubia hasta 4ª catarata (Gebel Barkal), Levante/Canaán y Siria como vasallos tributarios, Sinaí, rutas a Punt. Perdidos progresivos: norte de Siria frente a Mitanni/hititas (frontera en Qadesh tras Ramsés II), luego Levante y Nubia hacia 1150-1069 a.C. por presión de Pueblos del Mar, libios y crisis interna.",
          "en": "Ganados: Nubia hasta 4ª catarata (Gebel Barkal), Levante/Canaán y Siria como vasallos tributarios, Sinaí, rutas a Punt. Perdidos progresivos: norte de Siria frente a Mitanni/hititas (frontera en Qadesh tras Ramsés II), luego Levante y Nubia hacia 1150-1069 a.C. por presión de Pueblos del Mar, libios y crisis interna."
        },
        "documentaryCaption": {
          "es": "1000 · Reino Nuevo / Imperio egipcio: máxima expansión: Ganados: Nubia hasta 4ª catarata (Gebel Barkal), Levante/Canaán y Siria como vasallos tributarios, Sinaí, rutas a Punt. Perdidos progresivos: norte de Sir",
          "en": "1000 · Reino Nuevo / Imperio egipcio: máxima expansión: Ganados: Nubia hasta 4ª catarata (Gebel Barkal), Levante/Canaán y Siria como vasallos tributarios, Sinaí, rutas a Punt. Perdidos progresivos: norte de Sir"
        },
        "areaSqKm": "1.06 M km²",
        "areaSqKmNumeric": 1.06,
        "camera": {
          "lat": 27.5,
          "lng": 31.2,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              29.2,
              31.4
            ],
            [
              32.8,
              31.4
            ],
            [
              34.2,
              27.2
            ],
            [
              33.2,
              23.8
            ],
            [
              30.2,
              23.8
            ],
            [
              29.0,
              27.6
            ],
            [
              29.2,
              31.4
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "KEMET · EGIPTO",
            "lat": 27.5,
            "lng": 31.2
          }
        ],
        "contemporaries": []
      },
      {
        "id": "egipto-st-5",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "6 / 6",
        "phaseTitle": {
          "es": "Tercer Periodo Intermedio y Periodo Tardío: decadencia, invasiones y fin faraónico",
          "en": "Tercer Periodo Intermedio y Periodo Tardío: decadencia, invasiones y fin faraónico"
        },
        "rulersLabel": {
          "es": "Dinastías libias (Tanis) y sacerdotes de Amón en Tebas, Din. XXV kushita/nubia (Piye, Taharqa) — reunifica y renueva, Psamético I (din. XXVI saíta, independencia de Asiria c.653 a.C.), Amasis",
          "en": "Dinastías libias (Tanis) y sacerdotes de Amón en Tebas, Din. XXV kushita/nubia (Piye, Taharqa) — reunifica y renueva, Psamético I (din. XXVI saíta, independencia de Asiria c.653 a.C.), Amasis"
        },
        "headline": {
          "es": "Tercer Periodo Intermedio y Periodo Tardío: decadencia, invasiones y fin faraónico (Tanis/Tebas (dividido), luego Sais (din. XXVI), Menfis bajo Persia, Alejandría desde 331 a.C.) — Perdidos: Levante y Nubia; invasiones l",
          "en": "Tercer Periodo Intermedio y Periodo Tardío: decadencia, invasiones y fin faraónico (Tanis/Tebas (dividido), luego Sais (din. XXVI), Menfis bajo Persia, Alejandría desde 331 a.C.) — Perdidos: Levante y Nubia; invasiones l"
        },
        "summary": {
          "es": "Perdidos: Levante y Nubia; invasiones libias, kushitas, asirias (Esarhaddon 671 a.C., saqueo de Tebas), persas 525 y 343 a.C. Ganados temporales: reunificación kushita (din. XXV), renacimiento saíta (664-525), independencia 404-343 a.C. Fin: satrapía persa hasta Alejandro 332 a.C. y reino ptolemaico helenístico hasta Roma 30 a.C.",
          "en": "Perdidos: Levante y Nubia; invasiones libias, kushitas, asirias (Esarhaddon 671 a.C., saqueo de Tebas), persas 525 y 343 a.C. Ganados temporales: reunificación kushita (din. XXV), renacimiento saíta (664-525), independencia 404-343 a.C. Fin: satrapía persa hasta Alejandro 332 a.C. y reino ptolemaico helenístico hasta Roma 30 a.C."
        },
        "documentaryCaption": {
          "es": "1000 · Tercer Periodo Intermedio y Periodo Tardío: decadencia, invasiones y fin faraónico: Perdidos: Levante y Nubia; invasiones libias, kushitas, asirias (Esarhaddon 671 a.C., saqueo de Tebas), persas 525 y 34",
          "en": "1000 · Tercer Periodo Intermedio y Periodo Tardío: decadencia, invasiones y fin faraónico: Perdidos: Levante y Nubia; invasiones libias, kushitas, asirias (Esarhaddon 671 a.C., saqueo de Tebas), persas 525 y 34"
        },
        "areaSqKm": "1.20 M km²",
        "areaSqKmNumeric": 1.2,
        "camera": {
          "lat": 27.5,
          "lng": 31.2,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              19.5,
              32.8
            ],
            [
              32.8,
              31.4
            ],
            [
              35.8,
              33.4
            ],
            [
              35.0,
              29.4
            ],
            [
              33.6,
              23.8
            ],
            [
              29.4,
              24.0
            ],
            [
              19.5,
              30.8
            ],
            [
              19.5,
              32.8
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "KEMET · EGIPTO",
            "lat": 27.5,
            "lng": 31.2
          }
        ],
        "contemporaries": []
      }
    ],
    "majorCityIds": [
      "eg-giza",
      "eg-thebes",
      "eg-deir",
      "eg-alex"
    ]
  },
  "al-andalus": {
    "id": "al-andalus",
    "code": "MVNDVS V",
    "epigraphTitle": "AL-ANDALUS · CALIFATOS",
    "title": {
      "es": "Islam y Al-Ándalus",
      "en": "Islam & Al-Andalus",
      "fr": "Islam et Al-Andalus",
      "pt": "Islão e Al-Andalus",
      "de": "Islam & Al-Andalus",
      "ar": "الإسلام والأندلس",
      "zh": "伊斯兰与安达卢斯"
    },
    "subtitle": {
      "es": "De Damasco y Córdoba a la Alhambra · 622–1492",
      "en": "From Damascus & Córdoba to the Alhambra · 622–1492"
    },
    "spanLabel": "622 – 1492",
    "accent": "#8E5332",
    "accentHover": "#A8643D",
    "accentSoft": "rgba(142,83,50,0.32)",
    "accentBorder": "#E8B18E",
    "accentText": "#E8B18E",
    "primaryLegend": {
      "es": "AL-ANDALUS · CALIFATOS",
      "en": "AL-ANDALUS · CALIFATOS"
    },
    "secondaryLegend": {
      "es": "Área de influencia",
      "en": "Sphere of influence"
    },
    "peakAreaScale": 11.1,
    "defaultExploreIndex": 5,
    "epochs": [
      {
        "id": "al-andalus-st-0",
        "year": 622,
        "yearLabel": {
          "es": "622 –632 d.C.",
          "en": "622 –632 d.C."
        },
        "romanNumeral": "1 / 11",
        "phaseTitle": {
          "es": "Mahoma en Medina",
          "en": "Mahoma en Medina"
        },
        "rulersLabel": {
          "es": "Mahoma (622-632)",
          "en": "Mahoma (622-632)"
        },
        "headline": {
          "es": "Mahoma en Medina (Medina (La Meca desde 630)) — Ganados: Medina, La Meca y gran parte de Arabia al morir en 632; no es aún imperio territorial continuo comparable.",
          "en": "Mahoma en Medina (Medina (La Meca desde 630)) — Ganados: Medina, La Meca y gran parte de Arabia al morir en 632; no es aún imperio territorial continuo comparable."
        },
        "summary": {
          "es": "Ganados: Medina, La Meca y gran parte de Arabia al morir en 632; no es aún imperio territorial continuo comparable.",
          "en": "Ganados: Medina, La Meca y gran parte de Arabia al morir en 632; no es aún imperio territorial continuo comparable."
        },
        "documentaryCaption": {
          "es": "622 –632 d.C. · Mahoma en Medina: Ganados: Medina, La Meca y gran parte de Arabia al morir en 632; no es aún imperio territorial continuo comparable.",
          "en": "622 –632 d.C. · Mahoma en Medina: Ganados: Medina, La Meca y gran parte de Arabia al morir en 632; no es aún imperio territorial continuo comparable."
        },
        "areaSqKm": "3.83 M km²",
        "areaSqKmNumeric": 3.83,
        "camera": {
          "lat": 36.8,
          "lng": -3.5,
          "zoom": 4.4,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              34.8,
              31.8
            ],
            [
              41.5,
              32.0
            ],
            [
              49.0,
              29.6
            ],
            [
              58.5,
              22.4
            ],
            [
              52.0,
              15.2
            ],
            [
              43.2,
              12.8
            ],
            [
              38.5,
              22.5
            ],
            [
              34.8,
              31.8
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "AL-ANDALUS · CALIFATOS",
            "lat": 36.8,
            "lng": -3.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "al-andalus-st-1",
        "year": 632,
        "yearLabel": {
          "es": "632 –661 d.C.",
          "en": "632 –661 d.C."
        },
        "romanNumeral": "2 / 11",
        "phaseTitle": {
          "es": "Califato ortodoxo / Rashidun",
          "en": "Califato ortodoxo / Rashidun"
        },
        "rulersLabel": {
          "es": "Abu Bakr 632-634, Umar I 634-644, Uthman 644-656",
          "en": "Abu Bakr 632-634, Umar I 634-644, Uthman 644-656"
        },
        "headline": {
          "es": "Califato ortodoxo / Rashidun (Medina; Ali en Kufa) — Ganados: Siria, Iraq, Egipto, Persia sasánida; pérdida/fragmentación por primera fitna 656-661.",
          "en": "Califato ortodoxo / Rashidun (Medina; Ali en Kufa) — Ganados: Siria, Iraq, Egipto, Persia sasánida; pérdida/fragmentación por primera fitna 656-661."
        },
        "summary": {
          "es": "Ganados: Siria, Iraq, Egipto, Persia sasánida; pérdida/fragmentación por primera fitna 656-661.",
          "en": "Ganados: Siria, Iraq, Egipto, Persia sasánida; pérdida/fragmentación por primera fitna 656-661."
        },
        "documentaryCaption": {
          "es": "632 –661 d.C. · Califato ortodoxo / Rashidun: Ganados: Siria, Iraq, Egipto, Persia sasánida; pérdida/fragmentación por primera fitna 656-661.",
          "en": "632 –661 d.C. · Califato ortodoxo / Rashidun: Ganados: Siria, Iraq, Egipto, Persia sasánida; pérdida/fragmentación por primera fitna 656-661."
        },
        "areaSqKm": "4.56 M km²",
        "areaSqKmNumeric": 4.56,
        "camera": {
          "lat": 36.8,
          "lng": -3.5,
          "zoom": 4.4,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              34.8,
              31.8
            ],
            [
              41.5,
              32.0
            ],
            [
              49.0,
              29.6
            ],
            [
              58.5,
              22.4
            ],
            [
              52.0,
              15.2
            ],
            [
              43.2,
              12.8
            ],
            [
              38.5,
              22.5
            ],
            [
              34.8,
              31.8
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "AL-ANDALUS · CALIFATOS",
            "lat": 36.8,
            "lng": -3.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "al-andalus-st-2",
        "year": 661,
        "yearLabel": {
          "es": "661 –750 d.C.",
          "en": "661 –750 d.C."
        },
        "romanNumeral": "3 / 11",
        "phaseTitle": {
          "es": "Califato omeya de Damasco (incl. conquista de Hispania)",
          "en": "Califato omeya de Damasco (incl. conquista de Hispania)"
        },
        "rulersLabel": {
          "es": "Muawiya I 661-680, Abd al-Malik 685-705, al-Walid I 705-715",
          "en": "Muawiya I 661-680, Abd al-Malik 685-705, al-Walid I 705-715"
        },
        "headline": {
          "es": "Califato omeya de Damasco (incl. conquista de Hispania) (Damasco 661-744; Harran 744-750) — Ganados: Magreb, Hispania 711-718, Sind, Transoxiana; frenado en Poitiers 732 y Constantinopla; perdido todo en 750 ante abbasíe",
          "en": "Califato omeya de Damasco (incl. conquista de Hispania) (Damasco 661-744; Harran 744-750) — Ganados: Magreb, Hispania 711-718, Sind, Transoxiana; frenado en Poitiers 732 y Constantinopla; perdido todo en 750 ante abbasíe"
        },
        "summary": {
          "es": "Ganados: Magreb, Hispania 711-718, Sind, Transoxiana; frenado en Poitiers 732 y Constantinopla; perdido todo en 750 ante abbasíes salvo supervivencia andalusí desde 756.",
          "en": "Ganados: Magreb, Hispania 711-718, Sind, Transoxiana; frenado en Poitiers 732 y Constantinopla; perdido todo en 750 ante abbasíes salvo supervivencia andalusí desde 756."
        },
        "documentaryCaption": {
          "es": "661 –750 d.C. · Califato omeya de Damasco (incl. conquista de Hispania): Ganados: Magreb, Hispania 711-718, Sind, Transoxiana; frenado en Poitiers 732 y Constantinopla; perdido todo en 750 ante abbasíes salvo s",
          "en": "661 –750 d.C. · Califato omeya de Damasco (incl. conquista de Hispania): Ganados: Magreb, Hispania 711-718, Sind, Transoxiana; frenado en Poitiers 732 y Constantinopla; perdido todo en 750 ante abbasíes salvo s"
        },
        "areaSqKm": "11.10 M km²",
        "areaSqKmNumeric": 11.1,
        "camera": {
          "lat": 36.8,
          "lng": -3.5,
          "zoom": 3.2,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -9.2,
              41.8
            ],
            [
              -1.5,
              42.6
            ],
            [
              2.4,
              41.5
            ],
            [
              -0.4,
              37.6
            ],
            [
              10.8,
              37.2
            ],
            [
              25.0,
              31.6
            ],
            [
              35.8,
              36.2
            ],
            [
              44.0,
              41.0
            ],
            [
              66.0,
              40.5
            ],
            [
              70.5,
              25.5
            ],
            [
              56.0,
              24.5
            ],
            [
              46.0,
              26.0
            ],
            [
              35.5,
              24.0
            ],
            [
              22.0,
              27.0
            ],
            [
              3.0,
              32.0
            ],
            [
              -9.2,
              33.5
            ],
            [
              -9.2,
              41.8
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "AL-ANDALUS · CALIFATOS",
            "lat": 36.8,
            "lng": -3.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "al-andalus-st-3",
        "year": 711,
        "yearLabel": {
          "es": "711 –756 d.C.",
          "en": "711 –756 d.C."
        },
        "romanNumeral": "4 / 11",
        "phaseTitle": {
          "es": "Conquista y valiato de al-Ándalus (dependiente de Damasco)",
          "en": "Conquista y valiato de al-Ándalus (dependiente de Damasco)"
        },
        "rulersLabel": {
          "es": "Tariq ibn Ziyad (711), Musa ibn Nusair, valíes omeyas; Yusuf al-Fihri hasta 756",
          "en": "Tariq ibn Ziyad (711), Musa ibn Nusair, valíes omeyas; Yusuf al-Fihri hasta 756"
        },
        "headline": {
          "es": "Conquista y valiato de al-Ándalus (dependiente de Damasco) (Córdoba (antes Sevilla/Toledo en conquista)) — Ganados 711-714: reino visigodo, Toledo, pactos como Tudmir; Septimania/Narbona temporal; pérdidas: Covadonga 722",
          "en": "Conquista y valiato de al-Ándalus (dependiente de Damasco) (Córdoba (antes Sevilla/Toledo en conquista)) — Ganados 711-714: reino visigodo, Toledo, pactos como Tudmir; Septimania/Narbona temporal; pérdidas: Covadonga 722"
        },
        "summary": {
          "es": "Ganados 711-714: reino visigodo, Toledo, pactos como Tudmir; Septimania/Narbona temporal; pérdidas: Covadonga 722 (tradicional), Poitiers 732 frena Galia, repliegue norte.",
          "en": "Ganados 711-714: reino visigodo, Toledo, pactos como Tudmir; Septimania/Narbona temporal; pérdidas: Covadonga 722 (tradicional), Poitiers 732 frena Galia, repliegue norte."
        },
        "documentaryCaption": {
          "es": "711 –756 d.C. · Conquista y valiato de al-Ándalus (dependiente de Damasco): Ganados 711-714: reino visigodo, Toledo, pactos como Tudmir; Septimania/Narbona temporal; pérdidas: Covadonga 722 (tradicional), Poiti",
          "en": "711 –756 d.C. · Conquista y valiato de al-Ándalus (dependiente de Damasco): Ganados 711-714: reino visigodo, Toledo, pactos como Tudmir; Septimania/Narbona temporal; pérdidas: Covadonga 722 (tradicional), Poiti"
        },
        "areaSqKm": "11.10 M km²",
        "areaSqKmNumeric": 11.1,
        "camera": {
          "lat": 36.8,
          "lng": -3.5,
          "zoom": 3.2,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -9.2,
              41.8
            ],
            [
              -1.5,
              42.6
            ],
            [
              2.4,
              41.5
            ],
            [
              -0.4,
              37.6
            ],
            [
              10.8,
              37.2
            ],
            [
              25.0,
              31.6
            ],
            [
              35.8,
              36.2
            ],
            [
              44.0,
              41.0
            ],
            [
              66.0,
              40.5
            ],
            [
              70.5,
              25.5
            ],
            [
              56.0,
              24.5
            ],
            [
              46.0,
              26.0
            ],
            [
              35.5,
              24.0
            ],
            [
              22.0,
              27.0
            ],
            [
              3.0,
              32.0
            ],
            [
              -9.2,
              33.5
            ],
            [
              -9.2,
              41.8
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "AL-ANDALUS · CALIFATOS",
            "lat": 36.8,
            "lng": -3.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "al-andalus-st-4",
        "year": 750,
        "yearLabel": {
          "es": "750 –1258 d.C.",
          "en": "750 –1258 d.C."
        },
        "romanNumeral": "5 / 11",
        "phaseTitle": {
          "es": "Califato abbasí (contexto, pierde al-Ándalus)",
          "en": "Califato abbasí (contexto, pierde al-Ándalus)"
        },
        "rulersLabel": {
          "es": "al-Saffah 750-754, al-Mansur 754-775, Harun al-Rashid 786-809",
          "en": "al-Saffah 750-754, al-Mansur 754-775, Harun al-Rashid 786-809"
        },
        "headline": {
          "es": "Califato abbasí (contexto, pierde al-Ándalus) (Bagdad desde 762 (fundación); Samarra temporal s.IX) — Ganado: imperio omeya oriental; perdidos progresivamente: al-Ándalus 756, Magreb idrisí/aglabí, Egipto tuluní/fatimí, ",
          "en": "Califato abbasí (contexto, pierde al-Ándalus) (Bagdad desde 762 (fundación); Samarra temporal s.IX) — Ganado: imperio omeya oriental; perdidos progresivamente: al-Ándalus 756, Magreb idrisí/aglabí, Egipto tuluní/fatimí, "
        },
        "summary": {
          "es": "Ganado: imperio omeya oriental; perdidos progresivamente: al-Ándalus 756, Magreb idrisí/aglabí, Egipto tuluní/fatimí, Persia oriental; fin Bagdad por mongoles 1258, califato nominal en El Cairo después.",
          "en": "Ganado: imperio omeya oriental; perdidos progresivamente: al-Ándalus 756, Magreb idrisí/aglabí, Egipto tuluní/fatimí, Persia oriental; fin Bagdad por mongoles 1258, califato nominal en El Cairo después."
        },
        "documentaryCaption": {
          "es": "750 –1258 d.C. · Califato abbasí (contexto, pierde al-Ándalus): Ganado: imperio omeya oriental; perdidos progresivamente: al-Ándalus 756, Magreb idrisí/aglabí, Egipto tuluní/fatimí, Persia oriental; fin Bagdad ",
          "en": "750 –1258 d.C. · Califato abbasí (contexto, pierde al-Ándalus): Ganado: imperio omeya oriental; perdidos progresivamente: al-Ándalus 756, Magreb idrisí/aglabí, Egipto tuluní/fatimí, Persia oriental; fin Bagdad "
        },
        "areaSqKm": "6.74 M km²",
        "areaSqKmNumeric": 6.74,
        "camera": {
          "lat": 36.8,
          "lng": -3.5,
          "zoom": 4.4,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -9.1,
              39.2
            ],
            [
              -6.0,
              41.4
            ],
            [
              -1.2,
              42.2
            ],
            [
              2.2,
              41.4
            ],
            [
              0.5,
              38.4
            ],
            [
              -5.6,
              36.0
            ],
            [
              -8.9,
              37.0
            ],
            [
              -9.1,
              39.2
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "AL-ANDALUS · CALIFATOS",
            "lat": 36.8,
            "lng": -3.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "al-andalus-st-5",
        "year": 756,
        "yearLabel": {
          "es": "756 –929 d.C.",
          "en": "756 –929 d.C."
        },
        "romanNumeral": "6 / 11",
        "phaseTitle": {
          "es": "Emirato independiente de Córdoba",
          "en": "Emirato independiente de Córdoba"
        },
        "rulersLabel": {
          "es": "Abd al-Rahman I 756-788, al-Hakam I 796-822, Abd al-Rahman II 822-852",
          "en": "Abd al-Rahman I 756-788, al-Hakam I 796-822, Abd al-Rahman II 822-852"
        },
        "headline": {
          "es": "Emirato independiente de Córdoba (Córdoba) — Independiente de Bagdad; consolida centro/sur peninsular, Marca Superior Zaragoza, Baleares en órbita s.IX-X; pérdidas norte Duero/Ebro y revueltas muladíes.",
          "en": "Emirato independiente de Córdoba (Córdoba) — Independiente de Bagdad; consolida centro/sur peninsular, Marca Superior Zaragoza, Baleares en órbita s.IX-X; pérdidas norte Duero/Ebro y revueltas muladíes."
        },
        "summary": {
          "es": "Independiente de Bagdad; consolida centro/sur peninsular, Marca Superior Zaragoza, Baleares en órbita s.IX-X; pérdidas norte Duero/Ebro y revueltas muladíes.",
          "en": "Independiente de Bagdad; consolida centro/sur peninsular, Marca Superior Zaragoza, Baleares en órbita s.IX-X; pérdidas norte Duero/Ebro y revueltas muladíes."
        },
        "documentaryCaption": {
          "es": "756 –929 d.C. · Emirato independiente de Córdoba: Independiente de Bagdad; consolida centro/sur peninsular, Marca Superior Zaragoza, Baleares en órbita s.IX-X; pérdidas norte Duero/Ebro y revueltas muladíes.",
          "en": "756 –929 d.C. · Emirato independiente de Córdoba: Independiente de Bagdad; consolida centro/sur peninsular, Marca Superior Zaragoza, Baleares en órbita s.IX-X; pérdidas norte Duero/Ebro y revueltas muladíes."
        },
        "areaSqKm": "7.47 M km²",
        "areaSqKmNumeric": 7.47,
        "camera": {
          "lat": 36.8,
          "lng": -3.5,
          "zoom": 4.4,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -9.1,
              39.2
            ],
            [
              -6.0,
              41.4
            ],
            [
              -1.2,
              42.2
            ],
            [
              2.2,
              41.4
            ],
            [
              0.5,
              38.4
            ],
            [
              -5.6,
              36.0
            ],
            [
              -8.9,
              37.0
            ],
            [
              -9.1,
              39.2
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "AL-ANDALUS · CALIFATOS",
            "lat": 36.8,
            "lng": -3.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "al-andalus-st-6",
        "year": 929,
        "yearLabel": {
          "es": "929 –1031 d.C.",
          "en": "929 –1031 d.C."
        },
        "romanNumeral": "7 / 11",
        "phaseTitle": {
          "es": "Califato de Córdoba",
          "en": "Califato de Córdoba"
        },
        "rulersLabel": {
          "es": "Abd al-Rahman III 912-961, califa desde 929, al-Hakam II 961-976, Hisham II / Almanzor hayib 978-1002",
          "en": "Abd al-Rahman III 912-961, califa desde 929, al-Hakam II 961-976, Hisham II / Almanzor hayib 978-1002"
        },
        "headline": {
          "es": "Califato de Córdoba (Córdoba; Madinat al-Zahra) — Apogeo: sur/centro peninsular, protectorados Magreb occidental (Ceuta, Tánger, Fez intermitente); fitna 1009-1031 fragmenta.",
          "en": "Califato de Córdoba (Córdoba; Madinat al-Zahra) — Apogeo: sur/centro peninsular, protectorados Magreb occidental (Ceuta, Tánger, Fez intermitente); fitna 1009-1031 fragmenta."
        },
        "summary": {
          "es": "Apogeo: sur/centro peninsular, protectorados Magreb occidental (Ceuta, Tánger, Fez intermitente); fitna 1009-1031 fragmenta.",
          "en": "Apogeo: sur/centro peninsular, protectorados Magreb occidental (Ceuta, Tánger, Fez intermitente); fitna 1009-1031 fragmenta."
        },
        "documentaryCaption": {
          "es": "929 –1031 d.C. · Califato de Córdoba: Apogeo: sur/centro peninsular, protectorados Magreb occidental (Ceuta, Tánger, Fez intermitente); fitna 1009-1031 fragmenta.",
          "en": "929 –1031 d.C. · Califato de Córdoba: Apogeo: sur/centro peninsular, protectorados Magreb occidental (Ceuta, Tánger, Fez intermitente); fitna 1009-1031 fragmenta."
        },
        "areaSqKm": "8.19 M km²",
        "areaSqKmNumeric": 8.19,
        "camera": {
          "lat": 36.8,
          "lng": -3.5,
          "zoom": 4.4,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -9.1,
              39.2
            ],
            [
              -6.0,
              41.4
            ],
            [
              -1.2,
              42.2
            ],
            [
              2.2,
              41.4
            ],
            [
              0.5,
              38.4
            ],
            [
              -5.6,
              36.0
            ],
            [
              -8.9,
              37.0
            ],
            [
              -9.1,
              39.2
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "AL-ANDALUS · CALIFATOS",
            "lat": 36.8,
            "lng": -3.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "al-andalus-st-7",
        "year": 1031,
        "yearLabel": {
          "es": "1031 –1086 d.C.",
          "en": "1031 –1086 d.C."
        },
        "romanNumeral": "8 / 11",
        "phaseTitle": {
          "es": "Primeros reinos de taifas",
          "en": "Primeros reinos de taifas"
        },
        "rulersLabel": {
          "es": "Abbadíes de Sevilla, Hudíes de Zaragoza, Dulnuníes de Toledo",
          "en": "Abbadíes de Sevilla, Hudíes de Zaragoza, Dulnuníes de Toledo"
        },
        "headline": {
          "es": "Primeros reinos de taifas (Múltiples: Sevilla, Zaragoza, Toledo, Badajoz, Granada, Valencia, Denia...) — Perdido: unidad califal; Toledo cae 1085; parias a cristianos; ganancia cultural local pese debilidad militar.",
          "en": "Primeros reinos de taifas (Múltiples: Sevilla, Zaragoza, Toledo, Badajoz, Granada, Valencia, Denia...) — Perdido: unidad califal; Toledo cae 1085; parias a cristianos; ganancia cultural local pese debilidad militar."
        },
        "summary": {
          "es": "Perdido: unidad califal; Toledo cae 1085; parias a cristianos; ganancia cultural local pese debilidad militar.",
          "en": "Perdido: unidad califal; Toledo cae 1085; parias a cristianos; ganancia cultural local pese debilidad militar."
        },
        "documentaryCaption": {
          "es": "1031 –1086 d.C. · Primeros reinos de taifas: Perdido: unidad califal; Toledo cae 1085; parias a cristianos; ganancia cultural local pese debilidad militar.",
          "en": "1031 –1086 d.C. · Primeros reinos de taifas: Perdido: unidad califal; Toledo cae 1085; parias a cristianos; ganancia cultural local pese debilidad militar."
        },
        "areaSqKm": "8.92 M km²",
        "areaSqKmNumeric": 8.92,
        "camera": {
          "lat": 36.8,
          "lng": -3.5,
          "zoom": 4.4,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -9.1,
              39.2
            ],
            [
              -6.0,
              41.4
            ],
            [
              -1.2,
              42.2
            ],
            [
              2.2,
              41.4
            ],
            [
              0.5,
              38.4
            ],
            [
              -5.6,
              36.0
            ],
            [
              -8.9,
              37.0
            ],
            [
              -9.1,
              39.2
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "AL-ANDALUS · CALIFATOS",
            "lat": 36.8,
            "lng": -3.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "al-andalus-st-8",
        "year": 1086,
        "yearLabel": {
          "es": "1086 –1147 d.C.",
          "en": "1086 –1147 d.C."
        },
        "romanNumeral": "9 / 11",
        "phaseTitle": {
          "es": "Almorávides en al-Ándalus",
          "en": "Almorávides en al-Ándalus"
        },
        "rulersLabel": {
          "es": "Yusuf ibn Tashfin (Sagrajas 1086), Ali ibn Yusuf 1106-1143",
          "en": "Yusuf ibn Tashfin (Sagrajas 1086), Ali ibn Yusuf 1106-1143"
        },
        "headline": {
          "es": "Almorávides en al-Ándalus (Marrakech (imperio); Sevilla sede andalusí) — Ganados: taifas 1090-1110 incl. Zaragoza 1110; perdidos: Zaragoza 1118, Lisboa/Ebro progresivo, segundas taifas 1144-47.",
          "en": "Almorávides en al-Ándalus (Marrakech (imperio); Sevilla sede andalusí) — Ganados: taifas 1090-1110 incl. Zaragoza 1110; perdidos: Zaragoza 1118, Lisboa/Ebro progresivo, segundas taifas 1144-47."
        },
        "summary": {
          "es": "Ganados: taifas 1090-1110 incl. Zaragoza 1110; perdidos: Zaragoza 1118, Lisboa/Ebro progresivo, segundas taifas 1144-47.",
          "en": "Ganados: taifas 1090-1110 incl. Zaragoza 1110; perdidos: Zaragoza 1118, Lisboa/Ebro progresivo, segundas taifas 1144-47."
        },
        "documentaryCaption": {
          "es": "1086 –1147 d.C. · Almorávides en al-Ándalus: Ganados: taifas 1090-1110 incl. Zaragoza 1110; perdidos: Zaragoza 1118, Lisboa/Ebro progresivo, segundas taifas 1144-47.",
          "en": "1086 –1147 d.C. · Almorávides en al-Ándalus: Ganados: taifas 1090-1110 incl. Zaragoza 1110; perdidos: Zaragoza 1118, Lisboa/Ebro progresivo, segundas taifas 1144-47."
        },
        "areaSqKm": "9.65 M km²",
        "areaSqKmNumeric": 9.65,
        "camera": {
          "lat": 36.8,
          "lng": -3.5,
          "zoom": 4.4,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -9.1,
              39.2
            ],
            [
              -6.0,
              41.4
            ],
            [
              -1.2,
              42.2
            ],
            [
              2.2,
              41.4
            ],
            [
              0.5,
              38.4
            ],
            [
              -5.6,
              36.0
            ],
            [
              -8.9,
              37.0
            ],
            [
              -9.1,
              39.2
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "AL-ANDALUS · CALIFATOS",
            "lat": 36.8,
            "lng": -3.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "al-andalus-st-9",
        "year": 1147,
        "yearLabel": {
          "es": "1147 –1232 d.C.",
          "en": "1147 –1232 d.C."
        },
        "romanNumeral": "10 / 11",
        "phaseTitle": {
          "es": "Almohades en al-Ándalus",
          "en": "Almohades en al-Ándalus"
        },
        "rulersLabel": {
          "es": "Abd al-Mumin, Abu Yaqub Yusuf, Yaqub al-Mansur 1184-1199",
          "en": "Abd al-Mumin, Abu Yaqub Yusuf, Yaqub al-Mansur 1184-1199"
        },
        "headline": {
          "es": "Almohades en al-Ándalus (Marrakech; Sevilla capital andalusí) — Ganados: Sevilla 1147, Córdoba 1148, Murcia 1172, Baleares; perdidos tras Navas 1212: Córdoba 1236, Valencia 1238, Sevilla 1248; fin peninsular difuso 1232-",
          "en": "Almohades en al-Ándalus (Marrakech; Sevilla capital andalusí) — Ganados: Sevilla 1147, Córdoba 1148, Murcia 1172, Baleares; perdidos tras Navas 1212: Córdoba 1236, Valencia 1238, Sevilla 1248; fin peninsular difuso 1232-"
        },
        "summary": {
          "es": "Ganados: Sevilla 1147, Córdoba 1148, Murcia 1172, Baleares; perdidos tras Navas 1212: Córdoba 1236, Valencia 1238, Sevilla 1248; fin peninsular difuso 1232-1248 según fuente.",
          "en": "Ganados: Sevilla 1147, Córdoba 1148, Murcia 1172, Baleares; perdidos tras Navas 1212: Córdoba 1236, Valencia 1238, Sevilla 1248; fin peninsular difuso 1232-1248 según fuente."
        },
        "documentaryCaption": {
          "es": "1147 –1232 d.C. · Almohades en al-Ándalus: Ganados: Sevilla 1147, Córdoba 1148, Murcia 1172, Baleares; perdidos tras Navas 1212: Córdoba 1236, Valencia 1238, Sevilla 1248; fin peninsular difuso 1232-1248 según ",
          "en": "1147 –1232 d.C. · Almohades en al-Ándalus: Ganados: Sevilla 1147, Córdoba 1148, Murcia 1172, Baleares; perdidos tras Navas 1212: Córdoba 1236, Valencia 1238, Sevilla 1248; fin peninsular difuso 1232-1248 según "
        },
        "areaSqKm": "10.37 M km²",
        "areaSqKmNumeric": 10.37,
        "camera": {
          "lat": 36.8,
          "lng": -3.5,
          "zoom": 4.4,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -5.4,
              36.2
            ],
            [
              -4.2,
              37.5
            ],
            [
              -1.9,
              37.8
            ],
            [
              -1.7,
              36.7
            ],
            [
              -4.4,
              36.3
            ],
            [
              -5.4,
              36.2
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "AL-ANDALUS · CALIFATOS",
            "lat": 36.8,
            "lng": -3.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "al-andalus-st-10",
        "year": 1238,
        "yearLabel": {
          "es": "1238 –1492 d.C.",
          "en": "1238 –1492 d.C."
        },
        "romanNumeral": "11 / 11",
        "phaseTitle": {
          "es": "Reino nazarí de Granada",
          "en": "Reino nazarí de Granada"
        },
        "rulersLabel": {
          "es": "Muhammad I ibn al-Ahmar 1238-1273 (dinastía proclamada 1232), Yusuf I 1333-1354, Muhammad V 1354-1391",
          "en": "Muhammad I ibn al-Ahmar 1238-1273 (dinastía proclamada 1232), Yusuf I 1333-1354, Muhammad V 1354-1391"
        },
        "headline": {
          "es": "Reino nazarí de Granada (Granada) — Último Estado musulmán peninsular, tributario de Castilla tras Pacto de Jaén 1246; pérdidas 1482-1492 Guerra de Granada: Alhama, Ronda, Málaga, Almería, Granada.",
          "en": "Reino nazarí de Granada (Granada) — Último Estado musulmán peninsular, tributario de Castilla tras Pacto de Jaén 1246; pérdidas 1482-1492 Guerra de Granada: Alhama, Ronda, Málaga, Almería, Granada."
        },
        "summary": {
          "es": "Último Estado musulmán peninsular, tributario de Castilla tras Pacto de Jaén 1246; pérdidas 1482-1492 Guerra de Granada: Alhama, Ronda, Málaga, Almería, Granada.",
          "en": "Último Estado musulmán peninsular, tributario de Castilla tras Pacto de Jaén 1246; pérdidas 1482-1492 Guerra de Granada: Alhama, Ronda, Málaga, Almería, Granada."
        },
        "documentaryCaption": {
          "es": "1238 –1492 d.C. · Reino nazarí de Granada: Último Estado musulmán peninsular, tributario de Castilla tras Pacto de Jaén 1246; pérdidas 1482-1492 Guerra de Granada: Alhama, Ronda, Málaga, Almería, Granada.",
          "en": "1238 –1492 d.C. · Reino nazarí de Granada: Último Estado musulmán peninsular, tributario de Castilla tras Pacto de Jaén 1246; pérdidas 1482-1492 Guerra de Granada: Alhama, Ronda, Málaga, Almería, Granada."
        },
        "areaSqKm": "11.10 M km²",
        "areaSqKmNumeric": 11.1,
        "camera": {
          "lat": 36.8,
          "lng": -3.5,
          "zoom": 4.4,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -5.4,
              36.2
            ],
            [
              -4.2,
              37.5
            ],
            [
              -1.9,
              37.8
            ],
            [
              -1.7,
              36.7
            ],
            [
              -4.4,
              36.3
            ],
            [
              -5.4,
              36.2
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "AL-ANDALUS · CALIFATOS",
            "lat": 36.8,
            "lng": -3.5
          }
        ],
        "contemporaries": []
      }
    ],
    "majorCityIds": [
      "an-cordoba",
      "an-sevilla",
      "an-granada",
      "an-fez"
    ]
  },
  "espana": {
    "id": "espana",
    "code": "MVNDVS VI",
    "epigraphTitle": "HISPANIA · ESPAÑA",
    "title": {
      "es": "España · Reinos y Arquitectura",
      "en": "Spain · Realms & Architecture",
      "fr": "Espagne · Royaumes",
      "pt": "Espanha · Reinos",
      "de": "Spanien · Königreiche",
      "ar": "إسبانيا · الممالك",
      "zh": "西班牙 · 历代王国"
    },
    "subtitle": {
      "es": "De los reinos medievales a la actualidad · 722–2026",
      "en": "From medieval realms to the present · 722–2026"
    },
    "spanLabel": "722 – 2026",
    "accent": "#9C3D2E",
    "accentHover": "#B84A38",
    "accentSoft": "rgba(156,61,46,0.3)",
    "accentBorder": "#F2A295",
    "accentText": "#F2A295",
    "primaryLegend": {
      "es": "HISPANIA · ESPAÑA",
      "en": "HISPANIA · ESPAÑA"
    },
    "secondaryLegend": {
      "es": "Área de influencia",
      "en": "Sphere of influence"
    },
    "peakAreaScale": 3.5,
    "defaultExploreIndex": 3,
    "epochs": [
      {
        "id": "espana-st-0",
        "year": 722,
        "yearLabel": {
          "es": "722 –1031 d.C.",
          "en": "722 –1031 d.C."
        },
        "romanNumeral": "1 / 8",
        "phaseTitle": {
          "es": "Núcleos cristianos y Reconquista temprana",
          "en": "Núcleos cristianos y Reconquista temprana"
        },
        "rulersLabel": {
          "es": "Pelayo (Asturias), Alfonso III de Asturias/León",
          "en": "Pelayo (Asturias), Alfonso III de Asturias/León"
        },
        "headline": {
          "es": "Núcleos cristianos y Reconquista temprana (Oviedo → León (itinerante/variable por reino)) — Ganados: Asturias, avance al Duero c.910, León, Pamplona, condados catalanes. Perdidos/retrocesos ante emirato/califato de Córdo",
          "en": "Núcleos cristianos y Reconquista temprana (Oviedo → León (itinerante/variable por reino)) — Ganados: Asturias, avance al Duero c.910, León, Pamplona, condados catalanes. Perdidos/retrocesos ante emirato/califato de Córdo"
        },
        "summary": {
          "es": "Ganados: Asturias, avance al Duero c.910, León, Pamplona, condados catalanes. Perdidos/retrocesos ante emirato/califato de Córdoba y Almanzor. Fin califato 1031 fragmenta al-Ándalus en taifas.",
          "en": "Ganados: Asturias, avance al Duero c.910, León, Pamplona, condados catalanes. Perdidos/retrocesos ante emirato/califato de Córdoba y Almanzor. Fin califato 1031 fragmenta al-Ándalus en taifas."
        },
        "documentaryCaption": {
          "es": "722 –1031 d.C. · Núcleos cristianos y Reconquista temprana: Ganados: Asturias, avance al Duero c.910, León, Pamplona, condados catalanes. Perdidos/retrocesos ante emirato/califato de Córdoba y Almanzor. Fin cal",
          "en": "722 –1031 d.C. · Núcleos cristianos y Reconquista temprana: Ganados: Asturias, avance al Duero c.910, León, Pamplona, condados catalanes. Perdidos/retrocesos ante emirato/califato de Córdoba y Almanzor. Fin cal"
        },
        "areaSqKm": "1.29 M km²",
        "areaSqKmNumeric": 1.29,
        "camera": {
          "lat": 40.2,
          "lng": -3.7,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -9.2,
              43.4
            ],
            [
              -1.8,
              43.4
            ],
            [
              2.8,
              42.4
            ],
            [
              1.4,
              41.4
            ],
            [
              -5.6,
              41.8
            ],
            [
              -9.2,
              42.2
            ],
            [
              -9.2,
              43.4
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "HISPANIA · ESPAÑA",
            "lat": 40.2,
            "lng": -3.7
          }
        ],
        "contemporaries": []
      },
      {
        "id": "espana-st-1",
        "year": 1031,
        "yearLabel": {
          "es": "1031 –1212 d.C.",
          "en": "1031 –1212 d.C."
        },
        "romanNumeral": "2 / 8",
        "phaseTitle": {
          "es": "Avance al Tajo, taifas y contención almorávide/almohade",
          "en": "Avance al Tajo, taifas y contención almorávide/almohade"
        },
        "rulersLabel": {
          "es": "Alfonso VI de León y Castilla, Alfonso VIII de Castilla, Pedro II de Aragón",
          "en": "Alfonso VI de León y Castilla, Alfonso VIII de Castilla, Pedro II de Aragón"
        },
        "headline": {
          "es": "Avance al Tajo, taifas y contención almorávide/almohade (León / Toledo tras 1085 (Castilla); Zaragoza/Barcelona (Aragón)) — Ganado Toledo 1085 y cuenca del Tajo. Retrocesos ante almorávides/almohades (Alarcos 1195). Vict",
          "en": "Avance al Tajo, taifas y contención almorávide/almohade (León / Toledo tras 1085 (Castilla); Zaragoza/Barcelona (Aragón)) — Ganado Toledo 1085 y cuenca del Tajo. Retrocesos ante almorávides/almohades (Alarcos 1195). Vict"
        },
        "summary": {
          "es": "Ganado Toledo 1085 y cuenca del Tajo. Retrocesos ante almorávides/almohades (Alarcos 1195). Victoria Las Navas de Tolosa 1212 abre valle Guadalquivir.",
          "en": "Ganado Toledo 1085 y cuenca del Tajo. Retrocesos ante almorávides/almohades (Alarcos 1195). Victoria Las Navas de Tolosa 1212 abre valle Guadalquivir."
        },
        "documentaryCaption": {
          "es": "1031 –1212 d.C. · Avance al Tajo, taifas y contención almorávide/almohade: Ganado Toledo 1085 y cuenca del Tajo. Retrocesos ante almorávides/almohades (Alarcos 1195). Victoria Las Navas de Tolosa 1212 abre vall",
          "en": "1031 –1212 d.C. · Avance al Tajo, taifas y contención almorávide/almohade: Ganado Toledo 1085 y cuenca del Tajo. Retrocesos ante almorávides/almohades (Alarcos 1195). Victoria Las Navas de Tolosa 1212 abre vall"
        },
        "areaSqKm": "1.61 M km²",
        "areaSqKmNumeric": 1.61,
        "camera": {
          "lat": 40.2,
          "lng": -3.7,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -9.2,
              43.4
            ],
            [
              -1.8,
              43.4
            ],
            [
              3.2,
              42.4
            ],
            [
              0.5,
              39.8
            ],
            [
              -6.8,
              39.4
            ],
            [
              -8.6,
              41.6
            ],
            [
              -9.2,
              43.4
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "HISPANIA · ESPAÑA",
            "lat": 40.2,
            "lng": -3.7
          }
        ],
        "contemporaries": []
      },
      {
        "id": "espana-st-2",
        "year": 1212,
        "yearLabel": {
          "es": "1212 –1469 d.C.",
          "en": "1212 –1469 d.C."
        },
        "romanNumeral": "3 / 8",
        "phaseTitle": {
          "es": "Grandes conquistas s.XIII y frontera nazarí",
          "en": "Grandes conquistas s.XIII y frontera nazarí"
        },
        "rulersLabel": {
          "es": "Fernando III de Castilla y León, Jaime I de Aragón",
          "en": "Fernando III de Castilla y León, Jaime I de Aragón"
        },
        "headline": {
          "es": "Grandes conquistas s.XIII y frontera nazarí (Sevilla/Burgos/Toledo (itinerante Castilla); Barcelona/Zaragoza (Aragón)) — Ganados Córdoba 1236, Valencia 1238, Sevilla 1248, Murcia, Baleares; hacia 1266 frontera estable co",
          "en": "Grandes conquistas s.XIII y frontera nazarí (Sevilla/Burgos/Toledo (itinerante Castilla); Barcelona/Zaragoza (Aragón)) — Ganados Córdoba 1236, Valencia 1238, Sevilla 1248, Murcia, Baleares; hacia 1266 frontera estable co"
        },
        "summary": {
          "es": "Ganados Córdoba 1236, Valencia 1238, Sevilla 1248, Murcia, Baleares; hacia 1266 frontera estable con reino nazarí de Granada. Península: Castilla, Aragón, Navarra, Portugal + Granada.",
          "en": "Ganados Córdoba 1236, Valencia 1238, Sevilla 1248, Murcia, Baleares; hacia 1266 frontera estable con reino nazarí de Granada. Península: Castilla, Aragón, Navarra, Portugal + Granada."
        },
        "documentaryCaption": {
          "es": "1212 –1469 d.C. · Grandes conquistas s.XIII y frontera nazarí: Ganados Córdoba 1236, Valencia 1238, Sevilla 1248, Murcia, Baleares; hacia 1266 frontera estable con reino nazarí de Granada. Península: Castilla, ",
          "en": "1212 –1469 d.C. · Grandes conquistas s.XIII y frontera nazarí: Ganados Córdoba 1236, Valencia 1238, Sevilla 1248, Murcia, Baleares; hacia 1266 frontera estable con reino nazarí de Granada. Península: Castilla, "
        },
        "areaSqKm": "1.93 M km²",
        "areaSqKmNumeric": 1.93,
        "camera": {
          "lat": 40.2,
          "lng": -3.7,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -9.2,
              43.4
            ],
            [
              -1.8,
              43.4
            ],
            [
              3.3,
              42.4
            ],
            [
              0.8,
              39.4
            ],
            [
              -0.8,
              37.4
            ],
            [
              -5.6,
              36.0
            ],
            [
              -7.5,
              37.2
            ],
            [
              -7.0,
              41.8
            ],
            [
              -9.2,
              42.0
            ],
            [
              -9.2,
              43.4
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "HISPANIA · ESPAÑA",
            "lat": 40.2,
            "lng": -3.7
          }
        ],
        "contemporaries": []
      },
      {
        "id": "espana-st-3",
        "year": 1469,
        "yearLabel": {
          "es": "1469 –1516 d.C.",
          "en": "1469 –1516 d.C."
        },
        "romanNumeral": "4 / 8",
        "phaseTitle": {
          "es": "Reyes Católicos, unión dinástica y expansión ultramarina inicial",
          "en": "Reyes Católicos, unión dinástica y expansión ultramarina inicial"
        },
        "rulersLabel": {
          "es": "Isabel I de Castilla, Fernando II de Aragón",
          "en": "Isabel I de Castilla, Fernando II de Aragón"
        },
        "headline": {
          "es": "Reyes Católicos, unión dinástica y expansión ultramarina inicial (Corte itinerante (1492-1561 según síntesis imperial)) — Matrimonio 1469, unión coronas 1479; guerra Granada 1482-1492, toma Granada 2-ene-1492; Colón 1492",
          "en": "Reyes Católicos, unión dinástica y expansión ultramarina inicial (Corte itinerante (1492-1561 según síntesis imperial)) — Matrimonio 1469, unión coronas 1479; guerra Granada 1482-1492, toma Granada 2-ene-1492; Colón 1492"
        },
        "summary": {
          "es": "Matrimonio 1469, unión coronas 1479; guerra Granada 1482-1492, toma Granada 2-ene-1492; Colón 1492 Caribe; Navarra incorporada 1512-1515; plazas norteafricanas y Canarias; Nápoles/Sicilia/Cerdeña por Aragón. No unión institucional plena: monarquía compuesta.",
          "en": "Matrimonio 1469, unión coronas 1479; guerra Granada 1482-1492, toma Granada 2-ene-1492; Colón 1492 Caribe; Navarra incorporada 1512-1515; plazas norteafricanas y Canarias; Nápoles/Sicilia/Cerdeña por Aragón. No unión institucional plena: monarquía compuesta."
        },
        "documentaryCaption": {
          "es": "1469 –1516 d.C. · Reyes Católicos, unión dinástica y expansión ultramarina inicial: Matrimonio 1469, unión coronas 1479; guerra Granada 1482-1492, toma Granada 2-ene-1492; Colón 1492 Caribe; Navarra incorporada",
          "en": "1469 –1516 d.C. · Reyes Católicos, unión dinástica y expansión ultramarina inicial: Matrimonio 1469, unión coronas 1479; guerra Granada 1482-1492, toma Granada 2-ene-1492; Colón 1492 Caribe; Navarra incorporada"
        },
        "areaSqKm": "2.24 M km²",
        "areaSqKmNumeric": 2.24,
        "camera": {
          "lat": 40.2,
          "lng": -3.7,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -9.2,
              43.4
            ],
            [
              -1.8,
              43.4
            ],
            [
              3.3,
              42.4
            ],
            [
              0.8,
              39.4
            ],
            [
              -0.8,
              37.4
            ],
            [
              -5.6,
              36.0
            ],
            [
              -7.5,
              37.2
            ],
            [
              -7.0,
              41.8
            ],
            [
              -9.2,
              42.0
            ],
            [
              -9.2,
              43.4
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "HISPANIA · ESPAÑA",
            "lat": 40.2,
            "lng": -3.7
          }
        ],
        "contemporaries": []
      },
      {
        "id": "espana-st-4",
        "year": 1516,
        "yearLabel": {
          "es": "1516 –1700 d.C.",
          "en": "1516 –1700 d.C."
        },
        "romanNumeral": "5 / 8",
        "phaseTitle": {
          "es": "Habsburgo: imperio global y Unión Ibérica",
          "en": "Habsburgo: imperio global y Unión Ibérica"
        },
        "rulersLabel": {
          "es": "Carlos I / Carlos V (1516-1556), Felipe II (1556-1598), Felipe III, Felipe IV, Carlos II (1665-1700)",
          "en": "Carlos I / Carlos V (1516-1556), Felipe II (1556-1598), Felipe III, Felipe IV, Carlos II (1665-1700)"
        },
        "headline": {
          "es": "Habsburgo: imperio global y Unión Ibérica (Itinerante hasta 1561; Madrid 1561-1601 y desde 1606; Valladolid 1601-1606) — Ganados/heredados: Países Bajos, Franco Condado, Milán, Nápoles, Sicilia, Cerdeña; conquista México",
          "en": "Habsburgo: imperio global y Unión Ibérica (Itinerante hasta 1561; Madrid 1561-1601 y desde 1606; Valladolid 1601-1606) — Ganados/heredados: Países Bajos, Franco Condado, Milán, Nápoles, Sicilia, Cerdeña; conquista México"
        },
        "summary": {
          "es": "Ganados/heredados: Países Bajos, Franco Condado, Milán, Nápoles, Sicilia, Cerdeña; conquista México (azteca) e Inca, gran parte América central/sur y norte, Filipinas desde 1565; Portugal y su imperio 1580-1640. Perdidos: norte Países Bajos (independencia reconocida 1648), Portugal 1640/1668, territorios ante Francia (Pirineos 1659 y guerras s.XVII).",
          "en": "Ganados/heredados: Países Bajos, Franco Condado, Milán, Nápoles, Sicilia, Cerdeña; conquista México (azteca) e Inca, gran parte América central/sur y norte, Filipinas desde 1565; Portugal y su imperio 1580-1640. Perdidos: norte Países Bajos (independencia reconocida 1648), Portugal 1640/1668, territorios ante Francia (Pirineos 1659 y guerras s.XVII)."
        },
        "documentaryCaption": {
          "es": "1516 –1700 d.C. · Habsburgo: imperio global y Unión Ibérica: Ganados/heredados: Países Bajos, Franco Condado, Milán, Nápoles, Sicilia, Cerdeña; conquista México (azteca) e Inca, gran parte América central/sur y",
          "en": "1516 –1700 d.C. · Habsburgo: imperio global y Unión Ibérica: Ganados/heredados: Países Bajos, Franco Condado, Milán, Nápoles, Sicilia, Cerdeña; conquista México (azteca) e Inca, gran parte América central/sur y"
        },
        "areaSqKm": "3.50 M km²",
        "areaSqKmNumeric": 3.5,
        "camera": {
          "lat": 40.2,
          "lng": -3.7,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -9.2,
              43.4
            ],
            [
              -1.8,
              43.4
            ],
            [
              3.3,
              42.4
            ],
            [
              14.8,
              41.2
            ],
            [
              18.4,
              40.2
            ],
            [
              15.4,
              36.8
            ],
            [
              0.8,
              39.4
            ],
            [
              -5.6,
              36.0
            ],
            [
              -7.4,
              37.2
            ],
            [
              -7.0,
              41.8
            ],
            [
              -9.2,
              43.4
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "HISPANIA · ESPAÑA",
            "lat": 40.2,
            "lng": -3.7
          }
        ],
        "contemporaries": []
      },
      {
        "id": "espana-st-5",
        "year": 1700,
        "yearLabel": {
          "es": "1700 –1808 d.C.",
          "en": "1700 –1808 d.C."
        },
        "romanNumeral": "6 / 8",
        "phaseTitle": {
          "es": "Borbón, Utrecht y máximo territorial ultramarino",
          "en": "Borbón, Utrecht y máximo territorial ultramarino"
        },
        "rulersLabel": {
          "es": "Felipe V (1700-1746), Fernando VI, Carlos III",
          "en": "Felipe V (1700-1746), Fernando VI, Carlos III"
        },
        "headline": {
          "es": "Borbón, Utrecht y máximo territorial ultramarino (Madrid) — Utrecht 1713/Rastatt 1714: perdidos Países Bajos españoles, Nápoles, Milán, Cerdeña, Sicilia, Gibraltar y Menorca (Menorca recuperada 1802). Conservados América",
          "en": "Borbón, Utrecht y máximo territorial ultramarino (Madrid) — Utrecht 1713/Rastatt 1714: perdidos Países Bajos españoles, Nápoles, Milán, Cerdeña, Sicilia, Gibraltar y Menorca (Menorca recuperada 1802). Conservados América"
        },
        "summary": {
          "es": "Utrecht 1713/Rastatt 1714: perdidos Países Bajos españoles, Nápoles, Milán, Cerdeña, Sicilia, Gibraltar y Menorca (Menorca recuperada 1802). Conservados América y Filipinas; expansión interior norteamericana (Luisiana 1763-1800, Florida) y reformas borbónicas.",
          "en": "Utrecht 1713/Rastatt 1714: perdidos Países Bajos españoles, Nápoles, Milán, Cerdeña, Sicilia, Gibraltar y Menorca (Menorca recuperada 1802). Conservados América y Filipinas; expansión interior norteamericana (Luisiana 1763-1800, Florida) y reformas borbónicas."
        },
        "documentaryCaption": {
          "es": "1700 –1808 d.C. · Borbón, Utrecht y máximo territorial ultramarino: Utrecht 1713/Rastatt 1714: perdidos Países Bajos españoles, Nápoles, Milán, Cerdeña, Sicilia, Gibraltar y Menorca (Menorca recuperada 1802). C",
          "en": "1700 –1808 d.C. · Borbón, Utrecht y máximo territorial ultramarino: Utrecht 1713/Rastatt 1714: perdidos Países Bajos españoles, Nápoles, Milán, Cerdeña, Sicilia, Gibraltar y Menorca (Menorca recuperada 1802). C"
        },
        "areaSqKm": "2.87 M km²",
        "areaSqKmNumeric": 2.87,
        "camera": {
          "lat": 40.2,
          "lng": -3.7,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -9.2,
              43.4
            ],
            [
              -1.8,
              43.4
            ],
            [
              3.3,
              42.4
            ],
            [
              0.8,
              39.4
            ],
            [
              -0.8,
              37.4
            ],
            [
              -5.6,
              36.0
            ],
            [
              -7.5,
              37.2
            ],
            [
              -7.0,
              41.8
            ],
            [
              -9.2,
              42.0
            ],
            [
              -9.2,
              43.4
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "HISPANIA · ESPAÑA",
            "lat": 40.2,
            "lng": -3.7
          }
        ],
        "contemporaries": []
      },
      {
        "id": "espana-st-6",
        "year": 1808,
        "yearLabel": {
          "es": "1808 –1826 d.C.",
          "en": "1808 –1826 d.C."
        },
        "romanNumeral": "7 / 8",
        "phaseTitle": {
          "es": "Crisis 1808 e independencias americanas continentales",
          "en": "Crisis 1808 e independencias americanas continentales"
        },
        "rulersLabel": {
          "es": "Fernando VII, José I Bonaparte (ocupación 1808-1813)",
          "en": "Fernando VII, José I Bonaparte (ocupación 1808-1813)"
        },
        "headline": {
          "es": "Crisis 1808 e independencias americanas continentales (Madrid (Cádiz como sede constitucional 1810-1813)) — 1810-1825/26 independencia América continental: Venezuela 1811, Argentina 1816, Chile 1818, México y Centroaméri",
          "en": "Crisis 1808 e independencias americanas continentales (Madrid (Cádiz como sede constitucional 1810-1813)) — 1810-1825/26 independencia América continental: Venezuela 1811, Argentina 1816, Chile 1818, México y Centroaméri"
        },
        "summary": {
          "es": "1810-1825/26 independencia América continental: Venezuela 1811, Argentina 1816, Chile 1818, México y Centroamérica y Perú 1821, Ayacucho 1824, últimos fuertes 1826. Conservados Cuba, Puerto Rico, Filipinas.",
          "en": "1810-1825/26 independencia América continental: Venezuela 1811, Argentina 1816, Chile 1818, México y Centroamérica y Perú 1821, Ayacucho 1824, últimos fuertes 1826. Conservados Cuba, Puerto Rico, Filipinas."
        },
        "documentaryCaption": {
          "es": "1808 –1826 d.C. · Crisis 1808 e independencias americanas continentales: 1810-1825/26 independencia América continental: Venezuela 1811, Argentina 1816, Chile 1818, México y Centroamérica y Perú 1821, Ayacucho ",
          "en": "1808 –1826 d.C. · Crisis 1808 e independencias americanas continentales: 1810-1825/26 independencia América continental: Venezuela 1811, Argentina 1816, Chile 1818, México y Centroamérica y Perú 1821, Ayacucho "
        },
        "areaSqKm": "3.19 M km²",
        "areaSqKmNumeric": 3.19,
        "camera": {
          "lat": 40.2,
          "lng": -3.7,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -9.2,
              43.4
            ],
            [
              -1.8,
              43.4
            ],
            [
              3.3,
              42.4
            ],
            [
              0.8,
              39.4
            ],
            [
              -0.8,
              37.4
            ],
            [
              -5.6,
              36.0
            ],
            [
              -7.5,
              37.2
            ],
            [
              -7.0,
              41.8
            ],
            [
              -9.2,
              42.0
            ],
            [
              -9.2,
              43.4
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "HISPANIA · ESPAÑA",
            "lat": 40.2,
            "lng": -3.7
          }
        ],
        "contemporaries": []
      },
      {
        "id": "espana-st-7",
        "year": 1826,
        "yearLabel": {
          "es": "1826 –1976 d.C.",
          "en": "1826 –1976 d.C."
        },
        "romanNumeral": "8 / 8",
        "phaseTitle": {
          "es": "Imperio residual, 1898 y descolonización africana",
          "en": "Imperio residual, 1898 y descolonización africana"
        },
        "rulersLabel": {
          "es": "Isabel II, Alfonso XII/XIII, Franco (1939-1975)",
          "en": "Isabel II, Alfonso XII/XIII, Franco (1939-1975)"
        },
        "headline": {
          "es": "Imperio residual, 1898 y descolonización africana (Madrid) — 1898 Tratado de París: perdidos Cuba, Puerto Rico, Guam y Filipinas ante EE.UU. Protectorado Marruecos termina 1956; Guinea Ecuatorial independiente 1968; reti",
          "en": "Imperio residual, 1898 y descolonización africana (Madrid) — 1898 Tratado de París: perdidos Cuba, Puerto Rico, Guam y Filipinas ante EE.UU. Protectorado Marruecos termina 1956; Guinea Ecuatorial independiente 1968; reti"
        },
        "summary": {
          "es": "1898 Tratado de París: perdidos Cuba, Puerto Rico, Guam y Filipinas ante EE.UU. Protectorado Marruecos termina 1956; Guinea Ecuatorial independiente 1968; retirada Sáhara Occidental 1975-1976 (estatus aún disputado/no autónomo ONU). Fin convencional imperio 1976. Conservados Canarias, Baleares, Ceuta, Melilla.",
          "en": "1898 Tratado de París: perdidos Cuba, Puerto Rico, Guam y Filipinas ante EE.UU. Protectorado Marruecos termina 1956; Guinea Ecuatorial independiente 1968; retirada Sáhara Occidental 1975-1976 (estatus aún disputado/no autónomo ONU). Fin convencional imperio 1976. Conservados Canarias, Baleares, Ceuta, Melilla."
        },
        "documentaryCaption": {
          "es": "1826 –1976 d.C. · Imperio residual, 1898 y descolonización africana: 1898 Tratado de París: perdidos Cuba, Puerto Rico, Guam y Filipinas ante EE.UU. Protectorado Marruecos termina 1956; Guinea Ecuatorial indepe",
          "en": "1826 –1976 d.C. · Imperio residual, 1898 y descolonización africana: 1898 Tratado de París: perdidos Cuba, Puerto Rico, Guam y Filipinas ante EE.UU. Protectorado Marruecos termina 1956; Guinea Ecuatorial indepe"
        },
        "areaSqKm": "3.50 M km²",
        "areaSqKmNumeric": 3.5,
        "camera": {
          "lat": 40.2,
          "lng": -3.7,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -9.2,
              43.4
            ],
            [
              -1.8,
              43.4
            ],
            [
              3.3,
              42.4
            ],
            [
              0.8,
              39.4
            ],
            [
              -0.8,
              37.4
            ],
            [
              -5.6,
              36.0
            ],
            [
              -7.5,
              37.2
            ],
            [
              -7.0,
              41.8
            ],
            [
              -9.2,
              42.0
            ],
            [
              -9.2,
              43.4
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "HISPANIA · ESPAÑA",
            "lat": 40.2,
            "lng": -3.7
          }
        ],
        "contemporaries": []
      }
    ],
    "majorCityIds": [
      "es-barcelona",
      "es-madrid",
      "es-bilbao",
      "es-granada"
    ]
  },
  "portugal": {
    "id": "portugal",
    "code": "MVNDVS VII",
    "epigraphTitle": "LVSITANIA · PORTUGAL",
    "title": {
      "es": "Portugal · Navegación y Forma",
      "en": "Portugal · Maritime Era",
      "fr": "Portugal",
      "pt": "Portugal · Império e Forma",
      "de": "Portugal",
      "ar": "البرتغال",
      "zh": "葡萄牙 · 航海时代"
    },
    "subtitle": {
      "es": "Del condado portucalense al siglo XXI · 1139–2026",
      "en": "From founding kingdom to the 21st century · 1139–2026"
    },
    "spanLabel": "1139 – 2026",
    "accent": "#2D6A4F",
    "accentHover": "#398362",
    "accentSoft": "rgba(45,106,79,0.3)",
    "accentBorder": "#86EFAC",
    "accentText": "#86EFAC",
    "primaryLegend": {
      "es": "LVSITANIA · PORTUGAL",
      "en": "LVSITANIA · PORTUGAL"
    },
    "secondaryLegend": {
      "es": "Área de influencia",
      "en": "Sphere of influence"
    },
    "peakAreaScale": 2.2,
    "defaultExploreIndex": 2,
    "epochs": [
      {
        "id": "portugal-st-0",
        "year": 1139,
        "yearLabel": {
          "es": "1139 –1249 d.C.",
          "en": "1139 –1249 d.C."
        },
        "romanNumeral": "1 / 7",
        "phaseTitle": {
          "es": "Formación: condado a reino y Reconquista portuguesa",
          "en": "Formación: condado a reino y Reconquista portuguesa"
        },
        "rulersLabel": {
          "es": "Afonso I Henriques (1139-1185), Sancho I, Afonso II",
          "en": "Afonso I Henriques (1139-1185), Sancho I, Afonso II"
        },
        "headline": {
          "es": "Formación: condado a reino y Reconquista portuguesa (Guimarães → Coimbra; Lisboa capital desde 1255) — Ourique 1139 título real; Tratado de Zamora 1143 reconocimiento leonés; bula Manifestis Probatum 1179; Santarém y Lis",
          "en": "Formación: condado a reino y Reconquista portuguesa (Guimarães → Coimbra; Lisboa capital desde 1255) — Ourique 1139 título real; Tratado de Zamora 1143 reconocimiento leonés; bula Manifestis Probatum 1179; Santarém y Lis"
        },
        "summary": {
          "es": "Ourique 1139 título real; Tratado de Zamora 1143 reconocimiento leonés; bula Manifestis Probatum 1179; Santarém y Lisboa 1147; Alentejo; Algarve completado Faro 1249, primer reino ibérico en terminar su Reconquista. Tratado Alcañices 1297 fija frontera con Castilla.",
          "en": "Ourique 1139 título real; Tratado de Zamora 1143 reconocimiento leonés; bula Manifestis Probatum 1179; Santarém y Lisboa 1147; Alentejo; Algarve completado Faro 1249, primer reino ibérico en terminar su Reconquista. Tratado Alcañices 1297 fija frontera con Castilla."
        },
        "documentaryCaption": {
          "es": "1139 –1249 d.C. · Formación: condado a reino y Reconquista portuguesa: Ourique 1139 título real; Tratado de Zamora 1143 reconocimiento leonés; bula Manifestis Probatum 1179; Santarém y Lisboa 1147; Alentejo; Al",
          "en": "1139 –1249 d.C. · Formación: condado a reino y Reconquista portuguesa: Ourique 1139 título real; Tratado de Zamora 1143 reconocimiento leonés; bula Manifestis Probatum 1179; Santarém y Lisboa 1147; Alentejo; Al"
        },
        "areaSqKm": "0.84 M km²",
        "areaSqKmNumeric": 0.84,
        "camera": {
          "lat": 39.0,
          "lng": -8.5,
          "zoom": 5.2,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -8.9,
              42.1
            ],
            [
              -6.2,
              41.9
            ],
            [
              -6.9,
              39.6
            ],
            [
              -7.4,
              37.1
            ],
            [
              -9.0,
              37.0
            ],
            [
              -9.5,
              38.8
            ],
            [
              -8.9,
              42.1
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "LVSITANIA · PORTUGAL",
            "lat": 39.0,
            "lng": -8.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "portugal-st-1",
        "year": 1249,
        "yearLabel": {
          "es": "1249 –1498 d.C.",
          "en": "1249 –1498 d.C."
        },
        "romanNumeral": "2 / 7",
        "phaseTitle": {
          "es": "Consolidación atlántica y arranque ultramarino",
          "en": "Consolidación atlántica y arranque ultramarino"
        },
        "rulersLabel": {
          "es": "Dinastía Borgoña hasta 1383, João I de Aviz (1385-1433), Enrique el Navegante (impulsor)",
          "en": "Dinastía Borgoña hasta 1383, João I de Aviz (1385-1433), Enrique el Navegante (impulsor)"
        },
        "headline": {
          "es": "Consolidación atlántica y arranque ultramarino (Lisboa) — Ceuta 1415 inicio imperio convencional; exploración costa africana y archipiélagos atlánticos 1418-1419 en adelante (Madeira, Azores, Cabo Verde, Santo Tomé); Dia",
          "en": "Consolidación atlántica y arranque ultramarino (Lisboa) — Ceuta 1415 inicio imperio convencional; exploración costa africana y archipiélagos atlánticos 1418-1419 en adelante (Madeira, Azores, Cabo Verde, Santo Tomé); Dia"
        },
        "summary": {
          "es": "Ceuta 1415 inicio imperio convencional; exploración costa africana y archipiélagos atlánticos 1418-1419 en adelante (Madeira, Azores, Cabo Verde, Santo Tomé); Dias dobla Cabo de Buena Esperanza 1488; Vasco da Gama llega India 1498.",
          "en": "Ceuta 1415 inicio imperio convencional; exploración costa africana y archipiélagos atlánticos 1418-1419 en adelante (Madeira, Azores, Cabo Verde, Santo Tomé); Dias dobla Cabo de Buena Esperanza 1488; Vasco da Gama llega India 1498."
        },
        "documentaryCaption": {
          "es": "1249 –1498 d.C. · Consolidación atlántica y arranque ultramarino: Ceuta 1415 inicio imperio convencional; exploración costa africana y archipiélagos atlánticos 1418-1419 en adelante (Madeira, Azores, Cabo Verde",
          "en": "1249 –1498 d.C. · Consolidación atlántica y arranque ultramarino: Ceuta 1415 inicio imperio convencional; exploración costa africana y archipiélagos atlánticos 1418-1419 en adelante (Madeira, Azores, Cabo Verde"
        },
        "areaSqKm": "1.07 M km²",
        "areaSqKmNumeric": 1.07,
        "camera": {
          "lat": 39.0,
          "lng": -8.5,
          "zoom": 5.2,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -8.9,
              42.1
            ],
            [
              -6.2,
              41.9
            ],
            [
              -6.9,
              39.6
            ],
            [
              -7.4,
              37.1
            ],
            [
              -9.0,
              37.0
            ],
            [
              -9.5,
              38.8
            ],
            [
              -8.9,
              42.1
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "LVSITANIA · PORTUGAL",
            "lat": 39.0,
            "lng": -8.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "portugal-st-2",
        "year": 1498,
        "yearLabel": {
          "es": "1498 –1580 d.C.",
          "en": "1498 –1580 d.C."
        },
        "romanNumeral": "3 / 7",
        "phaseTitle": {
          "es": "Primer imperio: Estado da Índia, Brasil y red global",
          "en": "Primer imperio: Estado da Índia, Brasil y red global"
        },
        "rulersLabel": {
          "es": "Manuel I (1495-1521), João III, Sebastião I",
          "en": "Manuel I (1495-1521), João III, Sebastião I"
        },
        "headline": {
          "es": "Primer imperio: Estado da Índia, Brasil y red global (Lisboa; Goa capital Estado da Índia desde 1510) — Brasil 1500 Cabral; Goa 1510, Malaca 1511, Ormuz 1515; puestos África oriental, India, Ceilán, Sudeste Asiático, Mac",
          "en": "Primer imperio: Estado da Índia, Brasil y red global (Lisboa; Goa capital Estado da Índia desde 1510) — Brasil 1500 Cabral; Goa 1510, Malaca 1511, Ormuz 1515; puestos África oriental, India, Ceilán, Sudeste Asiático, Mac"
        },
        "summary": {
          "es": "Brasil 1500 Cabral; Goa 1510, Malaca 1511, Ormuz 1515; puestos África oriental, India, Ceilán, Sudeste Asiático, Macao asentamiento desde 1557, comercio Japón; hacia 1571 cadena de puestos Lisboa-Nagasaki. Control mayormente costero/portuario.",
          "en": "Brasil 1500 Cabral; Goa 1510, Malaca 1511, Ormuz 1515; puestos África oriental, India, Ceilán, Sudeste Asiático, Macao asentamiento desde 1557, comercio Japón; hacia 1571 cadena de puestos Lisboa-Nagasaki. Control mayormente costero/portuario."
        },
        "documentaryCaption": {
          "es": "1498 –1580 d.C. · Primer imperio: Estado da Índia, Brasil y red global: Brasil 1500 Cabral; Goa 1510, Malaca 1511, Ormuz 1515; puestos África oriental, India, Ceilán, Sudeste Asiático, Macao asentamiento desde ",
          "en": "1498 –1580 d.C. · Primer imperio: Estado da Índia, Brasil y red global: Brasil 1500 Cabral; Goa 1510, Malaca 1511, Ormuz 1515; puestos África oriental, India, Ceilán, Sudeste Asiático, Macao asentamiento desde "
        },
        "areaSqKm": "1.29 M km²",
        "areaSqKmNumeric": 1.29,
        "camera": {
          "lat": 39.0,
          "lng": -8.5,
          "zoom": 5.2,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -9.5,
              42.1
            ],
            [
              -6.2,
              41.9
            ],
            [
              -7.4,
              37.1
            ],
            [
              -9.0,
              37.0
            ],
            [
              -17.2,
              32.6
            ],
            [
              -16.6,
              33.1
            ],
            [
              -9.5,
              38.8
            ],
            [
              -9.5,
              42.1
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "LVSITANIA · PORTUGAL",
            "lat": 39.0,
            "lng": -8.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "portugal-st-3",
        "year": 1580,
        "yearLabel": {
          "es": "1580 –1668 d.C.",
          "en": "1580 –1668 d.C."
        },
        "romanNumeral": "4 / 7",
        "phaseTitle": {
          "es": "Unión Ibérica y guerra neerlandesa",
          "en": "Unión Ibérica y guerra neerlandesa"
        },
        "rulersLabel": {
          "es": "Felipe I/II, Felipe II/III, Felipe III/IV de Portugal (Habsburgo), João IV de Braganza (1640-1656)",
          "en": "Felipe I/II, Felipe II/III, Felipe III/IV de Portugal (Habsburgo), João IV de Braganza (1640-1656)"
        },
        "headline": {
          "es": "Unión Ibérica y guerra neerlandesa (Lisboa (administración separada); corte Madrid) — 1580 Felipe II de España toma corona portuguesa; administraciones separadas. Guerra neerlandesa-portuguesa 1588-1654: pérdidas tempora",
          "en": "Unión Ibérica y guerra neerlandesa (Lisboa (administración separada); corte Madrid) — 1580 Felipe II de España toma corona portuguesa; administraciones separadas. Guerra neerlandesa-portuguesa 1588-1654: pérdidas tempora"
        },
        "summary": {
          "es": "1580 Felipe II de España toma corona portuguesa; administraciones separadas. Guerra neerlandesa-portuguesa 1588-1654: pérdidas temporales/permanentes en Asia, África y Brasil (Recife, Malaca 1641, Ceilán, Elmina/Luanda recuperada). Restauración 1640, guerra 1640-1668, independencia reconocida 1668.",
          "en": "1580 Felipe II de España toma corona portuguesa; administraciones separadas. Guerra neerlandesa-portuguesa 1588-1654: pérdidas temporales/permanentes en Asia, África y Brasil (Recife, Malaca 1641, Ceilán, Elmina/Luanda recuperada). Restauración 1640, guerra 1640-1668, independencia reconocida 1668."
        },
        "documentaryCaption": {
          "es": "1580 –1668 d.C. · Unión Ibérica y guerra neerlandesa: 1580 Felipe II de España toma corona portuguesa; administraciones separadas. Guerra neerlandesa-portuguesa 1588-1654: pérdidas temporales/permanentes en Asi",
          "en": "1580 –1668 d.C. · Unión Ibérica y guerra neerlandesa: 1580 Felipe II de España toma corona portuguesa; administraciones separadas. Guerra neerlandesa-portuguesa 1588-1654: pérdidas temporales/permanentes en Asi"
        },
        "areaSqKm": "1.52 M km²",
        "areaSqKmNumeric": 1.52,
        "camera": {
          "lat": 39.0,
          "lng": -8.5,
          "zoom": 5.2,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -9.5,
              42.1
            ],
            [
              -6.2,
              41.9
            ],
            [
              -7.4,
              37.1
            ],
            [
              -9.0,
              37.0
            ],
            [
              -17.2,
              32.6
            ],
            [
              -16.6,
              33.1
            ],
            [
              -9.5,
              38.8
            ],
            [
              -9.5,
              42.1
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "LVSITANIA · PORTUGAL",
            "lat": 39.0,
            "lng": -8.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "portugal-st-4",
        "year": 1668,
        "yearLabel": {
          "es": "1668 –1822 d.C.",
          "en": "1668 –1822 d.C."
        },
        "romanNumeral": "5 / 7",
        "phaseTitle": {
          "es": "Segundo imperio: Brasil atlántico y oro",
          "en": "Segundo imperio: Brasil atlántico y oro"
        },
        "rulersLabel": {
          "es": "Pedro II, João V (1706-1750), José I / Pombal",
          "en": "Pedro II, João V (1706-1750), José I / Pombal"
        },
        "headline": {
          "es": "Segundo imperio: Brasil atlántico y oro (Lisboa; corte en Río de Janeiro 1808-1821) — Brasil colonia más valiosa (segunda era 1663-1825 según síntesis); expansión interior brasileña, Angola/Mozambique como suministradore",
          "en": "Segundo imperio: Brasil atlántico y oro (Lisboa; corte en Río de Janeiro 1808-1821) — Brasil colonia más valiosa (segunda era 1663-1825 según síntesis); expansión interior brasileña, Angola/Mozambique como suministradore"
        },
        "summary": {
          "es": "Brasil colonia más valiosa (segunda era 1663-1825 según síntesis); expansión interior brasileña, Angola/Mozambique como suministradores esclavizados; fin territorios marroquíes 1769. Independencia Brasil 1822.",
          "en": "Brasil colonia más valiosa (segunda era 1663-1825 según síntesis); expansión interior brasileña, Angola/Mozambique como suministradores esclavizados; fin territorios marroquíes 1769. Independencia Brasil 1822."
        },
        "documentaryCaption": {
          "es": "1668 –1822 d.C. · Segundo imperio: Brasil atlántico y oro: Brasil colonia más valiosa (segunda era 1663-1825 según síntesis); expansión interior brasileña, Angola/Mozambique como suministradores esclavizados; f",
          "en": "1668 –1822 d.C. · Segundo imperio: Brasil atlántico y oro: Brasil colonia más valiosa (segunda era 1663-1825 según síntesis); expansión interior brasileña, Angola/Mozambique como suministradores esclavizados; f"
        },
        "areaSqKm": "1.75 M km²",
        "areaSqKmNumeric": 1.75,
        "camera": {
          "lat": 39.0,
          "lng": -8.5,
          "zoom": 5.2,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -9.5,
              42.1
            ],
            [
              -6.2,
              41.9
            ],
            [
              -7.4,
              37.1
            ],
            [
              -9.0,
              37.0
            ],
            [
              -17.2,
              32.6
            ],
            [
              -16.6,
              33.1
            ],
            [
              -9.5,
              38.8
            ],
            [
              -9.5,
              42.1
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "LVSITANIA · PORTUGAL",
            "lat": 39.0,
            "lng": -8.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "portugal-st-5",
        "year": 1822,
        "yearLabel": {
          "es": "1822 –1961 d.C.",
          "en": "1822 –1961 d.C."
        },
        "romanNumeral": "6 / 7",
        "phaseTitle": {
          "es": "Tercer imperio: África, Timor, India y Macao",
          "en": "Tercer imperio: África, Timor, India y Macao"
        },
        "rulersLabel": {
          "es": "Monarquía constitucional, República desde 1910, Estado Novo: Salazar / Caetano",
          "en": "Monarquía constitucional, República desde 1910, Estado Novo: Salazar / Caetano"
        },
        "headline": {
          "es": "Tercer imperio: África, Timor, India y Macao (Lisboa) — Tras Brasil quedan fuertes/plantaciones costa africana, expandidos tierra adentro en Reparto de África finales s.XIX (Angola, Mozambique, Guinea, Cabo Verde, Santo ",
          "en": "Tercer imperio: África, Timor, India y Macao (Lisboa) — Tras Brasil quedan fuertes/plantaciones costa africana, expandidos tierra adentro en Reparto de África finales s.XIX (Angola, Mozambique, Guinea, Cabo Verde, Santo "
        },
        "summary": {
          "es": "Tras Brasil quedan fuertes/plantaciones costa africana, expandidos tierra adentro en Reparto de África finales s.XIX (Angola, Mozambique, Guinea, Cabo Verde, Santo Tomé), Timor portugués, enclaves India (Goa, Damán, Diu) y Macao.",
          "en": "Tras Brasil quedan fuertes/plantaciones costa africana, expandidos tierra adentro en Reparto de África finales s.XIX (Angola, Mozambique, Guinea, Cabo Verde, Santo Tomé), Timor portugués, enclaves India (Goa, Damán, Diu) y Macao."
        },
        "documentaryCaption": {
          "es": "1822 –1961 d.C. · Tercer imperio: África, Timor, India y Macao: Tras Brasil quedan fuertes/plantaciones costa africana, expandidos tierra adentro en Reparto de África finales s.XIX (Angola, Mozambique, Guinea, ",
          "en": "1822 –1961 d.C. · Tercer imperio: África, Timor, India y Macao: Tras Brasil quedan fuertes/plantaciones costa africana, expandidos tierra adentro en Reparto de África finales s.XIX (Angola, Mozambique, Guinea, "
        },
        "areaSqKm": "1.97 M km²",
        "areaSqKmNumeric": 1.97,
        "camera": {
          "lat": 39.0,
          "lng": -8.5,
          "zoom": 5.2,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -8.9,
              42.1
            ],
            [
              -6.2,
              41.9
            ],
            [
              -6.9,
              39.6
            ],
            [
              -7.4,
              37.1
            ],
            [
              -9.0,
              37.0
            ],
            [
              -9.5,
              38.8
            ],
            [
              -8.9,
              42.1
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "LVSITANIA · PORTUGAL",
            "lat": 39.0,
            "lng": -8.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "portugal-st-6",
        "year": 1961,
        "yearLabel": {
          "es": "1961 –1999 d.C.",
          "en": "1961 –1999 d.C."
        },
        "romanNumeral": "7 / 7",
        "phaseTitle": {
          "es": "Guerra colonial, descolonización y Macao",
          "en": "Guerra colonial, descolonización y Macao"
        },
        "rulersLabel": {
          "es": "Salazar / Marcelo Caetano hasta 1974, Gobiernos democráticos tras Revolución de los Claveles 25-abr-1974",
          "en": "Salazar / Marcelo Caetano hasta 1974, Gobiernos democráticos tras Revolución de los Claveles 25-abr-1974"
        },
        "headline": {
          "es": "Guerra colonial, descolonización y Macao (Lisboa) — 1961 India anexiona Goa, Damán y Diu; Dahomey toma São João Baptista de Ajudá; guerra colonial 1961-1974 Angola/Guinea/Mozambique. Guinea-Bissau reconocida 1974; Mozamb",
          "en": "Guerra colonial, descolonización y Macao (Lisboa) — 1961 India anexiona Goa, Damán y Diu; Dahomey toma São João Baptista de Ajudá; guerra colonial 1961-1974 Angola/Guinea/Mozambique. Guinea-Bissau reconocida 1974; Mozamb"
        },
        "summary": {
          "es": "1961 India anexiona Goa, Damán y Diu; Dahomey toma São João Baptista de Ajudá; guerra colonial 1961-1974 Angola/Guinea/Mozambique. Guinea-Bissau reconocida 1974; Mozambique, Cabo Verde, Santo Tomé y Angola independientes 1975; Timor Oriental abandonado/invadido 1975, independiente 2002; entrega Macao a China 20-dic-1999, fin imperio formal.",
          "en": "1961 India anexiona Goa, Damán y Diu; Dahomey toma São João Baptista de Ajudá; guerra colonial 1961-1974 Angola/Guinea/Mozambique. Guinea-Bissau reconocida 1974; Mozambique, Cabo Verde, Santo Tomé y Angola independientes 1975; Timor Oriental abandonado/invadido 1975, independiente 2002; entrega Macao a China 20-dic-1999, fin imperio formal."
        },
        "documentaryCaption": {
          "es": "1961 –1999 d.C. · Guerra colonial, descolonización y Macao: 1961 India anexiona Goa, Damán y Diu; Dahomey toma São João Baptista de Ajudá; guerra colonial 1961-1974 Angola/Guinea/Mozambique. Guinea-Bissau recon",
          "en": "1961 –1999 d.C. · Guerra colonial, descolonización y Macao: 1961 India anexiona Goa, Damán y Diu; Dahomey toma São João Baptista de Ajudá; guerra colonial 1961-1974 Angola/Guinea/Mozambique. Guinea-Bissau recon"
        },
        "areaSqKm": "2.20 M km²",
        "areaSqKmNumeric": 2.2,
        "camera": {
          "lat": 39.0,
          "lng": -8.5,
          "zoom": 5.2,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -8.9,
              42.1
            ],
            [
              -6.2,
              41.9
            ],
            [
              -6.9,
              39.6
            ],
            [
              -7.4,
              37.1
            ],
            [
              -9.0,
              37.0
            ],
            [
              -9.5,
              38.8
            ],
            [
              -8.9,
              42.1
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "LVSITANIA · PORTUGAL",
            "lat": 39.0,
            "lng": -8.5
          }
        ],
        "contemporaries": []
      }
    ],
    "majorCityIds": [
      "pt-lisboa",
      "pt-mazagan"
    ]
  },
  "francia": {
    "id": "francia",
    "code": "MVNDVS VIII",
    "epigraphTitle": "GALLIA · FRANCIA",
    "title": {
      "es": "Francia · Gótico a Modernidad",
      "en": "France · Gothic to Modernity",
      "fr": "France · Du Gothique au Moderne",
      "pt": "França",
      "de": "Frankreich",
      "ar": "فرنسا",
      "zh": "法国 · 哥特至现代"
    },
    "subtitle": {
      "es": "De los carolingios a Le Corbusier · 751–2026",
      "en": "From Carolingians to Le Corbusier · 751–2026"
    },
    "spanLabel": "751 – 2026",
    "accent": "#3B5998",
    "accentHover": "#4A6DB8",
    "accentSoft": "rgba(59,89,152,0.32)",
    "accentBorder": "#93C5FD",
    "accentText": "#93C5FD",
    "primaryLegend": {
      "es": "GALLIA · FRANCIA",
      "en": "GALLIA · FRANCIA"
    },
    "secondaryLegend": {
      "es": "Área de influencia",
      "en": "Sphere of influence"
    },
    "peakAreaScale": 2.8,
    "defaultExploreIndex": 3,
    "epochs": [
      {
        "id": "francia-st-0",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "1 / 9",
        "phaseTitle": {
          "es": "Reino franco merovingio",
          "en": "Reino franco merovingio"
        },
        "rulersLabel": {
          "es": "Clodoveo I (c.481-511), Clotario I, Dagoberto I",
          "en": "Clodoveo I (c.481-511), Clotario I, Dagoberto I"
        },
        "headline": {
          "es": "Reino franco merovingio (París (residencia principal de Clodoveo; cortes itinerantes, Soissons/Reims/Orléans)) — GANA: Soissons 486, Aquitania tras Vouillé 507, Turingia 531, Borgoña 534, Provenza 537. PIERDE/fragmenta: ",
          "en": "Reino franco merovingio (París (residencia principal de Clodoveo; cortes itinerantes, Soissons/Reims/Orléans)) — GANA: Soissons 486, Aquitania tras Vouillé 507, Turingia 531, Borgoña 534, Provenza 537. PIERDE/fragmenta: "
        },
        "summary": {
          "es": "GANA: Soissons 486, Aquitania tras Vouillé 507, Turingia 531, Borgoña 534, Provenza 537. PIERDE/fragmenta: particiones Austrasia/Neustria/Borgoña; poder efectivo decae s.VII-VIII.",
          "en": "GANA: Soissons 486, Aquitania tras Vouillé 507, Turingia 531, Borgoña 534, Provenza 537. PIERDE/fragmenta: particiones Austrasia/Neustria/Borgoña; poder efectivo decae s.VII-VIII."
        },
        "documentaryCaption": {
          "es": "1000 · Reino franco merovingio: GANA: Soissons 486, Aquitania tras Vouillé 507, Turingia 531, Borgoña 534, Provenza 537. PIERDE/fragmenta: particiones Austrasia/Neustria/Borgoña; poder efectivo decae s.VII-VIII",
          "en": "1000 · Reino franco merovingio: GANA: Soissons 486, Aquitania tras Vouillé 507, Turingia 531, Borgoña 534, Provenza 537. PIERDE/fragmenta: particiones Austrasia/Neustria/Borgoña; poder efectivo decae s.VII-VIII"
        },
        "areaSqKm": "1.01 M km²",
        "areaSqKmNumeric": 1.01,
        "camera": {
          "lat": 47.2,
          "lng": 2.5,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -4.4,
              48.5
            ],
            [
              4.5,
              52.8
            ],
            [
              11.5,
              53.5
            ],
            [
              15.2,
              47.2
            ],
            [
              13.2,
              42.2
            ],
            [
              7.5,
              43.8
            ],
            [
              2.8,
              41.5
            ],
            [
              -1.7,
              43.4
            ],
            [
              -4.4,
              48.5
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "GALLIA · FRANCIA",
            "lat": 47.2,
            "lng": 2.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "francia-st-1",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "2 / 9",
        "phaseTitle": {
          "es": "Reino franco carolingio e Imperio carolingio",
          "en": "Reino franco carolingio e Imperio carolingio"
        },
        "rulersLabel": {
          "es": "Pipino el Breve 751-768, Carlomagno 768-814, emperador 800-12-25, Luis el Piadoso 814-840",
          "en": "Pipino el Breve 751-768, Carlomagno 768-814, emperador 800-12-25, Luis el Piadoso 814-840"
        },
        "headline": {
          "es": "Reino franco carolingio e Imperio carolingio (Aquisgrán (residencia principal; corte itinerante)) — GANA: Lombardía/Italia norte 774, Sajonia (guerras 772-804), Baviera 788, Marca Hispánica tras 795, Bretaña nunca plenam",
          "en": "Reino franco carolingio e Imperio carolingio (Aquisgrán (residencia principal; corte itinerante)) — GANA: Lombardía/Italia norte 774, Sajonia (guerras 772-804), Baviera 788, Marca Hispánica tras 795, Bretaña nunca plenam"
        },
        "summary": {
          "es": "GANA: Lombardía/Italia norte 774, Sajonia (guerras 772-804), Baviera 788, Marca Hispánica tras 795, Bretaña nunca plenamente conquistada. PIERDE: en Verdún 843 se divide en Francia Occidental (Carlos el Calvo), Media (Lotario) y Oriental (Luis el Germánico).",
          "en": "GANA: Lombardía/Italia norte 774, Sajonia (guerras 772-804), Baviera 788, Marca Hispánica tras 795, Bretaña nunca plenamente conquistada. PIERDE: en Verdún 843 se divide en Francia Occidental (Carlos el Calvo), Media (Lotario) y Oriental (Luis el Germánico)."
        },
        "documentaryCaption": {
          "es": "1000 · Reino franco carolingio e Imperio carolingio: GANA: Lombardía/Italia norte 774, Sajonia (guerras 772-804), Baviera 788, Marca Hispánica tras 795, Bretaña nunca plenamente conquistada. PIERDE: en Verdún 8",
          "en": "1000 · Reino franco carolingio e Imperio carolingio: GANA: Lombardía/Italia norte 774, Sajonia (guerras 772-804), Baviera 788, Marca Hispánica tras 795, Bretaña nunca plenamente conquistada. PIERDE: en Verdún 8"
        },
        "areaSqKm": "1.23 M km²",
        "areaSqKmNumeric": 1.23,
        "camera": {
          "lat": 47.2,
          "lng": 2.5,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -4.6,
              48.5
            ],
            [
              2.4,
              51.0
            ],
            [
              7.8,
              49.0
            ],
            [
              7.4,
              43.8
            ],
            [
              3.1,
              42.5
            ],
            [
              -1.7,
              43.4
            ],
            [
              -1.4,
              46.2
            ],
            [
              -4.6,
              48.5
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "GALLIA · FRANCIA",
            "lat": 47.2,
            "lng": 2.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "francia-st-2",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "3 / 9",
        "phaseTitle": {
          "es": "Francia Occidental y primeros Capetos",
          "en": "Francia Occidental y primeros Capetos"
        },
        "rulersLabel": {
          "es": "Carlos el Calvo 843-877, Hugo Capeto 987-996, Roberto II",
          "en": "Carlos el Calvo 843-877, Hugo Capeto 987-996, Roberto II"
        },
        "headline": {
          "es": "Francia Occidental y primeros Capetos (París (dominio real Île-de-France/Orléans; Reims coronaciones)) — PIERDE: Lotaringia, influencia en Cataluña/Marca Hispánica. GANA lentamente: consolidación Île-de-France. Normandía",
          "en": "Francia Occidental y primeros Capetos (París (dominio real Île-de-France/Orléans; Reims coronaciones)) — PIERDE: Lotaringia, influencia en Cataluña/Marca Hispánica. GANA lentamente: consolidación Île-de-France. Normandía"
        },
        "summary": {
          "es": "PIERDE: Lotaringia, influencia en Cataluña/Marca Hispánica. GANA lentamente: consolidación Île-de-France. Normandía pasa a duques normandos (911, contexto) y luego a reyes ingleses.",
          "en": "PIERDE: Lotaringia, influencia en Cataluña/Marca Hispánica. GANA lentamente: consolidación Île-de-France. Normandía pasa a duques normandos (911, contexto) y luego a reyes ingleses."
        },
        "documentaryCaption": {
          "es": "1000 · Francia Occidental y primeros Capetos: PIERDE: Lotaringia, influencia en Cataluña/Marca Hispánica. GANA lentamente: consolidación Île-de-France. Normandía pasa a duques normandos (911, contexto) y luego ",
          "en": "1000 · Francia Occidental y primeros Capetos: PIERDE: Lotaringia, influencia en Cataluña/Marca Hispánica. GANA lentamente: consolidación Île-de-France. Normandía pasa a duques normandos (911, contexto) y luego "
        },
        "areaSqKm": "1.46 M km²",
        "areaSqKmNumeric": 1.46,
        "camera": {
          "lat": 47.2,
          "lng": 2.5,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -4.6,
              48.5
            ],
            [
              2.4,
              51.0
            ],
            [
              7.8,
              49.0
            ],
            [
              7.4,
              43.8
            ],
            [
              3.1,
              42.5
            ],
            [
              -1.7,
              43.4
            ],
            [
              -1.4,
              46.2
            ],
            [
              -4.6,
              48.5
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "GALLIA · FRANCIA",
            "lat": 47.2,
            "lng": 2.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "francia-st-3",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "4 / 9",
        "phaseTitle": {
          "es": "Expansión capeta: Felipe Augusto a últimos Capetos directos",
          "en": "Expansión capeta: Felipe Augusto a últimos Capetos directos"
        },
        "rulersLabel": {
          "es": "Felipe II Augusto 1180-1223, Luis VIII, Luis IX (San Luis) 1226-1270",
          "en": "Felipe II Augusto 1180-1223, Luis VIII, Luis IX (San Luis) 1226-1270"
        },
        "headline": {
          "es": "Expansión capeta: Felipe Augusto a últimos Capetos directos (París) — GANA: Normandía, Maine, Anjou, Turena 1204; Bouvines 1214-07-27; Poitou c.1224; Narbona/Albigés Tratado París 1229, Tolosa 1271, Champaña 1314, Lille/",
          "en": "Expansión capeta: Felipe Augusto a últimos Capetos directos (París) — GANA: Normandía, Maine, Anjou, Turena 1204; Bouvines 1214-07-27; Poitou c.1224; Narbona/Albigés Tratado París 1229, Tolosa 1271, Champaña 1314, Lille/"
        },
        "summary": {
          "es": "GANA: Normandía, Maine, Anjou, Turena 1204; Bouvines 1214-07-27; Poitou c.1224; Narbona/Albigés Tratado París 1229, Tolosa 1271, Champaña 1314, Lille/Douai/Béthune 1312. PIERDE: Guyena/Gascuña queda Plantagenet (Tratado París 1259).",
          "en": "GANA: Normandía, Maine, Anjou, Turena 1204; Bouvines 1214-07-27; Poitou c.1224; Narbona/Albigés Tratado París 1229, Tolosa 1271, Champaña 1314, Lille/Douai/Béthune 1312. PIERDE: Guyena/Gascuña queda Plantagenet (Tratado París 1259)."
        },
        "documentaryCaption": {
          "es": "1000 · Expansión capeta: Felipe Augusto a últimos Capetos directos: GANA: Normandía, Maine, Anjou, Turena 1204; Bouvines 1214-07-27; Poitou c.1224; Narbona/Albigés Tratado París 1229, Tolosa 1271, Champaña 1314",
          "en": "1000 · Expansión capeta: Felipe Augusto a últimos Capetos directos: GANA: Normandía, Maine, Anjou, Turena 1204; Bouvines 1214-07-27; Poitou c.1224; Narbona/Albigés Tratado París 1229, Tolosa 1271, Champaña 1314"
        },
        "areaSqKm": "1.68 M km²",
        "areaSqKmNumeric": 1.68,
        "camera": {
          "lat": 47.2,
          "lng": 2.5,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -4.6,
              48.5
            ],
            [
              2.4,
              51.0
            ],
            [
              7.8,
              49.0
            ],
            [
              7.4,
              43.8
            ],
            [
              3.1,
              42.5
            ],
            [
              -1.7,
              43.4
            ],
            [
              -1.4,
              46.2
            ],
            [
              -4.6,
              48.5
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "GALLIA · FRANCIA",
            "lat": 47.2,
            "lng": 2.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "francia-st-4",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "5 / 9",
        "phaseTitle": {
          "es": "Valois y Guerra de los Cien Años",
          "en": "Valois y Guerra de los Cien Años"
        },
        "rulersLabel": {
          "es": "Felipe VI 1328-1350, Juan II, Carlos V",
          "en": "Felipe VI 1328-1350, Juan II, Carlos V"
        },
        "headline": {
          "es": "Valois y Guerra de los Cien Años (París (ocupada 1420-1436; corte en Bourges/Loira)) — PIERDE: Aquitania ampliada, Calais (1347-1558), Ponthieu 1360; Normandía 1417-1419 y corona de facto 1420. GANA/recupera: Orléans 142",
          "en": "Valois y Guerra de los Cien Años (París (ocupada 1420-1436; corte en Bourges/Loira)) — PIERDE: Aquitania ampliada, Calais (1347-1558), Ponthieu 1360; Normandía 1417-1419 y corona de facto 1420. GANA/recupera: Orléans 142"
        },
        "summary": {
          "es": "PIERDE: Aquitania ampliada, Calais (1347-1558), Ponthieu 1360; Normandía 1417-1419 y corona de facto 1420. GANA/recupera: Orléans 1429, París 1436, Normandía 1450, Guyena 1453; queda solo Calais inglés.",
          "en": "PIERDE: Aquitania ampliada, Calais (1347-1558), Ponthieu 1360; Normandía 1417-1419 y corona de facto 1420. GANA/recupera: Orléans 1429, París 1436, Normandía 1450, Guyena 1453; queda solo Calais inglés."
        },
        "documentaryCaption": {
          "es": "1000 · Valois y Guerra de los Cien Años: PIERDE: Aquitania ampliada, Calais (1347-1558), Ponthieu 1360; Normandía 1417-1419 y corona de facto 1420. GANA/recupera: Orléans 1429, París 1436, Normandía 1450, Guyen",
          "en": "1000 · Valois y Guerra de los Cien Años: PIERDE: Aquitania ampliada, Calais (1347-1558), Ponthieu 1360; Normandía 1417-1419 y corona de facto 1420. GANA/recupera: Orléans 1429, París 1436, Normandía 1450, Guyen"
        },
        "areaSqKm": "2.80 M km²",
        "areaSqKmNumeric": 2.8,
        "camera": {
          "lat": 47.2,
          "lng": 2.5,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -4.6,
              48.5
            ],
            [
              4.5,
              53.2
            ],
            [
              14.0,
              54.0
            ],
            [
              20.5,
              51.5
            ],
            [
              16.5,
              44.2
            ],
            [
              13.5,
              41.2
            ],
            [
              7.2,
              43.8
            ],
            [
              -1.8,
              43.4
            ],
            [
              -4.6,
              48.5
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "GALLIA · FRANCIA",
            "lat": 47.2,
            "lng": 2.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "francia-st-5",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "6 / 9",
        "phaseTitle": {
          "es": "Consolidación moderna y primer imperio colonial",
          "en": "Consolidación moderna y primer imperio colonial"
        },
        "rulersLabel": {
          "es": "Luis XI, Francisco I 1515-1547, Enrique IV 1589-1610",
          "en": "Luis XI, Francisco I 1515-1547, Enrique IV 1589-1610"
        },
        "headline": {
          "es": "Consolidación moderna y primer imperio colonial (París / Versalles desde 1682) — GANA metrópoli: Borgoña/Provenza (1477/1481), Bretaña unión 1532, Calais 1558, Tres Obispados 1552, Alsacia Westfalia 1648, Artois/Rosellón",
          "en": "Consolidación moderna y primer imperio colonial (París / Versalles desde 1682) — GANA metrópoli: Borgoña/Provenza (1477/1481), Bretaña unión 1532, Calais 1558, Tres Obispados 1552, Alsacia Westfalia 1648, Artois/Rosellón"
        },
        "summary": {
          "es": "GANA metrópoli: Borgoña/Provenza (1477/1481), Bretaña unión 1532, Calais 1558, Tres Obispados 1552, Alsacia Westfalia 1648, Artois/Rosellón Pirineos 1659, Flandes/Franche-Comté Nimega 1678-79, Estrasburgo 1681, Lorena 1766 y Córcega 1768 (justo tras etapa). Colonial: Nueva Francia, Luisiana, Antillas, India. PIERDE: Acadia Utrecht 1713, Canadá/Luisiana este e India 1763, Luisiana oeste a España 1762/63.",
          "en": "GANA metrópoli: Borgoña/Provenza (1477/1481), Bretaña unión 1532, Calais 1558, Tres Obispados 1552, Alsacia Westfalia 1648, Artois/Rosellón Pirineos 1659, Flandes/Franche-Comté Nimega 1678-79, Estrasburgo 1681, Lorena 1766 y Córcega 1768 (justo tras etapa). Colonial: Nueva Francia, Luisiana, Antillas, India. PIERDE: Acadia Utrecht 1713, Canadá/Luisiana este e India 1763, Luisiana oeste a España 1762/63."
        },
        "documentaryCaption": {
          "es": "1000 · Consolidación moderna y primer imperio colonial: GANA metrópoli: Borgoña/Provenza (1477/1481), Bretaña unión 1532, Calais 1558, Tres Obispados 1552, Alsacia Westfalia 1648, Artois/Rosellón Pirineos 1659,",
          "en": "1000 · Consolidación moderna y primer imperio colonial: GANA metrópoli: Borgoña/Provenza (1477/1481), Bretaña unión 1532, Calais 1558, Tres Obispados 1552, Alsacia Westfalia 1648, Artois/Rosellón Pirineos 1659,"
        },
        "areaSqKm": "2.13 M km²",
        "areaSqKmNumeric": 2.13,
        "camera": {
          "lat": 47.2,
          "lng": 2.5,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -4.6,
              48.5
            ],
            [
              2.4,
              51.0
            ],
            [
              7.8,
              49.0
            ],
            [
              7.4,
              43.8
            ],
            [
              3.1,
              42.5
            ],
            [
              -1.7,
              43.4
            ],
            [
              -1.4,
              46.2
            ],
            [
              -4.6,
              48.5
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "GALLIA · FRANCIA",
            "lat": 47.2,
            "lng": 2.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "francia-st-6",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "7 / 9",
        "phaseTitle": {
          "es": "Revolución y Primer Imperio napoleónico",
          "en": "Revolución y Primer Imperio napoleónico"
        },
        "rulersLabel": {
          "es": "República 1792-1804, Napoleón I, emperador 1804-1814 y 1815",
          "en": "República 1792-1804, Napoleón I, emperador 1804-1814 y 1815"
        },
        "headline": {
          "es": "Revolución y Primer Imperio napoleónico (París) — GANA: Saboya/Niza 1792-93, Bélgica 1795, Renania Lunéville 1801, Piamonte 1802, Holanda/Hamburgo/Roma/Iliria anexionados; estados cliente España, Italia, Nápoles, Westfal",
          "en": "Revolución y Primer Imperio napoleónico (París) — GANA: Saboya/Niza 1792-93, Bélgica 1795, Renania Lunéville 1801, Piamonte 1802, Holanda/Hamburgo/Roma/Iliria anexionados; estados cliente España, Italia, Nápoles, Westfal"
        },
        "summary": {
          "es": "GANA: Saboya/Niza 1792-93, Bélgica 1795, Renania Lunéville 1801, Piamonte 1802, Holanda/Hamburgo/Roma/Iliria anexionados; estados cliente España, Italia, Nápoles, Westfalia, Varsovia, Confederación del Rin. PIERDE: Luisiana vendida 1803, colonias; tras 1812-1814 vuelve a fronteras 1790/1815, pierde Saboya/Niza.",
          "en": "GANA: Saboya/Niza 1792-93, Bélgica 1795, Renania Lunéville 1801, Piamonte 1802, Holanda/Hamburgo/Roma/Iliria anexionados; estados cliente España, Italia, Nápoles, Westfalia, Varsovia, Confederación del Rin. PIERDE: Luisiana vendida 1803, colonias; tras 1812-1814 vuelve a fronteras 1790/1815, pierde Saboya/Niza."
        },
        "documentaryCaption": {
          "es": "1000 · Revolución y Primer Imperio napoleónico: GANA: Saboya/Niza 1792-93, Bélgica 1795, Renania Lunéville 1801, Piamonte 1802, Holanda/Hamburgo/Roma/Iliria anexionados; estados cliente España, Italia, Nápoles,",
          "en": "1000 · Revolución y Primer Imperio napoleónico: GANA: Saboya/Niza 1792-93, Bélgica 1795, Renania Lunéville 1801, Piamonte 1802, Holanda/Hamburgo/Roma/Iliria anexionados; estados cliente España, Italia, Nápoles,"
        },
        "areaSqKm": "2.35 M km²",
        "areaSqKmNumeric": 2.35,
        "camera": {
          "lat": 47.2,
          "lng": 2.5,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -4.6,
              48.5
            ],
            [
              2.4,
              51.0
            ],
            [
              7.8,
              49.0
            ],
            [
              7.4,
              43.8
            ],
            [
              3.1,
              42.5
            ],
            [
              -1.7,
              43.4
            ],
            [
              -1.4,
              46.2
            ],
            [
              -4.6,
              48.5
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "GALLIA · FRANCIA",
            "lat": 47.2,
            "lng": 2.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "francia-st-7",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "8 / 9",
        "phaseTitle": {
          "es": "Segundo imperio colonial y Francia metropolitana moderna",
          "en": "Segundo imperio colonial y Francia metropolitana moderna"
        },
        "rulersLabel": {
          "es": "Luis Felipe, Napoleón III 1852-1870, III República 1870-1940",
          "en": "Luis Felipe, Napoleón III 1852-1870, III República 1870-1940"
        },
        "headline": {
          "es": "Segundo imperio colonial y Francia metropolitana moderna (París) — GANA: Argelia 1830-1903, África Occidental/Ecuatorial, Madagascar, Indochina, Túnez/Marruecos protectorados, mandatos Siria/Líbano; Niza/Saboya 1860-06-1",
          "en": "Segundo imperio colonial y Francia metropolitana moderna (París) — GANA: Argelia 1830-1903, África Occidental/Ecuatorial, Madagascar, Indochina, Túnez/Marruecos protectorados, mandatos Siria/Líbano; Niza/Saboya 1860-06-1"
        },
        "summary": {
          "es": "GANA: Argelia 1830-1903, África Occidental/Ecuatorial, Madagascar, Indochina, Túnez/Marruecos protectorados, mandatos Siria/Líbano; Niza/Saboya 1860-06-14. PIERDE: Alsacia-Lorena 1871-05-10, recuperada 1918-11-11/Versalles 1919; Indochina 1954, Marruecos/Túnez 1956, África subsahariana 1960, Argelia 1962.",
          "en": "GANA: Argelia 1830-1903, África Occidental/Ecuatorial, Madagascar, Indochina, Túnez/Marruecos protectorados, mandatos Siria/Líbano; Niza/Saboya 1860-06-14. PIERDE: Alsacia-Lorena 1871-05-10, recuperada 1918-11-11/Versalles 1919; Indochina 1954, Marruecos/Túnez 1956, África subsahariana 1960, Argelia 1962."
        },
        "documentaryCaption": {
          "es": "1000 · Segundo imperio colonial y Francia metropolitana moderna: GANA: Argelia 1830-1903, África Occidental/Ecuatorial, Madagascar, Indochina, Túnez/Marruecos protectorados, mandatos Siria/Líbano; Niza/Saboya 1",
          "en": "1000 · Segundo imperio colonial y Francia metropolitana moderna: GANA: Argelia 1830-1903, África Occidental/Ecuatorial, Madagascar, Indochina, Túnez/Marruecos protectorados, mandatos Siria/Líbano; Niza/Saboya 1"
        },
        "areaSqKm": "2.58 M km²",
        "areaSqKmNumeric": 2.58,
        "camera": {
          "lat": 47.2,
          "lng": 2.5,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -4.6,
              48.5
            ],
            [
              2.4,
              51.0
            ],
            [
              7.8,
              49.0
            ],
            [
              7.4,
              43.8
            ],
            [
              3.1,
              42.5
            ],
            [
              -1.7,
              43.4
            ],
            [
              -1.4,
              46.2
            ],
            [
              -4.6,
              48.5
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "GALLIA · FRANCIA",
            "lat": 47.2,
            "lng": 2.5
          }
        ],
        "contemporaries": []
      },
      {
        "id": "francia-st-8",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "9 / 9",
        "phaseTitle": {
          "es": "Francia contemporánea / ultramar",
          "en": "Francia contemporánea / ultramar"
        },
        "rulersLabel": {
          "es": "De Gaulle 1958-1969, presidentes V República",
          "en": "De Gaulle 1958-1969, presidentes V República"
        },
        "headline": {
          "es": "Francia contemporánea / ultramar (París) — Conserva departamentos/colectividades ultramar (Guayana, Martinica, Guadalupe, Reunión, Mayotte, Polinesia, Nueva Caledonia etc.). Ajuste metropolitano Tende/La Brigue 1947.",
          "en": "Francia contemporánea / ultramar (París) — Conserva departamentos/colectividades ultramar (Guayana, Martinica, Guadalupe, Reunión, Mayotte, Polinesia, Nueva Caledonia etc.). Ajuste metropolitano Tende/La Brigue 1947."
        },
        "summary": {
          "es": "Conserva departamentos/colectividades ultramar (Guayana, Martinica, Guadalupe, Reunión, Mayotte, Polinesia, Nueva Caledonia etc.). Ajuste metropolitano Tende/La Brigue 1947.",
          "en": "Conserva departamentos/colectividades ultramar (Guayana, Martinica, Guadalupe, Reunión, Mayotte, Polinesia, Nueva Caledonia etc.). Ajuste metropolitano Tende/La Brigue 1947."
        },
        "documentaryCaption": {
          "es": "1000 · Francia contemporánea / ultramar: Conserva departamentos/colectividades ultramar (Guayana, Martinica, Guadalupe, Reunión, Mayotte, Polinesia, Nueva Caledonia etc.). Ajuste metropolitano Tende/La Brigue 1",
          "en": "1000 · Francia contemporánea / ultramar: Conserva departamentos/colectividades ultramar (Guayana, Martinica, Guadalupe, Reunión, Mayotte, Polinesia, Nueva Caledonia etc.). Ajuste metropolitano Tende/La Brigue 1"
        },
        "areaSqKm": "2.80 M km²",
        "areaSqKmNumeric": 2.8,
        "camera": {
          "lat": 47.2,
          "lng": 2.5,
          "zoom": 4.7,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -4.6,
              48.5
            ],
            [
              2.4,
              51.0
            ],
            [
              7.8,
              49.0
            ],
            [
              7.4,
              43.8
            ],
            [
              3.1,
              42.5
            ],
            [
              -1.7,
              43.4
            ],
            [
              -1.4,
              46.2
            ],
            [
              -4.6,
              48.5
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "GALLIA · FRANCIA",
            "lat": 47.2,
            "lng": 2.5
          }
        ],
        "contemporaries": []
      }
    ],
    "majorCityIds": [
      "fr-paris",
      "fr-versailles",
      "fr-poissy"
    ]
  },
  "reino-unido": {
    "id": "reino-unido",
    "code": "MVNDVS IX",
    "epigraphTitle": "BRITANNIA · REINO UNIDO",
    "title": {
      "es": "Reino Unido · Gótico e Industria",
      "en": "United Kingdom · Gothic & Industry",
      "fr": "Royaume-Uni",
      "pt": "Reino Unido",
      "de": "Vereinigtes Königreich",
      "ar": "المملكة المتحدة",
      "zh": "英国 · 哥特与工业革命"
    },
    "subtitle": {
      "es": "De los normandos al Crystal Palace y High-Tech · 1066–2026",
      "en": "From Normans to Crystal Palace & High-Tech · 1066–2026"
    },
    "spanLabel": "1066 – 2026",
    "accent": "#6D3B5E",
    "accentHover": "#854A73",
    "accentSoft": "rgba(109,59,94,0.32)",
    "accentBorder": "#F0ABFC",
    "accentText": "#F0ABFC",
    "primaryLegend": {
      "es": "BRITANNIA · REINO UNIDO",
      "en": "BRITANNIA · REINO UNIDO"
    },
    "secondaryLegend": {
      "es": "Área de influencia",
      "en": "Sphere of influence"
    },
    "peakAreaScale": 2.5,
    "defaultExploreIndex": 5,
    "epochs": [
      {
        "id": "reino-unido-st-0",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "1 / 8",
        "phaseTitle": {
          "es": "Heptarquía anglosajona",
          "en": "Heptarquía anglosajona"
        },
        "rulersLabel": {
          "es": "Æthelberht de Kent, Offa de Mercia 757-796, Alfredo el Grande de Wessex 871-899",
          "en": "Æthelberht de Kent, Offa de Mercia 757-796, Alfredo el Grande de Wessex 871-899"
        },
        "headline": {
          "es": "Heptarquía anglosajona (Sin capital única (Winchester Wessex, Canterbury, York, Tamworth)) — Siete reinos convencionales: Northumbria, Mercia, Anglia Oriental, Essex, Sussex, Wessex, Kent (número variable). Vikingos: Dan",
          "en": "Heptarquía anglosajona (Sin capital única (Winchester Wessex, Canterbury, York, Tamworth)) — Siete reinos convencionales: Northumbria, Mercia, Anglia Oriental, Essex, Sussex, Wessex, Kent (número variable). Vikingos: Dan"
        },
        "summary": {
          "es": "Siete reinos convencionales: Northumbria, Mercia, Anglia Oriental, Essex, Sussex, Wessex, Kent (número variable). Vikingos: Danelaw s.IX; Wessex absorbe Kent/Sussex 825 y reconquista.",
          "en": "Siete reinos convencionales: Northumbria, Mercia, Anglia Oriental, Essex, Sussex, Wessex, Kent (número variable). Vikingos: Danelaw s.IX; Wessex absorbe Kent/Sussex 825 y reconquista."
        },
        "documentaryCaption": {
          "es": "1000 · Heptarquía anglosajona: Siete reinos convencionales: Northumbria, Mercia, Anglia Oriental, Essex, Sussex, Wessex, Kent (número variable). Vikingos: Danelaw s.IX; Wessex absorbe Kent/Sussex 825 y reconqui",
          "en": "1000 · Heptarquía anglosajona: Siete reinos convencionales: Northumbria, Mercia, Anglia Oriental, Essex, Sussex, Wessex, Kent (número variable). Vikingos: Danelaw s.IX; Wessex absorbe Kent/Sussex 825 y reconqui"
        },
        "areaSqKm": "0.93 M km²",
        "areaSqKmNumeric": 0.93,
        "camera": {
          "lat": 53.2,
          "lng": -2.0,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -5.6,
              50.1
            ],
            [
              1.7,
              51.4
            ],
            [
              0.2,
              53.8
            ],
            [
              -1.8,
              55.6
            ],
            [
              -3.8,
              54.6
            ],
            [
              -5.2,
              51.8
            ],
            [
              -5.6,
              50.1
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "BRITANNIA · REINO UNIDO",
            "lat": 53.2,
            "lng": -2.0
          }
        ],
        "contemporaries": []
      },
      {
        "id": "reino-unido-st-1",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "2 / 8",
        "phaseTitle": {
          "es": "Reino de Inglaterra unificado, danés y normando",
          "en": "Reino de Inglaterra unificado, danés y normando"
        },
        "rulersLabel": {
          "es": "Æthelstan 927-939, Edgar, Canuto el Grande (Imperio del Mar del Norte 1016-1035)",
          "en": "Æthelstan 927-939, Edgar, Canuto el Grande (Imperio del Mar del Norte 1016-1035)"
        },
        "headline": {
          "es": "Reino de Inglaterra unificado, danés y normando (Winchester -> Westminster/Londres tras 1066) — GANA: York 927, unificación; 1066-10-14 Hastings, conquista normanda 1066-1071, Normandía como ducado. PIERDE: independencia",
          "en": "Reino de Inglaterra unificado, danés y normando (Winchester -> Westminster/Londres tras 1066) — GANA: York 927, unificación; 1066-10-14 Hastings, conquista normanda 1066-1071, Normandía como ducado. PIERDE: independencia"
        },
        "summary": {
          "es": "GANA: York 927, unificación; 1066-10-14 Hastings, conquista normanda 1066-1071, Normandía como ducado. PIERDE: independencia ante Dinamarca 1016-1042 (unión personal); Normandía disputada 1087-1106.",
          "en": "GANA: York 927, unificación; 1066-10-14 Hastings, conquista normanda 1066-1071, Normandía como ducado. PIERDE: independencia ante Dinamarca 1016-1042 (unión personal); Normandía disputada 1087-1106."
        },
        "documentaryCaption": {
          "es": "1000 · Reino de Inglaterra unificado, danés y normando: GANA: York 927, unificación; 1066-10-14 Hastings, conquista normanda 1066-1071, Normandía como ducado. PIERDE: independencia ante Dinamarca 1016-1042 (uni",
          "en": "1000 · Reino de Inglaterra unificado, danés y normando: GANA: York 927, unificación; 1066-10-14 Hastings, conquista normanda 1066-1071, Normandía como ducado. PIERDE: independencia ante Dinamarca 1016-1042 (uni"
        },
        "areaSqKm": "1.15 M km²",
        "areaSqKmNumeric": 1.15,
        "camera": {
          "lat": 53.2,
          "lng": -2.0,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -5.6,
              50.1
            ],
            [
              1.7,
              51.4
            ],
            [
              0.2,
              53.8
            ],
            [
              -1.8,
              55.6
            ],
            [
              -3.8,
              54.6
            ],
            [
              -5.2,
              51.8
            ],
            [
              -5.6,
              50.1
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "BRITANNIA · REINO UNIDO",
            "lat": 53.2,
            "lng": -2.0
          }
        ],
        "contemporaries": []
      },
      {
        "id": "reino-unido-st-2",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "3 / 8",
        "phaseTitle": {
          "es": "Plantagenet / Imperio angevino",
          "en": "Plantagenet / Imperio angevino"
        },
        "rulersLabel": {
          "es": "Enrique II 1154-1189, Ricardo I 1189-1199, Juan 1199-1216",
          "en": "Enrique II 1154-1189, Ricardo I 1189-1199, Juan 1199-1216"
        },
        "headline": {
          "es": "Plantagenet / Imperio angevino (Londres/Westminster + corte itinerante (Chinon, Rouen, Poitiers)) — GANA por herencia/matrimonio: Normandía, Anjou/Maine/Turena, Aquitania/Gascuña 1152, Inglaterra 1154, señorío Irlanda 11",
          "en": "Plantagenet / Imperio angevino (Londres/Westminster + corte itinerante (Chinon, Rouen, Poitiers)) — GANA por herencia/matrimonio: Normandía, Anjou/Maine/Turena, Aquitania/Gascuña 1152, Inglaterra 1154, señorío Irlanda 11"
        },
        "summary": {
          "es": "GANA por herencia/matrimonio: Normandía, Anjou/Maine/Turena, Aquitania/Gascuña 1152, Inglaterra 1154, señorío Irlanda 1169-1177, influencia Gales/Escocia. PIERDE: Normandía/Anjou/Turena 1202-1204, Bouvines 1214-07-27; quedan Gascuña/Guyena, Irlanda, Islas del Canal.",
          "en": "GANA por herencia/matrimonio: Normandía, Anjou/Maine/Turena, Aquitania/Gascuña 1152, Inglaterra 1154, señorío Irlanda 1169-1177, influencia Gales/Escocia. PIERDE: Normandía/Anjou/Turena 1202-1204, Bouvines 1214-07-27; quedan Gascuña/Guyena, Irlanda, Islas del Canal."
        },
        "documentaryCaption": {
          "es": "1000 · Plantagenet / Imperio angevino: GANA por herencia/matrimonio: Normandía, Anjou/Maine/Turena, Aquitania/Gascuña 1152, Inglaterra 1154, señorío Irlanda 1169-1177, influencia Gales/Escocia. PIERDE: Normandí",
          "en": "1000 · Plantagenet / Imperio angevino: GANA por herencia/matrimonio: Normandía, Anjou/Maine/Turena, Aquitania/Gascuña 1152, Inglaterra 1154, señorío Irlanda 1169-1177, influencia Gales/Escocia. PIERDE: Normandí"
        },
        "areaSqKm": "1.38 M km²",
        "areaSqKmNumeric": 1.38,
        "camera": {
          "lat": 53.2,
          "lng": -2.0,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -5.6,
              50.1
            ],
            [
              1.7,
              51.4
            ],
            [
              2.2,
              49.5
            ],
            [
              1.2,
              45.2
            ],
            [
              -1.6,
              43.4
            ],
            [
              -4.6,
              48.4
            ],
            [
              -5.2,
              51.8
            ],
            [
              -5.6,
              50.1
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "BRITANNIA · REINO UNIDO",
            "lat": 53.2,
            "lng": -2.0
          }
        ],
        "contemporaries": []
      },
      {
        "id": "reino-unido-st-3",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "4 / 8",
        "phaseTitle": {
          "es": "Plantagenet tardío: Gales y Guerra de los Cien Años",
          "en": "Plantagenet tardío: Gales y Guerra de los Cien Años"
        },
        "rulersLabel": {
          "es": "Enrique III, Eduardo I 1272-1307, Eduardo III 1327-1377",
          "en": "Enrique III, Eduardo I 1272-1307, Eduardo III 1327-1377"
        },
        "headline": {
          "es": "Plantagenet tardío: Gales y Guerra de los Cien Años (Londres/Westminster) — GANA: Gales conquistado 1282-1283, Estatuto Rhuddlan 1284; Calais 1347, Brétigny 1360, Normandía 1417-19/Troyes 1420. PIERDE: Escocia no conquis",
          "en": "Plantagenet tardío: Gales y Guerra de los Cien Años (Londres/Westminster) — GANA: Gales conquistado 1282-1283, Estatuto Rhuddlan 1284; Calais 1347, Brétigny 1360, Normandía 1417-19/Troyes 1420. PIERDE: Escocia no conquis"
        },
        "summary": {
          "es": "GANA: Gales conquistado 1282-1283, Estatuto Rhuddlan 1284; Calais 1347, Brétigny 1360, Normandía 1417-19/Troyes 1420. PIERDE: Escocia no conquistada (Bannockburn 1314, independencia 1328); Francia salvo Calais 1453.",
          "en": "GANA: Gales conquistado 1282-1283, Estatuto Rhuddlan 1284; Calais 1347, Brétigny 1360, Normandía 1417-19/Troyes 1420. PIERDE: Escocia no conquistada (Bannockburn 1314, independencia 1328); Francia salvo Calais 1453."
        },
        "documentaryCaption": {
          "es": "1000 · Plantagenet tardío: Gales y Guerra de los Cien Años: GANA: Gales conquistado 1282-1283, Estatuto Rhuddlan 1284; Calais 1347, Brétigny 1360, Normandía 1417-19/Troyes 1420. PIERDE: Escocia no conquistada (",
          "en": "1000 · Plantagenet tardío: Gales y Guerra de los Cien Años: GANA: Gales conquistado 1282-1283, Estatuto Rhuddlan 1284; Calais 1347, Brétigny 1360, Normandía 1417-19/Troyes 1420. PIERDE: Escocia no conquistada ("
        },
        "areaSqKm": "1.60 M km²",
        "areaSqKmNumeric": 1.6,
        "camera": {
          "lat": 53.2,
          "lng": -2.0,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -5.6,
              50.1
            ],
            [
              1.7,
              51.4
            ],
            [
              0.2,
              53.8
            ],
            [
              -1.8,
              55.6
            ],
            [
              -3.8,
              54.6
            ],
            [
              -5.2,
              51.8
            ],
            [
              -5.6,
              50.1
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "BRITANNIA · REINO UNIDO",
            "lat": 53.2,
            "lng": -2.0
          }
        ],
        "contemporaries": []
      },
      {
        "id": "reino-unido-st-4",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "5 / 8",
        "phaseTitle": {
          "es": "Tudor/Estuardo: absorción Gales, unión coronas, primer imperio atlántico",
          "en": "Tudor/Estuardo: absorción Gales, unión coronas, primer imperio atlántico"
        },
        "rulersLabel": {
          "es": "Enrique VII, Enrique VIII 1509-1547, Isabel I 1558-1603",
          "en": "Enrique VII, Enrique VIII 1509-1547, Isabel I 1558-1603"
        },
        "headline": {
          "es": "Tudor/Estuardo: absorción Gales, unión coronas, primer imperio atlántico (Londres) — GANA: Gales Leyes 1535/1542, Irlanda 1541, Calais perdido 1558, Jamestown 1607, Caribe, Gibraltar/Acadia 1713 (siguiente etapa). PIERDE",
          "en": "Tudor/Estuardo: absorción Gales, unión coronas, primer imperio atlántico (Londres) — GANA: Gales Leyes 1535/1542, Irlanda 1541, Calais perdido 1558, Jamestown 1607, Caribe, Gibraltar/Acadia 1713 (siguiente etapa). PIERDE"
        },
        "summary": {
          "es": "GANA: Gales Leyes 1535/1542, Irlanda 1541, Calais perdido 1558, Jamestown 1607, Caribe, Gibraltar/Acadia 1713 (siguiente etapa). PIERDE: Calais 1558, posesiones continentales.",
          "en": "GANA: Gales Leyes 1535/1542, Irlanda 1541, Calais perdido 1558, Jamestown 1607, Caribe, Gibraltar/Acadia 1713 (siguiente etapa). PIERDE: Calais 1558, posesiones continentales."
        },
        "documentaryCaption": {
          "es": "1000 · Tudor/Estuardo: absorción Gales, unión coronas, primer imperio atlántico: GANA: Gales Leyes 1535/1542, Irlanda 1541, Calais perdido 1558, Jamestown 1607, Caribe, Gibraltar/Acadia 1713 (siguiente etapa). ",
          "en": "1000 · Tudor/Estuardo: absorción Gales, unión coronas, primer imperio atlántico: GANA: Gales Leyes 1535/1542, Irlanda 1541, Calais perdido 1558, Jamestown 1607, Caribe, Gibraltar/Acadia 1713 (siguiente etapa). "
        },
        "areaSqKm": "1.82 M km²",
        "areaSqKmNumeric": 1.82,
        "camera": {
          "lat": 53.2,
          "lng": -2.0,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -6.2,
              50.0
            ],
            [
              1.8,
              51.4
            ],
            [
              0.2,
              54.0
            ],
            [
              -1.8,
              57.7
            ],
            [
              -5.5,
              58.6
            ],
            [
              -8.2,
              55.2
            ],
            [
              -5.6,
              52.2
            ],
            [
              -6.2,
              50.0
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "BRITANNIA · REINO UNIDO",
            "lat": 53.2,
            "lng": -2.0
          }
        ],
        "contemporaries": []
      },
      {
        "id": "reino-unido-st-5",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "6 / 8",
        "phaseTitle": {
          "es": "Reino de Gran Bretaña y primer imperio británico",
          "en": "Reino de Gran Bretaña y primer imperio británico"
        },
        "rulersLabel": {
          "es": "Ana, Jorge I, Jorge II",
          "en": "Ana, Jorge I, Jorge II"
        },
        "headline": {
          "es": "Reino de Gran Bretaña y primer imperio británico (Londres) — GANA: Escocia unión parlamentaria 1707, Gibraltar/Nueva Escocia/Terranova Utrecht 1713, Canadá/Florida París 1763, Bengala Plassey 1757. PIERDE: 13 colonias am",
          "en": "Reino de Gran Bretaña y primer imperio británico (Londres) — GANA: Escocia unión parlamentaria 1707, Gibraltar/Nueva Escocia/Terranova Utrecht 1713, Canadá/Florida París 1763, Bengala Plassey 1757. PIERDE: 13 colonias am"
        },
        "summary": {
          "es": "GANA: Escocia unión parlamentaria 1707, Gibraltar/Nueva Escocia/Terranova Utrecht 1713, Canadá/Florida París 1763, Bengala Plassey 1757. PIERDE: 13 colonias americanas independencia reconocida 1783, Florida/Menorca a España.",
          "en": "GANA: Escocia unión parlamentaria 1707, Gibraltar/Nueva Escocia/Terranova Utrecht 1713, Canadá/Florida París 1763, Bengala Plassey 1757. PIERDE: 13 colonias americanas independencia reconocida 1783, Florida/Menorca a España."
        },
        "documentaryCaption": {
          "es": "1000 · Reino de Gran Bretaña y primer imperio británico: GANA: Escocia unión parlamentaria 1707, Gibraltar/Nueva Escocia/Terranova Utrecht 1713, Canadá/Florida París 1763, Bengala Plassey 1757. PIERDE: 13 colon",
          "en": "1000 · Reino de Gran Bretaña y primer imperio británico: GANA: Escocia unión parlamentaria 1707, Gibraltar/Nueva Escocia/Terranova Utrecht 1713, Canadá/Florida París 1763, Bengala Plassey 1757. PIERDE: 13 colon"
        },
        "areaSqKm": "2.05 M km²",
        "areaSqKmNumeric": 2.05,
        "camera": {
          "lat": 53.2,
          "lng": -2.0,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -6.2,
              50.0
            ],
            [
              1.8,
              51.4
            ],
            [
              0.2,
              54.0
            ],
            [
              -1.8,
              57.7
            ],
            [
              -5.5,
              58.6
            ],
            [
              -8.2,
              55.2
            ],
            [
              -5.6,
              52.2
            ],
            [
              -6.2,
              50.0
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "BRITANNIA · REINO UNIDO",
            "lat": 53.2,
            "lng": -2.0
          }
        ],
        "contemporaries": []
      },
      {
        "id": "reino-unido-st-6",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "7 / 8",
        "phaseTitle": {
          "es": "Reino Unido y segundo imperio británico / apogeo",
          "en": "Reino Unido y segundo imperio británico / apogeo"
        },
        "rulersLabel": {
          "es": "Jorge III-IV, Victoria 1837-1901, emperatriz India 1876, Eduardo VII",
          "en": "Jorge III-IV, Victoria 1837-1901, emperatriz India 1876, Eduardo VII"
        },
        "headline": {
          "es": "Reino Unido y segundo imperio británico / apogeo (Londres) — GANA: Irlanda unión 1801-01-01, India Compañía->Corona 1858 Raj, Australia/Nueva Zelanda/Canadá dominios (1867/1901/1907), Sudáfrica 1910, reparto África, mand",
          "en": "Reino Unido y segundo imperio británico / apogeo (Londres) — GANA: Irlanda unión 1801-01-01, India Compañía->Corona 1858 Raj, Australia/Nueva Zelanda/Canadá dominios (1867/1901/1907), Sudáfrica 1910, reparto África, mand"
        },
        "summary": {
          "es": "GANA: Irlanda unión 1801-01-01, India Compañía->Corona 1858 Raj, Australia/Nueva Zelanda/Canadá dominios (1867/1901/1907), Sudáfrica 1910, reparto África, mandatos tras IGM (Versalles 1919 +4,7M km² citado). PIERDE: Irlanda mayor parte 1922, queda Irlanda del Norte.",
          "en": "GANA: Irlanda unión 1801-01-01, India Compañía->Corona 1858 Raj, Australia/Nueva Zelanda/Canadá dominios (1867/1901/1907), Sudáfrica 1910, reparto África, mandatos tras IGM (Versalles 1919 +4,7M km² citado). PIERDE: Irlanda mayor parte 1922, queda Irlanda del Norte."
        },
        "documentaryCaption": {
          "es": "1000 · Reino Unido y segundo imperio británico / apogeo: GANA: Irlanda unión 1801-01-01, India Compañía->Corona 1858 Raj, Australia/Nueva Zelanda/Canadá dominios (1867/1901/1907), Sudáfrica 1910, reparto África",
          "en": "1000 · Reino Unido y segundo imperio británico / apogeo: GANA: Irlanda unión 1801-01-01, India Compañía->Corona 1858 Raj, Australia/Nueva Zelanda/Canadá dominios (1867/1901/1907), Sudáfrica 1910, reparto África"
        },
        "areaSqKm": "2.27 M km²",
        "areaSqKmNumeric": 2.27,
        "camera": {
          "lat": 53.2,
          "lng": -2.0,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": -6
        },
        "romanPolygons": [
          [
            [
              -6.2,
              50.0
            ],
            [
              1.8,
              51.4
            ],
            [
              0.2,
              54.0
            ],
            [
              -1.8,
              57.7
            ],
            [
              -5.5,
              58.6
            ],
            [
              -8.2,
              55.2
            ],
            [
              -5.6,
              52.2
            ],
            [
              -6.2,
              50.0
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "BRITANNIA · REINO UNIDO",
            "lat": 53.2,
            "lng": -2.0
          }
        ],
        "contemporaries": []
      },
      {
        "id": "reino-unido-st-7",
        "year": 1000,
        "yearLabel": {
          "es": "1000",
          "en": "1000"
        },
        "romanNumeral": "8 / 8",
        "phaseTitle": {
          "es": "Descolonización y Reino Unido contemporáneo",
          "en": "Descolonización y Reino Unido contemporáneo"
        },
        "rulersLabel": {
          "es": "Jorge VI, Isabel II 1952-2022, Carlos III 2022-",
          "en": "Jorge VI, Isabel II 1952-2022, Carlos III 2022-"
        },
        "headline": {
          "es": "Descolonización y Reino Unido contemporáneo (Londres) — PIERDE: India/Pakistán 1947-08-14/15, Birmania/Ceilán 1948, Ghana 1957, Nigeria 1960, África/Caribe 1960s, Hong Kong 1997. Conserva Gibraltar, Malvinas, etc. (dispu",
          "en": "Descolonización y Reino Unido contemporáneo (Londres) — PIERDE: India/Pakistán 1947-08-14/15, Birmania/Ceilán 1948, Ghana 1957, Nigeria 1960, África/Caribe 1960s, Hong Kong 1997. Conserva Gibraltar, Malvinas, etc. (dispu"
        },
        "summary": {
          "es": "PIERDE: India/Pakistán 1947-08-14/15, Birmania/Ceilán 1948, Ghana 1957, Nigeria 1960, África/Caribe 1960s, Hong Kong 1997. Conserva Gibraltar, Malvinas, etc. (disputas marcar).",
          "en": "PIERDE: India/Pakistán 1947-08-14/15, Birmania/Ceilán 1948, Ghana 1957, Nigeria 1960, África/Caribe 1960s, Hong Kong 1997. Conserva Gibraltar, Malvinas, etc. (disputas marcar)."
        },
        "documentaryCaption": {
          "es": "1000 · Descolonización y Reino Unido contemporáneo: PIERDE: India/Pakistán 1947-08-14/15, Birmania/Ceilán 1948, Ghana 1957, Nigeria 1960, África/Caribe 1960s, Hong Kong 1997. Conserva Gibraltar, Malvinas, etc. ",
          "en": "1000 · Descolonización y Reino Unido contemporáneo: PIERDE: India/Pakistán 1947-08-14/15, Birmania/Ceilán 1948, Ghana 1957, Nigeria 1960, África/Caribe 1960s, Hong Kong 1997. Conserva Gibraltar, Malvinas, etc. "
        },
        "areaSqKm": "2.50 M km²",
        "areaSqKmNumeric": 2.5,
        "camera": {
          "lat": 53.2,
          "lng": -2.0,
          "zoom": 4.9,
          "pitch": 34,
          "bearing": 6
        },
        "romanPolygons": [
          [
            [
              -6.2,
              50.0
            ],
            [
              1.8,
              51.4
            ],
            [
              0.2,
              54.0
            ],
            [
              -1.8,
              57.7
            ],
            [
              -5.5,
              58.6
            ],
            [
              -8.2,
              55.2
            ],
            [
              -5.6,
              52.2
            ],
            [
              -6.2,
              50.0
            ]
          ]
        ],
        "campaigns": [],
        "provinces": [
          {
            "name": "BRITANNIA · REINO UNIDO",
            "lat": 53.2,
            "lng": -2.0
          }
        ],
        "contemporaries": []
      }
    ],
    "majorCityIds": [
      "uk-london"
    ]
  }
};

export const EXTRA_WORLD_CITIES: Record<ExtraWorldId, HistoricalCityMarker[]> = {
  "grecia": [
    {
      "id": "gr-athenae",
      "latinName": "ATHENAE",
      "modernName": {
        "es": "Atenas",
        "en": "Athens"
      },
      "province": "ÁTICA",
      "lat": 37.9715,
      "lng": 23.7257,
      "foundedYear": -800,
      "romanSince": -800,
      "rank": {
        "es": "Polis democrática · Acrópolis",
        "en": "Polis democrática · Acrópolis"
      },
      "summary": {
        "es": "Polis democrática · Acrópolis",
        "en": "Polis democrática · Acrópolis"
      },
      "harqWorkId": "partenon"
    },
    {
      "id": "gr-epidaurus",
      "latinName": "EPIDAVROS",
      "modernName": {
        "es": "Epidauro",
        "en": "Epidaurus"
      },
      "province": "ARGÓLIDA",
      "lat": 37.5961,
      "lng": 23.0792,
      "foundedYear": -350,
      "romanSince": -350,
      "rank": {
        "es": "Santuario y teatro acústico",
        "en": "Santuario y teatro acústico"
      },
      "summary": {
        "es": "Santuario y teatro acústico",
        "en": "Santuario y teatro acústico"
      },
      "harqWorkId": "teatro-epidauro"
    },
    {
      "id": "gr-alexandria",
      "latinName": "ALEXANDREIA",
      "modernName": {
        "es": "Alejandría",
        "en": "Alexandria"
      },
      "province": "EGIPTO PTOLEMAICO",
      "lat": 31.2001,
      "lng": 29.9187,
      "foundedYear": -331,
      "romanSince": -331,
      "rank": {
        "es": "Metrópoli helenística y Faro",
        "en": "Metrópoli helenística y Faro"
      },
      "summary": {
        "es": "Metrópoli helenística y Faro",
        "en": "Metrópoli helenística y Faro"
      },
      "harqWorkId": "faro-alejandria"
    },
    {
      "id": "gr-delphi",
      "latinName": "DELPHOI",
      "modernName": {
        "es": "Delfos",
        "en": "Delphi"
      },
      "province": "FÓCIDA",
      "lat": 38.4824,
      "lng": 22.501,
      "foundedYear": -700,
      "romanSince": -700,
      "rank": {
        "es": "Santuario panhelénico",
        "en": "Santuario panhelénico"
      },
      "summary": {
        "es": "Santuario panhelénico",
        "en": "Santuario panhelénico"
      }
    }
  ],
  "egipto": [
    {
      "id": "eg-giza",
      "latinName": "MEN-NEFER · GUIZA",
      "modernName": {
        "es": "Guiza / Menfis",
        "en": "Giza / Memphis"
      },
      "province": "BAJO EGIPTO",
      "lat": 29.9792,
      "lng": 31.1342,
      "foundedYear": -2686,
      "romanSince": -2686,
      "rank": {
        "es": "Necrópolis de las Grandes Pirámides",
        "en": "Necrópolis de las Grandes Pirámides"
      },
      "summary": {
        "es": "Necrópolis de las Grandes Pirámides",
        "en": "Necrópolis de las Grandes Pirámides"
      },
      "harqWorkId": "piramide-guiza"
    },
    {
      "id": "eg-thebes",
      "latinName": "WASET · TEBAS",
      "modernName": {
        "es": "Luxor / Karnak",
        "en": "Luxor / Karnak"
      },
      "province": "ALTO EGIPTO",
      "lat": 25.7188,
      "lng": 32.6573,
      "foundedYear": -2050,
      "romanSince": -2050,
      "rank": {
        "es": "Capital del Reino Nuevo · Karnak",
        "en": "Capital del Reino Nuevo · Karnak"
      },
      "summary": {
        "es": "Capital del Reino Nuevo · Karnak",
        "en": "Capital del Reino Nuevo · Karnak"
      },
      "harqWorkId": "karnak"
    },
    {
      "id": "eg-deir",
      "latinName": "DEIR EL-BAHARI",
      "modernName": {
        "es": "Templo de Hatshepsut",
        "en": "Hatshepsut Temple"
      },
      "province": "ALTO EGIPTO",
      "lat": 25.7383,
      "lng": 32.6065,
      "foundedYear": -1470,
      "romanSince": -1470,
      "rank": {
        "es": "Terrazas monumentales de Senenmut",
        "en": "Terrazas monumentales de Senenmut"
      },
      "summary": {
        "es": "Terrazas monumentales de Senenmut",
        "en": "Terrazas monumentales de Senenmut"
      },
      "harqWorkId": "hatshepsut"
    },
    {
      "id": "eg-alex",
      "latinName": "ALEXANDRIA",
      "modernName": {
        "es": "Alejandría",
        "en": "Alexandria"
      },
      "province": "DELTA DEL NILO",
      "lat": 31.2001,
      "lng": 29.9187,
      "foundedYear": -331,
      "romanSince": -331,
      "rank": {
        "es": "Capital ptolemaica",
        "en": "Capital ptolemaica"
      },
      "summary": {
        "es": "Capital ptolemaica",
        "en": "Capital ptolemaica"
      },
      "harqWorkId": "faro-alejandria"
    }
  ],
  "al-andalus": [
    {
      "id": "an-cordoba",
      "latinName": "QURTUBA · CÓRDOBA",
      "modernName": {
        "es": "Córdoba",
        "en": "Córdoba"
      },
      "province": "CALIFATO OMEYA",
      "lat": 37.8789,
      "lng": -4.7794,
      "foundedYear": 756,
      "romanSince": 756,
      "rank": {
        "es": "Capital del Emirato y Califato",
        "en": "Capital del Emirato y Califato"
      },
      "summary": {
        "es": "Capital del Emirato y Califato",
        "en": "Capital del Emirato y Califato"
      },
      "harqWorkId": "mezquita-cordoba"
    },
    {
      "id": "an-sevilla",
      "latinName": "ISHBILIYA · SEVILLA",
      "modernName": {
        "es": "Sevilla",
        "en": "Seville"
      },
      "province": "AL-ÁNDALUS",
      "lat": 37.3861,
      "lng": -5.9926,
      "foundedYear": 1086,
      "romanSince": 1086,
      "rank": {
        "es": "Capital almohade peninsular",
        "en": "Capital almohade peninsular"
      },
      "summary": {
        "es": "Capital almohade peninsular",
        "en": "Capital almohade peninsular"
      }
    },
    {
      "id": "an-granada",
      "latinName": "GHARNATA · ALHAMBRA",
      "modernName": {
        "es": "Granada",
        "en": "Granada"
      },
      "province": "REINO NAZARÍ",
      "lat": 37.1761,
      "lng": -3.5881,
      "foundedYear": 1238,
      "romanSince": 1238,
      "rank": {
        "es": "Última corte hispanomusulmana",
        "en": "Última corte hispanomusulmana"
      },
      "summary": {
        "es": "Última corte hispanomusulmana",
        "en": "Última corte hispanomusulmana"
      },
      "harqWorkId": "alhambra"
    },
    {
      "id": "an-fez",
      "latinName": "FAS · FEZ",
      "modernName": {
        "es": "Fez",
        "en": "Fez"
      },
      "province": "MAGREB",
      "lat": 34.0647,
      "lng": -4.9736,
      "foundedYear": 789,
      "romanSince": 789,
      "rank": {
        "es": "Universidad de Al-Qarawiyyin",
        "en": "Universidad de Al-Qarawiyyin"
      },
      "summary": {
        "es": "Universidad de Al-Qarawiyyin",
        "en": "Universidad de Al-Qarawiyyin"
      },
      "harqWorkId": "qarawiyyin"
    }
  ],
  "espana": [
    {
      "id": "es-barcelona",
      "latinName": "BARCELONA",
      "modernName": {
        "es": "Barcelona",
        "en": "Barcelona"
      },
      "province": "MEDITERRÁNEO",
      "lat": 41.3706,
      "lng": 2.15,
      "foundedYear": 1100,
      "romanSince": 1100,
      "rank": {
        "es": "Modernismo y Pabellón de Mies",
        "en": "Modernismo y Pabellón de Mies"
      },
      "summary": {
        "es": "Modernismo y Pabellón de Mies",
        "en": "Modernismo y Pabellón de Mies"
      },
      "harqWorkId": "pabellon-barcelona"
    },
    {
      "id": "es-madrid",
      "latinName": "MADRID",
      "modernName": {
        "es": "Madrid",
        "en": "Madrid"
      },
      "province": "MESETA",
      "lat": 40.4642,
      "lng": -3.7519,
      "foundedYear": 1561,
      "romanSince": 1561,
      "rank": {
        "es": "Hipódromo de la Zarzuela y Atocha",
        "en": "Hipódromo de la Zarzuela y Atocha"
      },
      "summary": {
        "es": "Hipódromo de la Zarzuela y Atocha",
        "en": "Hipódromo de la Zarzuela y Atocha"
      },
      "harqWorkId": "hipodromo-zarzuela"
    },
    {
      "id": "es-bilbao",
      "latinName": "BILBAO",
      "modernName": {
        "es": "Bilbao",
        "en": "Bilbao"
      },
      "province": "CANTÁBRICO",
      "lat": 43.2687,
      "lng": -2.934,
      "foundedYear": 1300,
      "romanSince": 1300,
      "rank": {
        "es": "Museo Guggenheim Bilbao",
        "en": "Museo Guggenheim Bilbao"
      },
      "summary": {
        "es": "Museo Guggenheim Bilbao",
        "en": "Museo Guggenheim Bilbao"
      },
      "harqWorkId": "guggenheim-bilbao"
    },
    {
      "id": "es-granada",
      "latinName": "GRANADA",
      "modernName": {
        "es": "Granada",
        "en": "Granada"
      },
      "province": "ANDALUCÍA",
      "lat": 37.1761,
      "lng": -3.5881,
      "foundedYear": 1238,
      "romanSince": 1238,
      "rank": {
        "es": "Alhambra y Renacimiento",
        "en": "Alhambra y Renacimiento"
      },
      "summary": {
        "es": "Alhambra y Renacimiento",
        "en": "Alhambra y Renacimiento"
      },
      "harqWorkId": "alhambra"
    }
  ],
  "portugal": [
    {
      "id": "pt-lisboa",
      "latinName": "OLISIPO · LISBOA",
      "modernName": {
        "es": "Lisboa",
        "en": "Lisbon"
      },
      "province": "ESTUARIO DEL TAJO",
      "lat": 38.6979,
      "lng": -9.2067,
      "foundedYear": 1147,
      "romanSince": 1147,
      "rank": {
        "es": "Monasterio de los Jerónimos y Pombalina",
        "en": "Monasterio de los Jerónimos y Pombalina"
      },
      "summary": {
        "es": "Monasterio de los Jerónimos y Pombalina",
        "en": "Monasterio de los Jerónimos y Pombalina"
      }
    },
    {
      "id": "pt-mazagan",
      "latinName": "MAZAGÁN",
      "modernName": {
        "es": "El Jadida",
        "en": "El Jadida"
      },
      "province": "ATLÁNTICO",
      "lat": 33.2564,
      "lng": -8.5025,
      "foundedYear": 1514,
      "romanSince": 1514,
      "rank": {
        "es": "Cisterna Portuguesa manuelina",
        "en": "Cisterna Portuguesa manuelina"
      },
      "summary": {
        "es": "Cisterna Portuguesa manuelina",
        "en": "Cisterna Portuguesa manuelina"
      },
      "harqWorkId": "cisterna-mazagan"
    }
  ],
  "francia": [
    {
      "id": "fr-paris",
      "latinName": "PARIS · NOTRE-DAME",
      "modernName": {
        "es": "París",
        "en": "Paris"
      },
      "province": "ÎLE-DE-FRANCE",
      "lat": 48.853,
      "lng": 2.3499,
      "foundedYear": 751,
      "romanSince": 751,
      "rank": {
        "es": "Notre-Dame, Torre Eiffel y Villa Savoye",
        "en": "Notre-Dame, Torre Eiffel y Villa Savoye"
      },
      "summary": {
        "es": "Notre-Dame, Torre Eiffel y Villa Savoye",
        "en": "Notre-Dame, Torre Eiffel y Villa Savoye"
      },
      "harqWorkId": "notre-dame"
    },
    {
      "id": "fr-versailles",
      "latinName": "VERSAILLES",
      "modernName": {
        "es": "Versalles",
        "en": "Versailles"
      },
      "province": "CORONA REAL",
      "lat": 48.8049,
      "lng": 2.1204,
      "foundedYear": 1661,
      "romanSince": 1661,
      "rank": {
        "es": "Palacio y ejes barrocos",
        "en": "Palacio y ejes barrocos"
      },
      "summary": {
        "es": "Palacio y ejes barrocos",
        "en": "Palacio y ejes barrocos"
      },
      "harqWorkId": "versalles"
    },
    {
      "id": "fr-poissy",
      "latinName": "VILLA SAVOYE",
      "modernName": {
        "es": "Poissy",
        "en": "Poissy"
      },
      "province": "MOVIMIENTO MODERNO",
      "lat": 48.9244,
      "lng": 2.0283,
      "foundedYear": 1929,
      "romanSince": 1929,
      "rank": {
        "es": "Cinco puntos de Le Corbusier",
        "en": "Cinco puntos de Le Corbusier"
      },
      "summary": {
        "es": "Cinco puntos de Le Corbusier",
        "en": "Cinco puntos de Le Corbusier"
      },
      "harqWorkId": "villa-savoye"
    }
  ],
  "reino-unido": [
    {
      "id": "uk-london",
      "latinName": "LONDON · CRYSTAL PALACE",
      "modernName": {
        "es": "Londres",
        "en": "London"
      },
      "province": "TÁMESIS",
      "lat": 51.503,
      "lng": -0.1195,
      "foundedYear": 1066,
      "romanSince": 1066,
      "rank": {
        "es": "Crystal Palace (1851), Big Ben y Tate Modern",
        "en": "Crystal Palace (1851), Big Ben y Tate Modern"
      },
      "summary": {
        "es": "Crystal Palace (1851), Big Ben y Tate Modern",
        "en": "Crystal Palace (1851), Big Ben y Tate Modern"
      },
      "harqWorkId": "crystal-palace"
    }
  ]
};
