"use strict";

const MODULES = {
    "code-diff": {
        name: "Code Diff",
        url: "http://localhost:8086/index.html"
    },
    "file-converter": {
        name: "File Converter",
        url: "http://localhost:8081/index2.html"
    },
    "file-generator": {
        name: "File Generator",
        url: "http://localhost:8082/index.html"
    },
    "json-converter": {
        name: "JSON Converter",
        url: "http://localhost:8083/json-convertor.html"
    },
    "json-diff": {
        name: "JSON Diff",
        url: "http://localhost:8085/json-diff.html"
    },
    "json-formatter": {
        name: "JSON Formatter",
        url: "http://localhost:8084/json-formatter.html"
    }
};

const tools = [];

function addTool(module, name, operation, category, keywords = "") {
    tools.push({ module, name, operation, category, keywords });
}

// CODE DIFF
addTool("code-diff", "Compare Code", "compare", "Compare", "compare files differences");
[
    ["Add at end of file", "append"],
    ["Add at beginning of file", "prepend"],
    ["Replace an existing code section", "replace"],
    ["Insert before an existing code section", "insert-before"],
    ["Insert after an existing code section", "insert-after"],
    ["Delete an existing code section", "delete"]
].forEach(([name, operation]) =>
    addTool("code-diff", name, operation, "Patch", "patch edit code")
);

// FILE CONVERTER
[
    ["Text to PDF", "text-pdf"],
    ["Images to PDF", "image-pdf"],
    ["Excel to PDF", "excel-pdf"],
    ["Word to PDF", "word-pdf"],
    ["PowerPoint to PDF", "ppt-pdf"],
    ["PDF to Text", "pdf-text"],
    ["PDF to Word", "pdf-word"],
    ["PDF to Excel", "pdf-excel"],
    ["PDF to PowerPoint", "pdf-ppt"],
    ["Merge PDF", "merge-pdf"],
    ["Merge Excel", "merge-excel"],
    ["Merge Word", "merge-word"],
    ["Merge PowerPoint", "merge-ppt"],
    ["Merge Images", "merge-images"],
    ["Merge Different File Types", "merge-mixed"],
    ["Split PDF", "split-pdf"],
    ["PDF to Images", "pdf-images"],
    ["Optimize Images", "image-optimize"]
].forEach(([name, operation]) =>
    addTool("file-converter", name, operation, "Convert / Manage", "file document")
);

// FILE GENERATOR: OUTPUT TYPES
[
    ["JSON", "json"], ["YAML", "yaml"], ["SQL", "sql"],
    ["CSV", "csv"], ["XML", "xml"], ["Text", "txt"],
    ["PHP", "php"], ["Java", "java"], ["Kotlin", "kotlin"],
    ["C#", "csharp"], ["C++", "cpp"], ["Go", "go"],
    ["Python", "python"], ["JavaScript", "javascript"],
    ["Rust", "rust"], ["C", "c"], ["HTML", "html"],
    ["CSS", "css"], ["TypeScript", "typescript"]
].forEach(([name, target]) =>
    addTool(
        "file-generator",
        `Generate ${name}`,
        target,
        "Generate",
        `file generator output ${name} source code`
    )
);

// FILE GENERATOR: SQL DESIGNER
[
    ["Add SQL Table", "sqlAddTableBtn"],
    ["Add SQL Column", "sqlAddColumnBtn"],
    ["Add SQL Record", "sqlAddRecordBtn"],
    ["Add SQL Relationship", "sqlAddRelationshipBtn"],
    ["Add First SQL Row", "emptyAddRowBtn"],
    ["Generate SQL Database", "generateSqlDesignerBtn"]
].forEach(([name, operation]) =>
    addTool("file-generator", name, operation, "SQL Designer", "database schema")
);

// FILE GENERATOR: VISUAL HTML/CSS BUILDER COMPONENTS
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
        `Add ${name}`,
        `builder:${component}`,
        "HTML/CSS Builder",
        `visual builder component element ${name} html css`
    )
);

