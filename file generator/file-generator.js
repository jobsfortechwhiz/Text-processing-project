"use strict";

/*
 * ============================================================
 * FILE GENERATOR
 * ============================================================
 *
 * Phase 1:
 * - Dynamic key/value rows
 * - Target-dependent datatypes
 * - Tab switching
 * - Row deletion
 * - Normalized frontend data
 *
 * Backend/API generation will be added later.
 * ============================================================
 */


/*
 * ============================================================
 * DOM REFERENCES
 * ============================================================
 */

const targetType = document.getElementById("targetType");

const keyValueTableBody =
    document.getElementById("keyValueTableBody");

const keyValueEmptyState =
    document.getElementById("keyValueEmptyState");

const addRowBtn =
    document.getElementById("addRowBtn");

const emptyAddRowBtn =
    document.getElementById("emptyAddRowBtn");

const generateBtn =
    document.getElementById("generateBtn");

const generatedOutput =
    document.getElementById("generatedOutput");

const copyOutputBtn =
    document.getElementById("copyOutputBtn");

const downloadOutputBtn =
    document.getElementById("downloadOutputBtn");

const generatorTabs =
    document.querySelectorAll(".generator-tab");

const generatorTabContents =
    document.querySelectorAll(".generator-tab-content");


/*
 * ============================================================
 * DATATYPE PROFILES
 * ============================================================
 *
 * These are frontend/internal datatype names.
 *
 * They are NOT SQL names or programming-language names.
 *
 * Later the backend can translate these into:
 *
 * JSON
 * SQL
 * PHP
 * Kotlin
 * Go
 * C++
 * Java
 * etc.
 * ============================================================
 */

