function getFields(data) {
    if (!Array.isArray(data) || data.length === 0) {
        throw new Error("Language generation requires a non-empty data array.");
    }

    const seen = new Set();

    return data.map((item, index) => {
        const key = String(item?.key ?? "").trim();

        if (!key) {
            throw new Error(`Field ${index + 1} requires a key.`);
        }

        const property = key.replace(/[^A-Za-z0-9_$]/g, "_");

        if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(property)) {
            throw new Error(`Invalid property name: ${key}`);
        }

        if (seen.has(property)) {
            throw new Error(`Duplicate generated property: ${property}`);
        }

        seen.add(property);

        const type = String(item?.type ?? "").trim().toLowerCase();
        const raw = item?.value ?? item?.values?.[0] ?? "";
        const text = String(raw ?? "").trim();

        let value = text;

        if (text === "") {
            value = null;
        } else if (["boolean", "bool"].includes(type)) {
            if (/^(true|1)$/i.test(text)) value = true;
            else if (/^(false|0)$/i.test(text)) value = false;
            else throw new Error(`Field "${key}" has an invalid Boolean value.`);
        } else if (
            ["int", "integer", "tinyint", "smallint", "mediumint", "bigint",
             "float", "double", "decimal", "number"].includes(type)
        ) {
            if (!/^-?\d+(?:\.\d+)?$/.test(text)) {
                throw new Error(`Field "${key}" has an invalid numeric value.`);
            }
            value = Number(text);
        }

        return { key, property, type, value };
    });
}

function phpString(value) {
    return "'" + String(value).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
}

function javaString(value) {
    return JSON.stringify(String(value))
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");
}

function javaType(field) {
    if (["boolean", "bool"].includes(field.type)) return "Boolean";
    if (["int", "integer", "tinyint", "smallint", "mediumint"].includes(field.type)) return "Integer";
    if (field.type === "bigint") return "Long";
    if (["float", "double", "decimal", "number"].includes(field.type)) return "Double";
    return "String";
}

function javaLiteral(field) {
    if (field.value === null) return "null";
    if (typeof field.value === "boolean" || typeof field.value === "number") {
        return String(field.value);
    }
    return javaString(field.value);
}

function kotlinType(field) {
    if (["boolean", "bool"].includes(field.type)) return "Boolean";
    if (["int", "integer", "tinyint", "smallint", "mediumint"].includes(field.type)) return "Int";
    if (field.type === "bigint") return "Long";
    if (["float", "double", "decimal", "number"].includes(field.type)) return "Double";
    return "String";
}

function kotlinLiteral(field) {
    if (field.value === null) return "null";
    if (typeof field.value === "boolean" || typeof field.value === "number") {
        return String(field.value);
    }
    return javaString(field.value);
}

function generatePhp(fields) {
    const lines = [
        '<?php',
        '',
        'class GeneratedModel',
        '{'
    ];

    for (const field of fields) {
        const type = field.value === null
            ? "mixed"
            : typeof field.value === "boolean" ? "bool"
            : typeof field.value === "number" ? "int|float"
            : "string";

        lines.push(`    public ${type} $${field.property};`);
    }

    lines.push('', '    public function __construct(array $data = [])', '    {');

    for (const field of fields) {
        lines.push(`        $this->${field.property} = $data[${phpString(field.key)}] ?? ${field.value === null ? "null" : typeof field.value === "string" ? phpString(field.value) : String(field.value)};`);
    }

    lines.push('    }', '}', '', '$model = new GeneratedModel();', 'print_r($model);');

    return lines.join("\n");
}

function generateJava(fields) {
    const lines = [
        'public class GeneratedModel {'
    ];

    for (const field of fields) {
        lines.push(`    private ${javaType(field)} ${field.property};`);
    }

    lines.push('', '    public GeneratedModel() {', '    }');

    for (const field of fields) {
        const type = javaType(field);
        const cap = field.property[0].toUpperCase() + field.property.slice(1);

        lines.push(
            '',
            `    public ${type} get${cap}() {`,
            `        return ${field.property};`,
            '    }',
            '',
            `    public void set${cap}(${type} ${field.property}) {`,
            `        this.${field.property} = ${field.property};`,
            '    }'
        );
    }

    lines.push('}', '', 'class Main {', '    public static void main(String[] args) {', '        GeneratedModel model = new GeneratedModel();', '    }', '}');

    return lines.join("\n");
}

function generateKotlin(fields) {
    const lines = ['data class GeneratedModel('];

    fields.forEach((field, index) => {
        const comma = index < fields.length - 1 ? "," : "";
        lines.push(`    val ${field.property}: ${kotlinType(field)}? = ${kotlinLiteral(field)}${comma}`);
    });

    lines.push(')', '', 'fun main() {', '    val model = GeneratedModel()', '    println(model)', '}');

    return lines.join("\n");
}

function generateJavaScript(fields) {
    const lines = [
        'class GeneratedModel {',
        '',
        '    constructor(data = {}) {'
    ];

    for (const field of fields) {
        lines.push(`        this.${field.property} = data.${field.property} ?? ${JSON.stringify(field.value)};`);
    }

    lines.push('    }', '}', '', 'const model = new GeneratedModel({');

    for (const field of fields) {
        lines.push(`    ${field.property}: ${JSON.stringify(field.value)},`);
    }

    lines.push('});', '', 'console.log(model);');

    return lines.join("\n");
}

function generateTypeScript(fields) {
    const lines = ['interface GeneratedModel {'];

    for (const field of fields) {
        const type = field.value === null
            ? "null"
            : typeof field.value === "boolean" ? "boolean"
            : typeof field.value === "number" ? "number"
            : "string";

        lines.push(`    ${field.property}: ${type};`);
    }

    lines.push('}', '', 'const model: GeneratedModel = {');

    for (const field of fields) {
        lines.push(`    ${field.property}: ${JSON.stringify(field.value)},`);
    }

    lines.push('};', '', 'console.log(model);');

    return lines.join("\n");
}

export function generateLanguage(data, target) {
    const fields = getFields(data);
    const normalized = String(target ?? "").trim().toLowerCase();

    switch (normalized) {
        case "php": return generatePhp(fields);
        case "java": return generateJava(fields);
        case "kotlin": return generateKotlin(fields);
        case "javascript":
        case "js": return generateJavaScript(fields);
        case "typescript":
        case "ts": return generateTypeScript(fields);
        default:
            throw new Error(`Unsupported language target: ${normalized}`);
    }
}
