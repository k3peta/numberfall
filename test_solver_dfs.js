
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

function solveDFS(startGrid) {
    // DFS using Stack
    const stack = [{ grid: startGrid, target: 1, firstMove: null }];
    const visited = new Set();
    const size = startGrid.length;

    let iterations = 0;
    const start = performance.now();

    while (stack.length > 0) {
        if (iterations++ > 30000) return { success: false, reason: 'limit', iterations };

        const { grid, target, firstMove } = stack.pop();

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

        // Randomize order to vary solutions? Or fixed?
        // Let's randomize to avoid getting stuck in same bad branch if we rerun?
        // But for consistent hint, fixed order is better.

        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (grid[r][c] === target) {
                    const nextGrid = simulateStep(grid, r, c, size);
                    const nextTarget = (target % 3) + 1;
                    const nextFirstMove = firstMove || { r, c };
                    stack.push({ grid: nextGrid, target: nextTarget, firstMove: nextFirstMove });
                }
            }
        }
    }
    return { success: false, reason: 'no_solution', iterations };
}

console.log("Testing DFS Solver on Hard Level 1 (5x5)...");
const result = solveDFS(hardLevels[0]);
console.log(result);
