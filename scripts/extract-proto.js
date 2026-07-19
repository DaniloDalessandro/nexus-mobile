const fs = require('fs');
const zlib = require('zlib');

const fileName = process.argv[2] || './prototipo/Responder Simulado.html';
const html = fs.readFileSync(fileName, 'utf8');

// Find the manifest
const manifestMatch = html.match(/<script type="__bundler\/manifest">([\s\S]*?)<\/script>/);
const templateMatch = html.match(/<script type="__bundler\/template">([\s\S]*?)<\/script>/);

if (!manifestMatch || !templateMatch) {
  console.log('No manifest/template found');
  process.exit(1);
}

const manifest = JSON.parse(manifestMatch[1]);
const uuids = Object.keys(manifest);
console.log('Assets count:', uuids.length);

// Find JS assets
const jsAssets = uuids.filter(u => manifest[u].mime && manifest[u].mime.includes('javascript'));
console.log('JS assets:', jsAssets.length);

// Decode all JS assets and search for component code
let fullCode = '';
for (const uuid of jsAssets) {
  const entry = manifest[uuid];
  const bytes = Buffer.from(entry.data, 'base64');
  let content = '';
  if (entry.compressed) {
    try {
      content = zlib.gunzipSync(bytes).toString('utf8');
    } catch(e) {
      content = bytes.toString('utf8');
    }
  } else {
    content = bytes.toString('utf8');
  }
  fullCode += content + '\n';
}

console.log('Total JS length:', fullCode.length);

// Look for React component patterns
const patterns = ['backgroundColor', 'borderRadius', 'paddingHorizontal', 'fontWeight', 'LinearGradient', 'ScrollView', 'Pressable'];
for (const p of patterns) {
  const idx = fullCode.indexOf(p);
  if (idx >= 0) {
    console.log('\n--- Pattern:', p, '---');
    console.log(fullCode.substring(Math.max(0, idx - 100), idx + 300));
    break;
  }
}

// Write full code to file for inspection
fs.writeFileSync('./scripts/proto-extracted.js', fullCode);
console.log('\nFull code written to scripts/proto-extracted.js');
