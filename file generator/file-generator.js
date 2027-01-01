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

const targetType =
    document.getElementById(
        "targetType"
    );

window.targetType =
    targetType;

const keyValueTableBody =
    document.getElementById("keyValueTableBody");

const keyValueEmptyState =
    document.getElementById("keyValueEmptyState");

const addRowBtn =
    document.getElementById("addRowBtn");

const addObjectBtn =
    document.getElementById("addObjectBtn");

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


    /* for sql designing ...........*/

/* =========================================================
   SQL DATABASE DESIGNER REFERENCES
   ========================================================= */

const sqlDesigner =
    document.getElementById(
        "sqlDatabaseDesigner"
    );

const sqlTableName =
    document.getElementById(
        "sqlTableName"
    );

    if (sqlTableName) {

    sqlTableName.addEventListener(
        "input",
        function () {

            const table =
                getActiveSqlTable();

            if (!table) {
                return;
            }

            table.name =
                this.value.trim();

            /*
             * Update table cards and
             * relationship selectors.
             */
            renderSqlTables();
            renderSqlRelationships();

        }
    );

}

const sqlColumnsBody =
    document.getElementById(
        "sqlColumnsBody"
    );

const sqlAddColumnBtn =
    document.getElementById(
        "sqlAddColumnBtn"
    );

const sqlRecordsHead =
    document.getElementById(
        "sqlRecordsHead"
    );

const sqlRecordsBody =
    document.getElementById(
        "sqlRecordsBody"
    );

const sqlAddRecordBtn =
    document.getElementById(
        "sqlAddRecordBtn"
    );

const sqlTablesContainer =
    document.getElementById(
        "sqlTablesContainer"
    );

const sqlAddTableBtn =
    document.getElementById(
        "sqlAddTableBtn"
    );

const sqlRelationshipsContainer =
    document.getElementById(
        "sqlRelationshipsContainer"
    );

const sqlAddRelationshipBtn =
    document.getElementById(
        "sqlAddRelationshipBtn"
    );

const generateSqlDesignerBtn =
    document.getElementById(
        "generateSqlDesignerBtn"
    );

if (generateSqlDesignerBtn) {

    generateSqlDesignerBtn.addEventListener(
        "click",
        handleSqlDesignerGenerate
    );
}

/* =========================================================
   SQL DESIGNER STATE
========================================================= */

let sqlDatabase = {

    tables: [],

    relationships: []

};

function updateGeneratorLayoutVisibility() {

    const target =
        window.targetType
            ? String(
                window.targetType.value || ""
            )
                .trim()
                .toLowerCase()
            : "";


    console.log(
        "GENERATOR LAYOUT TARGET:",
        target
    );


    const keyValueTab =
        document.getElementById(
            "key-value-tab"
        );


    const generatorTabs =
        document.querySelector(
            ".generator-tabs"
        );


    const htmlBuilder =
        document.getElementById(
            "visualHtmlCssBuilder"
        );


    /*
     * =========================================
     * HTML
     * =========================================
     */

    if (target === "html") {

        /*
         * Hide Key/Value interface.
         */

        if (keyValueTab) {

            keyValueTab.style.display =
                "none";

        }


        /*
         * Hide Key/Value / Output tabs
         * if you want HTML builder to have
         * its own interface.
         */

        if (generatorTabs) {

            generatorTabs.style.display =
                "none";

        }


        /*
         * Show HTML builder.
         */

        if (htmlBuilder) {

            htmlBuilder.style.display =
                "block";

        }


        /*
         * Initialize HTML builder
         * only now.
         */

        if (
            typeof window.initializeVisualHtmlCssBuilder ===
            "function"
        ) {

            window.initializeVisualHtmlCssBuilder();

        }


        if (
            typeof window.initializeHtmlDesignBuilder ===
            "function"
        ) {

            window.initializeHtmlDesignBuilder();

        }


        return;

    }


    /*
     * =========================================
     * NON-HTML
     * =========================================
     */

    if (keyValueTab) {

        keyValueTab.style.display =
            "block";

    }


    if (generatorTabs) {

        generatorTabs.style.display =
            "";

    }


    if (htmlBuilder) {

        htmlBuilder.style.display =
            "none";

    }

}
/*
 * ============================================================
 * SQL DESIGNER - INSERT GENERATION
 * ============================================================
 */

