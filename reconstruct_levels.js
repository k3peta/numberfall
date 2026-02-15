
import fs from 'fs';

const levelsPath = 'src/levels.js';
let content = fs.readFileSync(levelsPath, 'utf-8');

// Define new Tutorial Levels (1x3, 3x1, 2x2)
const newTutorials = [
    // 1x3 (1 row, 3 cols) - "1,1,1" in one row
    [
        [1, 1, 1]
    ],
    // 3x1 (3 rows, 1 col) - "1, 1, 1" vertical
    [
        [1],
        [1],
        [1]
    ],
    // 2x2 All 1s
    [
        [1, 1],
        [1, 1]
    ],
    // 2x2 Pattern
    [
        [1, 2],
        [2, 1]
    ]
];

// Define Easy Levels (3x3) - Including what we previously added as "Tutorial"
const easyLevels = [
    // All 1s (3x3)
    [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1]
    ],
    // Vertical 1s (3x3)
    [
        [2, 1, 2],
        [2, 1, 2],
        [2, 1, 2]
    ],
    // Simple Rows
    [
        [1, 1, 1],
        [2, 2, 2],
        [1, 1, 1]
    ],
    // Simple Cols
    [
        [1, 2, 1],
        [1, 2, 1],
        [1, 2, 1]
    ],
    // Original 5 Tutorials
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

// 1. Rename 'export const levels' (5x5) to 'export const hardLevels'
// Make sure to match exactly what's in the file.
// Ideally usage of Regex is safer if whitespace differs.
content = content.replace(/export const levels\s*=\s*\[/, "export const hardLevels = [");

// 2. Remove 'export const tutorialLevels = ...' block entirely
const tutStartRegex = /export const tutorialLevels\s*=\s*\[/;
const match = tutStartRegex.exec(content);

if (match) {
    // Truncate from there
    content = content.substring(0, match.index);
}

// 3. Append new definitions
content += `
export const easyLevels = ${JSON.stringify(easyLevels, null, 4)};

export const tutorialLevels = ${JSON.stringify(newTutorials, null, 4)};
`;

fs.writeFileSync(levelsPath, content);
console.log("Reconstructed levels.js with Hard, Easy, Tutorial structure.");
