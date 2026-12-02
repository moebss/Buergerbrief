import { generateQrMatrix, generateQrSvgMarkup } from "./qr";

export interface FlyerExportOptions {
  brandName: string;
  regionLabel: string;
  recipientTitle: string;
  responseSla: string;
  codePrefix: string;
  email: string;
  city: string;
  url: string;
  primaryColor: string;
  primaryDark: string;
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

/**
 * Generates a standalone vector DIN-A6 (105mm × 148mm) flyer SVG with embedded scannable QR code.
 * Ready for Flyeralarm, WirMachenDruck, Illustrator, Inkscape, or Canva.
 */
export function buildDinA6FlyerSvg(opts: FlyerExportOptions): string {
  const matrix = generateQrMatrix(opts.url);
  const quiet = 4;
  const totalModules = matrix.length + quiet * 2;
  const qrBoxSize = 360;
  const qrOriginX = 110;
  const qrOriginY = 740;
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

  const headlineLines = wrapText(`Wo drückt in ${opts.city} der Schuh?`, 21).slice(0, 3);
  const introLines = wrapText(
    `Schlagloch, Schulweg, Busanschluss oder eine gute Idee? QR-Code scannen, Foto anhängen und direkt an ${opts.recipientTitle} senden – ganz ohne Amtsdeutsch.`,
    44
  ).slice(0, 4);

  const displayUrl = opts.url.replace(/^https?:\/\//, "");
  const shortUrl = displayUrl.length > 46 ? `${displayUrl.slice(0, 43)}…` : displayUrl;

  const headlineSvg = headlineLines
    .map(
      (line, idx) =>
        `<text x="80" y="${218 + idx * 78}" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="64" font-weight="800" fill="#ffffff">${escapeXml(
          line
        )}</text>`
    )
    .join("");

  const introSvg = introLines
    .map(
      (line, idx) =>
        `<text x="80" y="${515 + idx * 46}" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="31" font-weight="400" fill="#3a3f4b">${escapeXml(
          line
        )}</text>`
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="105mm" height="148mm" viewBox="0 0 1050 1480">
  <defs>
    <linearGradient id="brandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${escapeXml(opts.primaryColor)}" />
      <stop offset="100%" stop-color="${escapeXml(opts.primaryDark)}" />
    </linearGradient>
  </defs>

  <!-- White DIN-A6 paper background -->
  <rect width="1050" height="1480" fill="#ffffff" />

  <!-- Top Brand Header -->
  <rect width="1050" height="430" fill="url(#brandGrad)" />
  <text x="80" y="106" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="26" font-weight="700" letter-spacing="3" fill="rgba(255,255,255,0.88)">${escapeXml(
    opts.brandName.toUpperCase()
  )}</text>
  <rect x="740" y="68" width="230" height="52" rx="14" fill="rgba(255,255,255,0.18)" />
  <text x="855" y="103" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="24" font-weight="700" fill="#ffffff">${escapeXml(
    opts.city.slice(0, 14)
  )}</text>
  ${headlineSvg}

  <!-- Body Intro -->
  ${introSvg}

  <!-- QR Callout Card -->
  <rect x="80" y="700" width="890" height="440" rx="34" fill="#faf8f4" stroke="#e4ded3" stroke-width="3" />
  <rect x="${qrOriginX}" y="${qrOriginY}" width="${qrBoxSize}" height="${qrBoxSize}" rx="20" fill="#ffffff" stroke="#e4ded3" stroke-width="2" />
  <path d="${qrPaths.join("")}" fill="${escapeXml(opts.primaryDark)}" shape-rendering="crispEdges" />

  <!-- 3-Step Instructions -->
  <text x="515" y="800" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="34" font-weight="800" fill="#16181f">Direkt vom Handy:</text>
  <text x="515" y="868" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="28" font-weight="500" fill="#3a3f4b">1. Kamera auf den Code halten</text>
  <text x="515" y="924" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="28" font-weight="500" fill="#3a3f4b">2. ${escapeXml(
    opts.city
  )} ist direkt gewählt</text>
  <text x="515" y="980" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="28" font-weight="500" fill="#3a3f4b">3. Foto anhängen &amp; absenden</text>
  <text x="515" y="1055" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="23" font-weight="600" fill="${escapeXml(
    opts.primaryColor
  )}">Optional auch komplett anonym</text>

  <!-- Display URL -->
  <text x="525" y="1215" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="24" font-weight="600" fill="#525866">${escapeXml(
    shortUrl
  )}</text>
  <text x="525" y="1265" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="24" font-weight="500" fill="#737987">${escapeXml(
    opts.recipientTitle
  )} · ${escapeXml(opts.email)}</text>

  <!-- Bottom Dark Strip -->
  <rect y="1335" width="1050" height="145" fill="#16181f" />
  <text x="80" y="1420" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="27" font-weight="600" fill="rgba(255,255,255,0.88)">100 % vertraulich · ${escapeXml(
    opts.responseSla
  )}</text>
  <text x="970" y="1420" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="30" font-weight="700" fill="#ffffff">${escapeXml(
    opts.codePrefix
  )}</text>
</svg>`;
}

export function downloadDinA6FlyerSvg(opts: FlyerExportOptions): void {
  const svg = buildDinA6FlyerSvg(opts);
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
 * via a hidden iframe (never blocked by popup blockers!).
 */
export function printDinA6FlyerPdf(opts: FlyerExportOptions): void {
  const qrSvg = generateQrSvgMarkup(opts.url, opts.primaryDark, "#ffffff");
  const displayUrl = opts.url.replace(/^https?:\/\//, "");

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
      background: linear-gradient(135deg, ${escapeXml(opts.primaryColor)} 0%, ${escapeXml(opts.primaryDark)} 100%);
      color: #ffffff;
      padding: 9mm 8mm 8.5mm;
    }
    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 7.5pt;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      opacity: 0.9;
    }
    .city-pill {
      background: rgba(255,255,255,0.2);
      padding: 1.2mm 2.8mm;
      border-radius: 2mm;
      letter-spacing: 0.04em;
    }
    h1 {
      margin: 3.5mm 0 0;
      font-size: 18pt;
      line-height: 1.12;
      font-weight: 800;
    }
    .body {
      flex: 1;
      padding: 7mm 8mm 5mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .intro {
      margin: 0;
      font-size: 9.2pt;
      line-height: 1.45;
      color: #3a3f4b;
    }
    .qr-box {
      display: flex;
      align-items: center;
      gap: 4.5mm;
      background: #faf8f4;
      border: 0.4mm solid #e4ded3;
      border-radius: 4mm;
      padding: 4mm;
    }
    .qr-frame {
      width: 34mm;
      height: 34mm;
      background: #ffffff;
      border: 0.3mm solid #e4ded3;
      border-radius: 2.5mm;
      padding: 1.5mm;
      flex-shrink: 0;
    }
    .qr-frame svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .steps {
      font-size: 8.5pt;
      line-height: 1.5;
      color: #3a3f4b;
    }
    .steps strong {
      display: block;
      font-size: 9.5pt;
      color: #16181f;
      margin-bottom: 1mm;
    }
    .steps .accent {
      margin-top: 1.5mm;
      font-size: 7.8pt;
      font-weight: 700;
      color: ${escapeXml(opts.primaryColor)};
    }
    .meta {
      text-align: center;
      font-size: 7.5pt;
      color: #6b7280;
      line-height: 1.45;
    }
    .meta .url {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-weight: 600;
      color: #374151;
      word-break: break-all;
    }
    .footer {
      background: #16181f;
      color: rgba(255,255,255,0.88);
      padding: 4.2mm 8mm;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 8pt;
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
      <div class="header-top">
        <span>${escapeXml(opts.brandName)}</span>
        <span class="city-pill">${escapeXml(opts.city)}</span>
      </div>
      <h1>Wo drückt in ${escapeXml(opts.city)} der Schuh?</h1>
    </div>
    <div class="body">
      <p class="intro">
        Schlagloch, Schulweg, Busanschluss oder eine gute Idee? Code scannen, Foto anhängen &amp; direkt an
        <strong style="color:#16181f">${escapeXml(opts.recipientTitle)}</strong> senden – ohne Amtsdeutsch.
      </p>
      <div class="qr-box">
        <div class="qr-frame">${qrSvg}</div>
        <div class="steps">
          <strong>Direkt vom Handy:</strong>
          1. Kamera draufhalten<br />
          2. ${escapeXml(opts.city)} ist direkt gewählt<br />
          3. In 30 Sek. absenden
          <div class="accent">Optional auch anonym</div>
        </div>
      </div>
      <div class="meta">
        <div class="url">${escapeXml(displayUrl)}</div>
        <div>${escapeXml(opts.recipientTitle)} · ${escapeXml(opts.email)}</div>
      </div>
    </div>
    <div class="footer">
      <span>100 % vertraulich · ${escapeXml(opts.responseSla)}</span>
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
  window.setTimeout(() => {
    win.focus();
    win.print();
    window.setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1500);
  }, 150);
}
