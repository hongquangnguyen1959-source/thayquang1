const fs = require('fs');
const content = fs.readFileSync('src/components/Compass24.tsx', 'utf8');

const startIdx = content.indexOf('<div className="mt-12 w-full flex flex-col items-center">');
const endIdx = content.indexOf('        </>\n        )}', startIdx);

if (startIdx === -1 || endIdx === -1) {
  console.log("Could not find boundaries");
  process.exit(1);
}

const newContent = content.substring(0, startIdx) + content.substring(endIdx);
fs.writeFileSync('src/components/Compass24.tsx', newContent);
console.log("Done");
