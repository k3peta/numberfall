
import fs from 'fs';
const appPath = 'src/App.jsx';
let content = fs.readFileSync(appPath, 'utf-8');

// 1. encodeProgress
content = content.replace(
    /const encodeProgress = \(m, t\) => \{\s*try \{\s*const data = JSON\.stringify\(\{ m, t, s: 'nf' \}\);\s*return btoa\(data\);\s*\} catch \(e\) \{ return ''; \}\s*\};/,
    `const encodeProgress = (h, e, t) => {
    try {
        const data = JSON.stringify({ h, e, t, s: 'nf' });
        return btoa(data);
    } catch (e) { return ''; }
};`
);

// 2. decodeProgress Logic
const decodeRegex = /const decodeProgress = \(code\) => \{[\s\S]*?return null;\s*\} catch \(e\) \{ return null; \}\s*\};/;
const newDecode = `const decodeProgress = (code) => {
    try {
        const str = atob(code);
        const data = JSON.parse(str);
        if (data.s === 'nf') {
            // Compatibility: Old {m, t} -> New {h, e, t}
            // m -> Hard
            // t -> Easy (Old Tutorial)
            
            const h = (data.h !== undefined) ? data.h : (data.m || 0);
            
            // If explicit 'e' exists, use it. Else fall back to 't' (old tutorial).
            const e = (data.e !== undefined) ? data.e : (data.t || 0);
            
            // If explicit 'e' exists means it's new format, so 't' means new tutorial.
            // If 'e' doesn't exist, it's old format, so 't' was old tutorial (which maps to Easy).
            // In old format, we should probably set new 't' to 0.
            
            let t = 0;
            if (data.e !== undefined) {
                // New format
                t = data.t || 0;
            } else {
                // Old format: data.t was Easy. New t (Tutorial) should be 0 (or unlocked?).
                t = 0;
            }

            return { h, e, t };
        }
        return null;
    } catch (e) { return null; }
};`;

content = content.replace(decodeRegex, newDecode);

// 3. TransferModal Definition matches
content = content.replace(
    /function TransferModal\(\{ isOpen, onClose, maxMain, maxTut, onImport \}\) \{/,
    "function TransferModal({ isOpen, onClose, maxHard, maxEasy, maxTut, onImport }) {"
);

// 4. Usage in TransferModal
content = content.replace(
    "const currentCode = encodeProgress(maxMain, maxTut);",
    "const currentCode = encodeProgress(maxHard, maxEasy, maxTut);"
);

// 5. handleImport usage
content = content.replace(
    "onImport(data.m, data.t);",
    "onImport(data.h, data.e, data.t);"
);

fs.writeFileSync(appPath, content);
console.log("TransferModal and progress encoding logic fixed.");
