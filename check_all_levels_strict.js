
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
    let failureCount = 0;

    for (const [name, grid] of Object.entries(levelsToCheck)) {
        process.stdout.write(`Checking ${name}... `);

        if (isSolvable(grid)) {
            console.log("OK");
        } else {
            console.log("FAIL (Impossible)");
            failureCount++;
        }
    }

    if (failureCount > 0) {
        console.log(`${failureCount} levels FAILED.`);
        process.exit(1);
    } else {
        console.log("All levels are SOLVABLE.");
    }
}

function isSolvable(startGrid) {
    const queue = [{ grid: startGrid, target: 1 }];
    const visited = new Set();
    const rows = startGrid.length;
    const cols = startGrid[0].length;

    let iterations = 0;
    const limit = 300000;

    while (queue.length > 0) {
        if (iterations++ > limit) return false;

        const { grid, target } = queue.shift();

        if (isCleared(grid)) return true;

        const stateKey = JSON.stringify({ g: grid, t: target });
        if (visited.has(stateKey)) continue;
        visited.add(stateKey);

        const currentRows = grid.length;
        if (currentRows === 0) return false; // Should check isCleared first, but just in case
        const currentCols = grid[0].length;

        for (let r = 0; r < currentRows; r++) {
            for (let c = 0; c < currentCols; c++) {
                if (grid[r][c] === target) {
                    const nextGrid = simulate(grid, r, c);
                    const nextTarget = (target % 3) + 1;
                    queue.push({ grid: nextGrid, target: nextTarget });
                }
            }
        }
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
    g[r][c] = null; // clicked cell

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

    if (validCols.length === 0) return []; // All clear

    let finalG = Array(rows).fill(null).map(() => Array(validCols.length).fill(null));
    for (let i = 0; i < validCols.length; i++) {
        for (let row = 0; row < rows; row++) {
            finalG[row][i] = validCols[i][row];
        }
    }

    return finalG;
}

checkAll();
