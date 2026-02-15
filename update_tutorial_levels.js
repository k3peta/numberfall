
import fs from 'fs';

const levelsPath = 'src/levels.js';

// Define the levels we want in order
const tutorialLevels = [
    // 1. All 1s (User Request 1)
    [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1]
    ],
    // 2. Vertical 1s (User Request 2)
    [
        [2, 1, 2],
        [2, 1, 2],
        [2, 1, 2]
    ],
    // 3. Simple Rows (From previous addition)
    [
        [1, 1, 1],
        [2, 2, 2],
        [1, 1, 1]
    ],
    // 4. Simple Cols (From previous addition)
    [
        [1, 2, 1],
        [1, 2, 1],
        [1, 2, 1]
    ],
    // Original Tutorials (Restored from Step 1239 - 5 levels)
    [
        [1, 2, 1],
        [2, 1, 2],
        [1, 2, 1]
    ],
    [
        [2, 1, 2],
        [2, 3, 2],
        [2, 1, 2]
    ],
    [
        [2, 1, 2],
        [1, 3, 1],
        [2, 1, 2]
    ],
    [
        [2, 2, 1],
        [1, 2, 1],
        [1, 2, 2]
    ],
    [
        [1, 3, 3],
        [1, 2, 1],
        [3, 3, 1]
    ]
];

// Read existing file
let content = fs.readFileSync(levelsPath, 'utf-8');

// Find start of tutorialLevels
const startMarker = "export const tutorialLevels = [";
const startIdx = content.indexOf(startMarker);

if (startIdx !== -1) {
    // Generate new text for tutorialLevels
    let newLevelsStr = "export const tutorialLevels = [\n";

    tutorialLevels.forEach((lvl, i) => {
        newLevelsStr += "    [\n";
        lvl.forEach(row => {
            newLevelsStr += "        [\n";
            row.forEach((val, j) => {
                newLevelsStr += `            ${val}${j < row.length - 1 ? ',' : ''}\n`;
            });
            newLevelsStr += "        ],\n";
        });
        newLevelsStr += `    ]${i < tutorialLevels.length - 1 ? ',' : ''}\n`;
    });
    newLevelsStr += "];\n";

    // Reconstruct file: Keep everything BEFORE tutorialLevels, and replace everything AFTER
    const beforePart = content.substring(0, startIdx);

    const newContent = beforePart + newLevelsStr;
    fs.writeFileSync(levelsPath, newContent);
    console.log("Updated tutorialLevels with new vertical 1s level.");
} else {
    console.error("Could not find tutorialLevels export.");
}
