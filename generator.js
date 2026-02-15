
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ----------------------
// 1. 共通ロジック
// ----------------------

function hashState(grid, target) {
    return target + ':' + grid.map(row => row.join(',')).join(';');
}

function copyGrid(grid) {
    return grid.map(row => [...row]);
}

function simulateStep(grid, r, c, size) {
    let newGrid = copyGrid(grid);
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
        let isEmpty = true;
        for (let row = 0; row < height; row++) {
            if (newGrid[row][col] !== null) {
                isEmpty = false;
                break;
            }
        }
        if (!isEmpty) {
            const colData = [];
            for (let row = 0; row < height; row++) {
                colData.push(newGrid[row][col]);
            }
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

// 難易度分析: 試行回数を増やして精度向上
function analyzeDifficulty(startGrid, size) {
    let wins = 0;
    const TRIALS = 200; // 精度向上のため増やす (50 -> 200)

    for (let i = 0; i < TRIALS; i++) {
        let currentGrid = copyGrid(startGrid);
        let currentTarget = 1;
        let moves = 0;
        let stuck = false;

        while (currentGrid.flat().some(x => x !== null)) {
            const candidates = [];
            for (let r = 0; r < size; r++) {
                for (let c = 0; c < size; c++) {
                    if (currentGrid[r][c] === currentTarget) candidates.push([r, c]);
                }
            }

            if (candidates.length === 0) {
                stuck = true; break;
            }

            const choice = candidates[Math.floor(Math.random() * candidates.length)];
            currentGrid = simulateStep(currentGrid, choice[0], choice[1], size);
            currentTarget = (currentTarget % 3) + 1;
            moves++;
            if (moves > 100) { stuck = true; break; }
        }
        if (!stuck) wins++;
    }
    return wins;
}

function isSolvableDFS(grid, target, size) {
    const visited = new Set();
    const stack = [{ g: grid, t: target }];
    let count = 0;

    while (stack.length > 0) {
        count++;
        if (count > 20000) break;

        const { g, t } = stack.pop();
        const remaining = g.flat().filter(x => x !== null).length;
        if (remaining === 0) return true;

        const h = hashState(g, t);
        if (visited.has(h)) continue;
        visited.add(h);

        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (g[r][c] === t) {
                    const nextG = simulateStep(g, r, c, size);
                    stack.push({ g: nextG, t: (t % 3) + 1 });
                }
            }
        }
    }
    return false;
}

function generateSymmetricGrid(size) {
    const grid = Array(size).fill(null).map(() => Array(size).fill(1));
    const center = Math.floor(size / 2);
    const type = Math.floor(Math.random() * 4);

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            grid[r][c] = Math.floor(Math.random() * 3) + 1;
        }
    }

    if (type === 0) { // 左右
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < center; c++) {
                grid[r][size - 1 - c] = grid[r][c];
            }
        }
    } else if (type === 1) { // 上下
        for (let r = 0; r < center; r++) {
            for (let c = 0; c < size; c++) {
                grid[size - 1 - r][c] = grid[r][c];
            }
        }
    } else if (type === 2) { // 180度
        for (let r = 0; r <= center; r++) {
            for (let c = 0; c < size; c++) {
                if (r === center && c > center) continue;
                grid[size - 1 - r][size - 1 - c] = grid[r][c];
            }
        }
    } else { // 4方向
        for (let r = 0; r <= center; r++) {
            for (let c = 0; c <= center; c++) {
                const val = grid[r][c];
                grid[r][size - 1 - c] = val;
                grid[size - 1 - r][c] = val;
                grid[size - 1 - r][size - 1 - c] = val;
            }
        }
    }
    return grid;
}

function generatePatternGrid(size) {
    const grid = Array(size).fill(null).map(() => Array(size).fill(1));
    const type = Math.floor(Math.random() * 5);
    const v1 = Math.floor(Math.random() * 3) + 1;
    let v2 = (v1 % 3) + 1;
    if (v2 === v1) v2 = (v2 % 3) + 1;

    if (type === 0) { // 市松
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                grid[r][c] = (r + c) % 2 === 0 ? v1 : v2;
            }
        }
    }
    else if (type === 1) { // 枠
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (r === 0 || r === size - 1 || c === 0 || c === size - 1) {
                    grid[r][c] = v1;
                } else {
                    grid[r][c] = v2;
                }
            }
        }
    }
    else if (type === 2) { // 縦
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                grid[r][c] = c % 2 === 0 ? v1 : v2;
            }
        }
    }
    else if (type === 3) { // 横
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                grid[r][c] = r % 2 === 0 ? v1 : v2;
            }
        }
    }
    else { // X
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                grid[r][c] = v2;
            }
            grid[r][r] = v1;
            grid[r][size - 1 - r] = v1;
        }
    }
    return grid;
}

// ----------------------
// 2. 生成メイン
// ----------------------

function generateLevelSet(size, count, poolSize) {
    console.log(`Generating ${count} levels for ${size}x${size}...`);
    const candidates = [];
    let attempts = 0;

    while (candidates.length < poolSize && attempts < poolSize * 10) {
        attempts++;
        if (attempts % 100 === 0) process.stdout.write('.');

        const grid = Math.random() > 0.5 ? generateSymmetricGrid(size) : generatePatternGrid(size);

        if (isSolvableDFS(grid, 1, size)) {
            const easeScore = analyzeDifficulty(grid, size);
            candidates.push({ grid, score: easeScore });
        }
    }
    console.log(`\nFound ${candidates.length} candidates.`);

    // スコア降順（大きい＝簡単 → 小さい＝難しい）
    candidates.sort((a, b) => b.score - a.score);

    const uniqueSet = new Set();
    const result = [];
    for (const c of candidates) {
        if (result.length >= count) break;
        const h = hashState(c.grid, 1);
        if (!uniqueSet.has(h)) {
            uniqueSet.add(h);
            result.push(c.grid);
        }
    }
    return result;
}

// 500個候補を作成し、スコアでソートして100個選抜
const mainLevels = generateLevelSet(5, 100, 500);
// 100個候補を作成し、5個選抜
const tutorialLevels = generateLevelSet(3, 5, 100);

const outputPath = path.join(__dirname, 'src', 'levels.js');
const fileContent = `
export const levels = ${JSON.stringify(mainLevels, null, 2)};
export const tutorialLevels = ${JSON.stringify(tutorialLevels, null, 2)};
`;

fs.writeFileSync(outputPath, fileContent);
console.log(`Done! Saved to src/levels.js`);
