
// Logic similar to local simulation
function solve() {
    // Generate all 2x2 grids (values 1-3)
    // 4 cells, 3^4 = 81 patterns.

    for (let a = 1; a <= 3; a++) {
        for (let b = 1; b <= 3; b++) {
            for (let c = 1; c <= 3; c++) {
                for (let d = 1; d <= 3; d++) {
                    const grid = [[a, b], [c, d]];
                    if (isSolvable(grid)) {
                        console.log(`Solvable 2x2: [[${a}, ${b}], [${c}, ${d}]]`);
                        return; // Found one
                    }
                }
            }
        }
    }
    console.log("No solvable 2x2 found? Impossible.");
}

function isSolvable(startGrid) {
    // BFS
    const queue = [{ grid: startGrid, target: 1, moves: [] }];
    const visited = new Set();

    while (queue.length > 0) {
        const { grid, target, moves } = queue.shift();

        // Check cleared
        if (isCleared(grid)) return true;

        const stateKey = JSON.stringify({ g: grid, t: target });
        if (visited.has(stateKey)) continue;
        visited.add(stateKey);

        // Find moves
        for (let r = 0; r < 2; r++) {
            for (let c = 0; c < 2; c++) {
                if (grid[r][c] === target) {
                    const nextGrid = simulate(grid, r, c);
                    const nextTarget = (target % 3) + 1;
                    queue.push({ grid: nextGrid, target: nextTarget, moves: [...moves, { r, c }] });
                }
            }
        }
    }
    return false;
}

function isCleared(grid) {
    return grid.every(row => row.every(cell => cell === null));
}

function simulate(grid, r, c) {
    // Deep copy
    let g = grid.map(row => [...row]);
    const val = g[r][c];
    g[r][c] = null;

    const size = 2;
    // Neighbors
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    dirs.forEach(([dr, dc]) => {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            if (g[nr][nc] !== null) {
                g[nr][nc] = (g[nr][nc] % 3) + 1;
            }
        }
    });

    // Gravity
    for (let col = 0; col < size; col++) {
        let vals = [];
        for (let row = 0; row < size; row++) {
            if (g[row][col] !== null) vals.push(g[row][col]);
        }
        // Fill from bottom
        for (let row = size - 1; row >= 0; row--) {
            if (vals.length > 0) {
                g[row][col] = vals.pop();
            } else {
                g[row][col] = null;
            }
        }
    }

    // Pack (Left pack? or just vertical gravity?)
    // Original game code has "Horizontal Pack" (moving columns left if empty)
    // Let's implement Horizontal Pack

    let validCols = [];
    for (let col = 0; col < size; col++) {
        let hasBlock = false;
        for (let row = 0; row < size; row++) {
            if (g[row][col] !== null) hasBlock = true;
        }
        if (hasBlock) {
            let colData = [];
            for (let row = 0; row < size; row++) g[row][col] !== null && colData.push(g[row][col]); // logic above already compacted vertically
            // Re-read column
            let colArr = [];
            for (let row = 0; row < size; row++) colArr.push(g[row][col]);
            validCols.push(colArr);
        }
    }

    // Reconstruct
    let finalG = [[null, null], [null, null]];
    for (let i = 0; i < validCols.length; i++) {
        for (let row = 0; row < size; row++) {
            finalG[row][i] = validCols[i][row];
        }
    }

    return finalG;
}

solve();
