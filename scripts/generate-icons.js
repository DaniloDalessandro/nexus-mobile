const sharp = require('sharp');
const path = require('path');

const baseRes = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res');

// Ícone completo com fundo indigo — usado para ic_launcher e icon.png
const mainSvg = `<svg width="192" height="192" viewBox="0 0 192 192" xmlns="http://www.w3.org/2000/svg">
  <rect width="192" height="192" fill="#4338ca"/>
  <g transform="translate(96, 96) scale(0.62)">
    <path d="M-150,-80 C-170,-120 -130,-180 -70,-170 C-50,-210 50,-210 70,-170 C130,-180 170,-120 150,-80 C200,-40 180,60 120,80 C100,140 20,160 -40,140 C-80,160 -140,120 -120,80 C-180,60 -200,-40 -150,-80 Z" fill="#ffffff" opacity="0.95"/>
    <circle cx="-60" cy="-30" r="10" fill="#818cf8"/>
    <circle cx="60" cy="-30" r="10" fill="#818cf8"/>
    <circle cx="-30" cy="20" r="10" fill="#818cf8"/>
    <circle cx="30" cy="20" r="10" fill="#818cf8"/>
    <circle cx="0" cy="-60" r="10" fill="#818cf8"/>
    <line x1="-60" y1="-30" x2="0" y2="-60" stroke="#818cf8" stroke-width="5" opacity="0.6"/>
    <line x1="60" y1="-30" x2="0" y2="-60" stroke="#818cf8" stroke-width="5" opacity="0.6"/>
    <line x1="-60" y1="-30" x2="-30" y2="20" stroke="#818cf8" stroke-width="5" opacity="0.6"/>
    <line x1="60" y1="-30" x2="30" y2="20" stroke="#818cf8" stroke-width="5" opacity="0.6"/>
    <line x1="-30" y1="20" x2="30" y2="20" stroke="#818cf8" stroke-width="5" opacity="0.6"/>
  </g>
</svg>`;

const svg = Buffer.from(mainSvg);

const fgSvg = `<svg width="432" height="432" viewBox="0 0 432 432" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(216, 216) scale(0.65)">
    <path d="M-150,-80 C-170,-120 -130,-180 -70,-170 C-50,-210 50,-210 70,-170 C130,-180 170,-120 150,-80 C200,-40 180,60 120,80 C100,140 20,160 -40,140 C-80,160 -140,120 -120,80 C-180,60 -200,-40 -150,-80 Z" fill="#ffffff" opacity="0.95"/>
    <circle cx="-60" cy="-30" r="8" fill="#4338ca"/>
    <circle cx="60" cy="-30" r="8" fill="#4338ca"/>
    <circle cx="-30" cy="20" r="8" fill="#4338ca"/>
    <circle cx="30" cy="20" r="8" fill="#4338ca"/>
    <circle cx="0" cy="-60" r="8" fill="#4338ca"/>
    <line x1="-60" y1="-30" x2="0" y2="-60" stroke="#4338ca" stroke-width="4" opacity="0.4"/>
    <line x1="60" y1="-30" x2="0" y2="-60" stroke="#4338ca" stroke-width="4" opacity="0.4"/>
    <line x1="-60" y1="-30" x2="-30" y2="20" stroke="#4338ca" stroke-width="4" opacity="0.4"/>
    <line x1="60" y1="-30" x2="30" y2="20" stroke="#4338ca" stroke-width="4" opacity="0.4"/>
    <line x1="-30" y1="20" x2="30" y2="20" stroke="#4338ca" stroke-width="4" opacity="0.4"/>
  </g>
</svg>`;

async function gen() {
  const sizes = [
    { dir: 'mipmap-mdpi', size: 48 },
    { dir: 'mipmap-hdpi', size: 72 },
    { dir: 'mipmap-xhdpi', size: 96 },
    { dir: 'mipmap-xxhdpi', size: 144 },
    { dir: 'mipmap-xxxhdpi', size: 192 },
  ];

  for (const s of sizes) {
    const out = path.join(baseRes, s.dir, 'ic_launcher.webp');
    await sharp(svg).resize(s.size, s.size).webp().toFile(out);
    await sharp(svg).resize(s.size, s.size).webp().toFile(path.join(baseRes, s.dir, 'ic_launcher_round.webp'));
    console.log('Generated:', s.dir, s.size + 'px');
  }

  const fgSizes = [
    { dir: 'mipmap-mdpi', size: 108 },
    { dir: 'mipmap-hdpi', size: 162 },
    { dir: 'mipmap-xhdpi', size: 216 },
    { dir: 'mipmap-xxhdpi', size: 324 },
    { dir: 'mipmap-xxxhdpi', size: 432 },
  ];

  for (const s of fgSizes) {
    const out = path.join(baseRes, s.dir, 'ic_launcher_foreground.webp');
    await sharp(Buffer.from(fgSvg)).resize(s.size, s.size).webp().toFile(out);
    console.log('Generated foreground:', s.dir, s.size + 'px');
  }

  await sharp(svg).resize(1024, 1024).png().toFile(path.join(__dirname, '..', 'assets', 'images', 'icon.png'));
  console.log('Generated: assets/images/icon.png');

  await sharp(Buffer.from(fgSvg)).resize(1024, 1024).png().toFile(path.join(__dirname, '..', 'assets', 'images', 'adaptive-icon.png'));
  console.log('Generated: assets/images/adaptive-icon.png');

  console.log('All icons generated!');
}

gen().catch(e => { console.error(e); process.exit(1); });
