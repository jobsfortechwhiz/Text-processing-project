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
   NON-SQL TABULAR DATA STATE
============================================================ */

const nonSqlTableState = {
    columns: [],
    rows: []
};

const previewHeader =
    document.createElement("div");
/* =========================================================
   TABULAR PREVIEW DOWNLOAD
========================================================= */
const downloadButton =
    createPreviewDownloadButton();

previewHeader.appendChild(
    downloadButton
);

const preview =
    document.createElement("div");

preview.className =
    "non-sql-preview-card";


previewHeader.className =
    "non-sql-preview-header";


const previewTitle =
    document.createElement("h3");

previewTitle.textContent =
    "Tabular Preview";


const previewDescription =
    document.createElement("p");

previewDescription.textContent =
    "Preview of your key/value data";


const previewActions =
    document.createElement("div");

previewActions.className =
    "non-sql-preview-actions";


previewActions.appendChild(
    createPreviewDownloadButton()
);


previewHeader.appendChild(
    previewTitle
);

previewHeader.appendChild(
    previewDescription
);

previewHeader.appendChild(
    previewActions
);


preview.appendChild(
    previewHeader
);

function getNonSqlPreviewContainer() {

    return (
        document.querySelector(
            ".non-sql-preview-heading"
        ) ||
        document.querySelector(
            "#nonSqlTablePreview"
        )
    );
}


/* =========================================================
   CONVERT COLUMN DATA -> ROW OBJECTS
========================================================= */

function convertColumnDataToRows(data) {

    if (
        !Array.isArray(data) ||
        data.length === 0
    ) {
        return [];
    }

    const validItems =
        data.filter(
            item =>
                String(
                    item.key ?? ""
                ).trim() !== ""
        );

    if (!validItems.length) {
        return [];
    }

    const rowCount =
        Math.max(
            1,
            ...validItems.map(
                item => {

                    if (
                        Array.isArray(
                            item.values
                        )
                    ) {

                        return item.values.length;
                    }

                    return 1;
                }
            )
        );

    const rows = [];

    for (
        let rowIndex = 0;
        rowIndex < rowCount;
        rowIndex++
    ) {

        const row = {};

        validItems.forEach(
            function (item) {

                const key =
                    String(
                        item.key ?? ""
                    ).trim();

                const values =
                    Array.isArray(
                        item.values
                    )
                        ? item.values
                        : [
                            item.value ?? ""
                        ];

                row[key] =
                    values[rowIndex] ?? "";

            }
        );

        rows.push(
            row
        );
    }

    return rows;
}


/* =========================================================
   CREATE DOWNLOAD BUTTON
========================================================= */

// function createPreviewDownloadButton() {

//     const button =
//         document.createElement("button");

//     button.type =
//         "button";

//     button.className =
//         "non-sql-preview-download-btn";

//     button.textContent =
//         "⬇ Download Table";

//     button.title =
//         "Download tabular preview";

//     button.addEventListener(
//         "click",
//         function () {

//             downloadNonSqlPreview(
//                 "csv"
//             );

//         }
//     );

//     return button;
// }
function createPreviewDownloadButton() {

    const button =
        document.createElement("button");

    button.type = "button";

    button.className =
        "non-sql-preview-download-btn";

    button.textContent =
        "⬇ Download Table";

    button.title =
        "Download preview";

    button.addEventListener(
        "click",
        function () {

            openPreviewDownloadDialog();

        }
    );

    return button;
}

function openPreviewDownloadDialog() {

    /*
     * Prevent duplicate dialogs.
     */
    const existing =
        document.getElementById(
            "previewDownloadDialog"
        );

    if (existing) {
        existing.remove();
    }


    const overlay =
        document.createElement("div");

    overlay.id =
        "previewDownloadDialog";

    overlay.className =
        "preview-download-overlay";


    const dialog =
        document.createElement("div");

    dialog.className =
        "preview-download-dialog";


    dialog.innerHTML = `
        <div class="preview-download-title">
            Download Preview
        </div>

        <div class="preview-download-subtitle">
            Choose the format for your tabular preview.
        </div>

        <div class="preview-download-options">

            <button
                type="button"
                class="preview-format-btn"
                data-format="csv">
                CSV
            </button>

            <button
                type="button"
                class="preview-format-btn"
                data-format="txt">
                TXT
            </button>

            <button
                type="button"
                class="preview-format-btn"
                data-format="pdf">
                PDF
            </button>

        </div>

        <button
            type="button"
            class="preview-download-cancel">
            Cancel
        </button>
    `;


    overlay.appendChild(dialog);

    document.body.appendChild(
        overlay
    );


    /*
     * Format buttons
     */
    dialog
        .querySelectorAll(
            ".preview-format-btn"
        )
        .forEach(
            function(button) {

                button.addEventListener(
                    "click",
                    function() {

                        const format =
                            this.dataset.format;

                        overlay.remove();

                        downloadNonSqlPreview(
                            format
                        );

                    }
                );

            }
        );


    /*
     * Cancel
     */
    dialog
        .querySelector(
            ".preview-download-cancel"
        )
        .addEventListener(
            "click",
            function() {

                overlay.remove();

            }
        );


    /*
     * Click outside dialog
     */
    overlay.addEventListener(
        "click",
        function(event) {

            if (
                event.target === overlay
            ) {

                overlay.remove();

            }

        }
    );

}

/* =========================================================
   DOWNLOAD PREVIEW
========================================================= */

// function downloadNonSqlPreviewTable() {

//     const data =
//         typeof collectNonSqlDataFromDOM === "function"
//             ? collectNonSqlDataFromDOM()
//             : [];


//     const rows =
//         convertColumnDataToRows(data);


//     if (!rows.length) {

//         alert(
//             "There is no tabular data to download."
//         );

//         return;
//     }


//     const columns =
//         Array.from(
//             new Set(
//                 rows.flatMap(
//                     row =>
//                         Object.keys(row)
//                 )
//             )
//         );


//     const csvRows = [];


//     csvRows.push(
//         columns
//             .map(
//                 escapeCsvValue
//             )
//             .join(",")
//     );


//     rows.forEach(
//         function (row) {

//             csvRows.push(
//                 columns
//                     .map(
//                         function (column) {

//                             return escapeCsvValue(
//                                 row[column] ?? ""
//                             );

//                         }
//                     )
//                     .join(",")
//             );

//         }
//     );


//     const csv =
//         csvRows.join("\r\n");


//     const blob =
//         new Blob(
//             [csv],
//             {
//                 type:
//                     "text/csv;charset=utf-8;"
//             }
//         );


//     const url =
//         URL.createObjectURL(blob);


//     const link =
//         document.createElement("a");


//     link.href =
//         url;

//     link.download =
//         "tabular-preview.csv";


//     document.body.appendChild(
//         link
//     );

//     link.click();

//     link.remove();


//     URL.revokeObjectURL(
//         url
//     );
// }

document.addEventListener(
    "DOMContentLoaded",
    function () {
       

        const previewButton =
            document.getElementById(
                "previewHtmlDesignBtn"
            );

        if (!previewButton) {
            return;
        }


        previewButton.addEventListener(
            "click",
            previewVisualHtml
        );

        // const downloadButton =
        //     document.getElementById(
        //         "downloadVisualHtmlBtn"
        //     );

        // if (downloadButton) {

        //     downloadButton.addEventListener(
        //         "click",
        //         function () {

        //             if (
        //                 typeof window.downloadVisualHtml ===
        //                 "function"
        //             ) {

        //                 window.downloadVisualHtml();

        //             }

        //         }
        //     );

        // }

    }
);


// function downloadVisualHtml() {

//     const html =
//         getVisualBuilderHtml();


//     if (!html.trim()) {

//         alert(
//             "Create an HTML design first."
//         );

//         return;

//     }


//     const finalHtml =
//         `
// <!DOCTYPE html>
// <html>
// <head>

// <meta charset="UTF-8">

// <meta
//     name="viewport"
//     content="width=device-width, initial-scale=1.0"
// >

// <title>Generated Page</title>

// <style>

// * {

//     box-sizing: border-box;

// }

// body {

//     margin: 0;
//     padding: 30px;

//     font-family:
//         Arial,
//         sans-serif;

// }

// .html-horizontal-row {

//     display: flex;

//     gap: 15px;

//     flex-wrap: wrap;

//     align-items: flex-start;

// }

// .html-horizontal-row > * {

//     flex: 1 1 200px;

// }

// table {

//     width: 100%;

//     border-collapse: collapse;

// }

// th,
// td {

//     border:
//         1px solid #cbd5e1;

//     padding: 10px;

// }

// img {

//     max-width: 100%;

//     height: auto;

// }

// video {

//     max-width: 100%;

// }

// </style>

// </head>

// <body>

// ${html}

// </body>

// </html>
// `;


//     const blob =
//         new Blob(

//             [finalHtml],

//             {
//                 type:
//                     "text/html"
//             }

//         );


//     const url =
//         URL.createObjectURL(
//             blob
//         );


//     const anchor =
//         document.createElement(
//             "a"
//         );


//     anchor.href =
//         url;


//     anchor.download =
//         "generated-page.html";


//     document.body.appendChild(
//         anchor
//     );


//     anchor.click();


//     anchor.remove();


//     URL.revokeObjectURL(
//         url
//     );

// }

// function getVisualBuilderHtml() {

//     const builderAnimationCss = `

// .fade-in {
//     animation: htmlFadeIn 0.7s ease forwards;
// }

// .slide-left {
//     animation: htmlSlideLeft 0.6s ease forwards;
// }

// .slide-right {
//     animation: htmlSlideRight 0.6s ease forwards;
// }

// .slide-up {
//     animation: htmlSlideUp 0.6s ease forwards;
// }

// .slide-down {
//     animation: htmlSlideDown 0.6s ease forwards;
// }

// .zoom-in {
//     animation: htmlZoomIn 0.5s ease forwards;
// }

// .pulse {
//     animation: htmlPulse 1s ease infinite;
// }

// .bounce {
//     animation: htmlBounce 0.8s ease;
// }

// @keyframes htmlFadeIn {
//     from { opacity: 0; }
//     to { opacity: 1; }
// }

// @keyframes htmlSlideLeft {
//     from {
//         opacity: 0;
//         transform: translateX(-40px);
//     }

//     to {
//         opacity: 1;
//         transform: translateX(0);
//     }
// }

// @keyframes htmlSlideRight {
//     from {
//         opacity: 0;
//         transform: translateX(40px);
//     }

//     to {
//         opacity: 1;
//         transform: translateX(0);
//     }
// }

// @keyframes htmlSlideUp {
//     from {
//         opacity: 0;
//         transform: translateY(40px);
//     }

//     to {
//         opacity: 1;
//         transform: translateY(0);
//     }
// }

// @keyframes htmlSlideDown {
//     from {
//         opacity: 0;
//         transform: translateY(-40px);
//     }

//     to {
//         opacity: 1;
//         transform: translateY(0);
//     }
// }

// @keyframes htmlZoomIn {
//     from {
//         opacity: 0;
//         transform: scale(0.7);
//     }

//     to {
//         opacity: 1;
//         transform: scale(1);
//     }
// }

// @keyframes htmlPulse {
//     0% {
//         transform: scale(1);
//     }

//     50% {
//         transform: scale(1.04);
//     }

//     100% {
//         transform: scale(1);
//     }
// }

// @keyframes htmlBounce {
//     0% {
//         transform: translateY(0);
//     }

//     30% {
//         transform: translateY(-20px);
//     }

//     60% {
//         transform: translateY(0);
//     }

//     80% {
//         transform: translateY(-8px);
//     }

//     100% {
//         transform: translateY(0);
//     }
// }

// `;

//     const originalCanvas =
//         document.getElementById(
//             "htmlDesignCanvas"
//         );


//     if (!originalCanvas) {

//         return "";

//     }


//     /*
//      * Clone canvas.
//      * Never modify actual editor.
//      */

//     const clone =
//         originalCanvas.cloneNode(true);


//     /*
//      * Remove editor-only elements.
//      */

//     clone
//         .querySelectorAll(
//             [
//                 ".html-add-position-btn",
//                 ".html-element-resize-handle",
//                 ".html-element-controls",
//                 ".html-element-drag-handle",
//                 ".html-builder-control",
//                 ".html-editor-only",
//                 ".html-list-controls",
//                 ".html-option-controls",
//                 ".html-media-controls",
//                 ".html-link-editor",
//                 ".html-element-selected",
//                 ".html-element-dragging",
//                 ".html-add-element-menu",
//                 ".html-add-element-backdrop"
//             ].join(",")
//         )
//         .forEach(
//             function (element) {

//                 element.remove();

//             }
//         );


//     /*
//      * Remove all editor data attributes.
//      */

//     clone
//         .querySelectorAll("*")
//         .forEach(
//             function (element) {

//                 [
//                     "draggable",
//                     "data-element-id",
//                     "data-html-type",
//                     "data-element-type"
//                 ]
//                 .forEach(
//                     function (attribute) {

//                         element.removeAttribute(
//                             attribute
//                         );

//                     }
//                 );


//                 element.classList.remove(
//                     "html-design-element",
//                     "html-element-selected",
//                     "html-element-dragging"
//                 );

//             }
//         );


//     /*
//      * Remove contenteditable.
//      */

//     clone
//         .querySelectorAll(
//             "[contenteditable]"
//         )
//         .forEach(
//             function (element) {

//                 element.removeAttribute(
//                     "contenteditable"
//                 );

//             }
//         );


//     /*
//      * Remove builder-only inputs.
//      */

//     clone
//         .querySelectorAll(
//             ".html-editor-input"
//         )
//         .forEach(
//             function (element) {

//                 element.remove();

//             }
//         );


//     return clone.innerHTML;

// }

// function previewVisualHtml() {

//     const html =
//         getVisualBuilderHtml();


//     if (!html.trim()) {

//         alert(
//             "Create an HTML design first."
//         );

//         return;

//     }


//     const previewWindow =
//         window.open(
//             "",
//             "_blank"
//         );


//     if (!previewWindow) {

//         alert(
//             "Popup blocked by browser."
//         );

//         return;

//     }


//     previewWindow.document.open();


//     previewWindow.document.write(
//         `
// <!DOCTYPE html>
// <html>
// <head>

// <meta charset="UTF-8">

// <meta
//     name="viewport"
//     content="width=device-width, initial-scale=1.0"
// >

// <title>Preview</title>

// <style>

// body {

//     margin: 0;
//     padding: 30px;

//     font-family:
//         Arial,
//         sans-serif;

// }

// .html-horizontal-row {

//     display: flex;

//     gap: 15px;

//     flex-wrap: wrap;

//     align-items: flex-start;

// }

// .html-horizontal-row > * {

//     flex: 1 1 200px;

// }

// table {

//     width: 100%;

//     border-collapse: collapse;

// }

// th,
// td {

//     border:
//         1px solid #cbd5e1;

//     padding: 10px;

// }

// .html-header-element {

//     padding: 20px;

//     border-radius: 12px;

// }

// .html-footer-element {

//     padding: 20px;

//     border-radius: 12px;

// }

// </style>

// </head>

// <body>

// ${html}

// </body>

// </html>
// `
//     );


//     previewWindow.document.close();

// }

/* =========================================================
   CSV ESCAPING
========================================================= */

function escapeCsvValue(value) {

    const text =
        String(value ?? "");


    if (
        text.includes(",") ||
        text.includes('"') ||
        text.includes("\n") ||
        text.includes("\r")
    ) {

        return (
            '"' +
            text.replace(
                /"/g,
                '""'
            ) +
            '"'
        );

    }


    return text;
}

/* ============================================================
   BUILD TABULAR DATA FROM KEY/VALUE ROWS
============================================================ */
function createAdditionalValueButton() {

    const button =
        document.createElement("button");

    button.type = "button";

    button.className =
        "non-sql-add-value-btn";

    button.textContent = "+";

    button.title =
        "Add another value";

    button.setAttribute(
        "aria-label",
        "Add another value"
    );

    return button;
}

function buildNonSqlTableFromKeyValue() {
    nonSqlTableState.columns = [];
    nonSqlTableState.rows = [];

    const sourceRows = document.querySelectorAll(".key-value-row");
    const propertyItems = [];
    let objectCount = 0;

    sourceRows.forEach(row => {
        const keyInput = row.querySelector(".row-key");
        const valueInputs = row.querySelectorAll(".row-data-value");
        const typeSelect = row.querySelector(".row-data-type");
        const key = String(keyInput?.value || "").trim();
        if (!key) return;

        const values = Array.from(valueInputs).map(input => input.value ?? "");
        if (!values.length) values.push("");
        const type = typeSelect?.value || "string";
        propertyItems.push({ key, values, type });
        objectCount = Math.max(objectCount, values.length);

        if (!nonSqlTableState.columns.some(column => column.key === key)) {
            nonSqlTableState.columns.push({ key, type });
        }
    });

    for (let objectIndex = 0; objectIndex < objectCount; objectIndex++) {
        const record = {};
        propertyItems.forEach(item => {
            record[item.key] = {
                value: item.values[objectIndex] ?? "",
                type: item.type
            };
        });
        nonSqlTableState.rows.push(record);
    }

    renderNonSqlTablePreview();
}

/* ============================================================
   NON-SQL TABLE PREVIEW
============================================================ */

