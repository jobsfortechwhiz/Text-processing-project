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
 * SQL CONSTRAINTS
 * --------------------------------------------------------
 */

const constraintCell =
    document.createElement("td");

constraintCell.className =
    "row-constraints";

const constraintOptions = [
    {
        value: "primary_key",
        label: "PK",
        className: "constraint-pk"
    },
    {
        value: "foreign_key",
        label: "FK",
        className: "constraint-fk"
    },
    {
        value: "unique",
        label: "UNIQUE",
        className: "constraint-unique"
    },
    {
        value: "not_null",
        label: "NOT NULL",
        className: "constraint-not-null"
    },
    {
        value: "default",
        label: "DEFAULT",
        className: "constraint-default"
    },
    {
        value: "check",
        label: "CHECK",
        className: "constraint-check"
    },
    {
        value: "auto_increment",
        label: "AUTO_INCREMENT",
        className: "constraint-auto-increment"
    }
];

constraintOptions.forEach(option => {

    const label =
        document.createElement("label");

    label.className =
        "sql-constraint-option";

    const checkbox =
        document.createElement("input");

    checkbox.type = "checkbox";

    checkbox.value =
        option.value;

  checkbox.className =
    `row-sql-constraint ${option.className}`+ "constraint-" +
    option.value.replace("_", "-");

checkbox.dataset.constraint =
    option.value;
    label.appendChild(checkbox);

    const text =
        document.createTextNode(
            option.label
        );

    label.appendChild(text);

    constraintCell.appendChild(label);
});

/*
 * --------------------------------------------------------
 * SQL CONSTRAINT EXTRA INPUTS
 * --------------------------------------------------------
 */
/*
 * =====================================================
 * SQL constraint extra inputs
 * =====================================================
 */

const sqlExtraInputs =
    document.createElement("div");

sqlExtraInputs.className =
    "row-sql-extra-inputs";

sqlExtraInputs.innerHTML = `
    <input
        type="text"
        class="row-sql-default-value"
        placeholder="DEFAULT value"
        style="display:none;"
    >

    <input
        type="text"
        class="row-sql-check-value"
        placeholder="CHECK condition, e.g. salary >= 0"
        style="display:none;"
    >

    <input
        type="text"
        class="row-sql-fk-table"
        placeholder="Referenced table"
        style="display:none;"
    >

    <input
        type="text"
        class="row-sql-fk-column"
        placeholder="Referenced column"
        style="display:none;"
    >
`;

constraintCell.appendChild(
    sqlExtraInputs
);
const referenceWrapper =
    document.createElement("div");

referenceWrapper.className =
    "sql-constraint-extra constraint-reference-wrapper";

const referenceTableInput =
    document.createElement("input");

referenceTableInput.type =
    "text";

referenceTableInput.className =
    "constraint-reference-table";

referenceTableInput.placeholder =
    "Reference table";

referenceTableInput.style.display =
    "none";


const referenceColumnInput =
    document.createElement("input");

referenceColumnInput.type =
    "text";

referenceColumnInput.className =
    "constraint-reference-column";

referenceColumnInput.placeholder =
    "Reference column";

referenceColumnInput.style.display =
    "none";


referenceWrapper.appendChild(
    referenceTableInput
);

referenceWrapper.appendChild(
    referenceColumnInput
);


const defaultInput =
    document.createElement("input");

defaultInput.type =
    "text";

defaultInput.className =
    "constraint-default-value";

defaultInput.placeholder =
    "Default value";

defaultInput.style.display =
    "none";


const checkInput =
    document.createElement("input");

checkInput.type =
    "text";

checkInput.className =
    "constraint-check-expression";

checkInput.placeholder =
    "CHECK expression";

checkInput.style.display =
    "none";


constraintCell.appendChild(
    referenceWrapper
);

constraintCell.appendChild(
    defaultInput
);

constraintCell.appendChild(
    checkInput
);

