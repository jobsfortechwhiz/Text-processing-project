/* ============================================================
 * NON-SQL GENERATORS
 *
 * Supported:
 * JSON
 * YAML
 * CSV
 * XML
 * TXT
 * PHP
 * Java
 * Kotlin
 * C#
 * C++
 * Go
 * Python
 * TypeScript
 * ============================================================ */


/* ============================================================
 * COMMON HELPERS
 * ============================================================ */

function generatorEscapeHtml(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}


function generatorEscapeXml(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}


function generatorEscapeCsv(value) {

    const text =
        String(value ?? "");

    /*
     * CSV requires quotes when the value contains:
     *
     * comma
     * quote
     * newline
     */

    if (
        text.includes(",") ||
        text.includes('"') ||
        text.includes("\n") ||
        text.includes("\r")
    ) {

        return '"' +
            text.replace(
                /"/g,
                '""'
            ) +
            '"';
    }

    return text;
}


function generatorEscapeYaml(value) {

    const text =
        String(value ?? "");

    /*
     * Quote strings which may be interpreted
     * as YAML numbers / booleans / null / special values.
     */

    if (
        text === "" ||
        /^(true|false|null|yes|no|on|off)$/i.test(text) ||
        /^[-+]?\d+(?:\.\d+)?$/.test(text) ||
        /[:{}\[\],&*#?|<>=!%@`]/.test(text) ||
        /^\s|\s$/.test(text)
    ) {

        return "'" +
            text.replace(
                /'/g,
                "''"
            ) +
            "'";
    }

    return text;
}


function generatorNormalizeType(type) {

    return String(
        type ?? ""
    )
    .trim()
    .toLowerCase();
}


function generatorIsNumberType(type) {

    return [
        "int",
        "integer",
        "tinyint",
        "smallint",
        "mediumint",
        "bigint",
        "float",
        "double",
        "decimal",
        "number"
    ].includes(
        generatorNormalizeType(type)
    );
}


function generatorIsBooleanType(type) {

    return [
        "boolean",
        "bool"
    ].includes(
        generatorNormalizeType(type)
    );
}


function generatorIsNull(value) {

    return (
        value === null ||
        value === undefined ||
        String(value).trim() === ""
    );
}


/* ============================================================
 * CONVERT INPUT VALUE
 * ============================================================ */

function generatorConvertValue(
    value,
    type
) {

    if (generatorIsNull(value)) {

        return null;
    }


    const text =
        String(value).trim();


    if (
        generatorIsBooleanType(type)
    ) {

        if (
            text.toLowerCase() === "true" ||
            text === "1"
        ) {

            return true;
        }


        if (
            text.toLowerCase() === "false" ||
            text === "0"
        ) {

            return false;
        }
    }


    if (
        generatorIsNumberType(type) &&
        /^-?\d+(?:\.\d+)?$/.test(text)
    ) {

        return Number(text);
    }


    return text;
}


/* ============================================================
 * JSON
 * ============================================================ */

function generateJson(
    data
) {

    const result = {};


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            result[key] =
                generatorConvertValue(
                    item.value,
                    item.type
                );

        }
    );


    return JSON.stringify(
        result,
        null,
        4
    );
}


/* ============================================================
 * YAML
 * ============================================================ */

function generateYaml(
    data
) {

    const lines = [];


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            const value =
                generatorConvertValue(
                    item.value,
                    item.type
                );


            if (value === null) {

                lines.push(
                    `${key}: null`
                );

                return;
            }


            if (
                typeof value === "boolean"
            ) {

                lines.push(
                    `${key}: ${value}`
                );

                return;
            }


            if (
                typeof value === "number"
            ) {

                lines.push(
                    `${key}: ${value}`
                );

                return;
            }


            lines.push(
                `${key}: ${generatorEscapeYaml(value)}`
            );

        }
    );


    return lines.join("\n");
}


/* ============================================================
 * CSV
 * ============================================================ */

function generateCsv(
    data
) {

    const headers = [];
    const values = [];


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            headers.push(
                generatorEscapeCsv(
                    key
                )
            );


            values.push(
                generatorEscapeCsv(
                    item.value
                )
            );

        }
    );


    return (
        headers.join(",") +
        "\n" +
        values.join(",")
    );
}


/* ============================================================
 * XML
 * ============================================================ */

function generateXml(
    data
) {

    const lines = [];

    lines.push(
        '<?xml version="1.0" encoding="UTF-8"?>'
    );

    lines.push(
        "<data>"
    );


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            const safeKey =
                key.replace(
                    /[^A-Za-z0-9_.-]/g,
                    "_"
                );


            const value =
                generatorEscapeXml(
                    item.value
                );


            lines.push(
                `    <${safeKey}>${value}</${safeKey}>`
            );

        }
    );


    lines.push(
        "</data>"
    );


    return lines.join("\n");
}


