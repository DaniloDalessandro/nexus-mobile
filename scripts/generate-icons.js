/**
 * Script para gerar ícones e splash screen premium do NexusAI.
 *
 * Requer: npm install --save-dev sharp
 * Uso:   node scripts/generate-icons.js
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'assets', 'images');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

// ─── Cores ───────────────────────────────────────────────
const C = {
  bg: '#0f0f23',
  bgGrad1: '#1a1040',
  bgGrad2: '#0f0f23',
  accent: '#6366f1',
  accentLight: '#818cf8',
  accentGlow: '#a5b4fc',
  white: '#ffffff',
  white08: 'rgba(255,255,255,0.08)',
};

// ─── SVG do ícone (neurônio estilizado) ─────────────────
function brainSvg(size) {
  const s = size;
  const cx = s / 2;
  const cy = s / 2;
  const r = s * 0.35;
  const strokeW = s * 0.04;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${C.accent}"/>
        <stop offset="100%" stop-color="${C.accentLight}"/>
      </linearGradient>
      <filter id="glow">
        <feGaussianBlur stdDeviation="${s * 0.03}" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <circle cx="${cx}" cy="${cy}" r="${r * 1.3}" fill="none" stroke="${C.white08}" stroke-width="${strokeW}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 1.1}" fill="none" stroke="${C.accent}" stroke-width="${strokeW * 0.7}" opacity="0.4"/>
    <g filter="url(#glow)">
      <!-- Corpo central -->
      <circle cx="${cx}" cy="${cy}" r="${r * 0.55}" fill="url(#g)" opacity="0.9"/>
      <!-- Hemisfério esquerdo -->
      <path d="M ${cx - r * 0.15} ${cy - r * 0.1} Q ${cx - r * 0.5} ${cy - r * 0.3} ${cx - r * 0.35} ${cy} Q ${cx - r * 0.5} ${cy + r * 0.3} ${cx - r * 0.15} ${cy + r * 0.1}"
            fill="none" stroke="url(#g)" stroke-width="${strokeW * 1.2}" stroke-linecap="round"/>
      <!-- Hemisfério direito -->
      <path d="M ${cx + r * 0.15} ${cy - r * 0.1} Q ${cx + r * 0.5} ${cy - r * 0.3} ${cx + r * 0.35} ${cy} Q ${cx + r * 0.5} ${cy + r * 0.3} ${cx + r * 0.15} ${cy + r * 0.1}"
            fill="none" stroke="url(#g)" stroke-width="${strokeW * 1.2}" stroke-linecap="round"/>
      <!-- Conexões neurais (linhas) -->
      <line x1="${cx - r * 0.6}" y1="${cy - r * 0.5}" x2="${cx - r * 0.2}" y2="${cy - r * 0.2}" stroke="${C.accentLight}" stroke-width="${strokeW * 0.6}" opacity="0.6"/>
      <line x1="${cx + r * 0.6}" y1="${cy - r * 0.5}" x2="${cx + r * 0.2}" y2="${cy - r * 0.2}" stroke="${C.accentLight}" stroke-width="${strokeW * 0.6}" opacity="0.6"/>
      <line x1="${cx - r * 0.7}" y1="${cy + r * 0.4}" x2="${cx - r * 0.25}" y2="${cy + r * 0.15}" stroke="${C.accentLight}" stroke-width="${strokeW * 0.6}" opacity="0.5"/>
      <line x1="${cx + r * 0.7}" y1="${cy + r * 0.4}" x2="${cx + r * 0.25}" y2="${cy + r * 0.15}" stroke="${C.accentLight}" stroke-width="${strokeW * 0.6}" opacity="0.5"/>
      <line x1="${cx}" y1="${cy - r * 0.7}" x2="${cx}" y2="${cy - r * 0.35}" stroke="${C.accentLight}" stroke-width="${strokeW * 0.6}" opacity="0.5"/>
      <!-- Pontos (sinapses) -->
      <circle cx="${cx - r * 0.6}" cy="${cy - r * 0.5}" r="${strokeW * 0.9}" fill="${C.accentGlow}" opacity="0.8"/>
      <circle cx="${cx + r * 0.6}" cy="${cy - r * 0.5}" r="${strokeW * 0.9}" fill="${C.accentGlow}" opacity="0.8"/>
      <circle cx="${cx - r * 0.7}" cy="${cy + r * 0.4}" r="${strokeW * 0.9}" fill="${C.accentGlow}" opacity="0.7"/>
      <circle cx="${cx + r * 0.7}" cy="${cy + r * 0.4}" r="${strokeW * 0.9}" fill="${C.accentGlow}" opacity="0.7"/>
      <circle cx="${cx}" cy="${cy - r * 0.7}" r="${strokeW * 0.9}" fill="${C.accentGlow}" opacity="0.7"/>
    </g>
  </svg>`;
}

// ─── SVG da Splash ──────────────────────────────────────
function splashSvg(size) {
  const s = size;
  const cx = s / 2;
  const cy = s * 0.35;
  const iconR = s * 0.12;
  const strokeW = s * 0.015;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
    <defs>
      <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${C.bgGrad1}"/>
        <stop offset="100%" stop-color="${C.bgGrad2}"/>
      </linearGradient>
      <linearGradient id="iconG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${C.accent}"/>
        <stop offset="100%" stop-color="${C.accentLight}"/>
      </linearGradient>
      <filter id="glow">
        <feGaussianBlur stdDeviation="${s * 0.02}" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <rect width="${s}" height="${s}" fill="url(#bgGrad)"/>

    <!-- Círculos decorativos de fundo -->
    <circle cx="${cx * 0.2}" cy="${cy * 0.5}" r="${s * 0.25}" fill="${C.accent}" opacity="0.04"/>
    <circle cx="${cx * 1.7}" cy="${cy * 1.5}" r="${s * 0.3}" fill="${C.accentLight}" opacity="0.04"/>
    <circle cx="${cx}" cy="${cy + s * 0.4}" r="${s * 0.2}" fill="${C.accent}" opacity="0.03"/>

    <!-- Grade sutil -->
    <g opacity="0.04" stroke="${C.white}" stroke-width="0.5">
      ${Array.from({ length: 10 }, (_, i) => `<line x1="0" y1="${s * 0.1 * i}" x2="${s}" y2="${s * 0.1 * i}"/>`).join('\n')}
      ${Array.from({ length: 8 }, (_, i) => `<line x1="${s * 0.125 * i}" y1="0" x2="${s * 0.125 * i}" y2="${s}"/>`).join('\n')}
    </g>

    <g filter="url(#glow)">
      <!-- Círculos orbitais -->
      <circle cx="${cx}" cy="${cy}" r="${iconR * 1.4}" fill="none" stroke="${C.white}" stroke-width="${strokeW * 0.4}" opacity="0.06"/>
      <circle cx="${cx}" cy="${cy}" r="${iconR * 1.2}" fill="none" stroke="${C.accent}" stroke-width="${strokeW * 0.5}" opacity="0.15"/>

      <!-- Corpo central do ícone -->
      <circle cx="${cx}" cy="${cy}" r="${iconR * 0.7}" fill="url(#iconG)" opacity="0.95"/>

      <!-- Hemisférios -->
      <path d="M ${cx - iconR * 0.2} ${cy - iconR * 0.1} Q ${cx - iconR * 0.6} ${cy - iconR * 0.35} ${cx - iconR * 0.4} ${cy} Q ${cx - iconR * 0.6} ${cy + iconR * 0.35} ${cx - iconR * 0.2} ${cy + iconR * 0.1}"
            fill="none" stroke="url(#iconG)" stroke-width="${strokeW}" stroke-linecap="round"/>
      <path d="M ${cx + iconR * 0.2} ${cy - iconR * 0.1} Q ${cx + iconR * 0.6} ${cy - iconR * 0.35} ${cx + iconR * 0.4} ${cy} Q ${cx + iconR * 0.6} ${cy + iconR * 0.35} ${cx + iconR * 0.2} ${cy + iconR * 0.1}"
            fill="none" stroke="url(#iconG)" stroke-width="${strokeW}" stroke-linecap="round"/>

      <!-- Conexões neurais -->
      ${[
        [cx - iconR * 0.8, cy - iconR * 0.7, cx - iconR * 0.25, cy - iconR * 0.2],
        [cx + iconR * 0.8, cy - iconR * 0.7, cx + iconR * 0.25, cy - iconR * 0.2],
        [cx - iconR * 0.9, cy + iconR * 0.55, cx - iconR * 0.3, cy + iconR * 0.2],
        [cx + iconR * 0.9, cy + iconR * 0.55, cx + iconR * 0.3, cy + iconR * 0.2],
        [cx, cy - iconR * 0.95, cx, cy - iconR * 0.45],
      ].map(([x1, y1, x2, y2]) =>
        `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.accentLight}" stroke-width="${strokeW * 0.5}" opacity="0.5"/>`
      ).join('\n')}

      <!-- Pontos sinápticos -->
      ${[
        [cx - iconR * 0.8, cy - iconR * 0.7],
        [cx + iconR * 0.8, cy - iconR * 0.7],
        [cx - iconR * 0.9, cy + iconR * 0.55],
        [cx + iconR * 0.9, cy + iconR * 0.55],
        [cx, cy - iconR * 0.95],
      ].map(([px, py]) =>
        `<circle cx="${px}" cy="${py}" r="${strokeW * 0.8}" fill="${C.accentGlow}" opacity="0.7"/>`
      ).join('\n')}
    </g>

    <!-- Nome do app -->
    <text x="${cx}" y="${cy + iconR * 2.1}" text-anchor="middle" font-family="sans-serif"
          font-weight="700" font-size="${s * 0.07}" fill="${C.white}" letter-spacing="2">NexusAI</text>
  </svg>`;
}

// ─── Adaptive Icon (Android foreground) ─────────────────
function adaptiveSvg(size) {
  const s = size;
  const cx = s / 2;
  const cy = s / 2;
  const r = s * 0.28;
  const strokeW = s * 0.03;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${C.accent}"/>
        <stop offset="100%" stop-color="${C.accentLight}"/>
      </linearGradient>
      <filter id="glow">
        <feGaussianBlur stdDeviation="${s * 0.02}" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <g filter="url(#glow)">
      <circle cx="${cx}" cy="${cy}" r="${r * 1.25}" fill="none" stroke="${C.white08}" stroke-width="${strokeW}"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 1.05}" fill="none" stroke="${C.accent}" stroke-width="${strokeW * 0.5}" opacity="0.3"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.5}" fill="url(#g)"/>
      <path d="M ${cx - r * 0.12} ${cy - r * 0.08} Q ${cx - r * 0.45} ${cy - r * 0.2} ${cx - r * 0.3} ${cy} Q ${cx - r * 0.45} ${cy + r * 0.2} ${cx - r * 0.12} ${cy + r * 0.08}"
            fill="none" stroke="url(#g)" stroke-width="${strokeW}" stroke-linecap="round"/>
      <path d="M ${cx + r * 0.12} ${cy - r * 0.08} Q ${cx + r * 0.45} ${cy - r * 0.2} ${cx + r * 0.3} ${cy} Q ${cx + r * 0.45} ${cy + r * 0.2} ${cx + r * 0.12} ${cy + r * 0.08}"
            fill="none" stroke="url(#g)" stroke-width="${strokeW}" stroke-linecap="round"/>
    </g>
  </svg>`;
}

async function generate() {
  console.log('🎨 Gerando ícones premium NexusAI...\n');

  // Icon (1024x1024)
  console.log('  → icon.png (1024x1024)');
  await sharp(Buffer.from(brainSvg(1024))).png().toFile(path.join(OUT, 'icon.png'));

  // Splash (2048x2048)
  console.log('  → splash.png (2048x2048)');
  await sharp(Buffer.from(splashSvg(2048))).png().toFile(path.join(OUT, 'splash.png'));

  // Adaptive icon (1024x1024)
  console.log('  → adaptive-icon.png (1024x1024)');
  await sharp(Buffer.from(adaptiveSvg(1024))).png().toFile(path.join(OUT, 'adaptive-icon.png'));

  console.log('\n✅ Ícones gerados com sucesso em assets/images/');
  console.log('   - icon.png (1024x1024)');
  console.log('   - splash.png (2048x2048)');
  console.log('   - adaptive-icon.png (1024x1024)\n');
}

generate().catch((err) => {
  console.error('❌ Erro ao gerar ícones:', err.message);
  process.exit(1);
});
