const fs = require("fs");
const path = require("path");

const possibleAssetDirs = [
  path.join(".output", "public", "assets"),
  path.join("dist", "assets"),
];

let assetsDir = null;
let jsFile = null;
let cssFile = null;

for (const dir of possibleAssetDirs) {
  if (fs.existsSync(dir)) {
    const files = fs.readdirSync(dir);
    const foundJs = files.find((f) => f.startsWith("index.") && f.endsWith(".js"));
    const foundCss = files.find((f) => f.startsWith("index.") && f.endsWith(".css"));
    if (foundJs) {
      assetsDir = dir;
      jsFile = foundJs;
      cssFile = foundCss;
      break;
    }
  }
}

if (!jsFile) {
  console.warn("No index JS asset found in expected asset directories");
  console.warn("Searched:", possibleAssetDirs);
  // Don't fail the build — electron can still run in dev mode
  process.exit(0);
}

console.log(`Found JS asset: ${jsFile}`);

// Ensure .output/public/ exists
const publicDir = path.join(".output", "public");
fs.mkdirSync(publicDir, { recursive: true });

// Copy root index.html to .output/public/
fs.copyFileSync(
  path.join("index.html"),
  path.join(publicDir, "index.html")
);

// Fix the script src and add CSS link
let html = fs.readFileSync(
  path.join(publicDir, "index.html"),
  "utf-8"
);
html = html.replace('/src/main.tsx', `/assets/${jsFile}`);

// Inject CSS link before closing </head> if not already present
if (cssFile && !html.includes(`assets/${cssFile}`)) {
  html = html.replace(
    "</head>",
    `    <link rel="stylesheet" href="/assets/${cssFile}">\n  </head>`
  );
}

fs.writeFileSync(
  path.join(publicDir, "index.html"),
  html
);

console.log(`Copied index.html with asset: /assets/${jsFile}${cssFile ? ` and css: /assets/${cssFile}` : ""}`);