/* ============================================================
 * TXT
 * ============================================================ */

function generateTxt(
    data
) {

    return data
        .filter(
            item =>
                String(
                    item.key ?? ""
                ).trim() !== ""
        )
        .map(
            item =>
                `${String(item.key).trim()}: ${String(item.value ?? "")}`
        )
        .join("\n");
}


/* ============================================================
 * PHP MODEL
 * ============================================================ */

function generatePhpModel(
    data
) {

    const className =
        "GeneratedModel";


    const lines = [];


    lines.push(
        "<?php"
    );

    lines.push("");

    lines.push(
        `class ${className}`
    );

    lines.push(
        "{"
    );


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            const property =
                key.replace(
                    /[^A-Za-z0-9_]/g,
                    "_"
                );


            lines.push(
                `    public $${property};`
            );

        }
    );


    lines.push("");

    lines.push(
        "    public function __construct(array $data = [])"
    );

    lines.push(
        "    {"
    );


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            const property =
                key.replace(
                    /[^A-Za-z0-9_]/g,
                    "_"
                );


            lines.push(
                `        $this->${property} = $data['${key}'] ?? null;`
            );

        }
    );


    lines.push(
        "    }"
    );

    lines.push(
        "}"
    );


    return lines.join("\n");
}


/* ============================================================
 * JAVA MODEL
 * ============================================================ */

function generateJavaModel(
    data
) {

    const lines = [];


    lines.push(
        "public class GeneratedModel {"
    );


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            const property =
                key.replace(
                    /[^A-Za-z0-9_]/g,
                    "_"
                );


            const type =
                generatorNormalizeType(
                    item.type
                );


            let javaType =
                "String";


            if (
                generatorIsNumberType(type)
            ) {

                javaType =
                    "double";

            } else if (
                generatorIsBooleanType(type)
            ) {

                javaType =
                    "boolean";

            } else if (
                [
                    "int",
                    "integer",
                    "tinyint",
                    "smallint"
                ].includes(type)
            ) {

                javaType =
                    "int";
            }


            lines.push(
                `    private ${javaType} ${property};`
            );

        }
    );


    lines.push("");

    lines.push(
        "    public GeneratedModel() {"
    );

    lines.push(
        "    }"
    );


    lines.push("");


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            const property =
                key.replace(
                    /[^A-Za-z0-9_]/g,
                    "_"
                );


            const type =
                generatorNormalizeType(
                    item.type
                );


            let javaType =
                "String";


            if (
                generatorIsNumberType(type)
            ) {

                javaType =
                    "double";

            } else if (
                generatorIsBooleanType(type)
            ) {

                javaType =
                    "boolean";
            }


            const methodName =
                property.charAt(0).toUpperCase() +
                property.slice(1);


            lines.push(
                `    public ${javaType} get${methodName}() {`
            );

            lines.push(
                `        return ${property};`
            );

            lines.push(
                "    }"
            );

            lines.push("");

            lines.push(
                `    public void set${methodName}(${javaType} ${property}) {`
            );

            lines.push(
                `        this.${property} = ${property};`
            );

            lines.push(
                "    }"
            );

            lines.push("");

        }
    );


    lines.push(
        "}"
    );


    return lines.join("\n");
}


/* ============================================================
 * KOTLIN MODEL
 * ============================================================ */

function generateKotlinModel(
    data
) {

    const lines = [];


    lines.push(
        "data class GeneratedModel("
    );


    const properties = [];


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            const property =
                key.replace(
                    /[^A-Za-z0-9_]/g,
                    "_"
                );


            const type =
                generatorNormalizeType(
                    item.type
                );


            let kotlinType =
                "String";


            if (
                generatorIsNumberType(type)
            ) {

                kotlinType =
                    "Double";

            } else if (
                generatorIsBooleanType(type)
            ) {

                kotlinType =
                    "Boolean";
            }


            properties.push(
                `    val ${property}: ${kotlinType}? = null`
            );

        }
    );


    lines.push(
        properties.join(",\n")
    );


    lines.push(
        ")"
    );


    return lines.join("\n");
}


/* ============================================================
 * C# MODEL
 * ============================================================ */

function generateCSharpModel(
    data
) {

    const lines = [];


    lines.push(
        "public class GeneratedModel"
    );

    lines.push(
        "{"
    );


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            const property =
                key.replace(
                    /[^A-Za-z0-9_]/g,
                    "_"
                );


            const type =
                generatorNormalizeType(
                    item.type
                );


            let csharpType =
                "string";


            if (
                generatorIsNumberType(type)
            ) {

                csharpType =
                    "double";

            } else if (
                generatorIsBooleanType(type)
            ) {

                csharpType =
                    "bool";
            }


            const propertyName =
                property.charAt(0).toUpperCase() +
                property.slice(1);


            lines.push(
                `    public ${csharpType} ${propertyName} { get; set; }`
            );

        }
    );


    lines.push(
        "}"
    );


    return lines.join("\n");
}


