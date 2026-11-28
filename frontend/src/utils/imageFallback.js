/**
 * Builds an inline SVG data-URI fallback so cards always render cleanly
 * even when external image URLs fail or the user is offline.
 */
export function buildSvgFallback(title = 'TourMate Destination', accent = '#1D4ED8') {
  const safeTitle = String(title).replace(/[<>&"']/g, '');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${accent}" />
          <stop offset="100%" stop-color="#0284C7" />
        </linearGradient>
      </defs>
      <rect width="800" height="520" fill="url(#bg)" />
      <circle cx="660" cy="110" r="64" fill="#EFF6FF" fill-opacity="0.2" />
      <path d="M0 400 L180 260 L340 370 L520 220 L800 410 L800 520 L0 520 Z" fill="#0F172A" fill-opacity="0.35" />
      <text x="48" y="455" fill="#FFFFFF" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="600">${safeTitle}</text>
      <text x="48" y="488" fill="#E0F2FE" font-family="Inter, Arial, sans-serif" font-size="16">TourMate Preview Image</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function handleImageError(event, title) {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  img.src = buildSvgFallback(title);
}
