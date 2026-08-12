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

function generateCModel(data) {

    const lines = [];

    lines.push("#include <stdio.h>");
    lines.push("#include <stdbool.h>");
    lines.push("#include <string.h>");
    lines.push("");

    lines.push("typedef struct {");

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

        const type =
            generatorNormalizeType(item.type);

        let cType = "char*";

        if (
            generatorIsBooleanType(type)
        ) {
            cType = "bool";

        } else if (
            generatorIsNumberType(type)
        ) {

            if (
                [
                    "int",
                    "integer",
                    "tinyint",
                    "smallint",
                    "mediumint",
                    "bigint"
                ].includes(type)
            ) {
                cType = "int";

            } else {
                cType = "double";
            }
        }

        lines.push(
            `    ${cType} ${property};`
        );

    });

    lines.push(
        "} GeneratedModel;"
    );

    lines.push("");

    /*
     * MAIN WITH ACTUAL VALUES
     */

    lines.push("int main() {");

    lines.push(
        "    GeneratedModel model;"
    );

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

        const type =
            generatorNormalizeType(item.type);

        const value =
            String(item.value ?? "");

        if (
            generatorIsBooleanType(type)
        ) {

            const boolValue =
                value.toLowerCase() === "true"
                    ? "true"
                    : "false";

            lines.push(
                `    model.${property} = ${boolValue};`
            );

        } else if (
            generatorIsNumberType(type)
        ) {

            lines.push(
                `    model.${property} = ${value || "0"};`
            );

        } else {

            const escaped =
                value
                    .replace(/\\/g, "\\\\")
                    .replace(/"/g, '\\"');

            lines.push(
                `    model.${property} = "${escaped}";`
            );
        }

    });

    lines.push("");

    /*
     * DISPLAY VALUES
     */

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

        const type =
            generatorNormalizeType(item.type);

        if (
            generatorIsBooleanType(type)
        ) {

            lines.push(
                `    printf("${property}: %s\\n", model.${property} ? "true" : "false");`
            );

        } else if (
            generatorIsNumberType(type)
        ) {

            lines.push(
                `    printf("${property}: %g\\n", (double)model.${property});`
            );

        } else {

            lines.push(
                `    printf("${property}: %s\\n", model.${property});`
            );
        }

    });

    lines.push("");

    lines.push(
        "    return 0;"
    );

    lines.push(
        "}"
    );

    return lines.join("\n");
}   


function generateRustModel(data) {

    const lines = [];

    lines.push(
        "#[derive(Debug)]"
    );

    lines.push(
        "struct GeneratedModel {"
    );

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
            )
            .toLowerCase();

        const type =
            generatorNormalizeType(item.type);

        let rustType = "String";

        if (
            generatorIsBooleanType(type)
        ) {

            rustType = "bool";

        } else if (
            generatorIsNumberType(type)
        ) {

            if (
                [
                    "int",
                    "integer",
                    "tinyint",
                    "smallint",
                    "mediumint",
                    "bigint"
                ].includes(type)
            ) {

                rustType = "i64";

            } else {

                rustType = "f64";
            }
        }

        lines.push(
            `    ${property}: ${rustType},`
        );

    });

    lines.push(
        "}"
    );

    lines.push("");

    lines.push(
        "fn main() {"
    );

    lines.push(
        "    let model = GeneratedModel {"
    );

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
            )
            .toLowerCase();

        const type =
            generatorNormalizeType(item.type);

        const value =
            String(item.value ?? "");

        if (
            generatorIsBooleanType(type)
        ) {

            const boolValue =
                value.toLowerCase() === "true"
                    ? "true"
                    : "false";

            lines.push(
                `        ${property}: ${boolValue},`
            );

        } else if (
            generatorIsNumberType(type)
        ) {

            if (
                [
                    "int",
                    "integer",
                    "tinyint",
                    "smallint",
                    "mediumint",
                    "bigint"
                ].includes(type)
            ) {

                lines.push(
                    `        ${property}: ${value || "0"},`
                );

            } else {

                lines.push(
                    `        ${property}: ${value || "0.0"},`
                );
            }

        } else {

            const escaped =
                value
                    .replace(/\\/g, "\\\\")
                    .replace(/"/g, '\\"');

            lines.push(
                `        ${property}: "${escaped}".to_string(),`
            );
        }

    });

    lines.push(
        "    };"
    );

    lines.push("");

    lines.push(
        '    println!("{:?}", model);'
    );

    lines.push(
        "}"
    );

    return lines.join("\n");
}

