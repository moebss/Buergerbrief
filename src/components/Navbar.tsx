import { useState, useEffect } from "react";
import { Menu, X, Mail } from "lucide-react";
import type { TenantPreset } from "../constants/rek";

interface NavbarProps {
  tenant: TenantPreset;
  onOpenWhiteLabelModal: () => void;
}

export default function Navbar({ tenant, onOpenWhiteLabelModal }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showMobileCta, setShowMobileCta] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isFraktion = tenant.mode === "fraktion";
  const navLinks = [
    { name: "Nachricht schreiben", href: "#schreib-mir" },
    { name: "Beispiele", href: "#wirkung" },
    { name: isFraktion ? "Über uns" : "Über mich", href: "#ueber-mich" },
    { name: "Fragen", href: "#faq" },
  ];

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
      setShowMobileCta(window.scrollY > 540);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 transition-all duration-200 ${
        isScrolled
          ? "bg-[#fbfaf7]/95 backdrop-blur-md border-b border-border shadow-[0_4px_20px_-12px_rgba(22,24,31,0.08)]"
          : "bg-[#f8f5ef]/95 backdrop-blur-xs border-b border-border/70"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
        {/* Brand Identity */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 group"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-brand text-white flex items-center justify-center shadow-xs group-hover:bg-brand-dark transition-colors shrink-0">
            <Mail className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </div>
          <div className="leading-tight min-w-0">
            <span className="block text-[15px] font-bold tracking-[-0.02em] text-ink truncate">
              {tenant.brandName}
            </span>
            <span className="block text-[11px] sm:text-xs text-ink-muted truncate">{tenant.regionLabel}</span>
          </div>
        </a>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-6">
          <nav className="flex items-center gap-5" aria-label="Hauptnavigation">
            {navLinks.slice(1).map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-ink-soft hover:text-brand transition-colors"
              >
                {link.name}
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenWhiteLabelModal}
              className="text-sm font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              Für Fraktionen
            </button>
          </nav>

          <a
            href="#schreib-mir"
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-brand hover:bg-brand-dark text-white shadow-xs transition-all active:scale-[0.98]"
          >
            Anliegen melden
          </a>
        </div>

        {/* Mobile Actions (Quick CTA appears after scrolling past Hero + Menu Button) */}
        <div className="lg:hidden flex items-center gap-2 shrink-0">
          {showMobileCta && (
            <a
              href="#schreib-mir"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 min-h-[38px] inline-flex items-center justify-center rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold shadow-2xs transition-colors"
            >
              Schreiben
            </a>
          )}
          <button
            type="button"
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? "Menü schließen" : "Menü öffnen"}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-ink-soft bg-white border border-border hover:bg-surface transition-colors cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="lg:hidden bg-paper border-b border-border px-5 py-3 space-y-0.5 shadow-lg">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center min-h-[44px] text-[15px] font-medium text-ink hover:text-brand"
            >
              {link.name}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              onOpenWhiteLabelModal();
            }}
            className="flex items-center w-full text-left min-h-[44px] text-[15px] font-semibold text-brand"
          >
            Für Fraktionen &amp; Live-Vorschau
          </button>
        </div>
      )}
    </header>
  );
}