function renderNonSqlTablePreview() {

    let container =
        document.getElementById(
            "nonSqlTablePreview"
        );
  if (
        typeof updateNonSqlTablePreview ===
        "function"
    ) {

        updateNonSqlTablePreview();

    }

    /*
     * Create container only once.
     */

    if (!container) {

        container =
            document.createElement("div");

        container.id =
            "nonSqlTablePreview";

        container.className =
            "non-sql-table-preview";


        const keyValueTab =
            document.getElementById(
                "key-value-tab"
            );

        if (keyValueTab) {

            keyValueTab.appendChild(
                container
            );

        }

    }


    container.innerHTML = "";


    if (
        nonSqlTableState.columns.length === 0
    ) {

        container.style.display =
            "none";

        return;
    }


    container.style.display =
        "block";


    const title =
        document.createElement("h3");

    title.textContent =
        "Tabular Data Preview";

    container.appendChild(title);


    const description =
        document.createElement("p");

    description.textContent =
        "Repeated keys are automatically placed into successive records.";

    container.appendChild(
        description
    );


    const wrapper =
        document.createElement("div");

    wrapper.className =
        "non-sql-table-wrapper";


    const table =
        document.createElement("table");

    table.className =
        "non-sql-preview-table";


    /*
     * HEADER
     */

    const thead =
        document.createElement("thead");

    const headerRow =
        document.createElement("tr");


    nonSqlTableState.columns.forEach(
        column => {

            const th =
                document.createElement("th");

            th.textContent =
                column.key;

            headerRow.appendChild(th);

        }
    );


    const actionTh =
        document.createElement("th");

    actionTh.textContent =
        "Row";

    headerRow.appendChild(
        actionTh
    );


    thead.appendChild(
        headerRow
    );

    table.appendChild(
        thead
    );


    /*
     * BODY
     */

    const tbody =
        document.createElement("tbody");


    nonSqlTableState.rows.forEach(
        (record, rowIndex) => {

            const tr =
                document.createElement("tr");


            nonSqlTableState.columns.forEach(
                column => {

                    const td =
                        document.createElement("td");

                    const cell =
                        record[
                            column.key
                        ];


                    const input =
                        document.createElement(
                            "input"
                        );

                    input.type =
                        "text";

                    input.value =
                        cell
                            ? cell.value
                            : "";

                    input.dataset.key =
                        column.key;

                    input.dataset.rowIndex =
                        rowIndex;


                    input.addEventListener(
                        "input",
                        function () {

                            if (
                                nonSqlTableState.rows[
                                    rowIndex
                                ][column.key]
                            ) {

                                nonSqlTableState.rows[
                                    rowIndex
                                ][column.key].value =
                                    this.value;

                            } else {

                                nonSqlTableState.rows[
                                    rowIndex
                                ][column.key] = {

                                    value:
                                        this.value,

                                    type:
                                        column.type

                                };

                            }

                        }
                    );


                    td.appendChild(
                        input
                    );

                    tr.appendChild(
                        td
                    );

                }
            );


            const actionTd =
                document.createElement("td");

            actionTd.textContent =
                rowIndex + 1;


            tr.appendChild(
                actionTd
            );


            tbody.appendChild(
                tr
            );

        }
    );


    table.appendChild(
        tbody
    );


    wrapper.appendChild(
        table
    );

    container.appendChild(
        wrapper
    );
}


function renderNonSqlValueGroup(
    item,
    valueContainer
) {

    /*
     * =====================================================
     * SAFETY
     * =====================================================
     */

    if (!item) {

        return;

    }


    if (!valueContainer) {

        console.warn(
            "renderNonSqlValueGroup: valueContainer missing.",
            item
        );

        return;

    }


    /*
     * =====================================================
     * CLEAR EXISTING VALUES
     * =====================================================
     */

    valueContainer.innerHTML = "";


    /*
     * =====================================================
     * INITIALIZE VALUES
     * =====================================================
     */

    if (
        !Array.isArray(
            item.values
        )
    ) {

        item.values = [

            item.value ?? ""

        ];

    }


    if (
        item.values.length === 0
    ) {

        item.values = [

            item.value ?? ""

        ];

    }


    /*
     * =====================================================
     * RENDER EACH VALUE
     * =====================================================
     */

    item.values.forEach(
        (
            value,
            valueIndex
        ) => {

            const valueRow =
                document.createElement(
                    "div"
                );


            valueRow.className =
                "non-sql-value-row";


            /*
             * =================================================
             * VALUE INPUT
             * =================================================
             */

            const input =
                document.createElement(
                    "input"
                );


            input.type =
                "text";


            input.className =
                "row-data-value";


            input.value =
                value ?? "";


            input.placeholder =
                "Enter value";


            /*
             * =================================================
             * INPUT CHANGE
             * =================================================
             */

            input.addEventListener(
                "input",
                function () {

                    /*
                     * Update the correct
                     * value position.
                     */

                    item.values[
                        valueIndex
                    ] =
                        this.value;


                    /*
                     * Keep old single-value
                     * property synchronized.
                     */

                    item.value =
                        item.values[0] ?? "";


                    /*
                     * Refresh preview.
                     */

                    if (
                        typeof updateNonSqlTablePreview ===
                        "function"
                    ) {

                        updateNonSqlTablePreview();

                    }

                }
            );


            valueRow.appendChild(
                input
            );


            /*
             * =================================================
             * PLUS BUTTON
             * =================================================
             */

            const addButton =
                createAdditionalValueButton();


            addButton.addEventListener(
                "click",
                function () {

                    /*
                     * Insert a new value
                     * immediately after
                     * the clicked value.
                     */

                    item.values.splice(
                        valueIndex + 1,
                        0,
                        ""
                    );


                    /*
                     * Keep first value
                     * synchronized.
                     */

                    item.value =
                        item.values[0] ?? "";


                    /*
                     * Re-render this value group.
                     */

                    renderNonSqlValueGroup(
                        item,
                        valueContainer
                    );


                    /*
                     * Refresh tabular preview.
                     */

                    if (
                        typeof updateNonSqlTablePreview ===
                        "function"
                    ) {

                        updateNonSqlTablePreview();

                    }

                }
            );


            valueRow.appendChild(
                addButton
            );


            /*
             * =================================================
             * REMOVE BUTTON
             *
             * Only show when more than
             * one value exists.
             * =================================================
             */

            if (
                item.values.length > 1
            ) {

                const removeButton =
                    document.createElement(
                        "button"
                    );


                removeButton.type =
                    "button";


                removeButton.className =
                    "non-sql-remove-value-btn";


                removeButton.textContent =
                    "×";


                removeButton.title =
                    "Remove value";


                removeButton.setAttribute(
                    "aria-label",
                    "Remove value"
                );


                removeButton.addEventListener(
                    "click",
                    function () {

                        /*
                         * Remove selected value.
                         */

                        item.values.splice(
                            valueIndex,
                            1
                        );


                        /*
                         * Always retain
                         * at least one value.
                         */

                        if (
                            item.values.length === 0
                        ) {

                            item.values = [
                                ""
                            ];

                        }


                        /*
                         * Synchronize
                         * compatibility property.
                         */

                        item.value =
                            item.values[0] ?? "";


                        /*
                         * Re-render.
                         */

                        renderNonSqlValueGroup(
                            item,
                            valueContainer
                        );


                        /*
                         * Refresh preview.
                         */

                        if (
                            typeof updateNonSqlTablePreview ===
                            "function"
                        ) {

                            updateNonSqlTablePreview();

                        }

                    }
                );


                valueRow.appendChild(
                    removeButton
                );

            }


            /*
             * =================================================
             * ADD VALUE ROW TO CONTAINER
             * =================================================
             */

            valueContainer.appendChild(
                valueRow
            );

        }
    );

}

function updateNonSqlTablePreview() {

    const data =
        typeof collectNonSqlDataFromDOM === "function"
            ? collectNonSqlDataFromDOM()
            : [];

    let preview =
        document.getElementById(
            "nonSqlTablePreview"
        );

    /*
     * Create preview container once.
     */
    if (!preview) {

        preview =
            document.createElement("div");

        preview.id =
            "nonSqlTablePreview";

        preview.className =
            "non-sql-table-preview";

        const keyValueTable =
            document.querySelector(
                ".key-value-table-wrapper"
            );

        if (keyValueTable) {

            keyValueTable.insertAdjacentElement(
                "afterend",
                preview
            );

        } else {

            return;
        }
    }

    /*
     * Clear old preview.
     */
    preview.innerHTML = "";

    /*
     * No data.
     */
    if (
        !Array.isArray(data) ||
        data.length === 0
    ) {

        preview.style.display =
            "none";

        return;
    }

    /*
     * Convert column-oriented key/value
     * data into record-oriented rows.
     *
     * Example:
     *
     * name = [John, Mary, Alex]
     * age  = [20, 25, 30]
     *
     * becomes:
     *
     * [
     *   {name:"John", age:"20"},
     *   {name:"Mary", age:"25"},
     *   {name:"Alex", age:"30"}
     * ]
     */
    const rows =
        convertColumnDataToRows(data);

    if (!rows.length) {

        preview.style.display =
            "none";

        return;
    }

    /*
     * Get columns.
     */
    const columns =
        Array.from(
            new Set(
                rows.flatMap(
                    row =>
                        Object.keys(row)
                )
            )
        );

    /*
     * Main preview card.
     */
    const card =
        document.createElement("div");

    card.className =
        "non-sql-preview-card";

    /*
     * Header.
     */
    const heading =
        document.createElement("div");

    heading.className =
        "non-sql-preview-heading";

    heading.innerHTML =
        `
            <div>
                <h3>Tabular Preview</h3>
                <p>
                    Your repeated key/value entries are
                    displayed as records.
                </p>
            </div>
        `;

    /*
     * Download button.
     */
    const downloadButton =
        createPreviewDownloadButton();

    heading.appendChild(
        downloadButton
    );

    card.appendChild(
        heading
    );

    /*
     * Table wrapper.
     */
    const wrapper =
        document.createElement("div");

    wrapper.className =
        "non-sql-preview-table-wrapper";

    /*
     * Table.
     */
    const table =
        document.createElement("table");

    table.className =
        "non-sql-preview-table";

    /*
     * -------------------------
     * THEAD
     * -------------------------
     */

    const thead =
        document.createElement("thead");

    const headerRow =
        document.createElement("tr");

    columns.forEach(
        function (column) {

            const th =
                document.createElement("th");

            th.textContent =
                column;

            headerRow.appendChild(
                th
            );

        }
    );

    /*
     * Row number column.
     */
    const rowNumberTh =
        document.createElement("th");

    rowNumberTh.textContent =
        "#";

    headerRow.appendChild(
        rowNumberTh
    );

    thead.appendChild(
        headerRow
    );

    table.appendChild(
        thead
    );

    /*
     * -------------------------
     * TBODY
     * -------------------------
     */

    const tbody =
        document.createElement("tbody");

    rows.forEach(
        function (row, rowIndex) {

            const tr =
                document.createElement("tr");

            columns.forEach(
                function (column) {

                    const td =
                        document.createElement("td");

                    const input =
                        document.createElement(
                            "input"
                        );

                    input.type =
                        "text";

                    input.className =
                        "non-sql-preview-cell";

                    input.value =
                        row[column] ?? "";

                    input.dataset.rowIndex =
                        rowIndex;

                    input.dataset.column =
                        column;

                    /*
                     * Allow editing directly
                     * inside preview.
                     */
                    input.addEventListener(
                        "input",
                        function () {

                            // updateNonSqlValueFromPreview(
                            //     data,
                            //     rowIndex,
                            //     column,
                            //     this.value
                            // );

                        }
                    );

                    td.appendChild(
                        input
                    );

                    tr.appendChild(
                        td
                    );

                }
            );

            /*
             * Row number.
             */
            const rowNumberTd =
                document.createElement("td");

            rowNumberTd.className =
                "non-sql-preview-row-number";

            rowNumberTd.textContent =
                rowIndex + 1;

            tr.appendChild(
                rowNumberTd
            );

            tbody.appendChild(
                tr
            );

        }
    );

    table.appendChild(
        tbody
    );

    wrapper.appendChild(
        table
    );

    card.appendChild(
        wrapper
    );

    preview.appendChild(
        card
    );

    preview.style.display =
        "block";
}

function updateNonSqlValueFromPreview(
    data,
    rowIndex,
    column,
    value
) {

    const item =
        data.find(
            entry =>
                String(entry.key ?? "").trim() ===
                column
        );

    if (!item) {
        return;
    }

    if (
        !Array.isArray(item.values)
    ) {

        item.values = [
            item.value ?? ""
        ];
    }

    item.values[rowIndex] =
        value;

    /*
     * Keep old value property synchronized.
     */
    item.value =
        item.values[0] ?? "";

    /*
     * Re-render preview.
     */
    updateNonSqlTablePreview();
}

// function downloadNonSqlPreview(format) {

//     const data =
//         collectNonSqlDataFromDOM();

//     if (
//         !Array.isArray(data) ||
//         data.length === 0
//     ) {
//         alert("There is no preview data to download.");
//         return;
//     }

//     const rowCount =
//         Math.max(
//             0,
//             ...data.map(item =>
//                 Array.isArray(item.values)
//                     ? item.values.length
//                     : 1
//             )
//         );

//     const rows = [];

//     for (
//         let rowIndex = 0;
//         rowIndex < rowCount;
//         rowIndex++
//     ) {

//         const row = {};

//         data.forEach(item => {

//             const key =
//                 String(item.key || "").trim();

//             if (!key) return;

//             const values =
//                 Array.isArray(item.values)
//                     ? item.values
//                     : [item.value ?? ""];

//             row[key] =
//                 values[rowIndex] ?? "";

//         });

//         rows.push(row);
//     }


//     let content = "";
//     let filename = "";
//     let mime = "";


//     if (format === "json") {

//         content =
//             JSON.stringify(
//                 rows,
//                 null,
//                 4
//             );

//         filename =
//             "generated-data.json";

//         mime =
//             "application/json";

//     }


//     else if (format === "csv") {

//         const headers =
//             Object.keys(rows[0] || {});

//         const csvRows = [];

//         csvRows.push(
//             headers.join(",")
//         );

//         rows.forEach(row => {

//             csvRows.push(
//                 headers.map(
//                     header =>
//                         csvEscape(
//                             row[header]
//                         )
//                 ).join(",")
//             );

//         });

//         content =
//             csvRows.join("\n");

//         filename =
//             "generated-data.csv";

//         mime =
//             "text/csv";

//     }


//     else if (format === "txt") {

//         content =
//             rows.map(
//                 (row, index) => {

//                     return (
//                         `Row ${index + 1}\n` +
//                         Object.entries(row)
//                             .map(
//                                 ([key, value]) =>
//                                     `${key}: ${value}`
//                             )
//                             .join("\n")
//                     );

//                 }
//             ).join("\n\n");

//         filename =
//             "generated-data.txt";

//         mime =
//             "text/plain";

//     }


//     const blob =
//         new Blob(
//             [content],
//             { type: mime }
//         );

//     const url =
//         URL.createObjectURL(blob);

//     const link =
//         document.createElement("a");

//     link.href = url;

//     link.download =
//         filename;

//     document.body.appendChild(link);

//     link.click();

//     link.remove();

//     URL.revokeObjectURL(url);

// }

