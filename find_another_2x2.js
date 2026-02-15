
function solve() {
    const known = JSON.stringify([[1, 1], [1, 2]]);

    for (let a = 1; a <= 3; a++) {
        for (let b = 1; b <= 3; b++) {
            for (let c = 1; c <= 3; c++) {
                for (let d = 1; d <= 3; d++) {
                    const grid = [[a, b], [c, d]];
                    if (JSON.stringify(grid) === known) continue;

                    if (isSolvable(grid)) {
                        console.log(`Solvable 2x2 (Alt): [[${a}, ${b}], [${c}, ${d}]]`);
                        return;
                    }
                }
            }
        }
    }
}

function isSolvable(startGrid) {
    const queue = [{ grid: startGrid, target: 1, moves: [] }];
    const visited = new Set();

    let count = 0;
    while (queue.length > 0) {
        if (count++ > 5000) return false;
        const { grid, target, moves } = queue.shift();

        if (isCleared(grid)) return true;

        const stateKey = JSON.stringify({ g: grid, t: target });
        if (visited.has(stateKey)) continue;
        visited.add(stateKey);

        const size = 2;
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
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
    let g = grid.map(row => [...row]);
    g[r][c] = null;

    const size = 2;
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

    let validCols = [];
    for (let col = 0; col < size; col++) {
        // Check if col has any block
        if (g.some(row => row[col] !== null)) {
            let colArr = [];
            for (let row = 0; row < size; row++) colArr.push(g[row][col]);
            validCols.push(colArr);
        }
    }

    let finalG = [[null, null], [null, null]];
    for (let i = 0; i < validCols.length; i++) {
        for (let row = 0; row < size; row++) {
            finalG[row][i] = validCols[i][row];
        }
    }

    return finalG;
}

solve();
