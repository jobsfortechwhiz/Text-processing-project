import { normalizeColumns } from "./helpers.mjs";

const SQL_TYPES = {
    int: "INT",
    integer: "INT",
    tinyint: "TINYINT",
    smallint: "SMALLINT",
    mediumint: "MEDIUMINT",
    bigint: "BIGINT",
    float: "FLOAT",
    double: "DOUBLE",
    decimal: "DECIMAL(10,2)",
    string: "VARCHAR(255)",
    varchar: "VARCHAR(255)",
    char: "CHAR(1)",
    text: "TEXT",
    boolean: "BOOLEAN",
    bool: "BOOLEAN",
    date: "DATE",
    time: "TIME",
    datetime: "DATETIME",
    timestamp: "TIMESTAMP",
    json: "JSON",
    blob: "BLOB"
};

const INTEGER_TYPES = new Set([
    "tinyint", "smallint", "mediumint", "int", "integer", "bigint"
]);

const NUMERIC_TYPES = new Set([
    ...INTEGER_TYPES, "decimal", "float", "double"
]);

function sqlType(type) {
    const normalized = String(type ?? "").trim().toLowerCase();
    const result = SQL_TYPES[normalized];

    if (!result) {
        throw new Error(`Unsupported SQL data type: ${type}`);
    }

    return result;
}

