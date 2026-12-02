import { motion } from "framer-motion";
import {
  Compass,
  Train,
  GraduationCap,
  FileText,
  Building2,
  Lightbulb,
  ArrowUpRight,
} from "lucide-react";
import { TOPIC_CATEGORIES, type TenantPreset } from "../constants/rek";

interface HowItWorksProps {
  tenant: TenantPreset;
  selectedTopic: string;
  onSelectTopic: (topicLabel: string) => void;
}

const TOPIC_ICONS = {
  verkehr: Compass,
  oepnv: Train,
  bildung: GraduationCap,
  verwaltung: FileText,
  ortsbild: Building2,
  idee: Lightbulb,
} as const;

const TOPIC_DESCRIPTIONS: Record<string, string> = {
  verkehr: "Schlaglöcher, gefährliche Schulwege, fehlende Radverbindungen oder Baustellen, bei denen nichts vorangeht.",
  oepnv: "Ausfallende Bahnen, verpasste Busanschlüsse, überfüllte Schulbusse oder fehlende Verbindungen am Abend.",
  bildung: "Knappe Kita-Plätze, sanierungsbedürftige Schulräume, Nachmittagsbetreuung oder Spielplätze vor Ort.",
  verwaltung: "Langes Warten auf Termine, unnötiger Papierkram oder Behördengänge, die längst digital sein müssten.",
  ortsbild: "Leerstand in der Innenstadt, dunkle Wege, wilde Müllstellen oder Hürden für lokale Betriebe & Vereine.",
  idee: "Ein konkreter Vorschlag für deine Kommune, konstruktive Kritik oder ein Thema für die nächste Sitzung.",
};

export default function HowItWorks({ tenant, selectedTopic, onSelectTopic }: HowItWorksProps) {
  const isFraktion = tenant.mode === "fraktion";

  const handleSelect = (label: string) => {
    onSelectTopic(label);
    const el = document.getElementById("schreib-mir");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="anliegen" className="py-20 md:py-26 bg-paper-warm relative border-b border-paper-border">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        {/* Editorial Asymmetric Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-12 md:mb-14">
          <div className="lg:col-span-7">
            <span className="font-mono text-xs uppercase tracking-[0.15em] text-rek-magenta font-semibold">
              Themenfelder &amp; Zuständigkeit
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-[2.65rem] font-bold text-ink mt-2.5 leading-[1.12] tracking-tight">
              Politik fängt nicht im Sitzungssaal an, sondern vor deiner Haustür.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
              Es gibt kein „zu kleines“ Anliegen. Wähle einen Themenbereich vor –{" "}
              {isFraktion
                ? "deine Nachricht wird automatisch dem zuständigen Fachausschuss unserer Fraktion zugeordnet."
                : "oder schildere direkt unten im Briefbogen frei heraus, worum es vor Ort geht."}
            </p>
          </div>
        </div>

        {/* Asymmetric Interactive Topic Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          {TOPIC_CATEGORIES.map((topic, index) => {
            const Icon = TOPIC_ICONS[topic.id];
            const isWide = index === 0 || index === 3 || index === 4;
            const colSpan = isWide ? "md:col-span-7" : "md:col-span-5";
            const isSelected = selectedTopic === topic.label;

            return (
              <motion.button
                key={topic.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: index * 0.04 }}
                onClick={() => handleSelect(topic.label)}
                className={`${colSpan} group text-left rounded-2xl p-6 sm:p-7 border transition-all duration-200 cursor-pointer flex flex-col justify-between active:scale-[0.99] ${
                  isSelected
                    ? "bg-white border-rek-magenta shadow-md shadow-rek-magenta/10"
                    : "bg-white hover:bg-white border-paper-border hover:border-stone-300 shadow-[0_2px_10px_-4px_rgba(18,21,28,0.05)] hover:shadow-md"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                          isSelected
                            ? "bg-rek-magenta text-white"
                            : "bg-paper-warm text-ink group-hover:bg-rek-magenta/10 group-hover:text-rek-magenta"
                        }`}
                      >
                        <Icon className="w-5 h-5 stroke-[1.9]" />
                      </div>
                      <span className="font-mono text-[11px] px-2.5 py-1 rounded-md bg-paper text-ink-muted border border-paper-border">
                        → {topic.committee}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted group-hover:text-rek-magenta transition-colors">
                      Wählen
                      <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-ink mb-2 group-hover:text-rek-magenta transition-colors">
                    {topic.label}
                  </h3>
                  <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-xl">
                    {TOPIC_DESCRIPTIONS[topic.id]}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Clean White 3-Step Workflow Card */}
        <div className="mt-10 rounded-2xl bg-white border border-paper-border p-6 sm:p-8 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          <div className="flex items-start gap-4">
            <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg bg-ink text-white shrink-0 mt-0.5">
              01
            </span>
            <div>
              <h4 className="font-semibold text-base text-ink">Ohne Formalitäten melden</h4>
              <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                Kein Amtsdeutsch nötig – schildere dein Anliegen in eigenen Worten, optional mit Foto &amp; GPS-Punkt.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg bg-rek-magenta text-white shrink-0 mt-0.5">
              02
            </span>
            <div>
              <h4 className="font-semibold text-base text-ink">
                {isFraktion ? "Prüfung im Facharbeitskreis" : "Persönliche Sichtung"}
              </h4>
              <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                {isFraktion
                  ? "Dein Vorgang geht ohne Umweg an den zuständigen Fachsprecher unserer Fraktion."
                  : "Jede Zuschrift landet direkt in meinem persönlichen Postfach und wird vertraulich geprüft."}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded-lg bg-rek-amber-bg text-rek-amber border border-rek-gelb/70 shrink-0 mt-0.5">
              03
            </span>
            <div>
              <h4 className="font-semibold text-base text-ink">Echte Antwort &amp; Nachdruck</h4>
              <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                Du erhältst eine ehrliche Rückmeldung – und konkrete Themen fließen in Anträge und Anfragen ein.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
