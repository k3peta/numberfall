
import fs from 'fs';

const levelsPath = 'src/levels.js';
const sortedPath = 'sorted_levels.json';

let content = fs.readFileSync(levelsPath, 'utf-8');
const sortedData = JSON.parse(fs.readFileSync(sortedPath, 'utf-8'));

const newEasyLevels = sortedData.easy;

// Find insertion points
const startMarker = "export const easyLevels =";
const endMarker = "export const tutorialLevels =";

const startIdx = content.indexOf(startMarker);
const endIdx = content.indexOf(endMarker);

if (startIdx !== -1 && endIdx !== -1) {
    const before = content.substring(0, startIdx);
    const after = content.substring(endIdx);

    // Construct new block
    const newBlock = `export const easyLevels = ${JSON.stringify(newEasyLevels, null, 4)};\n\n`;

    const newContent = before + newBlock + after;
    fs.writeFileSync(levelsPath, newContent);
    console.log("Updated easyLevels order based on difficulty (Solution Count Descending).");
} else {
    console.error("Could not locate easyLevels block correctly.");
    // Emergency debug
    console.log("Start marker found:", startIdx !== -1);
    console.log("End marker found:", endIdx !== -1);
}