// // FILE GENERATOR: HTML/CSS BUILDER ACTIONS
[
    ["Bold Text", "bold"],
    ["Italic Text", "italic"],
    ["Underline Text", "underline"],
    ["Align Left", "align-left"],
    ["Align Center", "align-center"],
    ["Align Right", "align-right"],
    ["Justify Text", "justify"],
    ["Preview Design", "preview"],
    ["Download HTML View", "download-view"],
    ["Download Code", "download-code"],
    ["Download HTML and CSS", "download-html-css"]
].forEach(([name, operation]) =>
    addTool(
        "file-generator",
        name,
        `builder-action:${operation}`,
        "HTML/CSS Builder",
        "visual builder design formatting export"
    )
);

// JSON CONVERTER: 24 FORMAT PAIRS = 48 DIRECTIONS
const jsonPairs = [
    ["CSV", "jsonToCsvBtn", "csvToJsonBtn"],
    ["XML", "jsonToXmlBtn", "xmlToJsonBtn"],
    ["YAML", "jsonToYamlBtn", "yamlToJsonBtn"],
    ["Avro", "jsonToAvroBtn", "avroToJsonBtn"],
    ["Base64", "jsonToBase64Btn", "Base64ToJsonBtn"],
    ["SQL", "jsonToSql", "sqlToJsonBtn"],
    ["Properties", "jsonToProperties", "propertiesToJsonBtn"],
    ["INI", "btn-json-to-ini", "btn-ini-to-json"],
    ["HCL", "btn-json-to-hcl", "btn-hcl-to-json"],
    ["GraphQL", "btn-json-to-graphql", "btn-graphql-to-json"],
    ["Excel", "btn-json-to-excel", "btn-excel-to-json"],
    ["TSV", "jsonToTsvBtn", "TsvTojsonBtn"],
    ["Markdown", "jsonToMarkdownBtn", "MarkdownTojsonBtn"],
    ["HTML", "jsonToHtmlBtn", "HtmlTojsonBtn"],
    ["BSON", "json-to-bson-btn", "bsonToJsonBtn"],
    ["Java Class", "jsonToJavaBtn", "javaToJsonBtn"],
    ["Python", "jsonToPython", "pythonToJson"],
    ["JavaScript", "jsonToJavaScript", "javascriptToJson"],
    ["TypeScript", "jsonToTypeScript", "typeScriptToJson"],
    ["C#", "jsonToCSharp", "cSharpToJson"],
    ["PHP", "jsonToPhp", "phpToJson"],
    ["C++", "jsonToCPlusPlus", "cPlusPlusToJson"],
    ["Go", "jsonToGo", "goToJson"],
    ["Kotlin", "jsonToKotlin", "kotlinToJson"]
];

jsonPairs.forEach(([format, toId, fromId]) => {
    addTool(
        "json-converter",
        `JSON to ${format}`,
        toId,
        "JSON Conversion",
        `convert json ${format} export`
    );
    addTool(
        "json-converter",
        `${format} to JSON`,
        fromId,
        "JSON Conversion",
        `convert ${format} json import`
    );
});

addTool("json-converter", "CSV to SQL", "csvToSqlBtn", "Data Conversion", "convert csv sql");
addTool("json-converter", "SQL to CSV", "sqlToCsvBtn", "Data Conversion", "convert sql csv");

// JSON DIFF
[
    ["Compare JSON", "diffBtn"],
    ["Patch JSON", "patchBtn"],
    ["Merge JSON", "mergeBtn"],
    ["Merge JSON Patch", "mergePatchBtn"]
].forEach(([name, operation]) =>
    addTool("json-diff", name, operation, "JSON Diff", "compare patch merge")
);

