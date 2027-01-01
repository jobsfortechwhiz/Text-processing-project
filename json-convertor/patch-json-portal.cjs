const fs = require("fs");
const file = "json-convertor.js";
let source = fs.readFileSync(file, "utf8");

if (source.includes("JSON Converter portal deep links")) {
    console.log("Portal handler already exists.");
    process.exit(0);
}

const handler = `

// JSON Converter portal deep links: focus only; never activate controls.
document.addEventListener("DOMContentLoaded", function () {
    const operation =
        new URLSearchParams(window.location.search).get("operation") || "";

    if (!operation) return;

    let target = document.getElementById(operation);

    if (!target) {
        target = Array.from(
            document.querySelectorAll("button[onclick]")
        ).find(button =>
            (button.getAttribute("onclick") || "")
                .includes(operation + "(")
        );
    }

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
console.log("JSON Converter portal handler appended.");
