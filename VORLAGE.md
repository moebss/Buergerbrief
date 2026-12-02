# Bürgerbrief – White-Label-System für Fraktionen, Verbände & Mandatsträger

Diese Anleitung zeigt, wie eine neue Instanz der Bürgerbrief-Plattform für eine Ratsfraktion, Kreistagsfraktion, Wählergemeinschaft oder einen einzelnen Mandatsträger eingerichtet wird.

---

## Schnellstart (Onboarding einer neuen Fraktion in 10 Minuten)

1. **Repository klonen / kopieren**
2. **Fraktions-Profil in `src/constants/rek.ts` (`TENANT_PRESETS[0]`) eintragen** (Name, Fraktionsrolle, Farben, E-Mail)
3. **Kommunen / Stadtteile & Fachausschüsse in `src/constants/rek.ts` anpassen**
4. **Beispiel-Vorgänge im Transparenz-Board (`IMPACT_ITEMS` in `src/constants/rek.ts`) anpassen**
5. **Bilder in `public/` austauschen** (`hero-bg.png` + optional `alexander-rheindorf-portrait.jpg`)
6. **Web3Forms Access Key in `src/components/Form.tsx` & Impressum in `src/components/LegalModals.tsx` anpassen**
7. **Für Kunden-Instanzen:** `<FraktionsShowcase ... />` in `src/App.tsx` ausblenden (oder nur für Vertriebs-Demos behalten)

---

## Kampagnen- & Flyer-Parameter (Out-of-the-Box)

Jede Instanz unterstützt automatisch URL-Parameter für Wahlkreis-Flyer, Plakat-QR-Codes und Social-Media-Anzeigen:

- **`?kommune=Kerpen`** → Wählt die Stadt/den Ortsteil automatisch vor und passt die Begrüßung im Hero an.
- **`?thema=verkehr`** → Wählt das Themenfeld samt zuständigem Fachausschuss im Briefbogen vor (`verkehr`, `oepnv`, `bildung`, `verwaltung`, `ortsbild`, `idee`).
- **`?demo=1`** → Öffnet automatisch den White-Label-Fraktionsumschalter unten rechts (ideal für Live-Pitches).
- **`?fraktion=cdu-fraktion`** → Startet direkt in einem bestimmten Farb- & Fraktionsprofil (`rheindorf`, `cdu-fraktion`, `spd-fraktion`, `gruene-fraktion`, `fw-uwg`).
