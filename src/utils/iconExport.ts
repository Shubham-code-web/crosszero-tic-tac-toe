const APP_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#131926"/>
      <stop offset="100%" stop-color="#0B0E16"/>
    </linearGradient>
    <linearGradient id="xGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38BDF8"/>
      <stop offset="100%" stop-color="#22D3EE"/>
    </linearGradient>
    <linearGradient id="oGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FB923C"/>
      <stop offset="100%" stop-color="#F97316"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <rect x="10" y="10" width="492" height="492" rx="102" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="4"/>
  <circle cx="256" cy="256" r="136" fill="none" stroke="url(#oGrad)" stroke-width="40" stroke-linecap="round"/>
  <line x1="148" y1="148" x2="364" y2="364" stroke="#0E1218" stroke-width="72" stroke-linecap="round"/>
  <line x1="148" y1="148" x2="364" y2="364" stroke="url(#xGrad)" stroke-width="40" stroke-linecap="round"/>
  <path d="M 352 352 A 136 136 0 0 1 160 352" fill="none" stroke="#0E1218" stroke-width="64" stroke-linecap="round"/>
  <path d="M 352 352 A 136 136 0 0 1 160 352" fill="none" stroke="url(#oGrad)" stroke-width="40" stroke-linecap="round"/>
  <line x1="364" y1="148" x2="148" y2="364" stroke="#0E1218" stroke-width="68" stroke-linecap="round"/>
  <line x1="364" y1="148" x2="148" y2="364" stroke="url(#xGrad)" stroke-width="40" stroke-linecap="round"/>
</svg>`;

function triggerDownload(href: string, filename: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function downloadSvgIcon(): void {
  const blob = new Blob([APP_ICON_SVG], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, 'crosszero-icon.svg');
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadPngIcon512(): Promise<void> {
  return new Promise((resolve) => {
    const blob = new Blob([APP_ICON_SVG], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, 512, 512);
        const pngUrl = canvas.toDataURL('image/png');
        triggerDownload(pngUrl, 'crosszero-icon-512.png');
      }
      URL.revokeObjectURL(url);
      resolve();
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve();
    };
    img.src = url;
  });
}
