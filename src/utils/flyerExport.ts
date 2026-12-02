import { generateQrMatrix, generateQrSvgMarkup } from "./qr";
import type { TeamSpokesperson } from "../constants/rek";

export interface FlyerExportOptions {
  brandName: string;
  regionLabel: string;
  recipientTitle: string;
  recipientRole: string;
  responseSla: string;
  codePrefix: string;
  email: string;
  city: string;
  url: string;
  primaryColor: string;
  primaryDark: string;
  portraitUrl?: string;
  heroImageUrl?: string;
  teamMembers?: TeamSpokesperson[];
  mode: "person" | "fraktion";
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + " " + w).length <= maxChars) {
      current += " " + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function toFileSlug(str: string): string {
  return str
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function resolveAssetUrl(assetPath?: string): string | undefined {
  if (!assetPath) return undefined;
  if (assetPath.startsWith("http") || assetPath.startsWith("data:")) return assetPath;
  const base =
    typeof window !== "undefined" && window.location.origin
      ? `${window.location.origin}${import.meta.env.BASE_URL}`
      : "https://buergerbrief-rheinerft.de/";
  return `${base}${assetPath}`;
}

async function fetchAsDataUrl(url?: string): Promise<string | undefined> {
  if (!url) return undefined;
  try {
    const res = await fetch(url);
    if (!res.ok) return undefined;
    const blob = await res.blob();
    return await new Promise<string | undefined>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : undefined);
      reader.onerror = () => resolve(undefined);
      reader.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

/**
 * Generates a standalone, self-contained vector DIN-A6 (105mm × 148mm) flyer SVG
 * with embedded portrait photo, brand editorial header, topic tags, and scannable QR code.
 */
export async function buildDinA6FlyerSvg(opts: FlyerExportOptions): Promise<string> {
  const matrix = generateQrMatrix(opts.url);
  const quiet = 4;
  const totalModules = matrix.length + quiet * 2;
  const qrBoxSize = 350;
  const qrOriginX = 110;
  const qrOriginY = 790;
  const scale = qrBoxSize / totalModules;

  const qrPaths: string[] = [];
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix.length; c++) {
      if (matrix[r][c]) {
        const x = (qrOriginX + (c + quiet) * scale).toFixed(2);
        const y = (qrOriginY + (r + quiet) * scale).toFixed(2);
        const s = (scale + 0.08).toFixed(2);
        qrPaths.push(`M${x},${y}h${s}v${s}h-${s}z`);
      }
    }
  }

  const [portraitDataUrl, heroDataUrl] = await Promise.all([
    fetchAsDataUrl(resolveAssetUrl(opts.portraitUrl)),
    fetchAsDataUrl(resolveAssetUrl(opts.heroImageUrl)),
  ]);

  const headlineLines = wrapText(`Wo drückt in ${opts.city} der Schuh?`, 20).slice(0, 2);
  const headlineSvg = headlineLines
    .map(
      (line, idx) =>
        `<text x="76" y="${216 + idx * 78}" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="64" font-weight="800" fill="#ffffff">${escapeXml(
          line
        )}</text>`
    )
    .join("");

  const displayUrl = opts.url.replace(/^https?:\/\//, "");
  const shortUrl = displayUrl.length > 44 ? `${displayUrl.slice(0, 41)}…` : displayUrl;
  const roleShort = opts.recipientRole.length > 52 ? `${opts.recipientRole.slice(0, 49)}…` : opts.recipientRole;

  const senderBadgeSvg = portraitDataUrl
    ? `
    <rect x="76" y="346" width="898" height="168" rx="28" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.28)" stroke-width="2" />
    <image href="${portraitDataUrl}" x="98" y="366" width="128" height="128" preserveAspectRatio="xMidYMin slice" clip-path="url(#portraitClip)" />
    <rect x="98" y="366" width="128" height="128" rx="22" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="4" />
    <circle cx="262" cy="400" r="8" fill="#34d399" />
    <text x="282" y="408" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="22" font-weight="600" fill="rgba(255,255,255,0.9)">Ich lese jede Nachricht persönlich</text>
    <text x="254" y="454" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="34" font-weight="800" fill="#ffffff">${escapeXml(
      opts.recipientTitle
    )}</text>
    <text x="254" y="490" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="21" font-weight="500" fill="rgba(255,255,255,0.78)">${escapeXml(
      roleShort
    )}</text>`
    : `
    <rect x="76" y="346" width="898" height="168" rx="28" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.28)" stroke-width="2" />
    <rect x="98" y="368" width="124" height="124" rx="24" fill="#ffffff" />
    <text x="160" y="446" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="42" font-weight="800" fill="${escapeXml(
      opts.primaryColor
    )}">${escapeXml(opts.codePrefix)}</text>
    <circle cx="262" cy="400" r="8" fill="#34d399" />
    <text x="282" y="408" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="22" font-weight="600" fill="rgba(255,255,255,0.9)">${
      opts.mode === "fraktion" ? "Direkt zu unseren Fachsprechern" : "Persönlicher Direktdialog vor Ort"
    }</text>
    <text x="254" y="454" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="34" font-weight="800" fill="#ffffff">${escapeXml(
      opts.recipientTitle
    )}</text>
    <text x="254" y="490" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="21" font-weight="500" fill="rgba(255,255,255,0.78)">${escapeXml(
      roleShort
    )}</text>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="105mm" height="148mm" viewBox="0 0 1050 1480">
  <defs>
    <linearGradient id="brandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${escapeXml(opts.primaryColor)}" />
      <stop offset="55%" stop-color="${escapeXml(opts.primaryDark)}" />
      <stop offset="100%" stop-color="#111622" />
    </linearGradient>
    <clipPath id="portraitClip">
      <rect x="98" y="366" width="128" height="128" rx="22" />
    </clipPath>
    <clipPath id="headerClip">
      <rect x="0" y="0" width="1050" height="560" />
    </clipPath>
  </defs>

  <!-- White DIN-A6 paper background -->
  <rect width="1050" height="1480" fill="#ffffff" />

  <!-- Top Editorial Dark/Brand Stage -->
  <g clip-path="url(#headerClip)">
    <rect width="1050" height="560" fill="url(#brandGrad)" />
    ${
      heroDataUrl
        ? `<image href="${heroDataUrl}" x="0" y="0" width="1050" height="560" preserveAspectRatio="xMidYMid slice" opacity="0.22" />`
        : ""
    }
    <rect width="1050" height="560" fill="url(#brandGrad)" opacity="0.72" />
  </g>

  <!-- Top Eyebrow + City Pill -->
  <text x="76" y="96" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="24" font-weight="700" letter-spacing="3" fill="rgba(255,255,255,0.88)">${escapeXml(
    opts.brandName.toUpperCase()
  )}</text>
  <rect x="740" y="58" width="234" height="52" rx="26" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.35)" stroke-width="2" />
  <text x="857" y="93" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="24" font-weight="700" fill="#ffffff">${escapeXml(
    opts.city.slice(0, 14)
  )}</text>

  <!-- Bold Headline -->
  ${headlineSvg}

  <!-- Personal Sender Glass Card -->
  ${senderBadgeSvg}

  <!-- Topic Chips Row -->
  <rect x="76" y="608" width="290" height="54" rx="27" fill="#faf8f4" stroke="#e4ded3" stroke-width="2" />
  <text x="221" y="644" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="24" font-weight="700" fill="#2c303a">Verkehr &amp; Radwege</text>

  <rect x="386" y="608" width="250" height="54" rx="27" fill="#faf8f4" stroke="#e4ded3" stroke-width="2" />
  <text x="511" y="644" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="24" font-weight="700" fill="#2c303a">Schule &amp; Kita</text>

  <rect x="656" y="608" width="318" height="54" rx="27" fill="#faf8f4" stroke="#e4ded3" stroke-width="2" />
  <text x="815" y="644" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="24" font-weight="700" fill="#2c303a">Bus, Bahn &amp; Ortsbild</text>

  <text x="76" y="718" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="29" font-weight="500" fill="#444a57">Kein Amtsdeutsch nötig – schreib einfach wie einem Nachbarn:</text>

  <!-- QR Callout Card -->
  <rect x="76" y="756" width="898" height="418" rx="34" fill="#faf8f4" stroke="#e4ded3" stroke-width="3" />
  <rect x="${qrOriginX}" y="${qrOriginY}" width="${qrBoxSize}" height="${qrBoxSize}" rx="22" fill="#ffffff" stroke="#e4ded3" stroke-width="2" />
  <path d="${qrPaths.join("")}" fill="${escapeXml(opts.primaryDark)}" shape-rendering="crispEdges" />

  <!-- 3-Step Instructions -->
  <text x="505" y="846" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="33" font-weight="800" fill="#16181f">In 30 Sek. vom Handy:</text>
  <text x="505" y="912" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="27" font-weight="500" fill="#3a3f4b">1. Kamera auf den Code halten</text>
  <text x="505" y="966" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="27" font-weight="500" fill="#3a3f4b">2. ${escapeXml(
    opts.city
  )} ist direkt gewählt</text>
  <text x="505" y="1020" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="27" font-weight="500" fill="#3a3f4b">3. Foto &amp; Text absenden</text>
  <rect x="505" y="1058" width="380" height="48" rx="24" fill="${escapeXml(opts.primaryColor)}" opacity="0.12" />
  <text x="695" y="1090" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="22" font-weight="700" fill="${escapeXml(
    opts.primaryDark
  )}">Kein Werbe-Newsletter</text>

  <!-- Display URL -->
  <text x="525" y="1240" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="23" font-weight="600" fill="#4b5262">${escapeXml(
    shortUrl
  )}</text>
  <text x="525" y="1286" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="23" font-weight="500" fill="#737987">${escapeXml(
    opts.email
  )}</text>

  <!-- Bottom Dark Strip -->
  <rect y="1340" width="1050" height="140" fill="#14161f" />
  <text x="76" y="1422" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="26" font-weight="600" fill="rgba(255,255,255,0.88)">Direkt &amp; persönlich · ${escapeXml(
    opts.responseSla
  )}</text>
  <text x="974" y="1422" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="29" font-weight="700" fill="#ffffff">${escapeXml(
    opts.codePrefix
  )}</text>
</svg>`;
}

export async function downloadDinA6FlyerSvg(opts: FlyerExportOptions): Promise<void> {
  const svg = await buildDinA6FlyerSvg(opts);
  const slug = toFileSlug(`${opts.codePrefix}-${opts.city}`);
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `buergerbrief-flyer-a6-${slug}.svg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Triggers native browser Print / Save-as-PDF dialog formatted strictly to DIN-A6 (105mm × 148mm)
 * via a hidden iframe (never blocked by popup blockers!), including portrait & brand stage.
 */
export function printDinA6FlyerPdf(opts: FlyerExportOptions): void {
  const qrSvg = generateQrSvgMarkup(opts.url, opts.primaryDark, "#ffffff");
  const displayUrl = opts.url.replace(/^https?:\/\//, "");
  const portraitSrc = resolveAssetUrl(opts.portraitUrl);
  const heroSrc = resolveAssetUrl(opts.heroImageUrl);

  const senderAvatarHtml = portraitSrc
    ? `<img src="${escapeXml(portraitSrc)}" alt="${escapeXml(opts.recipientTitle)}" class="avatar-img" />`
    : opts.mode === "fraktion" && opts.teamMembers?.length
      ? `<div class="avatar-stack">${opts.teamMembers
          .map((m) => `<span class="avatar-init">${escapeXml(m.initials)}</span>`)
          .join("")}</div>`
      : `<div class="avatar-code">${escapeXml(opts.codePrefix)}</div>`;

  const html = `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <title>Wahlkreis-Flyer DIN A6 – ${escapeXml(opts.city)} (${escapeXml(opts.recipientTitle)})</title>
  <style>
    @page {
      size: 105mm 148mm;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 105mm;
      height: 148mm;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
      background: #ffffff;
      color: #16181f;
      overflow: hidden;
    }
    .sheet {
      width: 105mm;
      height: 148mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #ffffff;
    }
    .header {
      position: relative;
      overflow: hidden;
      background: linear-gradient(135deg, ${escapeXml(opts.primaryColor)} 0%, ${escapeXml(opts.primaryDark)} 55%, #111622 100%);
      color: #ffffff;
      padding: 6.5mm 7.5mm 6mm;
    }
    .header-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.22;
    }
    .header-inner {
      position: relative;
      z-index: 2;
    }
    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 7pt;
      font-weight: 700;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      opacity: 0.92;
    }
    .city-pill {
      background: rgba(255,255,255,0.18);
      border: 0.25mm solid rgba(255,255,255,0.35);
      padding: 1mm 2.8mm;
      border-radius: 4mm;
      letter-spacing: 0.04em;
    }
    h1 {
      margin: 3mm 0 3.8mm;
      font-size: 16.5pt;
      line-height: 1.12;
      font-weight: 800;
    }
    .sender-card {
      display: flex;
      align-items: center;
      gap: 3mm;
      background: rgba(255,255,255,0.13);
      border: 0.3mm solid rgba(255,255,255,0.28);
      border-radius: 3.5mm;
      padding: 2.5mm 3mm;
    }
    .avatar-img {
      width: 13mm;
      height: 13mm;
      border-radius: 2.5mm;
      object-fit: cover;
      object-position: top;
      border: 0.5mm solid rgba(255,255,255,0.75);
      flex-shrink: 0;
    }
    .avatar-code {
      width: 12mm;
      height: 12mm;
      border-radius: 2.5mm;
      background: #ffffff;
      color: ${escapeXml(opts.primaryColor)};
      font-weight: 800;
      font-size: 9pt;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .avatar-stack {
      display: flex;
      flex-shrink: 0;
    }
    .avatar-init {
      width: 8mm;
      height: 8mm;
      border-radius: 50%;
      background: #ffffff;
      color: ${escapeXml(opts.primaryColor)};
      font-weight: 800;
      font-size: 7pt;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 0.4mm solid ${escapeXml(opts.primaryDark)};
      margin-left: -2mm;
    }
    .avatar-init:first-child { margin-left: 0; }
    .sender-meta { min-width: 0; }
    .sender-kicker {
      display: flex;
      align-items: center;
      gap: 1.4mm;
      font-size: 6.5pt;
      font-weight: 600;
      color: rgba(255,255,255,0.9);
    }
    .dot {
      width: 1.6mm;
      height: 1.6mm;
      border-radius: 50%;
      background: #34d399;
      display: inline-block;
    }
    .sender-name {
      font-size: 9.5pt;
      font-weight: 800;
      line-height: 1.2;
      margin-top: 0.4mm;
    }
    .sender-role {
      font-size: 6.5pt;
      color: rgba(255,255,255,0.78);
      line-height: 1.25;
    }
    .body {
      flex: 1;
      padding: 5.5mm 7.5mm 4mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .chips {
      display: flex;
      gap: 1.8mm;
      flex-wrap: nowrap;
    }
    .chip {
      flex: 1;
      text-align: center;
      background: #faf8f4;
      border: 0.3mm solid #e4ded3;
      border-radius: 4mm;
      padding: 1.4mm 1.5mm;
      font-size: 6.8pt;
      font-weight: 700;
      color: #2c303a;
      white-space: nowrap;
    }
    .intro {
      margin: 0;
      font-size: 8.2pt;
      line-height: 1.4;
      color: #444a57;
    }
    .qr-box {
      display: flex;
      align-items: center;
      gap: 4mm;
      background: #faf8f4;
      border: 0.35mm solid #e4ded3;
      border-radius: 4mm;
      padding: 3.5mm;
    }
    .qr-frame {
      width: 33mm;
      height: 33mm;
      background: #ffffff;
      border: 0.3mm solid #e4ded3;
      border-radius: 2.5mm;
      padding: 1.4mm;
      flex-shrink: 0;
    }
    .qr-frame svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .steps {
      font-size: 8pt;
      line-height: 1.5;
      color: #3a3f4b;
    }
    .steps strong {
      display: block;
      font-size: 9pt;
      color: #16181f;
      margin-bottom: 0.8mm;
    }
    .steps .pill {
      display: inline-block;
      margin-top: 1.5mm;
      padding: 0.8mm 2.4mm;
      border-radius: 3mm;
      background: rgba(196, 12, 97, 0.1);
      color: ${escapeXml(opts.primaryDark)};
      font-size: 6.8pt;
      font-weight: 700;
    }
    .meta {
      text-align: center;
      font-size: 7pt;
      color: #6b7280;
      line-height: 1.4;
    }
    .meta .url {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-weight: 600;
      color: #374151;
      word-break: break-all;
    }
    .footer {
      background: #14161f;
      color: rgba(255,255,255,0.88);
      padding: 3.8mm 7.5mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 7.5pt;
      font-weight: 600;
    }
    .footer .code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-weight: 700;
      color: #ffffff;
      font-size: 8.5pt;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      ${heroSrc ? `<img src="${escapeXml(heroSrc)}" alt="" class="header-bg" />` : ""}
      <div class="header-inner">
        <div class="header-top">
          <span>${escapeXml(opts.brandName)}</span>
          <span class="city-pill">${escapeXml(opts.city)}</span>
        </div>
        <h1>Wo drückt in ${escapeXml(opts.city)} der Schuh?</h1>
        <div class="sender-card">
          ${senderAvatarHtml}
          <div class="sender-meta">
            <div class="sender-kicker"><span class="dot"></span>${
              opts.mode === "fraktion" ? "Direkt zu unseren Fachsprechern" : "Ich lese jede Nachricht persönlich"
            }</div>
            <div class="sender-name">${escapeXml(opts.recipientTitle)}</div>
            <div class="sender-role">${escapeXml(opts.recipientRole)}</div>
          </div>
        </div>
      </div>
    </div>
    <div class="body">
      <div class="chips">
        <span class="chip">Verkehr &amp; Radwege</span>
        <span class="chip">Schule &amp; Kita</span>
        <span class="chip">Bus &amp; Ortsbild</span>
      </div>
      <p class="intro">
        Kein Amtsdeutsch nötig. Schreib einfach wie einem Nachbarn, was vor Ort besser laufen sollte:
      </p>
      <div class="qr-box">
        <div class="qr-frame">${qrSvg}</div>
        <div class="steps">
          <strong>In 30 Sek. vom Handy:</strong>
          1. Kamera draufhalten<br />
          2. ${escapeXml(opts.city)} ist gewählt<br />
          3. Foto &amp; Text absenden
          <span class="pill">Kein Werbe-Newsletter</span>
        </div>
      </div>
      <div class="meta">
        <div class="url">${escapeXml(displayUrl)}</div>
        <div>${escapeXml(opts.email)}</div>
      </div>
    </div>
    <div class="footer">
      <span>Direkt &amp; persönlich · ${escapeXml(opts.responseSla)}</span>
      <span class="code">${escapeXml(opts.codePrefix)}</span>
    </div>
  </div>
</body>
</html>`;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const win = iframe.contentWindow;
  const triggerPrint = () => {
    win.focus();
    win.print();
    window.setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1500);
  };

  // Wait briefly so portrait image finishes loading before print preview opens
  const imgs = Array.from(doc.images);
  if (imgs.length === 0) {
    window.setTimeout(triggerPrint, 150);
  } else {
    let loaded = 0;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.setTimeout(triggerPrint, 120);
    };
    imgs.forEach((img) => {
      if (img.complete) {
        loaded++;
        if (loaded === imgs.length) finish();
      } else {
        img.onload = () => {
          loaded++;
          if (loaded === imgs.length) finish();
        };
        img.onerror = () => {
          loaded++;
          if (loaded === imgs.length) finish();
        };
      }
    });
    window.setTimeout(finish, 900);
  }
}
