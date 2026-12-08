import { useState, useEffect, useMemo } from "react";
import {
  X,
  Check,
  Copy,
  ArrowUpRight,
  Building2,
  ShieldCheck,
  MapPin,
  FileCheck2,
  SlidersHorizontal,
  RotateCcw,
  Inbox,
  QrCode,
  Download,
  Paperclip,
  FileText,
  Link2,
  CheckCircle2,
  Printer,
  FileDown,
  Smartphone,
  Loader2,
} from "lucide-react";
import {
  TENANT_PRESETS,
  buildCustomTenant,
  type TenantPreset,
  type RekKommune,
} from "../constants/rek";
import { generateQrSvgMarkup } from "../utils/qr";
import { downloadDinA6FlyerSvg, downloadInstagramStoryPng, printDinA6FlyerPdf } from "../utils/flyerExport";

export type ShowcaseTab = "design" | "inbox" | "qr";

interface FraktionsShowcaseProps {
  activeTenant: TenantPreset;
  onSelectTenant: (tenant: TenantPreset) => void;
  isModalOpen: boolean;
  onOpenModal: (tab?: ShowcaseTab) => void;
  onCloseModal: () => void;
  onTestKommuneLink: (kommune: RekKommune) => void;
  defaultOpenPopover?: boolean;
  initialTab?: ShowcaseTab;
}

interface DemoInboxItem {
  id: string;
  time: string;
  location: string;
  topic: string;
  committee: string;
  sender: string;
  senderEmail: string;
  status: "Neu" | "In Bearbeitung";
  hasPhoto: boolean;
  hasGps: boolean;
  subject: string;
  body: string;
  motionDraft: string;
}

