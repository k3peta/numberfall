
import fs from 'fs';
const appPath = 'src/App.jsx';
let content = fs.readFileSync(appPath, 'utf-8');

// --- 1. Imports ---
content = content.replace(
    /import { levels as mainLevels, tutorialLevels } from '\.\/levels\.js'/,
    "import { hardLevels, easyLevels, tutorialLevels } from './levels.js'"
);

// --- 2. State definitions ---
const oldStateBlock = `    const [mode, setMode] = useState('main');
    const [grid, setGrid] = useState([]);
    const [target, setTarget] = useState(1);
    const [gameState, setGameState] = useState('menu');
    const [currentLevel, setCurrentLevel] = useState(1);
    const [maxClearedMain, setMaxClearedMain] = useState(0);
    const [maxClearedTutorial, setMaxClearedTutorial] = useState(0);`;

const newStateBlock = `    const [mode, setMode] = useState('tutorial'); // Default: tutorial
    const [grid, setGrid] = useState([]);
    const [target, setTarget] = useState(1);
    const [gameState, setGameState] = useState('menu');
    const [currentLevel, setCurrentLevel] = useState(1);

    // Progress
    const [maxClearedHard, setMaxClearedHard] = useState(0);
    const [maxClearedEasy, setMaxClearedEasy] = useState(0); 
    const [maxClearedTutorial, setMaxClearedTutorial] = useState(0);`;

// Only replace if exact match found (it should)
if (content.includes("const [mode, setMode] = useState('main');")) {
    content = content.replace(oldStateBlock, newStateBlock);
} else {
    // Fallback if formatting differs slightly
    content = content.replace("const [mode, setMode] = useState('main');", "const [mode, setMode] = useState('tutorial');");
    content = content.replace("const [maxClearedMain, setMaxClearedMain] = useState(0);", "const [maxClearedHard, setMaxClearedHard] = useState(0);");
    content = content.replace("const [maxClearedTutorial, setMaxClearedTutorial] = useState(0);", "const [maxClearedEasy, setMaxClearedEasy] = useState(0);\n    const [maxClearedTutorial, setMaxClearedTutorial] = useState(0);");
}

const oldSolState = `    const [solutionsMain, setSolutionsMain] = useState({});
    const [solutionsTutorial, setSolutionsTutorial] = useState({});`;

const newSolState = `    const [solutionsHard, setSolutionsHard] = useState({});
    const [solutionsEasy, setSolutionsEasy] = useState({});
    const [solutionsTutorial, setSolutionsTutorial] = useState({});`;

if (content.includes(oldSolState)) {
    content = content.replace(oldSolState, newSolState);
} else {
    content = content.replace("const [solutionsMain, setSolutionsMain] = useState({});", "const [solutionsHard, setSolutionsHard] = useState({});");
    content = content.replace("const [solutionsTutorial, setSolutionsTutorial] = useState({});", "const [solutionsEasy, setSolutionsEasy] = useState({});\n    const [solutionsTutorial, setSolutionsTutorial] = useState({});");
}

// --- 3. GridSize & ActiveLevels ---
content = content.replace(
    /const gridSize = mode === 'tutorial' \? 3 : 5;/,
    ""
);
content = content.replace(
    /const activeLevels = mode === 'tutorial' \? tutorialLevels : mainLevels;/,
    "const activeLevels = mode === 'hard' ? hardLevels : (mode === 'easy' ? easyLevels : tutorialLevels);"
);

