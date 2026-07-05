const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('File does not exist at:', envPath);
  process.exit(1);
}

const content = fs.readFileSync(envPath, 'utf8');
console.log('Raw File Length:', content.length);
console.log('First 10 character codes:', Array.from(content.substring(0, 20)).map(c => c.charCodeAt(0)));
console.log('Raw Lines:');
content.split(/\r?\n/).forEach((line, i) => {
  console.log(`Line ${i + 1}: [${line}] (Length: ${line.length})`);
});
