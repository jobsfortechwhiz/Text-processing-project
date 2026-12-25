function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

const TAGS = {
    text: "span",
    heading: "h1",
    paragraph: "p",
    link: "a",
    image: "img",
    button: "button",
    input: "input",
    textarea: "textarea",
    select: "select",
    checkbox: "input",
    radio: "input",
    form: "form",
    table: "table",
    list: "ul",
    video: "video",
    audio: "audio",
    iframe: "iframe",
    div: "div",
    section: "section",
    article: "article",
    header: "header",
    footer: "footer",
    nav: "nav",
    main: "main",
    label: "label",
    email: "input",
    password: "input",
    number: "input",
    date: "input",
    datetime: "input",
    file: "input",
    hidden: "input"
};

const INPUT_TYPES = {
    email: "email",
    password: "password",
    number: "number",
    date: "date",
    datetime: "datetime-local",
    file: "file",
    hidden: "hidden",
    checkbox: "checkbox",
    radio: "radio",
    input: "text"
};

export function generateHtml(data) {
    if (!Array.isArray(data)) {
        if (data && Array.isArray(data.columns)) {
            data = data.columns;
        } else {
            throw new Error("HTML generation requires an array of fields.");
        }
    }

    const lines = [
        "<!DOCTYPE html>",
        '<html lang="en">',
        "<head>",
        '    <meta charset="UTF-8">',
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0">',
        "    <title>Generated Design</title>",
        "</head>",
        "",
        "<body>",
        '    <main class="generated-page">',
        '        <section class="generated-layout">'
    ];

    data.forEach((item, index) => {
        const key = String(item?.key ?? "").trim();
        if (!key) return;

        const values = Array.isArray(item.values) && item.values.length
            ? item.values
            : [item.value ?? ""];

        const safeName = key.toLowerCase()
            .replace(/[^a-z0-9_-]+/g, "-")
            .replace(/^-+|-+$/g, "");

        const type = String(item.type ?? "").trim().toLowerCase();
        const tag = TAGS[type] || "p";

        if (tag === "ul") {
            const listId = `generated-${safeName}-${index}-0`;
            const listClass = `generated-item generated-${safeName}`;
            lines.push(`            <ul id="${listId}" class="${listClass}" data-node-id="node-${index}-0">`);
            values.forEach(value => {
                lines.push(`                <li>${escapeHtml(value)}</li>`);
            });
            lines.push("            </ul>");
            return;
        }

        values.forEach((value, valueIndex) => {
            const escaped = escapeHtml(value);
            const id = `generated-${safeName}-${index}-${valueIndex}`;
            const className = `generated-item generated-${safeName}`;
            const nodeId = `node-${index}-${valueIndex}`;
            const attrs = `id="${id}" class="${className}" data-node-id="${nodeId}"`;

            switch (tag) {
                case "img":
                    lines.push(`            <img ${attrs} src="${escaped}" alt="${escapeHtml(key)}">`);
                    break;

                case "input":
                    lines.push(`            <label for="${id}">Input</label>`);
                    lines.push(`            <input ${attrs} type="${INPUT_TYPES[type] || "text"}" value="${escaped}">`);
                    break;

                case "a":
                    lines.push(`            <a ${attrs} href="${escaped}">${escapeHtml(key)}</a>`);
                    break;

                case "button":
                    lines.push(`            <button ${attrs} type="button">${escaped}</button>`);
                    break;

                case "textarea":
                    lines.push(`            <textarea ${attrs}>${escaped}</textarea>`);
                    break;

                case "select":
                    lines.push(`            <select ${attrs}>`);
                    lines.push(`                <option value="${escaped}">${escaped}</option>`);
                    lines.push("            </select>");
                    break;

                case "video":
                case "audio":
                    lines.push(`            <${tag} ${attrs} controls>`);
                    lines.push(`                <source src="${escaped}">`);
                    lines.push(`            </${tag}>`);
                    break;

                case "iframe":
                    lines.push(`            <iframe ${attrs} src="${escaped}" title="Embedded content"></iframe>`);
                    break;

                default:
                    lines.push(`            <${tag} ${attrs}>${escaped}</${tag}>`);
            }
        });
    });

    lines.push(
        "        </section>",
        "    </main>",
        "",
        "</body>",
        "</html>"
    );

    return lines.join("\n");
}
