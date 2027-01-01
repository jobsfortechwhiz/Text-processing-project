const fs = require("fs");

const file = "app.js";
let source = fs.readFileSync(file, "utf8");

const start = source.indexOf("// FILE GENERATOR: VISUAL HTML/CSS BUILDER COMPONENTS");
const end = source.indexOf("// FILE GENERATOR: HTML/CSS BUILDER ACTIONS", start);

if (start < 0 || end < 0) {
    console.error("ERROR: Catalogue section not found. No changes made.");
    process.exit(1);
}

const replacement = `// FILE GENERATOR: VISUAL HTML/CSS BUILDER COMPONENTS
[
    ["Section", "section"],
    ["Container", "container"],
    ["Navigation", "nav"],
    ["Header", "header"],
    ["Footer", "footer"],
    ["Divider", "hr"],
    ["Spacer", "spacer"],
    ["Heading", "heading"],
    ["Paragraph", "paragraph"],
    ["Text", "text"],
    ["Quote", "blockquote"],
    ["Link", "link"],
    ["Code", "code"],
    ["Bullet List", "ul"],
    ["Number List", "ol"],
    ["Form", "form"],
    ["Label", "label"],
    ["Input", "input"],
    ["Text Area", "textarea"],
    ["Checkbox", "checkbox"],
    ["Radio Button", "radio"],
    ["Dropdown", "select"],
    ["Button", "button"],
    ["Image", "image"],
    ["Audio", "audio"],
    ["Video", "video"],
    ["Figure", "figure"],
    ["Table", "table"],
    ["Progress", "progress"]
].forEach(([name, component]) =>
    addTool(
        "file-generator",
        \`Add \${name}\`,
        \`builder:\${component}\`,
        "HTML/CSS Builder",
        \`visual builder component element \${name} html css\`
    )
);

// `;

const backup = file + ".backup_builder_" +
    new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14);

fs.copyFileSync(file, backup);
source = source.slice(0, start) + replacement + source.slice(end);
fs.writeFileSync(file, source, "utf8");

console.log("Builder catalogue corrected.");
console.log("Backup:", backup);
