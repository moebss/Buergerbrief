import { MapPin, MessageCircle, SearchCheck, MailCheck } from "lucide-react";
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
      {/* Atmosphärische Heimat-Bühne: Regionalfoto + Marken-Duotone (passt sich jedem Mandanten an) */}
      <section id="top" className="relative overflow-hidden bg-[#0f141d] border-b border-border">
        <img
          src={`${import.meta.env.BASE_URL}hero-bg.png`}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center"
          fetchPriority="high"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(105deg, color-mix(in srgb, var(--color-brand-dark) 58%, #0f141d) 0%, rgba(15,20,29,0.88) 55%, rgba(15,20,29,0.7) 100%)",
          }}
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-7 pb-10 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-start">
            {/* Left: warm greeting */}
            <div className="lg:col-span-5 space-y-5 sm:space-y-6 text-white">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/12 border border-white/20 backdrop-blur-md text-xs font-medium">
                <MapPin className="w-3.5 h-3.5 text-white/90 shrink-0" />
                <span className="truncate">
                  {tenant.regionLabel} · {tenant.responseSla}
                </span>
              </span>

              <h1 className="text-[1.75rem] leading-[1.15] sm:text-4xl lg:text-[2.7rem] font-bold">
                {selectedKommune
                  ? `Wo drückt in ${selectedKommune} der Schuh?`
                  : isFraktion
                    ? "Wo drückt vor Ort der Schuh? Schreib uns direkt."
                    : "Wo drückt vor Ort der Schuh? Schreib mir direkt."}
              </h1>

              <p className="text-[15px] sm:text-base text-white/85 leading-relaxed max-w-md">
                {isFraktion
                  ? "Kein Amtsdeutsch nötig: Schildere uns kurz dein Anliegen – unser zuständiger Fachsprecher kümmert sich."
                  : "Kein Amtsdeutsch nötig: Schreib mir einfach wie einem Nachbarn – ich lese jede Nachricht persönlich."}
              </p>

              {/* Sender card (glass) */}
              <div className="flex items-center gap-3.5 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md p-3 pr-4 max-w-md">
                {!isFraktion && tenant.portraitUrl ? (
                  <img
                    src={`${import.meta.env.BASE_URL}${tenant.portraitUrl}`}
                    alt={tenant.recipientTitle}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover object-top border-2 border-white/60 shrink-0"
                  />
                ) : isFraktion && tenant.teamMembers ? (
                  <div className="flex -space-x-2.5 shrink-0">
                    {tenant.teamMembers.map((m) => (
                      <span
                        key={m.initials}
                        title={`${m.name} – ${m.role}`}
                        className="w-11 h-11 rounded-full bg-white text-brand text-xs font-bold flex items-center justify-center ring-2 ring-white/40"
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
                  <p className="text-xs text-white/75 leading-snug mt-0.5">
                    {tenant.recipientRole}
                  </p>
                  <a
                    href="#ueber-mich"
                    className="inline-block text-xs font-semibold text-white underline underline-offset-4 decoration-white/50 hover:decoration-white mt-1.5"
                  >
                    {isFraktion ? "Unser Team kennenlernen ↓" : "Mehr über mich ↓"}
                  </a>
                </div>
              </div>
            </div>

            {/* Right: the letter */}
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
      <section id="ablauf" className="py-8 sm:py-12 bg-paper border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-white border border-border divide-y md:divide-y-0 md:divide-x divide-border grid grid-cols-1 md:grid-cols-3">
            {[
              {
                icon: MessageCircle,
                title: "1. Kurz schildern",
                text: "Ein paar ehrliche Sätze reichen – gern mit Handyfoto.",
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
                text: "Persönliche Rückmeldung statt Standard-Floskel – vertraulich.",
              },
            ].map((s) => (
              <div key={s.title} className="flex items-start gap-3.5 p-5 sm:p-6">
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
