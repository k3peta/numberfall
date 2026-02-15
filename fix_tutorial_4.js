
import fs from 'fs';
const levelsPath = 'src/levels.js';
let content = fs.readFileSync(levelsPath, 'utf-8');

// Try exact regex match for Tutorial 4
// [[1, 2], [2, 1]]
const regex = /\[\s*\[\s*1,\s*2\s*\],\s*\[\s*2,\s*1\s*\]\s*\]/;
const newLevel = `[
            [1, 1],
            [2, 1]
        ]`;

if (regex.test(content)) {
    content = content.replace(regex, newLevel);
    fs.writeFileSync(levelsPath, content);
    console.log("Updated Tutorial Level 4 to Solvable [[1, 1], [2, 1]].");
} else {
    // Fallback: Rewrite tutorialLevels array fully
    console.log("Could not find exact pattern via Regex. Rewriting tutorialLevels completely...");

    // We assume the order of tutorials we established
    const newTutorials = [
        [[1, 1, 1]],            // 1. 1x3
        [[1], [1], [1]],        // 2. 3x1
        [[1, 1], [1, 2]],       // 3. 2x2 (Fixed previously)
        [[1, 1], [2, 1]]        // 4. 2x2 (Fixed now)
    ];

    const startMarker = "export const tutorialLevels = [";
    const idx = content.indexOf(startMarker);

    if (idx !== -1) {
        // Since we appended tutorialLevels at the end in reconstruct_levels.js, we can replace till end.
        const newContent = content.substring(0, idx) + `export const tutorialLevels = ${JSON.stringify(newTutorials, null, 4)};`;
        fs.writeFileSync(levelsPath, newContent);
        console.log("Rewrote tutorialLevels export.");
    } else {
        console.error("Error: Could not find tutorialLevels export.");
    }
}
