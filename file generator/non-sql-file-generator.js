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

function getModelProperties(data) {

    return data
        .map(item => {

            const key =
                String(item.key ?? "").trim();

            if (!key) {
                return null;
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

            const value =
                generatorConvertValue(
                    item.value,
                    item.type
                );

            return {
                key,
                property,
                type,
                value
            };

        })
        .filter(Boolean);
}


/* =========================================================
   PHP
   ========================================================= */

function generatePhpModel(data) {

    const className = "GeneratedModel";

    const lines = [];

    /*
     * =====================================================
     * CLASS
     * =====================================================
     */

    lines.push("<?php");
    lines.push("");
    lines.push(`class ${className}`);
    lines.push("{");

    data.forEach(item => {

        const key =
            String(item.key ?? "").trim();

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
    });

    lines.push("");

    /*
     * =====================================================
     * CONSTRUCTOR
     * =====================================================
     */

    lines.push(
        "    public function __construct(array $data = [])"
    );

    lines.push("    {");

    data.forEach(item => {

        const key =
            String(item.key ?? "").trim();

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
    });

    lines.push("    }");
    lines.push("}");
    lines.push("");

    /*
     * =====================================================
     * ACTUAL ENTERED DATA
     * =====================================================
     */

    lines.push(
        "$model = new GeneratedModel(["
    );

    data.forEach(item => {

        const key =
            String(item.key ?? "").trim();

        if (!key) {
            return;
        }

        const value =
            generatorConvertValue(
                item.value,
                item.type
            );

        const propertyKey =
            key.replace(
                /'/g,
                "\\'"
            );

        let phpValue;

        if (value === null) {

            phpValue = "null";

        } else if (
            typeof value === "boolean"
        ) {

            phpValue =
                value
                    ? "true"
                    : "false";

        } else if (
            typeof value === "number"
        ) {

            phpValue =
                String(value);

        } else {

            phpValue =
                "'" +
                String(value)
                    .replace(
                        /\\/g,
                        "\\\\"
                    )
                    .replace(
                        /'/g,
                        "\\'"
                    ) +
                "'";
        }

        lines.push(
            `    '${propertyKey}' => ${phpValue},`
        );

    });

    lines.push("]);");
    lines.push("");

    return lines.join("\n");
}

/* =========================================================
   JAVA
   ========================================================= */



function getJavaType(type) {

    const normalized =
        generatorNormalizeType(type);

    if (
        ["int", "integer", "tinyint", "smallint"].includes(
            normalized
        )
    ) {
        return "int";
    }

    if (
        ["bigint"].includes(normalized)
    ) {
        return "long";
    }

    if (
        generatorIsNumberType(normalized)
    ) {
        return "double";
    }

    if (
        generatorIsBooleanType(normalized)
    ) {
        return "boolean";
    }

    return "String";
}


function javaLiteral(value, type) {

    if (value === null) {
        return "null";
    }

    const normalized =
        generatorNormalizeType(type);

    if (
        generatorIsBooleanType(normalized)
    ) {
        return value ? "true" : "false";
    }

    if (
        generatorIsNumberType(normalized)
    ) {
        return String(value);
    }

    return '"' +
        String(value)
            .replace(/\\/g, "\\\\")
            .replace(/"/g, '\\"') +
        '"';
}

function generateJavaModel(data) {

    const properties =
        getModelProperties(data);

    const lines = [];

    lines.push(
        "public class GeneratedModel {"
    );

    lines.push("");

    properties.forEach(item => {

        lines.push(
            `    private ${getJavaType(item.type)} ${item.property};`
        );

    });

    lines.push("");

    lines.push(
        "    public GeneratedModel("
    );

    properties.forEach(
        (item, index) => {

            const comma =
                index < properties.length - 1
                    ? ","
                    : "";

            lines.push(
                `            ${getJavaType(item.type)} ${item.property}${comma}`
            );

        }
    );

    lines.push(
        "    ) {"
    );

    properties.forEach(item => {

        lines.push(
            `        this.${item.property} = ${item.property};`
        );

    });

    lines.push("    }");

    lines.push("");

    properties.forEach(item => {

        const methodName =
            item.property.charAt(0).toUpperCase() +
            item.property.slice(1);

        const javaType =
            getJavaType(item.type);

        lines.push(
            `    public ${javaType} get${methodName}() {`
        );

        lines.push(
            `        return ${item.property};`
        );

        lines.push("    }");

        lines.push("");

        lines.push(
            `    public void set${methodName}(${javaType} ${item.property}) {`
        );

        lines.push(
            `        this.${item.property} = ${item.property};`
        );

        lines.push("    }");

        lines.push("");

    });

    lines.push("}");

    lines.push("");

    lines.push(
        "// Generated object with actual values"
    );

    lines.push(
        "GeneratedModel model = new GeneratedModel("
    );

    properties.forEach(
        (item, index) => {

            const comma =
                index < properties.length - 1
                    ? ","
                    : "";

            lines.push(
                `    ${javaLiteral(item.value, item.type)}${comma}`
            );

        }
    );

    lines.push(");");

    return lines.join("\n");
}
/* =========================================================
   KOTLIN
   ========================================================= */



function getKotlinType(type) {

    const normalized =
        generatorNormalizeType(type);

    if (
        ["int", "integer", "tinyint", "smallint"].includes(
            normalized
        )
    ) {
        return "Int";
    }

    if (
        normalized === "bigint"
    ) {
        return "Long";
    }

    if (
        generatorIsNumberType(normalized)
    ) {
        return "Double";
    }

    if (
        generatorIsBooleanType(normalized)
    ) {
        return "Boolean";
    }

    return "String";
}


function kotlinLiteral(value, type) {

    if (value === null) {
        return "null";
    }

    const normalized =
        generatorNormalizeType(type);

    if (
        generatorIsBooleanType(normalized)
    ) {
        return value ? "true" : "false";
    }

    if (
        generatorIsNumberType(normalized)
    ) {
        return String(value);
    }

    return '"' +
        String(value)
            .replace(/\\/g, "\\\\")
            .replace(/"/g, '\\"') +
        '"';
}

function generateKotlinModel(data) {

    const properties =
        getModelProperties(data);

    const lines = [];

    lines.push(
        "data class GeneratedModel("
    );

    properties.forEach(
        (item, index) => {

            const comma =
                index < properties.length - 1
                    ? ","
                    : "";

            lines.push(
                `    val ${item.property}: ${getKotlinType(item.type)}${comma}`
            );

        }
    );

    lines.push(")");

    lines.push("");

    lines.push(
        "// Generated object with actual values"
    );

    lines.push(
        "val model = GeneratedModel("
    );

    properties.forEach(
        (item, index) => {

            const comma =
                index < properties.length - 1
                    ? ","
                    : "";

            lines.push(
                `    ${item.property} = ${kotlinLiteral(item.value, item.type)}${comma}`
            );

        }
    );

    lines.push(")");

    return lines.join("\n");
}

/* =========================================================
   C#
   ========================================================= */



function getCSharpType(type) {

    const normalized =
        generatorNormalizeType(type);

    if (
        ["int", "integer", "tinyint", "smallint"].includes(
            normalized
        )
    ) {
        return "int";
    }

    if (
        normalized === "bigint"
    ) {
        return "long";
    }

    if (
        generatorIsNumberType(normalized)
    ) {
        return "double";
    }

    if (
        generatorIsBooleanType(normalized)
    ) {
        return "bool";
    }

    return "string";
}


function cSharpLiteral(value, type) {

    if (value === null) {
        return "null";
    }

    const normalized =
        generatorNormalizeType(type);

    if (
        generatorIsBooleanType(normalized)
    ) {
        return value ? "true" : "false";
    }

    if (
        generatorIsNumberType(normalized)
    ) {
        return String(value);
    }

    return '"' +
        String(value)
            .replace(/\\/g, "\\\\")
            .replace(/"/g, '\\"') +
        '"';
}

function generateCSharpModel(data) {

    const properties =
        getModelProperties(data);

    const lines = [];

    lines.push(
        "public class GeneratedModel"
    );

    lines.push("{");

    properties.forEach(item => {

        const propertyName =
            item.property.charAt(0).toUpperCase() +
            item.property.slice(1);

        lines.push(
            `    public ${getCSharpType(item.type)} ${propertyName} { get; set; }`
        );

    });

    lines.push("");

    lines.push(
        "    public GeneratedModel("
    );

    properties.forEach(
        (item, index) => {

            const comma =
                index < properties.length - 1
                    ? ","
                    : "";

            lines.push(
                `        ${getCSharpType(item.type)} ${item.property}${comma}`
            );

        }
    );

    lines.push("    )");

    lines.push("    {");

    properties.forEach(item => {

        const propertyName =
            item.property.charAt(0).toUpperCase() +
            item.property.slice(1);

        lines.push(
            `        ${propertyName} = ${item.property};`
        );

    });

    lines.push("    }");

    lines.push("}");

    lines.push("");

    lines.push(
        "// Generated object with actual values"
    );

    lines.push(
        "var model = new GeneratedModel("
    );

    properties.forEach(
        (item, index) => {

            const comma =
                index < properties.length - 1
                    ? ","
                    : "";

            lines.push(
                `    ${cSharpLiteral(item.value, item.type)}${comma}`
            );

        }
    );

    lines.push(");");

    return lines.join("\n");
}

/* =========================================================
   C++
   ========================================================= */



function getCppType(type) {

    const normalized =
        generatorNormalizeType(type);

    if (
        ["int", "integer", "tinyint", "smallint"].includes(
            normalized
        )
    ) {
        return "int";
    }

    if (
        normalized === "bigint"
    ) {
        return "long long";
    }

    if (
        generatorIsNumberType(normalized)
    ) {
        return "double";
    }

    if (
        generatorIsBooleanType(normalized)
    ) {
        return "bool";
    }

    return "std::string";
}


function cppLiteral(value, type) {

    if (value === null) {
        return '""';
    }

    const normalized =
        generatorNormalizeType(type);

    if (
        generatorIsBooleanType(normalized)
    ) {
        return value ? "true" : "false";
    }

    if (
        generatorIsNumberType(normalized)
    ) {
        return String(value);
    }

    return '"' +
        String(value)
            .replace(/\\/g, "\\\\")
            .replace(/"/g, '\\"') +
        '"';
}

function generateCppModel(data) {

    const properties =
        getModelProperties(data);

    const lines = [];

    lines.push(
        "#include <string>"
    );

    lines.push("");

    lines.push(
        "class GeneratedModel"
    );

    lines.push("{");

    lines.push("public:");

    lines.push("");

    properties.forEach(item => {

        lines.push(
            `    ${getCppType(item.type)} ${item.property};`
        );

    });

    lines.push("");

    lines.push(
        "    GeneratedModel("
    );

    properties.forEach(
        (item, index) => {

            const comma =
                index < properties.length - 1
                    ? ","
                    : "";

            lines.push(
                `        ${getCppType(item.type)} ${item.property}${comma}`
            );

        }
    );

    lines.push("    )");

    lines.push("        :");

    properties.forEach(
        (item, index) => {

            const comma =
                index < properties.length - 1
                    ? ","
                    : "";

            lines.push(
                `          ${item.property}(${item.property})${comma}`
            );

        }
    );

    lines.push("    {");

    lines.push("    }");

    lines.push("};");

    lines.push("");

    lines.push(
        "// Generated object with actual values"
    );

    lines.push(
        "GeneratedModel model("
    );

    properties.forEach(
        (item, index) => {

            const comma =
                index < properties.length - 1
                    ? ","
                    : "";

            lines.push(
                `    ${cppLiteral(item.value, item.type)}${comma}`
            );

        }
    );

    lines.push(");");

    return lines.join("\n");
}
/* =========================================================
   GO
   ========================================================= */



function getGoType(type) {

    const normalized =
        generatorNormalizeType(type);

    if (
        ["int", "integer", "tinyint", "smallint"].includes(
            normalized
        )
    ) {
        return "int";
    }

    if (
        normalized === "bigint"
    ) {
        return "int64";
    }

    if (
        generatorIsNumberType(normalized)
    ) {
        return "float64";
    }

    if (
        generatorIsBooleanType(normalized)
    ) {
        return "bool";
    }

    return "string";
}


function goLiteral(value, type) {

    if (value === null) {
        return '""';
    }

    const normalized =
        generatorNormalizeType(type);

    if (
        generatorIsBooleanType(normalized)
    ) {
        return value ? "true" : "false";
    }

    if (
        generatorIsNumberType(normalized)
    ) {
        return String(value);
    }

    return '"' +
        String(value)
            .replace(/\\/g, "\\\\")
            .replace(/"/g, '\\"') +
        '"';
}

function generateGoModel(data) {

    const properties =
        getModelProperties(data);

    const lines = [];

    lines.push(
        "package main"
    );

    lines.push("");

    lines.push(
        "type GeneratedModel struct {"
    );

    properties.forEach(item => {

        const exported =
            item.property.charAt(0).toUpperCase() +
            item.property.slice(1);

        lines.push(
            `    ${exported} ${getGoType(item.type)} \`json:"${item.key}"\``
        );

    });

    lines.push("}");

    lines.push("");

    lines.push(
        "// Generated object with actual values"
    );

    lines.push(
        "var model = GeneratedModel{"
    );

    properties.forEach(item => {

        const exported =
            item.property.charAt(0).toUpperCase() +
            item.property.slice(1);

        lines.push(
            `    ${exported}: ${goLiteral(item.value, item.type)},`
        );

    });

    lines.push("}");

    return lines.join("\n");
}
/* =========================================================
   PYTHON
   ========================================================= */



function getPythonType(type) {

    const normalized =
        generatorNormalizeType(type);

    if (
        ["int", "integer", "tinyint", "smallint"].includes(
            normalized
        )
    ) {
        return "int";
    }

    if (
        normalized === "bigint"
    ) {
        return "int";
    }

    if (
        generatorIsNumberType(normalized)
    ) {
        return "float";
    }

    if (
        generatorIsBooleanType(normalized)
    ) {
        return "bool";
    }

    return "str";
}


function pythonLiteral(value, type) {

    if (value === null) {
        return "None";
    }

    const normalized =
        generatorNormalizeType(type);

    if (
        generatorIsBooleanType(normalized)
    ) {
        return value ? "True" : "False";
    }

    if (
        generatorIsNumberType(normalized)
    ) {
        return String(value);
    }

    return JSON.stringify(
        String(value)
    );
}

function generatePythonModel(data) {

    const properties =
        getModelProperties(data);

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

    properties.forEach(item => {

        lines.push(
            `    ${item.property}: ${getPythonType(item.type)}`
        );

    });

    lines.push("");

    lines.push(
        "# Generated object with actual values"
    );

    lines.push(
        "model = GeneratedModel("
    );

    properties.forEach(
        (item, index) => {

            const comma =
                index < properties.length - 1
                    ? ","
                    : "";

            lines.push(
                `    ${item.property}=${pythonLiteral(item.value, item.type)}${comma}`
            );

        }
    );

    lines.push(")");

    return lines.join("\n");
}

/* =========================================================
   TYPESCRIPT
   ========================================================= */



function getTypeScriptType(type) {

    const normalized =
        generatorNormalizeType(type);

    if (
        generatorIsNumberType(normalized)
    ) {
        return "number";
    }

    if (
        generatorIsBooleanType(normalized)
    ) {
        return "boolean";
    }

    return "string";
}


function typeScriptLiteral(value, type) {

    if (value === null) {
        return "null";
    }

    const normalized =
        generatorNormalizeType(type);

    if (
        generatorIsBooleanType(normalized)
    ) {
        return value ? "true" : "false";
    }

    if (
        generatorIsNumberType(normalized)
    ) {
        return String(value);
    }

    return JSON.stringify(
        String(value)
    );
}

function generateTypeScriptModel(data) {

    const properties =
        getModelProperties(data);

    const lines = [];

    lines.push(
        "interface GeneratedModel"
    );

    lines.push("{");

    properties.forEach(item => {

        lines.push(
            `    ${item.property}: ${getTypeScriptType(item.type)};`
        );

    });

    lines.push("}");

    lines.push("");

    lines.push(
        "// Generated object with actual values"
    );

    lines.push(
        "const model: GeneratedModel = {"
    );

    properties.forEach(item => {

        lines.push(
            `    ${item.property}: ${typeScriptLiteral(item.value, item.type)},`
        );

    });

    lines.push("};");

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