export function escapeSqlIdentifier(value) {
    const name = String(value ?? "").trim();

    if (!name) {
        throw new Error("SQL identifiers cannot be empty.");
    }

    return "`" + name.replace(/`/g, "``") + "`";
}

function sqlValue(value, type) {
    if (value === null || value === undefined || String(value).trim() === "") {
        return "NULL";
    }

    const text = String(value).trim();
    const normalized = String(type ?? "").trim().toLowerCase();

    if (INTEGER_TYPES.has(normalized)) {
        if (!/^-?\d+$/.test(text)) {
            throw new Error(`Invalid integer value for ${normalized}: ${text}`);
        }
        return text;
    }

    if (["decimal", "float", "double"].includes(normalized)) {
        if (!/^-?\d+(?:\.\d+)?$/.test(text)) {
            throw new Error(`Invalid numeric value for ${normalized}: ${text}`);
        }
        return text;
    }

    if (["boolean", "bool"].includes(normalized)) {
        if (/^(true|1)$/i.test(text)) return "TRUE";
        if (/^(false|0)$/i.test(text)) return "FALSE";
        throw new Error(`Invalid boolean value: ${text}`);
    }

    if (text.toUpperCase() === "NULL") return "NULL";

    return "'" + text.replace(/'/g, "''") + "'";
}

function sqlDefault(value, type) {
    if (value === null || value === undefined || String(value).trim() === "") {
        return null;
    }

    const text = String(value).trim();

    if (/^null$/i.test(text)) return "NULL";

    if (/^(CURRENT_TIMESTAMP|CURRENT_DATE|CURRENT_TIME|NOW\(\))$/i.test(text)) {
        return text;
    }

    return sqlValue(text, type);
}

function getConstraints(column) {
    return column.constraints && typeof column.constraints === "object"
        ? column.constraints
        : column;
}

function columnDefinition(column) {
    const constraints = getConstraints(column);
    const name = escapeSqlIdentifier(column.key ?? column.name);
    const type = String(column.type ?? "").trim().toLowerCase();
    const parts = [name, sqlType(type)];

    if (constraints.notNull) parts.push("NOT NULL");
    if (constraints.unique) parts.push("UNIQUE");
    if (constraints.primaryKey) parts.push("PRIMARY KEY");

    if (constraints.autoIncrement) {
        if (!INTEGER_TYPES.has(type)) {
            throw new Error(`AUTO_INCREMENT requires an integer type: ${column.key ?? column.name}`);
        }
        parts.push("AUTO_INCREMENT");
    }

    if (constraints.default || constraints.hasDefault) {
        const defaultValue = sqlDefault(
            constraints.defaultValue ?? constraints.default_value,
            type
        );
        if (defaultValue === null) {
            throw new Error(`DEFAULT is enabled but no default value was supplied for ${column.key ?? column.name}.`);
        }
        parts.push(`DEFAULT ${defaultValue}`);
    }

    if (constraints.check) {
        const expression = String(
            constraints.checkExpression ?? constraints.check_expression ?? ""
        ).trim();

        if (!expression) {
            throw new Error(`CHECK is enabled but no expression was supplied for ${column.key ?? column.name}.`);
        }

        parts.push(`CHECK (${expression})`);
    }

    return parts.join(" ");
}

export function generateSql(data, options = {}) {
    const columns = normalizeColumns(data);

    if (!columns.length) {
        throw new Error("At least one column is required for SQL generation.");
    }

    const tableName = options.tableName || data?.tableName || "generated_table";
    const definitions = columns.map(columnDefinition);

    const foreignKeys = columns.flatMap(column => {
        const constraints = getConstraints(column);
        if (!constraints.foreignKey) return [];

        const referencedTable =
            constraints.referencedTable ?? constraints.referenceTable;
        const referencedColumn =
            constraints.referencedColumn ?? constraints.referenceColumn;

        if (!referencedTable || !referencedColumn) {
            throw new Error(`Foreign key ${column.key} requires referencedTable and referencedColumn.`);
        }

        return [
            `FOREIGN KEY (${escapeSqlIdentifier(column.key)}) REFERENCES ` +
            `${escapeSqlIdentifier(referencedTable)} (${escapeSqlIdentifier(referencedColumn)})`
        ];
    });

    const create = `CREATE TABLE ${escapeSqlIdentifier(tableName)} (\n    ${
        [...definitions, ...foreignKeys].join(",\n    ")
    }\n);`;

    const insertColumns = columns.filter(column => !getConstraints(column).autoIncrement);
    const rowCount = Math.max(0, ...columns.map(column => column.values.length));

    const inserts = [];

    for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
        if (!insertColumns.length) break;

        const names = insertColumns.map(column => escapeSqlIdentifier(column.key));
        const values = insertColumns.map(column =>
            sqlValue(column.values[rowIndex] ?? "", column.type)
        );

        inserts.push(
            `INSERT INTO ${escapeSqlIdentifier(tableName)} (${names.join(", ")}) VALUES (${values.join(", ")});`
        );
    }

    return [create, ...inserts].join("\n\n");
}

function designerValue(value, type) {
    return sqlValue(value, type);
}

function normalizeDesignerForeignKey(constraints) {
    return {
        table: constraints.referencedTable ??
            constraints.referenceTable ??
            constraints.referenced_table ??
            constraints.reference_table,
        column: constraints.referencedColumn ??
            constraints.referenceColumn ??
            constraints.referenced_column ??
            constraints.reference_column
    };
}

function generateDesignerTable(table, relationships = []) {
    if (!table || !String(table.name ?? "").trim()) {
        throw new Error("Every SQL Designer table must have a name.");
    }

    if (!Array.isArray(table.columns) || table.columns.length === 0) {
        throw new Error(`Table "${table.name}" must contain at least one column.`);
    }

    const definitions = [];
    const foreignKeys = [];

    for (const column of table.columns) {
        const name = String(column.name ?? "").trim();
        if (!name) throw new Error(`A column in table "${table.name}" has no name.`);

        const type = String(column.type ?? "").trim().toLowerCase();
        const constraints = getConstraints(column);
        const definition = [escapeSqlIdentifier(name), sqlType(type)];

        if (constraints.notNull) definition.push("NOT NULL");
        if (constraints.unique) definition.push("UNIQUE");
        if (constraints.primaryKey) definition.push("PRIMARY KEY");

        if (constraints.autoIncrement) {
            if (!INTEGER_TYPES.has(type)) {
                throw new Error(`AUTO_INCREMENT requires an integer type: ${table.name}.${name}`);
            }
            if (!constraints.primaryKey && !constraints.unique) {
                throw new Error(`AUTO_INCREMENT column "${name}" must be PRIMARY KEY or UNIQUE.`);
            }
            if (constraints.default || constraints.hasDefault) {
                throw new Error(`AUTO_INCREMENT column "${name}" cannot also have a DEFAULT.`);
            }
            definition.push("AUTO_INCREMENT");
        }

        if (constraints.default || constraints.hasDefault) {
            const value = sqlDefault(
                constraints.defaultValue ?? constraints.default_value,
                type
            );
            if (value === null) {
                throw new Error(`DEFAULT is enabled but its value is empty for ${table.name}.${name}.`);
            }
            definition.push(`DEFAULT ${value}`);
        }

        if (constraints.check) {
            const expression = String(
                constraints.checkExpression ?? constraints.check_expression ?? ""
            ).trim();
            if (!expression) throw new Error(`CHECK expression is missing for ${table.name}.${name}.`);
            definition.push(`CHECK (${expression})`);
        }

        definitions.push(definition.join(" "));

        if (constraints.foreignKey) {
            const reference = normalizeDesignerForeignKey(constraints);
            if (!reference.table || !reference.column) {
                throw new Error(`Foreign key "${name}" requires a referenced table and column.`);
            }
            foreignKeys.push(
                `FOREIGN KEY (${escapeSqlIdentifier(name)}) REFERENCES ` +
                `${escapeSqlIdentifier(reference.table)} (${escapeSqlIdentifier(reference.column)})`
            );
        }
    }

    for (const relation of relationships) {
        if (relation.childTable !== table.name) continue;

        if (!relation.childColumn || !relation.parentTable || !relation.parentColumn) {
            throw new Error(`An incomplete relationship was found for table "${table.name}".`);
        }

        foreignKeys.push(
            `FOREIGN KEY (${escapeSqlIdentifier(relation.childColumn)}) REFERENCES ` +
            `${escapeSqlIdentifier(relation.parentTable)} (${escapeSqlIdentifier(relation.parentColumn)})`
        );
    }

    const create = `CREATE TABLE ${escapeSqlIdentifier(table.name)} (\n    ${
        [...definitions, ...foreignKeys].join(",\n    ")
    }\n);`;

    const records = Array.isArray(table.records) ? table.records : [];
    const inserts = [];

    for (const record of records) {
        const names = [];
        const values = [];

        for (const column of table.columns) {
            const constraints = getConstraints(column);
            const value = record?.[column.id];

            // Keep explicit values. An omitted auto-increment value is left
            // to the database engine to generate.
            if (constraints.autoIncrement && (value === null || value === undefined || String(value).trim() === "")) {
                continue;
            }

            names.push(escapeSqlIdentifier(column.name));
            values.push(designerValue(value, column.type));
        }

        if (names.length) {
            inserts.push(
                `INSERT INTO ${escapeSqlIdentifier(table.name)} (${names.join(", ")}) VALUES (${values.join(", ")});`
            );
        }
    }

    return [create, ...inserts].join("\n\n");
}

export function generateSqlDatabase(databaseData) {
    if (!databaseData || !Array.isArray(databaseData.tables) || databaseData.tables.length === 0) {
        throw new Error("SQL Database Designer requires a non-empty tables array.");
    }

    const relationships = Array.isArray(databaseData.relationships)
        ? databaseData.relationships
        : [];

    return databaseData.tables
        .map(table => generateDesignerTable(table, relationships))
        .join("\n\n");
}
