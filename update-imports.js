const fs = require('fs');
let content = fs.readFileSync('assets/index.js', 'utf8');
const files = fs.readdirSync('assets/image');
const webpFiles = new Set(files.filter(f => f.endsWith('.webp')).map(f => f.replace('.webp', '')));
let updated = content.replace(/from\s+['"](.*)\.(png|jpg|jpeg)['"]/g, (match, name, ext) => {
  const base = name.replace('./image/', '');
  if (webpFiles.has(base)) {
    return `from '${name}.webp'`;
  }
  return match;
});
fs.writeFileSync('assets/index.js', updated);
