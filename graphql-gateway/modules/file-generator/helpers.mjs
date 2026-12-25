export function normalizeType(type) {
    return String(type ?? "").trim().toLowerCase();
}

export function escapeXml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

export function escapeCsv(value) {
    const text = String(value ?? "");
    return /[,"\r\n]/.test(text)
        ? `"${text.replace(/"/g, '""')}"`
        : text;
}

export function escapeYaml(value) {
    const text = String(value ?? "");

    if (
        text === "" ||
        /^(true|false|null|yes|no|on|off)$/i.test(text) ||
        /^[-+]?\d+(?:\.\d+)?$/.test(text) ||
        /[:{}\[\],&*#?|<>=!%@`]/.test(text) ||
        /^\s|\s$/.test(text)
    ) {
        return "'" + text.replace(/'/g, "''") + "'";
    }

    return text;
}

export function isNumberType(type) {
    return [
        "int", "integer", "tinyint", "smallint",
        "mediumint", "bigint", "float", "double",
        "decimal", "number"
    ].includes(normalizeType(type));
}

export function isBooleanType(type) {
    return ["boolean", "bool"].includes(normalizeType(type));
}

export function isNullValue(value) {
    return value === null ||
        value === undefined ||
        String(value).trim() === "";
}

export function convertValue(value, type) {
    if (isNullValue(value)) return null;

    const text = String(value).trim();

    if (isBooleanType(type)) {
        if (text.toLowerCase() === "true" || text === "1") return true;
        if (text.toLowerCase() === "false" || text === "0") return false;
    }

    if (isNumberType(type) && /^-?\d+(?:\.\d+)?$/.test(text)) {
        return Number(text);
    }

    return text;
}

export function normalizeColumns(data) {
    const columns = Array.isArray(data)
        ? data
        : data && Array.isArray(data.columns)
            ? data.columns
            : null;

    if (!columns) {
        throw new Error("data must be an array of column definitions or an object containing a columns array.");
    }

    return columns.map((column, index) => {
        if (!column || typeof column !== "object" || Array.isArray(column)) {
            throw new Error(`Column ${index + 1} must be an object.`);
        }

        const key = String(column.key ?? column.name ?? "").trim();

        if (!key) {
            throw new Error(`Column ${index + 1} is missing its key or name.`);
        }

        let values;

        if (Array.isArray(column.values)) {
            values = column.values;
        } else if (Object.hasOwn(column, "value")) {
            values = [column.value];
        } else {
            values = [""];
        }

        return {
            ...column,
            key,
            type: normalizeType(column.type || "string"),
            values
        };
    });
}

export function getRows(columns) {
    const rowCount = Math.max(
        1,
        ...columns.map(column => column.values.length)
    );

    return Array.from({ length: rowCount }, (_, rowIndex) => {
        const row = {};

        for (const column of columns) {
            row[column.key] = convertValue(
                column.values[rowIndex] ?? "",
                column.type
            );
        }

        return row;
    });
}
