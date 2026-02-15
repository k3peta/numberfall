
const startGrid = [
    [1, 2, 1],
    [1, 2, 1],
    [1, 2, 1]
];

function solve() {
    console.log("Checking Solvability of Easy 4...");
    if (isSolvable(startGrid)) {
        console.log("Easy 4 is Solvable!");
    } else {
        console.log("Easy 4 is IMPOSSIBLE.");
    }
}

function isSolvable(startGrid) {
    const queue = [{ grid: startGrid, target: 1 }];
    const visited = new Set();
    const size = 3;

    let iterations = 0;
    while (queue.length > 0) {
        if (iterations++ > 100000) { // Increased limit
            console.log("Search limit reached.");
            return false;
        }

        const { grid, target } = queue.shift();

        if (isCleared(grid)) return true;

        const stateKey = JSON.stringify({ g: grid, t: target });
        if (visited.has(stateKey)) continue;
        visited.add(stateKey);

        let possibleMoves = [];
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (grid[r][c] === target) possibleMoves.push({ r, c });
            }
        }

        for (const move of possibleMoves) {
            const nextGrid = simulate(grid, move.r, move.c);
            const nextTarget = (target % 3) + 1;
            queue.push({ grid: nextGrid, target: nextTarget });
        }
    }
    return false;
}

function isCleared(grid) {
    return grid.every(row => row.every(cell => cell === null));
}

function simulate(grid, r, c) {
    const size = 3;
    let g = grid.map(row => [...row]);
    g[r][c] = null;

    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    dirs.forEach(([dr, dc]) => {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            if (g[nr][nc] !== null) {
                g[nr][nc] = (g[nr][nc] % 3) + 1;
            }
        }
    });

    for (let col = 0; col < size; col++) {
        let vals = [];
        for (let row = 0; row < size; row++) {
            if (g[row][col] !== null) vals.push(g[row][col]);
        }
        for (let row = size - 1; row >= 0; row--) {
            g[row][col] = vals.length > 0 ? vals.pop() : null;
        }
    }

    // Horizontal Pack
    let validCols = [];
    for (let col = 0; col < size; col++) {
        if (g.some(row => row[col] !== null)) {
            let colArr = [];
            for (let row = 0; row < size; row++) colArr.push(g[row][col]);
            validCols.push(colArr);
        }
    }

    let finalG = Array(size).fill(null).map(() => Array(size).fill(null));
    for (let i = 0; i < validCols.length; i++) {
        for (let row = 0; row < size; row++) {
            finalG[row][i] = validCols[i][row];
        }
    }

    return finalG;
}

solve();
