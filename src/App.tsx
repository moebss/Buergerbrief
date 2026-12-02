/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import Hero from "./components/Hero";
import Contact from "./components/Contact";
import LegalModals from "./components/LegalModals";
import Navbar from "./components/Navbar";
import FAQ from "./components/FAQ";
import ImpactBoard from "./components/ImpactBoard";
import FraktionsShowcase from "./components/FraktionsShowcase";
import {
  TENANT_PRESETS,
  TOPIC_CATEGORIES,
  buildCustomTenant,
  type RekKommune,
  type TenantPreset,
} from "./constants/rek";

export default function App() {
  const [activeModal, setActiveModal] = useState<"impressum" | "datenschutz" | null>(null);
  const [isFraktionsModalOpen, setIsFraktionsModalOpen] = useState(false);
  const [activeTenant, setActiveTenant] = useState<TenantPreset>(TENANT_PRESETS[0]);
  const [selectedKommune, setSelectedKommune] = useState<RekKommune | "">("");
  const [selectedTopic, setSelectedTopic] = useState<string>("");
  const [openDemoOnLoad, setOpenDemoOnLoad] = useState(false);

  // Read URL campaign deep-links (?kommune=, ?thema=, ?demo=1, ?fraktion=, ?name=, ?region=, ?color=)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const fraktionParam = params.get("fraktion");
    let initialTenant = TENANT_PRESETS[0];
    if (fraktionParam) {
      const matchedTenant = TENANT_PRESETS.find((p) => p.id === fraktionParam.toLowerCase());
      if (matchedTenant) {
        initialTenant = matchedTenant;
      }
    }

    const nameParam = params.get("name") || undefined;
    const regionParam = params.get("region") || undefined;
    const colorParam = params.get("color") || undefined;
    if (nameParam || regionParam || colorParam) {
      initialTenant = buildCustomTenant(initialTenant, {
        name: nameParam,
        region: regionParam,
        primaryHex: colorParam,
      });
    }

    setActiveTenant(initialTenant);

    const kommuneParam = params.get("kommune");
    if (kommuneParam) {
      const matched = initialTenant.locations.find((k) => k.toLowerCase() === kommuneParam.trim().toLowerCase());
      setSelectedKommune(matched || kommuneParam.trim());
    }

    const themaParam = params.get("thema");
    if (themaParam) {
      const matchedTopic = TOPIC_CATEGORIES.find(
        (t) => t.id === themaParam.toLowerCase() || t.shortLabel.toLowerCase() === themaParam.toLowerCase()
      );
      if (matchedTopic) {
        setSelectedTopic(matchedTopic.label);
      }
    }

    if (params.get("demo") === "1") {
      setOpenDemoOnLoad(true);
    }
  }, []);

  // Dynamically apply brand color AND document.title for active tenant
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--color-brand", activeTenant.colors.primary);
    root.style.setProperty("--color-brand-dark", activeTenant.colors.primaryDark);
    document.title =
      activeTenant.id === "rheindorf"
        ? "Bürgerbrief Rhein-Erft-Kreis – Direktkontakt zu Alexander Rheindorf"
        : `${activeTenant.brandName} · ${activeTenant.regionLabel}`;
  }, [activeTenant]);

  const handleSelectTenant = (nextTenant: TenantPreset) => {
    setActiveTenant(nextTenant);
    if (selectedKommune && !nextTenant.locations.includes(selectedKommune)) {
      setSelectedKommune("");
    }
  };

  const handleSelectKommuneAndScroll = (kommune: RekKommune) => {
    setSelectedKommune(kommune);
    const el = document.getElementById("schreib-mir");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink font-sans selection:bg-brand/15 selection:text-ink">
      <a
        href="#schreib-mir"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3.5 focus:py-2 focus:rounded-lg focus:bg-brand focus:text-white focus:text-sm focus:font-semibold"
      >
        Zum Briefbogen springen
      </a>

      <Navbar tenant={activeTenant} onOpenWhiteLabelModal={() => setIsFraktionsModalOpen(true)} />

      <main>
        <Hero
          tenant={activeTenant}
          selectedKommune={selectedKommune}
          onSelectKommune={setSelectedKommune}
          selectedTopic={selectedTopic}
          onSelectTopic={setSelectedTopic}
          onOpenDatenschutz={() => setActiveModal("datenschutz")}
        />
        <ImpactBoard tenant={activeTenant} onSelectKommuneAndScroll={handleSelectKommuneAndScroll} />
        <Contact tenant={activeTenant} />
        <FAQ tenant={activeTenant} />
      </main>

      {/* Clean, Restrained Footer (extra bottom clearance on desktop so floating pill never overlaps text) */}
      <footer className="bg-[#14161b] pt-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:pb-20 text-stone-400 border-t border-border">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm text-white font-medium">
              <span className="w-2 h-2 rounded-full bg-brand" />
              <span>{activeTenant.brandName}</span>
              <span className="text-stone-600">·</span>
              <span className="text-stone-300 font-normal">{activeTenant.regionLabel}</span>
            </div>
            <p className="text-xs text-stone-500">
              &copy; {new Date().getFullYear()} {activeTenant.recipientTitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <button
              type="button"
              onClick={() => setIsFraktionsModalOpen(true)}
              className="py-1.5 text-stone-300 hover:text-white transition-colors cursor-pointer"
            >
              Für Fraktionen &amp; Verbände
            </button>
            <button
              type="button"
              onClick={() => setActiveModal("impressum")}
              className="py-1.5 hover:text-white transition-colors cursor-pointer"
            >
              Impressum
            </button>
            <button
              type="button"
              onClick={() => setActiveModal("datenschutz")}
              className="py-1.5 hover:text-white transition-colors cursor-pointer"
            >
              Datenschutz
            </button>

            <a
              href="https://rheindorf.digital"
              target="_blank"
              rel="noopener noreferrer"
              className="badge-rheindorf"
            >
              <span className="badge-rheindorf__inner">
                <span className="badge-rheindorf__text">
                  <span className="badge-rheindorf__eyebrow">Made by</span>
                  <span className="badge-rheindorf__name">
                    rheindorf<span>.digital</span>
                  </span>
                </span>
              </span>
              <span className="badge-rheindorf__tip" />
            </a>
          </div>
        </div>
      </footer>

      <FraktionsShowcase
        activeTenant={activeTenant}
        onSelectTenant={handleSelectTenant}
        isModalOpen={isFraktionsModalOpen}
        onOpenModal={() => setIsFraktionsModalOpen(true)}
        onCloseModal={() => setIsFraktionsModalOpen(false)}
        onTestKommuneLink={(city) => {
          setSelectedKommune(city);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        defaultOpenPopover={openDemoOnLoad}
      />

      <LegalModals tenant={activeTenant} activeModal={activeModal} onClose={() => setActiveModal(null)} />
    </div>
  );
}
