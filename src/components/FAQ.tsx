import { useState } from "react";
import { ChevronDown, Mail, Copy, Check } from "lucide-react";
import type { TenantPreset } from "../constants/rek";

interface FAQProps {
  tenant: TenantPreset;
}

export default function FAQ({ tenant }: FAQProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);
  const isFraktion = tenant.mode === "fraktion";

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(tenant.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const faqs = [
    {
      q: isFraktion ? "Wer liest meine Nachricht in der Fraktion?" : "Liest du meine Nachricht wirklich selbst?",
      a: isFraktion
        ? `Ja. Jede Zuschrift geht direkt bei ${tenant.recipientTitle} ein und wird persönlich vom zuständigen Ausschussmitglied bearbeitet – ohne Callcenter oder automatische Antworten.`
        : "Ja, versprochen. Jede Nachricht landet ungefiltert in meinem persönlichen Postfach. Mir geht es darum, ungefiltert zu erfahren, wo im Alltag vor Ort der Schuh drückt.",
    },
    {
      q: "Muss ich mein Anliegen formell formulieren?",
      a: "Überhaupt nicht. Schreib einfach ganz normal in deinen eigenen Worten – ein paar kurze Sätze genügen völlig. Wenn ein Handyfoto hilft, kannst du es einfach mit anhängen.",
    },
    {
      q: "Was ist, wenn es nur um eine vermeintliche Kleinigkeit geht?",
      a: "Gerade die alltäglichen Dinge – eine dunkle Unterführung, fehlende Sitzbänke, kaputte Radwege oder knappe Busanschlüsse – machen vor Ort den größten Unterschied. Meld dich jederzeit gerne.",
    },
    {
      q: "Wird mein Name irgendwo veröffentlicht?",
      a: "Nein, niemals ungefragt. Dein Anliegen wird streng vertraulich behandelt. Wenn daraus eine Anfrage oder ein Antrag im Rat oder Kreistag entsteht, geschieht das immer komplett ohne Namensnennung.",
    },
    {
      q: "Kann ich auch ganz ohne Namen und E-Mail schreiben?",
      a: "Ja. Aktiviere im Briefbogen einfach den Schalter „Lieber anonym senden“. Dann werden keinerlei Kontaktdaten abgefragt – du erhältst trotzdem direkt eine Vorgangsnummer.",
    },
  ];

  return (
    <section id="faq" className="py-12 sm:py-20 bg-paper">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Intro + Direct E-Mail Card for Traditional Citizens */}
          <div className="lg:col-span-4 lg:row-start-1">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-surface border border-border text-xs font-semibold text-brand mb-3">
                Gut zu wissen
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-ink">Häufige Fragen</h2>
              <p className="mt-2.5 text-sm sm:text-[15px] text-ink-muted leading-relaxed">
                Offen und verständlich erklärt, was mit deiner Nachricht nach dem Absenden passiert.
              </p>
            </div>

            </div>

          {/* Right Column: Friendly Disclosure List */}
          <div className="lg:col-span-8 lg:col-start-5 lg:row-start-1 lg:row-span-2 divide-y divide-border rounded-2xl border border-border bg-white shadow-[0_2px_12px_-4px_rgba(22,24,31,0.04)] overflow-hidden">
            {faqs.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full px-5 sm:px-7 py-5 flex items-center justify-between gap-4 text-left hover:bg-[#faf8f4] transition-colors cursor-pointer"
                  >
                    <span className="text-[15px] sm:text-base font-semibold text-ink">{faq.q}</span>
                    <ChevronDown
                      className={`w-4.5 h-4.5 text-ink-muted shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-brand" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-7 pb-5 text-sm sm:text-[15px] text-ink-muted leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4 lg:col-start-1 lg:row-start-2">
            {/* Traditional Direct E-Mail Fallback Card */}
            <div className="rounded-2xl bg-surface/80 border border-border p-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white border border-border text-brand flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <p className="text-sm font-bold text-ink">Lieber direkt per E-Mail?</p>
              </div>
              <p className="text-xs text-ink-muted leading-relaxed">
                Wenn du kein Formular nutzen möchtest, erreichst du {isFraktion ? "uns" : "mich"} jederzeit auch ganz
                klassisch per E-Mail:
              </p>
              <div className="space-y-2 pt-1">
                <a
                  href={`mailto:${tenant.email}`}
                  className="block text-xs sm:text-[13px] font-semibold text-brand hover:underline break-all"
                >
                  {tenant.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-border text-xs font-medium text-ink-soft hover:text-ink cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Kopiert" : "E-Mail kopieren"}</span>
                </button>
              </div>
            </div>
                    </div>
        </div>
      </div>
    </section>
  );
}
