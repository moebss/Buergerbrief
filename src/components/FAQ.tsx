import { useState } from "react";
import { ChevronDown, ShieldCheck } from "lucide-react";
import type { TenantPreset } from "../constants/rek";

interface FAQProps {
  tenant: TenantPreset;
}

export default function FAQ({ tenant }: FAQProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const isFraktion = tenant.mode === "fraktion";

  const faqs = [
    {
      q: isFraktion ? "Wer liest meine Nachricht in der Fraktion?" : "Liest du meine Nachricht wirklich selbst?",
      a: isFraktion
        ? `Ja. Jede Zuschrift geht direkt bei ${tenant.recipientTitle} ein und wird persönlich vom zuständigen Ausschussmitglied bearbeitet – ohne Callcenter oder automatische Antworten.`
        : "Ja, versprochen. Jede Nachricht landet ungefiltert in meinem persönlichen Postfach. Mir geht es darum, direkt zu erfahren, wo im Alltag vor Ort der Schuh drückt.",
    },
    {
      q: "Muss ich mein Anliegen formell formulieren?",
      a: "Überhaupt nicht. Schreib einfach ganz normal in deinen eigenen Worten – ein paar kurze Sätze genügen völlig. Wenn ein Foto hilft, kannst du es einfach mit anhängen.",
    },
    {
      q: "Was ist, wenn es nur um eine vermeintliche Kleinigkeit geht?",
      a: "Gerade die alltäglichen Dinge – eine dunkle Unterführung, fehlende Sitzbänke, kaputte Radwege oder knappe Busanschlüsse – machen vor Ort den größten Unterschied. Meld dich jederzeit gerne.",
    },
    {
      q: "Wird mein Name irgendwo veröffentlicht?",
      a: "Nein, niemals ungefragt. Dein Anliegen wird streng vertraulich behandelt. Wenn daraus eine Anfrage oder ein Antrag im Rat oder Kreistag entsteht, geschieht das immer vollständig anonymisiert.",
    },
    {
      q: "Kann ich auch ganz ohne Namen und E-Mail schreiben?",
      a: "Ja. Aktiviere im Briefbogen einfach den Schalter „Lieber anonym senden“. Dann werden keinerlei Kontaktdaten abgefragt – du erhältst trotzdem direkt eine Vorgangsnummer.",
    },
  ];

  return (
    <section id="faq" className="py-12 sm:py-18 bg-paper">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-4 space-y-5">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-surface border border-border text-xs font-semibold text-brand mb-3">
                Gut zu wissen
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-ink">Häufige Fragen</h2>
              <p className="mt-2.5 text-sm sm:text-[15px] text-ink-muted leading-relaxed">
                Offen und verständlich erklärt, was mit deiner Nachricht nach dem Absenden passiert.
              </p>
            </div>

            <div className="rounded-2xl bg-surface/80 border border-border p-4.5 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-brand shrink-0 mt-0.5" />
              <div className="text-xs text-ink-muted leading-relaxed">
                <p className="font-bold text-ink mb-0.5">Datenschutz ohne Haken</p>
                Kein Cookie-Banner, kein Tracking, lokal eingebundene Schriften und Löschung nach Abschluss deines
                Anliegens.
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 divide-y divide-border rounded-2xl border border-border bg-white shadow-[0_2px_12px_-4px_rgba(22,24,31,0.04)] overflow-hidden">
            {faqs.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full px-5 sm:px-7 py-4.5 sm:py-5 flex items-center justify-between gap-4 text-left hover:bg-[#faf8f4] transition-colors cursor-pointer"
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
        </div>
      </div>
    </section>
  );
}
