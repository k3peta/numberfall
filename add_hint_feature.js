
import fs from 'fs';
const appPath = 'src/App.jsx';
let content = fs.readFileSync(appPath, 'utf-8');

// 1. Import solver
const importMarker = "import { hardLevels, easyLevels, tutorialLevels } from './levels.js'";
if (!content.includes("import { solve }")) {
    content = content.replace(
        importMarker,
        importMarker + "\nimport { solve } from './solver.js'"
    );
}

// 2. Add hintMove state
const stateBlockRegex = /const \[popEffects, setPopEffects\] = useState\(\{ grid: \[\] \}\);/;
if (!content.includes("[hintMove, setHintMove]")) {
    const newState = `const [popEffects, setPopEffects] = useState({ grid: [] });
    const [hintMove, setHintMove] = useState(null);`;
    content = content.replace(stateBlockRegex, newState);
}

// 3. getHint function
const handleUndoRegex = /const handleUndo = \(\) => \{/;
if (!content.includes("const getHint =")) {
    const hintFunc = `    const getHint = () => {
        setHintMove(null);
        // Solver is synchronous
        const move = solve(grid, target);
        if (move) {
            setHintMove(move);
            // Auto hide after 3 seconds
            setTimeout(() => setHintMove(null), 3000);
        } else {
            alert("No hint found.");
        }
    };

    `;
    content = content.replace(handleUndoRegex, hintFunc + "const handleUndo = () => {");
}

// 4. Add Hint Button
// In game-controls
// Be careful with regex since we might have edited this area? No, App.jsx seems stable.
const controlsRegex = /<div className="game-controls">\s*\{!isReplaying && \(/;
if (!content.includes("title=\"Show Hint\"")) {
    const newControls = `<div className="game-controls">
                {!isReplaying && mode !== 'tutorial' && (
                    <button className="restart-btn secondary" onClick={getHint} title="Show Hint">
                        💡
                    </button>
                )}
                {!isReplaying && (`;
    content = content.replace(controlsRegex, newControls);
}

// 5. Render Hint Highlight
const highLightRegex = /const isHighlighted = replayHighlight && replayHighlight\.r === rIndex && replayHighlight\.c === cIndex;/;
if (content.includes("replayHighlight.r === rIndex")) {
    const newHighlight = `const isHighlighted = (replayHighlight && replayHighlight.r === rIndex && replayHighlight.c === cIndex) || (hintMove && hintMove.r === rIndex && hintMove.c === cIndex);`;
    content = content.replace(highLightRegex, newHighlight);
}

// 6. Clear hint on manual move
const cellClickStart = /const handleCellClick = \(r, c, isReplayExec = false\) => \{/;
if (!content.includes("if (!isReplayExec) setHintMove(null);")) {
    content = content.replace(cellClickStart, `const handleCellClick = (r, c, isReplayExec = false) => {
        if (!isReplayExec) setHintMove(null);`);
}

// Also in startLevel/startReplay to clear hint?
// Ideally yes, but setHintMove(null) on start checks?
// startLevel clears everything.
// But hintMove state reset is not in startLevel yet.
// Let's add it.

const startLevelRegex = /setReplayHighlight\(null\);/;
// There are multiple occurrences?
// In startLevel:
// setIsReplaying(false);
// setReplayHighlight(null);
// We can piggyback.
content = content.replaceAll("setReplayHighlight(null);", "setReplayHighlight(null);\n        setHintMove(null);");


fs.writeFileSync(appPath, content);
console.log("Hint feature added to App.jsx");