// --- 4. useEffect (Init) ---
const useEffectRegex = /useEffect\(\(\) => \{[\s\S]*?\}, \[gridSize\]\);/;
const newUseEffect = `useEffect(() => {
        // Load Hard (Main)
        const savedHard = localStorage.getItem('numfall_progress_hard') || localStorage.getItem('numfall_progress_main');
        if (savedHard) setMaxClearedHard(parseInt(savedHard, 10));
        
        // Load Easy (Old Tutorial)
        const savedEasy = localStorage.getItem('numfall_progress_easy') || localStorage.getItem('numfall_progress_tutorial');
        if (savedEasy) setMaxClearedEasy(parseInt(savedEasy, 10));
        
        // Load Tutorial
        const savedTut = localStorage.getItem('numfall_progress_new_tutorial');
        if (savedTut) setMaxClearedTutorial(parseInt(savedTut, 10));

        // Solutions
        const solHard = localStorage.getItem('numfall_solutions_hard') || localStorage.getItem('numfall_solutions_main');
        if (solHard) { try { setSolutionsHard(JSON.parse(solHard)); } catch (e) { } }
        
        const solEasy = localStorage.getItem('numfall_solutions_easy') || localStorage.getItem('numfall_solutions_tutorial');
        if (solEasy) { try { setSolutionsEasy(JSON.parse(solEasy)); } catch (e) { } }
        
        const solTut = localStorage.getItem('numfall_solutions_new_tutorial');
        if (solTut) { try { setSolutionsTutorial(JSON.parse(solTut)); } catch (e) { } }

        audioRef.current = new Audio('/bgm.mp3');
        audioRef.current.loop = true;
        audioRef.current.volume = 0.5;

        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, []);`;
content = content.replace(useEffectRegex, newUseEffect);

// --- 5. Logic Replacements ---

// saveSolution
content = content.replace(
    /if \(mode === 'main'\) \{\s*const newSols = \{ \.\.\.solutionsMain, \[level\]: minimalMoves \};\s*setSolutionsMain\(newSols\);\s*localStorage\.setItem\('numfall_solutions_main', JSON\.stringify\(newSols\)\);\s*\} else \{\s*const newSols = \{ \.\.\.solutionsTutorial, \[level\]: minimalMoves \};\s*setSolutionsTutorial\(newSols\);\s*localStorage\.setItem\('numfall_solutions_tutorial', JSON\.stringify\(newSols\)\);\s*\}/,
    `if (mode === 'hard') {
            const newSols = { ...solutionsHard, [level]: minimalMoves };
            setSolutionsHard(newSols);
            localStorage.setItem('numfall_solutions_hard', JSON.stringify(newSols));
        } else if (mode === 'easy') {
            const newSols = { ...solutionsEasy, [level]: minimalMoves };
            setSolutionsEasy(newSols);
            localStorage.setItem('numfall_solutions_easy', JSON.stringify(newSols));
        } else {
            const newSols = { ...solutionsTutorial, [level]: minimalMoves };
            setSolutionsTutorial(newSols);
            localStorage.setItem('numfall_solutions_new_tutorial', JSON.stringify(newSols));
        }`
);

// saveProgress
content = content.replace(
    /if \(mode === 'main'\) \{\s*const newMax = Math\.max\(maxClearedMain, level\);\s*setMaxClearedMain\(newMax\);\s*localStorage\.setItem\('numfall_progress_main', newMax\);\s*\} else \{\s*const newMax = Math\.max\(maxClearedTutorial, level\);\s*setMaxClearedTutorial\(newMax\);\s*localStorage\.setItem\('numfall_progress_tutorial', newMax\);\s*\}/,
    `if (mode === 'hard') {
            const newMax = Math.max(maxClearedHard, level);
            setMaxClearedHard(newMax);
            localStorage.setItem('numfall_progress_hard', newMax);
        } else if (mode === 'easy') {
            const newMax = Math.max(maxClearedEasy, level);
            setMaxClearedEasy(newMax);
            localStorage.setItem('numfall_progress_easy', newMax);
        } else {
            const newMax = Math.max(maxClearedTutorial, level);
            setMaxClearedTutorial(newMax);
            localStorage.setItem('numfall_progress_new_tutorial', newMax);
        }`
);

// handleLevelSelect
content = content.replace(
    /const maxCleared = mode === 'main' \? maxClearedMain : maxClearedTutorial;/,
    "const maxCleared = mode === 'hard' ? maxClearedHard : (mode === 'easy' ? maxClearedEasy : maxClearedTutorial);"
);

