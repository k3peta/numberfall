
const levelsToCheck = {
    "Tutorial 1 (1x3)": [[1, 1, 1]],
    "Tutorial 2 (3x1)": [[1], [1], [1]],
    "Tutorial 3 (2x2)": [[1, 1], [1, 2]],
    "Tutorial 4 (2x2)": [[1, 1], [2, 1]],
    "Easy 1 (All 1s)": [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1]
    ],
    "Easy 2 (Vertical 1s)": [
        [2, 1, 2],
        [2, 1, 2],
        [2, 1, 2]
    ],
    "Easy 3 (Simple Rows)": [
        [1, 1, 1],
        [2, 2, 2],
        [1, 1, 1]
    ],
    "Easy 4 (Simple Cols)": [
        [1, 2, 1],
        [1, 2, 1],
        [1, 2, 1]
    ]
};

function checkAll() {
    console.log("Starting verification...");
    for (const [name, grid] of Object.entries(levelsToCheck)) {
        process.stdout.write(`Checking ${name}... `);
        // Special case for Easy 1 (All 1s) - it's large state space, might timeout in DFS
        // But since it's symmetric and simple, hopefully fast.

        if (isSolvable(grid)) {
            console.log("OK");
        } else {
            console.log("FAIL (Impossible)");
        }
    }
}

function isSolvable(startGrid) {
    const queue = [{ grid: startGrid, target: 1 }];
    const visited = new Set();
    const rows = startGrid.length;
    const cols = startGrid[0].length;

    let iterations = 0;
    // Increased limit for Easy 1
    const limit = 300000;

    while (queue.length > 0) {
        if (iterations++ > limit) return false;

        const { grid, target } = queue.shift();

        if (isCleared(grid)) return true;

        const stateKey = JSON.stringify({ g: grid, t: target });
        if (visited.has(stateKey)) continue;
        visited.add(stateKey);

        // Find moves
        let hasMove = false;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (grid[r][c] === target) {
                    hasMove = true;
                    const nextGrid = simulate(grid, r, c);
                    const nextTarget = (target % 3) + 1;
                    queue.push({ grid: nextGrid, target: nextTarget });
                }
            }
        }

        // Optimization: If no moves possible for current target, this path is dead.
    }
    return false;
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

    // Gravity
    for (let col = 0; col < cols; col++) {
        let vals = [];
        for (let row = 0; row < rows; row++) {
            if (g[row][col] !== null) vals.push(g[row][col]);
        }
        for (let row = rows - 1; row >= 0; row--) {
            g[row][col] = vals.length > 0 ? vals.pop() : null;
        }
    }

    // Horizontal Pack
    let validCols = [];
    for (let col = 0; col < cols; col++) {
        if (g.some(row => row[col] !== null)) {
            let colArr = [];
            for (let row = 0; row < rows; row++) colArr.push(g[row][col]);
            validCols.push(colArr);
        }
    }

    let finalG = Array(rows).fill(null).map(() => Array(cols).fill(null));
    for (let i = 0; i < validCols.length; i++) {
        for (let row = 0; row < rows; row++) {
            finalG[row][i] = validCols[i][row];
        }
    }

    return finalG;
}

checkAll();