function generateSqlDesignerInserts(table) {

    if (!table) {
        return "";
    }

    if (
        !Array.isArray(table.columns) ||
        !Array.isArray(table.records)
    ) {
        return "";
    }


    const statements = [];


    /*
     * --------------------------------------------------------
     * PROCESS EVERY RECORD
     * --------------------------------------------------------
     */

    table.records.forEach(
        record => {

            if (!record) {
                return;
            }


            const insertColumns = [];
            const insertValues = [];


            /*
             * ------------------------------------------------
             * PROCESS EVERY COLUMN
             * ------------------------------------------------
             */

            table.columns.forEach(
                column => {

                    if (!column) {
                        return;
                    }


                    const columnName =
                        String(
                            column.name || ""
                        ).trim();


                    /*
                     * Ignore unnamed columns
                     */

                    if (!columnName) {
                        return;
                    }


                    const constraints =
                        column.constraints || {};


                    const rawValue =
                        record[column.id];


                    const value =
                        String(
                            rawValue ?? ""
                        ).trim();


                    /*
                     * =================================================
                     * 1. AUTO_INCREMENT
                     * =================================================
                     *
                     * If the user leaves an AUTO_INCREMENT field
                     * blank, DO NOT put it into INSERT.
                     *
                     * Database will generate the value.
                     *
                     * If user explicitly enters a value, keep it.
                     */

                    if (
                        constraints.autoIncrement &&
                        value === ""
                    ) {

                        return;

                    }


                    /*
                     * =================================================
                     * 2. DEFAULT
                     * =================================================
                     *
                     * If DEFAULT is selected and the user leaves
                     * the field blank, DO NOT insert NULL.
                     *
                     * Omitting the column allows SQL to use:
                     *
                     * DEFAULT 'Gurgaon'
                     *
                     * or whatever default was configured.
                     */

                    if (
                        constraints.default &&
                        value === ""
                    ) {

                        return;

                    }


                    /*
                     * =================================================
                     * 3. NORMAL EMPTY VALUE
                     * =================================================
                     *
                     * No DEFAULT and not AUTO_INCREMENT:
                     *
                     * blank value becomes NULL.
                     */

                    insertColumns.push(
                        escapeSqlIdentifier(
                            columnName
                        )
                    );


                    insertValues.push(
                        formatSqlInsertValue(
                            value,
                            column.type
                        )
                    );

                }
            );


            /*
             * --------------------------------------------------------
             * NO VALUES
             * --------------------------------------------------------
             *
             * If every column was omitted because of:
             *
             * AUTO_INCREMENT
             * DEFAULT
             *
             * then use:
             *
             * INSERT INTO table () VALUES ();
             *
             * This lets MySQL generate all defaults/auto increments.
             */

            if (
                insertColumns.length === 0
            ) {

                statements.push(
                    "INSERT INTO " +
                    escapeSqlIdentifier(
                        table.name
                    ) +
                    "\n() VALUES ();"
                );

                return;
            }


            /*
             * --------------------------------------------------------
             * NORMAL INSERT
             * --------------------------------------------------------
             */

            const sql =
                "INSERT INTO " +
                escapeSqlIdentifier(
                    table.name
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


            statements.push(
                sql
            );

        }
    );


    return statements.join(
        "\n\n"
    );
}

function formatSqlDesignerValue(
    value,
    type
) {

    const text =
        String(
            value ?? ""
        ).trim();


    if (
        text === ""
    ) {
        return "NULL";
    }


    const normalizedType =
        String(
            type || ""
        )
        .trim()
        .toLowerCase();


    /*
     * INTEGER
     */

    if (
        [
            "tinyint",
            "smallint",
            "mediumint",
            "int",
            "integer",
            "bigint"
        ].includes(
            normalizedType
        )
    ) {

        if (
            /^-?\d+$/.test(text)
        ) {

            return text;

        }

        throw new Error(
            `Invalid integer value: ${text}`
        );

    }


    /*
     * DECIMAL / FLOAT / DOUBLE
     */

    if (
        [
            "decimal",
            "float",
            "double"
        ].includes(
            normalizedType
        )
    ) {

        if (
            /^-?\d+(?:\.\d+)?$/.test(
                text
            )
        ) {

            return text;

        }

        throw new Error(
            `Invalid numeric value: ${text}`
        );

    }


    /*
     * BOOLEAN
     */

    if (
        [
            "boolean",
            "bool"
        ].includes(
            normalizedType
        )
    ) {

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

    }


    /*
     * NULL
     */

    if (
        text.toLowerCase() === "null"
    ) {

        return "NULL";

    }


    /*
     * STRING / DATE / TIME / DATETIME /
     * VARCHAR / TEXT / CHAR etc.
     */

    return (
        "'" +
        text.replace(
            /'/g,
            "''"
        ) +
        "'"
    );

}

function getSqlDefaultValue(
    column
) {

    const constraints =
        column.constraints || {};

    if (!constraints.default) {
        return null;
    }

    const value =
        String(
            constraints.defaultValue ?? ""
        ).trim();

    if (!value) {
        return null;
    }

    return formatSqlDesignerValue(
        value,
        column.type
    );
}


function generateSqlDatabase(databaseData) {

    if (
        !databaseData ||
        !Array.isArray(databaseData.tables)
    ) {
        throw new Error(
            "Invalid SQL Designer database data."
        );
    }


    if (
        databaseData.tables.length === 0
    ) {
        throw new Error(
            "At least one SQL table is required."
        );
    }


    const createTableStatements = [];
    const insertStatements = [];


    /*
     * ============================================================
     * CREATE TABLE STATEMENTS
     * ============================================================
     */

    databaseData.tables.forEach(
        table => {

            const tableName =
                String(
                    table.name || ""
                ).trim();


            if (!tableName) {
                throw new Error(
                    "SQL table name cannot be empty."
                );
            }


            if (
                !Array.isArray(
                    table.columns
                ) ||
                table.columns.length === 0
            ) {
                throw new Error(
                    `Table "${tableName}" must contain at least one column.`
                );
            }


            const columnDefinitions = [];
            const foreignKeys = [];


            /*
             * ----------------------------------------------------
             * COLUMNS
             * ----------------------------------------------------
             */

            table.columns.forEach(
                column => {

                    const columnName =
                        String(
                            column.name || ""
                        ).trim();


                    if (!columnName) {
                        throw new Error(
                            `Table "${tableName}": column name cannot be empty.`
                        );
                    }


                    const constraints =
                        column.constraints || {};


                    /*
                     * SQL DATATYPE
                     */

                    const sqlType =
                        getSqlDataType(
                            column.type
                        );


                    let definition =
                        escapeSqlIdentifier(
                            columnName
                        ) +
                        " " +
                        sqlType;


                    /*
                     * ------------------------------------------------
                     * PRIMARY KEY
                     * ------------------------------------------------
                     */

                    if (
                        constraints.primaryKey
                    ) {

                        definition +=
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

                        definition +=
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

                        definition +=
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

                        const autoIncrementTypes = [
                            "tinyint",
                            "smallint",
                            "mediumint",
                            "int",
                            "integer",
                            "bigint"
                        ];


                        const normalizedType =
                            String(
                                column.type || ""
                            )
                            .trim()
                            .toLowerCase();


                        if (
                            !autoIncrementTypes.includes(
                                normalizedType
                            )
                        ) {

                            throw new Error(
                                `Table "${tableName}", column "${columnName}": AUTO_INCREMENT requires an integer datatype.`
                            );

                        }


                        definition +=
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
                                `Table "${tableName}", column "${columnName}": DEFAULT requires a value.`
                            );

                        }


                        definition +=
                            " DEFAULT " +
                            formatSqlDesignerValue(
                                defaultValue,
                                column.type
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
                                constraints.checkExpression ?? ""
                            ).trim();


                        if (
                            checkExpression === ""
                        ) {

                            throw new Error(
                                `Table "${tableName}", column "${columnName}": CHECK requires a condition.`
                            );

                        }


                        definition +=
                            " CHECK (" +
                            checkExpression +
                            ")";

                    }


                    /*
                     * ------------------------------------------------
                     * ADD COLUMN
                     * ------------------------------------------------
                     */

                    columnDefinitions.push(
                        "    " +
                        definition
                    );


                    /*
                     * ------------------------------------------------
                     * FOREIGN KEY
                     * ------------------------------------------------
                     */

                    if (
                        constraints.foreignKey
                    ) {

                        const referencedTable =
                            String(
                                constraints.referencedTable ?? ""
                            ).trim();


                        const referencedColumn =
                            String(
                                constraints.referencedColumn ?? ""
                            ).trim();


                        if (
                            referencedTable === ""
                        ) {

                            throw new Error(
                                `Table "${tableName}", column "${columnName}": FOREIGN KEY requires a reference table.`
                            );

                        }


                        if (
                            referencedColumn === ""
                        ) {

                            throw new Error(
                                `Table "${tableName}", column "${columnName}": FOREIGN KEY requires a reference column.`
                            );

                        }


                        foreignKeys.push(
                            "    FOREIGN KEY (" +
                            escapeSqlIdentifier(
                                columnName
                            ) +
                            ") REFERENCES " +
                            escapeSqlIdentifier(
                                referencedTable
                            ) +
                            " (" +
                            escapeSqlIdentifier(
                                referencedColumn
                            ) +
                            ")"
                        );

                    }

                }
            );


            /*
             * ----------------------------------------------------
             * TABLE-LEVEL RELATIONSHIPS
             * ----------------------------------------------------
             *
             * These come from the SQL Designer's
             * Add Relationship feature.
             */

            const relationships =
                Array.isArray(
                    databaseData.relationships
                )
                    ? databaseData.relationships
                    : [];


            relationships.forEach(
                relationship => {

                    const childTable =
                        String(
                            relationship.childTable || ""
                        ).trim();


                    const childColumn =
                        String(
                            relationship.childColumn || ""
                        ).trim();


                    const parentTable =
                        String(
                            relationship.parentTable || ""
                        ).trim();


                    const parentColumn =
                        String(
                            relationship.parentColumn || ""
                        ).trim();


                    /*
                     * Only add this relationship to
                     * the current table.
                     */

                    if (
                        childTable !== tableName
                    ) {
                        return;
                    }


                    if (
                        !childColumn ||
                        !parentTable ||
                        !parentColumn
                    ) {
                        return;
                    }


                    /*
                     * Avoid duplicating a FK already
                     * created from the column's FK checkbox.
                     */

                    const alreadyExists =
                        foreignKeys.some(
                            fk =>
                                fk.includes(
                                    escapeSqlIdentifier(
                                        childColumn
                                    )
                                ) &&
                                fk.includes(
                                    escapeSqlIdentifier(
                                        parentTable
                                    )
                                ) &&
                                fk.includes(
                                    escapeSqlIdentifier(
                                        parentColumn
                                    )
                                )
                        );


                    if (
                        !alreadyExists
                    ) {

                        foreignKeys.push(
                            "    FOREIGN KEY (" +
                            escapeSqlIdentifier(
                                childColumn
                            ) +
                            ") REFERENCES " +
                            escapeSqlIdentifier(
                                parentTable
                            ) +
                            " (" +
                            escapeSqlIdentifier(
                                parentColumn
                            ) +
                            ")"
                        );

                    }

                }
            );


            /*
             * ----------------------------------------------------
             * COMPLETE CREATE TABLE
             * ----------------------------------------------------
             */

            const definitions = [
                ...columnDefinitions,
                ...foreignKeys
            ];


            createTableStatements.push(
                "CREATE TABLE " +
                escapeSqlIdentifier(
                    tableName
                ) +
                " (\n" +
                definitions.join(
                    ",\n"
                ) +
                "\n);"
            );


           /*
 * ============================================================
 * INSERT RECORDS
 * ============================================================
 */

if (
    Array.isArray(table.records)
) {

    /*
     * --------------------------------------------------------
     * AUTO_INCREMENT COUNTER
     * --------------------------------------------------------
     *
     * This is only for the generated SQL preview.
     *
     * If the user already entered an explicit AUTO_INCREMENT
     * value, we respect it.
     *
     * Otherwise blank IDs become:
     *
     * 1
     * 2
     * 3
     * 4
     * ...
     */

 

    /*
 * --------------------------------------------------------
 * AUTO_INCREMENT STATE
 * --------------------------------------------------------
 */

const autoIncrementCounters = {};
const usedAutoIncrementValues = {};


/*
 * Initialize counters for AUTO_INCREMENT columns
 */

table.columns.forEach(column => {

    const constraints =
        column.constraints || {};

    if (constraints.autoIncrement) {

        autoIncrementCounters[column.id] = 1;

        usedAutoIncrementValues[column.id] =
            new Set();

    }

});


/*
 * --------------------------------------------------------
 * RECORDS
 * --------------------------------------------------------
 */

table.records.forEach(record => {

    const insertColumns = [];
    const insertValues = [];


    table.columns.forEach(column => {

        const columnName =
            String(
                column.name || ""
            ).trim();


        if (!columnName) {
            return;
        }


        const constraints =
            column.constraints || {};


        let rawValue =
            record[
                column.id
            ];


        /*
         * ====================================================
         * AUTO_INCREMENT
         * ====================================================
         */

        if (constraints.autoIncrement) {

            let textValue =
                String(
                    rawValue ?? ""
                ).trim();


            /*
             * Find next available AUTO_INCREMENT value.
             */

            const getNextAutoIncrementValue =
                () => {

                    while (
                        usedAutoIncrementValues[
                            column.id
                        ].has(
                            autoIncrementCounters[
                                column.id
                            ]
                        )
                    ) {

                        autoIncrementCounters[
                            column.id
                        ]++;

                    }


                    const nextValue =
                        autoIncrementCounters[
                            column.id
                        ];


                    usedAutoIncrementValues[
                        column.id
                    ].add(
                        nextValue
                    );


                    autoIncrementCounters[
                        column.id
                    ] = nextValue + 1;


                    return nextValue;
                };


            /*
             * ------------------------------------------------
             * BLANK AUTO_INCREMENT
             * ------------------------------------------------
             */

            if (textValue === "") {

                rawValue =
                    getNextAutoIncrementValue();

            }


            /*
             * ------------------------------------------------
             * EXISTING AUTO_INCREMENT VALUE
             * ------------------------------------------------
             *
             * If the UI accidentally carries the previous
             * generated value into another blank record,
             * don't generate the same ID twice.
             *
             * Example:
             *
             * Record 1 -> 1
             * Record 2 -> 1   <-- duplicate carried value
             *
             * becomes:
             *
             * Record 1 -> 1
             * Record 2 -> 2
             */

            else {

                const numericValue =
                    Number(
                        textValue
                    );


                if (
                    Number.isInteger(
                        numericValue
                    ) &&
                    numericValue > 0
                ) {

                    if (
                        usedAutoIncrementValues[
                            column.id
                        ].has(
                            numericValue
                        )
                    ) {

                        rawValue =
                            getNextAutoIncrementValue();

                    } else {

                        /*
                         * Respect an explicitly supplied
                         * unused AUTO_INCREMENT value.
                         */

                        rawValue =
                            numericValue;


                        usedAutoIncrementValues[
                            column.id
                        ].add(
                            numericValue
                        );


                        /*
                         * Move counter forward.
                         */

                        if (
                            numericValue >=
                            autoIncrementCounters[
                                column.id
                            ]
                        ) {

                            autoIncrementCounters[
                                column.id
                            ] =
                                numericValue + 1;

                        }

                    }

                } else {

                    throw new Error(
                        `Table "${tableName}", column "${columnName}": AUTO_INCREMENT value must be a positive integer or blank.`
                    );

                }

            }

        }


        /*
         * ====================================================
         * BLANK VALUE + DEFAULT
         * ====================================================
         */

        if (
            rawValue === undefined ||
            String(
                rawValue ?? ""
            ).trim() === ""
        ) {

            if (
                constraints.default
            ) {

                const defaultValue =
                    getSqlDefaultValue(
                        column
                    );


                if (
                    defaultValue !== null &&
                    defaultValue !== ""
                ) {

                    insertColumns.push(
                        escapeSqlIdentifier(
                            columnName
                        )
                    );


                    insertValues.push(
                        defaultValue
                    );


                    return;

                }

            }


            /*
             * No DEFAULT:
             * explicit NULL
             */

            insertColumns.push(
                escapeSqlIdentifier(
                    columnName
                )
            );


            insertValues.push(
                "NULL"
            );


            return;

        }


        /*
         * ====================================================
         * NORMAL VALUE
         * ====================================================
         */

        insertColumns.push(
            escapeSqlIdentifier(
                columnName
            )
        );


        insertValues.push(
            formatSqlDesignerValue(
                rawValue,
                column.type
            )
        );

    });


    /*
     * --------------------------------------------------------
     * GENERATE INSERT
     * --------------------------------------------------------
     */

    if (
        insertColumns.length === 0
    ) {
        return;
    }


    insertStatements.push(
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
        ");"
    );

});

    /*
     * --------------------------------------------------------
     * RECORDS
     * --------------------------------------------------------
     */

    // table.records.forEach(
    //     record => {

    //         const insertColumns = [];
    //         const insertValues = [];


    //         table.columns.forEach(
    //             column => {

    //                 const columnName =
    //                     String(
    //                         column.name || ""
    //                     ).trim();


    //                 if (!columnName) {
    //                     return;
    //                 }


    //                 const constraints =
    //                     column.constraints || {};


    //                 let rawValue =
    //                     record[
    //                         column.id
    //                     ];


    //                 /*
    //                  * =================================================
    //                  * AUTO_INCREMENT
    //                  * =================================================
    //                  */

    //                 if (
    //                     constraints.autoIncrement
    //                 ) {

    //                     const textValue =
    //                         String(
    //                             rawValue ?? ""
    //                         ).trim();


    //                     /*
    //                      * User left ID blank.
    //                      *
    //                      * Generate the visible value:
    //                      * 1, 2, 3, ...
    //                      */

    //                     if (
    //                         textValue === ""
    //                     ) {

    //                         rawValue =
    //                             autoIncrementCounters[
    //                                 column.id
    //                             ];


    //                         autoIncrementCounters[
    //                             column.id
    //                         ]++;

    //                     }

    //                 }


    //                 /*
    //                  * =================================================
    //                  * BLANK VALUE + DEFAULT
    //                  * =================================================
    //                  */

    //                 if (
    //                     rawValue === undefined ||
    //                     String(
    //                         rawValue ?? ""
    //                     ).trim() === ""
    //                 ) {

    //                     if (
    //                         constraints.default
    //                     ) {

    //                         const defaultValue =
    //                             getSqlDefaultValue(
    //                                 column
    //                             );


    //                         if (
    //                             defaultValue !== null
    //                         ) {

    //                             /*
    //                              * Put the actual DEFAULT
    //                              * value into the INSERT.
    //                              *
    //                              * Example:
    //                              *
    //                              * location VARCHAR(255)
    //                              * DEFAULT 'gorakhpur'
    //                              *
    //                              * becomes:
    //                              *
    //                              * 'gorakhpur'
    //                              */

    //                             rawValue =
    //                                 defaultValue;

    //                             insertColumns.push(
    //                                 escapeSqlIdentifier(
    //                                     columnName
    //                                 )
    //                             );

    //                             insertValues.push(
    //                                 defaultValue
    //                             );

    //                             return;

    //                         }

    //                     }


    //                     /*
    //                      * No DEFAULT.
    //                      *
    //                      * Explicit NULL.
    //                      */

    //                     insertColumns.push(
    //                         escapeSqlIdentifier(
    //                             columnName
    //                         )
    //                     );

    //                     insertValues.push(
    //                         "NULL"
    //                     );

    //                     return;

    //                 }


    //                 /*
    //                  * =================================================
    //                  * NORMAL VALUE
    //                  * =================================================
    //                  */

    //                 insertColumns.push(
    //                     escapeSqlIdentifier(
    //                         columnName
    //                     )
    //                 );


    //                 /*
    //                  * AUTO_INCREMENT generated value is
    //                  * already numeric, so formatter will
    //                  * correctly return:
    //                  *
    //                  * 1
    //                  * 2
    //                  * 3
    //                  */

    //                 insertValues.push(
    //                     formatSqlDesignerValue(
    //                         rawValue,
    //                         column.type
    //                     )
    //                 );

    //             }
    //         );


    //         /*
    //          * --------------------------------------------------------
    //          * GENERATE INSERT
    //          * --------------------------------------------------------
    //          */

    //         if (
    //             insertColumns.length === 0
    //         ) {
    //             return;
    //         }


    //         insertStatements.push(
    //             "INSERT INTO " +
    //             escapeSqlIdentifier(
    //                 tableName
    //             ) +
    //             "\n(" +
    //             insertColumns.join(
    //                 ", "
    //             ) +
    //             ")\nVALUES\n(" +
    //             insertValues.join(
    //                 ", "
    //             ) +
    //             ");"
    //         );

    //     }
    // );

}

        }
    );


    /*
     * ============================================================
     * FINAL SQL
     * ============================================================
     */

    return [
        ...createTableStatements,
        ...insertStatements
    ].join(
        "\n\n"
    );

}

