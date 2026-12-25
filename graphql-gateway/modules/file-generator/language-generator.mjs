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
            ["int", "integer", "tinyint", "smallint", "mediumint",
             "bigint", "float", "double", "decimal", "number"].includes(type)
        ) {
            if (!/^-?\d+(?:\.\d+)?$/.test(text)) {
                throw new Error(`Field "${key}" has an invalid numeric value.`);
            }

            value = Number(text);

            if (!Number.isFinite(value)) {
                throw new Error(`Field "${key}" has an out-of-range numeric value.`);
            }
        }

        return { key, property, type, value };
    });
}

function isBoolean(field) {
    return ["boolean", "bool"].includes(field.type);
}

function isIntegerType(field) {
    return [
        "int", "integer", "tinyint", "smallint", "mediumint", "bigint"
    ].includes(field.type);
}

function isDecimalType(field) {
    return ["float", "double", "decimal", "number"].includes(field.type);
}

function isNumber(field) {
    return isIntegerType(field) || isDecimalType(field);
}

function isNullable(field) {
    return field.value === null;
}
function phpString(value) {
    return "'" + String(value)
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'") + "'";
}

function javaString(value) {
    return JSON.stringify(String(value))
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");
}

function javaType(field) {
    if (isBoolean(field)) return "Boolean";
    if (isIntegerType(field)) return field.type === "bigint" ? "Long" : "Integer";
    if (isDecimalType(field)) return "Double";
    return "String";
}

function javaLiteral(field) {
    if (isNullable(field)) return "null";
    if (isBoolean(field) || isNumber(field)) return String(field.value);
    return javaString(field.value);
}

function kotlinType(field) {
    if (isBoolean(field)) return "Boolean";
    if (isIntegerType(field)) return field.type === "bigint" ? "Long" : "Int";
    if (isDecimalType(field)) return "Double";
    return "String";
}

function kotlinLiteral(field) {
    return javaLiteral(field);
}
function cType(field) {
    if (isBoolean(field)) return "bool";
    if (isIntegerType(field)) return "long long";
    if (isDecimalType(field)) return "double";
    return "const char *";
}

function cLiteral(field) {
    if (field.value === null) {
        return isBoolean(field) ? "false" :
            isNumber(field) ? "0" : "NULL";
    }

    if (isBoolean(field)) return field.value ? "true" : "false";
    if (isNumber(field)) return String(field.value);

    return JSON.stringify(field.value);
}

function cppType(field) {
    if (isBoolean(field)) return "bool";
    if (isIntegerType(field)) return "long long";
    if (isDecimalType(field)) return "double";
    return "std::string";
}

function cppLiteral(field) {
    if (field.value === null) {
        return isBoolean(field) ? "false" :
            isNumber(field) ? "0" : '""';
    }

    if (isBoolean(field)) return field.value ? "true" : "false";
    if (isNumber(field)) return String(field.value);

    return JSON.stringify(field.value);
}

function csharpType(field) {
    const baseType = isBoolean(field) ? "bool"
        : isIntegerType(field) ? field.type === "bigint" ? "long" : "int"
        : isDecimalType(field) ? "double"
        : "string";

    return isNullable(field) && baseType !== "string"
        ? `${baseType}?`
        : baseType;
}

function csharpLiteral(field) {
    if (isNullable(field)) return "null";
    if (isBoolean(field) || isNumber(field)) return String(field.value);
    return javaString(field.value);
}
function goType(field) {
    const baseType = isBoolean(field) ? "bool" :
        isIntegerType(field) ? "int64" :
        isDecimalType(field) ? "float64" : "string";

    return isNullable(field) ? `*${baseType}` : baseType;
}

function goLiteral(field) {
    if (isNullable(field)) return "nil";
    if (isBoolean(field)) return field.value ? "true" : "false";
    if (isNumber(field)) return String(field.value);
    return JSON.stringify(field.value);
}

function pythonType(field) {
    if (isBoolean(field)) return "bool";
    if (isIntegerType(field)) return "int";
    if (isDecimalType(field)) return "float";
    return "str";
}

function pythonLiteral(field) {
    if (field.value === null) return "None";
    if (isBoolean(field)) return field.value ? "True" : "False";
    if (isNumber(field)) return String(field.value);
    return JSON.stringify(field.value);
}

function rustType(field) {
    const baseType = isBoolean(field) ? "bool" :
        isIntegerType(field) ? "i64" :
        isDecimalType(field) ? "f64" : "String";

    return isNullable(field) ? `Option<${baseType}>` : baseType;
}

function rustLiteral(field) {
    if (isNullable(field)) return "None";

    if (isBoolean(field)) {
        return field.value ? "true" : "false";
    }

    if (isNumber(field)) {
        return String(field.value);
    }

    return `${JSON.stringify(field.value)}.to_string()`;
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
            : isBoolean(field) ? "bool"
            : isNumber(field) ? "int|float"
            : "string";

        lines.push(`    public ${type} $${field.property};`);
    }

    lines.push('', '    public function __construct(array $data = [])', '    {');

    for (const field of fields) {
        const fallback = field.value === null
            ? "null"
            : isBoolean(field) || isNumber(field)
                ? String(field.value)
                : phpString(field.value);

        lines.push(
            `        $this->${field.property} = array_key_exists(${phpString(field.key)}, $data) ? $data[${phpString(field.key)}] : ${fallback};`
        );
    }

    lines.push('    }', '}', '', '$model = new GeneratedModel();', 'print_r($model);');

    return lines.join("\n");
}

