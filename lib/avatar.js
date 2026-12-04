/* Generates a deterministic SVG avatar for demo / offline records. */

const PALETTES = [
  { bg: '#e5ddcb', ink: '#1b3829', ring: '#5d7a50' },
  { bg: '#eee2d3', ink: '#4a2a18', ring: '#ac4f2b' },
  { bg: '#e2e2d4', ink: '#243a2b', ring: '#7d8c73' },
  { bg: '#e8e0cf', ink: '#2c3a44', ring: '#4d7085' },
  { bg: '#ece4d3', ink: '#4a3a17', ring: '#a8893f' }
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
        font-family="Georgia, 'Times New Roman', serif" font-size="43" letter-spacing="1">${text}</text>
</svg>`;
}

module.exports = { avatarSvg };