row.querySelectorAll(
    ".row-sql-constraint"
).forEach(
    checkbox => {

        checkbox.addEventListener(
            "change",
            function () {

                updateSqlConstraintInputs(
                    row
                );

            }
        );

    }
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
row.appendChild(constraintCell);
row.appendChild(actionCell);

    /*
     * --------------------------------------------------------
     * APPEND ROW
     * --------------------------------------------------------
     */

    keyValueTableBody.appendChild(
        row
    );
row.querySelectorAll(
    ".row-sql-constraint"
).forEach(checkbox => {

    checkbox.addEventListener(
        "change",
        () => updateSqlConstraintInputs(row)
    );

});
    updateEmptyState();
updateSqlConstraintVisibility();
updateSqlConstraintInputs(row);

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

function updateSqlConstraintVisibility() {

    const isSql =
        targetType.value === "sql";

    const rows =
        keyValueTableBody.querySelectorAll(
            ".key-value-row"
        );

    rows.forEach(row => {

        const constraintCell =
            row.querySelector(
                ".row-constraints"
            );

        if (!constraintCell) {
            return;
        }

        constraintCell.style.display =
            isSql ? "" : "none";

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
function updateSqlConstraintInputs(row) {

    if (!row) {
        return;
    }

    /*
     * =====================================================
     * DEFAULT
     * =====================================================
     */

    const defaultCheckbox =
        row.querySelector(
            '.row-sql-constraint[data-constraint="default"]'
        );

    const defaultInput =
        row.querySelector(
            ".row-sql-default-value"
        );

    if (defaultCheckbox && defaultInput) {

        defaultInput.style.display =
            defaultCheckbox.checked
                ? "block"
                : "none";
    }


    /*
     * =====================================================
     * CHECK
     * =====================================================
     */

    const checkCheckbox =
        row.querySelector(
            '.row-sql-constraint[data-constraint="check"]'
        );

    const checkInput =
        row.querySelector(
            ".row-sql-check-value"
        );

    if (checkCheckbox && checkInput) {

        checkInput.style.display =
            checkCheckbox.checked
                ? "block"
                : "none";
    }


    /*
     * =====================================================
     * FOREIGN KEY
     * =====================================================
     */

    const fkCheckbox =
        row.querySelector(
            '.row-sql-constraint[data-constraint="foreign_key"]'
        );

    const fkTableInput =
        row.querySelector(
            ".row-sql-fk-table"
        );

    const fkColumnInput =
        row.querySelector(
            ".row-sql-fk-column"
        );

    if (
        fkCheckbox &&
        fkTableInput &&
        fkColumnInput
    ) {

        const visible =
            fkCheckbox.checked;

        fkTableInput.style.display =
            visible
                ? "block"
                : "none";

        fkColumnInput.style.display =
            visible
                ? "block"
                : "none";
    }
}

function collectGeneratorData() {

    const rows =
        keyValueTableBody.querySelectorAll(
            ".key-value-row"
        );

    const data = [];

    rows.forEach(row => {

        const keyInput =
            row.querySelector(".row-key");

        const valueInput =
            row.querySelector(".row-value");

        const typeSelect =
            row.querySelector(".row-data-type");

        if (
            !keyInput ||
            !valueInput ||
            !typeSelect
        ) {
            return;
        }

        const item = {

            key:
                keyInput.value.trim(),

            value:
                valueInput.value,

            type:
                typeSelect.value
        };


        /*
         * =====================================================
         * SQL CONSTRAINTS
         * =====================================================
         */

        if (
            targetType.value === "sql"
        ) {

            const constraints = {};

            const constraintCheckboxes =
                row.querySelectorAll(
                    ".row-sql-constraint"
                );


            constraintCheckboxes.forEach(
                checkbox => {

                    if (
                        !checkbox.checked
                    ) {
                        return;
                    }

                    const constraint =
                        checkbox.dataset.constraint;


                    switch (constraint) {

                        case "primary_key":

                            constraints.primaryKey =
                                true;

                            break;


                        case "foreign_key":

                            constraints.foreignKey =
                                true;

                            break;


                        case "unique":

                            constraints.unique =
                                true;

                            break;


                        case "not_null":

                            constraints.notNull =
                                true;

                            break;


                       case "default": {

    const defaultInput =
        row.querySelector(
            ".row-sql-default-value"
        );

    constraints.default = true;

    constraints.defaultValue =
        defaultInput
            ? defaultInput.value.trim()
            : "";

    break;
}
case "check": {

    const checkInput =
        row.querySelector(
            ".row-sql-check-value"
        );

    console.log(
        "CHECK INPUT:",
        checkInput
    );

    console.log(
        "CHECK VALUE:",
        checkInput
            ? checkInput.value
            : "INPUT NOT FOUND"
    );

    constraints.check = true;

    constraints.checkExpression =
        checkInput
            ? checkInput.value.trim()
            : "";

    console.log(
        "CHECK CONSTRAINT:",
        constraints
    );

    break;
}

                        case "auto_increment":

                            constraints.autoIncrement =
                                true;

                            break;
                    }

                }
            );


            item.constraints =
                constraints;
        }


        data.push(item);

    });


    return data;
}

function generateSql(data) {

    if (!data || data.length === 0) {
        throw new Error(
            "No SQL fields available."
        );
    }

    const tableName =
        "generated_table";

    const columns = [];
const foreignKeys = [];

    data.forEach(item => {

        if (!item.key) {
            return;
        }

        let column = "";

        /*
         * Column name
         */
        column +=
            escapeSqlIdentifier(
                item.key
            );

        /*
         * Datatype
         */
        column +=
            " " +
            getSqlDataType(
                item.type
            );

        /*
         * Constraints
         */
        const constraints =
            item.constraints || {};

/*
 * FOREIGN KEY
 *
 * FK is generated at table level.
 */
if (constraints.foreignKey) {

    const referencedTable =
        String(
            constraints.referencedTable || ""
        ).trim();

    const referencedColumn =
        String(
            constraints.referencedColumn || ""
        ).trim();

    if (
        referencedTable === "" ||
        referencedColumn === ""
    ) {

        throw new Error(
            "Foreign key requires both " +
            "referenced table and referenced column.\n\n" +
            "Column: " +
            item.key
        );
    }

    foreignKeys.push(
        "    FOREIGN KEY (" +
        escapeSqlIdentifier(item.key) +
        ") REFERENCES " +
        escapeSqlIdentifier(referencedTable) +
        " (" +
        escapeSqlIdentifier(referencedColumn) +
        ")"
    );
}
        /*
         * PRIMARY KEY
         */
        if (
            constraints.primaryKey
        ) {

            column +=
                " PRIMARY KEY";
        }


        /*
         * UNIQUE
         */
        if (
            constraints.unique
        ) {

            column +=
                " UNIQUE";
        }


        /*
         * NOT NULL
         */
        if (
            constraints.notNull
        ) {

            column +=
                " NOT NULL";
        }


        /*
         * AUTO_INCREMENT
         */
    /*
 * AUTO_INCREMENT
 *
 * AUTO_INCREMENT is valid only for
 * integer-based SQL datatypes.
 */

if (
    constraints.autoIncrement
) {

    const autoIncrementTypes = [
        "tinyint",
        "smallint",
        "mediumint",
        "int",
        "integer",
        "bigint"
    ];

    const sqlType =
        getSqlDataType(
            item.type
        ).toLowerCase();

    if (
        !autoIncrementTypes.includes(
            sqlType
        )
    ) {

        throw new Error(
            "AUTO_INCREMENT can only be used " +
            "with an integer datatype.\n\n" +
            "Column: " +
            item.key +
            "\n" +
            "Datatype: " +
            sqlType.toUpperCase()
        );
    }

    column +=
        " AUTO_INCREMENT";
}


        /*
         * DEFAULT
         */
if (constraints.default) {

    const defaultValue =
        String(
            constraints.defaultValue ?? ""
        ).trim();

    if (defaultValue !== "") {

        column +=
            " DEFAULT " +
            formatSqlValue(
                defaultValue,
                item.type
            );

    } else {

        column += " DEFAULT NULL";
    }
}

/*
 * =====================================================
 * CHECK CONSTRAINT
 * =====================================================
 */
console.log(
    "GENERATE SQL CONSTRAINTS:",
    item.key,
    constraints
);

if (constraints.check === true) {

    const checkExpression =
        String(
            constraints.checkExpression ?? ""
        ).trim();

    console.log(
        "SQL CHECK:",
        item.key,
        checkExpression
    );

    if (checkExpression === "") {

        throw new Error(
            "CHECK constraint requires a condition.\n\n" +
            "Column: " +
            item.key
        );
    }

    column +=
        " CHECK (" +
        checkExpression +
        ")";
}

        columns.push(
            "    " + column
        );

    });


    if (columns.length === 0) {

        throw new Error(
            "No valid SQL fields found."
        );
    }
//     console.log(
//     "FILE GENERATOR DATA:",
//     collectGeneratorData()
// );

console.log(
    "FILE GENERATOR DATA:",
    data
);

    const tableDefinitions = [
    ...columns,
    ...foreignKeys
];

const insertColumns = [];
const insertValues = [];

data.forEach(item => {

    if (!item.key) {
        return;
    }

    const constraints =
        item.constraints || {};

    /*
     * AUTO_INCREMENT:
     * Let the database generate this value.
     */
    if (constraints.autoIncrement) {
        return;
    }

    insertColumns.push(
        escapeSqlIdentifier(item.key)
    );

    insertValues.push(
        formatSqlValue(
            item.value,
            item.type
        )
    );
});

const createTableSql =
    "CREATE TABLE " +
    escapeSqlIdentifier(tableName) +
    " (\n" +
    tableDefinitions.join(",\n") +
    "\n);";

const insertSql =
    "INSERT INTO " +
    escapeSqlIdentifier(tableName) +
    "\n(" +
    insertColumns.join(", ") +
    ")\nVALUES\n(" +
    insertValues.join(", ") +
    ");";

return (
    createTableSql +
    "\n\n" +
    insertSql
);
}

function formatSqlValue(value, type) {

    const text =
        String(value).trim();

    if (text === "") {
        return "NULL";
    }

    switch (type) {

        case "integer":
        case "int":
        case "bigint":
        case "smallint":

            if (/^-?\d+$/.test(text)) {
                return text;
            }

            throw new Error(
                "Invalid integer DEFAULT value: " +
                text
            );


        case "decimal":
        case "float":
        case "double":

            if (/^-?\d+(?:\.\d+)?$/.test(text)) {
                return text;
            }

            throw new Error(
                "Invalid numeric DEFAULT value: " +
                text
            );


        case "boolean":

            if (
                text.toLowerCase() === "true" ||
                text === "1"
            ) {
                return "TRUE";
            }

            if (
                text.toLowerCase() === "false" ||
                text === "0"
            ) {
                return "FALSE";
            }

            throw new Error(
                "Invalid boolean DEFAULT value: " +
                text
            );


        default:

            /*
             * String/date/etc.
             * Escape single quotes.
             */
            return "'" +
                text.replace(/'/g, "''") +
                "'";
    }
}
function getSqlDataType(type) {

    switch (
        String(type)
            .toLowerCase()
            .trim()
    ) {

        case "integer":
        case "int":
            return "INT";

        case "bigint":
            return "BIGINT";

        case "smallint":
            return "SMALLINT";

        case "float":
            return "FLOAT";

        case "double":
            return "DOUBLE";

        case "decimal":
            return "DECIMAL(10,2)";

        case "string":
        case "varchar":
            return "VARCHAR(255)";

        case "char":
            return "CHAR(1)";

        case "text":
            return "TEXT";

        case "boolean":
        case "bool":
            return "BOOLEAN";

        case "date":
            return "DATE";

        case "datetime":
            return "DATETIME";

        case "timestamp":
            return "TIMESTAMP";

        default:
            return "VARCHAR(255)";
    }
}

function updateSqlConstraintInputs(row) {

    if (!row) {
        return;
    }

    const defaultCheckbox =
        row.querySelector(
            '.row-sql-constraint[data-constraint="default"]'
        );

    const defaultInput =
        row.querySelector(
            ".row-sql-default-value"
        );

    if (defaultCheckbox && defaultInput) {

        defaultInput.style.display =
            defaultCheckbox.checked
                ? "inline-block"
                : "none";
    }


    const checkCheckbox =
        row.querySelector(
            '.row-sql-constraint[data-constraint="check"]'
        );

    const checkInput =
        row.querySelector(
            ".row-sql-check-value"
        );

    if (checkCheckbox && checkInput) {

        checkInput.style.display =
            checkCheckbox.checked
                ? "inline-block"
                : "none";
    }
}

function escapeSqlIdentifier(name) {

    return "`" +
        String(name)
            .replace(/`/g, "``") +
        "`";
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

    const target =
        targetType.value;

    const data =
        collectGeneratorData();

    const errors =
        validateGeneratorData(data);

    if (errors.length > 0) {

        alert(
            errors.join("\n")
        );

        return;
    }

    try {

        const output =
            generateByTarget(
                data,
                target
            );

        generatedOutput.value =
            output;

        activateTab(
            "output-tab"
        );

    } catch (error) {

        console.error(
            "Generation failed:",
            error
        );

        alert(
            error.message ||
            "Generation failed."
        );
    }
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

        updateSqlConstraintVisibility();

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

function generateByTarget(data, target) {

    switch (target) {

        case "json":
            return generateJson(data);

        case "csv":
            return generateCsv(data);

        case "yaml":
            return generateYaml(data);

        case "xml":
            return generateXml(data);

        case "sql":
            return generateSql(data);

        case "javascript":
            return generateJavaScript(data);

        case "typescript":
            return generateTypeScript(data);

        case "python":
            return generatePython(data);

        case "java":
            return generateJava(data);

        case "cpp":
            return generateCpp(data);

        case "go":
            return generateGo(data);

        case "kotlin":
            return generateKotlin(data);

        case "csharp":
            return generateCSharp(data);

        case "php":
            return generatePhp(data);

        case "txt":
            return generateTxt(data);

        default:
            throw new Error(
                `Unsupported target: ${target}`
            );
    }
}

function generateJson(data) {

    const result = {};

    data.forEach(item => {

        result[item.key] =
            convertGeneratorValue(
                item.value,
                item.type
            );

    });

    return JSON.stringify(
        result,
        null,
        4
    );
}

function convertGeneratorValue(value, type) {

    switch (type.toLowerCase()) {

        case "integer":
        case "int":
            return parseInt(value, 10);

        case "float":
        case "double":
        case "decimal":
            return parseFloat(value);

        case "boolean":
        case "bool":
            return (
                String(value).toLowerCase() === "true"
            );

        case "null":
            return null;

        case "array":

            try {
                return JSON.parse(value);
            } catch {
                return String(value)
                    .split(",")
                    .map(item => item.trim());
            }

        case "object":

            try {
                return JSON.parse(value);
            } catch {
                throw new Error(
                    `Invalid object value for "${value}".`
                );
            }

        case "string":
        default:
            return String(value);
    }
}