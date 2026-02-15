
import fs from 'fs';

const tutorialLevels = {
    "Tutorial 1 (1x3)": [[1, 1, 1]],
    "Tutorial 2 (3x1)": [[1], [1], [1]],
    "Tutorial 3 (2x2)": [[1, 1], [1, 2]],
    "Tutorial 4 (2x2 Alt)": [[1, 1], [2, 1]]
};

const easyLevels = {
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
    ],
    "Easy 5 (Orig 1)": [
        [1, 2, 1],
        [2, 1, 2],
        [1, 2, 1]
    ],
    "Easy 6 (Orig 2)": [
        [2, 1, 2],
        [2, 3, 2],
        [2, 1, 2]
    ],
    "Easy 7 (Orig 3)": [
        [2, 1, 2],
        [1, 3, 1],
        [2, 1, 2]
    ],
    "Easy 8 (Orig 4)": [
        [2, 2, 1],
        [1, 2, 1],
        [1, 2, 2]
    ],
    "Easy 9 (Orig 5)": [
        [1, 3, 3],
        [1, 2, 1],
        [3, 3, 1]
    ]
};

function analyzeAll() {
    console.log("Analyzing logic...");
    const sortedTutorials = analyzeSet(tutorialLevels);
    const sortedEasy = analyzeSet(easyLevels);

    const output = {
        tutorials: sortedTutorials.map(r => r.grid),
        easy: sortedEasy.map(r => r.grid),
        debug: {
            t: sortedTutorials.map(r => ({ n: r.name, c: r.count })),
            e: sortedEasy.map(r => ({ n: r.name, c: r.count }))
        }
    };

    fs.writeFileSync('sorted_levels.json', JSON.stringify(output, null, 2));
    console.log("Saved sorted levels to sorted_levels.json");
}

function analyzeSet(levelMap) {
    const results = [];
    for (const [name, grid] of Object.entries(levelMap)) {
        const count = countSolutions(grid);
        results.push({ name, count, grid });
    }
    // Sort Descending (Easier first)
    return results.sort((a, b) => b.count - a.count);
}

function countSolutions(startGrid) {
    let count = 0;
    const limit = 1000;
    const stack = [{ grid: startGrid, target: 1, depth: 0 }];

    while (stack.length > 0) {
        const { grid, target, depth } = stack.pop();

        if (isCleared(grid)) {
            count++;
            if (count >= limit) return limit;
            continue;
        }

        if (depth > 15) continue;

        const rows = grid.length;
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

analyzeAll();
