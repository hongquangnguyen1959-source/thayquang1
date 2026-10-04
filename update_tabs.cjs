const fs = require('fs');

let text = fs.readFileSync('src/App.tsx', 'utf8');

text = text.replace(
    /\{\s*activeTab\s*===\s*"xemNgay"\s*&&\s*\(\s*(<XemNgayTab[\s\S]*?\/>)\s*\)\s*\}/,
    '$1'
);

text = text.replace(
    /\{\s*activeTab\s*===\s*"tuVi"\s*&&\s*\(\s*(<TuViTab[\s\S]*?\/>)\s*\)\s*\}/,
    '$1'
);

text = text.replace(
    /\{\s*activeTab\s*===\s*"kyMon"\s*&&\s*\(\s*(<KyMonTab[\s\S]*?\/>)\s*\)\s*\}/,
    '$1'
);

text = text.replace(
    /\{\s*activeTab\s*===\s*"lichBatQuai"\s*&&\s*\(\s*(<React\.Fragment>)/,
    '$1'
);

text = text.replace(
    /\{\s*activeTab\s*===\s*"gieoQue"\s*&&\s*\(\s*(<React\.Fragment>)/,
    '$1'
);

text = text.replace(
    /\{\s*activeTab\s*===\s*"honNhan"\s*&&\s*\(\s*(<React\.Fragment>)/,
    '$1'
);

fs.writeFileSync('src/App.tsx', text);
console.log("Updated App.tsx successfully.")
