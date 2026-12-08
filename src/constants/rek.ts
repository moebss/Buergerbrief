export const REK_KOMMUNEN = [
  "Bedburg",
  "Bergheim",
  "Brühl",
  "Elsdorf",
  "Erftstadt",
  "Frechen",
  "Hürth",
  "Kerpen",
  "Pulheim",
  "Wesseling",
] as const;

export type RekKommune = string;

export const TOPIC_CATEGORIES = [
  {
    id: "verkehr",
    label: "Straßen, Radwege & Verkehr",
    shortLabel: "Verkehr & Straßen",
    committee: "Ausschuss für Mobilität & Infrastruktur",
    placeholder:
      "Beschreibe kurz dein Anliegen, z. B. eine unübersichtliche Kreuzung, Schäden am Radweg oder Baustellenprobleme …",
  },
  {
    id: "oepnv",
    label: "Bus, Bahn & Pendleralltag",
    shortLabel: "Bus & Bahn",
    committee: "Verkehrsausschuss & Nahverkehr",
    placeholder:
      "Beschreibe kurz dein Anliegen, z. B. ausfallende Verbindungen, fehlende Anschlüsse oder Mängel an Haltestellen …",
  },
  {
    id: "bildung",
    label: "Schule, Kita & Familie",
    shortLabel: "Schule & Kita",
    committee: "Ausschuss für Schule, Bildung & Jugend",
    placeholder:
      "Beschreibe kurz dein Anliegen, z. B. Betreuungssituation, Schulgebäude, Schulwegsicherheit oder Spielplätze …",
  },
  {
    id: "verwaltung",
    label: "Verwaltung & Bürgerservice",
    shortLabel: "Verwaltung & Service",
    committee: "Haupt- & Digitalisierungsausschuss",
    placeholder:
      "Beschreibe kurz dein Anliegen, z. B. lange Wartezeiten auf Termine, komplizierte Anträge oder fehlende Online-Dienste …",
  },
  {
    id: "ortsbild",
    label: "Ortsbild, Sicherheit & Gewerbe",
    shortLabel: "Ortsbild & Sicherheit",
    committee: "Ausschuss für Stadtentwicklung & Ordnung",
    placeholder:
      "Beschreibe kurz dein Anliegen, z. B. Beleuchtung, Sauberkeit, Leerstand oder Themen lokaler Betriebe und Vereine …",
  },
  {
    id: "idee",
    label: "Idee, Vorschlag oder Feedback",
    shortLabel: "Idee & Allgemeines",
    committee: "Direktvorlage / Fraktionsvorstand",
    placeholder:
      "Schreib einfach in deinen eigenen Worten, was dir vor Ort auffällt oder welchen Vorschlag du mitgeben möchtest …",
  },
] as const;

export interface ImpactTemplateItem {
  num: string;
  locationIndex: number;
  category: string;
  title: string;
  summary: string;
  committeeAction: string;
  status: "ausschuss" | "ortstermin" | "umgesetzt";
  statusLabel: string;
}

export const IMPACT_TEMPLATES: ImpactTemplateItem[] = [
  {
    num: "241",
    locationIndex: 1,
    category: "Verkehr & Schulweg",
    title: "Beleuchtung & sichere Querung am Schul- und Radweg",
    summary: "Hinweise aus der Nachbarschaft auf fehlende Ausleuchtung morgens und unübersichtliches Abbiegen.",
    committeeAction: "Prüfantrag im Mobilitätsausschuss eingebracht & Verkehrsschau angefordert.",
    status: "ausschuss",
    statusLabel: "Im Ausschuss",
  },
  {
    num: "219",
    locationIndex: 2,
    category: "Bus & Bahn",
    title: "Abendliche Busanschlüsse an verspätete Regionalbahnen",
    summary: "Pendler meldeten knapp verpasste Anschlussbusse bei geringfügigen Zugverspätungen.",
    committeeAction: "Anfrage zur Takt-Synchronisierung an Verkehrsbetrieb und Verwaltung gestellt.",
    status: "ortstermin",
    statusLabel: "In Klärung",
  },
  {
    num: "198",
    locationIndex: 0,
    category: "Ortsbild & Sicherheit",
    title: "Zugewachsene Sichtachse an Einmündung freigeschnitten",
    summary: "Bürgerhinweis mit Foto dokumentierte eingeschränkte Sicht für Radfahrende.",
    committeeAction: "Nach Ortstermin an den Bauhof weitergeleitet, Rückschnitt zeitnah umgesetzt.",
    status: "umgesetzt",
    statusLabel: "Umgesetzt",
  },
];

export interface TeamSpokesperson {
  initials: string;
  name: string;
  role: string;
  focus: string;
}

