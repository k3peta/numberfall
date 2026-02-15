
import fs from 'fs';
import { easyLevels } from './src/levels.js';

function countSolutions(startGrid) {
    let count = 0;
    const limit = 200; // Cap at 200 for generation speed
    const stack = [{ grid: startGrid, target: 1, depth: 0 }];

    while (stack.length > 0) {
        const { grid, target, depth } = stack.pop();

        if (isCleared(grid)) {
            count++;
            if (count >= limit) return limit;
            continue;
        }

        if (depth > 12) continue;

        const rows = grid.length;
        if (rows === 0) continue;
        const cols = grid[0].length;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (grid[r][c] === target) {
                    const nextGrid = simulate(grid, r, c);
                    const nextTarget = (target % 3) + 1;
                    stack.push({ grid: nextGrid, target: nextTarget, depth: depth + 1 });
                }
            }
        }
    }
    return count;
}

function isCleared(grid) {
    if (grid.length === 0) return true;
    return grid.every(row => row.every(cell => cell === null));
}

function simulate(grid, r, c) {
    let rows = grid.length;
    let cols = grid[0].length;
    let g = grid.map(row => [...row]);
    g[r][c] = null;

    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    dirs.forEach(([dr, dc]) => {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            if (g[nr][nc] !== null) {
                g[nr][nc] = (g[nr][nc] % 3) + 1;
            }
        }
    });

    for (let col = 0; col < cols; col++) {
        let vals = [];
        for (let row = 0; row < rows; row++) {
            if (g[row][col] !== null) vals.push(g[row][col]);
        }
        for (let row = rows - 1; row >= 0; row--) {
            g[row][col] = vals.length > 0 ? vals.pop() : null;
        }
    }

    let validCols = [];
    for (let col = 0; col < cols; col++) {
        if (g.some(row => row[col] !== null)) {
            let colArr = [];
            for (let row = 0; row < rows; row++) colArr.push(g[row][col]);
            validCols.push(colArr);
        }
    }

    let finalG = Array(rows).fill(null).map(() => Array(validCols.length).fill(null));
    for (let i = 0; i < validCols.length; i++) {
        for (let row = 0; row < rows; row++) {
            finalG[row][i] = validCols[i][row];
        }
    }
    return finalG;
}

function generateRandomGrid(size) {
    const grid = Array(size).fill(null).map(() => Array(size).fill(1));
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            grid[r][c] = Math.floor(Math.random() * 3) + 1;
        }
    }
    return grid;
}

function run() {
    console.log(`Current Easy Levels: ${easyLevels.length}`);
    const existingHashes = new Set(easyLevels.map(g => JSON.stringify(g)));
    const newGrids = [];

    let attempts = 0;
    console.log("Searching for 5 new High-Solution-Count (Easy) levels...");

    while (newGrids.length < 5 && attempts < 20000) {
        attempts++;
        if (attempts % 1000 === 0) process.stdout.write('.');

        const g = generateRandomGrid(3);
        const h = JSON.stringify(g);
        if (existingHashes.has(h)) continue;

        const count = countSolutions(g);
        // Solution count > 50 makes it very flexible/easy
        if (count >= 50) {
            newGrids.push(g);
            existingHashes.add(h);
            process.stdout.write(`+ [${count}]`);
        }
    }
    console.log(`\nGenerated ${newGrids.length} new easy levels.`);

    if (newGrids.length === 0) {
        console.log("Could not find suitable levels. Try lowering threshold.");
        return;
    }

    // Merge and Sort
    const all = [...easyLevels, ...newGrids];
    console.log(`Total Easy Levels: ${all.length}. Sorting by difficulty...`);

    const analyzed = all.map(grid => ({ grid, count: countSolutions(grid) }));
    // Descending sort (Easier first)
    analyzed.sort((a, b) => b.count - a.count);

    const finalLevels = analyzed.map(a => a.grid);

    // Write back
    let content = fs.readFileSync('src/levels.js', 'utf-8');
    const startMarker = "export const easyLevels =";
    const endMarker = "export const tutorialLevels =";
    const startIdx = content.indexOf(startMarker);
    const endIdx = content.indexOf(endMarker);

    if (startIdx !== -1 && endIdx !== -1) {
        const before = content.substring(0, startIdx);
        const after = content.substring(endIdx);
        const newBlock = `export const easyLevels = ${JSON.stringify(finalLevels, null, 4)};\n\n`;
        fs.writeFileSync('src/levels.js', before + newBlock + after);
        console.log("Updated src/levels.js successfully.");
    } else {
        console.error("Failed to find insertion point in levels.js");
    }
}

run();
