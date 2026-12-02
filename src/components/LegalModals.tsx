import { X } from "lucide-react";
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface LegalModalsProps {
  activeModal: "impressum" | "datenschutz" | null;
  onClose: () => void;
}

export default function LegalModals({ activeModal, onClose }: LegalModalsProps) {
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

  return (
    <AnimatePresence>
      {activeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-[#0d111a]/65 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal Dialog */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative bg-white w-full max-w-3xl max-h-[88dvh] rounded-2xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-paper">
              <h2 id="legal-modal-title" className="text-lg font-semibold text-ink">
                {activeModal === "impressum" ? "Impressum" : "Datenschutzerklärung"}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Schließen"
                className="p-2 text-ink-muted hover:text-ink hover:bg-stone-200/70 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-6 md:p-8 overflow-y-auto text-sm sm:text-base text-ink-soft leading-relaxed space-y-6">
              {activeModal === "impressum" ? (
                <>
                  <div>
                    <h3 className="text-base font-bold text-rek-magenta mb-2">Angaben gemäß § 5 DDG</h3>
                    <p>
                      Alexander Rheindorf
                      <br />
                      Pankratiusstraße 31
                      <br />
                      50129 Bergheim
                      <br />
                      Deutschland
                    </p>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-rek-magenta mb-2">Kontakt</h3>
                    <p>
                      E-Mail:{" "}
                      <a href="mailto:alexander.rheindorf@fdp-rek.de" className="text-rek-magenta hover:underline">
                        alexander.rheindorf@fdp-rek.de
                      </a>
                    </p>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-rek-magenta mb-2">
                      Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV
                    </h3>
                    <p>
                      Alexander Rheindorf
                      <br />
                      Pankratiusstraße 31
                      <br />
                      50129 Bergheim
                    </p>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-rek-magenta mb-2">Haftung für Inhalte &amp; Links</h3>
                    <p className="mb-3">
                      Die Inhalte dieser Seiten wurden mit größter Sorgfalt erstellt. Für die Richtigkeit,
                      Vollständigkeit und Aktualität der Inhalte kann jedoch keine Gewähr übernommen werden. Als
                      Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den
                      allgemeinen Gesetzen verantwortlich.
                    </p>
                    <p>
                      Unser Angebot enthält gegebenenfalls Links zu externen Webseiten Dritter, auf deren Inhalte wir
                      keinen Einfluss haben. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder
                      Betreiber der Seiten verantwortlich.
                    </p>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-rek-magenta mb-2">Urheberrecht</h3>
                    <p>
                      Die durch den Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem
                      deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung
                      außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des jeweiligen
                      Autors bzw. Erstellers.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <h3 className="text-base font-bold text-rek-magenta mb-2">1. Verantwortlicher</h3>
                    <p>
                      Alexander Rheindorf
                      <br />
                      Pankratiusstraße 31
                      <br />
                      50129 Bergheim
                      <br />
                      E-Mail:{" "}
                      <a href="mailto:alexander.rheindorf@fdp-rek.de" className="text-rek-magenta hover:underline">
                        alexander.rheindorf@fdp-rek.de
                      </a>
                    </p>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-rek-magenta mb-2">
                      2. Erhebung und Verarbeitung personenbezogener Daten beim Bürgerbrief
                    </h3>
                    <p className="mb-2">
                      Wenn du das Bürgerbrief-Formular auf dieser Website nutzt, werden die von dir eingegebenen Angaben
                      übermittelt:
                    </p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Name und E-Mail-Adresse (sofern du nicht den anonymen Modus wählst)</li>
                      <li>Optional gewählte Kommune und Themenkategorie</li>
                      <li>Dein Nachrichtentext sowie optional ein hochgeladenes Foto</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-rek-magenta mb-2">
                      3. Zweck, Rechtsgrundlage und Speicherdauer
                    </h3>
                    <p className="mb-2">
                      Die Daten werden ausschließlich zur persönlichen Kenntnisnahme, Bearbeitung deines Anliegens und –
                      sofern gewünscht – zur direkten Rückmeldung verwendet. Eine Weitergabe zu Werbezwecken erfolgt
                      nicht.
                    </p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>
                        <strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. a DSGVO (deine Einwilligung beim Absenden
                        des Formulars).
                      </li>
                      <li>
                        <strong>Speicherdauer:</strong> Deine Daten werden gelöscht, sobald dein Anliegen abschließend
                        bearbeitet ist, spätestens jedoch nach 12 Monaten, sofern keine gesetzlichen Aufbewahrungspflichten
                        entgegenstehen.
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-rek-magenta mb-2">
                      4. Eingesetzte technische Dienstleister &amp; lokale Schriftarten
                    </h3>
                    <p className="mb-3">
                      <strong>Hosting (GitHub Pages):</strong> Diese Website wird statisch über GitHub Pages (GitHub
                      Inc.) ausgeliefert. Beim Aufruf der Seite werden technisch notwendige Verbindungsdaten
                      (IP-Adresse, Zeitpunkt, Browsertyp) in Server-Logs verarbeitet (Art. 6 Abs. 1 lit. f DSGVO).
                    </p>
                    <p className="mb-3">
                      <strong>Formularübermittlung (Web3Forms):</strong> Für die verschlüsselte Zustellung deiner
                      Formularnachricht an das E-Mail-Postfach des Verantwortlichen wird der Dienst Web3Forms
                      eingesetzt.
                    </p>
                    <p>
                      <strong>Lokale Webfonts (kein Google Fonts CDN):</strong> Alle Schriftarten dieser Website sind
                      lokal auf dem eigenen Webserver eingebunden. Es findet beim Seitenaufruf keine Verbindung zu
                      Schriftservern von Google statt.
                    </p>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-rek-magenta mb-2">5. Deine Betroffenenrechte</h3>
                    <p className="mb-2">Du hast im Rahmen der DSGVO jederzeit das Recht auf:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Auskunft über deine gespeicherten Daten (Art. 15 DSGVO)</li>
                      <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO)</li>
                      <li>Löschung deiner Daten (Art. 17 DSGVO)</li>
                      <li>Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
                      <li>Widerruf deiner Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO)</li>
                      <li>Datenübertragbarkeit (Art. 20 DSGVO) sowie Beschwerde bei einer Aufsichtsbehörde (Art. 77 DSGVO)</li>
                    </ul>
                  </div>

                  <p className="text-xs text-ink-muted font-mono pt-4 border-t border-stone-200">
                    Stand: Dezember 2026
                  </p>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
