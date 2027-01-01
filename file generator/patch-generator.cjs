const fs = require("fs");

const file = "file-generator.js";
let source = fs.readFileSync(file, "utf8");

const marker = "         * TARGET CHANGE";
const position = source.indexOf(marker);

if (position < 0) {
    console.error("ERROR: TARGET CHANGE marker not found.");
    process.exit(1);
}

if (source.includes("Portal deep links: focus only")) {
    console.log("Handler already exists.");
    process.exit(0);
}

const handler = `
        // Portal deep links: focus only; never activate controls.
        const portalOperation =
            new URLSearchParams(window.location.search)
                .get("operation") || "";

        let portalTarget = null;

        if (portalOperation.startsWith("builder:")) {
            const component = portalOperation.slice(8);
            if (/^[a-z-]+$/.test(component)) {
                portalTarget = document.querySelector(
                    '[data-html-add="' + component + '"]'
                );
            }
        } else if (portalOperation.startsWith("builder-action:")) {
            const action = portalOperation.slice(15);
            const targets = {
                bold: "#htmlBoldBtn",
                italic: "#htmlItalicBtn",
                underline: "#htmlUnderlineBtn",
                "align-left": "#htmlAlignLeftBtn",
                "align-center": "#htmlAlignCenterBtn",
                "align-right": "#htmlAlignRightBtn",
                justify: '[data-align="justify"]',
                preview: "#previewHtmlDesignBtn",
                "download-view": "#downloadVisualHtmlViewBtn",
                "download-code": "#downloadVisualHtmlCodeBtn",
                "download-html-css": "#downloadVisualHtmlBtn"
            };
            if (targets[action]) {
                portalTarget = document.querySelector(targets[action]);
            }
        } else if (portalOperation) {
            portalTarget = document.getElementById(portalOperation);
        }

        if (portalTarget) {
            portalTarget.focus();
            portalTarget.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        } else if (portalOperation) {
            console.warn("Portal operation control not found:", portalOperation);
        }

`;

const backup = file + ".backup_focus_" +
    new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);

fs.copyFileSync(file, backup);
source = source.slice(0, position) + handler + source.slice(position);
fs.writeFileSync(file, source, "utf8");

console.log("Backup:", backup);
console.log("Focus-only handler inserted.");