function handleSqlDesignerGenerate() {

    try {

    


        /*
         * -----------------------------------------------------
         * COLLECT SQL DESIGNER DATA
         * -----------------------------------------------------
         */

        const databaseData =
            collectSqlDatabaseDesignerData();


        console.log(
            "SQL DESIGNER DATA:",
            databaseData
        );


        /*
         * -----------------------------------------------------
         * VALIDATE SQL DESIGNER DATA
         * -----------------------------------------------------
         */

        const errors =
            validateSqlDatabaseDesignerData(
                databaseData
            );


        console.log(
            "SQL DESIGNER VALIDATION ERRORS:",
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
         * -----------------------------------------------------
         * GENERATE SQL
         * -----------------------------------------------------
         */

        const sql =
            generateSqlDatabase(
                databaseData
            );


        console.log(
            "SQL DESIGNER GENERATED SQL:",
            sql
        );


        /*
         * -----------------------------------------------------
         * DISPLAY OUTPUT
         * -----------------------------------------------------
         */

        if (
            generatedOutput
        ) {

            if (
                "value" in generatedOutput
            ) {

                generatedOutput.value =
                    sql;

            } else {

                generatedOutput.textContent =
                    sql;

            }

        }


        /*
         * -----------------------------------------------------
         * OPEN OUTPUT TAB
         * -----------------------------------------------------
         */

        activateTab(
            "output-tab"
        );


    } catch (error) {

        console.error(
            "SQL Designer generation failed:",
            error
        );


        alert(
            error.message ||
            "SQL Designer generation failed."
        );

    }

}
function validateSqlDatabaseDesignerData(databaseData) {

    const errors = [];

    /*
     * =====================================================
     * BASIC DATABASE DATA
     * =====================================================
     */

    if (!databaseData) {
        errors.push("SQL Designer data is missing.");
        return errors;
    }

    if (!Array.isArray(databaseData.tables)) {
        errors.push("SQL Designer tables data is invalid.");
        return errors;
    }

    if (databaseData.tables.length === 0) {
        errors.push("At least one SQL table is required.");
        return errors;
    }


    /*
     * =====================================================
     * VALIDATE TABLES
     * =====================================================
     */

    databaseData.tables.forEach(
        (table, tableIndex) => {

            const tableNumber =
                tableIndex + 1;


            /*
             * -------------------------------------------------
             * TABLE NAME
             * -------------------------------------------------
             */

            const tableName =
                String(
                    table?.name ?? ""
                ).trim();


            if (!tableName) {

                errors.push(
                    `Table ${tableNumber}: table name cannot be empty.`
                );

            }


            /*
             * -------------------------------------------------
             * COLUMNS
             * -------------------------------------------------
             */

            if (
                !Array.isArray(
                    table?.columns
                )
            ) {

                errors.push(
                    `Table ${tableNumber}: columns data is invalid.`
                );

                return;
            }


            if (
                table.columns.length === 0
            ) {

                errors.push(
                    `Table ${tableNumber}: at least one column is required.`
                );

                return;
            }


            /*
             * -------------------------------------------------
             * COLUMN VALIDATION
             * -------------------------------------------------
             */

            const columnNames =
                new Set();


            table.columns.forEach(
                (column, columnIndex) => {

                    const columnNumber =
                        columnIndex + 1;


                    const columnName =
                        String(
                            column?.name ?? ""
                        ).trim();


                    const dataType =
                        String(
                            column?.type ?? ""
                        ).trim();


                    /*
                     * COLUMN NAME
                     */

                    if (!columnName) {

                        errors.push(
                            `Table ${tableNumber}, Column ${columnNumber}: column name cannot be empty.`
                        );

                    } else {

                        const normalizedName =
                            columnName.toLowerCase();


                        if (
                            columnNames.has(
                                normalizedName
                            )
                        ) {

                            errors.push(
                                `Table ${tableNumber}: duplicate column name "${columnName}".`
                            );

                        }


                        columnNames.add(
                            normalizedName
                        );
                    }


                    /*
                     * DATA TYPE
                     */

                    if (!dataType) {

                        errors.push(
                            `Table ${tableNumber}, Column ${columnNumber}: data type is required.`
                        );

                    }


                    /*
                     * CONSTRAINTS
                     */

                    const constraints =
                        column?.constraints || {};


                    /*
                     * PRIMARY KEY
                     */

                    if (
                        constraints.primaryKey === true ||
                        constraints.primary_key === true
                    ) {

                        // No additional input required.
                    }


                    /*
                     * DEFAULT
                     */

                    if (
                        constraints.default === true
                    ) {

                        const defaultValue =
                            String(
                                constraints.defaultValue ?? ""
                            ).trim();


                        if (
                            defaultValue === ""
                        ) {

                            errors.push(
                                `Table ${tableNumber}, Column "${columnName}": DEFAULT requires a value.`
                            );

                        }

                    }


                    /*
                     * CHECK
                     */

                    if (
                        constraints.check === true
                    ) {

                        const checkExpression =
                            String(
                                constraints.checkExpression ?? ""
                            ).trim();


                        if (
                            checkExpression === ""
                        ) {

                            errors.push(
                                `Table ${tableNumber}, Column "${columnName}": CHECK requires a condition.`
                            );

                        } else {

                            /*
                             * Balanced parentheses
                             */

                            let balance = 0;


                            for (
                                let i = 0;
                                i < checkExpression.length;
                                i++
                            ) {

                                if (
                                    checkExpression[i] === "("
                                ) {
                                    balance++;
                                }


                                if (
                                    checkExpression[i] === ")"
                                ) {
                                    balance--;
                                }


                                if (
                                    balance < 0
                                ) {
                                    break;
                                }

                            }


                            if (
                                balance !== 0
                            ) {

                                errors.push(
                                    `Table ${tableNumber}, Column "${columnName}": CHECK condition has unbalanced parentheses.`
                                );

                            }


                            /*
                             * Incomplete operators
                             */

                            if (
                                /\b(LIKE|NOT\s+LIKE|AND|OR|IN|BETWEEN|=|<>|!=|>=|<=|>|<)\s*$/i
                                    .test(
                                        checkExpression
                                    )
                            ) {

                                errors.push(
                                    `Table ${tableNumber}, Column "${columnName}": CHECK condition appears incomplete.`
                                );

                            }

                        }

                    }


                    /*
                     * FOREIGN KEY
                     */

                    if (
                        constraints.foreignKey === true ||
                        constraints.foreign_key === true
                    ) {

                        const referencedTable =
                            String(
                                constraints.referencedTable ??
                                constraints.referenceTable ??
                                ""
                            ).trim();


                        const referencedColumn =
                            String(
                                constraints.referencedColumn ??
                                constraints.referenceColumn ??
                                ""
                            ).trim();


                        if (
                            referencedTable === ""
                        ) {

                            errors.push(
                                `Table ${tableNumber}, Column "${columnName}": FOREIGN KEY requires a reference table.`
                            );

                        }


                        if (
                            referencedColumn === ""
                        ) {

                            errors.push(
                                `Table ${tableNumber}, Column "${columnName}": FOREIGN KEY requires a reference column.`
                            );

                        }

                    }

                }
            );


            /*
             * -------------------------------------------------
             * RECORDS
             * -------------------------------------------------
             */

            if (
                table.records !== undefined &&
                !Array.isArray(table.records)
            ) {

                errors.push(
                    `Table ${tableNumber}: records data is invalid.`
                );

            }

        }
    );


    /*
     * =====================================================
     * RELATIONSHIPS
     * =====================================================
     */

    if (
        databaseData.relationships !== undefined &&
        !Array.isArray(
            databaseData.relationships
        )
    ) {

        errors.push(
            "SQL Designer relationships data is invalid."
        );

    }


    return errors;
}

function updateGeneratorLayout() {

    if (!targetType) {
        return;
    }


    const target =
        String(
            targetType.value || ""
        )
        .trim()
        .toLowerCase();


    const isSql =
        target === "sql";


    /*
     * =====================================================
     * SQL DESIGNER
     * =====================================================
     */

    const sqlDesigner =
        document.getElementById(
            "sqlDatabaseDesigner"
        );


    if (sqlDesigner) {

        sqlDesigner.style.display =
            isSql
                ? "block"
                : "none";

    }


    /*
     * =====================================================
     * OLD KEY/VALUE CONTENT
     *
     * IMPORTANT:
     * Do NOT hide #key-value-tab itself if SQL Designer
     * is inside it.
     * =====================================================
     */

    const keyValueToolbar =
        document.querySelector(
            ".key-value-toolbar"
        );

    const keyValueTableWrapper =
        document.querySelector(
            ".key-value-table-wrapper"
        );

    const keyValueEmptyState =
        document.getElementById(
            "keyValueEmptyState"
        );

    const generatorActions =
        document.querySelector(
            ".generator-actions"
        );


    if (keyValueToolbar) {

        keyValueToolbar.style.display =
            isSql
                ? "none"
                : "";

    }


    if (keyValueTableWrapper) {

        keyValueTableWrapper.style.display =
            isSql
                ? "none"
                : "";

    }


    if (keyValueEmptyState) {

        keyValueEmptyState.style.display =
            isSql
                ? "none"
                : "";

    }


    if (generatorActions) {

        generatorActions.style.display =
            isSql
                ? "none"
                : "";

    }


    /*
     * =====================================================
     * OLD KEY/VALUE TAB BUTTON
     * =====================================================
     *
     * If SQL has its own designer inside the same tab,
     * we can keep the Key/Value tab itself.
     */

    const keyValueTabButton =
        document.querySelector(
            '.generator-tab[data-tab="key-value-tab"]'
        );


    if (keyValueTabButton) {

        keyValueTabButton.style.display =
            "";

    }


    /*
     * =====================================================
     * OLD GENERATE BUTTON
     * =====================================================
     */

    const oldGenerateButton =
        document.getElementById(
            "generateBtn"
        );


    if (oldGenerateButton) {

        oldGenerateButton.style.display =
            isSql
                ? "none"
                : "";

    }


    /*
     * =====================================================
     * SQL GENERATE BUTTON
     * =====================================================
     */

    const sqlGenerateButton =
        document.getElementById(
            "generateSqlDesignerBtn"
        );


    if (sqlGenerateButton) {

        sqlGenerateButton.style.display =
            isSql
                ? "inline-block"
                : "none";

    }


    /*
     * =====================================================
     * SQL INITIALIZATION
     * =====================================================
     */

    if (isSql) {

        if (
            typeof initializeSqlDatabaseDesigner ===
            "function"
        ) {

            initializeSqlDatabaseDesigner();

        } else {

            console.error(
                "initializeSqlDatabaseDesigner() is not defined."
            );

        }

    }

}

function collectSqlDatabaseDesignerData() {

   
    if (
        !sqlDatabase ||
        !Array.isArray(sqlDatabase.tables)
    ) {
        return {
            tables: [],
            relationships: []
        };
    }


    /*
     * ---------------------------------------------------------
     * COPY TABLE DATA
     * ---------------------------------------------------------
     */

    const tables =
        sqlDatabase.tables.map(
            table => {

                return {

                    id:
                        table.id || "",

                    name:
                        String(
                            table.name || ""
                        ).trim(),

                    columns:
                        Array.isArray(
                            table.columns
                        )
                            ? table.columns.map(
                                column => {

                                    const constraints =
                                        column.constraints || {};

                                    return {

                                        id:
                                            column.id || "",

                                        name:
                                            String(
                                                column.name || ""
                                            ).trim(),

                                        type:
                                            column.type ||
                                            "varchar",

                                        constraints: {

                                            primaryKey:
                                                Boolean(
                                                    constraints.primaryKey
                                                ),

                                            foreignKey:
                                                Boolean(
                                                    constraints.foreignKey
                                                ),

                                            unique:
                                                Boolean(
                                                    constraints.unique
                                                ),

                                            notNull:
                                                Boolean(
                                                    constraints.notNull
                                                ),

                                            autoIncrement:
                                                Boolean(
                                                    constraints.autoIncrement
                                                ),

                                            default:
                                                Boolean(
                                                    constraints.default
                                                ),

                                            defaultValue:
                                                String(
                                                    constraints.defaultValue ??
                                                    ""
                                                ).trim(),

                                            check:
                                                Boolean(
                                                    constraints.check
                                                ),

                                            checkExpression:
                                                String(
                                                    constraints.checkExpression ??
                                                    ""
                                                ).trim(),

                                            referencedTable:
                                                String(
                                                    constraints.referencedTable ??
                                                    ""
                                                ).trim(),

                                            referencedColumn:
                                                String(
                                                    constraints.referencedColumn ??
                                                    ""
                                                ).trim()
                                        }
                                    };

                                }
                            )
                            : [],


                    records:
                        Array.isArray(
                            table.records
                        )
                            ? table.records.map(
                                record => {

                                    const copiedRecord = {};

                                    if (
                                        record &&
                                        typeof record === "object"
                                    ) {

                                        Object.keys(
                                            record
                                        ).forEach(
                                            key => {

                                                copiedRecord[key] =
                                                    record[key] ?? "";

                                            }
                                        );

                                    }

                                    return copiedRecord;

                                }
                            )
                            : []
                };

            }
        );


    /*
     * ---------------------------------------------------------
     * RELATIONSHIPS
     * ---------------------------------------------------------
     */

    const relationships =
        Array.isArray(
            sqlDatabase.relationships
        )
            ? sqlDatabase.relationships.map(
                relationship => {

                    return {

                        childTable:
                            String(
                                relationship.childTable ||
                                ""
                            ).trim(),

                        childColumn:
                            String(
                                relationship.childColumn ||
                                ""
                            ).trim(),

                        parentTable:
                            String(
                                relationship.parentTable ||
                                ""
                            ).trim(),

                        parentColumn:
                            String(
                                relationship.parentColumn ||
                                ""
                            ).trim()
                    };

                }
            )
            : [];


    /*
     * ---------------------------------------------------------
     * RETURN
     * ---------------------------------------------------------
     */

    return {

        tables,
        relationships

    };
}
/* =========================================================
   CREATE EMPTY SQL TABLE
========================================================= */

function createSqlTable(
    tableName = ""
) {

    return {

        id:
            "table_" +
            Date.now() +
            "_" +
            Math.random()
                .toString(36)
                .substring(2, 8),

        name:
            tableName,

        columns: [],

        records: []

    };

}

function initializeSqlDatabaseDesigner() {

    /*
     * ---------------------------------------------------------
     * CREATE INITIAL DATABASE STATE
     * ---------------------------------------------------------
     */

    if (
        !sqlDatabase ||
        !Array.isArray(sqlDatabase.tables)
    ) {
        sqlDatabase = {
            tables: [],
            relationships: []
        };
    }


    if (
        !Array.isArray(sqlDatabase.relationships)
    ) {
        sqlDatabase.relationships = [];
    }


    /*
     * ---------------------------------------------------------
     * CREATE FIRST TABLE
     * ---------------------------------------------------------
     *
     * Only create it if no table exists.
     */

    if (
        sqlDatabase.tables.length === 0
    ) {

        const table =
            createSqlTable(
                "generated_table"
            );


        /*
         * Add a couple of initial columns
         * so the designer is immediately visible.
         */

        table.columns.push({

            id:
                "column_" +
                Date.now() +
                "_1",

            name:
                "id",

            type:
                "int",

            constraints: {

                primaryKey: true,
                foreignKey: false,
                unique: false,
                notNull: true,
                autoIncrement: true,
                default: false,
                check: false,

                defaultValue: "",
                checkExpression: "",
                referencedTable: "",
                referencedColumn: ""

            }

        });


        table.columns.push({

            id:
                "column_" +
                Date.now() +
                "_2",

            name:
                "name",

            type:
                "varchar",

            constraints: {

                primaryKey: false,
                foreignKey: false,
                unique: false,
                notNull: false,
                autoIncrement: false,
                default: false,
                check: false,

                defaultValue: "",
                checkExpression: "",
                referencedTable: "",
                referencedColumn: ""

            }

        });


        /*
         * Start with one empty record.
         */

        table.records.push({});


        sqlDatabase.tables.push(
            table
        );

    }


    /*
     * ---------------------------------------------------------
     * MAKE SURE ACTIVE TABLE EXISTS
     * ---------------------------------------------------------
     */

    if (
        !sqlDatabase.activeTableId &&
        sqlDatabase.tables.length > 0
    ) {

        sqlDatabase.activeTableId =
            sqlDatabase.tables[0].id;

    }


    /*
     * ---------------------------------------------------------
     * RENDER DESIGNER
     * ---------------------------------------------------------
     */

    renderSqlDesigner();

}
/* =========================================================
   GET ACTIVE TABLE
========================================================= */


function getActiveSqlTable() {

    if (
        !sqlDatabase ||
        !Array.isArray(sqlDatabase.tables)
    ) {
        return null;
    }


    if (
        !sqlDatabase.activeTableId &&
        sqlDatabase.tables.length > 0
    ) {

        sqlDatabase.activeTableId =
            sqlDatabase.tables[0].id;

    }


    return sqlDatabase.tables.find(
        table =>
            table.id ===
            sqlDatabase.activeTableId
    ) || null;

}


/* =========================================================
   ENSURE FIRST TABLE
========================================================= */

function ensureSqlTable() {

    if (
        sqlDatabase.tables.length === 0
    ) {

        sqlDatabase.tables.push(
            createSqlTable(
                sqlTableName.value.trim() ||
                "generated_table"
            )
        );

    }

    return getActiveSqlTable();

}


/* =========================================================
   SHOW / HIDE SQL DESIGNER
========================================================= */



/* =========================================================
   CREATE SQL COLUMN
========================================================= */

function createSqlColumn() {

    return {

        id:
            "column_" +
            Date.now() +
            "_" +
            Math.random()
                .toString(36)
                .substring(2, 8),

        name: "",

        type: "varchar",

        constraints: {

            primaryKey: false,

            foreignKey: false,

            unique: false,

            notNull: false,

            autoIncrement: false,

            default: false,

            defaultValue: "",

            check: false,

            checkExpression: "",

            referencedTable: "",

            referencedColumn: ""

        }

    };

}


/* =========================================================
   ADD SQL COLUMN
========================================================= */

function addSqlColumn() {

    const table =
        ensureSqlTable();

    table.columns.push(
        createSqlColumn()
    );

    renderSqlDesigner();

}


/* =========================================================
   ADD SQL RECORD
========================================================= */

function addSqlRecord() {

    const table =
        ensureSqlTable();

    const record = {};

    table.columns.forEach(
        column => {

            record[column.id] = "";

        }
    );

    table.records.push(
        record
    );

    renderSqlDesigner();

}


/* =========================================================
   ADD SQL TABLE
========================================================= */

function addSqlTable() {

    /*
     * Ask user for the new table name
     */
    const tableName =
        window.prompt(
            "Enter table name:",
            "table_" +
            (sqlDatabase.tables.length + 1)
        );


    /*
     * User cancelled
     */
    if (tableName === null) {
        return;
    }


    const cleanName =
        tableName.trim();


    /*
     * Empty name
     */
    if (!cleanName) {

        alert(
            "Table name cannot be empty."
        );

        return;
    }


    /*
     * Check duplicate table names
     */
    const duplicate =
        sqlDatabase.tables.some(
            table =>
                String(table.name || "")
                    .trim()
                    .toLowerCase() ===
                cleanName.toLowerCase()
        );


    if (duplicate) {

        alert(
            `Table "${cleanName}" already exists.`
        );

        return;
    }


    /*
     * Create new table
     */
    const table =
        createSqlTable(
            cleanName
        );


    /*
     * Give the new table one
     * initial column so it is
     * immediately editable.
     */
    table.columns.push(
        createSqlColumn()
    );


    /*
     * Give it one empty record.
     */
    table.records.push({});


    /*
     * Add table
     */
    sqlDatabase.tables.push(
        table
    );


    /*
     * IMPORTANT:
     * Make the newly created table
     * the active table.
     */
    sqlDatabase.activeTableId =
        table.id;


    /*
     * Render the new table.
     */
    renderSqlDesigner();
}

function addSqlRelationship() {

    /*
     * Need at least two tables
     */
    if (
        !sqlDatabase ||
        !Array.isArray(sqlDatabase.tables) ||
        sqlDatabase.tables.length < 2
    ) {

        alert(
            "Add at least two tables before creating a relationship."
        );

        return;
    }


    /*
     * Create relationship object
     */
    const relationship = {

        id:
            "relationship_" +
            Date.now() +
            "_" +
            Math.random()
                .toString(36)
                .substring(2, 8),

        childTable: "",
        childColumn: "",

        parentTable: "",
        parentColumn: "",

        relationshipType:
            "one-to-many"

    };


    sqlDatabase.relationships.push(
        relationship
    );


    /*
     * Render relationship editor
     */
    renderSqlRelationships();
}
/* =========================================================
   DELETE SQL COLUMN
========================================================= */

function deleteSqlColumn(
    columnId
) {

    const table =
        getActiveSqlTable();

    if (!table) {
        return;
    }

    table.columns =
        table.columns.filter(
            column =>
                column.id !== columnId
        );


    table.records.forEach(
        record => {

            delete record[columnId];

        }
    );


    renderSqlDesigner();

}


/* =========================================================
   DELETE SQL RECORD
========================================================= */

function deleteSqlRecord(
    recordIndex
) {

    const table =
        getActiveSqlTable();

    if (!table) {
        return;
    }

    table.records.splice(
        recordIndex,
        1
    );

    renderSqlDesigner();

}


/* =========================================================
   RENDER SQL DESIGNER
========================================================= */

function renderSqlDesigner() {

    const table =
        getActiveSqlTable();

    if (!table) {
        return;
    }


    /*
     * -----------------------------------------------------
     * TABLE NAME
     * -----------------------------------------------------
     */

    sqlTableName.value =
        table.name;


    /*
     * -----------------------------------------------------
     * COLUMNS
     * -----------------------------------------------------
     */

    renderSqlColumns(table);


    /*
     * -----------------------------------------------------
     * RECORDS
     * -----------------------------------------------------
     */

    renderSqlRecords(table);


    /*
     * -----------------------------------------------------
     * OTHER TABLES
     * -----------------------------------------------------
     */

    renderSqlTables();


    /*
     * -----------------------------------------------------
     * RELATIONSHIPS
     * -----------------------------------------------------
     */

    renderSqlRelationships();

}


/* =========================================================
   RENDER SQL COLUMNS
========================================================= */

function renderSqlColumns(
    table
) {

    sqlColumnsBody.innerHTML = "";


    table.columns.forEach(
        column => {

            const row =
                document.createElement(
                    "tr"
                );


            /*
             * COLUMN NAME
             */

            const nameCell =
                document.createElement(
                    "td"
                );

            const nameInput =
                document.createElement(
                    "input"
                );

            nameInput.type =
                "text";

            nameInput.className =
                "sql-column-name";

            nameInput.placeholder =
                "Column name";

            nameInput.value =
                column.name;

            nameInput.addEventListener(
                "input",
                function () {

                    column.name =
                        this.value.trim();

                          updateNonSqlTablePreview();

                }
            );

            nameCell.appendChild(
                nameInput
            );


            /*
             * DATA TYPE
             */

            const typeCell =
                document.createElement(
                    "td"
                );

            const typeSelect =
                document.createElement(
                    "select"
                );

            typeSelect.className =
                "sql-column-type";


            const sqlTypes = [
                ["varchar", "VARCHAR(255)"],
                ["char", "CHAR(1)"],
                ["text", "TEXT"],
                ["tinyint", "TINYINT"],
                ["smallint", "SMALLINT"],
                ["int", "INT"],
                ["bigint", "BIGINT"],
                ["decimal", "DECIMAL(10,2)"],
                ["float", "FLOAT"],
                ["double", "DOUBLE"],
                ["boolean", "BOOLEAN"],
                ["date", "DATE"],
                ["time", "TIME"],
                ["datetime", "DATETIME"],
                ["timestamp", "TIMESTAMP"],
                ["json", "JSON"],
                ["blob", "BLOB"]
            ];


            sqlTypes.forEach(
                type => {

                    const option =
                        document.createElement(
                            "option"
                        );

                    option.value =
                        type[0];

                    option.textContent =
                        type[1];

                    typeSelect.appendChild(
                        option
                    );

                }
            );


            typeSelect.value =
                column.type;


            typeSelect.addEventListener(
                "change",
                function () {

                    column.type =
                        this.value;

                }
            );


            typeCell.appendChild(
                typeSelect
            );


            /*
             * CONSTRAINTS
             */

            const constraintCell =
                document.createElement(
                    "td"
                );

            constraintCell.className =
                "sql-designer-constraints";


            const constraints =
                [
                    [
                        "primaryKey",
                        "PK"
                    ],
                    [
                        "foreignKey",
                        "FK"
                    ],
                    [
                        "unique",
                        "UNIQUE"
                    ],
                    [
                        "notNull",
                        "NOT NULL"
                    ],
                    [
                        "autoIncrement",
                        "AUTO_INCREMENT"
                    ],
                    [
                        "default",
                        "DEFAULT"
                    ],
                    [
                        "check",
                        "CHECK"
                    ]
                ];


            constraints.forEach(
                constraint => {

                    const label =
                        document.createElement(
                            "label"
                        );

                    const checkbox =
                        document.createElement(
                            "input"
                        );

                    checkbox.type =
                        "checkbox";

                    checkbox.checked =
                        Boolean(
                            column
                                .constraints[
                                    constraint[0]
                                ]
                        );


                    checkbox.addEventListener(
                        "change",
                        function () {

                            column
                                .constraints[
                                    constraint[0]
                                ] =
                                this.checked;

                            renderSqlDesigner();

                        }
                    );


                    label.appendChild(
                        checkbox
                    );

                    label.appendChild(
                        document.createTextNode(
                            " " +
                            constraint[1]
                        )
                    );

                    constraintCell.appendChild(
                        label
                    );

                }
            );


            /*
             * EXTRA CONSTRAINT INPUTS
             */

            if (
                column.constraints.default
            ) {

                const defaultInput =
                    document.createElement(
                        "input"
                    );

                defaultInput.type =
                    "text";

                defaultInput.className =
                    "sql-default-value";

                defaultInput.placeholder =
                    "Default value";

                defaultInput.value =
                    column
                        .constraints
                        .defaultValue || "";

                defaultInput.addEventListener(
                    "input",
                    function () {

                        column
                            .constraints
                            .defaultValue =
                            this.value;

                    }
                );

                constraintCell.appendChild(
                    defaultInput
                );

            }


            if (
                column.constraints.check
            ) {

                const checkInput =
                    document.createElement(
                        "input"
                    );

                checkInput.type =
                    "text";

                checkInput.className =
                    "sql-check-value";

                checkInput.placeholder =
                    "CHECK condition, e.g. age >= 18";

                checkInput.value =
                    column
                        .constraints
                        .checkExpression || "";

                checkInput.addEventListener(
                    "input",
                    function () {

                        column
                            .constraints
                            .checkExpression =
                            this.value;

                    }
                );

                constraintCell.appendChild(
                    checkInput
                );

            }


            /*
             * FK REFERENCE
             */

            if (
                column.constraints.foreignKey
            ) {

                const referenceTable =
                    document.createElement(
                        "input"
                    );

                referenceTable.type =
                    "text";

                referenceTable.className =
                    "sql-fk-reference-table";

                referenceTable.placeholder =
                    "Referenced table";

                referenceTable.value =
                    column
                        .constraints
                        .referencedTable || "";

                referenceTable.addEventListener(
                    "input",
                    function () {

                        column
                            .constraints
                            .referencedTable =
                            this.value.trim();

                    }
                );


                const referenceColumn =
                    document.createElement(
                        "input"
                    );

                referenceColumn.type =
                    "text";

                referenceColumn.className =
                    "sql-fk-reference-column";

                referenceColumn.placeholder =
                    "Referenced column";

                referenceColumn.value =
                    column
                        .constraints
                        .referencedColumn || "";

                referenceColumn.addEventListener(
                    "input",
                    function () {

                        column
                            .constraints
                            .referencedColumn =
                            this.value.trim();

                    }
                );


                constraintCell.appendChild(
                    referenceTable
                );

                constraintCell.appendChild(
                    referenceColumn
                );

            }


            /*
             * DELETE
             */

            const actionCell =
                document.createElement(
                    "td"
                );

            const deleteButton =
                document.createElement(
                    "button"
                );

            deleteButton.type =
                "button";

            deleteButton.textContent =
                "Delete";

            deleteButton.className =
                "delete-row-btn";

            deleteButton.addEventListener(
                "click",
                function () {

                    deleteSqlColumn(
                        column.id
                    );

                }
            );


            actionCell.appendChild(
                deleteButton
            );


            /*
             * APPEND
             */

            row.appendChild(
                nameCell
            );

            row.appendChild(
                typeCell
            );

            row.appendChild(
                constraintCell
            );

            row.appendChild(
                actionCell
            );


            sqlColumnsBody.appendChild(
                row
            );

        }
    );

}


/* =========================================================
   RENDER SQL RECORDS
========================================================= */

function renderSqlRecords(
    table
) {

    sqlRecordsHead.innerHTML = "";
    sqlRecordsBody.innerHTML = "";


    if (
        table.columns.length === 0
    ) {
        return;
    }


    const headerRow =
        document.createElement(
            "tr"
        );


    table.columns.forEach(
        column => {

            const th =
                document.createElement(
                    "th"
                );

            th.textContent =
                column.name ||
                "Column";

            headerRow.appendChild(
                th
            );

        }
    );


    const actionHeader =
        document.createElement(
            "th"
        );

    actionHeader.textContent =
        "Action";

    headerRow.appendChild(
        actionHeader
    );

    sqlRecordsHead.appendChild(
        headerRow
    );


    table.records.forEach(
        (
            record,
            recordIndex
        ) => {

            const row =
                document.createElement(
                    "tr"
                );


            table.columns.forEach(
                column => {

                    const cell =
                        document.createElement(
                            "td"
                        );

                    const input =
                        document.createElement(
                            "input"
                        );

                    input.type =
                        "text";

                    input.placeholder =
                        column.name ||
                        "Value";

                    input.value =
                        record[
                            column.id
                        ] ?? "";


                    input.addEventListener(
                        "input",
                        function () {

                            record[
                                column.id
                            ] =
                                this.value;

                        }
                    );


                    cell.appendChild(
                        input
                    );

                    row.appendChild(
                        cell
                    );

                }
            );


            const actionCell =
                document.createElement(
                    "td"
                );


            const deleteButton =
                document.createElement(
                    "button"
                );

            deleteButton.type =
                "button";

            deleteButton.textContent =
                "Delete";

            deleteButton.className =
                "delete-row-btn";

            deleteButton.addEventListener(
                "click",
                function () {

                    deleteSqlRecord(
                        recordIndex
                    );

                }
            );


            actionCell.appendChild(
                deleteButton
            );

            row.appendChild(
                actionCell
            );


            sqlRecordsBody.appendChild(
                row
            );

        }
    );

}


/* =========================================================
   RENDER TABLE LIST
========================================================= */

function renderSqlTables() {

    sqlTablesContainer.innerHTML = "";


    sqlDatabase.tables.forEach(
        table => {

            const card =
                document.createElement(
                    "div"
                );

            card.className =
                "sql-table-card";


            const title =
                document.createElement(
                    "strong"
                );

            title.textContent =
                table.name ||
                "Unnamed table";


            card.appendChild(
                title
            );


            const count =
                document.createElement(
                    "span"
                );

            count.textContent =
                `${table.columns.length} columns, ` +
                `${table.records.length} records`;

            card.appendChild(
                count
            );


            sqlTablesContainer.appendChild(
                card
            );

        }
    );

}


/* =========================================================
   RELATIONSHIP PLACEHOLDER
========================================================= */
function renderSqlRelationships() {

    if (!sqlRelationshipsContainer) {
        return;
    }


    sqlRelationshipsContainer.innerHTML = "";


    /*
     * -----------------------------------------------------
     * EMPTY STATE
     * -----------------------------------------------------
     */

    if (
        !sqlDatabase ||
        !Array.isArray(sqlDatabase.relationships) ||
        sqlDatabase.relationships.length === 0
    ) {

        const empty =
            document.createElement("p");

        empty.className =
            "sql-relationship-empty";

        empty.textContent =
            "No relationships defined yet.";

        sqlRelationshipsContainer.appendChild(
            empty
        );

        return;
    }


    /*
     * -----------------------------------------------------
     * RENDER EACH RELATIONSHIP
     * -----------------------------------------------------
     */

    sqlDatabase.relationships.forEach(
        (
            relationship,
            relationshipIndex
        ) => {

            const wrapper =
                document.createElement("div");

            wrapper.className =
                "sql-relationship-editor";


            /*
             * =================================================
             * CHILD TABLE
             * =================================================
             */

            const childTableSelect =
                document.createElement("select");

            childTableSelect.className =
                "sql-relationship-child-table";


            const childPlaceholder =
                document.createElement("option");

            childPlaceholder.value =
                "";

            childPlaceholder.textContent =
                "Select child table";

            childPlaceholder.disabled =
                true;

            childPlaceholder.selected =
                !relationship.childTable;

            childTableSelect.appendChild(
                childPlaceholder
            );


            sqlDatabase.tables.forEach(
                table => {

                    const option =
                        document.createElement("option");

                    option.value =
                        table.name;

                    option.textContent =
                        table.name;

                    if (
                        table.name ===
                        relationship.childTable
                    ) {

                        option.selected =
                            true;

                    }

                    childTableSelect.appendChild(
                        option
                    );

                }
            );


            /*
             * =================================================
             * CHILD COLUMN
             * =================================================
             */

            const childColumnSelect =
                document.createElement("select");

            childColumnSelect.className =
                "sql-relationship-child-column";


            /*
             * =================================================
             * PARENT TABLE
             * =================================================
             */

            const parentTableSelect =
                document.createElement("select");

            parentTableSelect.className =
                "sql-relationship-parent-table";


            const parentPlaceholder =
                document.createElement("option");

            parentPlaceholder.value =
                "";

            parentPlaceholder.textContent =
                "Select parent table";

            parentPlaceholder.disabled =
                true;

            parentPlaceholder.selected =
                !relationship.parentTable;

            parentTableSelect.appendChild(
                parentPlaceholder
            );


            sqlDatabase.tables.forEach(
                table => {

                    const option =
                        document.createElement("option");

                    option.value =
                        table.name;

                    option.textContent =
                        table.name;

                    if (
                        table.name ===
                        relationship.parentTable
                    ) {

                        option.selected =
                            true;

                    }

                    parentTableSelect.appendChild(
                        option
                    );

                }
            );


            /*
             * =================================================
             * PARENT COLUMN
             * =================================================
             */

            const parentColumnSelect =
                document.createElement("select");

            parentColumnSelect.className =
                "sql-relationship-parent-column";


            /*
             * =================================================
             * RELATIONSHIP TYPE
             * =================================================
             */

            const typeSelect =
                document.createElement("select");

            typeSelect.className =
                "sql-relationship-type";


            [
                ["one-to-one", "One to One"],
                ["one-to-many", "One to Many"],
                ["many-to-one", "Many to One"],
                ["many-to-many", "Many to Many"]
            ].forEach(
                ([value, label]) => {

                    const option =
                        document.createElement("option");

                    option.value =
                        value;

                    option.textContent =
                        label;

                    if (
                        relationship.relationshipType ===
                        value
                    ) {

                        option.selected =
                            true;

                    }

                    typeSelect.appendChild(
                        option
                    );

                }
            );


            /*
             * =================================================
             * DELETE
             * =================================================
             */

            const deleteButton =
                document.createElement("button");

            deleteButton.type =
                "button";

            deleteButton.className =
                "delete-row-btn";

            deleteButton.textContent =
                "Delete";


            /*
             * =================================================
             * COLUMN POPULATION
             * =================================================
             */

            function populateColumnSelect(
                select,
                tableName,
                selectedColumn
            ) {

                select.innerHTML = "";


                const placeholder =
                    document.createElement("option");

                placeholder.value =
                    "";

                placeholder.textContent =
                    tableName
                        ? "Select column"
                        : "Select table first";

                placeholder.disabled =
                    true;

                placeholder.selected =
                    !selectedColumn;

                select.appendChild(
                    placeholder
                );


                const table =
                    sqlDatabase.tables.find(
                        item =>
                            item.name ===
                            tableName
                    );


                if (!table) {
                    return;
                }


                table.columns.forEach(
                    column => {

                        const option =
                            document.createElement("option");

                        option.value =
                            column.name;

                        option.textContent =
                            column.name;

                        if (
                            column.name ===
                            selectedColumn
                        ) {

                            option.selected =
                                true;

                        }

                        select.appendChild(
                            option
                        );

                    }
                );

            }


            /*
             * Initial columns
             */

            populateColumnSelect(
                childColumnSelect,
                relationship.childTable,
                relationship.childColumn
            );


            populateColumnSelect(
                parentColumnSelect,
                relationship.parentTable,
                relationship.parentColumn
            );


            /*
             * =================================================
             * EVENTS
             * =================================================
             */

            childTableSelect.addEventListener(
                "change",
                function () {

                    relationship.childTable =
                        this.value;

                    relationship.childColumn =
                        "";

                    populateColumnSelect(
                        childColumnSelect,
                        relationship.childTable,
                        ""
                    );

                }
            );


            childColumnSelect.addEventListener(
                "change",
                function () {

                    relationship.childColumn =
                        this.value;

                }
            );


            parentTableSelect.addEventListener(
                "change",
                function () {

                    relationship.parentTable =
                        this.value;

                    relationship.parentColumn =
                        "";

                    populateColumnSelect(
                        parentColumnSelect,
                        relationship.parentTable,
                        ""
                    );

                }
            );


            parentColumnSelect.addEventListener(
                "change",
                function () {

                    relationship.parentColumn =
                        this.value;

                }
            );


            typeSelect.addEventListener(
                "change",
                function () {

                    relationship.relationshipType =
                        this.value;

                }
            );


            deleteButton.addEventListener(
                "click",
                function () {

                    sqlDatabase.relationships.splice(
                        relationshipIndex,
                        1
                    );

                    renderSqlRelationships();

                }
            );


            /*
             * =================================================
             * LABELS
             * =================================================
             */

            const childLabel =
                document.createElement("label");

            childLabel.textContent =
                "Child table";

            childLabel.appendChild(
                childTableSelect
            );


            const childColumnLabel =
                document.createElement("label");

            childColumnLabel.textContent =
                "Child column";

            childColumnLabel.appendChild(
                childColumnSelect
            );


            const parentLabel =
                document.createElement("label");

            parentLabel.textContent =
                "Parent table";

            parentLabel.appendChild(
                parentTableSelect
            );


            const parentColumnLabel =
                document.createElement("label");

            parentColumnLabel.textContent =
                "Parent column";

            parentColumnLabel.appendChild(
                parentColumnSelect
            );


            const typeLabel =
                document.createElement("label");

            typeLabel.textContent =
                "Relationship";

            typeLabel.appendChild(
                typeSelect
            );


            /*
             * =================================================
             * APPEND
             * =================================================
             */

            wrapper.appendChild(
                childLabel
            );

            wrapper.appendChild(
                childColumnLabel
            );

            wrapper.appendChild(
                parentLabel
            );

            wrapper.appendChild(
                parentColumnLabel
            );

            wrapper.appendChild(
                typeLabel
            );

            wrapper.appendChild(
                deleteButton
            );


            sqlRelationshipsContainer.appendChild(
                wrapper
            );

        }
    );
}

/* =========================================================
   EVENTS
========================================================= */

// if (targetType) {
// targetType.addEventListener(
//     "change",
//     function () {

//         const target =
//             String(
//                 targetType.value || ""
//             )
//             .trim()
//             .toLowerCase();


//         if (target === "sql") {


//             updateGeneratorLayout();

//         } else {

//             refreshDatatypeDropdowns();

//             updateSqlConstraintVisibility();

//             updateGeneratorLayout();

//         }

//     }
// );
// }



sqlAddColumnBtn.addEventListener(
    "click",
    addSqlColumn
);


sqlAddRecordBtn.addEventListener(
    "click",
    addSqlRecord
);


sqlAddTableBtn.addEventListener(
    "click",
    addSqlTable
);

if (sqlAddRelationshipBtn) {

    sqlAddRelationshipBtn.addEventListener(
        "click",
        addSqlRelationship
    );

}

/* =========================================================
   INITIAL SQL STATE
========================================================= */

if (
    targetType.value === "sql"
) {

   updateGeneratorLayout();

}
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

    json: {
        default: "string",
        types: [
            { value: "string", label: "String" },
            { value: "number", label: "Number" },
            { value: "integer", label: "Integer" },
            { value: "boolean", label: "Boolean" },
            { value: "null", label: "Null" },
            { value: "array", label: "Array" },
            { value: "object", label: "Object" }
        ]
    },


    yaml: {
        default: "string",
        types: [
            { value: "string", label: "String" },
            { value: "number", label: "Number" },
            { value: "integer", label: "Integer" },
            { value: "boolean", label: "Boolean" },
            { value: "null", label: "Null" },
            { value: "array", label: "Array" },
            { value: "object", label: "Object" }
        ]
    },


    csv: {
        default: "string",
        types: [
            { value: "string", label: "String" },
            { value: "number", label: "Number" },
            { value: "integer", label: "Integer" },
            { value: "boolean", label: "Boolean" },
            { value: "date", label: "Date" },
            { value: "datetime", label: "DateTime" }
        ]
    },


    xml: {
        default: "string",
        types: [
            { value: "string", label: "String" },
            { value: "number", label: "Number" },
            { value: "integer", label: "Integer" },
            { value: "boolean", label: "Boolean" },
            { value: "date", label: "Date" },
            { value: "datetime", label: "DateTime" }
        ]
    },


    txt: {
        default: "string",
        types: [
            { value: "string", label: "String" },
            { value: "number", label: "Number" },
            { value: "integer", label: "Integer" },
            { value: "boolean", label: "Boolean" },
            { value: "date", label: "Date" }
        ]
    },


    php: {
        default: "string",
        types: [
            { value: "string", label: "string" },
            { value: "integer", label: "int" },
            { value: "float", label: "float" },
            { value: "boolean", label: "bool" },
            { value: "array", label: "array" },
            { value: "object", label: "object" },
            { value: "mixed", label: "mixed" },
            { value: "null", label: "null" }
        ]
    },


    java: {
        default: "string",
        types: [
            { value: "string", label: "String" },
            { value: "int", label: "int" },
            { value: "long", label: "long" },
            { value: "float", label: "float" },
            { value: "double", label: "double" },
            { value: "boolean", label: "boolean" },
            { value: "char", label: "char" },
            { value: "byte", label: "byte" },
            { value: "short", label: "short" },
            { value: "object", label: "Object" },
            { value: "list", label: "List" },
            { value: "map", label: "Map" }
        ]
    },


    kotlin: {
        default: "string",
        types: [
            { value: "string", label: "String" },
            { value: "int", label: "Int" },
            { value: "long", label: "Long" },
            { value: "float", label: "Float" },
            { value: "double", label: "Double" },
            { value: "boolean", label: "Boolean" },
            { value: "char", label: "Char" },
            { value: "byte", label: "Byte" },
            { value: "short", label: "Short" },
            { value: "list", label: "List" },
            { value: "map", label: "Map" },
            { value: "any", label: "Any" }
        ]
    },


    c: {
        default: "string",
        types: [
            { value: "string", label: "char[]" },
            { value: "char", label: "char" },
            { value: "int", label: "int" },
            { value: "float", label: "float" },
            { value: "double", label: "double" },
            { value: "boolean", label: "bool" },
            { value: "long", label: "long" },
            { value: "short", label: "short" },
            { value: "unsigned", label: "unsigned int" },
            { value: "pointer", label: "pointer" },
            { value: "struct", label: "struct" }
        ]
    },


    cpp: {
        default: "string",
        types: [
            { value: "string", label: "std::string" },
            { value: "char", label: "char" },
            { value: "int", label: "int" },
            { value: "float", label: "float" },
            { value: "double", label: "double" },
            { value: "boolean", label: "bool" },
            { value: "long", label: "long" },
            { value: "short", label: "short" },
            { value: "unsigned", label: "unsigned int" },
            { value: "vector", label: "std::vector" },
            { value: "map", label: "std::map" },
            { value: "pointer", label: "pointer" },
            { value: "object", label: "class/object" }
        ]
    },


    csharp: {
        default: "string",
        types: [
            { value: "string", label: "string" },
            { value: "int", label: "int" },
            { value: "long", label: "long" },
            { value: "float", label: "float" },
            { value: "double", label: "double" },
            { value: "decimal", label: "decimal" },
            { value: "boolean", label: "bool" },
            { value: "char", label: "char" },
            { value: "byte", label: "byte" },
            { value: "object", label: "object" },
            { value: "array", label: "array" },
            { value: "list", label: "List<T>" },
            { value: "dictionary", label: "Dictionary<TKey,TValue>" }
        ]
    },


    go: {
        default: "string",
        types: [
            { value: "string", label: "string" },
            { value: "int", label: "int" },
            { value: "int8", label: "int8" },
            { value: "int16", label: "int16" },
            { value: "int32", label: "int32" },
            { value: "int64", label: "int64" },
            { value: "uint", label: "uint" },
            { value: "float32", label: "float32" },
            { value: "float64", label: "float64" },
            { value: "boolean", label: "bool" },
            { value: "byte", label: "byte" },
            { value: "rune", label: "rune" },
            { value: "slice", label: "slice" },
            { value: "map", label: "map" },
            { value: "struct", label: "struct" },
            { value: "pointer", label: "pointer" }
        ]
    },


    python: {
        default: "string",
        types: [
            { value: "string", label: "str" },
            { value: "integer", label: "int" },
            { value: "float", label: "float" },
            { value: "boolean", label: "bool" },
            { value: "complex", label: "complex" },
            { value: "list", label: "list" },
            { value: "tuple", label: "tuple" },
            { value: "set", label: "set" },
            { value: "dictionary", label: "dict" },
            { value: "bytes", label: "bytes" },
            { value: "none", label: "None" }
        ]
    },


    typescript: {
        default: "string",
        types: [
            { value: "string", label: "string" },
            { value: "number", label: "number" },
            { value: "boolean", label: "boolean" },
            { value: "bigint", label: "bigint" },
            { value: "any", label: "any" },
            { value: "unknown", label: "unknown" },
            { value: "object", label: "object" },
            { value: "array", label: "Array" },
            { value: "tuple", label: "Tuple" },
            { value: "void", label: "void" },
            { value: "null", label: "null" },
            { value: "undefined", label: "undefined" }
        ]
    },


    rust: {
        default: "string",
        types: [
            { value: "string", label: "String" },
            { value: "str", label: "&str" },
            { value: "integer", label: "i32" },
            { value: "i8", label: "i8" },
            { value: "i16", label: "i16" },
            { value: "i32", label: "i32" },
            { value: "i64", label: "i64" },
            { value: "i128", label: "i128" },
            { value: "u8", label: "u8" },
            { value: "u16", label: "u16" },
            { value: "u32", label: "u32" },
            { value: "u64", label: "u64" },
            { value: "u128", label: "u128" },
            { value: "float", label: "f32" },
            { value: "double", label: "f64" },
            { value: "boolean", label: "bool" },
            { value: "char", label: "char" },
            { value: "vector", label: "Vec<T>" },
            { value: "tuple", label: "(T, U)" },
            { value: "array", label: "[T; N]" },
            { value: "option", label: "Option<T>" },
            { value: "result", label: "Result<T, E>" },
            { value: "hashmap", label: "HashMap<K,V>" },
            { value: "struct", label: "struct" },
            { value: "enum", label: "enum" }
        ]
    },


    html: {
        default: "text",
        types: [
            { value: "text", label: "Text" },
            { value: "heading", label: "Heading" },
            { value: "paragraph", label: "Paragraph" },
            { value: "link", label: "Link" },
            { value: "image", label: "Image" },
            { value: "button", label: "Button" },
            { value: "input", label: "Input" },
            { value: "textarea", label: "Textarea" },
            { value: "select", label: "Select" },
            { value: "checkbox", label: "Checkbox" },
            { value: "radio", label: "Radio" },
            { value: "form", label: "Form" },
            { value: "table", label: "Table" },
            { value: "list", label: "List" },
            { value: "video", label: "Video" },
            { value: "audio", label: "Audio" },
            { value: "iframe", label: "Iframe" },
            { value: "div", label: "Div" },
            { value: "section", label: "Section" },
            { value: "article", label: "Article" },
            { value: "header", label: "Header" },
            { value: "footer", label: "Footer" },
            { value: "nav", label: "Navigation" },
            { value: "main", label: "Main" },
            { value: "label", label: "Label" },
            { value: "email", label: "Email Input" },
            { value: "password", label: "Password Input" },
            { value: "number", label: "Number Input" },
            { value: "date", label: "Date Input" },
            { value: "datetime", label: "DateTime Input" },
            { value: "file", label: "File Input" },
            { value: "hidden", label: "Hidden Input" }
        ]
    },


    css: {
        default: "string",
        types: [
            { value: "string", label: "String" },
            { value: "color", label: "Color" },
            { value: "length", label: "Length" },
            { value: "percentage", label: "Percentage" },
            { value: "number", label: "Number" },
            { value: "integer", label: "Integer" },
            { value: "url", label: "URL" },
            { value: "keyword", label: "Keyword" }
        ]
    },


    javascript: {
        default: "string",
        types: [
            { value: "string", label: "String" },
            { value: "number", label: "Number" },
            { value: "bigint", label: "BigInt" },
            { value: "boolean", label: "Boolean" },
            { value: "null", label: "Null" },
            { value: "undefined", label: "Undefined" },
            { value: "object", label: "Object" },
            { value: "array", label: "Array" },
            { value: "function", label: "Function" },
            { value: "symbol", label: "Symbol" }
        ]
    }

};


