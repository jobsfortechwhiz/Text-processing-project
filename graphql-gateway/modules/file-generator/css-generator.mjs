export function generateCss(data) {
    if (!Array.isArray(data)) {
        if (data && Array.isArray(data.columns)) {
            data = data.columns;
        } else {
            throw new Error("CSS generation requires an array of fields.");
        }
    }

    const lines = [
        "/* Generated CSS */",
        "",
        ":root {"
    ];

    data.forEach(item => {
        const key = String(item?.key ?? "").trim();
        if (!key) return;

        const property = key
            .replace(/[^A-Za-z0-9_-]/g, "-")
            .toLowerCase();

        const value = String(item.value ?? "").trim();
        if (!value) return;

        lines.push(`    --${property}: ${value};`);
    });

    lines.push(
        "}",
        "",
        ".generated-data {",
        "    display: flex;",
        "    flex-direction: column;",
        "    gap: 12px;",
        "    padding: 20px;",
        "}",
        "",
        ".data-field {",
        "    display: flex;",
        "    justify-content: space-between;",
        "    align-items: center;",
        "    padding: 12px;",
        "    border: 1px solid #ddd;",
        "    border-radius: 8px;",
        "}",
        "",
        ".data-field strong {",
        "    font-weight: 600;",
        "}"
    );

    return lines.join("\n");
}
