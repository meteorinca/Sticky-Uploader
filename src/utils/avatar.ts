/**
 * Pure offline SVG avatar generator.
 * Eliminates 3rd-party API dependencies (e.g. Dicebear) to prevent AdBlock ERR_BLOCKED_BY_CLIENT errors.
 */

const PALETTES = [
  { bg: '#4f46e5', text: '#ffffff' }, // Indigo
  { bg: '#0284c7', text: '#ffffff' }, // Sky
  { bg: '#059669', text: '#ffffff' }, // Emerald
  { bg: '#d97706', text: '#ffffff' }, // Amber
  { bg: '#db2777', text: '#ffffff' }, // Pink
  { bg: '#7c3aed', text: '#ffffff' }, // Violet
  { bg: '#ea580c', text: '#ffffff' }, // Orange
  { bg: '#475569', text: '#ffffff' }, // Slate
];

export function generateAvatar(nameOrEmail: string): string {
  const cleanName = (nameOrEmail || 'User').trim();
  
  // Extract 1-2 letter initials
  const parts = cleanName.replace(/@.*/, '').split(/[\s._-]+/);
  const initials = parts.length > 1
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : cleanName.slice(0, 2).toUpperCase();

  // Deterministic color selection based on name hash
  let hash = 0;
  for (let i = 0; i < cleanName.length; i++) {
    hash = cleanName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const palette = PALETTES[Math.abs(hash) % PALETTES.length];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="50" fill="${palette.bg}" />
  <text x="50" y="54" dominant-baseline="middle" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="38" font-weight="700" fill="${palette.text}" letter-spacing="1">${initials}</text>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function generateSampleIllustration(title: string, subtitle = 'Sticky Attachment'): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4338ca" />
      <stop offset="100%" stop-color="#6366f1" />
    </linearGradient>
  </defs>
  <rect width="600" height="400" rx="16" fill="url(#g)" />
  <circle cx="500" cy="80" r="140" fill="white" opacity="0.06" />
  <circle cx="80" cy="340" r="100" fill="white" opacity="0.06" />
  <text x="50" y="190" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="28" font-weight="700" fill="#ffffff">${title}</text>
  <text x="50" y="230" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="500" fill="#cbd5e1">${subtitle}</text>
</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