/*
 * ============================================================
 * GET DATATYPE PROFILE
 * ============================================================
 */
function getDatatypeProfile() {

    const rawTarget =
        targetType
            ? String(targetType.value || "")
                .trim()
                .toLowerCase()
            : "";

    const aliases = {
        "yml": "yaml",
        "text": "txt",
        "c++": "cpp",
        "c#": "csharp",
        "js": "javascript",
        "ts": "typescript",
        "py": "python",
        "rs": "rust"
    };

    const target =
        aliases[rawTarget] ||
        rawTarget;

    const profile =
        DATA_TYPE_PROFILES[target];

    if (!profile) {
        console.warn(
            "No datatype profile found for:",
            rawTarget
        );

        return [];
    }

    /*
     * IMPORTANT:
     * DATA_TYPE_PROFILES[target] is an object:
     *
     * {
     *     default: "string",
     *     types: [...]
     * }
     *
     * refreshDatatypeDropdowns() needs
     * the types ARRAY.
     */

    if (Array.isArray(profile)) {
        /*
         * Safety support in case an older
         * profile is already stored directly
         * as an array.
         */
        return profile;
    }

    if (Array.isArray(profile.types)) {
        return profile.types;
    }

    console.warn(
        "Invalid datatype profile:",
        target,
        profile
    );

    return [];
}