export interface TenantPreset {
  id: string;
  shortTag: string;
  partyBadge: string;
  mode: "person" | "fraktion";
  codePrefix: string;
  brandName: string;
  regionLabel: string;
  recipientTitle: string;
  recipientRole: string;
  recipientLocation: string;
  email: string;
  responseSla: string;
  portraitUrl?: string;
  heroImageUrl?: string;
  locationsLabel: string;
  locations: string[];
  teamMembers?: TeamSpokesperson[];
  isDemo: boolean;
  colors: {
    primary: string;
    primaryDark: string;
    swatchLabel: string;
  };
}

export const TENANT_PRESETS: TenantPreset[] = [
  {
    id: "rheindorf",
    shortTag: "Rheindorf · REK",
    partyBadge: "Direktkontakt · Rhein-Erft-Kreis",
    mode: "person",
    codePrefix: "REK",
    brandName: "Bürgerbrief",
    regionLabel: "Rhein-Erft-Kreis",
    recipientTitle: "Alexander Rheindorf",
    recipientRole: "Kommunalpolitiker · Co-Kreisvorsitzender FDP Rhein-Erft",
    recipientLocation: "Bergheim",
    email: "alexander.rheindorf@fdp-rek.de",
    responseSla: "Antwort in 2–4 Tagen",
    portraitUrl: "alexander-rheindorf-portrait.jpg",
    heroImageUrl: "hero-bg.png",
    locationsLabel: "Kommune",
    locations: [...REK_KOMMUNEN],
    isDemo: false,
    colors: {
      primary: "#c40c61",
      primaryDark: "#9e084d",
      swatchLabel: "Bordeaux-Magenta",
    },
  },
  {
    id: "cdu-fraktion",
    shortTag: "CDU-Fraktion",
    partyBadge: "CDU · Ratsfraktion",
    mode: "fraktion",
    codePrefix: "CDU",
    brandName: "Fraktionsdialog",
    regionLabel: "Ratsfraktion Musterstadt",
    recipientTitle: "CDU-Fraktion Musterstadt",
    recipientRole: "Ratsmitglieder & Fachsprecher im Stadtrat",
    recipientLocation: "Fraktionsbüro Rathaus",
    email: "fraktion@cdu-musterstadt.de",
    responseSla: "Rückmeldung binnen 48 Std.",
    locationsLabel: "Stadtbezirk",
    locations: ["Innenstadt", "Nordstadt", "Südstadt", "Westend", "Kirchfeld", "Gewerbepark"],
    teamMembers: [
      { initials: "MK", name: "Dr. Markus König", role: "Fraktionsvorsitz", focus: "Finanzen & Wirtschaft" },
      { initials: "SB", name: "Sabine Becker", role: "Stv. Vorsitz", focus: "Schule, Kita & Familie" },
      { initials: "TH", name: "Thomas Hartmann", role: "Fachsprecher", focus: "Verkehr, Bau & Stadtbild" },
    ],
    isDemo: true,
    colors: {
      primary: "#0d6b75",
      primaryDark: "#09525a",
      swatchLabel: "Cadenabbia-Petrol",
    },
  },
  {
    id: "spd-fraktion",
    shortTag: "SPD-Fraktion",
    partyBadge: "SPD · Ratsfraktion",
    mode: "fraktion",
    codePrefix: "SPD",
    brandName: "Bürgerdialog",
    regionLabel: "SPD-Fraktion Musterstadt",
    recipientTitle: "SPD-Fraktion Musterstadt",
    recipientRole: "Fraktionsvorstand & Stadtteil-Ansprechpartner",
    recipientLocation: "Fraktionsgeschäftsstelle",
    email: "dialog@spd-musterstadt.de",
    responseSla: "Rückmeldung binnen 48 Std.",
    locationsLabel: "Stadtteil",
    locations: ["Mitte", "Altstadt", "Rheinufer", "Lindenhof", "Ostviertel", "Waldsiedlung"],
    teamMembers: [
      { initials: "JS", name: "Julia Schneider", role: "Fraktionsvorsitz", focus: "Wohnen & Soziales" },
      { initials: "DW", name: "Daniel Weber", role: "Fachsprecher", focus: "Bus, Bahn & Mobilität" },
      { initials: "AK", name: "Aylin Kaya", role: "Fachsprecherin", focus: "Kitas, Schulen & Jugend" },
    ],
    isDemo: true,
    colors: {
      primary: "#e3000f",
      primaryDark: "#b8000c",
      swatchLabel: "SPD-Rot",
    },
  },
  {
    id: "gruene-fraktion",
    shortTag: "GRÜNE Fraktion",
    partyBadge: "GRÜNE · Kreistagsfraktion",
    mode: "fraktion",
    codePrefix: "GRN",
    brandName: "Bürgerbrief",
    regionLabel: "GRÜNE Fraktion Musterkreis",
    recipientTitle: "GRÜNE Kreistagsfraktion",
    recipientRole: "Sprecher:innen & Arbeitskreise im Kreistag",
    recipientLocation: "Kreishaus · Fraktionsbüro",
    email: "kontakt@gruene-musterkreis.de",
    responseSla: "Rückmeldung in 2–3 Tagen",
    locationsLabel: "Kommune",
    locations: ["Kreisstadt", "Auenstadt", "Bergweiler", "Erfttal", "Forstheim", "Seebach"],
    teamMembers: [
      { initials: "HL", name: "Hannah Lindner", role: "Fraktionssprecherin", focus: "Radverkehr & ÖPNV" },
      { initials: "FN", name: "Felix Neumann", role: "Fraktionssprecher", focus: "Umwelt, Bauen & Energie" },
      { initials: "CR", name: "Clara Richter", role: "Fachsprecherin", focus: "Schule & Bürgerservice" },
    ],
    isDemo: true,
    colors: {
      primary: "#136346",
      primaryDark: "#0d4a34",
      swatchLabel: "Tannengrün",
    },
  },
  {
    id: "fw-uwg",
    shortTag: "Freie Wähler / UWG",
    partyBadge: "Freie Wähler · UWG",
    mode: "fraktion",
    codePrefix: "UWG",
    brandName: "Bürgerstimme",
    regionLabel: "UWG Ratsfraktion",
    recipientTitle: "UWG / Freie Wähler",
    recipientRole: "Unabhängige Ratsmitglieder aus den Ortsteilen",
    recipientLocation: "Bürgerbüro am Markt",
    email: "anliegen@uwg-vor-ort.de",
    responseSla: "Antwort binnen 48 Std.",
    locationsLabel: "Ortsteil",
    locations: ["Zentrum", "Oberdorf", "Niederdorf", "Mühlenbach", "Heide", "Bahnhofsviertel"],
    teamMembers: [
      { initials: "MP", name: "Michael Peters", role: "Fraktionsvorsitz", focus: "Finanzen & Gewerbe" },
      { initials: "KR", name: "Katrin Reuter", role: "Ratsmitglied", focus: "Vereine, Schulen & Kitas" },
      { initials: "SS", name: "Stefan Schmitz", role: "Sachk. Bürger", focus: "Straßen & Sicherheit" },
    ],
    isDemo: true,
    colors: {
      primary: "#1b4d89",
      primaryDark: "#133866",
      swatchLabel: "Schiefer-Blau",
    },
  },
  {
    id: "buergermeister",
    shortTag: "BM-Kandidatur",
    partyBadge: "Bürgermeister-Dialog",
    mode: "person",
    codePrefix: "BM",
    brandName: "Zukunftsdialog",
    regionLabel: "Direktdialog vor Ort",
    recipientTitle: "Ihr Kandidat vor Ort",
    recipientRole: "Bürgermeister-Kandidatur · Überparteilich & bürgernah",
    recipientLocation: "Bürgerbüro Innenstadt",
    email: "direkt@zukunftsdialog-stadt.de",
    responseSla: "Persönliche Antwort garantiert",
    locationsLabel: "Stadtteil",
    locations: ["Innenstadt", "Nord", "Süd", "West", "Ost", "Ortsteile"],
    isDemo: true,
    colors: {
      primary: "#1e3557",
      primaryDark: "#152640",
      swatchLabel: "Marine-Schiefer",
    },
  },
];

