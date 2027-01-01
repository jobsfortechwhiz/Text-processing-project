const fs = require("fs");
const file = "json-formatter.js";
let source = fs.readFileSync(file, "utf8");

if (source.includes("JSON Formatter portal deep links")) {
    console.log("Portal handler already exists.");
    process.exit(0);
}

const handler = `

// JSON Formatter portal deep links: focus only; never activate controls.
document.addEventListener("DOMContentLoaded", function () {
    const operation =
        new URLSearchParams(window.location.search).get("operation") || "";

    if (!operation) return;

    const target = document.getElementById(operation);

    if (target) {
        target.focus();
        target.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    } else {
        console.warn("Portal operation control not found:", operation);
    }
});
`;

const backup = file + ".backup_portal_" +
    new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);

fs.copyFileSync(file, backup);
fs.writeFileSync(file, source + handler, "utf8");

console.log("Backup:", backup);
console.log("JSON Formatter portal handler appended.");