function downloadNonSqlPreview(format) {

    const data =
        typeof collectNonSqlDataFromDOM === "function"
            ? collectNonSqlDataFromDOM()
            : [];


    if (
        !Array.isArray(data) ||
        data.length === 0
    ) {

        alert(
            "There is no preview data to download."
        );

        return;

    }


    /*
     * Convert repeated-key columns
     * into actual records.
     *
     * Example:
     *
     * name = Priya
     * name = Chia
     *
     * age = 25
     * age = 30
     *
     * becomes:
     *
     * [
     *   {name:"Priya", age:"25"},
     *   {name:"Chia", age:"30"}
     * ]
     */
    const rowCount =
        Math.max(
            0,
            ...data.map(
                function(item) {

                    return Array.isArray(
                        item.values
                    )
                        ? item.values.length
                        : 1;

                }
            )
        );


    const rows = [];


    for (
        let rowIndex = 0;
        rowIndex < rowCount;
        rowIndex++
    ) {

        const row = {};


        data.forEach(
            function(item) {

                const key =
                    String(
                        item.key || ""
                    ).trim();


                if (!key) {
                    return;
                }


                const values =
                    Array.isArray(
                        item.values
                    )
                        ? item.values
                        : [
                            item.value ?? ""
                        ];


                row[key] =
                    values[rowIndex] ?? "";

            }
        );


        rows.push(row);

    }


    /*
     * ============================
     * CSV
     * ============================
     */
    if (format === "csv") {

        const headers =
            Array.from(
                new Set(
                    rows.flatMap(
                        function(row) {

                            return Object.keys(
                                row
                            );

                        }
                    )
                )
            );


        const csvRows = [];


        csvRows.push(
            headers
                .map(
                    function(header) {

                        return escapeCsvValue(
                            header
                        );

                    }
                )
                .join(",")
        );


        rows.forEach(
            function(row) {

                csvRows.push(
                    headers
                        .map(
                            function(header) {

                                return escapeCsvValue(
                                    row[header] ?? ""
                                );

                            }
                        )
                        .join(",")
                );

            }
        );


        downloadBlob(
            csvRows.join("\r\n"),
            "tabular-preview.csv",
            "text/csv;charset=utf-8;"
        );


        return;

    }

function downloadBlob(
    content,
    filename,
    mime
) {

    const blob =
        new Blob(
            [content],
            {
                type: mime
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement("a");


    link.href =
        url;

    link.download =
        filename;


    document.body.appendChild(
        link
    );


    link.click();

    link.remove();


    setTimeout(
        function() {

            URL.revokeObjectURL(
                url
            );

        },
        100
    );

}

function printNonSqlPreviewAsPdf(rows) {

    if (
        !Array.isArray(rows) ||
        rows.length === 0
    ) {

        alert(
            "There is no preview data to print."
        );

        return;

    }


    const columns =
        Array.from(
            new Set(
                rows.flatMap(
                    function(row) {

                        return Object.keys(
                            row
                        );

                    }
                )
            )
        );


    let html = "";


    html += `
        <!DOCTYPE html>

        <html>

        <head>

            <meta charset="UTF-8">

            <title>
                Tabular Preview
            </title>

            <style>

                body {
                    font-family:
                        Arial,
                        sans-serif;

                    padding:
                        30px;
                }

                h1 {
                    margin-bottom:
                        20px;
                }

                table {
                    width:
                        100%;

                    border-collapse:
                        collapse;
                }

                th,
                td {
                    border:
                        1px solid #999;

                    padding:
                        8px;

                    text-align:
                        left;
                }

                th {
                    background:
                        #eef3ff;

                    font-weight:
                        700;
                }

                tr:nth-child(even) {
                    background:
                        #f8f9fc;
                }

            </style>

        </head>

        <body>

            <h1>
                Tabular Preview
            </h1>

            <table>

                <thead>

                    <tr>
    `;


    columns.forEach(
        function(column) {

            html +=
                "<th>" +
                generatorEscapeHtml(
                    column
                ) +
                "</th>";

        }
    );


    html += `
                    </tr>

                </thead>

                <tbody>
    `;


    rows.forEach(
        function(row) {

            html += "<tr>";


            columns.forEach(
                function(column) {

                    html +=
                        "<td>" +
                        generatorEscapeHtml(
                            row[column] ?? ""
                        ) +
                        "</td>";

                }
            );


            html += "</tr>";

        }
    );


    html += `
                </tbody>

            </table>

        </body>

        </html>
    `;


    const printWindow =
        window.open(
            "",
            "_blank",
            "width=1000,height=700"
        );


    if (!printWindow) {

        alert(
            "Please allow popups to print the PDF."
        );

        return;

    }


    printWindow.document.open();

    printWindow.document.write(
        html
    );

    printWindow.document.close();


    printWindow.focus();


    setTimeout(
        function() {

            printWindow.print();

        },
        500
    );

}
    /*
     * ============================
     * TXT
     * ============================
     */
    if (format === "txt") {

        const text =
            rows
                .map(
                    function(row, index) {

                        const lines = [];

                        lines.push(
                            "Row " +
                            (index + 1)
                        );

                        Object.entries(
                            row
                        ).forEach(
                            function(
                                [key, value]
                            ) {

                                lines.push(
                                    key +
                                    ": " +
                                    value
                                );

                            }
                        );


                        return lines.join(
                            "\n"
                        );

                    }
                )
                .join(
                    "\n\n"
                );


        downloadBlob(
            text,
            "tabular-preview.txt",
            "text/plain;charset=utf-8;"
        );


        return;

    }


    /*
     * ============================
     * PDF
     * ============================
     */
    if (format === "pdf") {

        printNonSqlPreviewAsPdf(
            rows
        );

        return;

    }

}

function csvEscape(value) {

    const text =
        String(value ?? "");

    if (
        /[",\n]/.test(text)
    ) {

        return (
            '"' +
            text.replace(
                /"/g,
                '""'
            ) +
            '"'
        );

    }

    return text;
}

let htmlElementCounter = 0;

const htmlBuilderState = {

    elements: [],

    selectedId: null

};

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const csvBtn =
            document.getElementById(
                "downloadPreviewCsvBtn"
            );

        const txtBtn =
            document.getElementById(
                "downloadPreviewTxtBtn"
            );


        if (csvBtn) {

            csvBtn.addEventListener(
                "click",
                () =>
                    downloadNonSqlPreview(
                        "csv"
                    )
            );

        }



        if (txtBtn) {

            txtBtn.addEventListener(
                "click",
                () =>
                    downloadNonSqlPreview(
                        "txt"
                    )
            );

        }
           const targetSelect =
            document.querySelector(
                "#targetType"
            ) ||
            document.querySelector(
                ".target-type"
            ) ||
            window.targetType;


        if (targetSelect) {

            window.targetType =
                targetSelect;


            targetSelect.addEventListener(
                "change",
                function () {

                    updateVisualBuilderVisibility();

                }
            );
        }

        /*
         * Set correct state immediately
         * when the page loads.
         */
    
        if (
            typeof updateVisualBuilderVisibility ===
            "function"
        ) {

            updateVisualBuilderVisibility();

        }
       initializeHtmlBuilderToolbar();  
 initializeGeneratorTargetFromUrl();
  initializeVisualHtmlCssBuilder();
   if (
            window.targetType &&
            window.targetType.value === "html"
        ) {

          //  initializeHtmlDesignBuilder();

        }

    }
);


function collectNonSqlDataFromDOM() {

    const data =
        collectGeneratorData();


    return data.map(
        item => {

            const values =
                Array.isArray(
                    item.values
                )
                    ? item.values
                    : [
                        item.value ?? ""
                    ];


            return {

                key:
                    item.key,

                value:
                    values[0] ?? "",

                values:
                    values,

                type:
                    item.type || "string"

            };

        }
    );

}
/* ============================================================
 * COMMON HELPERS
 * ============================================================ */

function generatorEscapeHtml(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;")
         .replace(
            /'/g,
            "&#039;"
        );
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
function generateJson(data) {

    if (!Array.isArray(data)) {
        return "[]";
    }

    /*
     * Find the largest number of values
     * among all keys.
     */
    const rowCount =
        Math.max(
            0,
            ...data.map(item => {

                if (
                    Array.isArray(item.values)
                ) {
                    return item.values.length;
                }

                return 1;

            })
        );


    const result = [];


    /*
     * Convert column-oriented data:
     *
     * name -> [priya, kaya, isha]
     * age  -> [20, 25, 40]
     *
     * into row-oriented objects:
     *
     * {
     *   name: priya,
     *   age: 20
     * }
     */

    for (
        let rowIndex = 0;
        rowIndex < rowCount;
        rowIndex++
    ) {

        const rowObject = {};


        data.forEach(
            item => {

                const key =
                    String(
                        item.key ?? ""
                    ).trim();


                if (!key) {
                    return;
                }


                const values =
                    Array.isArray(
                        item.values
                    )
                        ? item.values
                        : [
                            item.value ?? ""
                        ];


                rowObject[key] =
                    values[rowIndex] ?? "";

            }
        );


        result.push(
            rowObject
        );

    }


    return JSON.stringify(
        result,
        null,
        4
    );

}

/* ============================================================
 * YAML
 * ============================================================ */

function generateYAML(data) {
    const columns = (Array.isArray(data) ? data : []).filter(item => String(item.key ?? "").trim());
    if (!columns.length) return "";
    const maxRows = Math.max(1, ...columns.map(item => Array.isArray(item.values) ? item.values.length : 1));
    const lines = [];
    for (let rowIndex = 0; rowIndex < maxRows; rowIndex++) {
        lines.push("-");
        columns.forEach(column => {
            const values = Array.isArray(column.values) ? column.values : [column.value ?? ""];
            const raw = values[rowIndex] ?? "";
            const value = generatorConvertValue(raw, column.type);
            const key = String(column.key).replace(/[\\\n\r]/g, "_");
            lines.push(`  ${key}: ${value === null ? "null" : generatorEscapeYaml(value)}`);
        });
    }
    return lines.join("\n");
}
// Backward-compatible alias for callers using the older casing.
function generateYaml(data) { return generateYAML(data); }

/* ============================================================
 * CSV
 * ============================================================ */

function generateCsv(data) {

    const columns =
        data.filter(item =>
            String(item.key ?? "").trim() !== ""
        );


    if (columns.length === 0) {
        return "";
    }


    const headers =
        columns.map(item =>
            generatorEscapeCsv(
                item.key
            )
        );


    const maxRows =
        Math.max(
            ...columns.map(item => {

                const values =
                    Array.isArray(item.values)
                        ? item.values
                        : [item.value];

                return values.length;

            })
        );


    const rows = [];


    for (
        let rowIndex = 0;
        rowIndex < maxRows;
        rowIndex++
    ) {

        const row =
            columns.map(item => {

                const values =
                    Array.isArray(item.values)
                        ? item.values
                        : [item.value];


                return generatorEscapeCsv(
                    values[rowIndex] ?? ""
                );

            });


        rows.push(
            row.join(",")
        );

    }


    return [
        headers.join(","),
        ...rows
    ].join("\n");
}


/* ============================================================
 * XML
 * ============================================================ */

function generateXml(data) {
    const columns = (Array.isArray(data) ? data : []).filter(item => String(item.key ?? "").trim());
    const maxRows = Math.max(1, ...columns.map(item => Array.isArray(item.values) ? item.values.length : 1));
    const lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<data>'];
    for (let rowIndex = 0; rowIndex < maxRows; rowIndex++) {
        lines.push('    <object>');
        columns.forEach(item => {
            const key = String(item.key).replace(/[^A-Za-z0-9_.-]/g, "_");
            const values = Array.isArray(item.values) ? item.values : [item.value ?? ""];
            lines.push(`        <${key}>${generatorEscapeXml(values[rowIndex] ?? "")}</${key}>`);
        });
        lines.push('    </object>');
    }
    lines.push('</data>');
    return lines.join("\n");
}

/* ============================================================
 * TXT
 * ============================================================ */

function generateTxt(data) {

    const columns =
        data.filter(item =>
            String(item.key ?? "").trim() !== ""
        );


    if (columns.length === 0) {
        return "";
    }


    const maxRows =
        Math.max(
            ...columns.map(item => {

                const values =
                    Array.isArray(item.values)
                        ? item.values
                        : [item.value];

                return values.length;

            })
        );


    const lines = [];


    for (
        let rowIndex = 0;
        rowIndex < maxRows;
        rowIndex++
    ) {

        columns.forEach(item => {

            const values =
                Array.isArray(item.values)
                    ? item.values
                    : [item.value];


            lines.push(
                `${item.key}: ${values[rowIndex] ?? ""}`
            );

        });


        if (
            rowIndex < maxRows - 1
        ) {

            lines.push("");

        }

    }


    return lines.join("\n");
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

    lines.push("// Generated object with actual values");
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

    lines.push("// Generated object with actual values");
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

    lines.push("// Generated object with actual values");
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

    lines.push("<!DOCTYPE html>");
    lines.push('<html lang="en">');

    lines.push("<head>");
    lines.push('    <meta charset="UTF-8">');
    lines.push(
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0">'
    );
    lines.push(
        "    <title>Generated Design</title>"
    );
    lines.push("</head>");

    lines.push("");
    lines.push("<body>");

    lines.push(
        '    <main class="generated-page">'
    );

    lines.push(
        '        <section class="generated-layout">'
    );


    /*
     * =========================================================
     * GENERATE EACH HTML ELEMENT
     * =========================================================
     */

    data.forEach(
        function (item, index) {

            const key =
                String(
                    item.key ?? ""
                ).trim();


            if (!key) {
                return;
            }


            /*
             * -------------------------------------------------
             * VALUES
             * -------------------------------------------------
             */

            const values =
                Array.isArray(item.values) &&
                item.values.length > 0
                    ? item.values
                    : [
                        item.value ?? ""
                    ];


            /*
             * -------------------------------------------------
             * SAFE NAME
             * -------------------------------------------------
             */

            const safeName =
                key
                    .toLowerCase()
                    .replace(
                        /[^a-z0-9_-]+/g,
                        "-"
                    )
                    .replace(
                        /^-+|-+$/g,
                        "");


            /*
             * -------------------------------------------------
             * SELECTED DATATYPE
             * -------------------------------------------------
             */

            const dataType =
                String(
                    item.type ?? ""
                )
                .trim()
                .toLowerCase();


            /*
             * -------------------------------------------------
             * DETERMINE HTML TAG
             * -------------------------------------------------
             */

           let tag = "p";

switch (dataType) {

    case "text":
        tag = "span";
        break;

    case "heading":
        tag = "h1";
        break;

    case "paragraph":
        tag = "p";
        break;

    case "link":
        tag = "a";
        break;

    case "image":
        tag = "img";
        break;

    case "button":
        tag = "button";
        break;

    case "input":
        tag = "input";
        break;

    case "textarea":
        tag = "textarea";
        break;

    case "select":
        tag = "select";
        break;

    case "checkbox":
        tag = "input";
        break;

    case "radio":
        tag = "input";
        break;

    case "form":
        tag = "form";
        break;

    case "table":
        tag = "table";
        break;

    case "list":
        tag = "ul";
        break;

    case "video":
        tag = "video";
        break;

    case "audio":
        tag = "audio";
        break;

    case "iframe":
        tag = "iframe";
        break;

    case "div":
        tag = "div";
        break;

    case "section":
        tag = "section";
        break;

    case "article":
        tag = "article";
        break;

    case "header":
        tag = "header";
        break;

    case "footer":
        tag = "footer";
        break;

    case "nav":
        tag = "nav";
        break;

    case "main":
        tag = "main";
        break;

    case "label":
        tag = "label";
        break;

    case "email":
        tag = "input";
        break;

    case "password":
        tag = "input";
        break;

    case "number":
        tag = "input";
        break;

    case "date":
        tag = "input";
        break;

    case "datetime":
        tag = "input";
        break;

    case "file":
        tag = "input";
        break;

    case "hidden":
        tag = "input";
        break;

    default:
        tag = "p";
}

let inputType = "";

switch (dataType) {

    case "email":
        inputType = "email";
        break;

    case "password":
        inputType = "password";
        break;

    case "number":
        inputType = "number";
        break;

    case "date":
        inputType = "date";
        break;

    case "datetime":
        inputType = "datetime-local";
        break;

    case "file":
        inputType = "file";
        break;

    case "hidden":
        inputType = "hidden";
        break;

    case "checkbox":
        inputType = "checkbox";
        break;

    case "radio":
        inputType = "radio";
        break;

    case "input":
        inputType = "text";
        break;

    default:
        inputType = "";
}


            /*
             * -------------------------------------------------
             * GENERATE VALUES
             * -------------------------------------------------
             */

            values.forEach(
function (
value,
valueIndex
) {

const rawValue =
String(
value ?? ""
);

const escapedValue =
generatorEscapeHtml(
rawValue
);

/*
* -------------------------------------------------
* REAL HTML ID
* -------------------------------------------------
*/

const elementId =
"generated-" +
safeName +
"-" +
index +
"-" +
valueIndex;

/*
* -------------------------------------------------
* REAL HTML CLASS
* -------------------------------------------------
*/

const elementClass =
"generated-item " +
"generated-" +
safeName;

/*
* -------------------------------------------------
* INTERNAL EDITOR ID
*
* Used ONLY by the visual editor.
* It should never appear in final CSS.
* -------------------------------------------------
*/

const nodeId =
"node-" +
index +
"-" +
valueIndex;

/*
* =================================================
* SPECIAL ELEMENTS
* =================================================
*/

/*
* =========================================================
* SPECIAL HTML ELEMENTS
* =========================================================
*/

/*
* IMAGE
*/
if (tag === "img") {

lines.push(
`
<img id="${elementId}" class="${elementClass}" src="${escapedValue}" alt="${generatorEscapeHtml(key)}" data-node-id="${nodeId}">
`
    );

}

/*
 * INPUT
 */
else if (tag === "input") {

    lines.push(
        `
<label for="${elementId}">Input</label>
<input id="${elementId}" class="${elementClass}" type="${inputType}" value="${escapedValue}" data-node-id="${nodeId}">
`
    );

}

/*
 * LINK
 */
    else if (tag === "a") {

    lines.push(
        `
<a id="${elementId}" class="${elementClass}" href="${escapedValue}" data-node-id="${nodeId}">
    ${generatorEscapeHtml(key)}
</a>
`
);

}

/*
* BUTTON
*/
  else if (tag === "button") {

lines.push(
`
<button id="${elementId}" class="${elementClass}" type="button" data-node-id="${nodeId}">${escapedValue}</button>
`
);

}

/*
* TEXTAREA
*/
  else if (tag === "textarea") {

lines.push(
`
<textarea id="${elementId}" class="${elementClass}" data-node-id="${nodeId}">
    ${escapedValue}
</textarea>
`
);

}

/*
* SELECT
*/
  else if (tag === "select") {

lines.push(
`
<select id="${elementId}" class="${elementClass}" data-node-id="${nodeId}">
    `
    );

    lines.push(
        `
    <option value="${escapedValue}">${escapedValue}</option>
    `
    );

    lines.push(
        `
</select>
`
);

}

/*
* LIST
*/
  else if (tag === "ul" || tag === "ol") {

lines.push(
` `
);

values.forEach(
function (listValue) {

lines.push(
`
<li>${generatorEscapeHtml(listValue ?? "")}</li>
`
);

}
);

lines.push(
` `
);

}

/*
* VIDEO
*/
  else if (tag === "video") {

lines.push(
`
<video id="${elementId}" class="${elementClass}" controlsdata-node-id="${nodeId}">
    `
    );

    lines.push(
    `
    <source src="${escapedValue}">
    `
    );

    lines.push(
    `
</video>
`
);

}

/*
* AUDIO
*/
  else if (tag === "audio") {

lines.push(
`
<audio id="${elementId}" class="${elementClass}" controlsdata-node-id="${nodeId}">
    `
    );

    lines.push(
    `
    <source src="${escapedValue}">
    `
    );

    lines.push(
    `
</audio>
`
);

}

/*
* IFRAME
*/
  else if (tag === "iframe") {

lines.push(
`
<iframe id="${elementId}" class="${elementClass}" src="${escapedValue}" data-node-id="${nodeId}"
    title="Embedded content">
</iframe>
`
);

}

/*
* SELF-CONTAINING STRUCTURAL ELEMENTS
*/
  else {

lines.push(
` ${escapedValue}`
);

}
});

        }
    );


    lines.push(
        "        </section>"
    );

    lines.push(
        "    </main>"
    );

    lines.push("");
    lines.push("</body>");
    lines.push("</html>");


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

    lines.push("// Generated object with actual values");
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

function generateByTargetSingle(data, target) {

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

let htmlDesignBuilderInitialized =
    false;

function updateVisualBuilderVisibility() {

    const builder =
        document.getElementById(
            "visualHtmlCssBuilder"
        );

    if (!builder) {
        console.warn(
            "visualHtmlCssBuilder not found."
        );
        return;
    }


    const target =
        window.targetType
            ? String(
                window.targetType.value || ""
            )
                .trim()
                .toLowerCase()
            : "";


    console.log(
        "HTML BUILDER VISIBILITY TARGET:",
        target
    );


    if (target === "html") {

        builder.style.display = "block";


        /*
         * Builder DOM is now visible.
         */

        if (
            typeof window
                .initializeVisualHtmlCssBuilder ===
            "function"
        ) {

            window.initializeVisualHtmlCssBuilder();

        }


        if (
            typeof window
                .initializeHtmlDesignBuilder ===
            "function"
        ) {

            window.initializeHtmlDesignBuilder();

        }

        return;
    }


    /*
     * Every non-HTML type:
     * hide the entire HTML builder.
     */

    builder.style.display = "none";

}

function getCurrentGeneratorTarget() {

    /*
     * First preference:
     * existing global select.
     */

    if (window.targetType) {

        const value =
            String(
                window.targetType.value || ""
            )
            .trim()
            .toLowerCase();

        if (value) {
            return value;
        }
    }


    /*
     * Second preference:
     * find select directly.
     */

    const select =
        document.querySelector(
            "#targetType, #generatorTarget, select[name='targetType']"
        );

    if (select) {

        const value =
            String(
                select.value || ""
            )
            .trim()
            .toLowerCase();

        if (value) {
            return value;
        }
    }


    /*
     * Third preference:
     * URL:
     *
     * index.html?type=html
     */

    const params =
        new URLSearchParams(
            window.location.search
        );

    return String(
        params.get("type") || ""
    )
    .trim()
    .toLowerCase();

}

function getDefaultHtmlStyles(type) {

    const styles = {

        width: "",
        height: "",
        margin: "8px 0",
        padding: "8px",
        color: "",
        backgroundColor: "",
        fontSize: "",
        fontWeight: "",
        textAlign: "",
        display: "",
        position: "",
        top: "",
        right: "",
        bottom: "",
        left: "",
        border: "",
        borderRadius: "",
        boxShadow: "",
        opacity: ""

    };


    switch (
        String(type || "")
            .toLowerCase()
    ) {

        case "heading":

            styles.margin =
                "16px 0 8px";

            styles.fontWeight =
                "700";

            break;


        case "paragraph":

            styles.margin =
                "8px 0";

            styles.lineHeight =
                "1.6";

            break;


        case "image":

            styles.maxWidth =
                "100%";

            styles.height =
                "auto";

            styles.display =
                "block";

            break;


        case "button":

            styles.padding =
                "10px 18px";

            styles.borderRadius =
                "8px";

            styles.cursor =
                "pointer";

            break;


        case "video":
        case "audio":

            styles.maxWidth =
                "100%";

            break;


        case "section":
        case "article":
        case "div":

            styles.padding =
                "16px";

            styles.margin =
                "8px 0";

            break;

    }


    return styles;
}

function initializeHtmlBuilderToolbar() {

    const buttons =
        document.querySelectorAll(
            ".html-builder-add-btn"
        );


    buttons.forEach(
        function (button) {

            button.addEventListener(
                "click",
                function () {

                    const type =
                        this.dataset.htmlType;

                    if (!type) {
                        return;
                    }


                    addHtmlBuilderElement(
                        type
                    );

                }
            );

        }
    );

}

function createHtmlElement(
    type = "text",
    content = null,
    elementData = null,
    position = "bottom"
) {

    const builder =
        document.getElementById(
            "visualHtmlCssBuilder"
        );

    if (!builder) {
        console.warn(
            "visualHtmlCssBuilder not found."
        );
        return null;
    }


    const canvas =
        builder.querySelector(
            "#htmlDesignCanvas"
        );

    if (!canvas) {
        console.warn(
            "htmlDesignCanvas not found inside visualHtmlCssBuilder."
        );
        return null;
    }

    canvas.addEventListener(
    "dragover",
    function (event) {

        event.preventDefault();

    }
);


canvas.addEventListener(
    "drop",
    function (event) {

        event.preventDefault();


        const draggedId =
            event.dataTransfer.getData(
                "text/html-builder-id"
            );


        const draggedElement =
            document.getElementById(
                draggedId
            );


        if (!draggedElement) {
            return;
        }


        const target =
            event.target.closest(
                ".html-design-element"
            );


        if (
            target &&
            target !== draggedElement
        ) {

            const rect =
                target.getBoundingClientRect();


            const midpoint =
                rect.left +
                rect.width / 2;


            if (
                event.clientX < midpoint
            ) {

                canvas.insertBefore(
                    draggedElement,
                    target
                );

            } else {

                canvas.insertBefore(
                    draggedElement,
                    target.nextSibling
                );

            }

        } else {

            canvas.appendChild(
                draggedElement
            );

        }

    }
);

    /*
     * CREATE STATE DATA IF THIS IS
     * A NEW ELEMENT
     */

    if (!elementData) {

        elementData = {

            id:
                "html-element-" +
                Date.now() +
                "-" +
                Math.random()
                    .toString(36)
                    .slice(2, 7),

            type:
                type,

            content:
                content !== null
                    ? content
                    : getDefaultHtmlContent(type),

            parentId:
                null,

            styles:
                typeof getDefaultHtmlStyles ===
                    "function"
                    ? getDefaultHtmlStyles(type)
                    : {}

        };

    }


    /*
     * OUTER EDITABLE CONTAINER
     */

    const container =
        document.createElement(
            "div"
        );

    container.id =
        elementData.id;

    container.className =
        "html-design-element";

    container.dataset.htmlType =
        elementData.type;

    container.dataset.elementId =
        elementData.id;

        container.style.resize =
    "both";

container.style.overflow =
    "auto";

container.style.minWidth =
    "100px";

container.style.minHeight =
    "40px";

    const resizeHint =
    document.createElement("span");

resizeHint.className =
    "html-element-resize-hint";

resizeHint.textContent =
    "";

container.appendChild(
    resizeHint
);

    /*
     * APPLY SAVED STYLES
     */

    if (
        elementData.styles &&
        typeof elementData.styles === "object"
    ) {

        Object.entries(
            elementData.styles
        ).forEach(
            function ([property, value]) {

                if (
                    value !== null &&
                    value !== undefined &&
                    value !== ""
                ) {

                    container.style.setProperty(
                        property,
                        value
                    );

                }

            }
        );

    }


    /*
     * DRAGGABLE
     */

    container.draggable = true;

    container.addEventListener(
        "dragstart",
        function (event) {

            event.dataTransfer.effectAllowed =
                "move";

            event.dataTransfer.setData(
                "text/html-builder-id",
                elementData.id
            );

            event.dataTransfer.setData(
                "text/plain",
                elementData.id
            );

            container.classList.add(
                "html-element-dragging"
            );

        }
    );


    container.addEventListener(
        "dragend",
        function () {

            container.classList.remove(
                "html-element-dragging"
            );

        }
    );


    /*
     * CONTENT
     */

    const contentElement =
        createHtmlElementContent(
            elementData.type,
            elementData
        );

    if (contentElement) {

        container.appendChild(
            contentElement
        );

    }


    /*
     * POSITION BUTTONS
     */

    addHtmlPositionButtons(
        container
    );


    /*
     * DRAG/DROP
     */

    enableHtmlElementDragDrop(
        container
    );


    /*
     * SELECT ELEMENT
     */

//     container.addEventListener(
//         "click",
//         function (event) {

//             if (
//                 event.target.closest(
//                     ".html-add-position-btn"
//                 )
//             ) {
//                 return;
//             }

//             event.stopPropagation();

//             selectHtmlElement(
//                 container
//             );
//            window.populateSelectedElementStyleControls(
//   container
// );
//         }
//     );

container.addEventListener(
    "click",
    function (event) {

        /*
         * Ignore builder control buttons.
         */

        if (
            event.target.closest(
                ".html-add-position-btn"
            )
        ) {

            return;

        }


        if (
            event.target.closest(
                ".html-element-controls"
            )
        ) {

            return;

        }


        event.stopPropagation();


        selectHtmlElement(
            container
        );
        
        window.populateSelectedElementStyleControls(
  container
);

 window.setSelectedBuilderElement(
            container
        );
    }
);

   container.addEventListener(
    "click",
    function (event) {

        /*
         * Don't interfere with actual
         * form element interaction.
         */

        if (
            event.target.closest(
                ".html-builder-editor-only"
            )
        ) {

            return;

        }


        window.setSelectedBuilderElement(
            container
        );

    }
);
   
container.addEventListener(
    "focusin",
    function () {

        window.setSelectedBuilderElement(
            container
        );

    }
);

/*
     * INSERT INTO CANVAS
     */

    insertHtmlElementAtPosition(
        canvas,
        container,
        position
    );


    return container;
}

window.selectedHtmlElement = null;
window.htmlSelectedTextRange = null;

function selectHtmlElement(
    container
) {
   
       if (!container) {
        return;
    }

      window.setSelectedBuilderElement(
        container
    );


    /*
     * Update right/left style panel if available.
     */

    if (
        typeof window.updateHtmlElementStylePanel ===
        "function"
    ) {

        window.updateHtmlElementStylePanel(
          container
        );

    }
    /*
     * Remove previous selection.
     */

    document
        .querySelectorAll(
            ".html-element-selected"
        )
        .forEach(
            function(element) {

                element.classList.remove(
                    "html-element-selected"
                );

            }
        );


    /*
     * Select current element.
     */

    container.classList.add(
        "html-element-selected"
    );
  /*
     * Save currently selected builder element.
     */
    window.selectedHtmlElement =  container;

//  updateHtmlElementStylePanel(
//       container
//     );

    const panel =
        document.getElementById(
            "htmlElementStylePanel"
        );


    if (!panel) {
        return;
    }


    panel.innerHTML =
        "";


    const title =
        document.createElement(
            "h3"
        );


    title.textContent =
        "Selected Element";


    panel.appendChild(
        title
    );


    const type =
        container.dataset.htmlType ||
        "element";


    const typeInfo =
        document.createElement(
            "p"
        );


    typeInfo.textContent =
        "Type: " + type;


    panel.appendChild(
        typeInfo
    );


    /*
     * Delete button.
     */

    const deleteButton =
        document.createElement(
            "button"
        );


    deleteButton.type =
        "button";


    deleteButton.className =
        "html-delete-element-btn";


    deleteButton.textContent =
        "Delete Element";


    deleteButton.addEventListener(
        "click",
        function() {

            deleteHtmlBuilderElement(
                container
            );

        }
    );


    panel.appendChild(
        deleteButton
    );

}

function getSelectedBuilderElement() {

    return window.selectedHtmlElement || null;

}


function isTextFormattingElement(element) {

    if (!element) {
        return false;
    }


    const type =
        element.dataset.htmlType ||
        element.dataset.type ||
        "";


    const allowedTypes = [

        "text",
        "paragraph",
        "heading",
        "link",
        "button",

        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6"

    ];


    if (
        allowedTypes.includes(type)
    ) {

        return true;

    }


    return element.matches(
        "p,span,div,h1,h2,h3,h4,h5,h6,a,button"
    );

}

document.addEventListener(
    "selectionchange",
    function () {

        const selection =
            window.getSelection();


        if (
            !selection ||
            selection.rangeCount === 0
        ) {

            return;

        }


        const range =
            selection.getRangeAt(0);


        const canvas =
            document.getElementById(
                "htmlDesignCanvas"
            );


        if (
            !canvas ||
            !canvas.contains(
                range.commonAncestorContainer
            )
        ) {

            return;

        }


        if (
            selection.toString().trim()
        ) {

            window.htmlSelectedTextRange =
                range.cloneRange();

        }

    }
);

function applyTextCommand(
    command
) {

    const range =
        window.htmlSelectedTextRange;


    if (
        !range ||
        range.collapsed
    ) {

        return false;

    }


    const selection =
        window.getSelection();


    selection.removeAllRanges();

    selection.addRange(
        range
    );


    const result =
        document.execCommand(
            command,
            false,
            null
        );


    /*
     * Save range again if still available.
     */

    if (
        selection.rangeCount > 0
    ) {

        window.htmlSelectedTextRange =
            selection
                .getRangeAt(0)
                .cloneRange();

    }

if (
    typeof window.updateGeneratedCss === "function"
) {

    window.updateGeneratedCss();

}


    return result;

}

function insertRelativeToElement(
    referenceElement,
    newElement,
    position
) {

    if (
        !referenceElement ||
        !newElement
    ) {
        return;
    }


    /*
     * TOP
     */

    if (
        position === "top"
    ) {

        referenceElement.before(
            newElement
        );

        return;

    }


    /*
     * BOTTOM
     */

    if (
        position === "bottom"
    ) {

        referenceElement.after(
            newElement
        );

        return;

    }


    /*
     * LEFT / RIGHT
     */

    if (
        position === "left" ||
        position === "right"
    ) {

        let row =
            referenceElement.parentElement;


        /*
         * Already inside a horizontal row?
         */

        if (
            !row ||
            !row.classList.contains(
                "html-horizontal-row"
            )
        ) {

            row =
                document.createElement(
                    "div"
                );


            row.className =
                "html-horizontal-row";


            referenceElement.replaceWith(
                row
            );


            row.appendChild(
                referenceElement
            );

        }


        if (
            position === "left"
        ) {

            row.insertBefore(
                newElement,
                referenceElement
            );

        } else {

            referenceElement.after(
                newElement
            );

        }


        return;

    }

}

function createHorizontalWrapper(
    targetElement,
    newElement,
    direction
) {

    if (
        !targetElement ||
        !newElement
    ) {
        return;
    }


    const parent =
        targetElement.parentElement;


    /*
     * If already inside horizontal row,
     * simply add another element.
     */

    if (
        parent &&
        parent.classList.contains(
            "html-horizontal-row"
        )
    ) {

        if (direction === "left") {

            parent.insertBefore(
                newElement,
                targetElement
            );

        } else {

            if (targetElement.nextSibling) {

                parent.insertBefore(
                    newElement,
                    targetElement.nextSibling
                );

            } else {

                parent.appendChild(
                    newElement
                );

            }

        }


        return;

    }


    /*
     * Create new row.
     */

    const row =
        document.createElement("div");


    row.className =
        "html-horizontal-row";


    row.style.display =
        "flex";


    row.style.flexWrap =
        "wrap";


    row.style.alignItems =
        "flex-start";


    row.style.gap =
        "12px";


    row.style.width =
        "100%";


    parent.insertBefore(
        row,
        targetElement
    );


    /*
     * Move target element inside row.
     */

    row.appendChild(
        targetElement
    );


    /*
     * Insert new element.
     */

    if (direction === "left") {

        row.insertBefore(
            newElement,
            targetElement
        );

    } else {

        row.appendChild(
            newElement
        );

    }


    /*
     * Allow both elements to resize.
     */

    targetElement.style.flex =
        "1 1 auto";


    newElement.style.flex =
        "1 1 auto";

}

function deleteHtmlBuilderElement(
    container
) {

    if (!container) {

        return;

    }


    const elementId =
        container.dataset.elementId;


    console.log(
        "DELETING HTML ELEMENT:",
        elementId
    );


    /*
     * Remove from state.
     */

    if (
        window.htmlBuilderState &&
        Array.isArray(
            window.htmlBuilderState.elements
        )
    ) {

        window.htmlBuilderState.elements =
            window
                .htmlBuilderState
                .elements
                .filter(
                    function(element) {

                        return (
                            element.id !==
                            elementId
                        );

                    }
                );


        /*
         * Clear selected ID.
         */

        if (

            window
                .htmlBuilderState
                .selectedId ===
            elementId

        ) {

            window
                .htmlBuilderState
                .selectedId =
                null;

        }

    }


    /*
     * Remove from canvas.
     */

    container.remove();


    /*
     * Reset style panel.
     */

    resetHtmlStylePanel();


    console.log(
        "ELEMENT DELETED SUCCESSFULLY:",
        elementId
    );

}

function resetHtmlStylePanel() {

    const panel =
        document.getElementById(
            "htmlElementStylePanel"
        );


    if (!panel) {

        return;

    }


    panel.innerHTML =

        `
        <div class="html-style-panel-empty">

            <h3>
                Select an element
            </h3>

            <p>
                Click an element in the HTML design
                to style it.
            </p>

        </div>
        `;

}

// function createHtmlElementContent(
//     type,
//     elementData
// ) {

//     let content;


//     switch (type) {

//         case "heading":

//             content =
//                 document.createElement(
//                     "h1"
//                 );

//             content.textContent =
//                 elementData.content ||
//                 "My Heading";

//             break;


//         case "paragraph":

//             content =
//                 document.createElement(
//                     "p"
//                 );

//             content.textContent =
//                 elementData.content ||
//                 "Enter your paragraph here...";

//             break;


//         case "text":

//             content =
//                 document.createElement(
//                     "span"
//                 );

//             content.textContent =
//                 elementData.content ||
//                 "Enter text here...";

//             break;


//         case "image":

//             content =
//                 document.createElement(
//                     "img"
//                 );

//             content.src =
//                 elementData.content ||
//                 "";

//             content.alt =
//                 "Generated image";

//             break;


//         case "video":

//             content =
//                 document.createElement(
//                     "video"
//                 );

//             content.controls =
//                 true;

//             content.src =
//                 elementData.content ||
//                 "";

//             break;


//         case "audio":

//             content =
//                 document.createElement(
//                     "audio"
//                 );

//             content.controls =
//                 true;

//             content.src =
//                 elementData.content ||
//                 "";

//             break;


//         case "button":

//             content =
//                 document.createElement(
//                     "button"
//                 );

//             content.type =
//                 "button";

//             content.textContent =
//                 elementData.content ||
//                 "Click Me";

//             break;


//         case "link":

//             content =
//                 document.createElement(
//                     "a"
//                 );

//             content.href =
//                 elementData.content ||
//                 "#";

//             content.textContent =
//                 "Link";

//             break;


//         default:

//             content =
//                 document.createElement(
//                     "div"
//                 );

//             content.textContent =
//                 elementData.content ||
//                 "Container";

//             break;

//     }


//     return content;

// }

// function initializeHtmlDesignBuilder() {

//     const target =
//         getCurrentGeneratorTarget();

//     if (target !== "html") {
//         return;
//     }


//     const canvas =
//         document.getElementById(
//             "htmlDesignCanvas"
//         );

//     if (!canvas) {

//         console.warn(
//             "HTML builder canvas not found."
//         );

//         return;
//     }

//  /*
//      * Don't create another initial element
//      * if one already exists.
//      */

//     if (
//         htmlBuilderState.elements.length > 0
//     ) {

//         renderHtmlBuilder();

//         return;
//     }
//     /*
//      * Only create initial element once.
//      */

//     if (
//         canvas.children.length === 0
//     ) {

//         const elementData = {

//             id:
//                 "html-element-" +
//                 Date.now() +
//                 "-" +
//                 Math.random()
//                     .toString(36)
//                     .slice(2, 7),

//             type:
//                 "paragraph",

//             content:
//                 "Enter your paragraph here...",

//             parentId:
//                 null,

//             styles:
//                 getDefaultHtmlStyles(
//                     "paragraph"
//                 )

//         };


//         /*
//          * Keep it in builder state.
//          */

//         htmlBuilderState.elements.push(
//             elementData
//         );


//         htmlBuilderState.selectedId =
//             elementData.id;


//         /*
//          * Render the actual DOM element.
//          */

//         createHtmlElement(
//             elementData.type,
//             "bottom",
//             elementData
//         );

//          renderHtmlBuilder();
//     }

// }

function initializeHtmlDesignBuilder() {

    const target =
        getCurrentGeneratorTarget();

    if (
        String(target || "")
            .trim()
            .toLowerCase() !== "html"
    ) {
        return;
    }


    const builder =
        document.getElementById(
            "visualHtmlCssBuilder"
        );

    if (!builder) {
        return;
    }


    const canvas =
        builder.querySelector(
            "#htmlDesignCanvas"
        );

    if (!canvas) {

        console.error(
            "htmlDesignCanvas is missing from visualHtmlCssBuilder."
        );

        return;
    }


    /*
     * Create first HTML element only once.
     */
    if (
        canvas.children.length === 0
    ) {

        createHtmlElement(
            "paragraph",
            "Enter your paragraph here...",
            null,
            "bottom"
        );

    }

}
window.initializeHtmlDesignBuilder =
    initializeHtmlDesignBuilder;
document.addEventListener(
    "click",
    function (event) {

        const button =
            event.target.closest(
                "[data-format]"
            );


        if (!button) {
            return;
        }


        const selectedElement =
            window.selectedHtmlElement;


        if (!selectedElement) {

            alert(
                "Please select an element first."
            );

            return;

        }


        const format =
            button.dataset.format;


        /*
         * FIRST:
         * Try applying formatting to specifically
         * highlighted text.
         */

        if (
            typeof applyTextCommand === "function"
        ) {

            if (
                applyTextCommand(
                    format
                )
            ) {

              if (
    typeof window.updateGeneratedCss === "function"
) {

    window.updateGeneratedCss();

}

                return;

            }

        }


        /*
         * SECOND:
         * If no text is highlighted,
         * apply formatting to the full element.
         */

        switch (format) {

            case "bold":

                {

                    const currentWeight =
                        window.getComputedStyle(
                            selectedElement
                        ).fontWeight;


                    const isBold =
                        currentWeight === "bold" ||
                        parseInt(
                            currentWeight
                        ) >= 600;


                    selectedElement.style.fontWeight =
                        isBold
                            ? "400"
                            : "700";

                }

                break;


            case "italic":

                {

                    const currentStyle =
                        window.getComputedStyle(
                            selectedElement
                        ).fontStyle;


                    selectedElement.style.fontStyle =
                        currentStyle === "italic"
                            ? "normal"
                            : "italic";

                }

                break;


            case "underline":

                {

                    const currentDecoration =
                        window.getComputedStyle(
                            selectedElement
                        ).textDecoration;


                    const hasUnderline =
                        currentDecoration.includes(
                            "underline"
                        );


                    selectedElement.style.textDecoration =
                        hasUnderline
                            ? "none"
                            : "underline";

                }

                break;

        }


        /*
         * Update generated CSS/data.
         */

      if (
    typeof window.updateGeneratedCss === "function"
) {

    window.updateGeneratedCss();

}
    }
);
document.addEventListener(
    "click",
    function (event) {

        const button =
            event.target.closest(
                "[data-align]"
            );


        if (!button) {
            return;
        }


        const selectedElement =
            window.selectedHtmlElement;


        if (!selectedElement) {

            alert(
                "Please select an element first."
            );

            return;

        }


        const alignment =
            button.dataset.align;


        switch (alignment) {

            case "left":

                selectedElement.style.textAlign =
                    "left";

                break;


            case "center":

                selectedElement.style.textAlign =
                    "center";

                break;


            case "right":

                selectedElement.style.textAlign =
                    "right";

                break;


            case "justify":

                selectedElement.style.textAlign =
                    "justify";

                break;

        }


        /*
         * Keep selected element reference.
         */

        window.selectedHtmlElement =
            selectedElement;


        /*
         * Synchronize generated CSS.
         */

      if (
    typeof window.updateGeneratedCss === "function"
) {

    window.updateGeneratedCss();

}

    }
);
// document.addEventListener(
//     "click",
//     function (event) {

//         const button =
//             event.target.closest(
//                 "[data-align]"
//             );


//         if (!button) {
//             return;
//         }


//         if (!selectedElement) {
//             return;
//         }


//         selectedElement.style.textAlign =
//             button.dataset.align;


//         updateGeneratedCss();

//     }
// );



function createHtmlElementContent(
    type,
    elementData = null
) {

    let element;
     const content =
        document.createElement("div");

        if (!elementData) {

    elementData = {

        type: type,

        content: getDefaultHtmlContent(
            type
        ),

        styles: getDefaultHtmlStyles(
            type
        )

    };

}

    switch (type) {
case "heading":
case "h1":{

    const heading =
        document.createElement(
            "h2"
        );


    heading.className =
        "html-editable-content html-heading-content";


    heading.contentEditable =
        true;
  
    heading.textContent =
        elementData.content ||
        "My Heading";

    heading.style.width =
        "100%";

    heading.style.minHeight =
        "50px";

    heading.style.cursor =
        "text";

    heading.addEventListener(
        "input",
        function() {

            updateHtmlBuilderElementContent(
                elementData.id,
                heading.innerHTML
            );

        }
    );


    return heading;

}

            break;


case "paragraph": {

    const paragraph =
        document.createElement(
            "div"
        );


    paragraph.className =
        "html-editable-content html-paragraph-content";


    paragraph.contentEditable =
        true;


    paragraph.textContent =
        elementData.content ||
        "Enter your paragraph here...";

         paragraph.style.width =
        "100%";

    paragraph.style.minHeight =
        "60px";

    paragraph.style.padding =
        "10px";

    paragraph.style.cursor =
        "text";

    paragraph.style.boxSizing =
        "border-box";

    paragraph.addEventListener(
        "input",
        function() {

            updateHtmlBuilderElementContent(
                elementData.id,
                paragraph.innerHTML
            );

        }
    );


    return paragraph;

}

            break;


//             case "ordered-list":
//  case "ol":

//     const olWrapper =
//         document.createElement("div");


//     const ol =
//         document.createElement("ol");


//     [
//         "Item 1",
//         "Item 2",
//         "Item 3"
//     ].forEach(
//         function (text) {

//             const li =
//                 document.createElement("li");

//             li.contentEditable =
//                 "true";

//             li.textContent =
//                 text;


//             ol.appendChild(li);

//         }
//     );


//     const olControls =
//         createListControls(
//             ol,
//             true
//         );


//     olWrapper.appendChild(ol);
//     olWrapper.appendChild(olControls);


//     return olWrapper;

// case "unordered-list":
// case "ul":

//     const ulWrapper =
//         document.createElement("div");


//     const ul =
//         document.createElement("ul");


//     [
//         "Item 1",
//         "Item 2",
//         "Item 3"
//     ].forEach(
//         function (text) {

//             const li =
//                 document.createElement("li");

//             li.contentEditable =
//                 "true";

//             li.textContent =
//                 text;


//             ul.appendChild(li);

//         }
//     );


//     const ulControls =
//         createListControls(
//             ul,
//             false
//         );


//     ulWrapper.appendChild(ul);
//     ulWrapper.appendChild(ulControls);


//     return ulWrapper;

case "ul":
case "unordered-list": {

    const wrapper =
        document.createElement("div");

    wrapper.className =
        "html-list-wrapper";


    const items =
        ensureElementArray(
            elementData,
            "items",
            [
                "List item 1",
                "List item 2",
                "List item 3"
            ]
        );


    const list =
        document.createElement("ul");

    list.className =
        "html-editable-list";


    function renderList() {

        list.innerHTML = "";


        items.forEach(
            function (item, index) {

                const li =
                    document.createElement("li");


                const text =
                    document.createElement("span");


                text.contentEditable =
                    "true";


                text.textContent =
                    item;


                text.className =
                    "html-list-item-text";


                text.addEventListener(
                    "input",
                    function () {

                        items[index] =
                            text.textContent;

                    }
                );


                li.appendChild(text);

                list.appendChild(li);

            }
        );

    }


    renderList();


    const controls =
        document.createElement("div");

    controls.className =
        "html-list-controls";


    const addButton =
        document.createElement("button");

    addButton.type =
        "button";

    addButton.textContent =
        "+ Add Item";


    addButton.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();

            items.push(
                "New item"
            );

            renderList();

        }
    );


    const removeButton =
        document.createElement("button");

    removeButton.type =
        "button";

    removeButton.textContent =
        "− Remove Last";


    removeButton.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();


            if (
                items.length > 1
            ) {

                items.pop();

                renderList();

            }

        }
    );


    controls.appendChild(addButton);

    controls.appendChild(removeButton);


    wrapper.appendChild(list);

    wrapper.appendChild(controls);


    return wrapper;

}

case "ol":
case "ordered-list": {

    const wrapper =
        document.createElement("div");

    wrapper.className =
        "html-list-wrapper";


    const items =
        ensureElementArray(
            elementData,
            "items",
            [
                "Step 1",
                "Step 2",
                "Step 3"
            ]
        );


    const list =
        document.createElement("ol");

    list.className =
        "html-editable-list";


    function renderList() {

        list.innerHTML = "";


        items.forEach(
            function (item, index) {

                const li =
                    document.createElement("li");


                const text =
                    document.createElement("span");


                text.contentEditable =
                    "true";


                text.textContent =
                    item;


                text.className =
                    "html-list-item-text";


                text.addEventListener(
                    "input",
                    function () {

                        items[index] =
                            text.textContent;

                    }
                );


                li.appendChild(text);

                list.appendChild(li);

            }
        );

    }


    renderList();


    const controls =
        document.createElement("div");

    controls.className =
        "html-list-controls";


    const addButton =
        document.createElement("button");

    addButton.type =
        "button";

    addButton.textContent =
        "+ Add Item";


    addButton.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();

            items.push(
                "New step"
            );

            renderList();

        }
    );


    const removeButton =
        document.createElement("button");

    removeButton.type =
        "button";

    removeButton.textContent =
        "− Remove Last";


    removeButton.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();


            if (
                items.length > 0
            ) {

                items.pop();

                renderList();

            }

        }
    );


    controls.appendChild(addButton);

    controls.appendChild(removeButton);


    wrapper.appendChild(list);

    wrapper.appendChild(controls);


    return wrapper;

}

