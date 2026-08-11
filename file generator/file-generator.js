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

    checkbox.type =
        "checkbox";

    checkbox.value =
        option.value;

    checkbox.className =
        "row-sql-constraint " +
        option.className;

    /*
     * IMPORTANT
     */
    checkbox.dataset.constraint =
        option.value;


    /*
     * Restore existing constraint
     */
    if (
        existingData &&
        existingData.constraints
    ) {

        const constraints =
            existingData.constraints;

        switch (option.value) {

            case "primary_key":
                checkbox.checked =
                    Boolean(
                        constraints.primaryKey
                    );
                break;

            case "foreign_key":
                checkbox.checked =
                    Boolean(
                        constraints.foreignKey
                    );
                break;

            case "unique":
                checkbox.checked =
                    Boolean(
                        constraints.unique
                    );
                break;

            case "not_null":
                checkbox.checked =
                    Boolean(
                        constraints.notNull
                    );
                break;

            case "default":
                checkbox.checked =
                    Boolean(
                        constraints.default
                    );
                break;

            case "check":
                checkbox.checked =
                    Boolean(
                        constraints.check
                    );
                break;

            case "auto_increment":
                checkbox.checked =
                    Boolean(
                        constraints.autoIncrement
                    );
                break;
        }
    }


    label.appendChild(
        checkbox
    );


    label.appendChild(
        document.createTextNode(
            " " + option.label
        )
    );


    constraintCell.appendChild(
        label
    );

});


/*
 * ============================================================
 * SQL EXTRA INPUTS CONTAINER
 * ============================================================
 */

const sqlExtraInputs =
    document.createElement("div");

sqlExtraInputs.className =
    "row-sql-extra-inputs";


/*
 * ============================================================
 * FOREIGN KEY
 * ============================================================
 */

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
    "Referenced table";

referenceTableInput.autocomplete =
    "off";

referenceTableInput.style.display =
    "none";


const referenceColumnInput =
    document.createElement("input");

referenceColumnInput.type =
    "text";

referenceColumnInput.className =
    "constraint-reference-column";

referenceColumnInput.placeholder =
    "Referenced column";

referenceColumnInput.autocomplete =
    "off";

referenceColumnInput.style.display =
    "none";


/*
 * Restore FK values
 */

if (
    existingData &&
    existingData.constraints
) {

    referenceTableInput.value =
        existingData.constraints
            .referencedTable || "";

    referenceColumnInput.value =
        existingData.constraints
            .referencedColumn || "";
}


referenceWrapper.appendChild(
    referenceTableInput
);

referenceWrapper.appendChild(
    referenceColumnInput
);


/*
 * ============================================================
 * DEFAULT
 * ============================================================
 */

const defaultWrapper =
    document.createElement("div");

defaultWrapper.className =
    "sql-constraint-extra sql-default-extra";

const defaultInput =
    document.createElement("input");

defaultInput.type =
    "text";

defaultInput.className =
    "constraint-default-value";

defaultInput.placeholder =
    "Default value";

defaultInput.autocomplete =
    "off";

defaultInput.style.display =
    "none";


if (
    existingData &&
    existingData.constraints
) {

    defaultInput.value =
        existingData.constraints
            .defaultValue || "";
}


defaultWrapper.appendChild(
    defaultInput
);


/*
 * ============================================================
 * CHECK
 * ============================================================
 */

const checkWrapper =
    document.createElement("div");

checkWrapper.className =
    "sql-constraint-extra sql-check-extra";


const checkInput =
    document.createElement("input");

checkInput.type =
    "text";

checkInput.className =
    "constraint-check-expression";

checkInput.placeholder =
    "CHECK expression";

checkInput.autocomplete =
    "off";

checkInput.style.display =
    "none";


if (
    existingData &&
    existingData.constraints
) {

    checkInput.value =
        existingData.constraints
            .checkExpression || "";
}


checkWrapper.appendChild(
    checkInput
);

referenceWrapper.style.display =
    "none";

    // defaultWrapper.style.display =
    // "none";

    // checkWrapper.style.display =
    // "none";

/*
 * ============================================================
 * APPEND EXTRA INPUTS
 * ============================================================
 */

sqlExtraInputs.appendChild(
    referenceWrapper
);

sqlExtraInputs.appendChild(
    defaultWrapper
);

sqlExtraInputs.appendChild(
    checkWrapper
);

constraintCell.appendChild(
    sqlExtraInputs
);


/*
 * ============================================================
 * CONSTRAINT EVENTS
 * ============================================================
 */

