import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.join(__dirname, "..", "src");

function walk(dir, files = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, files);
    else if (/\.(tsx|ts)$/.test(ent.name)) files.push(p);
  }
  return files;
}

function fixFile(filePath) {
  let content = fs.readFileSync(filePath, "utf8");
  const importRe = /import\s*\{([^}]+)\}\s*from\s*["']@phosphor-icons\/react["']/g;
  let match = importRe.exec(content);
  if (!match) return false;

  const specs = match[1].split(",").map((s) => s.trim()).filter(Boolean);
  const pairs = specs.map((spec) => {
    const alias = spec.match(/^(\w+)\s+as\s+(\w+)$/);
    if (alias) return { phosphor: alias[1], local: alias[2] };
    return { phosphor: spec, local: spec };
  });

  let changed = false;
  for (const { phosphor, local } of pairs) {
    if (local !== phosphor) {
      const re = new RegExp(`<${local}(\\s|\\/)`, "g");
      const reClose = new RegExp(`</${local}>`, "g");
      if (re.test(content) || reClose.test(content)) {
        content = content.replace(new RegExp(`<${local}(\\s|\\/)`, "g"), `<${phosphor}$1`);
        content = content.replace(new RegExp(`</${local}>`, "g"), `</${phosphor}>`);
        changed = true;
      }
      // icon: LocalName in object literals
      content = content.replace(new RegExp(`\\bicon:\\s*${local}\\b`, "g"), `icon: ${phosphor}`);
      content = content.replace(new RegExp(`\\bIcon:\\s*${local}\\b`, "g"), `Icon: ${phosphor}`);
    }
  }

  const phosphorNames = [...new Set(pairs.map((p) => p.phosphor))];
  const newImport = `import { ${phosphorNames.join(", ")} } from "@phosphor-icons/react"`;
  const newContent = content.replace(importRe, newImport);
  if (newContent !== content) {
    fs.writeFileSync(filePath, newContent);
    return true;
  }
  return changed;
}

const fixed = [];
for (const file of walk(srcDir)) {
  if (fixFile(file)) fixed.push(path.relative(path.join(__dirname, ".."), file));
}
console.log("Fixed", fixed.length, "files");
