
import fs from 'fs';
const appPath = 'src/App.jsx';
let app = fs.readFileSync(appPath, 'utf-8');

// 1. Update getHint
const getHintBlockRegex = /const getHint = \(\) => \{[\s\S]*?\n    \};/;
const newGetHint = `const getHint = () => {
        setHintMove(null);
        const result = solve(grid, target);
        
        if (result && result.status === 'found' && result.move) {
            setHintMove(result.move);
            setTimeout(() => setHintMove(null), 3000);
        } else if (result && result.status === 'no_solution') {
            alert("詰み (No moves left!)");
        } else if (result && result.status === 'timeout') {
            alert("計算時間が足りませんでした (Timeout)");
        } else {
            alert("No hint found.");
        }
    };`;

if (getHintBlockRegex.test(app)) {
    app = app.replace(getHintBlockRegex, newGetHint);
    console.log("Updated getHint logic.");
} else {
    console.error("Could not match getHint block.");
    // Fallback: search for unique substring
    const oldHintPart = `alert("No hint found.");`;
    if (app.includes(oldHintPart)) {
        // We really want to replace the whole function body.
        // Try locating 'const getHint = () => {' and closing brace
        const start = app.indexOf("const getHint = () => {");
        if (start !== -1) {
            const end = app.indexOf("};", start);
            // Verify inside body contains 'solve'
            if (end !== -1 && app.substring(start, end).includes("solve(")) {
                app = app.substring(0, start) + newGetHint + app.substring(end + 2); // +2 for };
                console.log("Updated getHint logic via index.");
            }
        }
    }
}

// 2. Update render logic for Highlight
// Replace line defining isHighlighted
const defineHighlight = "const isHighlighted = (replayHighlight && replayHighlight.r === rIndex && replayHighlight.c === cIndex) || (hintMove && hintMove.r === rIndex && hintMove.c === cIndex);";
const newDefine = `const isReplayHighlight = replayHighlight && replayHighlight.r === rIndex && replayHighlight.c === cIndex;
                            const isHintHighlight = hintMove && hintMove.r === rIndex && hintMove.c === cIndex;`;

if (app.includes(defineHighlight)) {
    app = app.replace(defineHighlight, newDefine);
}

// Replace rendering div
// {isHighlighted && <div className="replay-target-highlight"></div>}
const renderDiv = '{isHighlighted && <div className="replay-target-highlight"></div>}';
const newRender = `{isReplayHighlight && <div className="replay-target-highlight"></div>}
                                    {isHintHighlight && <div className="hint-highlight"></div>}`;

if (app.includes(renderDiv)) {
    app = app.replace(renderDiv, newRender);
    console.log("Updated highlight rendering.");
} else {
    console.error("Could not find render div string.");
}

fs.writeFileSync(appPath, app);
