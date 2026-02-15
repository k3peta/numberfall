
import fs from 'fs';

// 1. Update App.css
const cssPath = 'src/App.css';
let css = fs.readFileSync(cssPath, 'utf-8');
const hintStyle = `
.hint-highlight {
    position: absolute;
    inset: -4px;
    border: 3px solid #fbbf24;
    border-radius: 14px;
    box-shadow: 0 0 15px rgba(251, 191, 36, 0.8);
    pointer-events: none;
    z-index: 30;
    animation: hintPulse 1.5s infinite;
}

@keyframes hintPulse {
    0%, 100% {
        opacity: 0.6;
        transform: scale(1);
    }
    50% {
        opacity: 1;
        transform: scale(1.05);
    }
}
`;
if (!css.includes(".hint-highlight")) {
    fs.appendFileSync(cssPath, hintStyle);
    console.log("App.css updated with hint styles.");
}

// 2. Update App.jsx
const appPath = 'src/App.jsx';
let app = fs.readFileSync(appPath, 'utf-8');

const exactStr = "const isHighlighted = (replayHighlight && replayHighlight.r === rIndex && replayHighlight.c === cIndex) || (hintMove && hintMove.r === rIndex && hintMove.c === cIndex);";
const newLogic = `
                                const isReplayHighlight = replayHighlight && replayHighlight.r === rIndex && replayHighlight.c === cIndex;
                                const isHintHighlight = hintMove && hintMove.r === rIndex && hintMove.c === cIndex;
`;

if (app.includes(exactStr)) {
    app = app.replace(exactStr, newLogic);
    // Note: Formatting might be tricky for the div replacement if Prettier ran?
    // We look for {isHighlighted && ...}
    // Regex might be safer for rendering part

    const renderRegex = /\{isHighlighted && <div className="replay-target-highlight" \/>\}/;
    if (renderRegex.test(app)) {
        app = app.replace(renderRegex,
            `{isReplayHighlight && <div className="replay-target-highlight" />}
                                    {isHintHighlight && <div className="hint-highlight" />}`
        );
        fs.writeFileSync(appPath, app);
        console.log("App.jsx updated completely.");
    } else {
        console.error("Could not find render part.");
    }
} else {
    console.error("Could not find logic part.");
}