case "select":
case "dropdown":  {

    const wrapper =
        document.createElement("div");

    wrapper.className =
        "html-dropdown-wrapper html-editor-control";


    const options =
        ensureElementArray(
            elementData,
            "options",
            [
                "Option 1",
                "Option 2",
                "Option 3"
            ]
        );


    const select =
        document.createElement("select");

    select.className =
        "html-dropdown html-editor-control";


    function renderOptions() {

        select.innerHTML = "";


        options.forEach(
            function (option) {

                const optionElement =
                    document.createElement(
                        "option"
                    );

                optionElement.textContent =
                    option;

                optionElement.value =
                    option;


                select.appendChild(
                    optionElement
                );

            }
        );

    }


    renderOptions();


    /*
     * Editable options editor.
     */

    const editor =
        document.createElement("div");

    editor.className =
        "html-editor-only html-dropdown-options-editor html-editor-control";


    function renderOptionEditor() {

        editor.innerHTML = "";


        options.forEach(
            function (option, index) {

                const input =
                    document.createElement(
                        "input"
                    );

                input.type =
                    "text";

                input.value =
                    option;


                input.addEventListener(
                    "input",
                    function () {

                        options[index] =
                            input.value;

                        renderOptions();

                    }
                );


                editor.appendChild(input);

            }
        );

    }


    renderOptionEditor();


    const controls =
        document.createElement("div");

    controls.className =
        "html-editor-only html-editor-control";


    const addButton =
        document.createElement("button");

    addButton.type =
        "button";

    addButton.textContent =
        "+ Option";


    addButton.onclick =
        function () {

            options.push(
                "New Option"
            );

            renderOptions();

            renderOptionEditor();

        };


    const removeButton =
        document.createElement("button");

    removeButton.type =
        "button";

    removeButton.textContent =
        "− Option";


    removeButton.onclick =
        function () {

            if (
                options.length > 1
            ) {

                options.pop();

                renderOptions();

                renderOptionEditor();

            }

        };


    controls.appendChild(addButton);

    controls.appendChild(removeButton);


    wrapper.appendChild(select);

    wrapper.appendChild(editor);

    wrapper.appendChild(controls);


    return wrapper;

}
  break;