const DATA_TYPE_PROFILES = {

    /*
     * --------------------------------------------------------
     * JSON
     * --------------------------------------------------------
     */

    json: [
        {
            value: "string",
            label: "String"
        },
        {
            value: "integer",
            label: "Integer"
        },
        {
            value: "decimal",
            label: "Decimal"
        },
        {
            value: "boolean",
            label: "Boolean"
        },
        {
            value: "null",
            label: "Null"
        },
        {
            value: "array",
            label: "Array"
        },
        {
            value: "object",
            label: "Object"
        }
    ],


    /*
     * --------------------------------------------------------
     * YAML
     * --------------------------------------------------------
     */

    yaml: [
        {
            value: "string",
            label: "String"
        },
        {
            value: "integer",
            label: "Integer"
        },
        {
            value: "decimal",
            label: "Decimal"
        },
        {
            value: "boolean",
            label: "Boolean"
        },
        {
            value: "null",
            label: "Null"
        },
        {
            value: "array",
            label: "Array"
        },
        {
            value: "object",
            label: "Object"
        }
    ],


    /*
     * --------------------------------------------------------
     * SQL
     * --------------------------------------------------------
     */

    sql: [
        {
            value: "varchar",
            label: "VARCHAR"
        },
        {
            value: "char",
            label: "CHAR"
        },
        {
            value: "text",
            label: "TEXT"
        },
        {
            value: "int",
            label: "INT"
        },
        {
            value: "bigint",
            label: "BIGINT"
        },
        {
            value: "smallint",
            label: "SMALLINT"
        },
        {
            value: "tinyint",
            label: "TINYINT"
        },
        {
            value: "decimal",
            label: "DECIMAL"
        },
        {
            value: "float",
            label: "FLOAT"
        },
        {
            value: "double",
            label: "DOUBLE"
        },
        {
            value: "boolean",
            label: "BOOLEAN"
        },
        {
            value: "date",
            label: "DATE"
        },
        {
            value: "time",
            label: "TIME"
        },
        {
            value: "datetime",
            label: "DATETIME"
        },
        {
            value: "timestamp",
            label: "TIMESTAMP"
        },
        {
            value: "json",
            label: "JSON"
        },
        {
            value: "blob",
            label: "BLOB"
        }
    ],


    /*
     * --------------------------------------------------------
     * CSV
     * --------------------------------------------------------
     */

    csv: [
        {
            value: "string",
            label: "String"
        },
        {
            value: "integer",
            label: "Integer"
        },
        {
            value: "decimal",
            label: "Decimal"
        },
        {
            value: "boolean",
            label: "Boolean"
        },
        {
            value: "date",
            label: "Date"
        },
        {
            value: "datetime",
            label: "DateTime"
        }
    ],


    /*
     * --------------------------------------------------------
     * XML
     * --------------------------------------------------------
     */

    xml: [
        {
            value: "string",
            label: "String"
        },
        {
            value: "integer",
            label: "Integer"
        },
        {
            value: "decimal",
            label: "Decimal"
        },
        {
            value: "boolean",
            label: "Boolean"
        },
        {
            value: "null",
            label: "Null"
        },
        {
            value: "array",
            label: "Array"
        },
        {
            value: "object",
            label: "Object"
        },
        {
            value: "date",
            label: "Date"
        },
        {
            value: "datetime",
            label: "DateTime"
        }
    ],


    /*
     * --------------------------------------------------------
     * TXT
     * --------------------------------------------------------
     */

    txt: [
        {
            value: "string",
            label: "String"
        },
        {
            value: "integer",
            label: "Integer"
        },
        {
            value: "decimal",
            label: "Decimal"
        },
        {
            value: "boolean",
            label: "Boolean"
        },
        {
            value: "date",
            label: "Date"
        },
        {
            value: "datetime",
            label: "DateTime"
        }
    ],


    /*
     * --------------------------------------------------------
     * PHP MODEL
     * --------------------------------------------------------
     */

    php: [
        {
            value: "string",
            label: "string"
        },
        {
            value: "integer",
            label: "int"
        },
        {
            value: "decimal",
            label: "float"
        },
        {
            value: "boolean",
            label: "bool"
        },
        {
            value: "array",
            label: "array"
        },
        {
            value: "object",
            label: "object"
        },
        {
            value: "nullable",
            label: "nullable"
        },
        {
            value: "mixed",
            label: "mixed"
        }
    ],


    /*
     * --------------------------------------------------------
     * JAVA MODEL
     * --------------------------------------------------------
     */

    java: [
        {
            value: "string",
            label: "String"
        },
        {
            value: "integer",
            label: "int"
        },
        {
            value: "long",
            label: "long"
        },
        {
            value: "short",
            label: "short"
        },
        {
            value: "byte",
            label: "byte"
        },
        {
            value: "float",
            label: "float"
        },
        {
            value: "double",
            label: "double"
        },
        {
            value: "boolean",
            label: "boolean"
        },
        {
            value: "char",
            label: "char"
        },
        {
            value: "array",
            label: "List"
        },
        {
            value: "object",
            label: "Object"
        }
    ],


    /*
     * --------------------------------------------------------
     * KOTLIN MODEL
     * --------------------------------------------------------
     */

    kotlin: [
        {
            value: "string",
            label: "String"
        },
        {
            value: "integer",
            label: "Int"
        },
        {
            value: "long",
            label: "Long"
        },
        {
            value: "short",
            label: "Short"
        },
        {
            value: "float",
            label: "Float"
        },
        {
            value: "decimal",
            label: "Double"
        },
        {
            value: "boolean",
            label: "Boolean"
        },
        {
            value: "char",
            label: "Char"
        },
        {
            value: "byte",
            label: "Byte"
        },
        {
            value: "array",
            label: "List"
        },
        {
            value: "set",
            label: "Set"
        },
        {
            value: "map",
            label: "Map"
        },
        {
            value: "object",
            label: "Any / Object"
        },
        {
            value: "nullable",
            label: "Nullable"
        }
    ],


    /*
     * --------------------------------------------------------
     * C# MODEL
     * --------------------------------------------------------
     */

    csharp: [
        {
            value: "string",
            label: "string"
        },
        {
            value: "integer",
            label: "int"
        },
        {
            value: "long",
            label: "long"
        },
        {
            value: "short",
            label: "short"
        },
        {
            value: "decimal",
            label: "decimal"
        },
        {
            value: "float",
            label: "float"
        },
        {
            value: "double",
            label: "double"
        },
        {
            value: "boolean",
            label: "bool"
        },
        {
            value: "char",
            label: "char"
        },
        {
            value: "array",
            label: "List"
        },
        {
            value: "object",
            label: "object"
        },
        {
            value: "nullable",
            label: "Nullable"
        }
    ],


    /*
     * --------------------------------------------------------
     * C++ MODEL
     * --------------------------------------------------------
     */

    cpp: [
        {
            value: "string",
            label: "std::string"
        },
        {
            value: "char",
            label: "char"
        },
        {
            value: "integer",
            label: "int"
        },
        {
            value: "long",
            label: "long"
        },
        {
            value: "longlong",
            label: "long long"
        },
        {
            value: "float",
            label: "float"
        },
        {
            value: "decimal",
            label: "double"
        },
        {
            value: "boolean",
            label: "bool"
        },
        {
            value: "array",
            label: "std::vector"
        },
        {
            value: "object",
            label: "struct"
        },
        {
            value: "map",
            label: "std::map"
        }
    ],


    /*
     * --------------------------------------------------------
     * GO MODEL
     * --------------------------------------------------------
     */

    go: [
        {
            value: "string",
            label: "string"
        },
        {
            value: "integer",
            label: "int"
        },
        {
            value: "int32",
            label: "int32"
        },
        {
            value: "int64",
            label: "int64"
        },
        {
            value: "uint",
            label: "uint"
        },
        {
            value: "float32",
            label: "float32"
        },
        {
            value: "decimal",
            label: "float64"
        },
        {
            value: "boolean",
            label: "bool"
        },
        {
            value: "array",
            label: "[]Type"
        },
        {
            value: "map",
            label: "map"
        },
        {
            value: "object",
            label: "struct"
        },
        {
            value: "interface",
            label: "interface{}"
        }
    ],


    /*
     * --------------------------------------------------------
     * PYTHON MODEL
     * --------------------------------------------------------
     */

    python: [
        {
            value: "string",
            label: "str"
        },
        {
            value: "integer",
            label: "int"
        },
        {
            value: "decimal",
            label: "float"
        },
        {
            value: "boolean",
            label: "bool"
        },
        {
            value: "array",
            label: "list"
        },
        {
            value: "set",
            label: "set"
        },
        {
            value: "map",
            label: "dict"
        },
        {
            value: "object",
            label: "object"
        },
        {
            value: "nullable",
            label: "Optional"
        }
    ],


    /*
     * --------------------------------------------------------
     * TYPESCRIPT MODEL
     * --------------------------------------------------------
     */

    typescript: [
        {
            value: "string",
            label: "string"
        },
        {
            value: "integer",
            label: "number"
        },
        {
            value: "decimal",
            label: "number"
        },
        {
            value: "boolean",
            label: "boolean"
        },
        {
            value: "array",
            label: "Array"
        },
        {
            value: "object",
            label: "object"
        },
        {
            value: "map",
            label: "Record"
        },
        {
            value: "nullable",
            label: "null / undefined"
        },
        {
            value: "any",
            label: "any"
        }
    ]
};


