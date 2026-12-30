import fs from "fs";
import path from "path";
import JavaScriptObfuscator from "javascript-obfuscator";

const srcPath = path.resolve("src/index.html");
const outDir = path.resolve("dist");
const outPath = path.join(outDir, "index.html");

fs.mkdirSync(outDir, { recursive: true });

let html = fs.readFileSync(srcPath, "utf8");
html = html.replace(/^\-\s*\{/m, "* {");

const startTag = '<script type="module">';
const endTag = "</script>";
const s = html.indexOf(startTag);
const e = html.indexOf(endTag, s);
if (s === -1 || e === -1) {
  throw new Error("Module script bulunamadı");
}

const moduleBody = html.slice(s + startTag.length, e);
const importLines = [];
const bodyLines = [];

for (const line of moduleBody.split("\n")) {
  if (/^\s*import\s+/.test(line)) importLines.push(line.trim());
  else bodyLines.push(line);
}

const codeToObfuscate = bodyLines.join("\n");
const obfuscated = JavaScriptObfuscator.obfuscate(codeToObfuscate, {
  compact: true,
  controlFlowFlattening: false,
  stringArray: true,
  stringArrayThreshold: 0.75,
  identifierNamesGenerator: "hexadecimal",
  renameGlobals: false,
  reservedNames: ["resolveLetter", "ACTIVE_LETTER"]
}).getObfuscatedCode();

const rebuiltModule = `${importLines.join("\n")}\n${obfuscated}`;
const finalHtml = html.slice(0, s + startTag.length) + rebuiltModule + html.slice(e);

fs.writeFileSync(outPath, finalHtml, "utf8");
console.log("Üretildi:", outPath);