case "checkbox": {

    const wrapper =
        document.createElement("div");

    wrapper.className =
        "html-checkbox-group";


    const options =
        ensureElementArray(
            elementData,
            "options"
        );


    if (options.length === 0) {

        options.push(
            "Option 1"
        );

    }


    function renderCheckboxes() {

        wrapper.innerHTML = "";


        options.forEach(
            function (
                optionText,
                index
            ) {

                const row =
                    document.createElement(
                        "div"
                    );

                row.className =
                    "html-checkbox-row";


                const checkbox =
                    document.createElement(
                        "input"
                    );

                checkbox.type =
                    "checkbox";


                const text =
                    document.createElement(
                        "span"
                    );

                text.contentEditable =
                    "true";

                text.className =
                    "html-editable-option";

                text.textContent =
                    optionText;


                text.addEventListener(
                    "input",
                    function () {

                        options[index] =
                            text.textContent;

                    }
                );


                row.appendChild(
                    checkbox
                );

                row.appendChild(
                    text
                );


                wrapper.appendChild(
                    row
                );

            }
        );


        const controls =
            document.createElement(
                "div"
            );

        controls.className =
            "html-option-controls";


        const addButton =
            document.createElement(
                "button"
            );

        addButton.type =
            "button";

        addButton.textContent =
            "+";


        addButton.addEventListener(
            "click",
            function () {

                options.push(
                    "New option"
                );

                renderCheckboxes();

            }
        );


        const removeButton =
            document.createElement(
                "button"
            );

        removeButton.type =
            "button";

        removeButton.textContent =
            "−";


        removeButton.addEventListener(
            "click",
            function () {

                if (
                    options.length > 1
                ) {

                    options.pop();

                    renderCheckboxes();

                }

            }
        );


        controls.appendChild(
            addButton
        );

        controls.appendChild(
            removeButton
        );


        wrapper.appendChild(
            controls
        );

    }


    renderCheckboxes();


    return wrapper;

}
  break;