/*
 * ============================================================
 * GET DATATYPE PROFILE
 * ============================================================
 */

function getDatatypeProfile() {

    const target =
        targetType.value;

    return DATA_TYPE_PROFILES[target] || [];
}


/*
 * ============================================================
 * BUILD DATATYPE SELECT
 * ============================================================
 */

function createDatatypeSelect(
    selectedType = null
) {

    const select =
        document.createElement("select");

    select.className =
        "row-data-type";

    select.setAttribute(
        "aria-label",
        "Data Type"
    );

    const profile =
        getDatatypeProfile();

    profile.forEach(type => {

        const option =
            document.createElement("option");

        option.value =
            type.value;

        option.textContent =
            type.label;

        if (
            selectedType &&
            selectedType === type.value
        ) {
            option.selected = true;
        }

        select.appendChild(option);

    });

    return select;
}


/*
 * ============================================================
 * DEFAULT TYPE
 * ============================================================
 */

function getDefaultType() {

    const profile =
        getDatatypeProfile();

    if (profile.length === 0) {
        return "";
    }

    return profile[0].value;
}


/*
 * ============================================================
 * CREATE ROW
 * ============================================================
 */

function createRow(
    existingData = null
) {

    const row =
        document.createElement("tr");

    row.className =
        "key-value-row";


    /*
     * --------------------------------------------------------
     * KEY
     * --------------------------------------------------------
     */

    const keyCell =
        document.createElement("td");

    const keyInput =
        document.createElement("input");

    keyInput.type =
        "text";

    keyInput.className =
        "row-key";

    keyInput.placeholder =
        "Key";

    keyInput.autocomplete =
        "off";

    keyInput.value =
        existingData?.key || "";

    keyCell.appendChild(
        keyInput
    );


    /*
     * --------------------------------------------------------
     * VALUE
     * --------------------------------------------------------
     */

    const valueCell =
        document.createElement("td");

    const valueInput =
        document.createElement("input");

    valueInput.type =
        "text";

    valueInput.className =
        "row-value";

    valueInput.placeholder =
        "Value";

    valueInput.autocomplete =
        "off";

    valueInput.value =
        existingData?.value ?? "";

    valueCell.appendChild(
        valueInput
    );


    /*
     * --------------------------------------------------------
     * DATA TYPE
     * --------------------------------------------------------
     */

    const typeCell =
        document.createElement("td");

    const selectedType =
        existingData?.type ||
        getDefaultType();

    const typeSelect =
        createDatatypeSelect(
            selectedType
        );

    typeCell.appendChild(
        typeSelect
    );


    /*
     * --------------------------------------------------------
     * DELETE
     * --------------------------------------------------------
     */

    const actionCell =
        document.createElement("td");

    const deleteButton =
        document.createElement("button");

    deleteButton.type =
        "button";

    deleteButton.className =
        "delete-row-btn";

    deleteButton.textContent =
        "Delete";

    deleteButton.setAttribute(
        "aria-label",
        "Delete row"
    );

    deleteButton.addEventListener(
        "click",
        function () {

            row.remove();

            updateEmptyState();

        }
    );

    actionCell.appendChild(
        deleteButton
    );


    /*
     * --------------------------------------------------------
     * APPEND CELLS
     * --------------------------------------------------------
     */

    row.appendChild(keyCell);

    row.appendChild(valueCell);

    row.appendChild(typeCell);

    row.appendChild(actionCell);


    /*
     * --------------------------------------------------------
     * APPEND ROW
     * --------------------------------------------------------
     */

    keyValueTableBody.appendChild(
        row
    );

    updateEmptyState();

    return row;
}