function darkenHex(hex: string, factor = 0.8): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

export function buildCustomTenant(
  base: TenantPreset,
  overrides: { name?: string; region?: string; primaryHex?: string }
): TenantPreset {
  const name = overrides.name?.trim() || base.recipientTitle;
  const region = overrides.region?.trim() || base.regionLabel;
  const primary = overrides.primaryHex || base.colors.primary;

  const cleanCode =
    region
      .replace(/[^A-Za-zÄÖÜäöü]/g, "")
      .slice(0, 3)
      .toUpperCase() || base.codePrefix;

  const customLocations =
    overrides.region && overrides.region.trim() && overrides.region.trim() !== base.regionLabel
      ? [
          `${region.trim()}-Mitte`,
          `${region.trim()}-Nord`,
          `${region.trim()}-Süd`,
          `${region.trim()}-West`,
          `${region.trim()}-Ost`,
          "Ortsteile",
        ]
      : base.locations;

  const slug =
    (overrides.name || overrides.region || "fraktion")
      .toLowerCase()
      .replace(/ä/g, "ae")
      .replace(/ö/g, "oe")
      .replace(/ü/g, "ue")
      .replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "fraktion";

  return {
    ...base,
    isDemo: true,
    heroImageUrl: undefined,
    portraitUrl: undefined,
    codePrefix: cleanCode,
    partyBadge: overrides.name?.trim() ? name : base.partyBadge,
    recipientTitle: name,
    regionLabel: region,
    email: overrides.name?.trim() || overrides.region?.trim() ? `dialog@${slug}.de` : base.email,
    locations: customLocations,
    colors: {
      ...base.colors,
      primary,
      primaryDark: darkenHex(primary, 0.78),
    },
  };
}