function generateHtml(data) {

    const lines = [];

    lines.push(
        "<!DOCTYPE html>"
    );

    lines.push(
        '<html lang="en">'
    );

    lines.push(
        "<head>"
    );

    lines.push(
        '    <meta charset="UTF-8">'
    );

    lines.push(
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0">'
    );

    lines.push(
        "    <title>Generated Data</title>"
    );

    lines.push(
        "</head>"
    );

    lines.push("");

    lines.push(
        "<body>"
    );

    lines.push(
        "    <h1>Generated Data</h1>"
    );

    lines.push("");

    lines.push(
        "    <div class=\"generated-data\">"
    );

    data.forEach(item => {

        const key =
            String(item.key ?? "").trim();

        if (!key) {
            return;
        }

        const value =
            generatorEscapeHtml(
                item.value
            );

        const safeClass =
            key.replace(
                /[^A-Za-z0-9_-]/g,
                "-"
            );

        lines.push(
            `        <div class="data-item ${safeClass}">`
        );

        lines.push(
            `            <strong>${generatorEscapeHtml(key)}:</strong> ${value}`
        );

        lines.push(
            "        </div>"
        );

    });

    lines.push(
        "    </div>"
    );

    lines.push("");

    lines.push(
        "</body>"
    );

    lines.push(
        "</html>"
    );

    return lines.join("\n");
}

function generateCss(data) {

    const lines = [];

    lines.push(
        "/* Generated CSS */"
    );

    lines.push("");

    lines.push(
        ":root {"
    );

    data.forEach(item => {

        const key =
            String(item.key ?? "").trim();

        if (!key) {
            return;
        }

        const property =
            key
                .replace(
                    /[^A-Za-z0-9_-]/g,
                    "-"
                )
                .toLowerCase();

        const value =
            String(
                item.value ?? ""
            ).trim();

        if (!value) {
            return;
        }

        lines.push(
            `    --${property}: ${value};`
        );

    });

    lines.push("}");

    lines.push("");

    lines.push(
        ".generated-data {"
    );

    lines.push(
        "    display: flex;"
    );

    lines.push(
        "    flex-direction: column;"
    );

    lines.push(
        "    gap: 12px;"
    );

    lines.push(
        "    padding: 20px;"
    );

    lines.push(
        "}"
    );

    lines.push("");

    lines.push(
        ".data-field {"
    );

    lines.push(
        "    display: flex;"
    );

    lines.push(
        "    justify-content: space-between;"
    );

    lines.push(
        "    align-items: center;"
    );

    lines.push(
        "    padding: 12px;"
    );

    lines.push(
        "    border: 1px solid #ddd;"
    );

    lines.push(
        "    border-radius: 8px;"
    );

    lines.push(
        "}"
    );

    lines.push("");

    lines.push(
        ".data-field strong {"
    );

    lines.push(
        "    font-weight: 600;"
    );

    lines.push(
        "}"
    );

    return lines.join("\n");
}

function generateJavaScriptModel(data) {

    const lines = [];

    lines.push(
        "class GeneratedModel {"
    );

    lines.push("");

    lines.push(
        "    constructor(data = {}) {"
    );

    data.forEach(item => {

        const key =
            String(item.key ?? "").trim();

        if (!key) {
            return;
        }

        const property =
            key.replace(
                /[^A-Za-z0-9_$]/g,
                "_"
            );

        lines.push(
            `        this.${property} = data.${property} ?? null;`
        );

    });

    lines.push(
        "    }"
    );

    lines.push(
        "}"
    );

    lines.push("");

    /*
     * ACTUAL GENERATED VALUES
     */

    lines.push(
        "const model = new GeneratedModel({"
    );

    data.forEach(item => {

        const key =
            String(item.key ?? "").trim();

        if (!key) {
            return;
        }

        const property =
            key.replace(
                /[^A-Za-z0-9_$]/g,
                "_"
            );

        const type =
            generatorNormalizeType(item.type);

        const value =
            String(item.value ?? "");

        let outputValue;

        if (
            generatorIsBooleanType(type)
        ) {

            outputValue =
                value.toLowerCase() === "true"
                    ? "true"
                    : "false";

        } else if (
            generatorIsNumberType(type)
        ) {

            outputValue =
                value === ""
                    ? "null"
                    : value;

        } else {

            outputValue =
                JSON.stringify(value);
        }

        lines.push(
            `    ${property}: ${outputValue},`
        );

    });

    lines.push(
        "});"
    );

    lines.push("");

    lines.push(
        "console.log(model);"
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

        case "c":
            return generateCModel(data);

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

        case "rust":
            return generateRustModel(data);

        case "javascript":
        case "js":
            return generateJavaScriptModel(data);

        case "typescript":
        case "ts":
            return generateTypeScriptModel(data);

        case "html":
            return generateHtml(data);

        case "css":
            return generateCss(data);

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