/* Generates a deterministic SVG avatar for demo / offline records. */

const PALETTES = [
  { bg: '#12140f', ink: '#d9ff3f', ring: '#6d7d2d' },
  { bg: '#160f13', ink: '#ff5c8a', ring: '#7e3650' },
  { bg: '#0e1517', ink: '#5fe1ff', ring: '#2c6573' },
  { bg: '#141412', ink: '#f2f1ea', ring: '#5c5e55' },
  { bg: '#151208', ink: '#ffc857', ring: '#7a612c' }
];

function hash(value) {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) {
    h = (h * 31 + value.charCodeAt(i)) % 100000;
  }
  return h;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function initials(name, fallback) {
  const source = String(name || fallback || '?').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function avatarSvg(seed, name) {
  const palette = PALETTES[hash(seed) % PALETTES.length];
  const text = escapeXml(initials(name, seed));
  const rotation = (hash(seed) % 60) - 30;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" role="img" aria-label="${text}">
  <rect width="128" height="128" fill="${palette.bg}"/>
  <g fill="none" stroke="${palette.ring}" stroke-opacity="0.28" stroke-width="1">
    <circle cx="106" cy="22" r="19"/>
    <circle cx="106" cy="22" r="30"/>
    <circle cx="106" cy="22" r="42"/>
    <circle cx="106" cy="22" r="55"/>
  </g>
  <g fill="none" stroke="${palette.ring}" stroke-opacity="0.35" stroke-width="1" transform="rotate(${rotation} 64 64)">
    <ellipse cx="64" cy="64" rx="53" ry="50"/>
    <ellipse cx="64" cy="64" rx="44" ry="46"/>
  </g>
  <text x="64" y="79" text-anchor="middle" fill="${palette.ink}"
        font-family="Helvetica, Arial, sans-serif" font-size="43" font-weight="700" letter-spacing="0">${text}</text>
</svg>`;
}

module.exports = { avatarSvg };
