import { normalizeColumns } from "./helpers.mjs";

const SUPPORTED_TYPES = new Set([
    "varchar", "string", "char", "text",
    "int", "integer", "tinyint", "smallint",
    "mediumint", "bigint", "decimal", "float",
    "double", "boolean", "bool", "date", "time",
    "datetime", "timestamp", "json", "blob"
]);

const INTEGER_TYPES = new Set([
    "int", "integer", "tinyint", "smallint",
    "mediumint", "bigint"
]);

function constraintsOf(column) {
    return column.constraints && typeof column.constraints === "object"
        ? column.constraints
        : column;
}

function validateValue(value, type, label, errors) {
    if (value === null || value === undefined || String(value).trim() === "") {
        return;
    }

    const text = String(value).trim();

    if (INTEGER_TYPES.has(type) && !/^-?\d+$/.test(text)) {
        errors.push(`${label}: "${text}" is not a valid integer.`);
    } else if (
        ["decimal", "float", "double"].includes(type) &&
        !/^-?\d+(?:\.\d+)?$/.test(text)
    ) {
        errors.push(`${label}: "${text}" is not a valid numeric value.`);
    } else if (
        ["boolean", "bool"].includes(type) &&
        !/^(true|false|0|1)$/i.test(text)
    ) {
        errors.push(`${label}: "${text}" is not a valid Boolean value.`);
    }
}
function validateColumn(column, label, errors) {
    const name = String(column.key ?? column.name ?? "").trim();
    const type = String(column.type ?? "").trim().toLowerCase();
    const constraints = constraintsOf(column);

    if (!name) {
        errors.push(`${label}: column name is required.`);
    }

    if (!type) {
        errors.push(`${label}: data type is required.`);
    } else if (!SUPPORTED_TYPES.has(type)) {
        errors.push(`${label}: unsupported data type "${type}".`);
    }

    if (constraints.autoIncrement) {
        if (!INTEGER_TYPES.has(type)) {
            errors.push(`${label}: AUTO_INCREMENT requires an integer type.`);
        }

        if (!constraints.primaryKey && !constraints.unique) {
            errors.push(`${label}: AUTO_INCREMENT requires PRIMARY KEY or UNIQUE.`);
        }

        if (constraints.default || constraints.hasDefault) {
            errors.push(`${label}: AUTO_INCREMENT cannot be combined with DEFAULT.`);
        }
    }

    if (constraints.default || constraints.hasDefault) {
        const value = String(
            constraints.defaultValue ?? constraints.default_value ?? ""
        ).trim();

        if (!value) {
            errors.push(`${label}: DEFAULT is enabled but its value is empty.`);
        } else if (INTEGER_TYPES.has(type) && !/^-?\d+$/.test(value)) {
            errors.push(`${label}: invalid integer DEFAULT value.`);
        } else if (
            ["decimal", "float", "double"].includes(type) &&
            !/^-?\d+(?:\.\d+)?$/.test(value) &&
            !/^(CURRENT_TIMESTAMP|CURRENT_DATE|CURRENT_TIME|NOW\(\))$/i.test(value)
        ) {
            errors.push(`${label}: invalid numeric DEFAULT value.`);
        } else if (
            ["boolean", "bool"].includes(type) &&
            !/^(true|false|0|1)$/i.test(value)
        ) {
            errors.push(`${label}: invalid BOOLEAN DEFAULT value.`);
        }
    }

    if (constraints.check) {
        const expression = String(
            constraints.checkExpression ?? constraints.check_expression ?? ""
        ).trim();

        if (!expression) {
            errors.push(`${label}: CHECK expression is required.`);
        } else {
            let depth = 0;

            for (const char of expression) {
                if (char === "(") depth++;
                if (char === ")") depth--;
                if (depth < 0) break;
            }

            if (depth !== 0) {
                errors.push(`${label}: CHECK expression has unbalanced parentheses.`);
            }

            if (/[=<>!+\-*/]\s*$/.test(expression)) {
                errors.push(`${label}: CHECK expression ends with an incomplete operator.`);
            }
        }
    }

    if (constraints.foreignKey) {
        const table =
            constraints.referencedTable ??
            constraints.referenceTable ??
            constraints.referenced_table ??
            constraints.reference_table;

        const referencedColumn =
            constraints.referencedColumn ??
            constraints.referenceColumn ??
            constraints.referenced_column ??
            constraints.reference_column;

        if (!table || !referencedColumn) {
            errors.push(`${label}: foreign key requires a referenced table and column.`);
        }
    }
}

export function validateTabularData(data) {
    const errors = [];

    let columns;

    try {
        columns = normalizeColumns(data);
    } catch (error) {
        return { valid: false, errors: [error.message] };
    }

    if (!columns.length) {
        errors.push("At least one column is required.");
    }

    const names = new Set();

    columns.forEach((column, index) => {
        const name = column.key.toLowerCase();

        if (names.has(name)) {
            errors.push(`Duplicate column name: "${column.key}".`);
        }

        names.add(name);
        validateColumn(column, `Column ${index + 1} (${column.key})`, errors);

        column.values.forEach((value, rowIndex) => {
            validateValue(
                value,
                column.type,
                `Column "${column.key}", row ${rowIndex + 1}`,
                errors
            );
        });
    });

    return { valid: errors.length === 0, errors };
}

export function validateDatabaseData(databaseData) {
    const errors = [];

    if (!databaseData || !Array.isArray(databaseData.tables)) {
        return {
            valid: false,
            errors: ["SQL Database Designer requires a tables array."]
        };
    }

    if (!databaseData.tables.length) {
        errors.push("At least one table is required.");
    }

    const tableNames = new Set();

    for (const [tableIndex, table] of databaseData.tables.entries()) {
        const tableName = String(table?.name ?? "").trim();
        const label = `Table ${tableIndex + 1}`;

        if (!tableName) {
            errors.push(`${label}: table name is required.`);
        } else {
            const normalizedName = tableName.toLowerCase();

            if (tableNames.has(normalizedName)) {
                errors.push(`Duplicate table name: "${tableName}".`);
            }

            tableNames.add(normalizedName);
        }

        if (!Array.isArray(table?.columns) || !table.columns.length) {
            errors.push(`${label}: at least one column is required.`);
            continue;
        }

        const columnNames = new Set();

        for (const [columnIndex, column] of table.columns.entries()) {
            const name = String(column?.name ?? "").trim();
            const columnLabel = `${label}, column ${columnIndex + 1}`;

            if (name) {
                const normalizedName = name.toLowerCase();

                if (columnNames.has(normalizedName)) {
                    errors.push(`${label}: duplicate column name "${name}".`);
                }

                columnNames.add(normalizedName);
            }

            validateColumn(column, columnLabel, errors);

            if (Array.isArray(table.records)) {
                table.records.forEach((record, rowIndex) => {
                    validateValue(
                        record?.[column.id],
                        String(column.type ?? "").trim().toLowerCase(),
                        `${label}, column "${name}", row ${rowIndex + 1}`,
                        errors
                    );
                });
            }
        }

        if (table.records !== undefined && !Array.isArray(table.records)) {
            errors.push(`${label}: records must be an array.`);
        }
    }

    if (
        databaseData.relationships !== undefined &&
        !Array.isArray(databaseData.relationships)
    ) {
        errors.push("Relationships must be an array.");
    }

    return { valid: errors.length === 0, errors };
}