// getMenu logic
content = content.replace(
    /const maxCleared = mode === 'main' \? maxClearedMain : maxClearedTutorial;\s*const solutions = mode === 'main' \? solutionsMain : solutionsTutorial;/,
    `let maxCleared = 0;
        let solutions = {};
        if (mode === 'hard') { maxCleared = maxClearedHard; solutions = solutionsHard; }
        else if (mode === 'easy') { maxCleared = maxClearedEasy; solutions = solutionsEasy; }
        else { maxCleared = maxClearedTutorial; solutions = solutionsTutorial; }`
);

// Menu Buttons
const oldMenuButtons = `<div className="mode-toggle">
                        <button
                            className={\`mode-btn \${mode === 'tutorial' ? 'active' : ''}\`}
                            onClick={() => setMode('tutorial')}
                        >
                            Tutorial (3x3)
                        </button>
                        <button
                            className={\`mode-btn \${mode === 'main' ? 'active' : ''}\`}
                            onClick={() => setMode('main')}
                        >
                            Main (5x5)
                        </button>
                    </div>`;

const newMenuButtons = `<div className="mode-toggle">
                        <button
                            className={\`mode-btn \${mode === 'tutorial' ? 'active' : ''}\`}
                            onClick={() => setMode('tutorial')}
                        >
                            Tutorial
                        </button>
                        <button
                            className={\`mode-btn \${mode === 'easy' ? 'active' : ''}\`}
                            onClick={() => setMode('easy')}
                        >
                            Easy (3x3)
                        </button>
                        <button
                            className={\`mode-btn \${mode === 'hard' ? 'active' : ''}\`}
                            onClick={() => setMode('hard')}
                        >
                            Hard (5x5)
                        </button>
                    </div>`;

// Replace ignoring whitespaces/newlines slightly? No, exact match needed.
// If indent differs, we might fail.
// Try to fallback if replace failed?
if (content.includes(oldMenuButtons)) {
    content = content.replace(oldMenuButtons, newMenuButtons);
} else {
    // Regex match attempting
    const btnRegex = /<div className="mode-toggle">[\s\S]*?Main \(5x5\)[\s\S]*?<\/button>\s*<\/div>/;
    content = content.replace(btnRegex, newMenuButtons);
}


// Subtitle
content = content.replace(
    /\{mode === 'tutorial' \? 'Tutorial Levels' : 'Main Challenge'\}/,
    "{mode === 'hard' ? 'Hard Challenge' : (mode === 'easy' ? 'Easy Levels' : 'Tutorial')}"
);

// Update Progress Signature
content = content.replace(
    /const updateProgress = \(m, t\) => \{[\s\S]*?alert\('Data Restored Successfully!'\);\s*\};/,
    `const updateProgress = (h, e, t) => {
        setMaxClearedHard(h);
        setMaxClearedEasy(e);
        setMaxClearedTutorial(t);
        localStorage.setItem('numfall_progress_hard', h);
        localStorage.setItem('numfall_progress_easy', e);
        localStorage.setItem('numfall_progress_new_tutorial', t);
        alert('Data Restored Successfully!');
    };`
);

// Transfer modal props
content = content.replace(
    /maxMain=\{maxClearedMain\}\s*maxTut=\{maxClearedTutorial\}/,
    "maxHard={maxClearedHard} maxEasy={maxClearedEasy} maxTut={maxClearedTutorial}"
);

// --- 6. GridSize Replacements ---
// Replaces in handleCellClick (most likely)
content = content.replaceAll("nr < gridSize", "nr < grid.length");
content = content.replaceAll("nc < gridSize", "nc < grid[0].length");
content = content.replaceAll("width = gridSize", "width = grid[0].length");
content = content.replaceAll("height = gridSize", "height = grid.length");

// popEffects in handleCellClick
content = content.replaceAll(
    "Array(gridSize).fill(null).map(() => Array(gridSize).fill(null))",
    "Array(grid.length || 5).fill(null).map(() => Array(grid[0]?.length || 5).fill(null))"
);

