import { MapPin, MessageCircle, SearchCheck, MailCheck, CheckCircle2 } from "lucide-react";
import Form from "./Form";
import type { RekKommune, TenantPreset } from "../constants/rek";

interface HeroProps {
  tenant: TenantPreset;
  selectedKommune: RekKommune | "";
  onSelectKommune: (kommune: RekKommune | "") => void;
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
  onOpenDatenschutz: () => void;
}

export default function Hero({
  tenant,
  selectedKommune,
  onSelectKommune,
  selectedTopic,
  onSelectTopic,
  onOpenDatenschutz,
}: HeroProps) {
  const isFraktion = tenant.mode === "fraktion";

  return (
    <>
      {/* Atmosphärische Bühne: Regionalfoto bei eigenem Mandat, edler Architektur-Duotone bei White-Label-Fraktionen */}
      <section id="top" className="relative overflow-hidden bg-[#0f141d] border-b border-border">
        {tenant.heroImageUrl ? (
          <>
            <img
              src={`${import.meta.env.BASE_URL}${tenant.heroImageUrl}`}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover object-center"
              fetchPriority="high"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(105deg, color-mix(in srgb, var(--color-brand-dark) 58%, #0f141d) 0%, rgba(15,20,29,0.86) 55%, rgba(15,20,29,0.68) 100%)",
              }}
            />
          </>
        ) : (
          <>
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(900px circle at 15% 20%, color-mix(in srgb, var(--color-brand) 48%, #0f141d) 0%, transparent 65%), linear-gradient(125deg, color-mix(in srgb, var(--color-brand-dark) 62%, #0e131b) 0%, #101622 65%, #161d2b 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
          </>
        )}

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-9 sm:pt-9 sm:pb-12 lg:pt-10 lg:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            {/* Left: warm greeting */}
            <div className="lg:col-span-5 lg:pt-6 space-y-4 sm:space-y-5 text-white">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/12 border border-white/20 backdrop-blur-md text-xs font-medium">
                <MapPin className="w-3.5 h-3.5 text-white/90 shrink-0" />
                <span className="truncate">
                  {tenant.regionLabel} · {tenant.responseSla}
                </span>
              </span>

              <h1 className="text-[1.7rem] leading-[1.14] sm:text-4xl lg:text-[2.55rem] font-bold">
                {selectedKommune
                  ? `Wo drückt in ${selectedKommune} der Schuh?`
                  : isFraktion
                    ? "Wo drückt vor Ort der Schuh? Schreib uns direkt."
                    : "Wo drückt vor Ort der Schuh? Schreib mir direkt."}
              </h1>

              <p className="text-[15px] sm:text-base text-white/85 leading-relaxed max-w-md">
                {isFraktion
                  ? "Kein Amtsdeutsch nötig: Schildere uns kurz dein Anliegen. Unser zuständiger Fachsprecher kümmert sich."
                  : "Kein Amtsdeutsch nötig: Schreib mir einfach wie einem Nachbarn. Ich lese jede Nachricht persönlich."}
              </p>

              {/* Sender card (glass) */}
              <div className="flex items-center gap-3.5 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md p-3.5 pr-4 max-w-lg">
                {!isFraktion && tenant.portraitUrl ? (
                  <img
                    src={`${import.meta.env.BASE_URL}${tenant.portraitUrl}`}
                    alt={tenant.recipientTitle}
                    className="w-15 h-15 sm:w-18 sm:h-18 rounded-xl object-cover object-top border-2 border-white/60 shrink-0"
                  />
                ) : isFraktion && tenant.teamMembers ? (
                  <div className="flex -space-x-2.5 shrink-0">
                    {tenant.teamMembers.map((m) => (
                      <span
                        key={m.initials}
                        title={`${m.name} – ${m.role}`}
                        className="w-10 h-10 rounded-full bg-white text-brand text-xs font-bold flex items-center justify-center ring-2 ring-white/40"
                      >
                        {m.initials}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-white text-brand text-base font-bold flex items-center justify-center shrink-0">
                    {tenant.codePrefix}
                  </div>
                )}

                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    {isFraktion ? "Direkter Fraktionsdialog" : "Hallo, ich bin"}
                  </span>
                  <p className="text-[15px] font-bold leading-snug">{tenant.recipientTitle}</p>
                  <p className="text-xs text-white/80 leading-snug mt-0.5">{tenant.recipientRole}</p>
                  <a
                    href="#ueber-mich"
                    className="inline-block text-xs font-semibold text-white underline underline-offset-4 decoration-white/50 hover:decoration-white mt-1"
                  >
                    {isFraktion ? "Unser Team kennenlernen ↓" : "Mehr über mich ↓"}
                  </a>
                </div>
              </div>

              {/* Subtle desktop trust points for balanced left/right rhythm */}
              <ul className="hidden lg:flex flex-col gap-2 pt-1 text-xs text-white/80">
                {[
                  "Direkt vom Handy inkl. Foto und Standort",
                  "Ohne Cookie-Banner und ohne Tracking",
                  isFraktion
                    ? "Jede Meldung landet direkt beim zuständigen Fachsprecher"
                    : "Persönliche Antwort, garantiert kein Werbe-Newsletter",
                ].map((line) => (
                  <li key={line} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: compact, inviting letter */}
            <div className="lg:col-span-7">
              <Form
                tenant={tenant}
                selectedKommune={selectedKommune}
                onSelectKommune={onSelectKommune}
                selectedTopic={selectedTopic}
                onSelectTopic={onSelectTopic}
                onOpenDatenschutz={onOpenDatenschutz}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3 steps */}
      <section id="ablauf" className="py-7 sm:py-10 bg-paper border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-white border border-border divide-y md:divide-y-0 md:divide-x divide-border grid grid-cols-1 md:grid-cols-3">
            {[
              {
                icon: MessageCircle,
                title: "1. Kurz schildern",
                text: "Ein paar ehrliche Sätze reichen. Gern direkt mit Handyfoto.",
              },
              {
                icon: SearchCheck,
                title: isFraktion ? "2. Wir haken nach" : "2. Ich kümmere mich",
                text: isFraktion
                  ? "Der zuständige Fachsprecher prüft und bringt es in den Rat."
                  : "Ich prüfe die Hintergründe und nehme es mit in die Gremien.",
              },
              {
                icon: MailCheck,
                title: "3. Echte Antwort",
                text: "Persönliche Rückmeldung statt Standard-Floskel direkt in dein Postfach.",
              },
            ].map((s) => (
              <div key={s.title} className="flex items-start gap-3.5 p-4.5 sm:p-5.5">
                <div className="w-10 h-10 rounded-xl bg-brand-tint text-brand flex items-center justify-center shrink-0">
                  <s.icon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-ink">{s.title}</h2>
                  <p className="text-sm text-ink-muted mt-0.5 leading-relaxed">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
