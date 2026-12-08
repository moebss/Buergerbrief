import { useState, useRef } from "react";
import { CheckCircle2, Clock, FileCheck2, MapPin, ArrowUpRight } from "lucide-react";
import { IMPACT_TEMPLATES, type TenantPreset, type RekKommune } from "../constants/rek";

interface ImpactBoardProps {
  tenant: TenantPreset;
  onSelectKommuneAndScroll: (kommune: RekKommune) => void;
}

export default function ImpactBoard({ tenant, onSelectKommuneAndScroll }: ImpactBoardProps) {
  const isFraktion = tenant.mode === "fraktion";
  const [activeSlide, setActiveSlide] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const resolvedItems = IMPACT_TEMPLATES.map((tpl) => {
    const loc = tenant.locations[tpl.locationIndex % tenant.locations.length] || tenant.locations[0] || "Vor Ort";
    return {
      ...tpl,
      id: `${tenant.codePrefix}-${tpl.num}`,
      kommune: loc,
    };
  });

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth = el.scrollWidth / resolvedItems.length;
    if (cardWidth > 0) {
      const idx = Math.min(resolvedItems.length - 1, Math.max(0, Math.round(el.scrollLeft / cardWidth)));
      setActiveSlide(idx);
    }
  };

  const scrollToSlide = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.children[idx] as HTMLElement | undefined;
    if (card) {
      card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      setActiveSlide(idx);
    }
  };

  return (
    <section id="wirkung" className="py-12 sm:py-18 bg-surface border-b border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <span className="inline-block px-3 py-1 rounded-full bg-white border border-border text-xs font-semibold text-brand mb-3">
            Einblick in die Praxis
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-ink">
            Das haben Bürgerinnen und Bürger zuletzt angestoßen
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-ink-muted leading-relaxed">
            {isFraktion
              ? "Jeder Hinweis zählt: Diese anonymisierten Beispiele zeigen, wie unsere Fraktion Rückmeldungen aus der Bürgerschaft aufgreift."
              : "Jeder Hinweis zählt: Anonymisierte Beispiele aus den letzten Wochen zeigen, was mit deinen Rückmeldungen konkret passiert."}
          </p>
        </div>

        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="flex md:grid md:grid-cols-3 overflow-x-auto md:overflow-visible snap-x snap-mandatory gap-4 md:gap-5 -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 pb-2 no-scrollbar"
        >
          {resolvedItems.map((item) => {
            const badgeClasses =
              item.status === "umgesetzt"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : item.status === "ausschuss"
                  ? "bg-brand-tint text-brand border-brand-tint"
                  : "bg-amber-50 text-amber-800 border-amber-200";

            const StatusIcon =
              item.status === "umgesetzt" ? CheckCircle2 : item.status === "ausschuss" ? FileCheck2 : Clock;

            return (
              <article
                key={item.id}
                className="w-[85vw] max-w-[330px] md:max-w-none md:w-auto shrink-0 snap-center bg-white rounded-2xl border border-border p-5 sm:p-6 shadow-[0_2px_12px_-4px_rgba(22,24,31,0.05)] flex flex-col justify-between gap-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface text-xs font-semibold text-ink">
                      <MapPin className="w-3.5 h-3.5 text-brand" />
                      {item.kommune}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${badgeClasses}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      {item.statusLabel}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-ink-muted">
                    <span>{item.category}</span>
                    <span className="font-mono text-[10.5px] opacity-75">#{item.num}</span>
                  </div>

                  <h3 className="text-[16.5px] font-bold text-ink leading-snug">{item.title}</h3>
                  <p className="text-sm text-ink-muted leading-relaxed">{item.summary}</p>
                </div>

                <div className="space-y-3 pt-4 border-t border-border/80">
                  <div className="rounded-xl bg-[#faf8f4] border border-border/80 p-3.5">
                    <span className="block text-[11px] font-bold text-brand mb-0.5">Konkreter Schritt:</span>
                    <p className="text-xs text-ink-soft leading-relaxed">{item.committeeAction}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectKommuneAndScroll(item.kommune)}
                    className="inline-flex items-center gap-1 min-h-[40px] text-xs font-semibold text-brand hover:underline cursor-pointer"
                  >
                    Auch etwas in {item.kommune} melden
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Mobile Carousel Indicators (thumb-friendly 36px hit area around crisp pill indicator) */}
        <div className="flex md:hidden items-center justify-center gap-1 mt-3" aria-label="Beispiele durchblättern">
          {resolvedItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              aria-label={`Beispiel ${idx + 1} von ${resolvedItems.length}`}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
            >
              <span
                className={`h-2 rounded-full transition-all ${
                  activeSlide === idx ? "w-6 bg-brand" : "w-2 bg-border-strong"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
