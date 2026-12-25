import {
    normalizeColumns,
    getRows,
    escapeCsv,
    escapeXml,
    escapeYaml
} from "./helpers.mjs";

export function generateJson(data) {
    return JSON.stringify(getRows(normalizeColumns(data)), null, 4);
}

export function generateYaml(data) {
    const columns = normalizeColumns(data);
    const rows = getRows(columns);

    return rows.map(row => {
        const entries = columns.map(column => {
            const value = row[column.key];

            return `  ${column.key}: ${
                value === null ? "null" : escapeYaml(value)
            }`;
        });

        return ["-", ...entries].join("\n");
    }).join("\n");
}

export function generateCsv(data) {
    const columns = normalizeColumns(data);
    const headers = columns.map(column => escapeCsv(column.key));
    const rows = getRows(columns);

    return [
        headers.join(","),
        ...rows.map(row =>
            columns.map(column => escapeCsv(
                row[column.key] === null ? "" : row[column.key]
            )).join(",")
        )
    ].join("\n");
}

export function generateXml(data) {
    const columns = normalizeColumns(data);
    const rows = getRows(columns);

    const elements = rows.map(row => {
        const fields = columns.map(column => {
            const safeKey = column.key.replace(/[^A-Za-z0-9_.-]/g, "_");
            const value = row[column.key] === null ? "" : row[column.key];

            return `    <${safeKey}>${escapeXml(value)}</${safeKey}>`;
        });

        return `  <record>\n${fields.join("\n")}\n  </record>`;
    });

    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        "<data>",
        ...elements,
        "</data>"
    ].join("\n");
}

export function generateTxt(data) {
    const columns = normalizeColumns(data);
    const rows = getRows(columns);

    return rows.map(row =>
        columns.map(column =>
            `${column.key}: ${row[column.key] ?? ""}`
        ).join("\n")
    ).join("\n\n");
}

export function generateNonSql(data, target) {
    const normalizedTarget = String(target ?? "").trim().toLowerCase();

    switch (normalizedTarget) {
        case "json":
            return generateJson(data);

        case "yaml":
        case "yml":
            return generateYaml(data);

        case "csv":
            return generateCsv(data);

        case "xml":
            return generateXml(data);

        case "txt":
        case "text":
            return generateTxt(data);

        default:
            throw new Error(`Non-SQL target is not implemented yet: ${normalizedTarget || "(empty)"}`);
    }
}
