
import { useState, useEffect, useRef } from 'react'
import confetti from 'canvas-confetti'
import './App.css'
import { hardLevels, easyLevels, tutorialLevels } from './levels.js'
import { solve } from './solver.js'

function HowToPlay() {
    return (
        <div className="tutorial-box">
            <div className="demo-stage">
                <div className="demo-target-box">
                    <span style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 'bold' }}>TARGET</span>
                    <div className="demo-t-val bg-1"></div>
                </div>
                <div className="demo-arrow">➡</div>
                <div className="demo-grid">
                    <div className="d-cell d-cell-target">1</div>
                    <div className="d-cell d-cell-neighbor">
                        <div className="d-num-1">1</div>
                        <div className="d-num-2">2</div>
                        <div className="plus-one">+1</div>
                    </div>
                    <div className="d-cell d-cell-fall">3</div>
                    <div className="d-cell d-cell-neighbor">
                        <div className="d-num-1">1</div>
                        <div className="d-num-2">2</div>
                        <div className="plus-one">+1</div>
                    </div>
                    <div className="d-cell" style={{ background: 'linear-gradient(135deg, #84cc16, #65a30d)' }}>3</div>
                    <div className="demo-cursor"></div>
                </div>
            </div>
        </div>
    );
}

const encodeProgress = (h, e, t) => {
    try {
        const data = JSON.stringify({ h, e, t, s: 'nf' });
        return btoa(data);
    } catch (e) { return ''; }
};

const decodeProgress = (code) => {
    try {
        const str = atob(code);
        const data = JSON.parse(str);
        if (data.s === 'nf') {
            // Compatibility: Old {m, t} -> New {h, e, t}
            // m -> Hard
            // t -> Easy (Old Tutorial)
            
            const h = (data.h !== undefined) ? data.h : (data.m || 0);
            
            // If explicit 'e' exists, use it. Else fall back to 't' (old tutorial).
            const e = (data.e !== undefined) ? data.e : (data.t || 0);
            
            // If explicit 'e' exists means it's new format, so 't' means new tutorial.
            // If 'e' doesn't exist, it's old format, so 't' was old tutorial (which maps to Easy).
            // In old format, we should probably set new 't' to 0.
            
            let t = 0;
            if (data.e !== undefined) {
                // New format
                t = data.t || 0;
            } else {
                // Old format: data.t was Easy. New t (Tutorial) should be 0 (or unlocked?).
                t = 0;
            }

            return { h, e, t };
        }
        return null;
    } catch (e) { return null; }
};