constraintCell
    .querySelectorAll(
        ".row-sql-constraint"
    )
    .forEach(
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
keyValueTableBody.appendChild(row);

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
function createSqlConstraintCell(existingData = null) {

    const cell =
        document.createElement("td");

    cell.className =
        "row-constraints";


    const constraints =
        existingData?.constraints || {};


    const SQL_CONSTRAINT_OPTIONS = [

        {
            value: "primary_key",
            label: "PK",
            property: "primaryKey"
        },

        {
            value: "foreign_key",
            label: "FK",
            property: "foreignKey"
        },

        {
            value: "unique",
            label: "UNIQUE",
            property: "unique"
        },

        {
            value: "not_null",
            label: "NOT NULL",
            property: "notNull"
        },

        {
            value: "default",
            label: "DEFAULT",
            property: "default"
        },

        {
            value: "check",
            label: "CHECK",
            property: "check"
        },

        {
            value: "auto_increment",
            label: "AUTO_INCREMENT",
            property: "autoIncrement"
        }

    ];


    /*
     * ============================================================
     * CHECKBOXES
     * ============================================================
     */

    SQL_CONSTRAINT_OPTIONS.forEach(option => {

        const label =
            document.createElement("label");

        label.className =
            "sql-constraint-option";


        const checkbox =
            document.createElement("input");

        checkbox.type =
            "checkbox";

        checkbox.className =
            "row-sql-constraint";

        checkbox.value =
            option.value;

        checkbox.dataset.constraint =
            option.value;

        checkbox.checked =
            Boolean(
                constraints[option.property]
            );


        label.appendChild(
            checkbox
        );

        label.appendChild(
            document.createTextNode(
                " " + option.label
            )
        );


        cell.appendChild(
            label
        );
    });


    /*
     * ============================================================
     * FOREIGN KEY INPUTS
     * ============================================================
     */

    const fkExtra =
        document.createElement("div");

    fkExtra.className =
        "sql-constraint-extra sql-fk-extra";


    const referenceTable =
        document.createElement("input");

    referenceTable.type =
        "text";

    referenceTable.className =
        "constraint-reference-table";

    referenceTable.placeholder =
        "Referenced table";

    referenceTable.value =
        constraints.referenceTable || "";


    const referenceColumn =
        document.createElement("input");

    referenceColumn.type =
        "text";

    referenceColumn.className =
        "constraint-reference-column";

    referenceColumn.placeholder =
        "Referenced column";

    referenceColumn.value =
        constraints.referenceColumn || "";

    fkExtra.appendChild(
        referenceTable
    );

    fkExtra.appendChild(
        referenceColumn
    );

    cell.appendChild(
        fkExtra
    );


    /*
     * ============================================================
     * DEFAULT INPUT
     * ============================================================
     */

    const defaultExtra =
        document.createElement("div");

    defaultExtra.className =
        "sql-constraint-extra sql-default-extra";


    const defaultInput =
        document.createElement("input");

    defaultInput.type =
        "text";

    defaultInput.className =
        "constraint-default-value";

    defaultInput.placeholder =
        "Default value";

    defaultInput.value =
        constraints.defaultValue || "";


    defaultExtra.appendChild(
        defaultInput
    );

    cell.appendChild(
        defaultExtra
    );


    /*
     * ============================================================
     * CHECK INPUT
     * ============================================================
     */

    const checkExtra =
        document.createElement("div");

    checkExtra.className =
        "sql-constraint-extra sql-check-extra";


    const checkInput =
        document.createElement("input");

    checkInput.type =
        "text";

    checkInput.className =
        "constraint-check-expression";

    checkInput.placeholder =
        "CHECK condition, e.g. salary >= 0";

    checkInput.value =
        constraints.checkExpression || "";


    checkExtra.appendChild(
        checkInput
    );

    cell.appendChild(
        checkExtra
    );


    /*
     * ============================================================
     * CHECKBOX EVENTS
     * ============================================================
     */

    cell
        .querySelectorAll(
            ".row-sql-constraint"
        )
        .forEach(checkbox => {

            checkbox.addEventListener(
                "change",
                function () {

                    const row =
                        cell.closest(
                            ".key-value-row"
                        );

                    updateSqlConstraintInputs(
                        row
                    );
                }
            );
        });


    /*
     * ============================================================
     * INITIAL VISIBILITY
     * ============================================================
     */

    const row =
        cell.closest(
            ".key-value-row"
        );

    /*
     * The row isn't attached yet at this point,
     * so call the visibility function after createRow()
     * attaches the cell.
     */

    setTimeout(
        () => {

            const currentRow =
                cell.closest(
                    ".key-value-row"
                );

            if (currentRow) {

                updateSqlConstraintInputs(
                    currentRow
                );
            }

        },
        0
    );


    return cell;
}

function updateSqlConstraintInputs(row) {

    if (!row) {
        return;
    }

    /*
     * ============================================================
     * FOREIGN KEY
     * ============================================================
     */

    const fkCheckbox =
        row.querySelector(
            '.row-sql-constraint[data-constraint="foreign_key"]'
        );

    const fkWrapper =
        row.querySelector(
            '.constraint-reference-wrapper'
        );

    const fkTableInput =
        row.querySelector(
            '.constraint-reference-table'
        );

    const fkColumnInput =
        row.querySelector(
            '.constraint-reference-column'
        );


    if (fkCheckbox && fkWrapper) {

        const showFK =
            fkCheckbox.checked;

        fkWrapper.style.display =
            showFK ? "block" : "none";

        if (fkTableInput) {
            fkTableInput.style.display =
                showFK ? "block" : "none";
        }

        if (fkColumnInput) {
            fkColumnInput.style.display =
                showFK ? "block" : "none";
        }
    }


    /*
     * ============================================================
     * DEFAULT
     * ============================================================
     */

    const defaultCheckbox =
        row.querySelector(
            '.row-sql-constraint[data-constraint="default"]'
        );

    const defaultWrapper =
        row.querySelector(
            '.sql-default-extra'
        );

    const defaultInput =
        row.querySelector(
            '.constraint-default-value'
        );


    if (defaultCheckbox && defaultWrapper) {

        const showDefault =
            defaultCheckbox.checked;

        defaultWrapper.style.display =
            showDefault ? "block" : "none";

        if (defaultInput) {
            defaultInput.style.display =
                showDefault ? "block" : "none";
        }
    }


    /*
     * ============================================================
     * CHECK
     * ============================================================
     */

    const checkCheckbox =
        row.querySelector(
            '.row-sql-constraint[data-constraint="check"]'
        );

    const checkWrapper =
        row.querySelector(
            '.sql-check-extra'
        );

    const checkInput =
        row.querySelector(
            '.constraint-check-expression'
        );


    if (checkCheckbox && checkWrapper) {

        const showCheck =
            checkCheckbox.checked;

        checkWrapper.style.display =
            showCheck ? "block" : "none";

        if (checkInput) {
            checkInput.style.display =
                showCheck ? "block" : "none";
        }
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

if (targetType.value === "sql") {

    const constraints = {};

    const constraintCheckboxes =
        row.querySelectorAll(
            ".row-sql-constraint"
        );


    constraintCheckboxes.forEach(
        checkbox => {

            if (!checkbox.checked) {
                return;
            }

            const constraint =
                checkbox.dataset.constraint;


            switch (constraint) {

                case "primary_key":

                    constraints.primaryKey =
                        true;

                    break;


                case "foreign_key": {

                    constraints.foreignKey =
                        true;


                    const fkTableInput =
                        row.querySelector(
                            ".constraint-reference-table"
                        );

                    const fkColumnInput =
                        row.querySelector(
                            ".constraint-reference-column"
                        );


                    constraints.referencedTable =
                        fkTableInput
                            ? fkTableInput.value.trim()
                            : "";


                    constraints.referencedColumn =
                        fkColumnInput
                            ? fkColumnInput.value.trim()
                            : "";


                    break;
                }


                case "unique":

                    constraints.unique =
                        true;

                    break;


                case "not_null":

                    constraints.notNull =
                        true;

                    break;


                case "default": {

                    constraints.default =
                        true;


                    const defaultInput =
                        row.querySelector(
                            ".constraint-default-value"
                        );


                    constraints.defaultValue =
                        defaultInput
                            ? defaultInput.value.trim()
                            : "";


                    break;
                }


                case "check": {

                    constraints.check =
                        true;


                    const checkInput =
                        row.querySelector(
                            ".constraint-check-expression"
                        );


                    constraints.checkExpression =
                        checkInput
                            ? checkInput.value.trim()
                            : "";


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

    if (
        !data ||
        data.length === 0
    ) {

        throw new Error(
            "No SQL fields available."
        );
    }


    const tableName =
        "generated_table";


    const columns = [];

    const foreignKeys = [];


    /*
     * ========================================================
     * COLUMNS
     * ========================================================
     */

    data.forEach(
        item => {

            if (
                !item.key
            ) {
                return;
            }


            let column =
                escapeSqlIdentifier(
                    item.key
                );


            /*
             * ------------------------------------------------
             * DATATYPE
             * ------------------------------------------------
             */

            column +=
                " " +
                getSqlDataType(
                    item.type
                );


            const constraints =
                item.constraints || {};


            /*
             * ------------------------------------------------
             * PRIMARY KEY
             * ------------------------------------------------
             */

            if (
                constraints.primaryKey
            ) {

                column +=
                    " PRIMARY KEY";
            }


            /*
             * ------------------------------------------------
             * UNIQUE
             * ------------------------------------------------
             */

            if (
                constraints.unique
            ) {

                column +=
                    " UNIQUE";
            }


            /*
             * ------------------------------------------------
             * NOT NULL
             * ------------------------------------------------
             */

            if (
                constraints.notNull
            ) {

                column +=
                    " NOT NULL";
            }


            /*
             * ------------------------------------------------
             * AUTO_INCREMENT
             * ------------------------------------------------
             */

            if (
                constraints.autoIncrement
            ) {

                const integerTypes = [
                    "tinyint",
                    "smallint",
                    "int",
                    "bigint"
                ];


                const sqlType =
                    getSqlDataType(
                        item.type
                    )
                    .toLowerCase();


                if (
                    !integerTypes.includes(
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
             * ------------------------------------------------
             * DEFAULT
             * ------------------------------------------------
             */

            if (
                constraints.default
            ) {

                const defaultValue =
                    String(
                        constraints.defaultValue ?? ""
                    ).trim();


                if (
                    defaultValue === ""
                ) {

                    throw new Error(
                        "DEFAULT constraint requires a value.\n\n" +
                        "Column: " +
                        item.key
                    );
                }


                column +=
                    " DEFAULT " +
                    formatSqlDefaultValue(
                        defaultValue,
                        item.type
                    );
            }


            /*
             * ------------------------------------------------
             * CHECK
             * ------------------------------------------------
             */

            if (
                constraints.check
            ) {

                const checkExpression =
                    String(
                        constraints.checkExpression || ""
                    ).trim();


                if (
                    checkExpression === ""
                ) {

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


            /*
             * ------------------------------------------------
             * ADD COLUMN
             * ------------------------------------------------
             */

            columns.push(
                "    " +
                column
            );


            /*
             * ------------------------------------------------
             * FOREIGN KEY
             *
             * Generated at table level.
             * ------------------------------------------------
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


    if (referencedTable === "") {

        throw new Error(
            "Foreign key requires reference table.\n\n" +
            "Column: " +
            item.key
        );
    }


    if (referencedColumn === "") {

        throw new Error(
            "Foreign key requires reference column.\n\n" +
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
        }
    );


    if (
        columns.length === 0
    ) {

        throw new Error(
            "No valid SQL fields found."
        );
    }


    /*
     * ========================================================
     * CREATE TABLE
     * ========================================================
     */

    const tableDefinitions = [
        ...columns,
        ...foreignKeys
    ];


    const createTableSql =
        "CREATE TABLE " +
        escapeSqlIdentifier(
            tableName
        ) +
        " (\n" +
        tableDefinitions.join(
            ",\n"
        ) +
        "\n);";


    /*
     * ========================================================
     * INSERT
     * ========================================================
     *
     * AUTO_INCREMENT fields are deliberately omitted.
     * ========================================================
     */

    const insertColumns = [];

    const insertValues = [];


    data.forEach(
        item => {

            if (
                !item.key
            ) {
                return;
            }


            const constraints =
                item.constraints || {};


            if (
                constraints.autoIncrement
            ) {
                return;
            }


            insertColumns.push(
                escapeSqlIdentifier(
                    item.key
                )
            );


            insertValues.push(
                formatSqlInsertValue(
                    item.value,
                    item.type
                )
            );
        }
    );


    let insertSql = "";


    if (
        insertColumns.length > 0
    ) {

        insertSql =
            "INSERT INTO " +
            escapeSqlIdentifier(
                tableName
            ) +
            "\n(" +
            insertColumns.join(
                ", "
            ) +
            ")\nVALUES\n(" +
            insertValues.join(
                ", "
            ) +
            ");";
    }


    /*
     * ========================================================
     * FINAL OUTPUT
     * ========================================================
     */

    return insertSql
        ? createTableSql +
          "\n\n" +
          insertSql
        : createTableSql;
}

/*
 * ============================================================
 * SQL DEFAULT VALUE
 * ============================================================
 */

function formatSqlDefaultValue(
    value,
    type
) {

    const text =
        String(value)
            .trim();


    if (
        text === ""
    ) {

        return "NULL";
    }


    const normalizedType =
        String(type)
            .toLowerCase()
            .trim();


    /*
     * Allow SQL expressions in DEFAULT.
     *
     * Examples:
     *
     * CURRENT_TIMESTAMP
     * CURRENT_DATE
     * NULL
     */

    if (
        /^null$/i.test(text)
    ) {

        return "NULL";
    }


    if (
        /^(CURRENT_TIMESTAMP|CURRENT_DATE|CURRENT_TIME|NOW\(\))$/i
            .test(text)
    ) {

        return text;
    }


    switch (
        normalizedType
    ) {

        case "integer":
        case "int":
        case "bigint":
        case "smallint":
        case "tinyint":

            if (
                /^-?\d+$/.test(text)
            ) {

                return text;
            }

            throw new Error(
                "Invalid integer DEFAULT value: " +
                text
            );


        case "decimal":
        case "float":
        case "double":

            if (
                /^-?\d+(?:\.\d+)?$/.test(
                    text
                )
            ) {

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
                "Invalid BOOLEAN DEFAULT value: " +
                text
            );


        default:

            return "'" +
                text.replace(
                    /'/g,
                    "''"
                ) +
                "'";
    }
}


/*
 * ============================================================
 * SQL INSERT VALUE
 * ============================================================
 */

function formatSqlInsertValue(
    value,
    type
) {

    const text =
        String(value)
            .trim();


    if (
        text === ""
    ) {

        return "NULL";
    }


    const normalizedType =
        String(type)
            .toLowerCase()
            .trim();


    switch (
        normalizedType
    ) {

        case "integer":
        case "int":
        case "bigint":
        case "smallint":
        case "tinyint":

            if (
                /^-?\d+$/.test(text)
            ) {

                return text;
            }

            throw new Error(
                "Invalid integer value for INSERT: " +
                text
            );


        case "decimal":
        case "float":
        case "double":

            if (
                /^-?\d+(?:\.\d+)?$/.test(
                    text
                )
            ) {

                return text;
            }

            throw new Error(
                "Invalid numeric value for INSERT: " +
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
                "Invalid BOOLEAN value for INSERT: " +
                text
            );


        default:

            return "'" +
                text.replace(
                    /'/g,
                    "''"
                ) +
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


// function updateSqlConstraintInputs(row) {

//     if (!row) {
//         return;
//     }


//     /*
//      * =====================================================
//      * DEFAULT
//      * =====================================================
//      */

//     const defaultCheckbox =
//         row.querySelector(
//             '.row-sql-constraint[data-constraint="default"]'
//         );

//     const defaultInput =
//         row.querySelector(
//             ".constraint-default-value"
//         );


//     if (
//         defaultCheckbox &&
//         defaultInput
//     ) {

//         defaultInput.style.display =
//             defaultCheckbox.checked
//                 ? "block"
//                 : "none";
//     }


//     /*
//      * =====================================================
//      * CHECK
//      * =====================================================
//      */

//     const checkCheckbox =
//         row.querySelector(
//             '.row-sql-constraint[data-constraint="check"]'
//         );

//     const checkInput =
//         row.querySelector(
//             ".constraint-check-expression"
//         );


//     if (
//         checkCheckbox &&
//         checkInput
//     ) {

//         checkInput.style.display =
//             checkCheckbox.checked
//                 ? "block"
//                 : "none";
//     }


//     /*
//      * =====================================================
//      * FOREIGN KEY
//      * =====================================================
//      */

//     const fkCheckbox =
//         row.querySelector(
//             '.row-sql-constraint[data-constraint="foreign_key"]'
//         );

//     const fkTableInput =
//         row.querySelector(
//             ".constraint-reference-table"
//         );

//     const fkColumnInput =
//         row.querySelector(
//             ".constraint-reference-column"
//         );


//     if (
//         fkCheckbox &&
//         fkTableInput &&
//         fkColumnInput
//     ) {

//         const visible =
//             fkCheckbox.checked;


//         fkTableInput.style.display =
//             visible
//                 ? "block"
//                 : "none";


//         fkColumnInput.style.display =
//             visible
//                 ? "block"
//                 : "none";
//     }
// }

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
function formatSqlValue(value, type) {

    const text =
        String(value ?? "").trim();

    /*
     * Empty value
     */
    if (text === "") {
        return "NULL";
    }

    const sqlType =
        String(type ?? "")
            .toLowerCase()
            .trim();

    /*
     * --------------------------------------------------------
     * INTEGER
     * --------------------------------------------------------
     */

    switch (sqlType) {

        case "integer":
        case "int":
        case "bigint":
        case "smallint":
        case "tinyint":

            if (/^-?\d+$/.test(text)) {
                return text;
            }

            throw new Error(
                `Invalid integer value: ${text}`
            );


        /*
         * ----------------------------------------------------
         * DECIMAL / FLOAT / DOUBLE
         * ----------------------------------------------------
         */

        case "decimal":
        case "float":
        case "double":

            if (
                /^-?\d+(?:\.\d+)?$/.test(text)
            ) {
                return text;
            }

            throw new Error(
                `Invalid numeric value: ${text}`
            );


        /*
         * ----------------------------------------------------
         * BOOLEAN
         * ----------------------------------------------------
         */

        case "boolean":
        case "bool":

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
                `Invalid boolean value: ${text}`
            );


        /*
         * ----------------------------------------------------
         * NULL
         * ----------------------------------------------------
         */

        case "null":

            return "NULL";


        /*
         * ----------------------------------------------------
         * STRING / DATE / TIME / DATETIME / etc.
         *
         * Escape single quotes:
         *
         * O'Reilly
         *
         * becomes:
         *
         * 'O''Reilly'
         * ----------------------------------------------------
         */

        default:

            return "'" +
                text.replace(/'/g, "''") +
                "'";
    }
}
/*
 * ============================================================
 * GENERATOR DATA VALIDATION
 * ============================================================
 */

function validateGeneratorData(data) {

    const errors = [];

    const keys = new Set();

    /*
     * --------------------------------------------------------
     * TARGET
     * --------------------------------------------------------
     */

    const target =
        targetType.value;


    /*
     * --------------------------------------------------------
     * BASIC ROW VALIDATION
     * --------------------------------------------------------
     */

    if (!Array.isArray(data)) {

        errors.push(
            "Invalid generator data."
        );

        return errors;
    }


    if (data.length === 0) {

        errors.push(
            "Add at least one key/value row."
        );

        return errors;
    }


    /*
     * --------------------------------------------------------
     * VALIDATE EACH ROW
     * --------------------------------------------------------
     */

    data.forEach(
        (item, index) => {

            const rowNumber =
                index + 1;


            /*
             * ------------------------------------------------
             * KEY
             * ------------------------------------------------
             */

            if (!item.key) {

                errors.push(
                    `Row ${rowNumber}: Key cannot be empty.`
                );

            }


            /*
             * ------------------------------------------------
             * DUPLICATE KEY
             * ------------------------------------------------
             */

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


            /*
             * ------------------------------------------------
             * DATATYPE
             * ------------------------------------------------
             */

            if (!item.type) {

                errors.push(
                    `Row ${rowNumber}: Data type is required.`
                );

            }


            /*
             * ------------------------------------------------
             * SQL-SPECIFIC VALIDATION
             * ------------------------------------------------
             */

            if (target === "sql") {

                const constraints =
                    item.constraints || {};


                /*
                 * --------------------------------------------
                 * AUTO_INCREMENT
                 * --------------------------------------------
                 */

                if (
                    constraints.autoIncrement
                ) {

                    const integerTypes = [
                        "tinyint",
                        "smallint",
                        "mediumint",
                        "int",
                        "integer",
                        "bigint"
                    ];


                    const sqlType =
                        String(
                            item.type || ""
                        )
                        .toLowerCase()
                        .trim();


                    if (
                        !integerTypes.includes(
                            sqlType
                        )
                    ) {

                        errors.push(
                            `Row ${rowNumber}: AUTO_INCREMENT can only be used with an integer datatype.`
                        );

                    }

                }


                /*
                 * --------------------------------------------
                 * FOREIGN KEY
                 * --------------------------------------------
                 */

                if (
                    constraints.foreignKey
                ) {

                    const referencedTable =
                        String(
                            constraints.referencedTable || ""
                        ).trim();


                    const referencedColumn =
                        String(
                            constraints.referencedColumn || ""
                        ).trim();


                    if (
                        referencedTable === ""
                    ) {

                        errors.push(
                            `Row ${rowNumber}: Foreign key requires a referenced table.`
                        );

                    }


                    if (
                        referencedColumn === ""
                    ) {

                        errors.push(
                            `Row ${rowNumber}: Foreign key requires a referenced column.`
                        );

                    }

                }


                /*
                 * --------------------------------------------
                 * DEFAULT
                 * --------------------------------------------
                 */

                if (
                    constraints.default
                ) {

                    const defaultValue =
                        String(
                            constraints.defaultValue ?? ""
                        ).trim();


                    /*
                     * Empty DEFAULT is allowed here.
                     *
                     * generateSql() will convert it
                     * to DEFAULT NULL.
                     *
                     * So do not generate an
                     * unnecessary validation error.
                     */

                    if (
                        defaultValue !== ""
                    ) {

                        try {

                            formatSqlValue(
                                defaultValue,
                                item.type
                            );

                        } catch (error) {

                            errors.push(
                                `Row ${rowNumber}: ${error.message}`
                            );

                        }

                    }

                }


                /*
                 * --------------------------------------------
                 * CHECK
                 * --------------------------------------------
                 */

                if (
                    constraints.check
                ) {

                    const checkExpression =
                        String(
                            constraints.checkExpression || ""
                        ).trim();


                    if (
                        checkExpression === ""
                    ) {

                        errors.push(
                            `Row ${rowNumber}: CHECK constraint requires a condition.`
                        );

                    }

                }


                /*
                 * --------------------------------------------
                 * PRIMARY KEY
                 * --------------------------------------------
                 */

                if (
                    constraints.primaryKey &&
                    !item.key
                ) {

                    errors.push(
                        `Row ${rowNumber}: PRIMARY KEY requires a valid column name.`
                    );

                }

            }

        }
    );


    /*
     * --------------------------------------------------------
     * RETURN ALL ERRORS
     * --------------------------------------------------------
     */

    return errors;
}

function validateSqlItem(
    item,
    rowNumber,
    errors
) {

    const constraints =
        item?.constraints || {};

    const type =
        String(
            item?.type || ""
        )
        .trim()
        .toLowerCase();


    const integerTypes = [
        "int",
        "integer",
        "bigint",
        "smallint",
        "tinyint"
    ];


    const numericTypes = [
        "int",
        "integer",
        "bigint",
        "smallint",
        "tinyint",
        "decimal",
        "float",
        "double"
    ];


    /*
     * ============================================================
     * AUTO_INCREMENT
     * ============================================================
     */

    if (
        constraints.autoIncrement &&
        !integerTypes.includes(type)
    ) {

        errors.push(
            `Row ${rowNumber}: AUTO_INCREMENT requires an integer SQL datatype. Column: ${item.key}`
        );
    }


    if (
        constraints.autoIncrement &&
        !constraints.primaryKey &&
        !constraints.unique
    ) {

        errors.push(
            `Row ${rowNumber}: AUTO_INCREMENT should be combined with PRIMARY KEY or UNIQUE. Column: ${item.key}`
        );
    }


    if (
        constraints.autoIncrement &&
        constraints.default
    ) {

        errors.push(
            `Row ${rowNumber}: AUTO_INCREMENT cannot be combined with DEFAULT. Column: ${item.key}`
        );
    }


    /*
     * ============================================================
     * DEFAULT
     * ============================================================
     */

    if (constraints.default) {

        const defaultValue =
            String(
                constraints.defaultValue ?? ""
            ).trim();


        if (!defaultValue) {

            errors.push(
                `Row ${rowNumber}: DEFAULT requires a value. Column: ${item.key}`
            );

        } else if (
            numericTypes.includes(type)
        ) {

            if (
                !/^-?\d+(?:\.\d+)?$/.test(
                    defaultValue
                )
            ) {

                errors.push(
                    `Row ${rowNumber}: DEFAULT value "${defaultValue}" is not valid for ${type.toUpperCase()}. Column: ${item.key}`
                );
            }

        } else if (
            type === "boolean"
        ) {

            const value =
                defaultValue.toLowerCase();


            if (
                value !== "true" &&
                value !== "false" &&
                value !== "1" &&
                value !== "0"
            ) {

                errors.push(
                    `Row ${rowNumber}: DEFAULT value "${defaultValue}" is not valid for BOOLEAN. Column: ${item.key}`
                );
            }
        }
    }


    /*
     * ============================================================
     * CHECK
     * ============================================================
     */

    if (constraints.check) {

        const expression =
            String(
                constraints.checkExpression ?? ""
            ).trim();


        if (!expression) {

            errors.push(
                `Row ${rowNumber}: CHECK requires a condition. Column: ${item.key}`
            );

        } else {

            /*
             * Unquoted LIKE pattern.
             *
             * name LIKE p%
             *
             * should be:
             *
             * name LIKE 'p%'
             */

            if (
                /\bLIKE\s+[A-Za-z0-9_%.-]*[%_][A-Za-z0-9_%.-]*/i
                    .test(expression)
            ) {

                errors.push(
                    `Row ${rowNumber}: CHECK condition may contain an invalid LIKE expression.\nUse: ${item.key} LIKE 'p%'`
                );
            }


            /*
             * Parentheses
             */

            let balance = 0;


            for (
                let i = 0;
                i < expression.length;
                i++
            ) {

                if (
                    expression[i] === "("
                ) {
                    balance++;
                }

                if (
                    expression[i] === ")"
                ) {
                    balance--;
                }

                if (balance < 0) {
                    break;
                }
            }


            if (balance !== 0) {

                errors.push(
                    `Row ${rowNumber}: CHECK condition has unbalanced parentheses.`
                );
            }


            /*
             * Incomplete operators
             */

            if (
                /\b(LIKE|NOT\s+LIKE|AND|OR|IN|BETWEEN|=|<>|!=|>=|<=|>|<)\s*$/i
                    .test(expression)
            ) {

                errors.push(
                    `Row ${rowNumber}: CHECK condition appears incomplete.`
                );
            }
        }
    }


    /*
     * ============================================================
     * FOREIGN KEY
     * ============================================================
     */

    if (constraints.foreignKey) {

        const referenceTable =
            String(
                constraints.referenceTable ?? ""
            ).trim();


        const referenceColumn =
            String(
                constraints.referenceColumn ?? ""
            ).trim();


        if (!referenceTable) {

            errors.push(
                `Row ${rowNumber}: FOREIGN KEY requires a referenced table. Column: ${item.key}`
            );
        }


        if (!referenceColumn) {

            errors.push(
                `Row ${rowNumber}: FOREIGN KEY requires a referenced column. Column: ${item.key}`
            );
        }
    }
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
function validateSqlData(data) {

    const errors = [];

    if (!Array.isArray(data) || data.length === 0) {
        errors.push("SQL requires at least one field.");
        return errors;
    }

    const keys = new Set();

    /*
     * ============================================================
     * VALID SQL DATATYPES
     * ============================================================
     */

    const validSqlTypes = new Set([
        "varchar",
        "char",
        "text",
        "int",
        "integer",
        "bigint",
        "smallint",
        "tinyint",
        "decimal",
        "float",
        "double",
        "boolean",
        "date",
        "time",
        "datetime",
        "timestamp",
        "json",
        "blob"
    ]);


    /*
     * ============================================================
     * INTEGER TYPES
     * ============================================================
     */

    const integerTypes = new Set([
        "int",
        "integer",
        "bigint",
        "smallint",
        "tinyint"
    ]);


    /*
     * ============================================================
     * NUMERIC TYPES
     * ============================================================
     */

    const numericTypes = new Set([
        "int",
        "integer",
        "bigint",
        "smallint",
        "tinyint",
        "decimal",
        "float",
        "double"
    ]);


    /*
     * ============================================================
     * LOOP THROUGH SQL FIELDS
     * ============================================================
     */

    data.forEach(function (item, index) {

        const rowNumber = index + 1;

        const key =
            String(item.key || "").trim();

        const type =
            String(item.type || "")
                .trim()
                .toLowerCase();

        const constraints =
            item.constraints || {};


        /*
         * --------------------------------------------------------
         * KEY
         * --------------------------------------------------------
         */

        if (key === "") {

            errors.push(
                `Row ${rowNumber}: Column name cannot be empty.`
            );

        } else {

            if (keys.has(key)) {

                errors.push(
                    `Row ${rowNumber}: Duplicate column name "${key}".`
                );

            }

            keys.add(key);


            /*
             * Basic SQL identifier validation.
             *
             * Backticks are added later by generateSql(),
             * so reject control characters/newlines here.
             */

            if (/[\r\n\t]/.test(key)) {

                errors.push(
                    `Row ${rowNumber}: Column name "${key}" contains invalid whitespace.`
                );

            }

        }


        /*
         * --------------------------------------------------------
         * DATATYPE
         * --------------------------------------------------------
         */

        if (!validSqlTypes.has(type)) {

            errors.push(
                `Row ${rowNumber}: Invalid SQL datatype "${item.type}".`
            );

        }


        /*
         * --------------------------------------------------------
         * PRIMARY KEY + NULL
         * --------------------------------------------------------
         */

        if (
            constraints.primaryKey &&
            constraints.notNull
        ) {

            /*
             * This is not technically an error in MySQL,
             * but NOT NULL is redundant with PRIMARY KEY.
             *
             * We therefore don't reject it.
             */

        }


        /*
         * --------------------------------------------------------
         * AUTO_INCREMENT
         * --------------------------------------------------------
         */

        if (constraints.autoIncrement) {

            if (!integerTypes.has(type)) {

                errors.push(
                    `Row ${rowNumber}: AUTO_INCREMENT can only be used with an integer datatype.`
                );

            }


            /*
             * AUTO_INCREMENT normally requires an indexed
             * column in MySQL. PRIMARY KEY or UNIQUE is the
             * usual valid combination.
             */

            if (
                !constraints.primaryKey &&
                !constraints.unique
            ) {

                errors.push(
                    `Row ${rowNumber}: AUTO_INCREMENT should normally be used with PRIMARY KEY or UNIQUE.`
                );

            }


            /*
             * AUTO_INCREMENT + DEFAULT is contradictory.
             */

            if (constraints.default) {

                errors.push(
                    `Row ${rowNumber}: AUTO_INCREMENT cannot be combined with DEFAULT.`
                );

            }

        }


        /*
         * --------------------------------------------------------
         * DEFAULT
         * --------------------------------------------------------
         */

        if (constraints.default) {

            const defaultValue =
                String(
                    constraints.defaultValue ?? ""
                ).trim();


            if (defaultValue === "") {

                errors.push(
                    `Row ${rowNumber}: DEFAULT constraint requires a value.`
                );

            } else {

                /*
                 * Numeric DEFAULT validation
                 */

                if (numericTypes.has(type)) {

                    if (
                        !/^-?\d+(?:\.\d+)?$/.test(
                            defaultValue
                        )
                    ) {

                        errors.push(
                            `Row ${rowNumber}: DEFAULT value "${defaultValue}" is not valid for ${type.toUpperCase()}.`
                        );

                    }

                }


                /*
                 * Boolean DEFAULT validation
                 */

                if (type === "boolean") {

                    const normalized =
                        defaultValue.toLowerCase();

                    if (
                        normalized !== "true" &&
                        normalized !== "false" &&
                        normalized !== "0" &&
                        normalized !== "1"
                    ) {

                        errors.push(
                            `Row ${rowNumber}: DEFAULT value "${defaultValue}" is not valid for BOOLEAN.`
                        );

                    }

                }


                /*
                 * DATE / TIME / DATETIME / TIMESTAMP
                 *
                 * We intentionally allow SQL expressions such as:
                 *
                 * CURRENT_TIMESTAMP
                 * CURRENT_DATE
                 * CURRENT_TIME
                 *
                 */

                if (
                    type === "date" ||
                    type === "time" ||
                    type === "datetime" ||
                    type === "timestamp"
                ) {

                    const upperDefault =
                        defaultValue.toUpperCase();

                    const allowedFunctions = [
                        "CURRENT_DATE",
                        "CURRENT_TIME",
                        "CURRENT_TIMESTAMP",
                        "NOW()"
                    ];

                    const looksLikeSqlFunction =
                        allowedFunctions.includes(
                            upperDefault
                        );

                    /*
                     * Don't reject normal date/time values.
                     * Only reject obviously empty values.
                     */

                    if (
                        defaultValue === "" &&
                        !looksLikeSqlFunction
                    ) {

                        errors.push(
                            `Row ${rowNumber}: Invalid DEFAULT value.`
                        );

                    }

                }

            }

        }


        /*
         * --------------------------------------------------------
         * CHECK
         * --------------------------------------------------------
         */

        // if (constraints.check) {

        //     const checkExpression =
        //         String(
        //             constraints.checkExpression ?? ""
        //         ).trim();


        //     if (checkExpression === "") {

        //         errors.push(
        //             `Row ${rowNumber}: CHECK constraint requires a condition.`
        //         );

        //     } else {

        //         /*
        //          * ------------------------------------------------
        //          * Detect suspicious unquoted LIKE patterns
        //          *
        //          * Example:
        //          *
        //          * name LIKE p%
        //          *
        //          * Correct:
        //          *
        //          * name LIKE 'p%'
        //          * ------------------------------------------------
        //          */

        //         const suspiciousLike =
        //             /\bLIKE\s+[A-Za-z0-9_%.-]*[%_][A-Za-z0-9_%.-]*/i
        //                 .test(
        //                     checkExpression
        //                 );


        //         if (suspiciousLike) {

        //             errors.push(
        //                 `Row ${rowNumber}: CHECK condition may contain an invalid LIKE expression.\n\n` +
        //                 `Use quotes around the pattern, for example:\n` +
        //                 `name LIKE 'p%'`
        //             );

        //         }


        //         /*
        //          * ------------------------------------------------
        //          * Detect unquoted string comparisons
        //          *
        //          * Example:
        //          *
        //          * name = priya
        //          *
        //          * Correct:
        //          *
        //          * name = 'priya'
        //          *
        //          * We intentionally don't reject every identifier
        //          * because SQL expressions can legitimately contain
        //          * column names and functions.
        //          * ------------------------------------------------
        //          */

        //         const suspiciousStringComparison =
        //             /\b(=|<>|!=)\s+[A-Za-z][A-Za-z0-9_-]*$/i
        //                 .test(
        //                     checkExpression
        //                 );


        //         if (
        //             suspiciousStringComparison &&
        //             !/\b(CURRENT_DATE|CURRENT_TIME|CURRENT_TIMESTAMP|TRUE|FALSE|NULL)$/i
        //                 .test(
        //                     checkExpression
        //                 )
        //         ) {

        //             errors.push(
        //                 `Row ${rowNumber}: CHECK condition may contain an unquoted text value.\n\n` +
        //                 `Example:\n` +
        //                 `name = 'priya'`
        //             );

        //         }


        //         /*
        //          * ------------------------------------------------
        //          * Check balanced parentheses
        //          * ------------------------------------------------
        //          */

        //         let parenthesesBalance = 0;

        //         for (
        //             let i = 0;
        //             i < checkExpression.length;
        //             i++
        //         ) {

        //             const char =
        //                 checkExpression[i];

        //             if (char === "(") {
        //                 parenthesesBalance++;
        //             }

        //             if (char === ")") {
        //                 parenthesesBalance--;
        //             }

        //             if (parenthesesBalance < 0) {
        //                 break;
        //             }

        //         }


        //         if (parenthesesBalance !== 0) {

        //             errors.push(
        //                 `Row ${rowNumber}: CHECK condition has unbalanced parentheses.`
        //             );

        //         }


        //         /*
        //          * ------------------------------------------------
        //          * Detect obviously incomplete CHECK expressions
        //          * ------------------------------------------------
        //          */

        //         if (
        //             /\b(LIKE|IN|BETWEEN|=|<>|!=|>=|<=|>|<|AND|OR)\s*$/i
        //                 .test(
        //                     checkExpression
        //                 )
        //         ) {

        //             errors.push(
        //                 `Row ${rowNumber}: CHECK condition appears incomplete.`
        //             );

        //         }

        //     }

        // }


        /*
         * --------------------------------------------------------
         * FOREIGN KEY
         * --------------------------------------------------------
         */

        if (constraints.foreignKey) {

            const referencedTable =
                String(
                    constraints.referencedTable ?? ""
                ).trim();

            const referencedColumn =
                String(
                    constraints.referencedColumn ?? ""
                ).trim();


            if (referencedTable === "") {

                errors.push(
                    `Row ${rowNumber}: FOREIGN KEY requires a referenced table.`
                );

            }


            if (referencedColumn === "") {

                errors.push(
                    `Row ${rowNumber}: FOREIGN KEY requires a referenced column.`
                );

            }


            /*
             * Basic identifier validation for FK references.
             */

            if (
                referencedTable &&
                /[\r\n\t]/.test(
                    referencedTable
                )
            ) {

                errors.push(
                    `Row ${rowNumber}: Referenced table contains invalid whitespace.`
                );

            }


            if (
                referencedColumn &&
                /[\r\n\t]/.test(
                    referencedColumn
                )
            ) {

                errors.push(
                    `Row ${rowNumber}: Referenced column contains invalid whitespace.`
                );

            }

        }


        /*
         * --------------------------------------------------------
         * PRIMARY KEY + DEFAULT NULL
         * --------------------------------------------------------
         */

        if (
            constraints.primaryKey &&
            constraints.default &&
            String(
                constraints.defaultValue ?? ""
            )
                .trim()
                .toUpperCase() === "NULL"
        ) {

            errors.push(
                `Row ${rowNumber}: PRIMARY KEY cannot have DEFAULT NULL.`
            );

        }


        /*
         * --------------------------------------------------------
         * TEXT-LIKE TYPES + AUTO_INCREMENT
         * --------------------------------------------------------
         */

        if (
            constraints.autoIncrement &&
            (
                type === "varchar" ||
                type === "char" ||
                type === "text" ||
                type === "blob"
            )
        ) {

            errors.push(
                `Row ${rowNumber}: AUTO_INCREMENT is not compatible with ${type.toUpperCase()}.`
            );

        }

    });


    /*
     * ============================================================
     * COMBINED SQL VALIDATION
     * ============================================================
     *
     * Return all errors together so handleGenerate()
     * can display them in one alert.
     * ============================================================
     */

    return errors;
}

function handleGenerate() {

    try {

        /*
         * ----------------------------------------------------
         * GET TARGET DIRECTLY FROM EXISTING SELECT
         * ----------------------------------------------------
         */

        const target =
            targetType
                ? String(targetType.value || "")
                    .trim()
                    .toLowerCase()
                : "";


        console.log(
            "GENERATOR TARGET:",
            target
        );


        /*
         * ----------------------------------------------------
         * TARGET REQUIRED
         * ----------------------------------------------------
         */

        if (!target) {

            alert(
                "Please select a generator target."
            );

            return;
        }


        /*
         * ----------------------------------------------------
         * COLLECT DATA
         * ----------------------------------------------------
         */

        const data =
            collectGeneratorData();


        console.log(
            "GENERATOR DATA:",
            data
        );


        /*
         * ----------------------------------------------------
         * VALIDATE
         * ----------------------------------------------------
         */

        const errors =
            validateGeneratorData(
                data
            );


        console.log(
            "VALIDATION ERRORS:",
            errors
        );


        if (
            errors.length > 0
        ) {

            alert(
                errors.join("\n")
            );

            return;
        }


        /*
         * ----------------------------------------------------
         * GENERATE
         * ----------------------------------------------------
         */
        console.log(
    "FINAL GENERATOR DATA:",
    JSON.stringify(data, null, 4)
);

        const output =
            generateByTarget(
                data,
                target
            );


        console.log(
            "GENERATED OUTPUT:",
            output
        );


        /*
         * ----------------------------------------------------
         * DISPLAY OUTPUT
         * ----------------------------------------------------
         */

        if (
            generatedOutput
        ) {

            if (
                "value" in generatedOutput
            ) {

                generatedOutput.value =
                    output;

            } else {

                generatedOutput.textContent =
                    output;
            }

        }


        /*
         * ----------------------------------------------------
         * OPEN OUTPUT TAB
         * ----------------------------------------------------
         */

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