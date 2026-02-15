
import fs from 'fs';
const appPath = 'src/App.jsx';
let app = fs.readFileSync(appPath, 'utf-8');

// Find place to insert logic. Before triggerFireworks useEffect is good.
// "useEffect(() => {" followed by "if (gameState === 'won' && !isReplaying)"
// Need to match strict string or regex.
const triggerHookStr = `    useEffect(() => {
        if (gameState === 'won' && !isReplaying) {`;

const autoHintHook = `    // Auto Hint for Easy Mode
    useEffect(() => {
        if (mode !== 'easy' || gameState !== 'playing' || isReplaying) return;
        
        // If hint is already active, don't set a new timer that might conflict or be redundant.
        // However, if we want to "refresh" it or keep it alive?
        // Let's just return if hintMove is set.
        if (hintMove) return;

        const timer = setTimeout(() => {
            // Silent solve
            const result = solve(grid, target);
            if (result && result.status === 'found' && result.move) {
                setHintMove(result.move);
                // Auto hide after 4 seconds
                setTimeout(() => setHintMove(null), 4000);
            }
        }, 10000); // 10 seconds idle

        return () => clearTimeout(timer);
    }, [grid, target, mode, gameState, isReplaying, hintMove]);

`;

if (app.includes(triggerHookStr)) {
    app = app.replace(triggerHookStr, autoHintHook + triggerHookStr);
    console.log("Auto hint logic added.");
    fs.writeFileSync(appPath, app);
} else {
    // Try simple regex search for the won fireworks effect
    const regex = /useEffect\(\(\) => \{\s*if \(gameState === 'won' && !isReplaying\) \{/;
    if (regex.test(app)) {
        app = app.replace(regex, (match) => autoHintHook + match);
        console.log("Auto hint logic added via regex.");
        fs.writeFileSync(appPath, app);
    } else {
        console.error("Could not find insertion point.");
    }
}
