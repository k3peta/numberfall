
import fs from 'fs';
const appPath = 'src/App.jsx';
let app = fs.readFileSync(appPath, 'utf-8');

if (app.includes("// 10 seconds idle")) {
    app = app.replace("10000); // 10 seconds idle", "7000); // 7 seconds idle");
    fs.writeFileSync(appPath, app);
    console.log("Updated auto hint timer to 7 seconds.");
} else {
    console.error("Could not find auto hint timer string.");
}