function generateJava(fields) {
    const lines = ['public class GeneratedModel {'];

    for (const field of fields) {
        lines.push(`    private ${javaType(field)} ${field.property};`);
    }

    lines.push('', '    public GeneratedModel() {');

    for (const field of fields) {
        lines.push(`        this.${field.property} = ${javaLiteral(field)};`);
    }

    lines.push('    }');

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

    lines.push('}', '', 'class Main {', '    public static void main(String[] args) {', '        GeneratedModel model = new GeneratedModel();', '        System.out.println(model);', '    }', '}');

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

function generateC(fields) {
    const lines = [
        '#include <stdio.h>',
        '#include <stdbool.h>',
        '',
        'typedef struct {'
    ];

    for (const field of fields) {
        lines.push(`    ${cType(field)} ${field.property};`);
    }

    lines.push('} GeneratedModel;', '', 'int main(void) {', '    GeneratedModel model = {');

    fields.forEach((field, index) => {
        const comma = index < fields.length - 1 ? "," : "";
        lines.push(`        ${cLiteral(field)}${comma}`);
    });

    lines.push('    };', '    (void)model;', '    return 0;', '}');

    return lines.join("\n");
}

function generateCpp(fields) {
    const lines = [
        '#include <iostream>',
        '#include <string>',
        '',
        'class GeneratedModel {',
        'public:'
    ];

    for (const field of fields) {
        lines.push(`    ${cppType(field)} ${field.property};`);
    }

    lines.push('', '    GeneratedModel()');

    fields.forEach((field, index) => {
        const prefix = index === 0 ? '        : ' : '        , ';
        lines.push(`${prefix}${field.property}(${cppLiteral(field)})`);
    });

    lines.push('    {', '    }', '};', '', 'int main() {', '    GeneratedModel model;', '    (void)model;', '    return 0;', '}');

    return lines.join("\n");
}

function generateCSharp(fields) {
    const lines = ['public class GeneratedModel', '{'];

    for (const field of fields) {
        const cap = field.property[0].toUpperCase() + field.property.slice(1);
        lines.push(`    public ${csharpType(field)} ${cap} { get; set; }`);
    }

    lines.push('', '    public GeneratedModel()', '    {');

    for (const field of fields) {
        const cap = field.property[0].toUpperCase() + field.property.slice(1);
        lines.push(`        ${cap} = ${csharpLiteral(field)};`);
    }

    lines.push('    }', '}', '', 'class Program', '{', '    static void Main()', '    {', '        var model = new GeneratedModel();', '        Console.WriteLine(model);', '    }', '}');

    return lines.join("\n");
}

function generateGo(fields) {
    const lines = ['package main', '', 'import "fmt"', '', 'type GeneratedModel struct {'];

    for (const field of fields) {
        const name = field.property[0].toUpperCase() + field.property.slice(1);
        lines.push(`    ${name} ${goType(field)} \`json:"${field.key}"\``);
    }

    lines.push('}', '', 'func main() {', '    model := GeneratedModel{');

    for (const field of fields) {
        const name = field.property[0].toUpperCase() + field.property.slice(1);
        lines.push(`        ${name}: ${goLiteral(field)},`);
    }

    lines.push('    }', '    fmt.Printf("%+v\\n", model)', '}');

    return lines.join("\n");
}

function generatePython(fields) {
    const lines = [
        'from dataclasses import dataclass',
        '',
        '@dataclass',
        'class GeneratedModel:'
    ];

    for (const field of fields) {
        lines.push(`    ${field.property}: ${pythonType(field)} | None = ${pythonLiteral(field)}`);
    }

    lines.push('', 'if __name__ == "__main__":', '    model = GeneratedModel()', '    print(model)');

    return lines.join("\n");
}

function generateRust(fields) {
    const lines = ['#[derive(Debug)]', 'struct GeneratedModel {'];

    for (const field of fields) {
        lines.push(`    ${field.property}: ${rustType(field)},`);
    }

    lines.push('}', '', 'fn main() {', '    let model = GeneratedModel {');

    for (const field of fields) {
        lines.push(`        ${field.property}: ${rustLiteral(field)},`);
    }

    lines.push('    };', '    println!("{:?}", model);', '}');

    return lines.join("\n");
}

function generateJavaScript(fields) {
    const lines = [
        'class GeneratedModel {',
        '',
        '    constructor(data = {}) {'
    ];

    for (const field of fields) {
        lines.push(
            `        this.${field.property} = Object.prototype.hasOwnProperty.call(data, ${JSON.stringify(field.key)}) ? data[${JSON.stringify(field.key)}] : ${JSON.stringify(field.value)};`
        );
    }

    lines.push('    }', '}', '', 'const model = new GeneratedModel({');

    for (const field of fields) {
        lines.push(`    ${JSON.stringify(field.key)}: ${JSON.stringify(field.value)},`);
    }

    lines.push('});', '', 'console.log(model);');

    return lines.join("\n");
}

function generateTypeScript(fields) {
    const lines = ['interface GeneratedModel {'];

    for (const field of fields) {
        const type = isBoolean(field) ? "boolean"
            : isIntegerType(field) ? "number"
            : isDecimalType(field) ? "number"
            : "string";

        lines.push(`    ${field.property}: ${type}${isNullable(field) ? " | null" : ""};`);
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
        case "c": return generateC(fields);
        case "cpp":
        case "c++": return generateCpp(fields);
        case "csharp":
        case "c#": return generateCSharp(fields);
        case "go": return generateGo(fields);
        case "python": return generatePython(fields);
        case "rust": return generateRust(fields);
        case "javascript":
        case "js": return generateJavaScript(fields);
        case "typescript":
        case "ts": return generateTypeScript(fields);
        default:
            throw new Error(`Unsupported language target: ${normalized}`);
    }
}




