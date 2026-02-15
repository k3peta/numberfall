import { levels, tutorialLevels } from './src/levels.js';

console.log('=== Main Levels Check ===');
console.log(`Total main levels: ${levels.length}`);

for (let i = 0; i < Math.min(10, levels.length); i++) {
    const level = levels[i];
    if (!level) {
        console.log(`Level ${i + 1}: MISSING`);
        continue;
    }
    if (!Array.isArray(level)) {
        console.log(`Level ${i + 1}: NOT AN ARRAY (type: ${typeof level})`);
        continue;
    }
    if (level.length !== 5) {
        console.log(`Level ${i + 1}: WRONG SIZE (${level.length} rows instead of 5)`);
        continue;
    }
    const allRowsValid = level.every(row => Array.isArray(row) && row.length === 5);
    if (!allRowsValid) {
        console.log(`Level ${i + 1}: INVALID ROWS`);
        const rowInfo = level.map((row, idx) => `Row ${idx}: ${Array.isArray(row) ? row.length : 'not array'}`).join(', ');
        console.log(`  ${rowInfo}`);
        continue;
    }
    console.log(`Level ${i + 1}: ✓ OK (5x5)`);
}

console.log('\n=== Tutorial Levels Check ===');
console.log(`Total tutorial levels: ${tutorialLevels.length}`);

for (let i = 0; i < tutorialLevels.length; i++) {
    const level = tutorialLevels[i];
    if (!level) {
        console.log(`Tutorial ${i + 1}: MISSING`);
        continue;
    }
    if (!Array.isArray(level)) {
        console.log(`Tutorial ${i + 1}: NOT AN ARRAY`);
        continue;
    }
    if (level.length !== 3) {
        console.log(`Tutorial ${i + 1}: WRONG SIZE (${level.length} rows instead of 3)`);
        continue;
    }
    const allRowsValid = level.every(row => Array.isArray(row) && row.length === 3);
    if (!allRowsValid) {
        console.log(`Tutorial ${i + 1}: INVALID ROWS`);
        continue;
    }
    console.log(`Tutorial ${i + 1}: ✓ OK (3x3)`);
}