/* ============================================================
 * C++ MODEL
 * ============================================================ */

function generateCppModel(
    data
) {

    const lines = [];


    lines.push(
        "#include <string>"
    );

    lines.push("");

    lines.push(
        "class GeneratedModel {"
    );

    lines.push("");

    lines.push(
        "public:"
    );


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            const property =
                key.replace(
                    /[^A-Za-z0-9_]/g,
                    "_"
                );


            const type =
                generatorNormalizeType(
                    item.type
                );


            let cppType =
                "std::string";


            if (
                generatorIsNumberType(type)
            ) {

                cppType =
                    "double";

            } else if (
                generatorIsBooleanType(type)
            ) {

                cppType =
                    "bool";
            }


            lines.push(
                `    ${cppType} ${property};`
            );

        }
    );


    lines.push("");

    lines.push(
        "};"
    );


    return lines.join("\n");
}


/* ============================================================
 * GO MODEL
 * ============================================================ */

function generateGoModel(
    data
) {

    const lines = [];


    lines.push(
        "package main"
    );

    lines.push("");

    lines.push(
        "type GeneratedModel struct {"
    );


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            const property =
                key.replace(
                    /[^A-Za-z0-9_]/g,
                    "_"
                );


            const exported =
                property.charAt(0).toUpperCase() +
                property.slice(1);


            const type =
                generatorNormalizeType(
                    item.type
                );


            let goType =
                "string";


            if (
                generatorIsNumberType(type)
            ) {

                goType =
                    "float64";

            } else if (
                generatorIsBooleanType(type)
            ) {

                goType =
                    "bool";
            }


            lines.push(
                `    ${exported} ${goType} \`json:"${key}"\``
            );

        }
    );


    lines.push(
        "}"
    );


    return lines.join("\n");
}


/* ============================================================
 * PYTHON MODEL
 * ============================================================ */

function generatePythonModel(
    data
) {

    const lines = [];


    lines.push(
        "from dataclasses import dataclass"
    );

    lines.push("");

    lines.push(
        "@dataclass"
    );

    lines.push(
        "class GeneratedModel:"
    );


    if (
        data.length === 0
    ) {

        lines.push(
            "    pass"
        );

    }


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            const property =
                key.replace(
                    /[^A-Za-z0-9_]/g,
                    "_"
                );


            const type =
                generatorNormalizeType(
                    item.type
                );


            let pythonType =
                "str";


            if (
                generatorIsNumberType(type)
            ) {

                pythonType =
                    "float";

            } else if (
                generatorIsBooleanType(type)
            ) {

                pythonType =
                    "bool";
            }


            lines.push(
                `    ${property}: ${pythonType} | None = None`
            );

        }
    );


    return lines.join("\n");
}


/* ============================================================
 * TYPESCRIPT MODEL
 * ============================================================ */

function generateTypeScriptModel(
    data
) {

    const lines = [];


    lines.push(
        "interface GeneratedModel {"
    );


    data.forEach(
        item => {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            const property =
                key.replace(
                    /[^A-Za-z0-9_]/g,
                    "_"
                );


            const type =
                generatorNormalizeType(
                    item.type
                );


            let tsType =
                "string";


            if (
                generatorIsNumberType(type)
            ) {

                tsType =
                    "number";

            } else if (
                generatorIsBooleanType(type)
            ) {

                tsType =
                    "boolean";
            }


            lines.push(
                `    ${property}?: ${tsType};`
            );

        }
    );


    lines.push(
        "}"
    );


    return lines.join("\n");
}


/* ============================================================
 * TARGET DISPATCHER
 *
 * Keep SQL separate.
 * ============================================================ */

function generateByTarget(data, target) {

    const normalizedTarget =
        String(target ?? "")
            .trim()
            .toLowerCase();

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

        case "php":
            return generatePhpModel(data);

        case "java":
            return generateJavaModel(data);

        case "kotlin":
            return generateKotlinModel(data);

        case "csharp":
        case "c#":
            return generateCSharpModel(data);

        case "cpp":
        case "c++":
            return generateCppModel(data);

        case "go":
            return generateGoModel(data);

        case "python":
            return generatePythonModel(data);

        case "typescript":
        case "ts":
            return generateTypeScriptModel(data);

        case "sql":
            throw new Error(
                "SQL must be generated using the SQL Database Designer."
            );

        default:
            throw new Error(
                "Unsupported target: " +
                normalizedTarget
            );
    }
}