/*
 * ============================================================
 * UPDATE EMPTY STATE
 * ============================================================
 */

function updateEmptyState() {

    const rowCount =
        keyValueTableBody.querySelectorAll(
            ".key-value-row"
        ).length;

    const hasRows =
        rowCount > 0;


    keyValueEmptyState.style.display =
        hasRows
            ? "none"
            : "block";
}


/*
 * ============================================================
 * ADD ROW
 * ============================================================
 */

function addRow() {

    createRow();

}


/*
 * ============================================================
 * UPDATE ALL DATATYPE DROPDOWNS
 * ============================================================
 *
 * IMPORTANT:
 *
 * When target changes:
 *
 * JSON → JSON types
 * SQL  → SQL types
 * Kotlin → Kotlin types
 *
 * Existing key/value values remain.
 * ============================================================
 */

function refreshDatatypeDropdowns() {

    const rows =
        keyValueTableBody.querySelectorAll(
            ".key-value-row"
        );

    rows.forEach(row => {

        const typeSelect =
            row.querySelector(
                ".row-data-type"
            );

        if (!typeSelect) {
            return;
        }

        const previousType =
            typeSelect.value;

        const profile =
            getDatatypeProfile();

        typeSelect.innerHTML =
            "";

        let selectedType =
            profile.some(
                type =>
                    type.value === previousType
            )
                ? previousType
                : getDefaultType();


        profile.forEach(type => {

            const option =
                document.createElement(
                    "option"
                );

            option.value =
                type.value;

            option.textContent =
                type.label;

            if (
                type.value ===
                selectedType
            ) {
                option.selected =
                    true;
            }

            typeSelect.appendChild(
                option
            );

        });

    });

}


/*
 * ============================================================
 * COLLECT NORMALIZED DATA
 * ============================================================
 *
 * This is the structure that will eventually be sent
 * to the UPP/PHP backend.
 * ============================================================
 */

function collectGeneratorData() {

    const rows =
        keyValueTableBody.querySelectorAll(
            ".key-value-row"
        );

    const data = [];

    rows.forEach(row => {

        const keyInput =
            row.querySelector(
                ".row-key"
            );

        const valueInput =
            row.querySelector(
                ".row-value"
            );

        const typeSelect =
            row.querySelector(
                ".row-data-type"
            );

        if (
            !keyInput ||
            !valueInput ||
            !typeSelect
        ) {
            return;
        }

        data.push({

            key:
                keyInput.value.trim(),

            value:
                valueInput.value,

            type:
                typeSelect.value

        });

    });

    return data;
}


