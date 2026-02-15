
import { hardLevels } from './src/levels.js';

function hashState(grid, target) {
    return target + ':' + grid.map(row => row.join(',')).join(';');
}

function isCleared(grid) {
    return grid.every(row => row.every(cell => cell === null));
}

function simulateStep(grid, r, c, size) {
    let newGrid = grid.map(row => [...row]);
    newGrid[r][c] = null;

    const neighbors = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
    neighbors.forEach(([nr, nc]) => {
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            if (newGrid[nr][nc] !== null) {
                newGrid[nr][nc] = (newGrid[nr][nc] % 3) + 1;
            }
        }
    });

    const width = size;
    const height = size;

    // Gravity
    for (let col = 0; col < width; col++) {
        const columnValues = [];
        for (let row = 0; row < height; row++) {
            if (newGrid[row][col] !== null) columnValues.push(newGrid[row][col]);
        }
        const emptyCount = height - columnValues.length;
        for (let row = 0; row < height; row++) {
            newGrid[row][col] = row < emptyCount ? null : columnValues[row - emptyCount];
        }
    }

    // Horizontal Pack
    const validCols = [];
    for (let col = 0; col < width; col++) {
        if (newGrid.some(r => r[col] !== null)) {
            const colData = [];
            for (let row = 0; row < height; row++) colData.push(newGrid[row][col]);
            validCols.push(colData);
        }
    }

    const finalGrid = Array(height).fill(null).map(() => Array(width).fill(null));
    for (let i = 0; i < validCols.length; i++) {
        for (let row = 0; row < height; row++) {
            finalGrid[row][i] = validCols[i][row];
        }
    }

    return finalGrid;
}

function solve(startGrid) {
    const queue = [{ grid: startGrid, target: 1, firstMove: null }];
    const visited = new Set();
    const size = startGrid.length;

    let iterations = 0;
    const start = performance.now();

    while (queue.length > 0) {
        if (iterations++ > 100000) return { success: false, reason: 'limit' };

        const { grid, target, firstMove } = queue.shift();

        if (isCleared(grid)) {
            const end = performance.now();
            return {
                success: true,
                time: end - start,
                iterations,
                firstMove
            };
        }

        const h = hashState(grid, target);
        if (visited.has(h)) continue;
        visited.add(h);

        const rows = size;
        const cols = size;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) { // cols is grid dimension, but logical cols shrink. simulateStep handles it.
                // We must be careful: grid is rectangular full size.
                // grid[r][c] access is safe.
                if (grid[r][c] === target) {
                    const nextGrid = simulateStep(grid, r, c, size);
                    const nextTarget = (target % 3) + 1;
                    const nextFirstMove = firstMove || { r, c };
                    queue.push({ grid: nextGrid, target: nextTarget, firstMove: nextFirstMove });
                }
            }
        }
    }
    return { success: false, reason: 'no_solution' };
}

console.log("Testing Solver on Hard Level 1 (5x5)...");
// Note: hardLevels might be huge, just grab one.
const result = solve(hardLevels[0]);
console.log(result);
