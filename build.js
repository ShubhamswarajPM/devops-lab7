const fs = require("node:fs");
const path = require("node:path");

const distDirectory = path.join(__dirname, "dist");
fs.mkdirSync(distDirectory, { recursive: true });

for (const file of ["app.js", "build.js", "package.json", "package-lock.json"]) {
  fs.copyFileSync(path.join(__dirname, file), path.join(distDirectory, file));
}

console.log("Application files copied to dist/");