case "radio": {

    const wrapper =
        document.createElement("div");

    wrapper.className =
        "html-radio-group";


    const options =
        ensureElementArray(
            elementData,
            "options"
        );


    if (options.length === 0) {

        options.push(
            "Option 1"
        );

    }


    const radioName =
        "radio-" +
        elementData.id;


    function renderRadios() {

        wrapper.innerHTML = "";


        options.forEach(
            function (
                optionText,
                index
            ) {

                const row =
                    document.createElement(
                        "div"
                    );

                row.className =
                    "html-radio-row";


                const radio =
                    document.createElement(
                        "input"
                    );

                radio.type =
                    "radio";

                radio.name =
                    radioName;


                const text =
                    document.createElement(
                        "span"
                    );

                text.contentEditable =
                    "true";

                text.className =
                    "html-editable-option";

                text.textContent =
                    optionText;


                text.addEventListener(
                    "input",
                    function () {

                        options[index] =
                            text.textContent;

                    }
                );


                row.appendChild(
                    radio
                );

                row.appendChild(
                    text
                );


                wrapper.appendChild(
                    row
                );

            }
        );


        const controls =
            document.createElement(
                "div"
            );

        controls.className =
            "html-option-controls";


        const addButton =
            document.createElement(
                "button"
            );

        addButton.type =
            "button";

        addButton.textContent =
            "+";


        addButton.onclick =
            function () {

                options.push(
                    "New option"
                );

                renderRadios();

            };


        const removeButton =
            document.createElement(
                "button"
            );

        removeButton.type =
            "button";

        removeButton.textContent =
            "−";


        removeButton.onclick =
            function () {

                if (
                    options.length > 1
                ) {

                    options.pop();

                    renderRadios();

                }

            };


        controls.appendChild(
            addButton
        );

        controls.appendChild(
            removeButton
        );


        wrapper.appendChild(
            controls
        );

    }


    renderRadios();


    return wrapper;

}
  break;

        case "a":
case "link": {

    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.className =
        "html-link-wrapper";


    const link =
        document.createElement(
            "a"
        );


    link.href =
        elementData.href ||
        "#";


    link.textContent =
        elementData.content ||
        "Visit Link";


    link.target =
        "_blank";


    link.contentEditable =
        "true";


    wrapper.appendChild(
        link
    );


    const urlInput =
        document.createElement(
            "input"
        );


    urlInput.type =
        "url";


    urlInput.placeholder =
        "https://example.com";


    urlInput.value =
        elementData.href ||
        "";


    urlInput.className =
        "html-editor-only html-link-editor";


    urlInput.addEventListener(
        "input",
        function () {

            elementData.href =
                this.value;


            link.href =
                this.value || "#";

        }
    );


    wrapper.appendChild(
        urlInput
    );


    return wrapper;

}


  break;

     case "image":

    const imageWrapper =
        document.createElement("div");


    const image =
        document.createElement("img");

    image.src =
        "https://via.placeholder.com/400x250";

    image.alt =
        "Image";

    image.style.maxWidth =
        "100%";


    const imageFile =
        document.createElement("input");

    imageFile.type =
        "file";

    imageFile.accept =
        "image/*";

    imageFile.className =
        "html-editor-only html-media-controls html-editor-control";


    // imageFile.addEventListener(
    //     "change",
    //     function () {

    //         const file =
    //             this.files[0];


    //         if (!file) {
    //             return;
    //         }


    //         const reader =
    //             new FileReader();


    //         reader.onload =
    //             function (event) {

    //                 image.src =
    //                     event.target.result;

    //             };


    //         reader.readAsDataURL(
    //             file
    //         );

    //     }
    // );

imageFile.addEventListener(
    "change",
    function () {

        const file =
            this.files[0];


        if (!file) {
            return;
        }


        readMediaFileAsDataUrl(
            file,
            function (dataUrl) {

                image.src =
                    dataUrl;


                image.dataset.exportSrc =
                    dataUrl;


                elementData.src =
                    dataUrl;

            }
        );

    }
);

imageFile.addEventListener(
    "error",
    function () {

        console.warn(
            "Image failed to load:",
          image.src
        );

image.style.display =
            "none";

    }
);

imageFile.addEventListener(
    "load",
    function () {

       image.style.display =
            "block";

    }
);

    const imageUrl =
        document.createElement("input");

    imageUrl.type =
        "url";

    imageUrl.placeholder =
        "Paste image URL";

    imageUrl.className =
        "html-builder-editor-only html-editor-control";


    // imageUrl.addEventListener(
    //     "input",
    //     function () {

    //         if (
    //             this.value.trim()
    //         ) {

    //             image.src =
    //                 this.value.trim();

    //         }

    //     }
    // );

   imageUrl.addEventListener(
    "input",
    function () {

        const normalizedUrl =
            normalizeImageUrl(
                this.value
            );


        if (
            !normalizedUrl
        ) {

            return;

        }


        image.src =
            normalizedUrl;


        image.dataset.exportSrc =
            normalizedUrl;


        image.dataset.imageUrl =
            normalizedUrl;


        console.log(
            "Image URL applied:",
            normalizedUrl
        );

    }
);
    imageWrapper.appendChild(image);
    imageWrapper.appendChild(imageFile);
    imageWrapper.appendChild(imageUrl);


    return imageWrapper;

            break;


     case "video":

    const videoWrapper =
        document.createElement("div");
videoWrapper.className =
    "html-media-wrapper ";


videoWrapper.style.width =
    "400px";

videoWrapper.style.maxWidth =
    "100%";

    const video =
        document.createElement("video");

    video.controls =
        true;

    video.style.maxWidth =
        "100%";


    const videoFile =
        document.createElement("input");

    videoFile.type =
        "file";

    videoFile.accept =
        "video/*";

    videoFile.className =
        "html-editor-only html-video-controls ";


videoFile.addEventListener(
    "change",
    function () {

        const file =
            this.files[0];


        if (!file) {
            return;
        }


        readMediaFileAsDataUrl(
            file,
            function (dataUrl) {

                video.src =
                    dataUrl;


                video.dataset.exportSrc =
                    dataUrl;


                elementData.src =
                    dataUrl;


                video.load();

            }
        );

    }
);

    const videoUrl =
        document.createElement("input");

    videoUrl.type =
        "url";

    videoUrl.placeholder =
        "Paste video URL";

    videoUrl.className =
        "html-builder-editor-only ";

videoUrl.addEventListener(
    "input",
    function () {

        const url =
            this.value.trim();


        if (!url) {
            return;
        }


        video.src =
            url;


        video.dataset.exportSrc =
            url;


        elementData.src =
            url;


        video.load();

    }
);

    videoWrapper.appendChild(video);
    videoWrapper.appendChild(videoFile);
    videoWrapper.appendChild(videoUrl);


    return videoWrapper;

            break;


      case "audio":

    const audioWrapper =
        document.createElement("div");


    const audio =
        document.createElement("audio");

    audio.controls =
        true;


    const audioFile =
        document.createElement("input");

    audioFile.type =
        "file";

    audioFile.accept =
        "audio/*";

    audioFile.className =
      "html-editor-only html-editor-control";


    audioFile.addEventListener(
        "change",
        function () {

            const file =
                this.files[0];

            if (!file) {
                return;
            }


             readMediaFileAsDataUrl(
            file,
            function (dataUrl) {

                video.src =
                    dataUrl;


                video.dataset.exportSrc =
                    dataUrl;

            }
        );


        }
    );


    const audioUrl =
        document.createElement("input");

    audioUrl.type =
        "url";

    audioUrl.placeholder =
        "Paste audio URL";

    audioUrl.className =
        "html-builder-editor-only html-editor-control";


    audioUrl.addEventListener(
        "input",
        function () {

            audio.src =
                this.value.trim();

        }
    );


    audioWrapper.appendChild(audio);
    audioWrapper.appendChild(audioFile);
    audioWrapper.appendChild(audioUrl);


    return audioWrapper;

            break;

case "button":

    element.textContent =
        "Click Me";


    element.dataset.actionType =
        "none";

    break;
case "hr":

    element.style.width =
        "100%";

    element.style.border =
        "none";

    element.style.borderTop =
        "1px solid #cbd5e1";

    element.style.margin =
        "16px 0";

    break;

        case "input":

            element =
                document.createElement(
                    "input"
                );

            element.type =
                "text";

            element.placeholder =
                "Enter text";

            break;


      case "text": {

    const text =
        document.createElement(
            "div"
        );


    text.className =
        "html-editable-content html-text-content";


    text.contentEditable =
        true;


    text.textContent =
        elementData.content ||
        "Enter your text here...";



    text.style.width =
        "100%";

    text.style.minHeight =
        "40px";

    text.style.padding =
        "8px";

    text.style.cursor =
        "text";

    text.style.boxSizing =
        "border-box";
        
    text.addEventListener(
        "input",
        function() {

            updateHtmlBuilderElementContent(
                elementData.id,
                text.innerHTML
            );

        }
    );


    return text;

}

            break;


        case "form":

            element =
                document.createElement(
                    "form"
                );

            element.innerHTML =
                "<input type=\"text\" placeholder=\"Name\">" +
                "<br>" +
                "<button type=\"submit\">Submit</button>";

            break;


        case "list":

            element =
                document.createElement(
                    "ul"
                );

            element.innerHTML =
                "<li>List item 1</li>" +
                "<li>List item 2</li>";

            break;

case "table": {

    const wrapper =
        document.createElement("div");


    wrapper.className =
        "html-table-wrapper";


    const table =
        document.createElement("table");


    table.className =
        "visual-html-table";


    table.style.width =
        "100%";


    table.style.borderCollapse =
        "collapse";


    table.style.border =
        "1px solid #94a3b8";


    /*
     * Header
     */

    const thead =
        document.createElement("thead");


    const headerRow =
        document.createElement("tr");


    const headers =
        [
            "Column 1",
            "Column 2"
        ];


    headers.forEach(
        function (text) {

            const th =
                document.createElement("th");


            th.contentEditable =
                "true";


            th.textContent =
                text;


            th.style.border =
                "1px solid #94a3b8";


            th.style.padding =
                "8px";


            th.style.cursor =
                "text";


            headerRow.appendChild(
                th
            );

        }
    );


    thead.appendChild(
        headerRow
    );


    table.appendChild(
        thead
    );


    /*
     * Body
     */

    const tbody =
        document.createElement("tbody");


    for (
        let rowIndex = 0;
        rowIndex < 2;
        rowIndex++
    ) {

        const row =
            document.createElement("tr");


        for (
            let columnIndex = 0;
            columnIndex < 2;
            columnIndex++
        ) {

            const cell =
                document.createElement("td");


            cell.contentEditable =
                "true";


            cell.textContent =
                "Enter text";


            cell.style.border =
                "1px solid #94a3b8";


            cell.style.padding =
                "8px";


            cell.style.cursor =
                "text";


            row.appendChild(
                cell
            );

        }


        tbody.appendChild(
            row
        );

    }


    table.appendChild(
        tbody
    );


    wrapper.appendChild(
        table
    );


    /*
     * CONTROLS
     * Must be declared BEFORE use.
     */

    const controls =
        document.createElement("div");


    controls.className =
        "html-element-controls";


    controls.style.display =
        "flex";


    controls.style.gap =
        "8px";


    controls.style.marginTop =
        "8px";


    /*
     * Add Row
     */

    const addRowButton =
        document.createElement("button");


    addRowButton.type =
        "button";


    addRowButton.textContent =
        "+ Row";


    addRowButton.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();


            const row =
                document.createElement("tr");


            const columnCount =
                headerRow.children.length;


            for (
                let i = 0;
                i < columnCount;
                i++
            ) {

                const cell =
                    document.createElement("td");


                cell.contentEditable =
                    "true";


                cell.textContent =
                    "Enter text";


                cell.style.border =
                    "1px solid #94a3b8";


                cell.style.padding =
                    "8px";


                row.appendChild(
                    cell
                );

            }


            tbody.appendChild(
                row
            );

        }
    );


    /*
     * Add Column
     */

    const addColumnButton =
        document.createElement("button");


    addColumnButton.type =
        "button";


    addColumnButton.textContent =
        "+ Column";


    addColumnButton.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();


            const th =
                document.createElement("th");


            th.contentEditable =
                "true";


            th.textContent =
                "Column " +
                (
                    headerRow.children.length + 1
                );


            th.style.border =
                "1px solid #94a3b8";


            th.style.padding =
                "8px";


            headerRow.appendChild(
                th
            );


            Array.from(
                tbody.rows
            ).forEach(
                function (row) {

                    const cell =
                        document.createElement("td");


                    cell.contentEditable =
                        "true";


                    cell.textContent =
                        "Enter text";


                    cell.style.border =
                        "1px solid #94a3b8";


                    cell.style.padding =
                        "8px";


                    row.appendChild(
                        cell
                    );

                }
            );

        }
    );


    /*
     * Remove Row
     */

    const removeRowButton =
        document.createElement("button");


    removeRowButton.type =
        "button";


    removeRowButton.textContent =
        "− Row";


    removeRowButton.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();


            if (
                tbody.rows.length > 1
            ) {

                tbody.deleteRow(
                    tbody.rows.length - 1
                );

            }

        }
    );


    /*
     * Remove Column
     */

    const removeColumnButton =
        document.createElement("button");


    removeColumnButton.type =
        "button";


    removeColumnButton.textContent =
        "− Column";


    removeColumnButton.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();


            if (
                headerRow.children.length <= 1
            ) {
                return;
            }


            headerRow.deleteCell(
                headerRow.children.length - 1
            );


            Array.from(
                tbody.rows
            ).forEach(
                function (row) {

                    if (
                        row.children.length > 1
                    ) {

                        row.deleteCell(
                            row.children.length - 1
                        );

                    }

                }
            );

        }
    );


    controls.appendChild(
        addRowButton
    );


    controls.appendChild(
        removeRowButton
    );


    controls.appendChild(
        addColumnButton
    );


    controls.appendChild(
        removeColumnButton
    );


    wrapper.appendChild(
        controls
    );


    return wrapper;

}
            break;


case "header": {

    const header =
        document.createElement("header");

    header.className =
        "html-site-header";


    const brand =
        document.createElement("div");

    brand.className =
        "html-header-brand";


    const title =
        document.createElement("div");

    title.className =
        "html-header-title";

    title.contentEditable =
        "true";

    title.textContent =
        "Website Title";


    const subtitle =
        document.createElement("div");

    subtitle.className =
        "html-header-subtitle";

    subtitle.contentEditable =
        "true";

    subtitle.textContent =
        "Your website subtitle";


    brand.appendChild(title);

    brand.appendChild(subtitle);


    const nav =
        document.createElement("nav");

    nav.className =
        "html-header-nav";


    const navItems =
        ensureElementArray(
            elementData,
            "navItems",
            [
                "Home",
                "About",
                "Contact"
            ]
        );


    function renderNav() {

        nav.innerHTML = "";


        navItems.forEach(
            function (item, index) {

                const link =
                    document.createElement("a");

                link.href = "#";

                link.textContent =
                    item;

                link.contentEditable =
                    "true";


                link.addEventListener(
                    "input",
                    function () {

                        navItems[index] =
                            link.textContent;

                    }
                );


                nav.appendChild(link);

            }
        );

    }


    renderNav();


    const contentArea =
        document.createElement("div");

    contentArea.className =
        "html-container-content";

    enableContainerDrop(
        contentArea
    );


    header.appendChild(brand);

    header.appendChild(nav);

    header.appendChild(contentArea);


    return header;

}

case "footer": {

    const footer =
        document.createElement(
            "footer"
        );


    footer.className =
        "html-footer-element";


    const text =
        document.createElement(
            "div"
        );


    text.className =
        "html-footer-text";


    text.contentEditable =
        "true";


    text.textContent =
        "© 2026 My Website";


    const nav =
        document.createElement(
            "div"
        );


    nav.className =
        "html-footer-navigation";


    [
        "Privacy",
        "Terms",
        "Contact"
    ]
    .forEach(
        function (name) {

            const link =
                document.createElement(
                    "a"
                );


            link.href =
                "#";


            link.textContent =
                name;


            link.contentEditable =
                "true";


            nav.appendChild(
                link
            );

        }
    );


    const dropArea =
        document.createElement(
            "div"
        );


    dropArea.className =
        "html-footer-extra-area";


    dropArea.textContent =
        "Drop footer content here";


    footer.appendChild(text);
    footer.appendChild(nav);
    footer.appendChild(dropArea);


    enableHtmlContainerDrop(
        footer,
        dropArea
    );


    return footer;

}