/*
 * ============================================================
 * BASIC FRONTEND VALIDATION
 * ============================================================
 */

function validateGeneratorData(
    data
) {

    const errors = [];

    const keys = new Set();


    data.forEach(
        (item, index) => {

            const rowNumber =
                index + 1;


            if (!item.key) {

                errors.push(
                    `Row ${rowNumber}: Key cannot be empty.`
                );

            }


            if (
                item.key &&
                keys.has(item.key)
            ) {

                errors.push(
                    `Row ${rowNumber}: Duplicate key "${item.key}".`
                );

            }


            if (item.key) {

                keys.add(
                    item.key
                );

            }

        }
    );


    if (data.length === 0) {

        errors.push(
            "Add at least one key/value row."
        );

    }


    return errors;
}


/*
 * ============================================================
 * GENERATE BUTTON
 * ============================================================
 *
 * For Phase 1 we only verify the normalized data.
 *
 * Actual generation will be implemented later.
 * ============================================================
 */

function handleGenerate() {

    const data =
        collectGeneratorData();

    const errors =
        validateGeneratorData(
            data
        );


    if (errors.length > 0) {

        alert(
            errors.join("\n")
        );

        return;

    }


    /*
     * Temporary Phase-1 output.
     *
     * We will replace this with the actual generator
     * in a later phase.
     */

    generatedOutput.value =
        JSON.stringify(
            {
                target:
                    targetType.value,

                data:
                    data
            },
            null,
            4
        );


    /*
     * Automatically switch to output tab.
     */

    activateTab(
        "output-tab"
    );

}


/*
 * ============================================================
 * TAB SWITCHING
 * ============================================================
 */

function activateTab(
    tabId
) {

    generatorTabs.forEach(
        tab => {

            const isActive =
                tab.dataset.tab ===
                tabId;

            tab.classList.toggle(
                "active",
                isActive
            );

        }
    );


    generatorTabContents.forEach(
        content => {

            content.classList.toggle(
                "active",
                content.id === tabId
            );

        }
    );

}


/*
 * ============================================================
 * COPY OUTPUT
 * ============================================================
 */

async function copyOutput() {

    const content =
        generatedOutput.value;

    if (!content) {
        return;
    }

    try {

        await navigator.clipboard.writeText(
            content
        );

        alert(
            "Output copied."
        );

    } catch (error) {

        console.error(
            "Copy failed:",
            error
        );

        generatedOutput.select();

        document.execCommand(
            "copy"
        );

    }

}


/*
 * ============================================================
 * DOWNLOAD OUTPUT
 * ============================================================
 *
 * Temporary frontend download.
 *
 * Later the backend will provide the correct extension
 * and generated file.
 * ============================================================
 */

function downloadOutput() {

    const content =
        generatedOutput.value;

    if (!content) {
        return;
    }


    const target =
        targetType.value;


    const extension =
        target === "yaml"
            ? "yml"
            : target === "typescript"
                ? "ts"
                : target === "javascript"
                    ? "js"
                    : target;


    const blob =
        new Blob(
            [content],
            {
                type:
                    "text/plain;charset=utf-8"
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement(
            "a"
        );

    link.href =
        url;

    link.download =
        `generated.${extension}`;

    document.body.appendChild(
        link
    );

    link.click();

    link.remove();

    URL.revokeObjectURL(
        url
    );

}


/*
 * ============================================================
 * EVENTS
 * ============================================================
 */


/*
 * Target changed
 */

targetType.addEventListener(
    "change",
    function () {

        refreshDatatypeDropdowns();

    }
);


/*
 * Add Row
 */

addRowBtn.addEventListener(
    "click",
    addRow
);


/*
 * Empty-state Add Row
 */

emptyAddRowBtn.addEventListener(
    "click",
    addRow
);


/*
 * Generate
 */

generateBtn.addEventListener(
    "click",
    handleGenerate
);


/*
 * Copy
 */

copyOutputBtn.addEventListener(
    "click",
    copyOutput
);


/*
 * Download
 */

downloadOutputBtn.addEventListener(
    "click",
    downloadOutput
);


/*
 * Tabs
 */

generatorTabs.forEach(
    tab => {

        tab.addEventListener(
            "click",
            function () {

                activateTab(
                    tab.dataset.tab
                );

            }
        );

    }
);


/*
 * ============================================================
 * INITIALIZE
 * ============================================================
 */

createRow();

updateEmptyState();