
import fs from 'fs';

// 1. Update App.css
const cssPath = 'src/App.css';
let css = fs.readFileSync(cssPath, 'utf-8');
const undoStyle = `
@keyframes floatUndo {
    0%, 100% { transform: translateY(0) scale(1); box-shadow: 0 0 10px rgba(248, 113, 113, 0.5); }
    50% { transform: translateY(-10px) scale(1.1); box-shadow: 0 0 20px rgba(248, 113, 113, 1); }
}

.undo-float-hint {
    animation: floatUndo 1.5s infinite ease-in-out;
    background: linear-gradient(135deg, #f87171, #ef4444) !important; /* Red warning color */
    color: white !important;
    border: 2px solid white !important;
    position: relative;
    z-index: 50;
}
`;
if (!css.includes(".undo-float-hint")) {
    fs.appendFileSync(cssPath, undoStyle);
    console.log("App.css updated.");
}

// 2. Update App.jsx
const appPath = 'src/App.jsx';
let app = fs.readFileSync(appPath, 'utf-8');

// Add State
const stateRegex = /const \[hintMove, setHintMove\] = useState\(null\);/;
const newState = `const [hintMove, setHintMove] = useState(null);
    const [showUndoHint, setShowUndoHint] = useState(false);`;
if (!app.includes("showUndoHint")) {
    app = app.replace(stateRegex, newState);
}

// Update Auto Hint Logic
// "setTimeout(() => setHintMove(null), 4000);\n            }"
const regex = /setTimeout\(\(\) => setHintMove\(null\), 4000\);\s*}/;
if (regex.test(app)) {
    app = app.replace(regex, (m) => m + ` else if (result && result.status === 'no_solution') { setShowUndoHint(true); }`);
    console.log("Auto hint logic updated via regex.");
} else {
    // Try tighter manual match if formatting differs
    const targetBlock = `setHintMove(result.move);
                // Auto hide after 4 seconds
                setTimeout(() => setHintMove(null), 4000);
            }`;
    if (app.includes(targetBlock)) {
        app = app.replace(targetBlock, targetBlock + ` else if (result && result.status === 'no_solution') { setShowUndoHint(true); }`);
        console.log("Auto hint logic updated via block match.");
    } else {
        console.error("Could not find auto hint logic.");
    }
}

// Update handleUndo to clear hint
const handleUndoStart = /const handleUndo = \(\) => \{/;
if (app.includes("const handleUndo = () => {") && !app.includes("setShowUndoHint(false);")) {
    app = app.replace(handleUndoStart, `const handleUndo = () => {
        setShowUndoHint(false);`);
}

// Update Undo Button Class
// Regex for button with onClick={handleUndo}
// Note: Previous steps might have reformatted it multiline.
const regex2 = /className="restart-btn secondary"\s+onClick=\{handleUndo\}/;
const regex3 = /className="restart-btn secondary"\s+onClick=\{handleUndo\}/m; // multiline flag? JS regex literal doesn't support 'm' flag same way? 
// In JS, .replace regex:
// We can use [\s\S]*? to match across lines if needed, or stick to \s+

if (regex2.test(app)) {
    app = app.replace(regex2, `className={\`restart-btn secondary \${showUndoHint ? 'undo-float-hint' : ''}\`}
                            onClick={handleUndo}`);
    console.log("Undo button updated.");
} else {
    // Try explicit multiline structure search
    const str = `className="restart-btn secondary"
                            onClick={handleUndo}`;
    if (app.includes(str)) {
        app = app.replace(str, `className={\`restart-btn secondary \${showUndoHint ? 'undo-float-hint' : ''}\`}
                            onClick={handleUndo}`);
        console.log("Undo button updated (exact string).");
    } else {
        // Fallback: look for just the class and handleUndo in close proximity
        // Dangerous if multiple buttons have "restart-btn secondary"
        console.error("Could not match Undo button class prop. Please check indentation.");
    }
}

// Also clear showUndoHint on reset
// Replace "setHintMove(null);" -> "setHintMove(null); setShowUndoHint(false);"
// Only if not already present
if (!app.includes("setShowUndoHint(false);")) {
    app = app.replaceAll("setHintMove(null);", "setHintMove(null);\n        setShowUndoHint(false);");
    console.log("State reset logic added.");
} else {
    // We already added it in handleUndo, so check if startLevel needs it.
    // Check startLevel specifically?
    const startLevelPos = app.indexOf("const startLevel =");
    if (startLevelPos !== -1) {
        const after = app.substring(startLevelPos);
        if (!after.includes("setShowUndoHint(false)")) {
            app = app.replaceAll("setHintMove(null);", "setHintMove(null);\n        setShowUndoHint(false);");
            console.log("State reset logic added (forced).");
        }
    }
}

fs.writeFileSync(appPath, app);