// Render style
content = content.replaceAll(
    "`repeat(${gridSize}, var(--cell-size))`",
    "`repeat(${grid[0]?.length || 1}, var(--cell-size))`"
);
// Rows
// If rows was using same string, it's already replaced above.
// Check if they were distinct. 
// "gridTemplateRows: `repeat(${gridSize}, var(--cell-size))`"
// Because "gridSize" was replaced in the previous call if the string matched exactly.
// However we replaced "`repeat(${gridSize}, var(--cell-size))`" string literal.
// So both Cols and Rows are replaced.


// Function Replacements
const oldStartLevel = /const startLevel = \(level\) => \{[\s\S]*?audioRef\.current\.play\(\)\.catch\(\(\) => \{ \}\);\s*        \}\s*    \};/;
const newStartLevel = `const startLevel = (level) => {
        setCurrentLevel(level);
        setHistory([]);
        setMoves([]);
        setIsReplaying(false);
        setReplayHighlight(null);

        const levelIdx = level - 1;
        let newGrid;
        
        if (activeLevels[levelIdx]) {
            newGrid = activeLevels[levelIdx].map(row => [...row]);
        } else {
            newGrid = Array(5).fill(null).map(() => Array(5).fill(1));
        }
        setGrid(newGrid);
        
        setTarget(1);
        setGameState('playing');
        
        const rows = newGrid.length;
        const cols = newGrid[0].length;
        setPopEffects({ grid: Array(rows).fill(null).map(() => Array(cols).fill(null)) });

        if (audioRef.current && !isMuted) {
            audioRef.current.play().catch(() => { });
        }
    };`;
content = content.replace(oldStartLevel, newStartLevel);

const oldStartReplay = /const startReplay = \(\) => \{[\s\S]*?setPopEffects\(\{ grid:.*\}\);\s*    \};/;
const newStartReplay = `const startReplay = () => {
        const levelIdx = currentLevel - 1;
        let newGrid = [];
        if (activeLevels[levelIdx]) {
            newGrid = activeLevels[levelIdx].map(row => [...row]);
        }
        setGrid(newGrid);
        setTarget(1);
        setGameState('playing');
        setIsReplaying(true);
        setReplayIndex(0);
        setReplayHighlight(null);
        
        const rows = newGrid.length || 5;
        const cols = newGrid[0]?.length || 5;
        setPopEffects({ grid: Array(rows).fill(null).map(() => Array(cols).fill(null)) });
    };`;
content = content.replace(oldStartReplay, newStartReplay);

const oldStartReplayFromMenu = /const startReplayFromMenu = \(levelNum, recordedMoves\) => \{[\s\S]*?audioRef\.current\.play\(\)\.catch\(\(\) => \{ \}\);\s*        \}\s*    \};/;
const newStartReplayFromMenu = `const startReplayFromMenu = (levelNum, recordedMoves) => {
        setCurrentLevel(levelNum);
        setMoves(recordedMoves); 
        setHistory([]);
        setIsReplaying(true);
        setReplayIndex(0);
        setReplayHighlight(null);

        const levelIdx = levelNum - 1;
        let newGrid;
        if (activeLevels[levelIdx]) {
            newGrid = activeLevels[levelIdx].map(row => [...row]);
        } else {
            newGrid = Array(5).fill(null).map(() => Array(5).fill(1));
        }
        setGrid(newGrid);
        setTarget(1);
        setGameState('playing');
        
        const rows = newGrid.length;
        const cols = newGrid[0].length;
        setPopEffects({ grid: Array(rows).fill(null).map(() => Array(cols).fill(null)) });

        if (audioRef.current && !isMuted) {
            audioRef.current.play().catch(() => { });
        }
    };`;
content = content.replace(oldStartReplayFromMenu, newStartReplayFromMenu);

fs.writeFileSync(appPath, content);
console.log("App.jsx rewritten successfully for multi-mode support.");
