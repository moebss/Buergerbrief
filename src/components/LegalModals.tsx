import { X } from "lucide-react";
import { useEffect } from "react";
import type { TenantPreset } from "../constants/rek";

interface LegalModalsProps {
  tenant: TenantPreset;
  activeModal: "impressum" | "datenschutz" | null;
  onClose: () => void;
}

export default function LegalModals({ tenant, activeModal, onClose }: LegalModalsProps) {
  useEffect(() => {
    if (!activeModal) {
      document.body.style.overflow = "unset";
      return;
    }

    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeModal, onClose]);

  if (!activeModal) return null;

  const isDemo = tenant.isDemo;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 md:p-10"
    >
      <div className="absolute inset-0 bg-[#0d111a]/60 backdrop-blur-xs" onClick={onClose} />

      <div className="relative bg-white w-full max-w-3xl max-h-[90dvh] rounded-t-3xl sm:rounded-2xl shadow-2xl border border-border flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-paper shrink-0">
          <h2 id="legal-modal-title" className="text-lg font-bold text-ink">
            {activeModal === "impressum" ? "Impressum" : "Datenschutzerklärung"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Schließen"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 md:p-8 overflow-y-auto text-sm sm:text-base text-ink-soft leading-relaxed space-y-6">
          {isDemo && (
            <div className="rounded-xl bg-brand-tint border border-brand-tint px-4 py-3 text-xs sm:text-sm text-ink">
              <strong>White-Label Vorschau:</strong> Im Produktivbetrieb stehen hier automatisch das Impressum und die
              Datenschutzerklärung von <strong>{tenant.recipientTitle}</strong>.
            </div>
          )}

          {activeModal === "impressum" ? (
            <>
              <div>
                <h3 className="text-base font-bold text-brand mb-2">Angaben gemäß § 5 DDG</h3>
                <p>
                  {isDemo ? (
                    <>
                      {tenant.recipientTitle}
                      <br />
                      {tenant.recipientLocation}
                      <br />
                      {tenant.regionLabel}
                    </>
                  ) : (
                    <>
                      Alexander Rheindorf
                      <br />
                      Pankratiusstraße 31
                      <br />
                      50129 Bergheim
                      <br />
                      Deutschland
                    </>
                  )}
                </p>
              </div>

              <div>
                <h3 className="text-base font-bold text-brand mb-2">Kontakt</h3>
                <p>
                  E-Mail:{" "}
                  <a href={`mailto:${tenant.email}`} className="text-brand hover:underline">
                    {tenant.email}
                  </a>
                </p>
              </div>

              <div>
                <h3 className="text-base font-bold text-brand mb-2">
                  Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV
                </h3>
                <p>
                  {isDemo ? (
                    <>
                      {tenant.recipientTitle} ({tenant.recipientLocation})
                    </>
                  ) : (
                    <>
                      Alexander Rheindorf
                      <br />
                      Pankratiusstraße 31
                      <br />
                      50129 Bergheim
                    </>
                  )}
                </p>
              </div>

              <div>
                <h3 className="text-base font-bold text-brand mb-2">Haftung für Inhalte &amp; Links</h3>
                <p className="mb-3">
                  Die Inhalte dieser Seiten wurden mit größter Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit
                  und Aktualität der Inhalte kann jedoch keine Gewähr übernommen werden. Als Diensteanbieter sind wir
                  gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich.
                </p>
                <p>
                  Unser Angebot enthält gegebenenfalls Links zu externen Webseiten Dritter, auf deren Inhalte wir keinen
                  Einfluss haben. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber
                  verantwortlich.
                </p>
              </div>
            </>
          ) : (
            <>
              <div>
                <h3 className="text-base font-bold text-brand mb-2">1. Verantwortlicher</h3>
                <p>
                  {isDemo ? (
                    <>
                      {tenant.recipientTitle}
                      <br />
                      {tenant.recipientLocation}
                      <br />
                    </>
                  ) : (
                    <>
                      Alexander Rheindorf
                      <br />
                      Pankratiusstraße 31
                      <br />
                      50129 Bergheim
                      <br />
                    </>
                  )}
                  E-Mail:{" "}
                  <a href={`mailto:${tenant.email}`} className="text-brand hover:underline">
                    {tenant.email}
                  </a>
                </p>
              </div>

              <div>
                <h3 className="text-base font-bold text-brand mb-2">
                  2. Erhebung und Verarbeitung personenbezogener Daten
                </h3>
                <p className="mb-2">
                  Wenn du das Formular auf dieser Website nutzt, werden die von dir eingegebenen Angaben übermittelt:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Name und E-Mail-Adresse (sofern du nicht den anonymen Modus wählst)</li>
                  <li>Optional gewählte Angabe ({tenant.locationsLabel}), Themenkategorie, Straße/Standort</li>
                  <li>Dein Nachrichtentext sowie optional ein hochgeladenes Foto</li>
                </ul>
              </div>

              <div>
                <h3 className="text-base font-bold text-brand mb-2">
                  3. Zweck, Rechtsgrundlage und Speicherdauer
                </h3>
                <p className="mb-2">
                  Die Daten werden ausschließlich zur persönlichen Kenntnisnahme, Bearbeitung deines Anliegens und –
                  sofern gewünscht – zur direkten Rückmeldung verwendet. Eine Weitergabe zu Werbezwecken erfolgt nicht.
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. a DSGVO (Einwilligung beim Absenden).
                  </li>
                  <li>
                    <strong>Speicherdauer:</strong> Löschung nach abschließender Bearbeitung, spätestens nach 12
                    Monaten.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-base font-bold text-brand mb-2">
                  4. Technische Dienstleister &amp; lokale Schriftarten
                </h3>
                <p className="mb-3">
                  <strong>Hosting (GitHub Pages):</strong> Statische Auslieferung über GitHub Pages (technisch
                  notwendige Verbindungsdaten in Server-Logs, Art. 6 Abs. 1 lit. f DSGVO).
                </p>
                <p className="mb-3">
                  <strong>Formularübermittlung (Web3Forms):</strong> Verschlüsselte Zustellung deiner Nachricht an das
                  Postfach des Verantwortlichen.
                </p>
                <p>
                  <strong>Lokale Webfonts &amp; Entwurfsspeicherung:</strong> Alle Schriftarten sind lokal eingebunden
                  (keine Verbindung zu Google-Servern). Texteingaben werden ausschließlich lokal in deinem Browser
                  (LocalStorage) zwischengespeichert, um Datenverlust zu vermeiden, und beim Absenden gelöscht.
                </p>
              </div>

              <div>
                <h3 className="text-base font-bold text-brand mb-2">5. Deine Betroffenenrechte</h3>
                <p>
                  Du hast jederzeit das Recht auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17),
                  Einschränkung (Art. 18), Datenübertragbarkeit (Art. 20), Widerruf deiner Einwilligung (Art. 7 Abs. 3)
                  sowie Beschwerde bei einer Aufsichtsbehörde (Art. 77 DSGVO).
                </p>
              </div>

              <p className="text-xs text-ink-muted font-mono pt-4 border-t border-border">Stand: Dezember 2026</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
