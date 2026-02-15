
import fs from 'fs';

const levelsPath = 'src/levels.js';
let content = fs.readFileSync(levelsPath, 'utf-8');

// Creating new simple 3x3 levels
const newLevels = [
    // 1. User requested "1,1,1" style (All 1s)
    [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1]
    ],
    // 2. Simple Rows
    [
        [1, 1, 1],
        [2, 2, 2],
        [1, 1, 1]
    ],
    // 3. Simple Pattern
    [
        [1, 2, 1],
        [2, 1, 2],
        [1, 2, 1]
    ]
];

const targetStr = "export const tutorialLevels = [";
const idx = content.indexOf(targetStr);

if (idx !== -1) {
    const insertionPoint = idx + targetStr.length;

    let levelsString = "";
    newLevels.forEach((lvl, i) => {
        levelsString += "\n    [\n";
        lvl.forEach((row, rI) => {
            levelsString += "        [\n";
            row.forEach((num, cI) => {
                // Add comma unless it's the last number in row
                // The original file format has commas after every number usually? 
                // Let's just check the view_file. Yes, commas.
                levelsString += `            ${num}${cI < row.length - 1 ? ',' : ''}\n`;
            });
            // Add comma after row closing bracket unless it's the last row? 
            // Actually, for array elements, trailing comma is fine.
            levelsString += `        ]${rI < lvl.length - 1 ? ',' : ''}\n`;
        });
        levelsString += "    ],";
    });

    // Insert the new levels string into the file content
    const newContent = content.substring(0, insertionPoint) + levelsString + content.substring(insertionPoint);
    fs.writeFileSync(levelsPath, newContent);
    console.log("Added new tutorial levels to src/levels.js");
} else {
    console.error("Could not find tutorialLevels export.");
}