function TransferModal({ isOpen, onClose, maxHard, maxEasy, maxTut, onImport }) {
    const [mode, setMode] = useState('menu');
    const [inputCode, setInputCode] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    if (!isOpen) return null;

    const currentCode = encodeProgress(maxHard, maxEasy, maxTut);

    const handleCopy = () => {
        navigator.clipboard.writeText(currentCode);
        alert('Password copied to clipboard!');
    };

    const handleImport = () => {
        const data = decodeProgress(inputCode.trim());
        if (data) {
            onImport(data.h, data.e, data.t);
            onClose();
        } else {
            setErrorMsg('Invalid Password');
        }
    };

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                {mode === 'menu' && (
                    <>
                        <h2 className="modal-title">Data Transfer</h2>
                        <div className="action-row">
                            <button className="modal-btn btn-confirm" onClick={() => setMode('export')}>
                                Get Password (Export)
                            </button>
                            <button className="modal-btn btn-confirm" onClick={() => setMode('import')}>
                                Enter Password (Import)
                            </button>
                        </div>
                        <button className="modal-btn btn-cancel" onClick={onClose} style={{ flex: 'initial' }}>Close</button>
                    </>
                )}
                {mode === 'export' && (
                    <>
                        <h2 className="modal-title">Your Password</h2>
                        <div className="modal-section">
                            <span className="modal-label">Save this code to restore data later:</span>
                            <input className="password-input" readOnly value={currentCode} onClick={e => e.target.select()} />
                        </div>
                        <div className="action-row">
                            <button className="modal-btn btn-cancel" onClick={() => setMode('menu')}>Back</button>
                            <button className="modal-btn btn-copy" onClick={handleCopy}>Copy</button>
                        </div>
                    </>
                )}
                {mode === 'import' && (
                    <>
                        <h2 className="modal-title">Enter Password</h2>
                        <div className="modal-section">
                            <span className="modal-label">Paste your code here:</span>
                            <input
                                className="password-input"
                                value={inputCode}
                                onChange={e => { setInputCode(e.target.value); setErrorMsg(''); }}
                                placeholder="Paste code..."
                            />
                            {errorMsg && <span style={{ color: '#f87171', fontSize: '0.9rem' }}>{errorMsg}</span>}
                        </div>
                        <div className="action-row">
                            <button className="modal-btn btn-cancel" onClick={() => setMode('menu')}>Back</button>
                            <button className="modal-btn btn-confirm" onClick={handleImport}>Restore Data</button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

function App() {
    const [mode, setMode] = useState('tutorial'); // Default: tutorial
    const [grid, setGrid] = useState([]);
    const [target, setTarget] = useState(1);
    const [gameState, setGameState] = useState('menu');
    const [currentLevel, setCurrentLevel] = useState(1);

    // Progress
    const [maxClearedHard, setMaxClearedHard] = useState(0);
    const [maxClearedEasy, setMaxClearedEasy] = useState(0); 
    const [maxClearedTutorial, setMaxClearedTutorial] = useState(0);
    const [history, setHistory] = useState([]);

    // Replay
    const [moves, setMoves] = useState([]);
    const [isReplaying, setIsReplaying] = useState(false);
    const [replayIndex, setReplayIndex] = useState(-1);
    const [replayHighlight, setReplayHighlight] = useState(null);

    // Saved Solutions map: { levelId: [{r,c}, ...] }
    const [solutionsHard, setSolutionsHard] = useState({});
    const [solutionsEasy, setSolutionsEasy] = useState({});
    const [solutionsTutorial, setSolutionsTutorial] = useState({});

    const [popEffects, setPopEffects] = useState({ grid: [] });
    const [hintMove, setHintMove] = useState(null);
    const [showUndoHint, setShowUndoHint] = useState(false);

    const [isMuted, setIsMuted] = useState(false);
    const [showTransfer, setShowTransfer] = useState(false);

    const audioRef = useRef(null);

    
    const activeLevels = mode === 'hard' ? hardLevels : (mode === 'easy' ? easyLevels : tutorialLevels);

    useEffect(() => {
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
    }, []);

    // Replay Logic
    useEffect(() => {
        if (!isReplaying) return;

        if (replayIndex >= moves.length) {
            setTimeout(() => {
                setIsReplaying(false);
                setGameState('won');
                setReplayHighlight(null);
        setHintMove(null);
            }, 800);
            return;
        }

        const timer = setTimeout(() => {
            const move = moves[replayIndex];
            setReplayHighlight({ r: move.r, c: move.c });

            setTimeout(() => {
                handleCellClick(move.r, move.c, true);
                setReplayIndex(prev => prev + 1);
            }, 200);

        }, 800);

        return () => clearTimeout(timer);
    }, [isReplaying, replayIndex, moves]);


    const updateProgress = (h, e, t) => {
        setMaxClearedHard(h);
        setMaxClearedEasy(e);
        setMaxClearedTutorial(t);
        localStorage.setItem('numfall_progress_hard', h);
        localStorage.setItem('numfall_progress_easy', e);
        localStorage.setItem('numfall_progress_new_tutorial', t);
        alert('Data Restored Successfully!');
    };

    const saveSolution = (level, movesRecord) => {
        // movesRecord contains {r, c, val}, we only need {r, c} to save space
        const minimalMoves = movesRecord.map(m => ({ r: m.r, c: m.c }));

        if (mode === 'hard') {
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
        }
    };

    // Auto Hint for Easy Mode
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
            } else if (result && result.status === 'no_solution') { setShowUndoHint(true); }
        }, 7000); // 7 seconds idle

        return () => clearTimeout(timer);
    }, [grid, target, mode, gameState, isReplaying, hintMove]);

    useEffect(() => {
        if (gameState === 'won' && !isReplaying) {
            triggerFireworks();
        }
        if (audioRef.current) {
            audioRef.current.muted = isMuted;
            if (!isMuted && (gameState === 'playing' || gameState === 'menu')) {
                audioRef.current.play().catch(() => { });
            }
        }
    }, [gameState, isMuted, target, isReplaying]);

    const triggerFireworks = () => {
        const duration = 3000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 200, colors: ['#ec4899', '#3b82f6', '#84cc16', '#fcd34d'] };
        const randomInRange = (min, max) => Math.random() * (max - min) + min;

        const interval = setInterval(function () {
            const timeLeft = animationEnd - Date.now();
            if (timeLeft <= 0) return clearInterval(interval);
            const particleCount = 50 * (timeLeft / duration);
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.4), y: Math.random() - 0.2 } });
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.6, 0.9), y: Math.random() - 0.2 } });
        }, 250);
        confetti({
            origin: { y: 0.7 },
            zIndex: 200,
            spread: 100,
            particleCount: 150,
            startVelocity: 45,
            colors: ['#ec4899', '#3b82f6', '#84cc16']
        });
    };

    const toggleMute = () => {
        setIsMuted(!isMuted);
        if (isMuted && audioRef.current) {
            audioRef.current.play().catch(() => { });
        }
    };

    const saveProgress = (level) => {
        if (mode === 'hard') {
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
        }
    };

    const startLevel = (level) => {
        setCurrentLevel(level);
        setHistory([]);
        setMoves([]);
        setIsReplaying(false);
        setReplayHighlight(null);
        setHintMove(null);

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
    };

    const startReplay = () => {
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
        setHintMove(null);
        
        const rows = newGrid.length || 5;
        const cols = newGrid[0]?.length || 5;
        setPopEffects({ grid: Array(rows).fill(null).map(() => Array(cols).fill(null)) });
    };

    const startReplayFromMenu = (levelNum, recordedMoves) => {
        setCurrentLevel(levelNum);
        setMoves(recordedMoves); 
        setHistory([]);
        setIsReplaying(true);
        setReplayIndex(0);
        setReplayHighlight(null);
        setHintMove(null);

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
    };

    const handleLevelSelect = (level) => {
        const maxCleared = mode === 'hard' ? maxClearedHard : (mode === 'easy' ? maxClearedEasy : maxClearedTutorial);
        if (level <= maxCleared + 1) {
            startLevel(level);
        }
    };

    const goToNextLevel = () => {
        if (currentLevel < activeLevels.length) {
            startLevel(currentLevel + 1);
        } else {
            setGameState('menu');
        }
    };

    const handleCellClick = (r, c, isReplayExec = false) => {
        if (!isReplayExec) setHintMove(null);
        if (gameState !== 'playing') return;
        if (!grid || !grid[r] || grid[r][c] === undefined) return;

        const cellValue = grid[r][c];

        if (cellValue === null) return;
        if (cellValue !== target) return;

        if (isReplaying && !isReplayExec) return;

        if (!isReplaying && !isReplayExec) {
            setHistory(prev => [...prev, {
                grid: grid.map(row => [...row]),
                target: target
            }]);
            setMoves(prev => [...prev, { r, c, val: target }]);
        }

        setReplayHighlight(null);
        setHintMove(null);

        let newGrid = grid.map(row => [...row]);
        newGrid[r][c] = null;

        let effectsGrid = Array(grid.length || 5).fill(null).map(() => Array(grid[0]?.length || 5).fill(null));

        const neighbors = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
        neighbors.forEach(([nr, nc]) => {
            if (nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[0].length) {
                if (newGrid[nr][nc] !== null) {
                    newGrid[nr][nc] = (newGrid[nr][nc] % 3) + 1;
                    effectsGrid[nr][nc] = 'plus-one';
                }
            }
        });

        const width = grid[0].length;
        const height = grid.length;

        for (let col = 0; col < width; col++) {
            const columnValues = [];
            const columnEffects = [];

            for (let row = 0; row < height; row++) {
                if (newGrid[row][col] !== null) {
                    columnValues.push(newGrid[row][col]);
                    columnEffects.push(effectsGrid[row][col]);
                }
            }

            const emptyCount = height - columnValues.length;
            for (let row = 0; row < height; row++) {
                if (row < emptyCount) {
                    newGrid[row][col] = null;
                    effectsGrid[row][col] = null;
                } else {
                    newGrid[row][col] = columnValues[row - emptyCount];
                    effectsGrid[row][col] = columnEffects[row - emptyCount];
                }
            }
        }

        const validCols = [];
        const validEffectsCols = [];

        for (let col = 0; col < width; col++) {
            let isEmpty = true;
            for (let row = 0; row < height; row++) {
                if (newGrid[row][col] !== null) {
                    isEmpty = false;
                    break;
                }
            }
            if (!isEmpty) {
                const colData = [];
                const effData = [];
                for (let row = 0; row < height; row++) {
                    colData.push(newGrid[row][col]);
                    effData.push(effectsGrid[row][col]);
                }
                validCols.push(colData);
                validEffectsCols.push(effData);
            }
        }

        const finalGrid = Array(height).fill(null).map(() => Array(width).fill(null));
        const finalEffects = Array(height).fill(null).map(() => Array(width).fill(null));

        for (let i = 0; i < validCols.length; i++) {
            for (let row = 0; row < height; row++) {
                finalGrid[row][i] = validCols[i][row];
                finalEffects[row][i] = validEffectsCols[i][row];
            }
        }

        setGrid(finalGrid);
        setPopEffects({ grid: finalEffects });

        setTimeout(() => {
            setPopEffects({ grid: Array(grid.length || 5).fill(null).map(() => Array(grid[0]?.length || 5).fill(null)) });
        }, 600);

        const hasRemainingBlocks = finalGrid.some(row => row.some(cell => cell !== null));
        if (!hasRemainingBlocks) {
            if (!isReplaying) {
                setGameState('won');
                saveProgress(currentLevel);
                // Save solution moves (moves array is stale here, so we append the current move)
                const finalSolution = [...moves, { r, c, val: target }];
                saveSolution(currentLevel, finalSolution);

                setHistory([]);
            }
        } else {
            setTarget(prev => (prev % 3) + 1);
        }
    };

        const getHint = () => {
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
    };

    const handleUndo = () => {
        setShowUndoHint(false);
        if (history.length === 0) return;
        const lastState = history[history.length - 1];
        setGrid(lastState.grid);
        setTarget(lastState.target);
        setHistory(prev => prev.slice(0, -1));
        setMoves(prev => prev.slice(0, -1));
        setPopEffects({ grid: Array(grid.length || 5).fill(null).map(() => Array(grid[0]?.length || 5).fill(null)) });
    };

    const renderMuteButton = () => (
        <button className="mute-btn" onClick={toggleMute} title={isMuted ? "Unmute BGM" : "Mute BGM"}>
            {isMuted ? "🔇" : "🔈"}
        </button>
    );

    const renderTransferButton = () => (
        <button className="transfer-btn" onClick={() => setShowTransfer(true)} title="Data Transfer / Password">
            🔑
        </button>
    );

    const getMenu = () => {
        let maxCleared = 0;
        let solutions = {};
        if (mode === 'hard') { maxCleared = maxClearedHard; solutions = solutionsHard; }
        else if (mode === 'easy') { maxCleared = maxClearedEasy; solutions = solutionsEasy; }
        else { maxCleared = maxClearedTutorial; solutions = solutionsTutorial; }

        return (
            <div className="app-container">
                {renderMuteButton()}
                {renderTransferButton()}

                <header className="header">
                    <h1 className="title">NumFall</h1>

                    <HowToPlay />

                    <div className="mode-toggle">
                        <button
                            className={`mode-btn ${mode === 'tutorial' ? 'active' : ''}`}
                            onClick={() => setMode('tutorial')}
                        >
                            Tutorial
                        </button>
                        <button
                            className={`mode-btn ${mode === 'easy' ? 'active' : ''}`}
                            onClick={() => setMode('easy')}
                        >
                            Easy (3x3)
                        </button>
                        <button
                            className={`mode-btn ${mode === 'hard' ? 'active' : ''}`}
                            onClick={() => setMode('hard')}
                        >
                            Hard (5x5)
                        </button>
                    </div>

                    <div className="subtitle">
                        {mode === 'hard' ? 'Hard Challenge' : (mode === 'easy' ? 'Easy Levels' : 'Tutorial')}
                    </div>
                </header>

                <div className="level-select-grid">
                    {activeLevels.map((_, i) => {
                        const levelNum = i + 1;
                        const isLocked = levelNum > maxCleared + 1;
                        const isCleared = levelNum <= maxCleared;
                        const hasSolution = solutions[levelNum] && solutions[levelNum].length > 0;

                        return (
                            <button
                                key={i}
                                className={`level-btn ${isLocked ? 'locked' : ''} ${isCleared ? 'cleared' : ''}`}
                                onClick={() => handleLevelSelect(levelNum)}
                                disabled={isLocked}
                            >
                                {levelNum}
                                {hasSolution && (
                                    <div
                                        className="replay-mini-btn"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            startReplayFromMenu(levelNum, solutions[levelNum]);
                                        }}
                                        title="Watch Replay"
                                    >
                                        ▶
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>

                <TransferModal
                    isOpen={showTransfer}
                    onClose={() => setShowTransfer(false)}
                    maxHard={maxClearedHard} maxEasy={maxClearedEasy} maxTut={maxClearedTutorial}
                    onImport={updateProgress}
                />
            </div>
        );
    };

    if (gameState === 'menu') return getMenu();

    return (
        <div className="app-container">
            {renderMuteButton()}
            <header className="header">
                <div className="header-row">
                    <button className="back-btn" onClick={() => setGameState('menu')}>
                        &larr; Levels
                    </button>
                    <h1 className="title-small">
                        {mode === 'tutorial' ? 'Tutorial' : 'Level'} {currentLevel}
                    </h1>
                    <div style={{ width: 80 }}></div>
                </div>
            </header>

            <div className="status-bar">
                <div className="current-target">
                    <span className="target-label">Target</span>
                    <div className={`target-value target-val-${target}`}>
                        {target}
                    </div>
                </div>
                <div className="game-controls">
                {!isReplaying && mode !== 'tutorial' && (
                    <button className="restart-btn secondary" onClick={getHint} title="Show Hint">
                        💡
                    </button>
                )}
                {!isReplaying && (
                        <button
                            className={`restart-btn secondary ${showUndoHint ? 'undo-float-hint' : ''}`}
                            onClick={handleUndo}
                            disabled={history.length === 0}
                            style={{ opacity: history.length === 0 ? 0.5 : 1 }}
                        >
                            ⟲ Undo
                        </button>
                    )}
                    <button className="restart-btn secondary" onClick={() => startLevel(currentLevel)}>
                        {isReplaying ? 'Stop Replay' : '↺ Retry'}
                    </button>
                </div>
            </div>

            <div className="game-area">
                {isReplaying && (
                    <div className="replay-active-overlay">
                        <div className="replay-badge">● Replaying...</div>
                    </div>
                )}

                <div className="grid" style={{
                    gridTemplateColumns: `repeat(${grid[0]?.length || 1}, var(--cell-size))`,
                    gridTemplateRows: `repeat(${grid[0]?.length || 1}, var(--cell-size))`,
                }}>
                    {grid.map((row, rIndex) => (
                        row.map((cell, cIndex) => {
                            const hasEffect = popEffects.grid[rIndex] && popEffects.grid[rIndex][cIndex] === 'plus-one';
                            const isReplayHighlight = replayHighlight && replayHighlight.r === rIndex && replayHighlight.c === cIndex;
                            const isHintHighlight = hintMove && hintMove.r === rIndex && hintMove.c === cIndex;

                            return (
                                <div
                                    key={`${rIndex}-${cIndex}`}
                                    className={`cell ${cell ? `cell-${cell}` : 'empty'} ${cell === target ? 'target-match' : ''}`}
                                    onClick={() => handleCellClick(rIndex, cIndex)}
                                    style={{ position: 'relative' }}
                                >
                                    <span className={hasEffect ? 'cell-content-pop' : ''}>{cell}</span>
                                    {hasEffect && <div className="plus-one-float">+1</div>}
                                    {isReplayHighlight && <div className="replay-target-highlight"></div>}
                                    {isHintHighlight && <div className="hint-highlight"></div>}
                                </div>
                            );
                        })
                    ))}
                </div>

                {gameState === 'won' && !isReplaying && (
                    <div className="win-overlay">
                        <h2 className="win-title">CLEARED!</h2>
                        <div className="win-controls">
                            <button className="restart-btn" onClick={() => setGameState('menu')}>
                                Level Select
                            </button>
                            {moves.length > 0 && (
                                <button className="restart-btn secondary" onClick={startReplay}>
                                    ▶ Replay
                                </button>
                            )}
                            {currentLevel < activeLevels.length && (
                                <button className="restart-btn primary" onClick={goToNextLevel}>
                                    Next Level &rarr;
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div className="instructions">
                Next: <strong>{target}</strong>. Clear the board!
            </div>
        </div>
    )
}

export default App
