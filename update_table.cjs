const fs = require('fs');
const content = fs.readFileSync('src/components/ThaiToTab.tsx', 'utf-8');

const regex = /(\{\/\* 3x3 Table Section \*\/\}\s+<div className="mt-4 w-full flex flex-col items-center">[\s\S]+?)(\s+<\/div>\s+<\/div>\s+<\/div>\s+<\/div>\s+<\/div>\s+<div className="grid grid-cols-1 gap-4 sm:gap-6 md:gap-8">)/;

const match = content.match(regex);
if (match) {
  let tableCode = match[1];
  
  // Replace references
  tableCode = tableCode.replace(/3x3 Table Section/g, '3x3 Table Section 2 (2 ô)');
  tableCode = tableCode.replace(/gridExtraData/g, 'gridExtraData2');
  tableCode = tableCode.replace(/setGridExtraData/g, 'setGridExtraData2');
  tableCode = tableCode.replace(/gridNumberLeftData/g, 'gridNumberLeftData2');
  tableCode = tableCode.replace(/setGridNumberLeftData/g, 'setGridNumberLeftData2');
  tableCode = tableCode.replace(/showRightTrigrams/g, 'showRightTrigrams2');
  tableCode = tableCode.replace(/setShowRightTrigrams\(!showRightTrigrams\)/g, 'setShowRightTrigrams2(!showRightTrigrams2)');
  tableCode = tableCode.replace(/aspect-\[100\/130\]/g, 'aspect-[100/80]');
  
  // Wait, there are loops mapping over `[0, 1, 2, 3]`
  tableCode = tableCode.replace(/\[0, 1, 2, 3\]\.map\(\(midIdx\)/g, '[0, 1].map((midIdx)');
  tableCode = tableCode.replace(/\[0, 1, 2, 3\]\.map\(\(sideIdx\)/g, '[0, 1].map((sideIdx)');
  
  // Wait, the grid classes like `h-1/4` should become `h-1/2`.
  tableCode = tableCode.replace(/h-1\/4/g, 'h-1/2');
  tableCode = tableCode.replace(/midIdx !== 3/g, 'midIdx !== 1');
  tableCode = tableCode.replace(/sideIdx !== 3/g, 'sideIdx !== 1');
  
  // Change labels in button
  tableCode = tableCode.replace(/cột 4 ô/g, 'cột 2 ô');

  // Strip out "handleBlackButtonClick" and "handleBlueButtonClick" buttons? Oh, those exist in the first table. It's fine to keep them if we want? The user didn't mention them. But those buttons populate the explicitCalculatedTrigrams. Wait, the black/blue buttons in the first table are specific to that UI. Let's just remove them from table 2 so it doesn't duplicate.
  tableCode = tableCode.replace(/<div className="flex gap-2">[\s\S]+?<\/div>\s+<button\s+onClick=\{\(\) => setShowRightTrigrams/, '<button onClick={() => setShowRightTrigrams');
  tableCode = tableCode.replace(/<div className="flex justify-between items-center w-full px-2 mb-2">/, '<div className="flex justify-end items-center w-full px-2 mb-4">');

  const newContent = content.replace(match[0], match[1] + "\n\n" + tableCode + match[2]);
  fs.writeFileSync('src/components/ThaiToTab.tsx', newContent);
  console.log("Success");
} else {
  console.log("No match");
}