case "section": {

    const section =
        document.createElement(
            "section"
        );

    section.className =
        "html-layout-container html-section html-layout-section";
     
          section.style.display =
        "flex";

   section.style.flexDirection =
        "column";

   section.style.gap =
        "10px";

    section.style.minHeight =
        "80px";

    const header =
        document.createElement(
            "div"
        );

    header.className =
        "html-container-label";

    header.textContent =
        "SECTION";


    const contentArea =
        document.createElement(
            "div"
        );

    contentArea.className =
        "html-container-content html-layout-section";


    contentArea.dataset.container =
        "true";


    enableContainerDrop(
        contentArea
    );


    section.appendChild(header);

    section.appendChild(contentArea);
 
     section.classList.add(
        "html-layout-section"
    );

   section.innerHTML =
        "<div class='html-container-placeholder'>" +
        "Drop or add elements here" +
        "</div>";

    return section;

}

case "div":
case "container": {

    const container =
        document.createElement(
            "div"
        );

    container.className =
        "html-layout-container ";


   container.style.display =
        "flex";

  container.style.flexDirection =
        "column";

   container.style.gap =
        "10px";

    container.style.minHeight =
        "80px";

    const label =
        document.createElement(
            "div"
        );

    label.className =
        "html-container-label";

    label.textContent =
        "CONTAINER";


    const contentArea =
        document.createElement(
            "div"
        );

    contentArea.className =
        "html-container-content";

    contentArea.dataset.container =
        "true";


    enableContainerDrop(
        contentArea
    );


    container.appendChild(label);

    container.appendChild(contentArea);

 element.classList.add(
        "html-layout-container"
    );

    element.innerHTML =
        "<div class='html-container-placeholder'>" +
        "Container" +
        "</div>";

    return container;

}
// case "div":
// case "container": {

//     const container =
//         document.createElement(
//             type === "section"
//                 ? "section"
//                 : "div"
//         );


//     container.className =
//         "html-layout-container";


//     if (type === "section") {

//         container.classList.add(
//             "html-section-container"
//         );

//     }


//     if (type === "container") {

//         container.classList.add(
//             "html-content-container"
//         );

//     }


//     const title =
//         document.createElement(
//             "div"
//         );


//     title.className =
//         "html-container-title";


//     title.contentEditable =
//         "true";


//     title.textContent =
//         type === "section"
//             ? "New Section"
//             : "Container";


//     container.appendChild(
//         title
//     );


//     const dropArea =
//         document.createElement(
//             "div"
//         );


//     dropArea.className =
//         "html-container-drop-area";


//     dropArea.textContent =
//         "Drop or add elements here";


//     container.appendChild(
//         dropArea
//     );


//     enableHtmlContainerDrop(
//         container,
//         dropArea
//     );


//     return container;

// }

case "main":
case "article":
case "aside":
case "nav": {

    const element =
        document.createElement(
            type
        );


    element.contentEditable =
        "true";


    element.textContent =
        content ||
        getDefaultHtmlContent(
            type
        );


    element.style.minHeight =
        "60px";


    element.style.padding =
        "12px";


    element.style.cursor =
        "text";


    return element;

}
       
            break;


        case "label":

            element =
                document.createElement(
                    "label"
                );

            element.textContent =
                "Label";

            break;


        default:

            element =
                document.createElement(
                    "p"
                );

            element.contentEditable =
                "true";

            element.textContent =
                "Enter text...";

    }


    /*
     * Mark the real HTML element.
     */
    element.classList.add(
        "html-generated-content"
    );

    element.addEventListener(
    "input",
    function() {

        updateHtmlBuilderElementContent(
            elementData.id,
            element.innerHTML
        );

    }
);

    return element;
}

function applyButtonAction(
    actionType,
    actionValue
) {

    if (!selectedElement) {
        return;
    }


    if (
        selectedElement.tagName
            .toLowerCase() !== "button"
    ) {
        return;
    }


    selectedElement.dataset.actionType =
        actionType;


    selectedElement.dataset.actionValue =
        actionValue;


    if (
        actionType === "alert"
    ) {

        selectedElement.onclick =
            function () {

                alert(
                    actionValue
                );

            };

    }


    if (
        actionType === "url"
    ) {

        selectedElement.onclick =
            function () {

                window.open(
                    actionValue,
                    "_blank"
                );

            };

    }

}

window.cleanVisualBuilderExport =
function (
    clone
) {

    if (!clone) {

        return;

    }


    /*
     * Remove builder/editor-only controls.
     */

    clone
        .querySelectorAll(
            [

                ".html-element-selected",

                ".html-element-dragging",

                ".html-element-resize-handle",

                ".html-element-controls",

                ".html-element-resize-hint",

                ".html-builder-editor-only",

                ".html-builder-only",

                ".html-editor-control",

                ".html-add-position-btn",

                ".html-option-controls",

                ".html-element-toolbar",

                ".html-clone-btn",

                ".html-delete-btn",

                ".html-resize-handle",

                ".html-builder-add-dialog",

                ".html-add-element-dialog",

                ".html-add-element-backdrop",

                ".html-position-menu",

                ".html-position-controls"

            ]
            .join(
                ","
            )
        )
        .forEach(
            function (
                element
            ) {

                element.remove();

            }
        );


    /*
     * Fix images.
     */

    clone
        .querySelectorAll(
            "img"
        )
        .forEach(
            function (
                image
            ) {

                const source =
                    image.dataset.exportSrc ||
                    image.dataset.imageUrl ||
                    image.getAttribute(
                        "src"
                    );


                if (
                    source
                ) {

                    image.setAttribute(
                        "src",
                        source
                    );

                }


                image.removeAttribute(
                    "data-export-src"
                );


                image.removeAttribute(
                    "data-image-url"
                );

            }
        );


    /*
     * Fix video only if video exists.
     */

    clone
        .querySelectorAll(
            "video"
        )
        .forEach(
            function (
                video
            ) {

                const source =
                    video.dataset.exportSrc ||
                    video.getAttribute(
                        "src"
                    );


                if (
                    source
                ) {

                    video.setAttribute(
                        "src",
                        source
                    );

                }


                video.setAttribute(
                    "controls",
                    ""
                );


                video.removeAttribute(
                    "data-export-src"
                );

            }
        );


    /*
     * Fix audio only if audio exists.
     */

    clone
        .querySelectorAll(
            "audio"
        )
        .forEach(
            function (
                audio
            ) {

                audio.setAttribute(
                    "controls",
                    ""
                );

            }
        );


    /*
     * Preserve animation classes before
     * removing builder attributes.
     */

    clone
        .querySelectorAll(
            "[data-animation]"
        )
        .forEach(
            function (
                element
            ) {

                const animation =
                    element.dataset.animation;


                if (
                    animation
                ) {

                    element.classList.add(
                        animation
                    );

                }


                element.style.removeProperty(
                    "animation"
                );

            }
        );


    /*
     * Remove builder attributes.
     */

    clone
        .querySelectorAll(
            "*"
        )
        .forEach(
            function (
                element
            ) {

                element.removeAttribute(
                    "contenteditable"
                );


                element.removeAttribute(
                    "draggable"
                );


                element.removeAttribute(
                    "data-element-id"
                );


                element.removeAttribute(
                    "data-html-type"
                );


                element.removeAttribute(
                    "data-node-id"
                );


                element.removeAttribute(
                    "data-builder-id"
                );


                element.removeAttribute(
                    "data-builder-type"
                );


                /*
                 * Remove only editor classes.
                 */

                element.classList.remove(
                    "html-design-element"
                );


                element.classList.remove(
                    "html-element-selected"
                );


                element.classList.remove(
                    "html-element-dragging"
                );

            }
        );


    /*
     * Remove empty class attributes.
     */

    clone
        .querySelectorAll(
            "*"
        )
        .forEach(
            function (
                element
            ) {

                if (
                    element.hasAttribute(
                        "class"
                    ) &&
                    element.classList.length === 0
                ) {

                    element.removeAttribute(
                        "class"
                    );

                }

            }
        );

};

function cleanHtmlForExport(
    clone
) {

    if (!clone) {
        return clone;
    }


    /*
     * Remove editor controls.
     */

    clone.querySelectorAll(
        [
            ".html-editor-control",
            ".html-builder-only",
            ".html-add-position-btn",
            ".html-element-resize-handle",
            ".html-option-controls",
            ".html-builder-toolbar",
            ".html-element-controls"
        ].join(",")
    ).forEach(
        function (element) {

            element.remove();

        }
    );


    /*
     * Remove contenteditable.
     */

    clone.querySelectorAll(
        "[contenteditable]"
    ).forEach(
        function (element) {

            element.removeAttribute(
                "contenteditable"
            );

        }
    );


    /*
     * Remove drag attributes.
     */

    clone.querySelectorAll(
        "[draggable]"
    ).forEach(
        function (element) {

            element.removeAttribute(
                "draggable"
            );

        }
    );


    /*
     * Remove builder classes.
     */

    clone.querySelectorAll(
        ".html-design-element"
    ).forEach(
        function (element) {

            element.classList.remove(
                "html-element-selected"
            );

            element.classList.remove(
                "html-element-dragging"
            );

        }
    );


    /*
     * Fix image export.
     */

    clone.querySelectorAll(
        "img"
    ).forEach(
        function (image) {

            const source =
                image.dataset.exportSrc ||
                image.src;

            if (source) {

                image.src =
                    source;

            }

        }
    );


    /*
     * Fix video export.
     */

    clone.querySelectorAll(
        "video"
    ).forEach(
        function (video) {

            const source =
                video.dataset.exportSrc ||
                video.src;

            if (source) {

                video.src =
                    source;

            }

            video.removeAttribute(
                "contenteditable"
            );

        }
    );


    return clone;

}

function enableContainerDrop(
    container
) {

    container.addEventListener(
        "dragover",
        function (event) {

            event.preventDefault();

            event.stopPropagation();

            container.classList.add(
                "html-container-drag-over"
            );

        }
    );


    container.addEventListener(
        "dragleave",
        function () {

            container.classList.remove(
                "html-container-drag-over"
            );

        }
    );


    container.addEventListener(
        "drop",
        function (event) {

            event.preventDefault();

            event.stopPropagation();


            container.classList.remove(
                "html-container-drag-over"
            );


            const elementId =
                event.dataTransfer.getData(
                    "text/html-builder-id"
                );


            const element =
                document.getElementById(
                    elementId
                );


            if (!element) {
                return;
            }


            container.appendChild(
                element
            );

        }
    );

}
function createListControls(
    list,
    type
) {

    const controls =
        document.createElement("div");

    controls.className =
        "html-list-controls";


    const addButton =
        document.createElement("button");

    addButton.type =
        "button";

    addButton.textContent =
        "+ Add Item";


    addButton.addEventListener(
        "click",
        function () {

            const item =
                document.createElement("li");

            item.contentEditable =
                "true";

            item.textContent =
                "New item";


            list.appendChild(item);

        }
    );


    const removeButton =
        document.createElement("button");

    removeButton.type =
        "button";

    removeButton.textContent =
        "− Remove Last";


    removeButton.addEventListener(
        "click",
        function () {

            if (
                list.children.length > 1
            ) {

                list.lastElementChild.remove();

            }

        }
    );


    controls.appendChild(addButton);

    controls.appendChild(removeButton);


    return controls;

}

function ensureElementContentObject(elementData) {

    if (!elementData) {
        return {};
    }

    if (
        !elementData.content ||
        typeof elementData.content !== "object" ||
        Array.isArray(elementData.content)
    ) {

        elementData.content = {};

    }

    return elementData.content;

}


function ensureElementArray(
    elementData,
    property,
    defaultItems = []
) {

    const content =
        ensureElementContentObject(
            elementData
        );


    if (
        !Array.isArray(
            content[property]
        )
    ) {

        content[property] =
            [...defaultItems];

    }


    return content[property];

}

function enableHtmlContainerDrop(
    container,
    dropArea
) {

    dropArea.addEventListener(
        "dragover",
        function (event) {

            event.preventDefault();


            dropArea.classList.add(
                "html-container-drag-over"
            );

        }
    );


    dropArea.addEventListener(
        "dragleave",
        function () {

            dropArea.classList.remove(
                "html-container-drag-over"
            );

        }
    );


    dropArea.addEventListener(
        "drop",
        function (event) {

            event.preventDefault();


            dropArea.classList.remove(
                "html-container-drag-over"
            );


            const id =
                event.dataTransfer.getData(
                    "text/html-builder-id"
                );


            const element =
                document.getElementById(
                    id
                );


            if (element) {

                dropArea.appendChild(
                    element
                );

            }

        }
    );

}

function readMediaFileAsDataUrl(
    file,
    callback
) {

    if (!file) {
        return;
    }


    const reader =
        new FileReader();


    reader.onload =
        function (event) {

            callback(
                event.target.result
            );

        };


    reader.readAsDataURL(file);

}

function createListControls(
    list
) {

 let controls =
        document.createElement("div");


    controls.className =
        "html-builder-editor-only";


    const addButton =
        document.createElement("button");

    addButton.type =
        "button";

    addButton.textContent =
        "+ Add Item";


    addButton.onclick =
        function () {

            const item =
                document.createElement("li");

            item.contentEditable =
                "true";

            item.textContent =
                "New Item";


            list.appendChild(item);

        };


    const removeButton =
        document.createElement("button");

    removeButton.type =
        "button";

    removeButton.textContent =
        "− Remove Last";


    removeButton.onclick =
        function () {

            if (
                list.children.length > 1
            ) {

                list.lastElementChild.remove();

            }

        };


    controls.appendChild(addButton);
    controls.appendChild(removeButton);


    return controls;

}

function createControlButton(
    text
) {

    const button =
        document.createElement(
            "button"
        );


    button.type =
        "button";

    button.textContent =
        text;


    return button;

}

function updateHtmlBuilderElementContent(
    elementId,
    content
) {

    if (
        !window.htmlBuilderState ||
        !Array.isArray(
            window.htmlBuilderState.elements
        )
    ) {

        return;

    }


    const element =
        window
            .htmlBuilderState
            .elements
            .find(
                function(item) {

                    return (
                        item.id ===
                        elementId
                    );

                }
            );


    if (!element) {

        return;

    }


    element.content =
        content;

}

function initializeHtmlCssBuilderPanel() {

    const panel =
        document.getElementById(
            "htmlElementStylePanel"
        );

    if (!panel) {

        console.warn(
            "htmlElementStylePanel not found."
        );

        return;

    }


    /*
     * Prevent duplicate initialization.
     */

    if (
        panel.dataset.initialized ===
        "true"
    ) {

        return;

    }


    panel.dataset.initialized =
        "true";


    console.log(
        "HTML element style panel initialized."
    );



    /*
     * Clear old content.
     */

    panel.innerHTML = "";


    const title =
        document.createElement(
            "h3"
        );

    title.textContent =
        "Select an element";


    const description =
        document.createElement(
            "p"
        );

    description.textContent =
        "Click an element in the HTML design to style it.";


    panel.appendChild(
        title
    );

    panel.appendChild(
        description
    );


    /*
     * Selected element controls
     * will be added here later.
     */

}

function addHtmlPositionButtons(
    container
) {

    const positions = [
        "top",
        "bottom",
        "left",
        "right"
    ];


    positions.forEach(
        function (position) {

            const button =
                document.createElement(
                    "button"
                );

            button.type =
                "button";

          button.className =
                "html-add-position-btn " +
                "html-add-position-" +
                position;

            button.dataset.position =
                position;

            button.textContent =
                "+";

            button.title =
                "Add element " +
                position;


           button.addEventListener(
                "click",
                function (event) {

                    event.preventDefault();

                    event.stopPropagation();


                    openHtmlAddElementDialog(
                        container,
                        position
                    );

                }
            );


            container.appendChild(
                button
            );

        }
    );
}

function openHtmlAddElementDialog(
    referenceElement,
    position
) {

    closeHtmlAddElementDialog();


    const overlay =
        document.createElement(
            "div"
        );


    overlay.id =
        "htmlAddElementOverlay";


    overlay.className =
        "html-add-element-overlay";


    const dialog =
        document.createElement(
            "div"
        );


    dialog.className =
        "html-add-element-dialog";


    const closeButton =
        document.createElement(
            "button"
        );


    closeButton.type =
        "button";

closeButton.className =
    "html-add-dialog-close";


    closeButton.innerHTML =
        "✕";


    closeButton.addEventListener(
        "click",
        closeHtmlAddElementDialog
    );


    dialog.appendChild(
        closeButton
    );


    const title =
        document.createElement(
            "h3"
        );


    title.textContent =
        "Add Element";


    dialog.appendChild(
        title
    );


    const types = [

        ["heading", "Heading"],

        ["paragraph", "Paragraph"],

        ["text", "Text"],

        ["image", "Image"],

        ["audio", "Audio"],

        ["video", "Video"],

        ["button", "Button"],

        ["link", "Link"],

        ["unordered-list", "Bullet List"],

        ["ordered-list", "Number List"],

        ["dropdown", "Dropdown"],

        ["checkbox", "Checkbox"],

        ["radio", "Radio"],

        ["table", "Table"]

    ];


    const grid =
        document.createElement(
            "div"
        );


    grid.className =
        "html-add-element-grid";


    types.forEach(
        function ([type, label]) {

            const button =
                document.createElement(
                    "button"
                );


            button.type =
                "button";


            button.textContent =
                "+ " + label;


            button.addEventListener(
                "click",
                function () {

                    const newElement =
                        createHtmlElement(
                            type,
                            null,
                            null,
                            position
                        );


                    if (newElement) {

                        insertRelativeToElement(
                            referenceElement,
                            newElement,
                            position
                        );

                    }


                    closeHtmlAddElementDialog();

                }
            );


            grid.appendChild(
                button
            );

        }
    );


    dialog.appendChild(
        grid
    );


    overlay.appendChild(
        dialog
    );


    document.body.appendChild(
        overlay
    );


    /*
     * Clicking blank overlay closes dialog.
     */

    overlay.addEventListener(
        "click",
        function (event) {

            if (
                event.target === overlay
            ) {

                closeHtmlAddElementDialog();

            }

        }
    );

}