/*
 * ============================================================
 * BUILD DATATYPE SELECT
 * ============================================================
 */

function createDatatypeSelect(
    selectedType = ""
) {

    const select =
        document.createElement(
            "select"
        );


    select.className =
        "row-data-type";


    select.setAttribute(
        "aria-label",
        "Data Type"
    );


    const profile =
        getDatatypeProfile();


    /*
     * No target yet.
     */
    if (
        profile.length === 0
    ) {

        const option =
            document.createElement(
                "option"
            );

        option.value =
            "";

        option.textContent =
            "Choose datatype";

        option.selected =
            true;

        select.appendChild(
            option
        );

        return select;
    }


    let finalType =
        selectedType;


    /*
     * If selected datatype isn't
     * available for current target,
     * use target's default.
     */
    if (
        !profile.some(
            type =>
                type.value ===
                finalType
        )
    ) {

        finalType =
            getDefaultType();

    }


    /*
     * Still invalid?
     * Use first available datatype.
     */
    if (
        !profile.some(
            type =>
                type.value ===
                finalType
        )
    ) {

        finalType =
            profile[0].value;

    }


    profile.forEach(
        type => {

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
                finalType
            ) {

                option.selected =
                    true;

            }


            select.appendChild(
                option
            );

        }
    );


    return select;
}


