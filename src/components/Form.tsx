import { useState, useRef, useEffect } from "react";
import {
  Compass,
  Train,
  GraduationCap,
  FileText,
  Building2,
  Lightbulb,
  Send,
  Camera,
  Loader2,
  X,
  Check,
  AlertCircle,
  MapPin,
  LocateFixed,
  Copy,
  Mail,
  Share2,
  Clock,
} from "lucide-react";
import {
  TOPIC_CATEGORIES,
  type RekKommune,
  type TenantPreset,
} from "../constants/rek";

interface FormProps {
  tenant: TenantPreset;
  selectedKommune: RekKommune | "";
  onSelectKommune: (kommune: RekKommune | "") => void;
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
  onOpenDatenschutz: () => void;
}

const DRAFT_STORAGE_KEY = "buergerbrief_draft_v1";

const TOPIC_ICONS = {
  verkehr: Compass,
  oepnv: Train,
  bildung: GraduationCap,
  verwaltung: FileText,
  ortsbild: Building2,
  idee: Lightbulb,
} as const;

async function compressImageFile(file: File): Promise<{ dataUrl: string; sizeKb: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Datei konnte nicht gelesen werden."));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Bildformat konnte nicht verarbeitet werden."));
      img.onload = () => {
        const maxDim = 1100;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          const raw = reader.result as string;
          resolve({ dataUrl: raw, sizeKb: Math.round(file.size / 1024) });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", 0.76);
        const approxBytes = Math.round((compressed.length * 3) / 4);
        resolve({ dataUrl: compressed, sizeKb: Math.max(1, Math.round(approxBytes / 1024)) });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function createVorgangsId(prefix: string): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${new Date().getFullYear()}-${num}`;
}

export default function Form({
  tenant,
  selectedKommune,
  onSelectKommune,
  selectedTopic,
  onSelectTopic,
  onOpenDatenschutz,
}: FormProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    streetOrSpot: "",
    infos: "",
  });
  const [draftRestored, setDraftRestored] = useState(false);
  const [showSpotField, setShowSpotField] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMeta, setImageMeta] = useState<{ name: string; sizeKb: number } | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const [fieldError, setFieldError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<"infos" | "name" | "email" | "privacy" | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [receipt, setReceipt] = useState<{
    id: string;
    date: string;
    kommune: string;
    topic: string;
    committee: string;
  } | null>(null);
  const [receiptCopied, setReceiptCopied] = useState(false);
  const [sharedCopied, setSharedCopied] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const infosRef = useRef<HTMLTextAreaElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const privacyRef = useRef<HTMLInputElement>(null);

  const isFraktion = tenant.mode === "fraktion";

  // Restore saved citizen draft on mount (prevents text loss when switching smartphone apps)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        name?: string;
        email?: string;
        streetOrSpot?: string;
        infos?: string;
      };
      if (parsed.infos?.trim() || parsed.name?.trim() || parsed.email?.trim()) {
        setFormData({
          name: parsed.name || "",
          email: parsed.email || "",
          streetOrSpot: parsed.streetOrSpot || "",
          infos: parsed.infos || "",
        });
        if (parsed.streetOrSpot) setShowSpotField(true);
        setDraftRestored(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Debounced auto-save draft to localStorage
  useEffect(() => {
    const hasContent = Boolean(
      formData.infos.trim() || formData.name.trim() || formData.email.trim() || formData.streetOrSpot.trim()
    );
    const timer = window.setTimeout(() => {
      try {
        if (!hasContent) {
          window.localStorage.removeItem(DRAFT_STORAGE_KEY);
        } else {
          window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(formData));
        }
      } catch {
        // ignore quota/private mode errors
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [formData]);

  const handleDiscardDraft = () => {
    setFormData({ name: "", email: "", streetOrSpot: "", infos: "" });
    setShowSpotField(false);
    setGpsCoords(null);
    setDraftRestored(false);
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const todayFormatted = new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());

  const activeTopicObj = TOPIC_CATEGORIES.find((t) => t.label === selectedTopic);
  const dynamicPlaceholder =
    activeTopicObj?.placeholder ||
    "Schreib einfach frei heraus, was dir vor Ort auffällt oder was besser laufen sollte …";

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFieldError(null);
    setErrorField(null);
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Smoothly auto-size textarea height to fit longer citizen messages without inner scrollbars
  useEffect(() => {
    const el = infosRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(220, Math.max(88, el.scrollHeight))}px`;
  }, [formData.infos]);

  const handleDetectLocation = () => {
    if (!("geolocation" in navigator)) {
      setFieldError("Standortfreigabe wird vom Browser nicht unterstützt. Bitte Straße kurz eintippen.");
      return;
    }
    setIsLocating(true);
    setFieldError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setGpsCoords({ lat, lng });
        if (!formData.streetOrSpot.trim()) {
          setFormData((prev) => ({
            ...prev,
            streetOrSpot: `Standort (${lat}, ${lng})`,
          }));
        }
        setIsLocating(false);
      },
      () => {
        setIsLocating(false);
        setFieldError("Standort konnte nicht ermittelt werden. Bitte Straße kurz manuell angeben.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const processSelectedFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setFieldError("Bitte wähle eine Bilddatei (JPG, PNG oder WebP) aus.");
      return;
    }
    try {
      setFieldError(null);
      const { dataUrl, sizeKb } = await compressImageFile(file);
      setImageBase64(dataUrl);
      setImageMeta({ name: file.name || "foto.jpg", sizeKb });
    } catch {
      setFieldError("Das Foto konnte nicht verarbeitet werden.");
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          void processSelectedFile(file);
          break;
        }
      }
    }
  };

  const handleRemoveImage = () => {
    setImageBase64(null);
    setImageMeta(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCopyReceipt = async () => {
    if (!receipt) return;
    const text = [
      `${tenant.brandName} · ${tenant.regionLabel}`,
      `Vorgangs-ID: ${receipt.id}`,
      `Datum: ${receipt.date}`,
      `Ort: ${receipt.kommune}`,
      `Thema: ${receipt.topic}`,
      `Zuständigkeit: ${receipt.committee}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setReceiptCopied(true);
      window.setTimeout(() => setReceiptCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleShareWithNeighbors = async () => {
    const shareUrl =
      typeof window !== "undefined" ? window.location.href : "https://buergerbrief-rheinerft.de/";
    const placeText = selectedKommune ? ` in ${selectedKommune}` : ` (${tenant.regionLabel})`;
    const shareTitle = `${tenant.brandName}${placeText}`;
    const shareText = `Wo drückt${placeText} der Schuh? Hier kannst du Anliegen direkt an ${tenant.recipientTitle} melden:`;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
        return;
      } catch {
        // user cancelled or share unavailable -> fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setSharedCopied(true);
      window.setTimeout(() => setSharedCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  const failField = (field: "infos" | "name" | "email" | "privacy", message: string) => {
    setErrorField(field);
    setFieldError(message);
    const refMap = { infos: infosRef, name: nameRef, email: emailRef, privacy: privacyRef };
    refMap[field].current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    setErrorField(null);

    if (formData.infos.trim().length < 10) {
      failField("infos", "Bitte beschreibe dein Anliegen in mindestens einem kurzen Satz.");
      return;
    }

    if (!formData.name.trim()) {
      failField("name", "Bitte gib deinen Vor- oder Nachnamen an.");
      return;
    }
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim());
    if (!emailValid) {
      failField("email", "Bitte gib eine gültige E-Mail-Adresse für die Rückmeldung ein.");
      return;
    }

    if (!privacyAccepted) {
      failField("privacy", "Bitte bestätige kurz den Datenschutzhinweis unter den Eingabefeldern.");
      return;
    }

    const vorgangsId = createVorgangsId(tenant.codePrefix);
    const kommuneTag = selectedKommune || `${tenant.regionLabel} (allgemein)`;
    const topicTag = selectedTopic || "Allgemeines Anliegen";
    const committeeTag = activeTopicObj?.committee || "Direktvorlage";

    if (tenant.isDemo) {
      setIsSubmitting(true);
      window.setTimeout(() => {
        setReceipt({
          id: vorgangsId,
          date: todayFormatted,
          kommune: kommuneTag,
          topic: topicTag,
          committee: committeeTag,
        });
        setSubmitStatus("success");
        setIsSubmitting(false);
        cardRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 450);
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus("idle");

    const senderName = formData.name.trim();
    const senderEmail = formData.email.trim();
    const mapLink = gpsCoords
      ? `https://www.openstreetmap.org/?mlat=${gpsCoords.lat}&mlon=${gpsCoords.lng}#map=18/${gpsCoords.lat}/${gpsCoords.lng}`
      : "Kein GPS-Pin";

    try {
      const submissionData = {
        access_key: "7c04e848-ebdb-45ca-bea1-09174c75cd8d",
        vorgangs_id: vorgangsId,
        name: senderName,
        email: senderEmail,
        subject: `[${vorgangsId} · ${selectedKommune || tenant.codePrefix}] ${topicTag} – ${senderName}`,
        kommune: kommuneTag,
        ort_strasse: formData.streetOrSpot.trim() || "Nicht angegeben",
        karte_link: mapLink,
        thema: topicTag,
        fachausschuss: committeeTag,
        rueckmeldung_gewuenscht: "Ja",
        infos: formData.infos.trim(),
        attachment_base64: imageBase64 || "Kein Anhang",
        botcheck: "",
      };

      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(submissionData),
      });

      const result = await response.json();

      if (result.success) {
        setReceipt({
          id: vorgangsId,
          date: todayFormatted,
          kommune: kommuneTag,
          topic: topicTag,
          committee: committeeTag,
        });
        setSubmitStatus("success");
        setFormData({ name: "", email: "", streetOrSpot: "", infos: "" });
        setDraftRestored(false);
        setGpsCoords(null);
        setShowSpotField(false);
        setPrivacyAccepted(false);
        handleRemoveImage();
        try {
          window.localStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {
          // ignore
        }
        cardRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        setSubmitStatus("error");
      }
    } catch {
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      ref={cardRef}
      id="schreib-mir"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      className={`card-elevated rounded-3xl overflow-hidden scroll-mt-20 transition-all ${
        isDragOver ? "ring-2 ring-brand ring-offset-2" : ""
      }`}
    >
      {/* Warm Brand Accent Bar */}
      <div className="h-1.5 w-full bg-brand" />

      {/* Friendly Letterhead Header with balanced right-side context pill */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-border flex items-center justify-between gap-2.5 bg-[#faf8f4]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-brand-tint text-brand flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink leading-tight truncate">{tenant.brandName}</p>
            <p className="text-xs text-ink-muted leading-tight mt-0.5 truncate">An {tenant.recipientTitle}</p>
          </div>
        </div>

        {selectedKommune ? (
          <button
            type="button"
            onClick={() => onSelectKommune("")}
            title="Ortsauswahl zurücksetzen"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-tint border border-brand-tint text-[11px] sm:text-xs font-semibold text-brand hover:bg-brand/15 transition-colors shrink-0 cursor-pointer"
          >
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="max-w-[110px] sm:max-w-[150px] truncate">{selectedKommune}</span>
            <X className="w-3 h-3 opacity-75 shrink-0" />
          </button>
        ) : (
          <span className="hidden xs:inline-flex sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-border text-[11px] font-medium text-ink-soft shrink-0">
            <Clock className="w-3 h-3 text-brand shrink-0" />
            {tenant.responseSla}
          </span>
        )}
      </div>

      <div className="p-4 sm:p-6">
        {submitStatus === "success" && receipt ? (
          <div className="py-5">
            <div className="w-13 h-13 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-2xl flex items-center justify-center mb-4">
              <Check className="w-7 h-7 stroke-[2.4]" />
            </div>
            <h3 className="text-2xl font-bold text-ink mb-2">
              {tenant.isDemo ? "Vorschau-Nachricht erfasst!" : "Herzlichen Dank für deine Nachricht!"}
            </h3>
            <p className="text-[15px] text-ink-muted leading-relaxed">
              {isFraktion
                ? "Dein Anliegen wurde dem passenden Arbeitskreis zugeordnet. Wir melden uns persönlich bei dir."
                : "Deine Nachricht ist direkt in meinem Postfach gelandet. Ich lese sie persönlich und melde mich in Kürze bei dir."}
            </p>

            <div className="mt-5 rounded-2xl bg-surface/80 border border-border p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <span className="text-ink-muted">Deine Vorgangsnummer</span>
                <span className="font-mono font-semibold text-brand">{receipt.id}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-ink-muted">Ort / Bereich</span>
                <span className="font-medium text-ink text-right">{receipt.kommune}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-ink-muted">Zuständigkeit</span>
                <span className="font-medium text-ink text-right">{receipt.committee}</span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleShareWithNeighbors}
                className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-xl bg-brand hover:bg-brand-dark text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {sharedCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                {sharedCopied ? "Link kopiert!" : "Mit Nachbarn teilen"}
              </button>
              <button
                type="button"
                onClick={handleCopyReceipt}
                className="inline-flex items-center gap-1.5 px-3.5 min-h-[42px] rounded-xl border border-border-strong bg-white hover:bg-surface text-xs font-semibold text-ink transition-colors cursor-pointer"
              >
                {receiptCopied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                {receiptCopied ? "Kopiert" : "Beleg kopieren"}
              </button>
              <button
                type="button"
                onClick={() => setSubmitStatus("idle")}
                className="px-3.5 min-h-[42px] rounded-xl border border-border bg-surface hover:bg-border/60 text-ink-soft text-xs font-semibold transition-colors cursor-pointer"
              >
                Weiteres Anliegen
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <input type="checkbox" name="botcheck" className="hidden" style={{ display: "none" }} tabIndex={-1} />

            {draftRestored && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-surface border border-border text-xs text-ink-soft">
                <span>Dein gespeicherter Entwurf wurde wiederhergestellt.</span>
                <button
                  type="button"
                  onClick={handleDiscardDraft}
                  className="font-semibold text-brand hover:underline shrink-0 cursor-pointer"
                >
                  Verwerfen
                </button>
              </div>
            )}

            {/* 1. Topic chips (2-col clean grid on phone so all 6 are immediately visible without clipping, wrap pills on desktop) */}
            <div className="space-y-1.5">
              <p className="text-sm font-bold text-ink">Worum geht es?</p>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
                {TOPIC_CATEGORIES.map((topic) => {
                  const Icon = TOPIC_ICONS[topic.id];
                  const active = selectedTopic === topic.label;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSelectTopic(active ? "" : topic.label)}
                      className={`inline-flex items-center justify-start sm:justify-center gap-1.5 min-h-[42px] sm:min-h-[36px] px-2.5 sm:px-3 rounded-xl sm:rounded-full border text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer text-left ${
                        active
                          ? "bg-brand text-white border-brand"
                          : "bg-white text-ink-soft border-border-strong hover:border-brand hover:text-brand"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{topic.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
              {activeTopicObj && (
                <p className="text-xs text-ink-soft bg-brand-tint rounded-lg px-3 py-1.5">
                  Zuständigkeit: <strong className="font-semibold text-ink">{activeTopicObj.committee}</strong>
                </p>
              )}
            </div>

            {/* 2. Message (16px on mobile to prevent iOS Safari auto-zoom, supports Ctrl+V screenshot paste) */}
            <div className="space-y-1">
              <label htmlFor="infos" className="block text-sm font-bold text-ink">
                Was liegt dir auf dem Herzen?
              </label>
              <textarea
                ref={infosRef}
                id="infos"
                name="infos"
                rows={3}
                value={formData.infos}
                onChange={handleInputChange}
                onPaste={handlePaste}
                aria-invalid={errorField === "infos"}
                className={`w-full px-3.5 py-2.5 rounded-xl border bg-[#fcfbf9] focus:bg-white outline-none transition-colors resize-none min-h-[88px] max-h-[240px] text-base sm:text-[15px] text-ink leading-relaxed placeholder:text-ink-muted/75 ${
                  errorField === "infos"
                    ? "border-red-500 ring-2 ring-red-100"
                    : "border-border-strong focus:border-brand"
                }`}
                placeholder={dynamicPlaceholder}
                required
              />
            </div>

            {/* 3. Location select (clean native single arrow, 16px on mobile) */}
            <div className="space-y-1">
              <label htmlFor="kommune-select" className="block text-xs font-semibold text-ink-soft">
                {tenant.locationsLabel} <span className="font-normal text-ink-muted">(freiwillig)</span>
              </label>
              <select
                id="kommune-select"
                value={selectedKommune}
                onChange={(e) => onSelectKommune(e.target.value)}
                className="w-full px-3.5 min-h-[44px] sm:min-h-[40px] rounded-xl border border-border-strong focus:border-brand bg-white text-base sm:text-sm text-ink outline-none transition-colors cursor-pointer"
              >
                <option value="">Alle Orte / Allgemein</option>
                {tenant.locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            {/* 4. Optional Add-ons (Photo + Street/GPS) */}
            <div className="space-y-2.5">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleImageUpload}
              />

              {(!imageBase64 || !showSpotField) && (
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                  {!imageBase64 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-3.5 min-h-[44px] sm:min-h-[38px] rounded-xl border border-border-strong/80 bg-[#faf8f4] hover:bg-surface text-xs font-semibold text-ink-soft transition-colors cursor-pointer"
                    >
                      <Camera className="w-4 h-4 text-brand shrink-0" />
                      <span>Foto anhängen</span>
                    </button>
                  )}

                  {!showSpotField && (
                    <button
                      type="button"
                      onClick={() => setShowSpotField(true)}
                      className="inline-flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-3.5 min-h-[44px] sm:min-h-[38px] rounded-xl border border-border-strong/80 bg-[#faf8f4] hover:bg-surface text-xs font-semibold text-ink-soft transition-colors cursor-pointer"
                    >
                      <MapPin className="w-4 h-4 text-brand shrink-0" />
                      <span className="sm:hidden">Standort / Straße</span>
                      <span className="hidden sm:inline">Straße / Standort angeben</span>
                    </button>
                  )}
                </div>
              )}

              {showSpotField && (
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    name="streetOrSpot"
                    aria-label="Straße, Kreuzung oder Haltestelle"
                    autoComplete="street-address"
                    value={formData.streetOrSpot}
                    onChange={handleInputChange}
                    placeholder="Straße, Kreuzung oder Haltestelle …"
                    className="flex-1 px-3.5 min-h-[44px] sm:min-h-[40px] rounded-xl border border-border-strong focus:border-brand bg-white text-base sm:text-sm text-ink outline-none"
                  />
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={handleDetectLocation}
                      disabled={isLocating}
                      className={`inline-flex items-center gap-1.5 px-3.5 min-h-[44px] sm:min-h-[40px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                        gpsCoords
                          ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                          : "bg-surface hover:bg-border/60 border-border-strong text-ink"
                      }`}
                    >
                      {isLocating ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-brand" />
                      ) : (
                        <LocateFixed className="w-3.5 h-3.5 text-brand" />
                      )}
                      {gpsCoords ? "Standort aktiv" : "Mein Standort"}
                    </button>
                    <button
                      type="button"
                      aria-label="Ortsfeld schließen"
                      onClick={() => {
                        setShowSpotField(false);
                        setGpsCoords(null);
                        setFormData((prev) => ({ ...prev, streetOrSpot: "" }));
                      }}
                      className="min-w-[44px] sm:min-w-[40px] flex items-center justify-center rounded-xl border border-border text-ink-muted hover:text-ink cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {imageBase64 && (
                <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-border bg-surface/60">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={imageBase64}
                      alt="Vorschau"
                      className="w-11 h-11 rounded-lg object-cover border border-border bg-white shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink truncate">{imageMeta?.name || "Foto"}</p>
                      <p className="text-[11px] text-ink-muted tabular-nums">
                        Automatisch optimiert ({imageMeta?.sizeKb ?? "–"} KB)
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    aria-label="Foto entfernen"
                    className="p-2 text-ink-muted hover:text-red-600 rounded-lg cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* 5. Sender Details */}
            <div className="pt-3.5 border-t border-border space-y-2.5">
              <span className="block text-xs font-bold text-ink-soft">Antwort-Kontakt</span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  ref={nameRef}
                  type="text"
                  id="name"
                  name="name"
                  aria-label="Dein Name"
                  aria-invalid={errorField === "name"}
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`w-full px-3.5 min-h-[44px] sm:min-h-[40px] rounded-xl border bg-white text-base sm:text-sm text-ink outline-none placeholder:text-ink-muted/75 ${
                    errorField === "name"
                      ? "border-red-500 ring-2 ring-red-100"
                      : "border-border-strong focus:border-brand"
                  }`}
                  placeholder="Dein Vor- oder Nachname"
                />
                <input
                  ref={emailRef}
                  type="email"
                  inputMode="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  id="email"
                  name="email"
                  aria-label="Deine E-Mail-Adresse"
                  aria-invalid={errorField === "email"}
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-3.5 min-h-[44px] sm:min-h-[40px] rounded-xl border bg-white text-base sm:text-sm text-ink outline-none placeholder:text-ink-muted/75 ${
                    errorField === "email"
                      ? "border-red-500 ring-2 ring-red-100"
                      : "border-border-strong focus:border-brand"
                  }`}
                  placeholder="Deine E-Mail-Adresse"
                />
              </div>
            </div>

            {/* 6. Privacy & Submit */}
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                ref={privacyRef}
                type="checkbox"
                checked={privacyAccepted}
                onChange={(e) => {
                  setPrivacyAccepted(e.target.checked);
                  setFieldError(null);
                  setErrorField(null);
                }}
                className="mt-0.5 w-5 h-5 rounded border-border-strong accent-[var(--color-brand)] cursor-pointer shrink-0"
              />
              <span
                className={`text-xs leading-relaxed ${
                  errorField === "privacy" ? "text-red-700 font-medium" : "text-ink-muted"
                }`}
              >
                Ich bin einverstanden, dass meine Nachricht zur persönlichen Bearbeitung gemäß{" "}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenDatenschutz();
                  }}
                  className="font-semibold text-ink hover:text-brand underline underline-offset-2 cursor-pointer"
                >
                  Datenschutzerklärung
                </button>{" "}
                genutzt wird.
              </span>
            </label>

            {fieldError && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{fieldError}</span>
              </div>
            )}

            {submitStatus === "error" && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>
                  Übertragung fehlgeschlagen. Bitte erneut versuchen oder direkt an{" "}
                  <a href={`mailto:${tenant.email}`} className="font-semibold underline">
                    {tenant.email}
                  </a>{" "}
                  schreiben.
                </span>
              </div>
            )}

            <div className="space-y-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2.5 px-6 min-h-[48px] text-[15px] font-bold rounded-xl text-white bg-brand hover:bg-brand-dark shadow-md shadow-brand/15 transition-all disabled:opacity-60 cursor-pointer active:scale-[0.99]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4.5 h-4.5 animate-spin" />
                    Nachricht wird gesendet …
                  </>
                ) : (
                  <>
                    {tenant.isDemo ? "Nachricht in der Vorschau testen" : "Nachricht jetzt absenden"}
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>

              <p className="text-center text-[11px] text-ink-muted">
                Kostenlos, unverbindlich &amp; garantiert kein Werbe-Newsletter.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