function closeHtmlAddElementDialog() {

    const overlay =
        document.getElementById(
            "htmlAddElementOverlay"
        );


    if (overlay) {

        overlay.remove();

    }

}

setTimeout(
    function () {

        document.addEventListener(
            "click",
            outsideDialogHandler
        );

    },
    0
);

function outsideDialogHandler(
    event
) {

    const dialog =
        document.querySelector(
            ".html-add-element-dialog"
        );


    if (!dialog) {

        document.removeEventListener(
            "click",
            outsideDialogHandler
        );

        return;

    }


    if (
        !dialog.contains(
            event.target
        )
    ) {

        dialog.remove();


        document.removeEventListener(
            "click",
            outsideDialogHandler
        );

    }

}

function insertHtmlElementAtPosition(
    canvas,
    newElement,
    position = "bottom",
    referenceElement = null
) {

    if (!canvas || !newElement) {
        return;
    }


    /*
     * -----------------------------------------------------
     * NORMALIZE POSITION
     * -----------------------------------------------------
     */

    position =
        String(position || "bottom")
            .trim()
            .toLowerCase();


    /*
     * -----------------------------------------------------
     * IF NO REFERENCE ELEMENT
     * ADD TO CANVAS
     * -----------------------------------------------------
     */

    if (
        !referenceElement ||
        !referenceElement.parentNode
    ) {

        canvas.appendChild(
            newElement
        );

        return;
    }


    /*
     * -----------------------------------------------------
     * TOP
     * -----------------------------------------------------
     */

    if (position === "top") {

        referenceElement.before(
            newElement
        );

        return;
    }


    /*
     * -----------------------------------------------------
     * BOTTOM
     * -----------------------------------------------------
     */

    if (position === "bottom") {

        referenceElement.after(
            newElement
        );

        return;
    }


    /*
     * -----------------------------------------------------
     * LEFT
     * -----------------------------------------------------
     */

    if (position === "left") {

        insertElementHorizontally(
            referenceElement,
            newElement,
            "left"
        );

        return;
    }


    /*
     * -----------------------------------------------------
     * RIGHT
     * -----------------------------------------------------
     */

    if (position === "right") {

        insertElementHorizontally(
            referenceElement,
            newElement,
            "right"
        );

        return;
    }


    /*
     * -----------------------------------------------------
     * DEFAULT
     * -----------------------------------------------------
     */

    canvas.appendChild(
        newElement
    );

}

function insertElementHorizontally(
    referenceElement,
    newElement,
    direction = "right"
) {

    if (
        !referenceElement ||
        !newElement
    ) {
        return;
    }


    const parent =
        referenceElement.parentElement;


    if (!parent) {

        referenceElement.after(
            newElement
        );

        return;
    }


    /*
     * Check whether element is already
     * inside a horizontal row.
     */

    let row =
        referenceElement.closest(
            ".html-horizontal-row"
        );


    /*
     * CREATE ROW IF NEEDED
     */

    if (!row) {

        row =
            document.createElement(
                "div"
            );


        row.className =
            "html-horizontal-row";


        row.style.display =
            "flex";


        row.style.flexDirection =
            "row";


        row.style.alignItems =
            "flex-start";


        row.style.gap =
            "12px";


        row.style.width =
            "100%";


        row.style.flexWrap =
            "wrap";


        parent.insertBefore(
            row,
            referenceElement
        );


        row.appendChild(
            referenceElement
        );

    }


    /*
     * INSERT LEFT
     */

    if (direction === "left") {

        row.insertBefore(
            newElement,
            referenceElement
        );

    }


    /*
     * INSERT RIGHT
     */

    else {

        referenceElement.after(
            newElement
        );

    }


    /*
     * FLEX SETTINGS
     */

    newElement.style.flex =
        "1 1 auto";


    newElement.style.minWidth =
        "120px";

}

function openHtmlElementTypeChooser(
    position,
    referenceElement
) {

    const existing =
        document.getElementById(
            "html-element-type-menu"
        );

    if (existing) {
        existing.remove();
    }


    const menu =
        document.createElement(
            "div"
        );

    menu.id =
        "html-element-type-menu";

    menu.className =
        "html-element-type-menu";


    const title =
        document.createElement(
            "strong"
        );

    title.textContent =
        "Add element";

    menu.appendChild(
        title
    );


    const types = [

        ["text", "Text"],
        ["heading", "Heading"],
        ["paragraph", "Paragraph"],
        ["image", "Image"],
        ["video", "Video"],
        ["audio", "Audio"],
        ["button", "Button"],
        ["link", "Link"],
        ["input", "Input"],
        ["textarea", "Textarea"],
        ["form", "Form"],
        ["table", "Table"],
        ["list", "List"],
        ["div", "Container"],
        ["section", "Section"],
        ["article", "Article"],
        ["header", "Header"],
        ["footer", "Footer"],
        ["nav", "Navigation"],
        ["label", "Label"],
         ["aside", "Side Panel"],
    ["main", "Main Content"],
    ["hr", "Horizontal Line"]

    ];


    types.forEach(
        function ([value, label]) {

            const button =
                document.createElement(
                    "button"
                );

            button.type =
                "button";

            button.textContent =
                label;

button.addEventListener(
    "click",
    function () {

        /*
         * Create the selected HTML element.
         *
         * Arguments:
         *
         * 1. type
         * 2. content
         * 3. elementData
         * 4. initial position
         */

        const newElement =
            createHtmlElement(

                value,

                null,

                null,

                "bottom"

            );


        if (!newElement) {

            return;

        }


        /*
         * Insert relative to
         * the currently selected/reference element.
         */

        switch (position) {


            case "top":

                referenceElement.before(
                    newElement
                );

                break;


            case "bottom":

                referenceElement.after(
                    newElement
                );

                break;


            case "left":

                referenceElement.before(
                    newElement
                );

                break;


            case "right":

                referenceElement.after(
                    newElement
                );

                break;


            default:

                referenceElement.after(
                    newElement
                );

                break;

        }


        /*
         * Select newly added element.
         */

        selectHtmlElement(
            newElement
        );

        window.populateSelectedElementStyleControls(
    newElement
);
        /*
         * Close add-element menu.
         */

        menu.remove();

    }
);


menu.appendChild(
    button
);

        }
    );


    document.body.appendChild(
        menu
    );


    /*
     * Simple positioning.
     */
    const rect =
        referenceElement.getBoundingClientRect();


    menu.style.position =
        "fixed";

    menu.style.left =
        Math.min(
            rect.right + 10,
            window.innerWidth - 230
        ) + "px";

    menu.style.top =
        Math.min(
            rect.top,
            window.innerHeight - 400
        ) + "px";

}

function addHtmlBuilderElement(type) {

    if (
        !window.htmlBuilderState
    ) {

        window.htmlBuilderState = {

            elements: [],

            selectedId: null

        };

    }


    const elementData = {

        id:

            "html-element-" +

            Date.now() +

            "-" +

            Math.random()
                .toString(36)
                .slice(2, 7),


        type:

            type,


        content:

            getDefaultHtmlContent(
                type
            ),


        parentId:

            null,


        styles:

            getDefaultHtmlStyles(
                type
            )

    };


    /*
     * Save in state.
     */

    window
        .htmlBuilderState
        .elements
        .push(
            elementData
        );


    window
        .htmlBuilderState
        .selectedId =

        elementData.id;


    /*
     * IMPORTANT
     *
     * Do NOT call:
     *
     * renderHtmlBuilder();
     *
     * That rebuilds the entire canvas
     * and destroys current editing.
     */


  const newElement =

    createHtmlElement(

        type,

        null,

        elementData,

        "bottom"

    );


if (newElement) {

    selectHtmlElement(
        newElement
    );
window.populateSelectedElementStyleControls(
    newElement
);
}

}

// function renderHtmlBuilder() {

//     const canvas =
//         document.getElementById(
//             "htmlDesignCanvas"
//         );


//     if (!canvas) {
//         return;
//     }


//     canvas.innerHTML =
//         "";


//     htmlBuilderState.elements.forEach(
//         function (elementData) {

//             createHtmlElement(
//                 elementData.type,
//                 "bottom",
//                 elementData
//             );

//         }
//     );

// }

let draggedHtmlElement = null;

// function makeHtmlElementDraggable(
//     element
// ) {

//     if (!element) {
//         return;
//     }


//     element.draggable =
//         true;


//     element.addEventListener(
//         "dragstart",
//         function (event) {

//             event.dataTransfer.effectAllowed =
//                 "move";

//             event.dataTransfer.setData(
//                 "text/plain",
//                 element.id
//             );

//             element.classList.add(
//                 "dragging"
//             );

//         }
//     );


//     element.addEventListener(
//         "dragend",
//         function () {

//             element.classList.remove(
//                 "dragging"
//             );

//         }
//     );

// }

function handleGeneratorTargetChange() {

    const target =
        getCurrentGeneratorTarget();


    console.log(
        "TARGET SELECTED:",
        target
    );


    /*
     * Normal key/value UI
     */

    const keyValueLayout =
        document.getElementById(
            "keyValueTabContent"
        ) ||
        document.querySelector(
            ".key-value-layout"
        );


    /*
     * HTML builder
     */

    const htmlBuilder =
        document.getElementById(
            "visualHtmlCssBuilder"

        );


    if (target === "html") {

        if (keyValueLayout) {
            keyValueLayout.style.display =
                "none";
        }

        if (htmlBuilder) {
            htmlBuilder.style.display =
                "block";
        }

      //  initializeHtmlDesignBuilder();

    } else {

        if (keyValueLayout) {
            keyValueLayout.style.display =
                "";
        }

        if (htmlBuilder) {
            htmlBuilder.style.display =
                "none";
        }

    }


    /*
     * Datatype dropdowns only for
     * normal non-SQL targets.
     */

    if (
        target !== "html" &&
        typeof refreshDatatypeDropdowns ===
            "function"
    ) {

        refreshDatatypeDropdowns();

    }


    if (
        typeof updateSqlConstraintVisibility ===
            "function"
    ) {

        updateSqlConstraintVisibility();

    }

}
window.targetType.addEventListener(
    "change",
    function () {

       // refreshDatatypeDropdowns();

        updateVisualBuilderVisibility();
if (targetType) {

    targetType.addEventListener(
        "change",
        handleGeneratorTargetChange
    );

}
    }
);

function initializeGeneratorTargetFromUrl() {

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


    if (!urlTarget) {
        return "";
    }


    if (!targetType) {
        return urlTarget;
    }


    const optionExists =
        Array.from(
            targetType.options
        ).some(
            option =>
                option.value.toLowerCase() ===
                urlTarget
        );


    if (!optionExists) {

        console.warn(
            "Unknown generator target:",
            urlTarget
        );

        return "";
    }


    targetType.value =
        urlTarget;


    console.log(
        "Generator target loaded from Home:",
        urlTarget
    );


    return urlTarget;
}

function enableHtmlElementDragDrop(
    element
) {

    element.addEventListener(
        "dragstart",
        function () {

            draggedHtmlElement =
                element;

            element.classList.add(
                "html-element-dragging"
            );

        }
    );


    element.addEventListener(
        "dragend",
        function () {

            element.classList.remove(
                "html-element-dragging"
            );

            draggedHtmlElement =
                null;

        }
    );


    element.addEventListener(
        "dragover",
        function (event) {

            event.preventDefault();

        }
    );


    element.addEventListener(
        "drop",
        function (event) {

            event.preventDefault();


            if (
                !draggedHtmlElement ||
                draggedHtmlElement === element
            ) {
                return;
            }


            const rect =
                element.getBoundingClientRect();


            const middle =
                rect.top +
                rect.height / 2;


            if (
                event.clientY < middle
            ) {

                element.before(
                    draggedHtmlElement
                );

            } else {

                element.after(
                    draggedHtmlElement
                );

            }

        }
    );
}


function getDefaultHtmlContent(type) {

    switch (type) {

        case "heading":
            return "Your Heading";

        case "paragraph":
            return "Your paragraph text goes here.";

        case "text":
            return "Your text";

        case "button":
            return "Click Me";

        case "link":
            return "Visit Link";

        case "image":
            return "";

        case "video":
            return "";

        case "audio":
            return "";

        default:
            return "";

    }

}

function createHtmlInsertControls(element) {

    const controls =
        document.createElement(
            "div"
        );

    controls.className =
        "html-insert-controls";


    const positions = [
        "top",
        "right",
        "bottom",
        "left"
    ];


    positions.forEach(
        function(position) {

            const button =
                document.createElement(
                    "button"
                );

            button.type =
                "button";

            button.className =
                "html-insert-btn html-insert-" +
                position;

            button.textContent =
                "+";

            button.title =
                "Add content " +
                position;


            button.addEventListener(
                "click",
                function(event) {

                    event.stopPropagation();


                    openHtmlContentPicker(
                        element,
                        position
                    );

                }
            );


            controls.appendChild(
                button
            );

        }
    );


    return controls;

}

function openHtmlContentPicker(
    referenceElement,
    position
) {

    /*
     * Your existing HTML types
     * can populate this palette.
     */

    const type =
        prompt(
            "Enter content type:\n\n" +
            "heading\n" +
            "paragraph\n" +
            "text\n" +
            "image\n" +
            "video\n" +
            "audio\n" +
            "button\n" +
            "link\n" +
            "container"
        );


    if (!type) {
        return;
    }


    addHtmlElementRelativeTo(
        referenceElement,
        type,
        position
    );

}



/* ============================================================
 * MULTI-OBJECT DISPATCH
 * ============================================================
 * Add Object stores each property as a list of values. Build each
 * source-language sample from the corresponding value set while
 * emitting the model/class declaration only once.
 */
function generateByTarget(data, target) {
    const normalized = String(target ?? "").trim().toLowerCase();
    const rows = Array.isArray(data) ? data : [];
    if (["sql", "html", "css"].includes(normalized)) return generateByTargetSingle(data, target);
    const count = Math.max(1, ...rows.map(item => Array.isArray(item.values) ? item.values.length : 1));

    // Data formats already consume the complete column-oriented values array.
    if (["json", "yaml", "yml", "csv", "xml", "txt", "text"].includes(normalized)) {
        return generateByTargetSingle(rows, target);
    }

    const marker = normalized === "python" ? "# Generated object with actual values" :
        "// Generated object with actual values";

    // C and Rust each require exactly one entry-point function. Combine
    // each object's initialization/printing statements inside one main().
    if (normalized === "c" || normalized === "rust") {
        const samples = [];
        let preamble = "";
        for (let i = 0; i < count; i++) {
            const rowData = rows.map(item => {
                const values = Array.isArray(item.values) ? item.values : [item.value ?? ""];
                return { ...item, value: values[i] ?? "", values: [values[i] ?? ""] };
            });
            const source = generateByTargetSingle(rowData, target);
            const markerAt = source.indexOf(marker);
            if (markerAt < 0) continue;
            if (!preamble) preamble = source.slice(0, markerAt);
            const bodyStart = source.indexOf("{", markerAt) + 1;
            const bodyEnd = source.lastIndexOf("}");
            let body = source.slice(bodyStart, bodyEnd).trim();
            if (normalized === "c") body = body.replace(/\s*return 0;\s*$/, "");
            body = body.replace(/\bmodel\b/g, `model${i + 1}`);
            samples.push(body);
        }
        const entry = normalized === "c" ? "int main()" : "fn main()";
        const ending = normalized === "c" ? "    return 0;\n}" : "}";
        return preamble + marker + "\n" + entry + " {\n" + samples.join("\n\n") + "\n" + ending;
    }

    let combined = "";
    for (let i = 0; i < count; i++) {
        const rowData = rows.map(item => {
            const values = Array.isArray(item.values) ? item.values : [item.value ?? ""];
            return { ...item, value: values[i] ?? "", values: [values[i] ?? ""] };
        });
        const source = generateByTargetSingle(rowData, target);
        if (i === 0) {
            combined = source;
        } else {
            const markerAt = source.indexOf(marker);
            if (markerAt < 0) {
                // For unsupported legacy sample layouts, keep the first source intact.
                continue;
            }
            let sample = source.slice(markerAt + marker.length).trim();
            // Avoid redeclaring the same sample variable for each object.
            const suffix = String(i + 1);
            sample = sample.replace(/\b(model)\b/g, `$1${suffix}`);
            combined += "\n\n" + marker + " " + (i + 1) + "\n" + sample;
        }
    }
    return combined;
}