/*
 * ============================================================
 * DEFAULT TYPE
 * ============================================================
 */

function getDefaultType() {

    const rawTarget =
        targetType
            ? String(targetType.value || "")
                .trim()
                .toLowerCase()
            : "";

    const aliases = {
        "yml": "yaml",
        "text": "txt",
        "c++": "cpp",
        "c#": "csharp",
        "js": "javascript",
        "ts": "typescript",
        "py": "python",
        "rs": "rust"
    };

    const target =
        aliases[rawTarget] ||
        rawTarget;

    const profile =
        DATA_TYPE_PROFILES[target];

    if (!profile) {
        return "";
    }

    /*
     * Profile is normally:
     *
     * {
     *     default: "...",
     *     types: [...]
     * }
     */

    if (
        !Array.isArray(profile.types)
    ) {
        return "";
    }

    return (
        profile.default ||
        profile.types[0]?.value ||
        ""
    );
}


/*
 * ============================================================
 * CREATE ROW
 * ============================================================
 */

function createRow(
    existingData = null
) { 
    const currentTarget =
    targetType
        ? String(
            targetType.value || ""
        ).trim().toLowerCase()
        : "";

if (!currentTarget) {
    return;
}

     if (!existingData) {

        existingData = {
            key: "",
            value: "",
            values: [""],
            type: getDefaultType()
        };

    } else {

        if (
            !Array.isArray(existingData.values)
        ) {
              existingData.values = [
                existingData.value ?? ""
            ];

        }
        }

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

    // keyInput.className =
    //     "row-data-key";

    keyInput.className =
    "row-key";

    keyInput.placeholder =
        "Key";

    keyInput.autocomplete =
        "off";

    keyInput.value =
        existingData?.key || "";

   
keyInput.addEventListener(
    "input",
    function () {

        existingData.key =
            this.value.trim();

        updateNonSqlTablePreview();

    }
);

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

    // const valueInput =
    //     document.createElement("input");

    // valueInput.type =
    //     "text";

    // valueInput.className =
    //     "row-value";

    // valueInput.placeholder =
    //     "Value";

    // valueInput.autocomplete =
    //     "off";


    // valueInput.value =
    //     existingData?.value ?? "";
    //     const valueCell =
    // document.createElement("td");

const valueContainer =
    document.createElement("div");

valueContainer.className =
    "non-sql-value-group";

valueCell.appendChild(
    valueContainer
);

    // valueCell.appendChild(
    //     valueInput
    // );

    renderNonSqlValueGroup(
    existingData,
    valueContainer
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

        typeSelect.className =
    "row-data-type";
         typeSelect.addEventListener(
        "change",
        function () {

           existingData.type =
                this.value;

            updateNonSqlTablePreview();

        }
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
 updateNonSqlTablePreview();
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
    buildNonSqlTableFromKeyValue();
    // renderNonSqlValueGroup();
//updateNonSqlTablePreview();
}

/*
 * Add a complete object by adding the next value slot to every
 * existing property. The generators align value index 0, 1, 2...
 * into object 1, object 2, object 3... respectively.
 */
function addObject() {
    const target = String(targetType?.value || "").trim().toLowerCase();
    if (!target || ["sql", "html", "css"].includes(target)) return;

    const rows = Array.from(
        keyValueTableBody?.querySelectorAll(".key-value-row") || []
    );
    if (!rows.length) {
        alert("Add at least one property using Add Row before adding another object.");
        return;
    }

    rows.forEach(row => {
        const addButtons = row.querySelectorAll(".non-sql-add-value-btn");
        const lastAddButton = addButtons[addButtons.length - 1];
        if (lastAddButton) lastAddButton.click();
    });

    if (typeof buildNonSqlTableFromKeyValue === "function") {
        buildNonSqlTableFromKeyValue();
    }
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
 * JSON â†’ JSON types
 * SQL  â†’ SQL types
 * Kotlin â†’ Kotlin types
 *
 * Existing key/value values remain.
 * ============================================================
 */

function refreshDatatypeDropdowns() {
 const target =
        window.targetType
            ? String(
                window.targetType.value || ""
            )
                .trim()
                .toLowerCase()
            : "";


    if (!target) {

        console.log(
            "No generator target selected."
        );

        return;

          }


    let profile =
        DATA_TYPE_PROFILES[target];


    if (
        !profile ||
        !Array.isArray(profile.types)
    ) {

          console.warn(
            "No datatype profile found for:",
            target
        );

        return;

    }


    if (!keyValueTableBody) {
        return;
    }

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

        /*
         * IMPORTANT:
         * This is now ALWAYS an ARRAY.
         */
        profile =
            getDatatypeProfile();

        typeSelect.innerHTML =
            "";

        /*
         * No target / no datatype profile
         */
        if (
            !Array.isArray(profile) ||
            profile.length === 0
        ) {

            const option =
                document.createElement(
                    "option"
                );

            option.value =
                "";

            option.textContent =
                "Choose type";

            option.selected =
                true;

            typeSelect.appendChild(
                option
            );

            return;
        }


        /*
         * Preserve previous datatype
         * if it exists in the new profile.
         */
        let selectedType =
            profile.some(
                type =>
                    type.value ===
                    previousType
            )
                ? previousType
                : getDefaultType();

   /*
             * If default isn't in profile,
             * use first datatype.
             */
            if (
                !profile.some(
                    type =>
                        type.value ===
                        selectedType
                )
            ) {

                selectedType =
                    profile[0].value;

            }
        /*
         * Add datatype options
         */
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
        keyValueTableBody
            ? keyValueTableBody.querySelectorAll(
                ".key-value-row"
            )
            : [];

    const data = [];

    rows.forEach(
        row => {

            /*
             * =====================================================
             * KEY
             * =====================================================
             */

            const keyInput =
                row.querySelector(
                    ".row-key"
                );

            /*
             * =====================================================
             * ALL VALUE INPUTS
             *
             * New structure:
             *
             * .row-data-value
             * .row-data-value
             * .row-data-value
             *
             * One key can therefore have multiple values.
             * =====================================================
             */

            let valueInputs =
                row.querySelectorAll(
                    ".row-data-value"
                );


            /*
             * Backward compatibility:
             *
             * If an old row still contains
             * .row-value, use it.
             */

            if (
                valueInputs.length === 0
            ) {

                const oldValueInput =
                    row.querySelector(
                        ".row-value"
                    );

                if (oldValueInput) {

                    valueInputs = [
                        oldValueInput
                    ];

                }

            }


            /*
             * =====================================================
             * DATA TYPE
             * =====================================================
             */

            const typeSelect =
                row.querySelector(
                    ".row-data-type"
                );


            /*
             * A row must have the
             * required controls.
             */

            if (
                !keyInput ||
                !typeSelect ||
                valueInputs.length === 0
            ) {

                return;

            }


            /*
             * =====================================================
             * KEY
             * =====================================================
             */

            const key =
                String(
                    keyInput.value || ""
                ).trim();


            /*
             * =====================================================
             * COLLECT ALL VALUES
             * =====================================================
             */

            const values = [];


            valueInputs.forEach(
                input => {

                    values.push(
                        input.value ?? ""
                    );

                }
            );


            /*
             * Make sure at least one
             * value always exists.
             */

            if (
                values.length === 0
            ) {

                values.push("");

            }


            /*
             * =====================================================
             * GENERATOR DATA ITEM
             * =====================================================
             *
             * value  = first value
             *
             * values = all values
             *
             * Keeping both makes the new system
             * compatible with your existing generators.
             */

            const item = {

                key: key,

                value:
                    values[0] ?? "",

                values:
                    values,

                type:
                    typeSelect.value || "string"

            };


            /*
             * =====================================================
             * SQL CONSTRAINTS
             * =====================================================
             */

            if (
                targetType &&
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


                        switch (
                            constraint
                        ) {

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


            /*
             * =====================================================
             * ADD ITEM
             * =====================================================
             */

            data.push(
                item
            );

        }
    );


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
        String(
            value ?? ""
        ).trim();


    /*
     * Empty value
     */

    if (text === "") {
        return "NULL";
    }


    const sqlType =
        String(
            type ?? ""
        )
        .trim()
        .toLowerCase();


    /*
     * INTEGER
     */

    if (
        [
            "tinyint",
            "smallint",
            "mediumint",
            "int",
            "integer",
            "bigint"
        ].includes(sqlType)
    ) {

        if (
            /^-?\d+$/.test(text)
        ) {

            return text;

        }

        throw new Error(
            `Invalid integer value: ${text}`
        );
    }


    /*
     * DECIMAL / FLOAT / DOUBLE
     */

    if (
        [
            "decimal",
            "float",
            "double"
        ].includes(sqlType)
    ) {

        if (
            /^-?\d+(?:\.\d+)?$/.test(text)
        ) {

            return text;

        }

        throw new Error(
            `Invalid numeric value: ${text}`
        );
    }


    /*
     * BOOLEAN
     */

    if (
        [
            "boolean",
            "bool"
        ].includes(sqlType)
    ) {

        const lower =
            text.toLowerCase();


        if (
            lower === "true" ||
            text === "1"
        ) {

            return "TRUE";

        }


        if (
            lower === "false" ||
            text === "0"
        ) {

            return "FALSE";

        }


        throw new Error(
            `Invalid boolean value: ${text}`
        );
    }


    /*
     * NULL
     */

    if (
        text.toUpperCase() === "NULL"
    ) {

        return "NULL";

    }


    /*
     * STRING / DATE / TIME / VARCHAR /
     * TEXT / CHAR / JSON etc.
     */

    return (
        "'" +
        text.replace(
            /'/g,
            "''"
        ) +
        "'"
    );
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

if (targetType) {

    targetType.addEventListener(
        "change",
        function () {

            const target =
                String(
                    this.value || ""
                )
                .trim()
                .toLowerCase();


            console.log(
                "TARGET SELECTED:",
                target
            );

            if (addObjectBtn) {
                addObjectBtn.style.display =
                    target && !["sql", "html", "css"].includes(target)
                        ? "inline-flex"
                        : "none";
            }
       
                    updateVisualBuilderVisibility();

            /*
             * SQL / non-SQL layout
             */

            if (
                typeof updateGeneratorLayout ===
                "function"
            ) {

                updateGeneratorLayout();

            }


            /*
             * Existing datatype system
             */

            if (
                typeof refreshDatatypeDropdowns ===
                "function"
            ) {

                refreshDatatypeDropdowns();

            }


            /*
             * SQL constraints
             */

            if (
                typeof updateSqlConstraintVisibility ===
                "function"
            ) {

                updateSqlConstraintVisibility();

            }

        }
    );

}


/*
 * Add Row
 */
if (addRowBtn) {
addRowBtn.addEventListener(
    "click",
    addRow
);
}

if (addObjectBtn) {
    addObjectBtn.addEventListener("click", addObject);
}

/*
 * Empty-state Add Row
 */
if (emptyAddRowBtn) {
emptyAddRowBtn.addEventListener(
    "click",
    addRow
);
}

/*
 * Generate
 */
if (generateBtn) {
generateBtn.addEventListener(
    "click",
    handleGenerate
);
}

/*
 * Copy
 */
if (copyOutputBtn) {
copyOutputBtn.addEventListener(
    "click",
    copyOutput
);
}

/*
 * Download
 */
if (downloadOutputBtn) {
downloadOutputBtn.addEventListener(
    "click",
    downloadOutput
);
}

/*
 * Tabs
 */

if (
    generatorTabs &&
    generatorTabs.length
) {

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

}

function initializeTargetFromUrl() {

    if (!targetType) {
        console.warn(
            "targetType dropdown was not found."
        );
        return;
    }

    const params =
        new URLSearchParams(
            window.location.search
        );

    const requestedOperation =
        String(params.get("operation") || "").trim();

    const sqlOperations = [
        "sqlAddTableBtn",
        "sqlAddColumnBtn",
        "sqlAddRecordBtn",
        "sqlAddRelationshipBtn",
        "emptyAddRowBtn",
        "generateSqlDesignerBtn"
    ];

    const operationTarget =
        requestedOperation.startsWith("builder:")
            || requestedOperation.startsWith("builder-action:")
                ? "html"
                : sqlOperations.includes(requestedOperation)
                    ? "sql"
                    : requestedOperation;

    const requestedType =
        String(
            params.get("type") || operationTarget || ""
        )
        .trim()
        .toLowerCase();

    /*
     * No type came from Home page.
     * Keep the normal Choose Type state.
     */
    if (!requestedType) {
        return;
    }

    /*
     * Check whether this target
     * actually exists in the dropdown.
     */
    const matchingOption =
        Array.from(
            targetType.options
        ).find(
            option =>
                String(
                    option.value || ""
                )
                .trim()
                .toLowerCase() ===
                requestedType
        );

    if (!matchingOption) {

        console.warn(
            "Target type from URL was not found:",
            requestedType
        );

        return;
    }

    /*
     * Select the target automatically.
     */
    targetType.value =
        matchingOption.value;

    /*
     * IMPORTANT:
     * Fire the same change event that
     * normally runs when the user manually
     * chooses JSON / PHP / SQL / etc.
     */
    targetType.dispatchEvent(
        new Event(
            "change",
            {
                bubbles: true
            }
        )
    );

    console.log(
        "Generator target loaded from Home:",
        requestedType
    );
}

/*
 * ============================================================
 * INITIALIZE
 * ============================================================
 */
document.addEventListener(
    "DOMContentLoaded",
    function () {

        /*
         * Make sure the target from
         * home.html is applied first.
         */
    
      initializeTargetFromUrl();
        initializeGeneratorHomeButton();
        
if (
    targetType &&
    keyValueTableBody
) {

    createRow();
buildNonSqlTableFromKeyValue();
// renderNonSqlValueGroup();
    updateEmptyState();
     updateSqlConstraintVisibility();

}

   /*
         * 1. Target select exists
         */
         window.targetType =
            document.getElementById(
                "targetType"
            );
        if (!window.targetType) {

            window.targetType =
                document.querySelector(
                    "#targetType, #generatorTarget, select[name='targetType']"
                );

        }


        /*
         * 2. Determine target
         */
        const target =
            getCurrentGeneratorTarget();

             console.log(
            "INITIAL GENERATOR TARGET:",
            target
        );

         /*
         * -------------------------------------------------
         * READ TARGET FROM HOME PAGE
         * -------------------------------------------------
         */

        const params =
            new URLSearchParams(
                window.location.search
            );


        const urlTarget =
            String(
                params.get("type") || ""
            )
                .trim()
                .toLowerCase();

                  /*
         * -------------------------------------------------
         * APPLY TARGET
         * -------------------------------------------------
         */

        if (urlTarget) {

            const option =
                Array.from(
                    window.targetType.options
                ).find(
                    function (option) {

                        return (
                            String(
                                option.value
                            )
                                .trim()
                                .toLowerCase()
                            === urlTarget
                        );

                    }
                );


            if (option) {

                window.targetType.value =
                    option.value;

            }

        }


        console.log(
            "INITIAL GENERATOR TARGET:",
            window.targetType.value
        );


        /*
         * -------------------------------------------------
         * NOW TARGET IS READY
         * -------------------------------------------------
         */


        /*
         * 3. Normal key/value generator
         */
        if (
            typeof refreshDatatypeDropdowns ===
            "function"
        ) {

            refreshDatatypeDropdowns();

        }


        /*
         * 4. SQL visibility
         */
        if (
            typeof updateSqlConstraintVisibility ===
            "function"
        ) {

            updateSqlConstraintVisibility();

        }

          /*
         * 5. HTML builder visibility
         */
        if (
            typeof updateVisualBuilderVisibility ===
            "function"
        ) {

            updateVisualBuilderVisibility();

        }
        
         /*
         * -------------------------------------------------

        // Portal deep links: focus only; never activate controls.
        const portalOperation =
            new URLSearchParams(window.location.search)
                .get("operation") || "";

        let portalTarget = null;

        if (portalOperation.startsWith("builder:")) {
            const component = portalOperation.slice(8);
            if (/^[a-z-]+$/.test(component)) {
                portalTarget = document.querySelector(
                    '[data-html-add="' + component + '"]'
                );
            }
        } else if (portalOperation.startsWith("builder-action:")) {
            const action = portalOperation.slice(15);
            const targets = {
                bold: "#htmlBoldBtn",
                italic: "#htmlItalicBtn",
                underline: "#htmlUnderlineBtn",
                "align-left": "#htmlAlignLeftBtn",
                "align-center": "#htmlAlignCenterBtn",
                "align-right": "#htmlAlignRightBtn",
                justify: '[data-align="justify"]',
                preview: "#previewHtmlDesignBtn",
                "download-view": "#downloadVisualHtmlViewBtn",
                "download-code": "#downloadVisualHtmlCodeBtn",
                "download-html-css": "#downloadVisualHtmlBtn"
            };
            if (targets[action]) {
                portalTarget = document.querySelector(targets[action]);
            }
        } else if (portalOperation) {
            const isOutputType =
                Array.from(targetType.options).some(
                    option => option.value === portalOperation
                );

            portalTarget = isOutputType
                ? targetType
                : document.getElementById(portalOperation);
        }

        if (portalTarget) {
            portalTarget.focus();
            portalTarget.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        } else if (portalOperation) {
            console.warn("Portal operation control not found:", portalOperation);
        }

         * TARGET CHANGE
         * -------------------------------------------------
         */

        window.targetType.addEventListener(
            "change",
            function () {

                console.log(
                    "TARGET SELECTED:",
                    this.value
                );
   updateGeneratorLayoutVisibility();

                if (
                    typeof refreshDatatypeDropdowns ===
                    "function"
                ) {

                    refreshDatatypeDropdowns();

                }


                if (
                    typeof updateVisualBuilderVisibility ===
                    "function"
                ) {

                    updateVisualBuilderVisibility();

                }

            }
        );
    }
    );


function generateJSON() {

    const records =
        nonSqlTableState.rows.map(
            record => {

                const object = {};

                nonSqlTableState.columns.forEach(
                    column => {

                        const cell =
                            record[
                                column.key
                            ];


                        object[
                            column.key
                        ] =
                            generatorConvertValue(
                                cell
                                    ? cell.value
                                    : null,
                                column.type
                            );

                    }
                );


                return object;

            }
        );


    return JSON.stringify(
        records,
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

document
    .getElementById("generatorHomeBtn")
    ?.addEventListener(
        "click",
        function () {

            const generator =
                document.getElementById(
                    "fileGenerator"
                );

            const home =
                document.getElementById(
                    "generatorHome"
                );

            if (generator) {

                generator.style.display =
                    "none";
            }

            if (home) {

                home.style.display =
                    "";
            }

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        }
    );

   /*
 * ============================================================
 * LOAD TARGET FROM HOME PAGE
 * ============================================================
 */

function getTargetFromUrl() {

    const params =
        new URLSearchParams(
            window.location.search
        );

    return String(
        params.get("target") || ""
    )
    .trim()
    .toLowerCase();

}


/* ============================================================
   URL TARGET INITIALIZATION
   ============================================================ */


function initializeGeneratorHomeButton() {

    const homeButton =
        document.getElementById(
            "generatorHomeBtn"
        );


    if (!homeButton) {
        return;
    }


    homeButton.addEventListener(
        "click",
        function () {

            window.location.href =
                "home.html";

        }
    );

}