export default function FraktionsShowcase({
  activeTenant,
  onSelectTenant,
  isModalOpen,
  onOpenModal,
  onCloseModal,
  onTestKommuneLink,
  defaultOpenPopover = false,
  initialTab = "design",
}: FraktionsShowcaseProps) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(defaultOpenPopover);
  const [activeTab, setActiveTab] = useState<ShowcaseTab>(initialTab);
  const [customName, setCustomName] = useState(() => {
    if (typeof window === "undefined") return "";
    const p = new URLSearchParams(window.location.search);
    return p.get("name") || p.get("n") || "";
  });
  const [customRegion, setCustomRegion] = useState(() => {
    if (typeof window === "undefined") return "";
    const p = new URLSearchParams(window.location.search);
    return p.get("region") || p.get("r") || "";
  });
  const [customHex, setCustomHex] = useState(activeTenant.colors.primary);

  const [demoCity, setDemoCity] = useState<string>(activeTenant.locations[0] || "Innenstadt");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPitchLink, setCopiedPitchLink] = useState(false);
  const [selectedInboxIdx, setSelectedInboxIdx] = useState(0);
  const [copiedMotionId, setCopiedMotionId] = useState<string | null>(null);
  const [previewFormat, setPreviewFormat] = useState<"flyer" | "story">("flyer");
  const [isExportingStory, setIsExportingStory] = useState(false);

  useEffect(() => {
    if (isModalOpen) {
      setActiveTab(initialTab);
    }
  }, [isModalOpen, initialTab]);

  useEffect(() => {
    setCustomHex(activeTenant.colors.primary);
    if (activeTenant.locations.length > 0 && !activeTenant.locations.includes(demoCity)) {
      setDemoCity(activeTenant.locations[0]);
    }
  }, [activeTenant.id, activeTenant.colors.primary, activeTenant.locations, demoCity]);

  useEffect(() => {
    if (!isModalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseModal();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isModalOpen, onCloseModal]);

  const applyLiveCustomization = (nextName: string, nextRegion: string, nextHex: string) => {
    const base = TENANT_PRESETS.find((p) => p.id === activeTenant.id) || TENANT_PRESETS[1];
    onSelectTenant(
      buildCustomTenant(base, {
        name: nextName,
        region: nextRegion,
        primaryHex: nextHex,
      })
    );
  };

  const handleResetToOriginal = () => {
    setCustomName("");
    setCustomRegion("");
    onSelectTenant(TENANT_PRESETS[0]);
  };

  const originBase =
    typeof window !== "undefined" && window.location.origin
      ? `${window.location.origin}${import.meta.env.BASE_URL}`
      : "https://buergerbrief-rheinerft.de/";

  // Short, clean URL for printed flyers & QR codes (uses compact aliases when customized so QR stays dense & crisp)
  const flyerUrl = useMemo(() => {
    const params = new URLSearchParams();
    const hasCustom = Boolean(customName.trim() || customRegion.trim());
    if (hasCustom) {
      if (activeTenant.id !== "rheindorf") params.set("f", activeTenant.id);
      if (customName.trim()) params.set("n", customName.trim().slice(0, 32));
      if (customRegion.trim()) params.set("r", customRegion.trim().slice(0, 24));
      const basePreset = TENANT_PRESETS.find((p) => p.id === activeTenant.id);
      if (customHex && basePreset && customHex.toLowerCase() !== basePreset.colors.primary.toLowerCase()) {
        params.set("c", customHex);
      }
      if (demoCity) params.set("k", demoCity);
    } else {
      if (activeTenant.id !== "rheindorf") params.set("fraktion", activeTenant.id);
      if (demoCity) params.set("kommune", demoCity);
    }
    const qs = params.toString();
    return qs ? `${originBase}?${qs}` : originBase;
  }, [originBase, activeTenant.id, demoCity, customName, customRegion, customHex]);

  // Shareable personalized pitch URL for sales outreach (?demo=1&...)
  const pitchUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set("demo", "1");
    if (activeTenant.id !== "rheindorf") params.set("fraktion", activeTenant.id);
    if (customName.trim()) params.set("name", customName.trim());
    if (customRegion.trim()) params.set("region", customRegion.trim());
    const basePreset = TENANT_PRESETS.find((p) => p.id === activeTenant.id);
    if (customHex && basePreset && customHex.toLowerCase() !== basePreset.colors.primary.toLowerCase()) {
      params.set("color", customHex);
    }
    return `${originBase}?${params.toString()}`;
  }, [originBase, activeTenant.id, customName, customRegion, customHex]);

  const qrSvgMarkup = useMemo(
    () => generateQrSvgMarkup(flyerUrl, activeTenant.colors.primaryDark, "#ffffff"),
    [flyerUrl, activeTenant.colors.primaryDark]
  );

  const year = new Date().getFullYear();

  const demoInboxItems: DemoInboxItem[] = useMemo(() => {
    const loc0 = activeTenant.locations[0] || "Innenstadt";
    const loc1 = activeTenant.locations[1] || "Nordstadt";
    const loc2 = activeTenant.locations[2] || "Südstadt";
    const prefix = activeTenant.codePrefix;
    const recipient = activeTenant.recipientTitle;

    return [
      {
        id: `${prefix}-${year}-4821`,
        time: "Heute, 08:42",
        location: loc0,
        topic: "Straßen, Radwege & Verkehr",
        committee: "Ausschuss für Mobilität & Infrastruktur",
        sender: "Sabine K. (Anwohnerin)",
        senderEmail: "s.krueger@beispiel.de",
        status: "Neu",
        hasPhoto: true,
        hasGps: true,
        subject: "Fehlende Beleuchtung & enge Querung am Schulweg",
        body: `Guten Tag, am Fuß- und Radweg Höhe Bahnhofstraße in ${loc0} fallen seit zwei Wochen zwei Laternen aus. Morgens um 7:30 Uhr sind die Kinder beim Überqueren kaum zu sehen. Ich habe ein Foto und den genauen Standort angehängt.`,
        motionDraft: `An die Verwaltung / den Ausschuss für Mobilität & Infrastruktur\nAbsender: ${recipient}\nBezug: Bürgerhinweis [${prefix}-${year}-4821 · ${loc0}]\n\nBetreff: Prüfantrag – Wiederherstellung der Straßenbeleuchtung und Verkehrsschau im Bereich Bahnhofstraße (${loc0})\n\nBeschlussvorschlag:\nDie Verwaltung wird gebeten zu prüfen,\n1. warum die Straßenbeleuchtung am Fuß- und Radweg im Bereich Bahnhofstraße (${loc0}) ausgefallen ist und wann die Instandsetzung erfolgt,\n2. ob im Rahmen einer kurzfristigen Verkehrsschau zusätzliche Markierungen oder eine Querungshilfe zur Schulwegsicherheit eingerichtet werden können.\n\nBegründung:\nAus der Bürgerschaft liegen konkrete Hinweise inkl. Fotodokumentation vor, dass die Sichtverhältnisse in den Morgenstunden für Schulkinder und Radfahrende erheblich eingeschränkt sind.`,
      },
      {
        id: `${prefix}-${year}-4817`,
        time: "Gestern, 17:15",
        location: loc1,
        topic: "Schule, Kita & Familie",
        committee: "Ausschuss für Schule, Bildung & Jugend",
        sender: "Martin W. (Elternbeirat)",
        senderEmail: "m.weber@beispiel.de",
        status: "Neu",
        hasPhoto: true,
        hasGps: false,
        subject: "Spielplatz-Umzäunung an der Grundschule defekt",
        body: `Hallo zusammen, am Spielplatz neben der Grundschule in ${loc1} ist das Holztor zur Straße hin ausgebrochen. Kleinere Kinder können direkt auf den Parkplatz laufen. Vielleicht können Sie das kurzfristig an den Bauhof weitergeben.`,
        motionDraft: `An die Verwaltung / den Ausschuss für Schule, Bildung & Jugend\nAbsender: ${recipient}\nBezug: Bürgerhinweis [${prefix}-${year}-4817 · ${loc1}]\n\nBetreff: Kurzfristige Instandsetzung der Umzäunung am Spielplatz Grundschule (${loc1})\n\nAnfrage / Bitte um Prüfung:\n1. Bis wann kann das beschädigte Zugangstor zur Straße durch den Bauhof verkehrssicher instand gesetzt werden?\n2. Wann fand die letzte Sicherheitsprüfung der Einfriedung statt?\n\nBegründung:\nNach Rückmeldung aus dem Elternbeirat (inkl. Foto) besteht aktuell keine geschlossene Abtrennung zum angrenzenden Parkplatz.`,
      },
      {
        id: `${prefix}-${year}-4804`,
        time: "Vor 2 Tagen",
        location: loc2,
        topic: "Bus, Bahn & Pendleralltag",
        committee: "Verkehrsausschuss & Nahverkehr",
        sender: "Thomas B. (Pendler)",
        senderEmail: "t.bergmann@beispiel.de",
        status: "In Bearbeitung",
        hasPhoto: false,
        hasGps: true,
        subject: "Abendlicher Anschlussbus wartet 2 Minuten zu kurz",
        body: `Wenn die Regionalbahn abends um 19:41 Uhr nur drei Minuten Verspätung hat, fährt der Anschlussbus Richtung ${loc2} direkt vor der Nase weg. Danach muss man 30 Minuten warten. Eine kleine Pufferzeit würde vielen Pendlern helfen.`,
        motionDraft: `An den Verkehrsausschuss & die Nahverkehrsgesellschaft\nAbsender: ${recipient}\nBezug: Bürgerhinweis [${prefix}-${year}-4804 · ${loc2}]\n\nBetreff: Kleine Anfrage – Anschlusssicherung Buslinie Richtung ${loc2} im Abendverkehr\n\nFragen an die Verwaltung / den Verkehrsbetrieb:\n1. Besteht für die abendliche Anschlussfahrt (ab ca. 19:41 Uhr Richtung ${loc2}) eine definierte Wartezeitregelung bei leichten Zugverspätungen?\n2. Kann die Abfahrtszeit bzw. der Übergangspuffer um 3–4 Minuten angepasst werden, um reguläre Anschlüsse zu sichern?`,
      },
    ];
  }, [activeTenant.locations, activeTenant.codePrefix, activeTenant.recipientTitle, year]);

  const activeMail = demoInboxItems[selectedInboxIdx] || demoInboxItems[0];

  const copyText = async (text: string, onSuccess: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onSuccess();
    } catch {
      // Fallback for non-HTTPS local testing
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        onSuccess();
      } catch {
        // ignore
      }
      document.body.removeChild(ta);
    }
  };

  const handleCopyCampaignUrl = () => {
    copyText(flyerUrl, () => {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  const handleCopyPitchUrl = () => {
    copyText(pitchUrl, () => {
      setCopiedPitchLink(true);
      window.setTimeout(() => setCopiedPitchLink(false), 2200);
    });
  };

  const handleCopyMotion = (item: DemoInboxItem) => {
    copyText(item.motionDraft, () => {
      setCopiedMotionId(item.id);
      window.setTimeout(() => setCopiedMotionId(null), 2400);
    });
  };

  const getFlyerExportOptions = () => ({
    brandName: activeTenant.brandName,
    regionLabel: activeTenant.regionLabel,
    recipientTitle: activeTenant.recipientTitle,
    recipientRole: activeTenant.recipientRole,
    responseSla: activeTenant.responseSla,
    codePrefix: activeTenant.codePrefix,
    email: activeTenant.email,
    city: demoCity,
    url: flyerUrl,
    primaryColor: activeTenant.colors.primary,
    primaryDark: activeTenant.colors.primaryDark,
    portraitUrl: activeTenant.portraitUrl,
    heroImageUrl: activeTenant.heroImageUrl,
    teamMembers: activeTenant.teamMembers,
    mode: activeTenant.mode,
  });

  const handlePrintFlyerPdf = () => {
    printDinA6FlyerPdf(getFlyerExportOptions());
  };

  const handleDownloadFlyerSvg = () => {
    void downloadDinA6FlyerSvg(getFlyerExportOptions());
  };

  const handleDownloadStoryPng = async () => {
    if (isExportingStory) return;
    setIsExportingStory(true);
    try {
      await downloadInstagramStoryPng(getFlyerExportOptions());
    } finally {
      setIsExportingStory(false);
    }
  };

  const handleDownloadQrSvg = () => {
    const slug = `${activeTenant.codePrefix}-${demoCity}`
      .toLowerCase()
      .replace(/ä/g, "ae")
      .replace(/ö/g, "oe")
      .replace(/ü/g, "ue")
      .replace(/ß/g, "ss")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const blob = new Blob([qrSvgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `buergerbrief-qr-${slug}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 15000);
  };

  return (
    <>
      {/* Discreet Desktop White-Label Switcher (bottom-left so it never overlaps form card or footer badge) */}
      <div
        className={`fixed bottom-3 left-3 right-3 sm:right-auto sm:left-5 sm:bottom-5 z-40 ${
          isPopoverOpen ? "" : "hidden sm:block"
        }`}
      >
        {!isPopoverOpen ? (
          <button
            type="button"
            onClick={() => setIsPopoverOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 hover:bg-white border border-border-strong shadow-[0_6px_20px_-6px_rgba(20,22,27,0.16)] backdrop-blur-md text-xs font-medium text-ink transition-all cursor-pointer"
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: activeTenant.colors.primary }}
            />
            <span>Design-Vorschau</span>
            <SlidersHorizontal className="w-3.5 h-3.5 text-ink-muted" />
          </button>
        ) : (
          <div className="w-full sm:w-[348px] rounded-2xl bg-white border border-border-strong shadow-[0_20px_48px_-12px_rgba(20,22,27,0.2)] p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-border">
              <div>
                <p className="text-xs font-semibold text-ink">White-Label Vorschau</p>
                <p className="text-[11px] text-ink-muted">Mandant, Farbe &amp; Pitch-Link live testen</p>
              </div>
              <button
                type="button"
                onClick={() => setIsPopoverOpen(false)}
                aria-label="Vorschau schließen"
                className="p-1.5 text-ink-muted hover:text-ink rounded-lg hover:bg-surface cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {TENANT_PRESETS.map((preset) => {
                const active = activeTenant.id === preset.id && !customName && !customRegion;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setCustomName("");
                      setCustomRegion("");
                      onSelectTenant(preset);
                    }}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs border text-left transition-colors cursor-pointer ${
                      active
                        ? "bg-surface border-ink/30 font-semibold text-ink"
                        : "bg-white hover:bg-surface/60 border-border text-ink-soft"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: preset.colors.primary }}
                    />
                    <span className="truncate">{preset.shortTag}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-border space-y-2">
              <p className="text-[11px] font-medium text-ink-muted">Eigenen Namen &amp; Farbe testen</p>
              <input
                type="text"
                value={customName}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomName(val);
                  applyLiveCustomization(val, customRegion, customHex);
                }}
                placeholder="Name (z. B. CDU-Fraktion Brühl)"
                className="w-full px-2.5 py-2 rounded-lg border border-border-strong text-base sm:text-xs text-ink outline-none focus:border-brand"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customRegion}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomRegion(val);
                    applyLiveCustomization(customName, val, customHex);
                  }}
                  placeholder="Stadt / Kreis (z. B. Brühl)"
                  className="flex-1 px-2.5 py-2 rounded-lg border border-border-strong text-base sm:text-xs text-ink outline-none focus:border-brand"
                />
                <input
                  type="color"
                  aria-label="Markenfarbe wählen"
                  value={customHex}
                  onChange={(e) => {
                    const hex = e.target.value;
                    setCustomHex(hex);
                    applyLiveCustomization(customName, customRegion, hex);
                  }}
                  className="w-8 h-8 rounded cursor-pointer border border-border bg-white p-0.5 shrink-0"
                />
                {(customName || customRegion || activeTenant.id !== "rheindorf") && (
                  <button
                    type="button"
                    onClick={handleResetToOriginal}
                    title="Zurücksetzen"
                    className="p-2 rounded-lg border border-border text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="pt-2.5 border-t border-border flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopyPitchUrl}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft hover:text-ink cursor-pointer"
              >
                {copiedPitchLink ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Link2 className="w-3.5 h-3.5 text-ink-muted" />
                )}
                {copiedPitchLink ? "Pitch-Link kopiert!" : "Demo-Link kopieren"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPopoverOpen(false);
                  onOpenModal("inbox");
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline cursor-pointer"
              >
                Posteingang &amp; QR
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3-Tab Executive White-Label Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fraktions-modal-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5"
        >
          <div className="absolute inset-0 bg-ink/55 backdrop-blur-xs" onClick={onCloseModal} />

          <div className="relative bg-white w-full max-w-4xl h-[95dvh] sm:h-auto sm:max-h-[92dvh] rounded-t-2xl sm:rounded-2xl shadow-2xl border border-border flex flex-col overflow-hidden">
            <div className="h-1 bg-brand shrink-0" />
            <div className="sm:hidden flex justify-center pt-2 bg-paper shrink-0">
              <span className="w-10 h-1 rounded-full bg-border-strong" aria-hidden="true" />
            </div>

            {/* Modal Header */}
            <div className="px-4 sm:px-6 pt-2 sm:pt-4 pb-2.5 sm:pb-3 bg-paper border-b border-border shrink-0 space-y-2.5 sm:space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-semibold text-brand truncate">
                    White-Label-System · rheindorf.digital
                  </p>
                  <h2 id="fraktions-modal-title" className="text-base sm:text-xl font-bold text-ink mt-0.5 truncate">
                    <span className="sm:hidden">Für Fraktionen &amp; Verbände</span>
                    <span className="hidden sm:inline">Digitaler Bürgerbrief für Fraktionen &amp; Verbände</span>
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onCloseModal}
                  aria-label="Schließen"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-ink-muted hover:text-ink rounded-xl hover:bg-surface cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 3 Tabs (3-col segmented control on mobile = zero clipping, pill tabs on desktop) */}
              <div className="grid grid-cols-3 sm:flex gap-1.5" role="tablist">
                {[
                  { id: "design" as const, shortLabel: "Design", label: "Live-Design & Pitch-Link", icon: SlidersHorizontal },
                  { id: "inbox" as const, shortLabel: "Postfach", label: "Fraktions-Posteingang", icon: Inbox },
                  { id: "qr" as const, shortLabel: "Flyer & Story", label: "Flyer, Insta-Story & Pakete", icon: QrCode },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[36px] px-2 sm:px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                        isActive
                          ? "bg-ink text-white border-ink shadow-xs"
                          : "bg-white hover:bg-surface text-ink-soft border-border"
                      }`}
                    >
                      <tab.icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="sm:hidden truncate">{tab.shortLabel}</span>
                      <span className="hidden sm:inline">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto overscroll-contain space-y-4 sm:space-y-5 text-sm text-ink-soft leading-relaxed">
              {/* TAB 1: LIVE-DESIGN & PITCH-LINK */}
              {activeTab === "design" && (
                <div role="tabpanel" className="space-y-4 sm:space-y-5">
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <p className="text-xs font-semibold text-ink">1. Farb- &amp; Fraktions-Beispiele live testen:</p>
                      <p className="text-[11px] text-ink-muted">
                        Bei der Einrichtung passen wir Farben, Logo &amp; Schrift exakt an Ihr Corporate Design an.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5">
                      {TENANT_PRESETS.map((preset) => {
                        const active = activeTenant.id === preset.id && !customName && !customRegion;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setCustomName("");
                              setCustomRegion("");
                              onSelectTenant(preset);
                            }}
                            className={`inline-flex items-center gap-1.5 min-h-[42px] sm:min-h-[36px] px-3 py-2 rounded-xl sm:rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                              active
                                ? "bg-ink text-white border-ink font-semibold"
                                : "bg-surface/70 hover:bg-surface border-border text-ink-soft"
                            }`}
                          >
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: preset.colors.primary }}
                            />
                            <span className="truncate">{preset.shortTag}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Customizer + Shareable Pitch URL */}
                  <div className="rounded-xl border border-border bg-[#faf8f4] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-ink">
                        2. Auf Ihre eigene Fraktion anpassen &amp; Demo-Link teilen
                      </p>
                      {(customName || customRegion || activeTenant.id !== "rheindorf") && (
                        <button
                          type="button"
                          onClick={handleResetToOriginal}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted hover:text-ink cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Zurücksetzen
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <input
                        type="text"
                        value={customName}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomName(val);
                          applyLiveCustomization(val, customRegion, customHex);
                        }}
                        placeholder="z. B. CDU-Fraktion Brühl"
                        className="sm:col-span-6 px-3 min-h-[44px] sm:min-h-0 py-2 rounded-lg bg-white border border-border-strong text-base sm:text-xs text-ink outline-none focus:border-brand"
                      />
                      <input
                        type="text"
                        value={customRegion}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomRegion(val);
                          applyLiveCustomization(customName, val, customHex);
                        }}
                        placeholder="Stadt / Kreis (z. B. Brühl)"
                        className="sm:col-span-4 px-3 min-h-[44px] sm:min-h-0 py-2 rounded-lg bg-white border border-border-strong text-base sm:text-xs text-ink outline-none focus:border-brand"
                      />
                      <label className="sm:col-span-2 flex items-center gap-2 px-3 sm:px-2.5 min-h-[44px] sm:min-h-0 py-1.5 rounded-lg bg-white border border-border-strong cursor-pointer">
                        <input
                          type="color"
                          aria-label="Markenfarbe wählen"
                          value={customHex}
                          onChange={(e) => {
                            const hex = e.target.value;
                            setCustomHex(hex);
                            applyLiveCustomization(customName, customRegion, hex);
                          }}
                          className="w-7 h-7 sm:w-6 sm:h-6 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                        />
                        <span className="font-mono text-xs sm:text-[11px] text-ink-muted uppercase truncate">{customHex}</span>
                      </label>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <div className="flex-1 px-3 py-2.5 sm:py-2 rounded-lg bg-white border border-border font-mono text-xs text-ink truncate">
                        {pitchUrl}
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyPitchUrl}
                        className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] sm:min-h-0 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-semibold shrink-0 transition-colors cursor-pointer"
                      >
                        {copiedPitchLink ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                        {copiedPitchLink ? "Link kopiert!" : "Vorschau-Link kopieren"}
                      </button>
                    </div>
                  </div>

                  {/* 4 Core Benefits */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl border border-border p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-ink font-semibold text-xs sm:text-sm">
                        <Building2 className="w-4 h-4 text-brand shrink-0" />
                        <span>Ausschuss-Vorstrukturierung</span>
                      </div>
                      <p className="text-xs text-ink-muted leading-relaxed">
                        Jede Meldung landet mit Vorgangs-ID, Ortsteil und passendem Fachausschuss direkt bei Ihrer
                        Geschäftsstelle.
                      </p>
                    </div>

                    <div className="rounded-xl border border-border p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-ink font-semibold text-xs sm:text-sm">
                        <MapPin className="w-4 h-4 text-brand shrink-0" />
                        <span>Foto &amp; Standort-Pin</span>
                      </div>
                      <p className="text-xs text-ink-muted leading-relaxed">
                        Handyfotos werden automatisch komprimiert; Bürger können direkt vor Ort den genauen
                        OpenStreetMap-Punkt mitsenden.
                      </p>
                    </div>

                    <div className="rounded-xl border border-border p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-ink font-semibold text-xs sm:text-sm">
                        <FileCheck2 className="w-4 h-4 text-brand shrink-0" />
                        <span>Sichtbarer Leistungsnachweis</span>
                      </div>
                      <p className="text-xs text-ink-muted leading-relaxed">
                        Zeigen Sie transparent und anonymisiert, welche Hinweise Ihre Fraktion in Anträge und Lösungen
                        übersetzt hat.
                      </p>
                    </div>

                    <div className="rounded-xl border border-border p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-ink font-semibold text-xs sm:text-sm">
                        <ShieldCheck className="w-4 h-4 text-brand shrink-0" />
                        <span>DSGVO-sauber ohne Cookie-Banner</span>
                      </div>
                      <p className="text-xs text-ink-muted leading-relaxed">
                        Lokal eingebundene Schriften, kein Tracking durch Drittanbieter und klare Datenlöschung nach
                        Abschluss.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: INTERACTIVE FRAKTIONS-POSTEINGANG DEMO */}
              {activeTab === "inbox" && (
                <div role="tabpanel" className="space-y-3.5 sm:space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-ink">
                        So kommen Bürgerbriefe im Postfach von {activeTenant.recipientTitle} an
                      </p>
                      <p className="text-xs text-ink-muted">
                        Vorgang antippen &amp; fertige Ausschuss-Antragsvorlage mit 1 Klick kopieren.
                      </p>
                    </div>
                    <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface border border-border font-mono text-[11px] text-ink-soft self-start sm:self-auto">
                      {activeTenant.email}
                    </span>
                  </div>

                  {/* Mobile compact 3-col switcher (keeps email detail + copy button immediately above the fold!) */}
                  <div className="grid grid-cols-3 gap-1.5 md:hidden">
                    {demoInboxItems.map((item, idx) => {
                      const isSelected = idx === selectedInboxIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedInboxIdx(idx)}
                          className={`flex flex-col items-start justify-center min-h-[48px] px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? "bg-brand-tint border-brand/50 shadow-xs"
                              : "bg-white border-border"
                          }`}
                        >
                          <div className="flex items-center gap-1 w-full">
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                item.status === "Neu" ? "bg-emerald-500" : "bg-amber-500"
                              }`}
                            />
                            <span className="font-mono text-[10px] font-semibold text-brand truncate">
                              #{item.id.split("-").pop()}
                            </span>
                          </div>
                          <span className="text-[11px] font-bold text-ink truncate w-full mt-0.5">
                            {item.location}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
                    {/* Desktop left list */}
                    <div className="hidden md:block md:col-span-5 space-y-2">
                      {demoInboxItems.map((item, idx) => {
                        const isSelected = idx === selectedInboxIdx;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedInboxIdx(idx)}
                            className={`w-full text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
                              isSelected
                                ? "bg-brand-tint border-brand/40 shadow-xs"
                                : "bg-white hover:bg-surface/60 border-border"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="font-mono text-[11px] font-semibold text-brand">{item.id}</span>
                              <span className="text-[11px] text-ink-muted">{item.time}</span>
                            </div>
                            <p className="text-xs font-bold text-ink leading-snug line-clamp-1">{item.subject}</p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-2">
                              <span className="px-2 py-0.5 rounded-md bg-white border border-border text-[11px] font-medium text-ink-soft">
                                {item.location}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                  item.status === "Neu"
                                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                    : "bg-amber-50 text-amber-800 border border-amber-200"
                                }`}
                              >
                                {item.status}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Right detail preview */}
                    <div className="md:col-span-7 rounded-xl border border-border bg-[#faf8f4] p-3.5 sm:p-5 flex flex-col justify-between gap-3.5">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-border">
                          <div>
                            <p className="font-mono text-[11px] font-semibold text-brand">
                              [{activeMail.id} · {activeMail.location}]
                            </p>
                            <h3 className="text-sm font-bold text-ink mt-0.5">{activeMail.subject}</h3>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-border text-[11px] font-semibold text-ink">
                            <Building2 className="w-3 h-3 text-brand shrink-0" />
                            {activeMail.committee}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="rounded-lg bg-white border border-border px-3 py-2 min-w-0">
                            <span className="text-ink-muted block text-[11px]">Absender</span>
                            <span className="font-medium text-ink block truncate">{activeMail.sender}</span>
                          </div>
                          <div className="rounded-lg bg-white border border-border px-3 py-2 min-w-0">
                            <span className="text-ink-muted block text-[11px]">Themenfeld</span>
                            <span className="font-medium text-ink block truncate">{activeMail.topic}</span>
                          </div>
                        </div>

                        <div className="rounded-lg bg-white border border-border p-3 sm:p-3.5 text-xs text-ink-soft leading-relaxed">
                          {activeMail.body}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          {activeMail.hasPhoto && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-border text-ink-soft">
                              <Paperclip className="w-3 h-3 text-brand shrink-0" />
                              foto-vor-ort.jpg (185 KB)
                            </span>
                          )}
                          {activeMail.hasGps && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-border text-ink-soft">
                              <MapPin className="w-3 h-3 text-brand shrink-0" />
                              GPS-Pin enthalten
                            </span>
                          )}
                        </div>
                      </div>

                      {/* 1-Click Committee Motion Copy */}
                      <div className="pt-3 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <p className="text-[11px] text-ink-muted hidden sm:block">
                          Direkt weiterverarbeiten für die nächste Ausschusssitzung:
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopyMotion(activeMail)}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] sm:min-h-0 py-2 rounded-xl sm:rounded-lg bg-ink hover:bg-ink/90 text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                        >
                          {copiedMotionId === activeMail.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              Prüfantrag kopiert!
                            </>
                          ) : (
                            <>
                              <FileText className="w-3.5 h-3.5" />
                              Prüfantrag / Anfrage kopieren
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: LIVE FLYER & INSTAGRAM STORY MOCKUP, DOWNLOADS & TRANSPARENTE PAKETE */}
              {activeTab === "qr" && (
                <div role="tabpanel" className="space-y-5 sm:space-y-6">
                  {/* Live DIN-A6 Flyer & 9:16 Instagram Story Generator */}
                  <div className="rounded-xl border border-border bg-surface/60 p-3.5 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-center">
                    {/* Left: Format Switcher + Tactile Live Mockup (DIN-A6 Flyer OR 9:16 Insta-Story) */}
                    <div className="md:col-span-5 flex flex-col items-center justify-center rounded-xl bg-gradient-to-br from-stone-200/80 via-stone-100 to-stone-200/55 border border-border/80 p-3 sm:p-4">
                      {/* Format Toggle Pills */}
                      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/90 border border-border shadow-2xs w-full max-w-[278px] mb-3">
                        <button
                          type="button"
                          onClick={() => setPreviewFormat("flyer")}
                          className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                            previewFormat === "flyer"
                              ? "bg-ink text-white shadow-2xs"
                              : "text-ink-soft hover:text-ink"
                          }`}
                        >
                          <Printer className="w-3 h-3 shrink-0" />
                          <span>Flyer (A6)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewFormat("story")}
                          className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                            previewFormat === "story"
                              ? "bg-ink text-white shadow-2xs"
                              : "text-ink-soft hover:text-ink"
                          }`}
                        >
                          <Smartphone className="w-3 h-3 shrink-0" />
                          <span>Insta-Story</span>
                        </button>
                      </div>

                      {previewFormat === "flyer" ? (
                        <>
                          <div className="w-full max-w-[278px] rounded-xl bg-white shadow-[0_22px_42px_-16px_rgba(20,22,27,0.34)] border border-stone-200 overflow-hidden">
                            {/* Editorial Brand Header Stage */}
                            <div
                              className="relative overflow-hidden px-3.5 pt-3 pb-3 text-white"
                              style={{
                                background:
                                  "linear-gradient(135deg, var(--color-brand) 0%, var(--color-brand-dark) 58%, #111622 100%)",
                              }}
                            >
                              {activeTenant.heroImageUrl && (
                                <img
                                  src={`${import.meta.env.BASE_URL}${activeTenant.heroImageUrl}`}
                                  alt=""
                                  aria-hidden="true"
                                  className="absolute inset-0 w-full h-full object-cover opacity-22"
                                />
                              )}
                              <div className="relative z-10 space-y-2">
                                <div className="flex items-center justify-between gap-2 text-[9.5px] font-bold uppercase tracking-wider text-white/90">
                                  <span className="truncate">{activeTenant.brandName}</span>
                                  <span className="px-2 py-0.5 rounded-full bg-white/18 border border-white/30 shrink-0">
                                    {demoCity}
                                  </span>
                                </div>

                                <p className="text-[15px] font-extrabold leading-[1.15]">
                                  Wo drückt in {demoCity} der Schuh?
                                </p>

                                {/* Personal Sender Strip inside Flyer Header */}
                                <div className="flex items-center gap-2.5 rounded-lg bg-white/12 border border-white/25 backdrop-blur-xs p-2">
                                  {activeTenant.mode !== "fraktion" && activeTenant.portraitUrl ? (
                                    <img
                                      src={`${import.meta.env.BASE_URL}${activeTenant.portraitUrl}`}
                                      alt={activeTenant.recipientTitle}
                                      className="w-10 h-10 rounded-lg object-cover object-top border border-white/75 shrink-0"
                                    />
                                  ) : activeTenant.mode === "fraktion" && activeTenant.teamMembers ? (
                                    <div className="flex -space-x-2 shrink-0">
                                      {activeTenant.teamMembers.map((m) => (
                                        <span
                                          key={m.initials}
                                          className="w-6.5 h-6.5 rounded-full bg-white text-brand text-[9px] font-bold flex items-center justify-center ring-1 ring-white/50"
                                        >
                                          {m.initials}
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="w-9 h-9 rounded-lg bg-white text-brand text-xs font-extrabold flex items-center justify-center shrink-0">
                                      {activeTenant.codePrefix}
                                    </span>
                                  )}
                                  <div className="min-w-0 leading-tight">
                                    <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-white/90">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                      {activeTenant.mode === "fraktion"
                                        ? "Direkt an die Fachsprecher"
                                        : "Ich lese persönlich"}
                                    </span>
                                    <p className="text-[11px] font-bold truncate">{activeTenant.recipientTitle}</p>
                                    <p className="text-[9px] text-white/75 truncate">{activeTenant.recipientRole}</p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Flyer Body: Topic Pills + Scannable QR Card */}
                            <div className="px-3.5 py-2.5 space-y-2 bg-white">
                              <div className="grid grid-cols-3 gap-1 text-[8.5px] font-bold text-ink-soft text-center">
                                <span className="px-1.5 py-1 rounded-full bg-[#faf8f4] border border-border truncate">
                                  Verkehr
                                </span>
                                <span className="px-1.5 py-1 rounded-full bg-[#faf8f4] border border-border truncate">
                                  Schule &amp; Kita
                                </span>
                                <span className="px-1.5 py-1 rounded-full bg-[#faf8f4] border border-border truncate">
                                  Bus &amp; Ort
                                </span>
                              </div>

                              <div className="flex items-center gap-2.5 rounded-lg bg-[#faf8f4] border border-border p-2">
                                <div className="bg-white p-1 rounded-md border border-border/80 w-[82px] h-[82px] shrink-0 flex items-center justify-center shadow-2xs">
                                  <div
                                    className="w-full h-full [&>svg]:w-full [&>svg]:h-full"
                                    aria-label={`Scanbarer Flyer-QR-Code für ${demoCity}`}
                                    dangerouslySetInnerHTML={{ __html: qrSvgMarkup }}
                                  />
                                </div>
                                <div className="min-w-0 space-y-0.5 text-[9.5px] text-ink-soft leading-snug">
                                  <p className="font-bold text-ink text-[10.5px]">In 30 Sek. vom Handy:</p>
                                  <p>1. Kamera draufhalten</p>
                                  <p className="truncate">2. {demoCity} ist gewählt</p>
                                  <p>3. Foto &amp; Text absenden</p>
                                  <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-brand-tint text-brand text-[8.5px] font-bold">
                                    Kein Werbe-Newsletter
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Flyer Footer Strip */}
                            <div className="px-3.5 py-2 bg-[#14161f] text-white/85 flex items-center justify-between gap-2 text-[9px]">
                              <span className="truncate">Direkt &amp; persönlich · {activeTenant.responseSla}</span>
                              <span className="font-mono font-bold text-white shrink-0">{activeTenant.codePrefix}</span>
                            </div>
                          </div>

                          <p className="text-[11px] font-medium text-ink-muted mt-2.5 text-center">
                            DIN-A6 Wahlkreis-Flyer · QR-Code direkt scanbar
                          </p>
                        </>
                      ) : (
                        <>
                          {/* Live 9:16 Smartphone-Framed Instagram Story Mockup */}
                          <div
                            className="relative w-full max-w-[214px] aspect-[9/16] rounded-[22px] shadow-[0_24px_48px_-16px_rgba(15,18,27,0.45)] border-[3px] border-[#181b24] overflow-hidden flex flex-col justify-between p-3.5 text-white select-none"
                            style={{
                              background:
                                "linear-gradient(155deg, var(--color-brand) 0%, var(--color-brand-dark) 48%, #0d111a 100%)",
                            }}
                          >
                            {activeTenant.heroImageUrl && (
                              <img
                                src={`${import.meta.env.BASE_URL}${activeTenant.heroImageUrl}`}
                                alt=""
                                aria-hidden="true"
                                className="absolute inset-0 w-full h-full object-cover opacity-20"
                              />
                            )}

                            {/* Top Instagram Story UI bars simulation */}
                            <div className="relative z-10 space-y-2.5">
                              <div className="grid grid-cols-3 gap-1 opacity-55">
                                <span className="h-0.5 rounded-full bg-white" />
                                <span className="h-0.5 rounded-full bg-white/45" />
                                <span className="h-0.5 rounded-full bg-white/45" />
                              </div>

                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 border border-white/30 text-[8px] font-bold uppercase tracking-wider">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                <span className="truncate">
                                  {activeTenant.brandName} · {demoCity}
                                </span>
                              </span>

                              <p className="text-[15px] font-extrabold leading-[1.12]">
                                Wo drückt in {demoCity} der Schuh?
                              </p>

                              <p className="text-[8.5px] text-white/85 leading-snug">
                                Kein Amtsdeutsch nötig. Schreib direkt vom Handy wie einem Nachbarn.
                              </p>

                              <div className="grid grid-cols-3 gap-1 text-[7px] font-bold text-center">
                                <span className="py-0.5 px-1 rounded-full bg-white/12 border border-white/25 truncate">
                                  Verkehr
                                </span>
                                <span className="py-0.5 px-1 rounded-full bg-white/12 border border-white/25 truncate">
                                  Schule
                                </span>
                                <span className="py-0.5 px-1 rounded-full bg-white/12 border border-white/25 truncate">
                                  Bus &amp; Ort
                                </span>
                              </div>
                            </div>

                            {/* Middle Sender Card + Link-Sticker Landing Card */}
                            <div className="relative z-10 space-y-2">
                              <div className="flex items-center gap-2 rounded-xl bg-white/13 border border-white/28 backdrop-blur-xs p-1.5">
                                {activeTenant.mode !== "fraktion" && activeTenant.portraitUrl ? (
                                  <img
                                    src={`${import.meta.env.BASE_URL}${activeTenant.portraitUrl}`}
                                    alt={activeTenant.recipientTitle}
                                    className="w-8 h-8 rounded-lg object-cover object-top border border-white/80 shrink-0"
                                  />
                                ) : activeTenant.mode === "fraktion" && activeTenant.teamMembers ? (
                                  <div className="flex -space-x-1.5 shrink-0">
                                    {activeTenant.teamMembers.map((m) => (
                                      <span
                                        key={m.initials}
                                        className="w-5.5 h-5.5 rounded-full bg-white text-brand text-[7.5px] font-bold flex items-center justify-center ring-1 ring-white/50"
                                      >
                                        {m.initials}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="w-8 h-8 rounded-lg bg-white text-brand text-[10px] font-extrabold flex items-center justify-center shrink-0">
                                    {activeTenant.codePrefix}
                                  </span>
                                )}
                                <div className="min-w-0 leading-tight">
                                  <span className="block text-[7.5px] text-white/85 font-semibold truncate">
                                    {activeTenant.mode === "fraktion"
                                      ? "Direkt an Fachsprecher"
                                      : "Ich lese persönlich"}
                                  </span>
                                  <p className="text-[9.5px] font-bold truncate">{activeTenant.recipientTitle}</p>
                                </div>
                              </div>

                              {/* Paper Link-Sticker Landing Card */}
                              <div className="rounded-xl bg-[#fbfaf7] text-ink overflow-hidden shadow-md">
                                <div className="h-1 bg-brand" />
                                <div className="p-2.5 text-center space-y-1.5">
                                  <p className="text-[8px] font-bold text-ink-soft">
                                    In 30 Sek. direkt vom Handy melden:
                                  </p>
                                  <div className="p-0.5 rounded-full border border-dashed border-brand/45">
                                    <div className="py-1.5 px-2 rounded-full bg-brand text-white text-[8.5px] font-extrabold tracking-wide">
                                      JETZT SCHREIBEN ↗
                                    </div>
                                  </div>
                                  <p className="text-[7.5px] font-mono text-ink-muted truncate">
                                    {activeTenant.id === "rheindorf"
                                      ? "buergerbrief-rheinerft.de"
                                      : activeTenant.email.split("@")[1] || "buergerbrief-vor-ort.de"}
                                  </p>
                                </div>
                              </div>

                              <p className="text-center text-[7.5px] text-white/75 font-medium pb-0.5">
                                Direkt &amp; persönlich · {activeTenant.responseSla}
                              </p>
                            </div>
                          </div>

                          <p className="text-[11px] font-medium text-ink-muted mt-2.5 text-center">
                            1080 × 1920 px · Safe-Zones für Instagram &amp; WhatsApp-Status
                          </p>
                        </>
                      )}
                    </div>

                    {/* Right: Controls & Download */}
                    <div className="md:col-span-7 space-y-3.5">
                      <div>
                        <p className="text-sm font-bold text-ink">
                          {previewFormat === "story"
                            ? "Fertige Instagram-Story & WhatsApp-Status je Ortsteil"
                            : "Wahlkreis-Flyer & Ortsteil-QR-Codes für Infostand & Briefkasten"}
                        </p>
                        <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
                          {previewFormat === "story"
                            ? "Ortsteil wählen, Story-PNG (1080×1920) herunterladen und in Instagram einfach den Link-Sticker auf den Button setzen."
                            : "Wählen Sie einen Ortsteil. Flyer-Vorschau, Instagram-Story und QR-Code passen sich sofort an."}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {activeTenant.locations.map((city) => (
                          <button
                            key={city}
                            type="button"
                            onClick={() => setDemoCity(city)}
                            className={`min-h-[38px] sm:min-h-0 px-3 sm:px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                              demoCity === city
                                ? "bg-brand text-white border-brand"
                                : "bg-white hover:bg-surface text-ink-soft border-border"
                            }`}
                          >
                            {city}
                          </button>
                        ))}
                      </div>

                      <div className="px-3 py-2.5 sm:py-2 rounded-lg bg-white border border-border font-mono text-xs text-ink truncate">
                        {flyerUrl}
                      </div>

                      {previewFormat === "story" ? (
                        <div className="space-y-2">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={handleDownloadStoryPng}
                              disabled={isExportingStory}
                              className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] sm:min-h-[40px] py-2 rounded-xl sm:rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                            >
                              {isExportingStory ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                              ) : (
                                <Smartphone className="w-3.5 h-3.5 shrink-0" />
                              )}
                              Story als PNG laden (9:16)
                            </button>
                            <button
                              type="button"
                              onClick={handleCopyCampaignUrl}
                              className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] sm:min-h-[40px] py-2 rounded-xl sm:rounded-lg bg-ink hover:bg-ink/90 text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              {copiedLink ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 shrink-0" />
                              )}
                              {copiedLink ? "Sticker-Link kopiert!" : "Link für Sticker kopieren"}
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-ink-muted">
                            <span>Tipp: In Instagram den Link-Sticker direkt auf den weißen Karten-Button legen.</span>
                            <button
                              type="button"
                              onClick={() => {
                                onTestKommuneLink(demoCity);
                                onCloseModal();
                              }}
                              className="inline-flex items-center gap-1 font-semibold text-ink hover:text-brand cursor-pointer"
                            >
                              Link live testen
                              <ArrowUpRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={handlePrintFlyerPdf}
                              className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] sm:min-h-[40px] py-2 rounded-xl sm:rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5 shrink-0" />
                              Flyer drucken / PDF (A6)
                            </button>
                            <button
                              type="button"
                              onClick={handleDownloadFlyerSvg}
                              className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] sm:min-h-[40px] py-2 rounded-xl sm:rounded-lg bg-ink hover:bg-ink/90 text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <FileDown className="w-3.5 h-3.5 shrink-0" />
                              Flyer als SVG laden (A6)
                            </button>
                          </div>

                          <div className="grid grid-cols-4 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                            <button
                              type="button"
                              onClick={handleDownloadStoryPng}
                              disabled={isExportingStory}
                              className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 min-h-[40px] sm:min-h-[36px] py-1.5 rounded-xl sm:rounded-lg bg-white hover:bg-surface border border-border-strong text-[11px] sm:text-xs font-medium text-ink cursor-pointer"
                            >
                              <Smartphone className="w-3.5 h-3.5 text-brand shrink-0" />
                              <span className="truncate">Story-PNG</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleDownloadQrSvg}
                              className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 min-h-[40px] sm:min-h-[36px] py-1.5 rounded-xl sm:rounded-lg bg-white hover:bg-surface border border-border-strong text-[11px] sm:text-xs font-medium text-ink cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">Nur QR</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleCopyCampaignUrl}
                              className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 min-h-[40px] sm:min-h-[36px] py-1.5 rounded-xl sm:rounded-lg bg-white hover:bg-surface border border-border-strong text-[11px] sm:text-xs font-medium text-ink cursor-pointer"
                            >
                              {copiedLink ? (
                                <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span className="truncate">{copiedLink ? "Kopiert" : "Link"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onTestKommuneLink(demoCity);
                                onCloseModal();
                              }}
                              className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 min-h-[40px] sm:min-h-[36px] py-1.5 rounded-xl sm:rounded-lg bg-white hover:bg-surface border border-border-strong text-[11px] sm:text-xs font-medium text-ink cursor-pointer"
                            >
                              <span className="truncate">Testen</span>
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Clean 3-Tier Package Overview with Fraktionsetat Price Anchors */}
                  <div className="space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <p className="text-sm font-bold text-ink">Einsatzmöglichkeiten &amp; transparente Konditionen</p>
                      <p className="text-xs text-ink-muted">
                        Startklar in 48 Stunden · Direkt abrechenbar über Fraktions- oder Verbandsetat (zzgl. USt.)
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {[
                        {
                          title: "Einzelmandat & Wahlkampf",
                          subtitle: "Ratsmitglieder & BM-Kandidaturen",
                          price: "490 € Setup · 29 € / Mon.",
                          highlight: false,
                          points: [
                            "Persönlicher Briefbogen im eigenen Design",
                            "Foto-Upload & Standort-Pin inklusive",
                            "Eigene Domain & DSGVO-Texte",
                            "Einrichtung innerhalb von 48 Stunden",
                          ],
                        },
                        {
                          title: "Rats- & Kreistagsfraktion",
                          subtitle: "Für Fraktionen & Geschäftsstellen",
                          price: "890 € Setup · 49 € / Mon.",
                          highlight: true,
                          points: [
                            "Themen-Routing je Fachausschuss",
                            "Vorgangs-IDs & Leistungsnachweis-Board",
                            "Team-Vorstellung der Fachsprecher",
                            "Druckfertige DIN-A6 Flyer & QR-Codes",
                          ],
                        },
                        {
                          title: "Kreis- & Ortsverbände",
                          subtitle: "Mehrere Kommunen auf einer Plattform",
                          price: "1.490 € Setup · 79 € / Mon.",
                          highlight: false,
                          points: [
                            "Alle Städte & Ortsteile zentral abgebildet",
                            "Eigene Kampagnen-Links je Ortsverband",
                            "Individuelle Empfänger-Zuordnung",
                            "Persönliche Betreuung & laufende Pflege",
                          ],
                        },
                      ].map((pkg) => (
                        <div
                          key={pkg.title}
                          className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                            pkg.highlight
                              ? "border-brand/50 bg-brand-tint/60 ring-1 ring-brand/20"
                              : "border-border bg-white"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 min-h-[20px]">
                              <h3 className="text-[13px] font-bold text-ink whitespace-nowrap">{pkg.title}</h3>
                              {pkg.highlight && (
                                <span className="px-2 py-0.5 rounded-full bg-brand text-white text-[10px] font-semibold shrink-0">
                                  Empfohlen
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-ink-muted mt-0.5">{pkg.subtitle}</p>
                            <p className="mt-2 inline-block px-2 py-0.5 rounded-md bg-surface border border-border font-mono text-[11px] font-semibold text-ink">
                              {pkg.price}
                            </p>
                            <ul className="mt-3 space-y-1.5 text-xs text-ink-soft">
                              {pkg.points.map((pt) => (
                                <li key={pt} className="flex items-start gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" />
                                  <span>{pt}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Persistent Sticky Agency CTA Footer (compact 1-row on mobile for max reading room) */}
            <div className="bg-ink text-white px-4 sm:px-6 py-2.5 sm:py-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-3.5 border-t border-white/10 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold truncate">
                  <span className="sm:hidden">Für Ihre Fraktion?</span>
                  <span className="hidden sm:inline">Unverbindliche Einrichtung für Ihre Fraktion anfragen</span>
                </p>
                <p className="hidden sm:block text-xs text-stone-400 mt-0.5">
                  Parteineutrale Umsetzung im Design Ihrer Fraktion inkl. eigener Domain &amp; Flyer-QR-Codes.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`mailto:kontakt@rheindorf.digital?subject=${encodeURIComponent(
                    `Anfrage: Digitaler Bürgerbrief für ${activeTenant.id === "rheindorf" ? "unsere Fraktion" : activeTenant.recipientTitle}`
                  )}`}
                  className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[42px] sm:min-h-0 py-2 rounded-xl sm:rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition-colors"
                >
                  Anfrage senden
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://rheindorf.digital"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition-colors"
                >
                  rheindorf.digital
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
