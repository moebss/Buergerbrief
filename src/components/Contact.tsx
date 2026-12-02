import { useState } from "react";
import { Mail, Copy, Check, MapPin, ArrowUp, HeartHandshake, Landmark, Home } from "lucide-react";
import type { TenantPreset } from "../constants/rek";

interface ContactProps {
  tenant: TenantPreset;
}

export default function Contact({ tenant }: ContactProps) {
  const [copied, setCopied] = useState(false);
  const isFraktion = tenant.mode === "fraktion";
  const isRheindorf = tenant.id === "rheindorf";

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(tenant.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <section id="ueber-mich" className="py-14 sm:py-18 bg-paper border-b border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {isFraktion && tenant.teamMembers ? (
          /* White-Label Fraktions-Vorstellung */
          <div className="space-y-8">
            <div className="max-w-2xl">
              <span className="inline-block px-3 py-1 rounded-full bg-surface border border-border text-xs font-semibold text-brand mb-3">
                Über uns
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-ink">
                Echte Menschen statt anonymes Behörden-Postfach
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-ink-soft leading-relaxed">
                Hinter {tenant.recipientTitle} stehen engagierte Bürgerinnen und Bürger vor Ort, die sich in den Gremien
                und Fachausschüssen einsetzen. Dein Hinweis landet direkt bei den Menschen, die das Thema konkret
                anpacken können.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {tenant.teamMembers.map((member) => (
                <div
                  key={member.name}
                  className="rounded-2xl bg-white border border-border p-5 sm:p-6 shadow-[0_2px_10px_-4px_rgba(22,24,31,0.05)] flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-brand-tint text-brand font-bold text-base flex items-center justify-center shrink-0">
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-ink truncate">{member.name}</h3>
                      <p className="text-xs font-semibold text-brand mt-0.5">{member.role}</p>
                    </div>
                  </div>
                  <p className="text-sm text-ink-muted pt-3 border-t border-border/80">
                    Zuständig für: <strong className="font-semibold text-ink-soft">{member.focus}</strong>
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-surface/80 border border-border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-border text-brand flex items-center justify-center shrink-0">
                  <Mail className="w-4.5 h-4.5" />
                </div>
                <div>
                  <p className="text-xs text-ink-muted">{tenant.recipientLocation}</p>
                  <a href={`mailto:${tenant.email}`} className="text-sm font-bold text-ink hover:text-brand break-all">
                    {tenant.email}
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl bg-white border border-border text-xs font-semibold text-ink hover:bg-paper cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Kopiert" : "E-Mail kopieren"}
                </button>
                <a
                  href="#schreib-mir"
                  className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition-colors"
                >
                  Nachricht schreiben
                  <ArrowUp className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        ) : (
          /* Persönliche Vorstellung (Alexander Rheindorf / Einzelmandat) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="max-w-[300px] sm:max-w-[360px] lg:max-w-none mx-auto">
                <div className="rounded-3xl overflow-hidden bg-white border border-border shadow-[0_18px_42px_-16px_rgba(22,24,31,0.14)]">
                  {isRheindorf ? (
                    <img
                      src={`${import.meta.env.BASE_URL}alexander-rheindorf-portrait.jpg`}
                      alt="Alexander Rheindorf – Kommunalpolitiker im Rhein-Erft-Kreis"
                      className="w-full aspect-[4/4.2] object-cover object-top"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full aspect-[4/3.6] bg-surface flex flex-col items-center justify-center p-8 text-center">
                      <div className="w-18 h-18 rounded-2xl bg-brand text-white text-2xl font-bold flex items-center justify-center shadow-sm mb-3">
                        {tenant.codePrefix}
                      </div>
                      <p className="text-lg font-bold text-ink">{tenant.recipientTitle}</p>
                      <p className="text-xs text-ink-muted mt-1">Persönliches Porträt im White-Label</p>
                    </div>
                  )}

                  <div className="px-5 py-4 bg-white border-t border-border flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[15px] font-bold text-ink">{tenant.recipientTitle}</p>
                      <p className="text-xs text-ink-muted mt-0.5">
                        {tenant.recipientLocation} · {tenant.regionLabel}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-tint text-brand text-xs font-semibold shrink-0">
                      <MapPin className="w-3.5 h-3.5" />
                      Vor Ort
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-surface border border-border text-xs font-semibold text-brand mb-3">
                  Wer liest deinen Brief?
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-[2.1rem] font-bold text-ink leading-tight">
                  Warum ich das hier persönlich mache
                </h2>
              </div>

              <div className="space-y-4 text-[15px] sm:text-base text-ink-soft leading-[1.7]">
                <p>
                  Politik fühlt sich im Alltag oft viel zu weit weg an – dicke Sitzungsvorlagen, komplizierte
                  Zuständigkeiten zwischen Stadt und Kreis und lange Wege, bis überhaupt jemand zuhört. Dabei
                  entscheiden sich die wirklich wichtigen Fragen nicht auf dem Papier, sondern direkt vor unserer
                  Haustür.
                </p>
                <p>
                  {isRheindorf
                    ? "Ich bin im Rhein-Erft-Kreis zu Hause, lebe in Bergheim und engagiere mich als Kommunalpolitiker und Co-Vorsitzender der FDP im Kreis. Mir ist wichtig, nicht über die Köpfe der Menschen hinweg zu sprechen, sondern erst einmal zuzuhören. Jede Nachricht hier hilft mir, die echten Alltagsthemen direkt mit in meine politische Arbeit zu nehmen."
                    : `Als Ansprechpartner für ${tenant.regionLabel} ist mir wichtig, nahbar und direkt erreichbar zu sein. Jede Nachricht aus dem Alltag hilft dabei, die richtigen Prioritäten vor Ort zu setzen.`}
                </p>
              </div>

              {/* 3 Concrete Personal Anchor Facts (all crisp single-line) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="rounded-xl bg-surface/80 border border-border p-3.5 flex items-start gap-2.5">
                  <Home className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[11px] text-ink-muted">
                      {isRheindorf ? "Zuhause in" : "Anlaufstelle"}
                    </span>
                    <span className="text-xs font-bold text-ink">{tenant.recipientLocation}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-surface/80 border border-border p-3.5 flex items-start gap-2.5">
                  <Landmark className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[11px] text-ink-muted">Engagement</span>
                    <span className="text-xs font-bold text-ink">
                      {isRheindorf ? "FDP Rhein-Erft" : tenant.partyBadge}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-surface/80 border border-border p-3.5 flex items-start gap-2.5">
                  <HeartHandshake className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[11px] text-ink-muted">Grundsatz</span>
                    <span className="text-xs font-bold text-ink">Zuhören &amp; handeln</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {isRheindorf
                      ? "Ich freue mich auf deine Nachricht – Alexander"
                      : `Herzliche Grüße – ${tenant.recipientTitle}`}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    <a
                      href={`mailto:${tenant.email}`}
                      className="inline-flex items-center min-h-[36px] text-xs sm:text-sm font-semibold text-brand hover:underline break-all"
                    >
                      {tenant.email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-lg bg-surface border border-border text-xs font-medium text-ink-soft hover:text-ink cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? "Kopiert" : "Kopieren"}
                    </button>
                  </div>
                </div>

                <a
                  href="#schreib-mir"
                  className="inline-flex items-center justify-center gap-1.5 px-4.5 min-h-[44px] rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-semibold transition-colors shrink-0"
                >
                  Direkt schreiben
                  <ArrowUp className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
