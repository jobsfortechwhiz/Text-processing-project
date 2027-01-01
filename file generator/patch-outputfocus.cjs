const fs = require("fs");
const file = "file-generator.js";
let source = fs.readFileSync(file, "utf8");

const oldText = `        } else if (portalOperation) {
            portalTarget = document.getElementById(portalOperation);
        }`;

const newText = `        } else if (portalOperation) {
            const isOutputType =
                Array.from(targetType.options).some(
                    option => option.value === portalOperation
                );

            portalTarget = isOutputType
                ? targetType
                : document.getElementById(portalOperation);
        }`;

if (!source.includes(oldText)) {
    console.error("Exact fallback block not found. No changes made.");
    process.exit(1);
}

if (source.includes("const isOutputType =")) {
    console.log("Output-type focus fix already exists.");
    process.exit(0);
}

const backup = file + ".backup_outputfocus_" +
    new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);

fs.copyFileSync(file, backup);
source = source.replace(oldText, newText);
fs.writeFileSync(file, source, "utf8");

console.log("Backup:", backup);
console.log("Output-type focus fix applied.");
