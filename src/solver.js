
export function solve(startGrid, startTarget) {
    const stack = [{ grid: startGrid, target: startTarget, firstMove: null }];
    const visited = new Set();

    let iterations = 0;
    const LIMIT = 20000; // Increased limit slightly for better accuracy

    while (stack.length > 0) {
        if (iterations++ > LIMIT) return { status: 'timeout', move: null };

        const { grid, target, firstMove } = stack.pop();

        if (isCleared(grid)) {
            return { status: 'found', move: firstMove };
        }

        const h = hashState(grid, target);
        if (visited.has(h)) continue;
        visited.add(h);

        const rows = grid.length;
        if (rows === 0) continue; // Should be handled by isCleared
        const cols = grid[0].length;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (grid[r][c] === target) {
                    const nextGrid = simulateStep(grid, r, c);
                    const nextTarget = (target % 3) + 1;
                    const nextFirstMove = firstMove || { r, c };
                    stack.push({ grid: nextGrid, target: nextTarget, firstMove: nextFirstMove });
                }
            }
        }
    }

    return { status: 'no_solution', move: null };
}

function hashState(grid, target) {
    if (grid.length === 0) return target + ':empty';
    return target + ':' + grid.map(row => row.join(',')).join(';');
}

function isCleared(grid) {
    if (grid.length === 0) return true;
    return grid.every(row => row.every(cell => cell === null));
}

function simulateStep(grid, r, c) {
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

    let finalG = Array(rows).fill(null).map(() => Array(cols).fill(null));
    for (let i = 0; i < validCols.length; i++) {
        for (let row = 0; row < rows; row++) {
            finalG[row][i] = validCols[i][row];
        }
    }

    return finalG;
}