// JSON FORMATTER
[
    ["Format JSON", "formatBtn"],
    ["Minify JSON", "minifyBtn"],
    ["Validate JSON", "validateBtn"],
    ["Escape JSON", "escapeBtn"],
    ["Unescape JSON", "unescapeBtn"],
    ["Sort JSON Keys", "sortKeysBtn"],
    ["Remove Duplicate JSON Items", "removeDuplicateBtn"],
    ["Flatten JSON", "flattenBtn"],
    ["Unflatten JSON", "unflattenBtn"],
    ["Convert JSON to CSV", "jsonToCsvBtn"]
].forEach(([name, operation]) =>
    addTool("json-formatter", name, operation, "JSON Formatting", "format minify validate transform")
);

// PORTAL ELEMENTS
const searchInput = document.getElementById("globalSearch");
const catalogue = document.getElementById("toolCatalogue");
const emptyState = document.getElementById("emptyState");
const resultsSummary = document.getElementById("resultsSummary");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const filterButtons = [...document.querySelectorAll(".filter-chip")];

let activeModule = "all";

function openTool(tool) {
    const module = MODULES[tool.module];
    if (!module) return;

    const url = new URL(module.url);
    url.searchParams.set("operation", tool.operation);

    window.open(url.toString(), "_blank", "noopener");
}

function renderCatalogue() {
    const query = searchInput.value.trim().toLowerCase();

    const filtered = tools.filter(tool => {
        const matchesModule =
            activeModule === "all" || tool.module === activeModule;

        const searchable = [
            tool.name,
            tool.operation,
            tool.category,
            tool.keywords,
            MODULES[tool.module].name
        ].join(" ").toLowerCase();

        return matchesModule && searchable.includes(query);
    });

    catalogue.replaceChildren();

    const grouped = new Map();

    filtered.forEach(tool => {
        if (!grouped.has(tool.module)) grouped.set(tool.module, []);
        grouped.get(tool.module).push(tool);
    });

    grouped.forEach((items, moduleId) => {
        const module = MODULES[moduleId];

        const card = document.createElement("section");
        card.className = "module-card";

        const header = document.createElement("div");
        header.className = "module-card-header";

        const heading = document.createElement("h3");
        heading.textContent = module.name;

        const count = document.createElement("span");
        count.className = "module-count";
        count.textContent = `${items.length} tools`;

        header.append(heading, count);

        const list = document.createElement("div");
        list.className = "tool-list";

        items.forEach(tool => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "tool-entry";
            button.addEventListener("click", () => openTool(tool));

            const name = document.createElement("span");
            name.className = "tool-entry-name";
            name.textContent = tool.name;

            const category = document.createElement("span");
            category.className = "tool-entry-category";
            category.textContent = tool.category;

            const arrow = document.createElement("span");
            arrow.className = "tool-entry-arrow";
            arrow.textContent = "›";

            button.append(name, category, arrow);
            list.append(button);
        });

        card.append(header, list);
        catalogue.append(card);
    });

    const hasResults = filtered.length > 0;
    emptyState.hidden = hasResults;
    catalogue.hidden = !hasResults;

    resultsSummary.textContent = query || activeModule !== "all"
        ? `${filtered.length} matching tools`
        : `${tools.length} tools across ${Object.keys(MODULES).length} modules`;
}

searchInput.addEventListener("input", renderCatalogue);

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        activeModule = button.dataset.module;

        filterButtons.forEach(item =>
            item.classList.toggle("active", item === button)
        );

        renderCatalogue();
    });
});

clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchInput.focus();
    renderCatalogue();
});

resetFiltersBtn.addEventListener("click", () => {
    activeModule = "all";
    searchInput.value = "";

    filterButtons.forEach(button =>
        button.classList.toggle("active", button.dataset.module === "all")
    );

    renderCatalogue();
    searchInput.focus();
});

document.addEventListener("keydown", event => {
    if (event.key === "/" &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
        event.preventDefault();
        searchInput.focus();
    }

    if (event.key === "Escape" && document.activeElement === searchInput) {
        searchInput.value = "";
        renderCatalogue();
    }
});

renderCatalogue();

