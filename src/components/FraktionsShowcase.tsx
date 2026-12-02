import { useState, useEffect } from "react";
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
} from "lucide-react";
import {
  TENANT_PRESETS,
  buildCustomTenant,
  type TenantPreset,
  type RekKommune,
} from "../constants/rek";

interface FraktionsShowcaseProps {
  activeTenant: TenantPreset;
  onSelectTenant: (tenant: TenantPreset) => void;
  isModalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onTestKommuneLink: (kommune: RekKommune) => void;
  defaultOpenPopover?: boolean;
}

export default function FraktionsShowcase({
  activeTenant,
  onSelectTenant,
  isModalOpen,
  onOpenModal,
  onCloseModal,
  onTestKommuneLink,
  defaultOpenPopover = false,
}: FraktionsShowcaseProps) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(defaultOpenPopover);
  const [customName, setCustomName] = useState("");
  const [customRegion, setCustomRegion] = useState("");
  const [customHex, setCustomHex] = useState(activeTenant.colors.primary);

  const [demoCity, setDemoCity] = useState<string>(activeTenant.locations[0] || "Innenstadt");
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setCustomHex(activeTenant.colors.primary);
    if (activeTenant.locations.length > 0) {
      setDemoCity(activeTenant.locations[0]);
    }
  }, [activeTenant.id]);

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

  const buildShareUrl = () => {
    const params = new URLSearchParams();
    if (activeTenant.id !== "rheindorf") params.set("fraktion", activeTenant.id);
    if (demoCity) params.set("kommune", demoCity);
    if (customName.trim()) params.set("name", customName.trim());
    if (customRegion.trim()) params.set("region", customRegion.trim());
    if (customHex && customHex !== activeTenant.colors.primary) params.set("color", customHex);
    return `${originBase}?${params.toString()}`;
  };

  const campaignUrl = buildShareUrl();

  const handleCopyCampaignUrl = async () => {
    try {
      await navigator.clipboard.writeText(campaignUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Discreet Desktop White-Label Switcher (hidden on mobile unless opened, zero footer overlap) */}
      <div
        className={`fixed bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 z-40 ${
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
          <div className="w-full sm:w-[340px] rounded-2xl bg-white border border-border-strong shadow-[0_20px_48px_-12px_rgba(20,22,27,0.2)] p-4 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-border">
              <div>
                <p className="text-xs font-semibold text-ink">White-Label Vorschau</p>
                <p className="text-[11px] text-ink-muted">Mandant &amp; Farbschema live wechseln</p>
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
                placeholder="Name (z. B. CDU-Fraktion Hürth)"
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
                  placeholder="Stadt / Kreis (z. B. Hürth)"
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

            <div className="pt-2.5 border-t border-border flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setIsPopoverOpen(false);
                  onOpenModal();
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline cursor-pointer"
              >
                Alle Infos für Fraktionen &amp; Flyer-Links
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Executive White-Label Info Modal (also gives Mobile users 1-tap Preset Switching!) */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fraktions-modal-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
        >
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-xs" onClick={onCloseModal} />

          <div className="relative bg-white w-full max-w-3xl max-h-[90dvh] rounded-t-3xl sm:rounded-2xl shadow-2xl border border-border flex flex-col overflow-hidden">
            <div className="h-1 bg-brand shrink-0" />

            <div className="px-5 sm:px-6 py-4 bg-paper border-b border-border flex items-center justify-between gap-4 shrink-0">
              <div>
                <p className="text-xs font-semibold text-brand">White-Label-System · rheindorf.digital</p>
                <h2 id="fraktions-modal-title" className="text-lg sm:text-xl font-bold text-ink mt-0.5">
                  Digitaler Bürgerbrief für Fraktionen &amp; Verbände
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="Schließen"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center text-ink-muted hover:text-ink rounded-xl hover:bg-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7 overflow-y-auto space-y-6 text-sm text-ink-soft leading-relaxed">
              {/* Mobile & Desktop 1-Tap Preset Bar inside Modal */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-ink">Farb- &amp; Fraktions-Design live testen:</p>
                <div className="flex flex-wrap gap-1.5">
                  {TENANT_PRESETS.map((preset) => {
                    const active = activeTenant.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSelectTenant(preset)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? "bg-ink text-white border-ink font-semibold"
                            : "bg-surface/70 hover:bg-surface border-border text-ink-soft"
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: preset.colors.primary }}
                        />
                        {preset.shortTag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Realistic Fraktionsbüro Inbox Preview */}
              <div className="rounded-xl border border-border bg-[#faf8f4] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                    <Inbox className="w-4 h-4 text-brand" />
                    So kommt jede Meldung im Postfach Ihrer Geschäftsstelle an:
                  </span>
                  <span className="font-mono text-[11px] text-brand font-semibold">
                    {activeTenant.codePrefix}-{new Date().getFullYear()}-4821
                  </span>
                </div>
                <div className="rounded-lg bg-white border border-border p-3 text-xs space-y-1">
                  <p className="font-semibold text-ink">
                    Betreff: [{activeTenant.codePrefix}-{new Date().getFullYear()}-4821 · {demoCity}] Straßen, Radwege
                    &amp; Verkehr
                  </p>
                  <p className="text-ink-muted">
                    <strong>Fachausschuss:</strong> Ausschuss für Mobilität &amp; Infrastruktur ·{" "}
                    <strong>Standort:</strong> OpenStreetMap-Pin + komprimiertes Foto im Anhang
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-xl border border-border p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-ink font-semibold">
                    <Building2 className="w-4 h-4 text-brand" />
                    <span>Ausschuss-Vorstrukturierung</span>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Jede Meldung kommt mit Vorgangs-ID, Ortsteil und passendem Fachausschuss bei Ihrer Geschäftsstelle
                    an.
                  </p>
                </div>

                <div className="rounded-xl border border-border p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-ink font-semibold">
                    <MapPin className="w-4 h-4 text-brand" />
                    <span>Foto &amp; Standort-Pin</span>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Smartphone-Fotos werden automatisch komprimiert; optional kann direkt vor Ort ein GPS-Punkt gesetzt
                    werden.
                  </p>
                </div>

                <div className="rounded-xl border border-border p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-ink font-semibold">
                    <FileCheck2 className="w-4 h-4 text-brand" />
                    <span>Sichtbarer Leistungsnachweis</span>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Zeigen Sie transparent und anonymisiert, welche Bürgerhinweise Ihre Fraktion in Anträge und Lösungen
                    übersetzt hat.
                  </p>
                </div>

                <div className="rounded-xl border border-border p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-ink font-semibold">
                    <ShieldCheck className="w-4 h-4 text-brand" />
                    <span>DSGVO-sauber ohne Cookie-Banner</span>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Lokal eingebundene Schriften, kein Tracking durch Drittanbieter und optionaler anonymer Versand.
                  </p>
                </div>
              </div>

              {/* Clean Campaign URL Generator */}
              <div className="rounded-xl border border-border bg-surface/70 p-4 sm:p-5 space-y-3">
                <div>
                  <p className="text-xs font-semibold text-ink">
                    Direkt-Links für Ortsverbands-Flyer &amp; Plakat-QR-Codes
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Über <code className="px-1 py-0.5 rounded bg-white border border-border">?kommune=…</code> ist der
                    jeweilige Ort beim Öffnen direkt vorausgewählt:
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {activeTenant.locations.slice(0, 6).map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setDemoCity(city)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                        demoCity === city
                          ? "bg-brand text-white border-brand"
                          : "bg-white hover:bg-surface text-ink-soft border-border"
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex-1 px-3 py-2 rounded-lg bg-white border border-border font-mono text-xs text-ink truncate">
                    {campaignUrl}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCopyCampaignUrl}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-surface border border-border-strong text-xs font-medium text-ink cursor-pointer"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedLink ? "Kopiert" : "Kopieren"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onTestKommuneLink(demoCity);
                        onCloseModal();
                      }}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-ink text-white text-xs font-medium cursor-pointer"
                    >
                      Testen
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Party-Neutral Agency CTA */}
              <div className="rounded-xl bg-ink text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">Unverbindliche Einrichtung für Ihre Fraktion anfragen</p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    Parteineutrale Umsetzung im Design Ihrer Fraktion inkl. eigener Domain &amp; Ausschuss-Struktur.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <a
                    href="mailto:kontakt@rheindorf.digital?subject=Anfrage%3A%20Digitaler%20B%C3%BCrgerbrief%20f%C3%BCr%20unsere%20Fraktion"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition-colors"
                  >
                    Anfrage senden
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="https://rheindorf.digital"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition-colors"
                  >
                    rheindorf.digital
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
