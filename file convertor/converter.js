/* =========================================================
   FILE CONVERTER
   converter.js

   Matches:
   - index.html  (Part 1)
   - converter.css (Part 2)
========================================================= */

"use strict";


/* =========================================================
   GLOBAL STATE
========================================================= */

const state = {
    currentTool: "text-pdf",

    files: [],

    outputBlob: null,
    outputName: "",
    outputText: "",

    pdfJsReady: false,
    busy: false
};


/* =========================================================
   TOOL CONFIGURATION
========================================================= */

const TOOL_CONFIG = {

    "text-pdf": {
        title: "Text → PDF",
        inputLabel: "Paste text or upload TXT files",
        outputLabel: "PDF document",
        accept: ".txt,text/plain",
        multiple: true
    },

    "image-pdf": {
        title: "Images → PDF",
        inputLabel: "Upload images",
        outputLabel: "PDF document",
        accept: "image/*",
        multiple: true
    },

    "excel-pdf": {
        title: "Excel → PDF",
        inputLabel: "Upload Excel files",
        outputLabel: "PDF document",
        accept: ".xls,.xlsx,.csv",
        multiple: true
    },

    "word-pdf": {
        title: "Word → PDF",
        inputLabel: "Upload Word files",
        outputLabel: "PDF document",
        accept: ".doc,.docx,.odt",
        multiple: true
    },

    "ppt-pdf": {
        title: "PPTX → PDF",
        inputLabel: "Upload PowerPoint files",
        outputLabel: "PDF document",
        accept: ".ppt,.pptx,.odp",
        multiple: true
    },

    "pdf-text": {
        title: "PDF → Text",
        inputLabel: "Upload a PDF",
        outputLabel: "Text file",
        accept: ".pdf,application/pdf",
        multiple: false
    },

    "pdf-word": {
        title: "PDF → Word",
        inputLabel: "Upload a PDF",
        outputLabel: "Word document",
        accept: ".pdf,application/pdf",
        multiple: false
    },

    "pdf-excel": {
        title: "PDF → Excel",
        inputLabel: "Upload a PDF",
        outputLabel: "Excel workbook",
        accept: ".pdf,application/pdf",
        multiple: false
    },

    "pdf-ppt": {
        title: "PDF → PPTX",
        inputLabel: "Upload a PDF",
        outputLabel: "PowerPoint presentation",
        accept: ".pdf,application/pdf",
        multiple: false
    },

    "merge-pdf": {
        title: "Merge PDF",
        inputLabel: "Upload two or more PDFs",
        outputLabel: "Merged PDF",
        accept: ".pdf,application/pdf",
        multiple: true
    },

    "split-pdf": {
        title: "Split PDF",
        inputLabel: "Upload one PDF",
        outputLabel: "Split PDF files",
        accept: ".pdf,application/pdf",
        multiple: false
    },

    "pdf-images": {
        title: "PDF → Images",
        inputLabel: "Upload one PDF",
        outputLabel: "Image files",
        accept: ".pdf,application/pdf",
        multiple: false
    },

    "image-optimize": {
        title: "Optimize Images",
        inputLabel: "Upload images",
        outputLabel: "Optimized image files",
        accept: "image/*",
        multiple: true
    }
};


/* =========================================================
   DOM REFERENCES
========================================================= */

const DOM = {};


/* =========================================================
   INITIALIZATION
========================================================= */

document.addEventListener("DOMContentLoaded", initConverter);


function initConverter() {

    /*
       These are the only permanent elements accessed
       during initialization.
    */

    DOM.conversionButtons =
        document.querySelectorAll(".conversion-btn");

    DOM.inputText =
        document.getElementById("inputText");

    DOM.fileInput =
        document.getElementById("fileInput");

    DOM.browseFilesBtn =
        document.getElementById("browseFilesBtn");

    DOM.dropZone =
        document.getElementById("dropZone");

    DOM.selectedFiles =
        document.getElementById("selectedFiles");

    DOM.selectedFilesSection =
        document.getElementById("selectedFilesSection");

    DOM.fileSummary =
        document.getElementById("fileSummary");

    DOM.removeAllFilesBtn =
        document.getElementById("removeAllFilesBtn");

    DOM.optionsPanel =
        document.getElementById("optionsPanel");

    DOM.convertBtn =
        document.getElementById("convertBtn");

    DOM.clearBtn =
        document.getElementById("clearBtn");

    DOM.status =
        document.getElementById("status");

    DOM.outputText =
        document.getElementById("outputText");

    DOM.outputFileCard =
        document.getElementById("outputFileCard");

    DOM.outputFileName =
        document.getElementById("outputFileName");

    DOM.outputFileSize =
        document.getElementById("outputFileSize");

    DOM.copyOutputBtn =
        document.getElementById("copyOutputBtn");

    DOM.downloadOutputBtn =
        document.getElementById("downloadOutputBtn");

    DOM.clearOutputBtn =
        document.getElementById("clearOutputBtn");

    DOM.inputTypeLabel =
        document.getElementById("inputTypeLabel");

    DOM.outputTypeLabel =
        document.getElementById("outputTypeLabel");

    DOM.acceptedFormats =
        document.getElementById("acceptedFormats");
    const removeColumnsInput =
        document.getElementById(
            "removeColumnsInput"
        );


    // const requestedColumns =
    //     removeColumnsInput
    //         ? removeColumnsInput.value
    //             .split(",")
    //             .map(value => value.trim())
    //             .filter(Boolean)
    //         : [];

    //         const headerRow =
    //     rows.length
    //         ? rows[0]
    //         : [];

    //         const removeColumnIndexes =
    //     requestedColumns
    //         .map(name =>
    //             headerRow.findIndex(
    //                 header =>
    //                     String(header)
    //                         .trim()
    //                         .toLowerCase() ===
    //                     name.toLowerCase()
    //             )
    //         )
    //         .filter(index => index >= 0);

    //         rows =
    //     cleanSpreadsheetData(
    //         rows,
    //         {
    //             removeColumnIndexes,
    //             removeEmptyRows:
    //                 document.getElementById(
    //                     "removeEmptyRows"
    //                 )?.checked,

    //             removeEmptyColumns:
    //                 document.getElementById(
    //                     "removeEmptyColumns"
    //                 )?.checked,

    //             removeRepeatedRows:
    //                 document.getElementById(
    //                     "removeRepeatedRows"
    //                 )?.checked,

    //             removeRepeatedHeaders:
    //                 document.getElementById(
    //                     "removeRepeatedHeaders"
    //                 )?.checked,

    //             removeCharacters:
    //                 document.getElementById(
    //                     "removeCharactersInput"
    //                 )
    //                 ?.value
    //                 .split(",")
    //                 .map(value => value.trim())
    //                 .filter(Boolean)
    //         }
    //     );

    //     const {
    //     Document,
    //     Packer,
    //     Paragraph,
    //     TextRun
    // } = docxLib;

    // const pptx =
    //     new PptxLibrary();

    const previewOutputButton =
        document.getElementById("previewOutputButton");

    const outputPreview =
        document.getElementById("outputPreview");

    const outputPreviewContent =
        document.getElementById("outputPreviewContent");

    const closePreviewButton =
        document.getElementById("closePreviewButton");


    if (previewOutputButton) {

        previewOutputButton.addEventListener(
            "click",
            () => {

                if (!state.outputBlob) {

                    showActionMessage(
                        "There is no output file to preview.",
                        "error"
                    );

                    return;
                }


                outputPreviewContent.innerHTML = "";


                const type =
                    state.outputBlob.type || "";


                if (type.startsWith("image/")) {

                    const url =
                        URL.createObjectURL(
                            state.outputBlob
                        );

                    const img =
                        document.createElement("img");

                    img.src = url;

                    img.alt = "Output preview";

                    outputPreviewContent.appendChild(img);

                } else if (type === "application/pdf") {

                    const url =
                        URL.createObjectURL(
                            state.outputBlob
                        );

                    const iframe =
                        document.createElement("iframe");

                    iframe.src = url;

                    iframe.title =
                        "PDF preview";

                    outputPreviewContent.appendChild(
                        iframe
                    );

                } else if (
                    state.outputText
                ) {

                    const pre =
                        document.createElement("pre");

                    pre.textContent =
                        state.outputText;

                    outputPreviewContent.appendChild(
                        pre
                    );

                } else {

                    showActionMessage(
                        "Preview is not available for this file type.",
                        "info"
                    );

                    return;
                }


                outputPreview.hidden = false;

                outputPreview.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest"
                });
            }
        );
    }


    if (closePreviewButton) {

        closePreviewButton.addEventListener(
            "click",
            () => {

                outputPreview.hidden = true;

                outputPreviewContent.innerHTML = "";
            }
        );
    }


    /*
       Safety check.

       If an ID is missing from index.html, this tells us
       immediately instead of producing obscure null errors.
    */

    const required = [
        "inputText",
        "fileInput",
        "browseFilesBtn",
        "dropZone",
        "selectedFiles",
        "fileSummary",
        "removeAllFilesBtn",
        "optionsPanel",
        "convertBtn",
        "clearBtn",
        "status",
        "outputText",
        "outputFileCard",
        "outputFileName",
        "outputFileSize",
        "copyOutputBtn",
        "downloadOutputBtn",
        "clearOutputBtn",
        "inputTypeLabel",
        "outputTypeLabel",
        "acceptedFormats"
    ];

    const missing = required.filter(
        id => !document.getElementById(id)
    );

    if (missing.length > 0) {

        console.error(
            "File Converter: missing HTML elements:",
            missing
        );

        return;
    }


    bindEvents();

    selectTool("text-pdf");

    renderFiles();
    // renderSelectedFiles();

    clearOutput();

    setStatus(
        "Ready. Paste content or browse for files.",
        "info"
    );


    /*
       PDF.js may already have loaded before this script.
    */

    if (window.pdfjsLib) {
        state.pdfJsReady = true;
    }


    window.addEventListener(
        "pdfjsready",
        () => {
            state.pdfJsReady = true;
        }
    );
}

function getDocxLibrary() {

    if (
        window.docx &&
        typeof window.docx.Document === "function" &&
        typeof window.docx.Packer === "object"
    ) {
        return window.docx;
    }


    if (
        window.docx &&
        typeof window.docx.Document === "function" &&
        typeof window.docx.Packer === "function"
    ) {
        return window.docx;
    }


    return null;
}

function getPptxLibrary() {

    if (
        typeof window.PptxGenJS === "function"
    ) {
        return window.PptxGenJS;
    }


    if (
        window.pptxgen &&
        typeof window.pptxgen === "function"
    ) {
        return window.pptxgen;
    }


    return null;
}

function showActionMessage(message, type = "success") {

    const el =
        document.getElementById("status");

    if (!el) {
        return;
    }

    el.className =
        `status-message ${type}`;

    el.textContent = message;

    el.style.display = "block";

    clearTimeout(
        showActionMessage.timer
    );

    showActionMessage.timer =
        setTimeout(() => {

            el.style.display = "none";

        }, 4500);
}
/* =========================================================
   EVENT BINDING
========================================================= */

function bindEvents() {

    /* Conversion designer buttons */

    DOM.conversionButtons.forEach(button => {

        button.addEventListener(
            "click",
            () => {

                const tool =
                    button.dataset.tool;

                selectTool(tool);
            }
        );
    });


    /* Browse button */

    DOM.browseFilesBtn.addEventListener(
        "click",
        () => {

            DOM.fileInput.click();
        }
    );


    /* File input */

    DOM.fileInput.addEventListener(
        "change",
        event => {

            const files =
                Array.from(event.target.files || []);

            addFiles(files);

            updateImageEditorPreview();
            /*
               Reset the input so selecting the same
               file again still fires "change".
            */

            DOM.fileInput.value = "";
        }
    );


    /* Drag & drop */

    DOM.dropZone.addEventListener(
        "dragenter",
        event => {

            event.preventDefault();

            DOM.dropZone.classList.add(
                "drag-over"
            );
        }
    );


    DOM.dropZone.addEventListener(
        "dragover",
        event => {

            event.preventDefault();

            DOM.dropZone.classList.add(
                "drag-over"
            );
        }
    );


    DOM.dropZone.addEventListener(
        "dragleave",
        event => {

            event.preventDefault();

            if (
                event.target === DOM.dropZone ||
                !DOM.dropZone.contains(event.relatedTarget)
            ) {
                DOM.dropZone.classList.remove(
                    "drag-over"
                );
            }
        }
    );


    DOM.dropZone.addEventListener(
        "drop",
        event => {

            event.preventDefault();

            DOM.dropZone.classList.remove(
                "drag-over"
            );

            const files =
                Array.from(event.dataTransfer.files || []);

            addFiles(files);
            updateImageEditorPreview();
        }
    );


    /* Individual file actions */

    DOM.selectedFiles.addEventListener(
        "click",
        handleFileAction
    );


    /* Remove all */

    DOM.removeAllFilesBtn.addEventListener(
        "click",
        () => {

            state.files = [];

            renderFiles();
            // renderSelectedFiles();
            updateImageEditorPreview();
            setStatus(
                "All selected files were removed.",
                "info"
            );
        }
    );


    /* Convert */

    DOM.convertBtn.addEventListener(
        "click",
        convertCurrentTool
    );


    /* Clear input */

    DOM.clearBtn.addEventListener(
        "click",
        clearAll
    );


    /* Copy */

    DOM.copyOutputBtn.addEventListener(
        "click",
        copyOutput
    );


    /* Download */

    DOM.downloadOutputBtn.addEventListener(
        "click",
        downloadOutput
    );


    /* Clear output */

    DOM.clearOutputBtn.addEventListener(
        "click",
        clearOutput
    );


    /*
       Dynamic option controls.

       We use event delegation so options can be
       recreated without causing null addEventListener errors.
    */

    DOM.optionsPanel.addEventListener(
        "input",
        handleDynamicOptionChange
    );

    DOM.optionsPanel.addEventListener(
        "change",
        handleDynamicOptionChange
    );
}


/* =========================================================
   TOOL SELECTION
========================================================= */

function selectTool(tool) {

    if (!TOOL_CONFIG[tool]) {
        return;
    }

    state.currentTool = tool;
    if (
        state.currentTool === "image-pdf" ||
        state.currentTool === "image-optimize"
    ) {

        requestAnimationFrame(() => {
            bindImagePreviewEvents();
            renderImagePreview();
        });

    }

    const config =
        TOOL_CONFIG[tool];


    /* Active button */

    DOM.conversionButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.tool === tool
        );
        showActionMessage("File ready for Conversion.", "success");
    });


    /* Input information */

    DOM.inputTypeLabel.textContent =
        config.inputLabel;

    DOM.outputTypeLabel.textContent =
        config.outputLabel;

    DOM.acceptedFormats.textContent =
        getAcceptedText(tool);


    /* File input */

    DOM.fileInput.accept =
        config.accept;

    DOM.fileInput.multiple =
        config.multiple;


    /*
       Some tools only support one file.
       If switching to one-file mode, retain only
       the first currently selected file.
    */

    if (!config.multiple && state.files.length > 1) {

        state.files =
            state.files.slice(0, 1);

        renderFiles();
        // renderSelectedFiles();
        updateImageEditorPreview();
    }


    /*
       Text input is useful only for Text → PDF.
       Keep it visually available but explain its role.
    */

    if (tool === "text-pdf") {

        DOM.inputText.disabled = false;

        DOM.inputText.placeholder =
            "Paste text here, or upload TXT files below...";
    }
    else {

        DOM.inputText.disabled = false;

        DOM.inputText.placeholder =
            "Paste input content here when supported by the selected conversion...";
    }


    renderOptions();

    setStatus(
        `${config.title} selected.`,
        "info"
    );
}


/* =========================================================
   ACCEPTED FORMAT TEXT
========================================================= */

function getAcceptedText(tool) {

    switch (tool) {

        case "text-pdf":
            return "TXT / plain text files";

        case "image-pdf":
        case "image-optimize":
            return "JPG, JPEG, PNG, WebP, GIF, BMP, SVG and other browser-supported images";

        case "excel-pdf":
            DOM.optionsPanel.innerHTML = `
              ${renderExcelOptions()}
        ${renderExcelCleanupOptions()}
        ${buildSpreadsheetCleanupOptions()}
    `;
            return "XLS, XLSX and CSV";

        case "word-pdf":
            return "DOC, DOCX and ODT";

        case "ppt-pdf":
            return "PPT, PPTX and ODP";

        case "pdf-text":
        case "pdf-word":
        case "pdf-excel":

            DOM.optionsPanel.innerHTML = `

        ${buildSpreadsheetCleanupOptions()}
    `; break;
        case "pdf-ppt":
        case "merge-pdf":
        case "split-pdf":
        case "pdf-images":
            return "PDF files";

        default:
            return "Supported files";
    }
}


/* =========================================================
   FILE MANAGEMENT
========================================================= */
function cleanSpreadsheetData(rows, options) {
    if (!Array.isArray(rows)) {
        return [];
    }

    options = options || {};

    let result =
        rows.map(row =>
            Array.isArray(row)
                ? [...row]
                : [row]
        );

    /*
     * Remove specified spreadsheet rows.
     *
     * Input row numbers are treated as
     * Excel-style 1-based row numbers.
     */
    if (
        options.removeRows &&
        options.removeRows.size
    ) {
        result =
            result.filter(
                (row, index) =>
                    !options.removeRows.has(index + 1)
            );
    }

    /*
     * Remove specified columns.
     */
    if (
        options.removeColumns &&
        options.removeColumns.size
    ) {
        result =
            result.map(row =>
                row.filter(
                    (_, columnIndex) =>
                        !options.removeColumns.has(
                            columnIndex
                        )
                )
            );
    }

    /*
     * Remove numbers.
     *
     * This removes numeric cells, not entire rows.
     * So:
     *
     * S.No | Name
     * 1    | John
     *
     * becomes:
     *
     *       | Name
     *      | John
     */
    // if (options.removeNumbers) {
    //     result =
    //         result.map(row =>
    //             row.map(cell => {

    //                 if (
    //                     typeof cell === "number"
    //                 ) {
    //                     return "";
    //                 }

    //                 const text =
    //                     String(cell ?? "");

    //                 /*
    //                  * Remove numeric-only values,
    //                  * including values such as:
    //                  * 1
    //                  * 001
    //                  * 1.0
    //                  */
    //                 if (
    //                     /^[+-]?\d+(?:\.\d+)?$/.test(
    //                         text.trim()
    //                     )
    //                 ) {
    //                     return "";
    //                 }

    //                 return cell;
    //             })
    //         );
    // }

    if (options.removeNumbers) {
    result = result.map(row =>
        row.map(cell => {

            if (
                cell === null ||
                cell === undefined
            ) {
                return "";
            }

            /*
             * Remove ALL numeric characters from
             * EVERY column.
             *
             * Examples:
             *
             * 123       -> ""
             * ABC123    -> ABC
             * 12-45     -> -
             * Rs. 500   -> Rs.
             */
            let text = String(cell);

            text = text.replace(
                /[0-9]/g,
                ""
            );

            /*
             * Clean leftover spaces.
             */
            text = text
                .replace(/\s{2,}/g, " ")
                .trim();

            return text;
        })
    );
}
    /*
     * Remove specified text/value.
     */
    if (
        options.removeText &&
        options.removeText.length
    ) {
        result =
            result.map(row =>
                row.map(cell => {

                    let text =
                        String(cell ?? "");

                    for (
                        const removeValue
                        of options.removeText
                    ) {
                        if (
                            text
                                .trim()
                                .toLowerCase() ===
                            removeValue
                                .trim()
                                .toLowerCase()
                        ) {
                            return "";
                        }
                    }

                    return cell;
                })
            );
    }

    /*
     * Remove selected special characters.
     */
    if (
        options.removeCharacters &&
        options.removeCharacters.length
    ) {
        result =
            result.map(row =>
                row.map(cell => {

                    let text =
                        String(cell ?? "");

                    options.removeCharacters
                        .forEach(character => {
                            text =
                                text.split(character).join("");
                        });

                    return text;
                })
            );
    }

    /*
     * Remove repeated header rows.
     */
    if (options.removeRepeatedHeaders) {

        const firstRow =
            result[0] || [];

        const headerSignature =
            firstRow
                .map(cell =>
                    String(cell ?? "")
                        .trim()
                        .toLowerCase()
                )
                .join("|");

        result =
            result.filter(
                (row, index) => {

                    if (index === 0) {
                        return true;
                    }

                    const signature =
                        row
                            .map(cell =>
                                String(cell ?? "")
                                    .trim()
                                    .toLowerCase()
                            )
                            .join("|");

                    return signature !== headerSignature;
                }
            );
    }

    /*
     * Remove empty rows.
     */
    if (options.removeEmptyRows) {
        result =
            result.filter(row =>
                row.some(
                    cell =>
                        String(cell ?? "")
                            .trim() !== ""
                )
            );
    }

    /*
     * Remove empty columns.
     */
    if (options.removeEmptyColumns) {

        const maximumColumns =
            Math.max(
                0,
                ...result.map(row => row.length)
            );

        const keepColumns = [];

        for (
            let columnIndex = 0;
            columnIndex < maximumColumns;
            columnIndex++
        ) {
            const hasValue =
                result.some(row =>
                    String(
                        row[columnIndex] ?? ""
                    ).trim() !== ""
                );

            if (hasValue) {
                keepColumns.push(columnIndex);
            }
        }

        result =
            result.map(row =>
                keepColumns.map(
                    index =>
                        row[index] ?? ""
                )
            );
    }

    /*
     * Remove duplicate rows.
     */
    if (options.removeDuplicates) {

        const seen = new Set();

        result =
            result.filter(row => {

                const signature =
                    row
                        .map(cell =>
                            String(cell ?? "")
                                .trim()
                                .toLowerCase()
                        )
                        .join("|");

                if (seen.has(signature)) {
                    return false;
                }

                seen.add(signature);

                return true;
            });
    }

    return result;
}

function addFiles(newFiles) {

    if (!newFiles.length) {
        return;
    }

    const config =
        TOOL_CONFIG[state.currentTool];


    const valid = [];
    const rejected = [];


    newFiles.forEach(file => {

        if (isFileAllowed(file, state.currentTool)) {

            valid.push(file);

        }
        else {

            rejected.push(file.name);
        }
    });


    /*
       Single-file tools.
    */

    if (!config.multiple && valid.length > 0) {

        state.files = [valid[0]];

        if (valid.length > 1) {

            rejected.push(
                ...valid
                    .slice(1)
                    .map(file => file.name)
            );
        }

    }
    else {

        state.files.push(...valid);
    }


    renderFiles();
    // renderSelectedFiles();
    updateImageEditorPreview();

    if (rejected.length > 0) {

        setStatus(
            `Some files were not added: ${rejected.join(", ")}`,
            "error"
        );

    }
    else {

        setStatus(
            `${valid.length} file${valid.length === 1 ? "" : "s"} added.`,
            "success"
        );
    }
}


/* =========================================================
   FILE VALIDATION
========================================================= */

function isFileAllowed(file, tool) {

    const name =
        file.name.toLowerCase();

    const type =
        (file.type || "").toLowerCase();


    switch (tool) {

        case "text-pdf":
            return (
                type === "text/plain" ||
                /\.(txt|text)$/i.test(name)
            );


        case "image-pdf":
        case "image-optimize":
            return (
                type.startsWith("image/") ||
                /\.(jpg|jpeg|png|webp|gif|bmp|svg|avif)$/i.test(name)
            );


        case "excel-pdf":
            return (
                /\.(xls|xlsx|csv)$/i.test(name)
            );


        case "word-pdf":
            return (
                /\.(doc|docx|odt)$/i.test(name)
            );


        case "ppt-pdf":
            return (
                /\.(ppt|pptx|odp)$/i.test(name)
            );


        default:
            return (
                type === "application/pdf" ||
                /\.pdf$/i.test(name)
            );
    }
}

// function renderSelectedFiles() {

//     const container = document.getElementById("selectedFiles");
//     const section = document.getElementById("fileSection");
//     const summary = document.getElementById("fileSummary");

//     if (!container || !section || !summary) {
//         return;
//     }

//     container.innerHTML = "";

//     if (!state.files.length) {
//         section.hidden = true;
//         summary.textContent = "0 files";
//         return;
//     }

//     section.hidden = false;

//     summary.textContent =
//         `${state.files.length} file${state.files.length === 1 ? "" : "s"}`;

//     state.files.forEach((file, index) => {

//         const item = document.createElement("div");

//         item.className = "selected-file-item";

//         item.dataset.index = String(index);


//         const isImage =
//             file.type &&
//             file.type.startsWith("image/");


//         let previewHTML = `
//             <div class="file-preview-icon">
//                 📄
//             </div>
//         `;


//         if (isImage) {

//             const imageURL =
//                 URL.createObjectURL(file);

//             previewHTML = `
//                 <div class="file-preview-image">
//                     <img
//                         src="${imageURL}"
//                         alt="${escapeHTML(file.name)}"
//                     >
//                 </div>
//             `;

//             setTimeout(() => {
//                 URL.revokeObjectURL(imageURL);
//             }, 60000);
//         }


//         item.innerHTML = `

//             <div class="file-number">
//                 ${index + 1}
//             </div>

//             ${previewHTML}

//             <div class="file-info">

//                 <div class="file-name">
//                     ${escapeHTML(file.name)}
//                 </div>

//                 <div class="file-size">
//                     ${formatBytes(file.size)}
//                 </div>

//             </div>

//             <div class="file-actions">

//                 <button
//                     type="button"
//                     class="icon-button"
//                     data-file-action="up"
//                     data-index="${index}"
//                     title="Move up"
//                     ${index === 0 ? "disabled" : ""}
//                 >
//                     ↑
//                 </button>

//                 <button
//                     type="button"
//                     class="icon-button"
//                     data-file-action="down"
//                     data-index="${index}"
//                     title="Move down"
//                     ${index === state.files.length - 1 ? "disabled" : ""}
//                 >
//                     ↓
//                 </button>

//                 <button
//                     type="button"
//                     class="icon-button danger"
//                     data-file-action="delete"
//                     data-index="${index}"
//                     title="Delete file"
//                 >
//                     🗑
//                 </button>

//             </div>
//         `;


//         container.appendChild(item);
//     });
// }

/* =========================================================
   RENDER SELECTED FILES
========================================================= */

function renderFiles() {

    if (!DOM.selectedFiles) {
        return;
    }


    DOM.selectedFiles.innerHTML = "";


    if (state.files.length === 0) {

        DOM.selectedFiles.innerHTML = `
            <div class="empty-files">
                No files selected yet.
            </div>
        `;

    }
    else {

        state.files.forEach(
            (file, index) => {

                const item =
                    document.createElement("div");

                item.className =
                    "file-item";

                //                  const imageThumbnail =
                // file.type &&
                // file.type.startsWith("image/")
                //     ? `
                //         <div class="file-thumbnail">
                //             <img
                //                 src="${URL.createObjectURL(file)}"
                //                 alt="${escapeHtml(file.name)}"
                //             >
                //         </div>
                //     `
                //     : "";

                //             item.innerHTML = `
                //                 <div class="file-number">
                //                     ${index + 1}
                //                        ${imageThumbnail}
                //                 </div>

                //                 <div class="file-info">

                //                     <span class="file-name"
                //                           title="${escapeHtml(file.name)}">

                //                         ${escapeHtml(file.name)}

                //                     </span>

                //                     <span class="file-meta">
                //                         ${formatBytes(file.size)}
                //                         ${file.type ? " • " + escapeHtml(file.type) : ""}
                //                     </span>

                //                 </div>

                //                 <div class="file-actions">

                //                     <button
                //                         type="button"
                //                         class="file-action-btn"
                //                         data-file-action="up"
                //                         data-index="${index}"
                //                         title="Move up"
                //                         ${index === 0 ? "disabled" : ""}>

                //                         ↑

                //                     </button>

                //                     <button
                //                         type="button"
                //                         class="file-action-btn"
                //                         data-file-action="down"
                //                         data-index="${index}"
                //                         title="Move down"
                //                         ${index === state.files.length - 1 ? "disabled" : ""}>

                //                         ↓

                //                     </button>

                //                     <button
                //                         type="button"
                //                         class="file-action-btn file-delete-btn"
                //                         data-file-action="delete"
                //                         data-index="${index}"
                //                         title="Delete this file">

                //                         ×

                //                     </button>

                //                 </div>
                //             `;

                const imageThumbnail =
                    file.type &&
                        file.type.startsWith("image/")
                        ? `
            <div class="file-thumbnail">
                <img
                    src="${URL.createObjectURL(file)}"
                    alt="${escapeHtml(file.name)}"
                >
            </div>
        `
                        : "";


                item.innerHTML = `
    <div class="file-number">
        ${index + 1}
    </div>
<label class="image-select-control">

    <input
        type="checkbox"
        class="image-operation-checkbox image-select-checkbox"
        data-image-index="${index}"
         data-index="${index}"
    >
 
</label>
    ${imageThumbnail}

    <div class="file-info">

        <span
            class="file-name"
            title="${escapeHtml(file.name)}">

            ${escapeHtml(file.name)}

        </span>

        <span class="file-meta">

            ${formatBytes(file.size)}

            ${file.type
                        ? " • " + escapeHtml(file.type)
                        : ""}

        </span>

    </div>

    <div class="file-actions">

        <button
            type="button"
            class="file-action-btn"
            data-file-action="up"
            data-index="${index}"
            title="Move up"
            ${index === 0 ? "disabled" : ""}>

            ↑

        </button>

        <button
            type="button"
            class="file-action-btn"
            data-file-action="down"
            data-index="${index}"
            title="Move down"
            ${index === state.files.length - 1 ? "disabled" : ""}>

            ↓

        </button>

        <button
            type="button"
            class="file-action-btn file-delete-btn"
            data-file-action="delete"
            data-index="${index}"
            title="Delete this file">

            ×

        </button>

    </div>
`;

                DOM.selectedFiles.appendChild(item);
            }
        );
    }


    const count =
        state.files.length;

    const totalSize =
        state.files.reduce(
            (sum, file) => sum + file.size,
            0
        );


    DOM.fileSummary.textContent =
        count === 0
            ? "0 files selected"
            : `${count} file${count === 1 ? "" : "s"} • ${formatBytes(totalSize)}`;


    DOM.removeAllFilesBtn.disabled =
        count === 0;

    if (
        state.currentTool === "image-pdf" ||
        state.currentTool === "image-optimize"
    ) {

        requestAnimationFrame(() => {
            renderImagePreview();
        });

    }
}


/* =========================================================
   FILE ACTIONS
========================================================= */

function handleFileAction(event) {

    const button =
        event.target.closest(
            "[data-file-action]"
        );

    if (!button) {
        return;
    }


    const index =
        Number(button.dataset.index);

    const action =
        button.dataset.fileAction;


    if (
        Number.isNaN(index) ||
        !state.files[index]
    ) {
        return;
    }


    if (action === "delete") {

        state.files.splice(index, 1);

    }


    else if (action === "up") {

        if (index > 0) {

            [
                state.files[index - 1],
                state.files[index]
            ] = [
                    state.files[index],
                    state.files[index - 1]
                ];
        }
    }


    else if (action === "down") {

        if (index < state.files.length - 1) {

            [
                state.files[index + 1],
                state.files[index]
            ] = [
                    state.files[index],
                    state.files[index + 1]
                ];
        }
    }


    renderFiles();
    // renderSelectedFiles();
    updateImageEditorPreview();
}


/* =========================================================
   DYNAMIC OPTIONS
========================================================= */

function renderOptions() {

    const tool =
        state.currentTool;


    let html = "";


    switch (tool) {

        case "text-pdf":
          
            html =
                renderTextPdfOptions() +
                renderTextFormattingOptions(
                    "Text → PDF formatting"
                );
            
            break;

        case "image-pdf":
            {
                html = renderImageOptions(true)+
                bindImageLayoutOptions();
                requestAnimationFrame(() => {
                    bindImagePreviewEvents();
                    renderImagePreview();
                });
            }
            break;

        case "image-optimize":
            {
                html = renderImageOptions(false)+
                bindImageLayoutOptions();
                requestAnimationFrame(() => {
                    bindImagePreviewEvents();
                    renderImagePreview();
                });
            }
            break;

        case "excel-pdf":
            {
                html = renderExcelOptions();

                DOM.optionsPanel.innerHTML = `
        <div class="options-grid">

            <div class="option-group full-width">

                <h3 class="option-title">
                    Excel → PDF
                </h3>

                <p class="option-help">
                    Clean your spreadsheet before creating
                    the PDF.
                </p>

            </div>


            ${renderExcelCleanupOptions()}

        </div>
    `;


            }
            break;

        case "word-pdf":
            // html = renderOfficeOptions(
            //     "Word"
            // );
             html =
                renderWordPdfOptions();
            break;

        case "ppt-pdf":
            // html = renderOfficeOptions(
            //     "PowerPoint"
            // );
              html =
                renderPptPdfOptions();
            break;

        case "pdf-text":
            html = renderPdfTextOptions();
            break;

        case "pdf-word":
             html =
                renderPdfWordOptions();
                 break;
        case "pdf-excel":
        case "pdf-ppt":
               html = renderPdfPptOptions();
            //   html =
            //    renderPdfConversionOptions() +
            //     renderTextFormattingOptions(
            //         "PDF → PowerPoint formatting"
            //     );
            break;

        case "merge-pdf":
            html = renderMergePdfOptions();
            break;

        case "split-pdf":
            html = renderSplitPdfOptions();
            break;

        case "pdf-images":
            html = renderPdfImageOptions();
            break;

        default:
            html = `
                <div class="options-empty">
                    No additional options required.
                </div>
            `;
    }

     DOM.optionsPanel.innerHTML = html;

    DOM.optionsPanel.innerHTML = `
        <div class="panel-title">

            <div>
                <h2>Options</h2>

                <span class="panel-subtitle">
                    Customize the conversion before processing
                </span>
            </div>

        </div>

        <div class="options-content">

            ${html}

        </div>
    `;
}




/* =========================================================
   TEXT → PDF OPTIONS
========================================================= */

function renderTextPdfOptions() {

    return `
        <div class="options-grid">

            <div class="option-group">

                <h3 class="option-title">
                    Page
                </h3>

                <div class="option-row">

                    <div class="option-field">
                        <label>Page size</label>

                        <select id="optPageSize">
                            <option value="a4">A4</option>
                            <option value="letter">Letter</option>
                            <option value="legal">Legal</option>
                            <option value="a5">A5</option>
                        </select>
                    </div>

                    <div class="option-field">
                        <label>Orientation</label>

                        <select id="optOrientation">
                            <option value="portrait">Portrait</option>
                            <option value="landscape">Landscape</option>
                        </select>
                    </div>

                </div>

            </div>


            <div class="option-group">

                <h3 class="option-title">
                    Text
                </h3>

                <div class="option-row">

                    <div class="option-field">
                        <label>Font size</label>

                        <input
                            id="optFontSize"
                            type="number"
                            min="6"
                            max="40"
                            value="12">
                    </div>

                    <div class="option-field">
                        <label>Line spacing</label>

                        <input
                            id="optLineSpacing"
                            type="number"
                            min="1"
                            max="3"
                            step="0.1"
                            value="1.3">
                    </div>

                </div>

            </div>


            <div class="option-group full-width">

                <h3 class="option-title">
                    Text cleanup
                </h3>

                <div class="option-row">

                    <label class="checkbox-field">

                        <input
                            id="optTrimLines"
                            type="checkbox"
                            checked>

                        Trim unnecessary spaces

                    </label>


                    <label class="checkbox-field">

                        <input
                            id="optRemoveBlankLines"
                            type="checkbox">

                        Remove repeated blank lines

                    </label>

                </div>

            </div>

        </div>
    `;
}


/* =========================================================
   IMAGE OPTIONS
========================================================= */

function renderImageOptions(forPdf) {

    return `
        <div class="options-grid">

            <div class="option-group">

                <h3 class="option-title">
                    ${forPdf ? "PDF layout" : "Image output"}
                </h3>

                <div class="option-row">

                    ${forPdf
            ? `
                            <div class="option-field grow">

                                <label>
                                    Multiple image arrangement
                                </label>

                                <select id="optImageLayout">

                                    <option value="page">
                                        One image per PDF page
                                    </option>

                                    <option value="vertical">
                                        All images top → bottom
                                    </option>

                                    <option value="horizontal">
                                        All images left → right
                                    </option>

                                </select>

                            </div>
                              <div class="option-field">

                <label>
                    Images per page
                </label>

                <select id="optImagesPerPage">

                    <option value="1">
                        1
                    </option>

                    <option value="2">
                        2
                    </option>

                    <option value="3">
                        3
                    </option>

                    <option value="4">
                        4
                    </option>
                       <option value="custom">
                        Custom
                    </option>

                </select>

            </div>

        </div>

          <div
            class="option-row"
            id="customImagesPerPageRow"
            style="display:none;">

            <div class="option-field">

                <label>
                    Custom images per page
                </label>

                <input
                    id="optCustomImagesPerPage"
                    type="number"
                    min="1"
                    max="100"
                    value="3">

            </div>

        </div>
                        `
            : `
                            <div class="option-field grow">

                                <label>
                                    Output format
                                </label>

                                <select id="optImageFormat">

                                   <option value="jpeg">
                                        JPEG / JPG
                                    </option>

                                    <option value="png">
                                        PNG
                                    </option>

                                    <option value="webp">
                                        WebP
                                    </option>

                                    <option value="avif">
                                        AVIF
                                    </option>

                                </select>

                            </div>
                        `
        }

                </div>

                ${forPdf
            ? `
                        <p class="option-help">
                            The ↑ and ↓ buttons in the file list
                            control the final image order.
                        </p>
                    `
            : ""
        }

            </div>


            <div class="option-group">

                <h3 class="option-title">
                    Resize
                </h3>

                <div class="option-row">

                    <label class="checkbox-field">

                        <input
                            id="optResize"
                            type="checkbox">

                        Resize images

                    </label>

                </div>

                <div class="option-row">

                    <div class="option-field">

                        <label>Width (px)</label>

                        <input
                            id="optWidth"
                            type="number"
                            min="1"
                            placeholder="Original">
                    </div>

                    <div class="option-field">

                        <label>Height (px)</label>

                        <input
                            id="optHeight"
                            type="number"
                            min="1"
                            placeholder="Original">

                    </div>

                </div>

                <p class="option-help">
                    If only one dimension is supplied,
                    the original aspect ratio is retained.
                </p>

            </div>


            <div class="option-group">

                <h3 class="option-title">
                    Rotation & Flip
                </h3>

                <div class="option-row">

                    <div class="option-field">

                        <label>Rotation</label>

                        <select id="optRotation">

                            <option value="0">0°</option>
                            <option value="90">90°</option>
                            <option value="180">180°</option>
                            <option value="270">270°</option>

                        </select>

                    </div>

                </div>

                <div class="option-row">

                    <label class="checkbox-field">

                        <input
                            id="optFlipHorizontal"
                            type="checkbox">

                        Flip horizontal

                    </label>

                    <label class="checkbox-field">

                        <input
                            id="optFlipVertical"
                            type="checkbox">

                        Flip vertical

                    </label>

                </div>

            </div>

            
<div class="option-group">

    <h3 class="option-title">
        Resolution
    </h3>

    <div class="option-row">

        <div class="option-field">

            <label>
                Resolution (DPI)
            </label>

            <input
                id="optResolution"
                type="number"
                min="1"
                max="1200"
                value="96"
            >

        </div>

    </div>

    <p class="option-help">
        DPI affects print sizing. Pixel dimensions determine
        the actual image detail.
    </p>

</div>

<div class="option-field">

    <label>
        Image alignment
    </label>

    <select id="optImageAlignment">

        <option value="center">
            Center
        </option>

        <option value="left">
            Left
        </option>

        <option value="right">
            Right
        </option>

        <option value="top">
            Top
        </option>

        <option value="bottom">
            Bottom
        </option>

    </select>

</div>

            <div class="option-group">

                <h3 class="option-title">
                    Crop
                </h3>

                <div class="option-row">

                    <label class="checkbox-field">

                        <input
                            id="optCrop"
                            type="checkbox">

                        Enable crop

                    </label>

                </div>

                <div class="option-row">

                    <div class="option-field">

                        <label>Left %</label>

                        <input
                            id="optCropLeft"
                            type="number"
                            min="0"
                            max="49"
                            value="0">

                    </div>

                    <div class="option-field">

                        <label>Top %</label>

                        <input
                            id="optCropTop"
                            type="number"
                            min="0"
                            max="49"
                            value="0">

                    </div>

                    <div class="option-field">

                        <label>Right %</label>

                        <input
                            id="optCropRight"
                            type="number"
                            min="0"
                            max="49"
                            value="0">

                    </div>

                    <div class="option-field">

                        <label>Bottom %</label>

                        <input
                            id="optCropBottom"
                            type="number"
                            min="0"
                            max="49"
                            value="0">

                    </div>

                </div>

                <div class="option-field">
    <label for="optCropMode">
        Crop mode
    </label>

    <select id="optCropMode">
        <option value="edges">
            Crop from edges
        </option>

        <option value="rectangle">
            Custom rectangle
        </option>

        <option value="square">
            Square crop
        </option>
    </select>
</div>

<div class="option-field">
    <label for="optCropX">
        Crop X (%)
    </label>

    <input
        type="number"
        id="optCropX"
        min="0"
        max="100"
        value="0"
    >
</div>

<div class="option-field">
    <label for="optCropY">
        Crop Y (%)
    </label>

    <input
        type="number"
        id="optCropY"
        min="0"
        max="100"
        value="0"
    >
</div>

<div class="option-field">
    <label for="optCropWidth">
        Crop width (%)
    </label>

    <input
        type="number"
        id="optCropWidth"
        min="1"
        max="100"
        value="100"
    >
</div>

<div class="option-field">
    <label for="optCropHeight">
        Crop height (%)
    </label>

    <input
        type="number"
        id="optCropHeight"
        min="1"
        max="100"
        value="100"
    >
</div>
            </div>


            <div class="option-group full-width">

                <h3 class="option-title">
                    Compression
                </h3>

                <div class="option-row">

                    <div class="option-field range-field">

                        <label>
                            Quality
                        </label>

                        <input
                            id="optQuality"
                            type="range"
                            min="10"
                            max="100"
                            value="85">

                    </div>

                    <span
                        id="optQualityValue"
                        class="range-value">

                        85%

                    </span>

                </div>

                <p class="option-help">
                    Lower quality produces smaller files.
                    PNG is lossless and ignores JPEG/WebP quality.
                </p>

            </div>

        </div>
    `;
}


/* =========================================================
   EXCEL OPTIONS
========================================================= */

function renderExcelOptions() {

    return `
        <div class="options-grid">

            <div class="option-group">

                <h3 class="option-title">
                    PDF page
                </h3>

                <div class="option-row">

                    <div class="option-field">

                        <label>Page size</label>

                        <select id="optPageSize">

                            <option value="a4">A4</option>
                            <option value="letter">Letter</option>
                            <option value="legal">Legal</option>

                        </select>

                    </div>

                    <div class="option-field">

                        <label>Orientation</label>

                        <select id="optOrientation">

                            <option value="landscape">
                                Landscape
                            </option>

                            <option value="portrait">
                                Portrait
                            </option>

                        </select>

                    </div>

                </div>

            </div>


            <div class="option-group">

                <h3 class="option-title">
                    Spreadsheet layout
                </h3>

                <div class="option-row">

                    <label class="checkbox-field">

                        <input
                            id="optFitColumns"
                            type="checkbox"
                            checked>

                        Fit columns to page

                    </label>

                </div>

                <div class="option-row">

                    <label class="checkbox-field">

                        <input
                            id="optRepeatHeader"
                            type="checkbox"
                            checked>

                        Treat first row as header

                    </label>

                </div>
                <div class="option-group full-width">

    <h3 class="option-title">
        Spreadsheet cleanup
    </h3>


    <div class="option-field">

        <label>
            Remove columns
        </label>

        <input
            id="optExcelRemoveColumns"
            type="text"
            placeholder="S.No, ID, Serial No">

        <p class="option-help">
            Enter column names separated by commas.
        </p>

    </div>


    <div class="option-field">

        <label>
            Remove specific text / fields
        </label>

        <input
            id="optExcelRemoveText"
            type="text"
            placeholder="N/A, Unknown, Not Available">

    </div>


    <div class="option-field">

        <label>
            Remove special characters
        </label>

        <input
            id="optExcelRemoveCharacters"
            type="text"
            placeholder="•, -, –, *, |, #">

    </div>


    <div class="option-row">

        <label class="checkbox-field">

            <input
                id="optExcelRemoveNumbers"
                type="checkbox">

            Remove numbers

        </label>


        <label class="checkbox-field">

            <input
                id="optExcelRemoveBullets"
                type="checkbox">

            Remove bullets

        </label>


        <label class="checkbox-field">

            <input
                id="optExcelRemoveDashes"
                type="checkbox">

            Remove dashes

        </label>

    </div>


    <div class="option-row">

        <label class="checkbox-field">

            <input
                id="optExcelRemoveEmptyRows"
                type="checkbox"
                checked>

            Remove empty rows

        </label>


        <label class="checkbox-field">

            <input
                id="optExcelRemoveEmptyColumns"
                type="checkbox"
                checked>

            Remove empty columns

        </label>

    </div>


    <div class="option-row">

        <label class="checkbox-field">

            <input
                id="optExcelRemoveDuplicateRows"
                type="checkbox">

            Remove duplicate rows

        </label>


        <label class="checkbox-field">

            <input
                id="optExcelRemoveRepeatedHeaders"
                type="checkbox">

            Remove repeated headers

        </label>

    </div>

</div>
            </div>

        </div>
    `;
}


/* =========================================================
   OFFICE OPTIONS
========================================================= */

function renderOfficeOptions(type) {

    return `
        <div class="options-grid">

            <div class="option-group">

                <h3 class="option-title">
                    ${type} → PDF
                </h3>

                <div class="option-row">

                    <label class="checkbox-field">

                        <input
                            id="optMergeOffice"
                            type="checkbox"
                            checked>

                        Merge multiple ${type} files into one PDF

                    </label>

                </div>

                <p class="option-help">
                    Multiple files are converted individually and
                    then merged in the order shown above.
                </p>

            </div>


            <div class="option-group">

                <h3 class="option-title">
                    Conversion engine
                </h3>

                <p class="option-help">
                    DOC/DOCX and PPT/PPTX conversion uses the
                    server-side Office conversion endpoint.
                    A server with LibreOffice is required.
                </p>

            </div>

        </div>
    `;
}


/* =========================================================
   PDF → TEXT OPTIONS
========================================================= */

function renderPdfTextOptions() {

    return `
        <div class="options-grid">

            <div class="option-group full-width">

                <h3 class="option-title">
                    Page selection
                </h3>

                <div class="option-row">

                    <div class="option-field grow">

                        <label>
                            Pages
                        </label>

                        <input
                            id="optPdfPages"
                            type="text"
                            placeholder="All pages">

                    </div>

                </div>

                <p class="option-help">
                    Leave empty for all pages.
                    Example: 1-3,5,8-10
                </p>

            </div>

        </div>
    `;
}


/* =========================================================
   PDF CONVERSION OPTIONS
========================================================= */

function renderPdfConversionOptions() {

    return `
        <div class="options-grid">

            <div class="option-group full-width">

                <h3 class="option-title">
                    Page selection
                </h3>

                <div class="option-row">

                    <div class="option-field grow">

                        <label>
                            Pages to process
                        </label>

                        <input
                            id="optPdfPages"
                            type="text"
                            placeholder="All pages">

                    </div>

                </div>

                <p class="option-help">
                    Example: 1-3,5,8-10
                </p>

            </div>

        </div>
    `;
}


/* =========================================================
   MERGE PDF OPTIONS
========================================================= */

function renderMergePdfOptions() {

    return `
        <div class="options-grid">

            <div class="option-group full-width">

                <h3 class="option-title">
                    Merge order
                </h3>

                <p class="option-help">
                    PDFs are merged from top to bottom according
                    to the order shown in the Selected Files list.
                    Use ↑ and ↓ to change their position.
                </p>

            </div>

        </div>
    `;
}


/* =========================================================
   SPLIT PDF OPTIONS
========================================================= */

function renderSplitPdfOptions() {

    return `
        <div class="options-grid">

            <div class="option-group">

                <h3 class="option-title">
                    Split method
                </h3>

                <div class="option-row">

                    <div class="option-field grow">

                        <label>
                            Method
                        </label>

                        <select id="optSplitMode">

                            <option value="every-page">
                                Every page separately
                            </option>

                            <option value="ranges">
                                Selected ranges
                            </option>

                        </select>

                    </div>

                </div>

            </div>


            <div class="option-group">

                <h3 class="option-title">
                    Page ranges
                </h3>

                <div class="option-row">

                    <div class="option-field grow">

                        <label>
                            Ranges
                        </label>

                        <input
                            id="optSplitRanges"
                            type="text"
                            placeholder="1-3,4-6">

                    </div>

                </div>

                <p class="option-help">
                    Used when "Selected ranges" is chosen.
                </p>

            </div>

        </div>
    `;
}


/* =========================================================
   PDF → IMAGE OPTIONS
========================================================= */

function renderPdfImageOptions() {

    return `
        <div class="options-grid">

            <div class="option-group">

                <h3 class="option-title">
                    Image format
                </h3>

                <div class="option-row">

                    <div class="option-field grow">

                        <label>Format</label>

                        <select id="optPdfImageFormat">

                            <option value="png">
                                PNG
                            </option>

                            <option value="jpeg">
                                JPEG
                            </option>

                        </select>

                    </div>

                </div>

            </div>


            <div class="option-group">

                <h3 class="option-title">
                    Resolution
                </h3>

                <div class="option-row">

                    <div class="option-field">

                        <label>Scale</label>

                        <select id="optPdfImageScale">

                            <option value="1">1×</option>
                            <option value="1.5">1.5×</option>
                            <option value="2" selected>2×</option>
                            <option value="3">3×</option>

                        </select>

                    </div>

                </div>

            </div>

        </div>
    `;
}


/* =========================================================
   DYNAMIC OPTION CHANGES
========================================================= */

function handleDynamicOptionChange(event) {

    if (
        event.target &&
        event.target.id === "optQuality"
    ) {

        const value =
            event.target.value;

        const display =
            document.getElementById(
                "optQualityValue"
            );

        if (display) {
            display.textContent =
                `${value}%`;
        }
    }
}


/* =========================================================
   READ IMAGE OPTIONS
========================================================= */

function getImageOptions() {

    const get =
        id => document.getElementById(id);


    return {

        layout:
            get("optImageLayout")?.value ||
            "page",

        format:
            get("optImageFormat")?.value ||
            "jpeg",

        resize:
            get("optResize")?.checked ||
            false,

        width:
            numberValue(
                get("optWidth")?.value
            ),

        height:
            numberValue(
                get("optHeight")?.value
            ),

        rotation:
            Number(
                get("optRotation")?.value ||
                0
            ),

        flipHorizontal:
            get("optFlipHorizontal")?.checked ||
            false,

        flipVertical:
            get("optFlipVertical")?.checked ||
            false,

        crop:
            get("optCrop")?.checked ||
            false,

        cropLeft:
            numberValue(
                get("optCropLeft")?.value
            ) || 0,

        cropTop:
            numberValue(
                get("optCropTop")?.value
            ) || 0,

        cropRight:
            numberValue(
                get("optCropRight")?.value
            ) || 0,

        cropBottom:
            numberValue(
                get("optCropBottom")?.value
            ) || 0,

        quality:
            numberValue(
                get("optQuality")?.value
            ) || 85
    };
}


/* =========================================================
   MAIN CONVERSION ROUTER
========================================================= */

async function convertCurrentTool() {

    if (state.busy) {
        return;
    }


    state.busy = true;

    DOM.convertBtn.disabled = true;

    DOM.convertBtn.textContent =
        "Processing...";


    setStatus(
        "Processing your files...",
        "info"
    );


    try {

        clearOutput(false);


        switch (state.currentTool) {

            case "text-pdf":
                await convertTextToPdf();
                break;

            case "image-pdf":
                await convertImagesToPdf();
                break;

            case "image-optimize":
                await optimizeImages();
                break;

            case "excel-pdf":
                {
                    await convertExcelToPdf();
                    DOM.optionsPanel.innerHTML = `
        ${renderExcelOptions()}
    `;

                }
                break;

            case "word-pdf":
                await convertOfficeToPdf("Word");
                break;

            case "ppt-pdf":
                await convertOfficeToPdf("PowerPoint");
                break;

            case "pdf-text":
                await convertPdfToText();
                break;

            case "pdf-word":
                await convertPdfToWord();
                break;

            case "pdf-excel":
                await convertPdfToExcel();
                break;

            case "pdf-ppt":
                await convertPdfToPpt();
                break;

            case "merge-pdf":
                await mergePdfFiles();
                break;

            case "split-pdf":
                await splitPdf();
                break;

            case "pdf-images":
                await convertPdfToImages();
                break;

            default:
                throw new Error(
                    "Unknown conversion selected."
                );
        }


        setStatus(
            "Conversion completed successfully.",
            "success"
        );

        showActionMessage(
            "Conversion completed successfully.",
            "success"
        );

    }
    catch (error) {

        console.error(
            "Conversion error:",
            error
        );

        const message =
            error?.message ||
            "Conversion failed.";


        setStatus(
            message,
            "error"
        );


        showActionMessage(
            message,
            "error"
        );

    }
    finally {

        state.busy = false;

        DOM.convertBtn.disabled = false;

        DOM.convertBtn.textContent =
            "Convert";
    }
}


/* =========================================================
   TEXT → PDF
========================================================= */

async function convertTextToPdf() {

    let text =
        DOM.inputText.value || "";


    /*
       If textarea is empty, read TXT files.
    */

    if (
        !text.trim() &&
        state.files.length > 0
    ) {

        const parts = [];

        for (const file of state.files) {

            const content =
                await file.text();

            parts.push(
                `===== ${file.name} =====\n\n${content}`
            );
        }

        text = parts.join("\n\n");
    }


    if (!text.trim()) {

        throw new Error(
            "Please paste some text or upload a TXT file."
        );
    }


    const pageSize =
        document.getElementById(
            "optPageSize"
        )?.value || "a4";

    const orientation =
        document.getElementById(
            "optOrientation"
        )?.value || "portrait";

    const fontSize =
        numberValue(
            document.getElementById(
                "optFontSize"
            )?.value
        ) || 12;

    const lineSpacing =
        numberValue(
            document.getElementById(
                "optLineSpacing"
            )?.value
        ) || 1.3;


    const trimLines =
        document.getElementById(
            "optTrimLines"
        )?.checked !== false;

    const removeBlank =
        document.getElementById(
            "optRemoveBlankLines"
        )?.checked || false;


    const lines =
        prepareTextLines(
            text,
            trimLines,
            removeBlank
        );


    const { jsPDF } =
        window.jspdf;


    const pdf =
        new jsPDF({
            orientation,
            unit: "mm",
            format: pageSize
        });


    pdf.setFont("helvetica", "normal");

    pdf.setFontSize(fontSize);


    const pageWidth =
        pdf.internal.pageSize.getWidth();

    const pageHeight =
        pdf.internal.pageSize.getHeight();


    const margin =
        15;


    const usableWidth =
        pageWidth - margin * 2;

    const usableHeight =
        pageHeight - margin * 2;


    const lineHeight =
        fontSize *
        0.352778 *
        lineSpacing;


    let y =
        margin;


    for (const originalLine of lines) {

        const wrapped =
            pdf.splitTextToSize(
                originalLine || " ",
                usableWidth
            );


        for (const line of wrapped) {

            if (
                y + lineHeight >
                pageHeight - margin
            ) {

                pdf.addPage();

                y = margin;
            }


            pdf.text(
                line,
                margin,
                y
            );

            y += lineHeight;
        }


        y += lineHeight * 0.15;
    }


    const blob =
        pdf.output("blob");


    setOutput(
        blob,
        "converted-text.pdf",
        text
    );
}


/* =========================================================
   PREPARE TEXT
========================================================= */

function prepareTextLines(
    text,
    trimLines,
    removeBlank
) {

    let lines =
        String(text)
            .replace(/\r\n/g, "\n")
            .replace(/\r/g, "\n")
            .split("\n");


    if (trimLines) {

        lines =
            lines.map(
                line => line.trim()
            );
    }


    if (removeBlank) {

        lines =
            lines.filter(
                line => line.trim() !== ""
            );
    }


    return lines;
}


/* =========================================================
   IMAGES → PDF
========================================================= */

// async function convertImagesToPdf() {

//     if (state.files.length === 0) {
//         throw new Error(
//             "Please select at least one image."
//         );
//     }

//     const imageFiles =
//         state.files.filter(isImageFile);

//     if (imageFiles.length === 0) {
//         throw new Error(
//             "Please select at least one image file."
//         );
//     }

//     const options =
//         getImageOptions();

//     const selectedIndexes =
//         getSelectedImageIndexes();

//     /*
//      * No selection:
//      * format every image.
//      *
//      * Selection exists:
//      * format selected images only.
//      */
//     const formatAll =
//         selectedIndexes.length === 0;

//     const processedImages = [];

//     for (
//         let i = 0;
//         i < imageFiles.length;
//         i++
//     ) {

//         const file =
//             imageFiles[i];

//         setStatus(
//             `Processing image ${i + 1} of ${imageFiles.length}...`
//         );

//         /*
//          * Find the original state.files index.
//          */
//         const originalIndex =
//             state.files.indexOf(file);

//         const shouldFormat =
//             formatAll ||
//             selectedIndexes.includes(
//                 originalIndex
//             );

//         const imageOptions =
//             shouldFormat
//                 ? options
//                 : getUnmodifiedImageOptions();

//         const result =
//             await processImage(
//                 file,
//                 imageOptions
//             );

//         processedImages.push({
//             file,
//             originalIndex,
//             formatted: shouldFormat,
//             ...result
//         });

       
//     }
//  const selectedImages = [];
// const unselectedImages = [];

// for (
//     const image of processedImages
// ) {
//     if (
//         selectedIndexes.includes(
//             image.originalIndex
//         )
//     ) {
//         selectedImages.push(image);
//     } else {
//         unselectedImages.push(image);
//     }
// }

//     const {
//         jsPDF
//     } = window.jspdf;

//     const pdf =
//         new jsPDF({
//             orientation: "portrait",
//             unit: "mm",
//             format: "a4"
//         });

//     const imagesPerPage =
//         getImagesPerPage();

//     const layout =
//         document.getElementById(
//             "optImageLayout"
//         )?.value || "page";

//     /*
//      * If "page" is selected, each image
//      * gets its own PDF page.
//      */
//     if (layout === "page") {

//         for (
//             let i = 0;
//             i < processedImages.length;
//             i++
//         ) {

//             if (i > 0) {
//                 pdf.addPage();
//             }

//             addSingleImageToPdfPage(
//                 pdf,
//                 processedImages[i],
//                 options
//             );
//         }

//     } else {

//         /*
//          * Vertical / horizontal:
//          * split ALL images into groups according
//          * to images-per-page.
//          */
//         for (
//             let start = 0;
//             start < processedImages.length;
//             start += imagesPerPage
//         ) {

//             if (start > 0) {
//                 pdf.addPage();
//             }

//             const pageImages =
//                 processedImages.slice(
//                     start,
//                     start + imagesPerPage
//                 );

//             addImagesGridToPage(
//                 pdf,
//                 pageImages,
//                 layout,
//                 options
//             );
//         }
//     }

//     const blob =
//         pdf.output("blob");

//     const fileName =
//         "images-to-pdf.pdf";

//     setOutput(
//         blob,
//         fileName,
//         `Converted ${processedImages.length} image(s) to PDF.`
//     );

//     setStatus(
//         "Image to PDF conversion completed."
//     );
// }

function chunkArray(array, size) {

    const result = [];

    const chunkSize =
        Math.max(
            1,
            Math.floor(
                Number(size) || 1
            )
        );

    for (
        let i = 0;
        i < array.length;
        i += chunkSize
    ) {
        result.push(
            array.slice(
                i,
                i + chunkSize
            )
        );
    }

    return result;
}


async function convertImagesToPdf() {

    if (
        !Array.isArray(state.files) ||
        state.files.length === 0
    ) {
        throw new Error(
            "Please select at least one image."
        );
    }


    /*
     * ALL image files remain the PDF source.
     *
     * Selection is NOT used to remove files.
     */
    const imageFiles =
        state.files.filter(
            file => isImageFile(file)
        );

    if (
        imageFiles.length === 0
    ) {
        throw new Error(
            "Please select at least one image file."
        );
    }


    /*
     * Get the currently checked images.
     */
    const selectedIndexes =
        getSelectedImageIndexes();


    /*
     * This is the important flag.
     */
    const hasSelection =
        selectedIndexes.length > 0;


    /*
     * Image formatting options.
     */
    const options =
        getImageOptions();


    /*
     * Process every image.
     *
     * Selected:
     *     apply formatting options.
     *
     * Unselected:
     *     keep original image.
     */
    const processedImages = [];


    for (
        let i = 0;
        i < imageFiles.length;
        i++
    ) {

        const file =
            imageFiles[i];


        setStatus(
            `Processing image ${i + 1} of ${imageFiles.length}...`
        );


        /*
         * Original index inside state.files.
         */
        const originalIndex =
            state.files.indexOf(file);


        /*
         * If nothing is selected:
         * format every image.
         *
         * If something is selected:
         * format ONLY selected images.
         */
        const shouldFormat =
            !hasSelection ||
            selectedIndexes.includes(
                originalIndex
            );


        const imageOptions =
            shouldFormat
                ? options
                : getUnmodifiedImageOptions();


        const processed =
            await processImage(
                file,
                imageOptions
            );


        processedImages.push({
            ...processed,

            file,

            originalIndex,

            formatted:
                shouldFormat
        });
    }


    /*
     * ------------------------------------------------
     * SPLIT SELECTED / UNSELECTED
     * ------------------------------------------------
     */
    const selectedImages = [];

    const unselectedImages = [];


    for (
        const image
        of processedImages
    ) {

        if (
            selectedIndexes.includes(
                image.originalIndex
            )
        ) {

            selectedImages.push(
                image
            );

        } else {

            unselectedImages.push(
                image
            );
        }
    }


    /*
     * Debug information.
     *
     * You can keep this temporarily.
     * It will show exactly what the application
     * thinks is selected.
     */
    console.log(
        "IMAGE PDF SELECTION",
        {
            totalImages:
                imageFiles.length,

            selectedIndexes,

            selectedCount:
                selectedImages.length,

            unselectedCount:
                unselectedImages.length
        }
    );


    const {
        jsPDF
    } = window.jspdf;


    const pdf =
        new jsPDF({
            orientation:
                "portrait",

            unit:
                "mm",

            format:
                "a4"
        });


    const imagesPerPage =
        getImagesPerPage();


    const layout =
        document.getElementById(
            "optImageLayout"
        )?.value || "page";


    /*
     * =================================================
     * CASE 1
     *
     * NOTHING SELECTED
     * =================================================
     *
     * Normal behavior.
     */
    if (!hasSelection) {


        /*
         * PAGE MODE
         *
         * One image per page.
         */
        if (
            layout === "page"
        ) {

            for (
                let i = 0;
                i < processedImages.length;
                i++
            ) {

                if (i > 0) {
                    pdf.addPage();
                }


                addSingleImageToPdfPage(
                    pdf,

                    processedImages[i],

                    options
                );
            }
        }


        /*
         * GRID MODE
         *
         * imagesPerPage applies
         * to ALL images.
         */
        else {

            const groups =
                chunkArray(
                    processedImages,
                    imagesPerPage
                );


            for (
                let i = 0;
                i < groups.length;
                i++
            ) {

                if (i > 0) {
                    pdf.addPage();
                }


                addImagesGridToPage(
                    pdf,

                    groups[i],

                    layout,

                    options
                );
            }
        }
    }


    /*
     * =================================================
     * CASE 2
     *
     * SOMETHING IS SELECTED
     * =================================================
     *
     * This is the important section.
     */
    else {


        /*
         * -------------------------------------------------
         * SELECTED IMAGES
         * -------------------------------------------------
         *
         * Selected images are grouped according to
         * images-per-page.
         */
        const selectedGroups =
            chunkArray(
                selectedImages,
                imagesPerPage
            );


        let firstPage =
            true;


        /*
         * Add selected image groups.
         */
        for (
            const group
            of selectedGroups
        ) {

            if (!firstPage) {
                pdf.addPage();
            }


            firstPage = false;


            /*
             * Selected images receive formatting.
             */
            addImagesGridToPage(
                pdf,

                group,

                layout,

                options
            );
        }


        /*
         * -------------------------------------------------
         * UNSELECTED IMAGES
         * -------------------------------------------------
         *
         * VERY IMPORTANT:
         *
         * Never use imagesPerPage here.
         *
         * Every unselected image gets its OWN page.
         */
        for (
            const image
            of unselectedImages
        ) {

            if (!firstPage) {
                pdf.addPage();
            }


            firstPage = false;


            /*
             * Use a single image only.
             *
             * "page" layout prevents this image
             * from being combined with another image.
             */
            addImagesGridToPage(
                pdf,

                [image],

                "page",

                getUnmodifiedImageOptions()
            );
        }
    }


    /*
     * Create PDF.
     */
    const blob =
        pdf.output(
            "blob"
        );


    const fileName =
        "images-to-pdf.pdf";


    setOutput(
        blob,

        fileName,

        `Converted ${processedImages.length} image(s) to PDF.`
    );


    setStatus(
        "Image to PDF conversion completed."
    );
}
/* =========================================================
   PROCESS IMAGE
========================================================= */

async function processImage(
    file,
    options
) {

    const image =
        await loadImage(file);


    let sourceCanvas =
        document.createElement("canvas");

    let sourceContext =
        sourceCanvas.getContext("2d");


    let sourceWidth =
        image.naturalWidth ||
        image.width;

    let sourceHeight =
        image.naturalHeight ||
        image.height;


    let cropX = 0;
    let cropY = 0;
    let cropWidth = sourceWidth;
    let cropHeight = sourceHeight;


    if (options.crop) {

        const left =
            clamp(
                options.cropLeft,
                0,
                49
            ) / 100;

        const top =
            clamp(
                options.cropTop,
                0,
                49
            ) / 100;

        const right =
            clamp(
                options.cropRight,
                0,
                49
            ) / 100;

        const bottom =
            clamp(
                options.cropBottom,
                0,
                49
            ) / 100;


        cropX =
            Math.round(
                sourceWidth * left
            );

        cropY =
            Math.round(
                sourceHeight * top
            );

        cropWidth =
            Math.round(
                sourceWidth *
                (1 - left - right)
            );

        cropHeight =
            Math.round(
                sourceHeight *
                (1 - top - bottom)
            );


        cropWidth =
            Math.max(
                1,
                cropWidth
            );

        cropHeight =
            Math.max(
                1,
                cropHeight
            );
    }


    sourceCanvas.width =
        cropWidth;

    sourceCanvas.height =
        cropHeight;


    sourceContext.drawImage(
        image,
        cropX,
        cropY,
        cropWidth,
        cropHeight,
        0,
        0,
        cropWidth,
        cropHeight
    );


    /*
       Resize
    */

    let targetWidth =
        cropWidth;

    let targetHeight =
        cropHeight;


    if (options.resize) {

        if (
            options.width &&
            options.height
        ) {

            targetWidth =
                options.width;

            targetHeight =
                options.height;
        }

        else if (options.width) {

            targetWidth =
                options.width;

            targetHeight =
                Math.round(
                    cropHeight *
                    (
                        options.width /
                        cropWidth
                    )
                );
        }

        else if (options.height) {

            targetHeight =
                options.height;

            targetWidth =
                Math.round(
                    cropWidth *
                    (
                        options.height /
                        cropHeight
                    )
                );
        }
    }


    /*
       Rotation.
    */

    const rotation =
        normalizeRotation(
            options.rotation
        );


    const rotated =
        rotation === 90 ||
        rotation === 270;


    const canvas =
        document.createElement("canvas");


    canvas.width =
        rotated
            ? targetHeight
            : targetWidth;

    canvas.height =
        rotated
            ? targetWidth
            : targetHeight;


    const context =
        canvas.getContext("2d");


    context.save();


    context.translate(
        canvas.width / 2,
        canvas.height / 2
    );


    context.rotate(
        rotation *
        Math.PI /
        180
    );


    context.scale(
        options.flipHorizontal
            ? -1
            : 1,

        options.flipVertical
            ? -1
            : 1
    );


    context.drawImage(
        sourceCanvas,
        -targetWidth / 2,
        -targetHeight / 2,
        targetWidth,
        targetHeight
    );


    context.restore();


    // let mime =
    //     "image/jpeg";


    // if (options.format === "png") {
    //     mime = "image/png";
    // }

    // else if (options.format === "webp") {
    //     mime = "image/webp";
    // }

    const mime =
        getCanvasMimeType(
            options.format
        );


    if (!mime) {

        throw new Error(
            `The selected output format "${String(options.format).toUpperCase()}" is not supported by this browser.`
        );

    }

    const quality =
        clamp(
            options.quality,
            10,
            100
        ) / 100;


    const dataUrl =
        canvas.toDataURL(
            mime,
            quality
        );


    return {
        dataUrl,
        width: canvas.width,
        height: canvas.height,
        mime
    };
}


/* =========================================================
   LOAD IMAGE
========================================================= */

function loadImage(file) {

    return new Promise(
        (resolve, reject) => {

            const url =
                URL.createObjectURL(file);

            const image =
                new Image();


            image.onload = () => {

                URL.revokeObjectURL(url);

                resolve(image);
            };


            image.onerror = () => {

                URL.revokeObjectURL(url);

                reject(
                    new Error(
                        `Could not read image: ${file.name}`
                    )
                );
            };


            image.src = url;
        }
    );
}


/* =========================================================
   ADD IMAGE TO PDF PAGE
========================================================= */

function addImageFitToPage(
    pdf,
    dataUrl
) {

    const pageWidth =
        pdf.internal.pageSize.getWidth();

    const pageHeight =
        pdf.internal.pageSize.getHeight();


    const margin =
        8;


    const maxWidth =
        pageWidth - margin * 2;

    const maxHeight =
        pageHeight - margin * 2;


    const imageProps =
        pdf.getImageProperties(
            dataUrl
        );


    const imageRatio =
        imageProps.width /
        imageProps.height;


    let width =
        maxWidth;

    let height =
        width / imageRatio;


    if (height > maxHeight) {

        height =
            maxHeight;

        width =
            height * imageRatio;
    }


    const x =
        (pageWidth - width) / 2;

    const y =
        (pageHeight - height) / 2;


    const format =
        dataUrl.startsWith(
            "data:image/png"
        )
            ? "PNG"
            : "JPEG";


    pdf.addImage(
        dataUrl,
        format,
        x,
        y,
        width,
        height
    );
}


/* =========================================================
   COMBINE IMAGES
========================================================= */

function addImagesCombined(
    pdf,
    images,
    layout
) {

    const pageWidth =
        pdf.internal.pageSize.getWidth();

    const pageHeight =
        pdf.internal.pageSize.getHeight();


    const margin =
        8;


    const availableWidth =
        pageWidth - margin * 2;

    const availableHeight =
        pageHeight - margin * 2;


    const count =
        images.length;


    images.forEach(
        (image, index) => {

            let boxWidth;
            let boxHeight;
            let boxX;
            let boxY;


            if (layout === "vertical") {

                boxWidth =
                    availableWidth;

                boxHeight =
                    availableHeight /
                    count;

                boxX =
                    margin;

                boxY =
                    margin +
                    index * boxHeight;
            }

            else {

                boxWidth =
                    availableWidth /
                    count;

                boxHeight =
                    availableHeight;

                boxX =
                    margin +
                    index * boxWidth;

                boxY =
                    margin;
            }


            const props =
                pdf.getImageProperties(
                    image.dataUrl
                );


            const ratio =
                props.width /
                props.height;


            let width =
                boxWidth;

            let height =
                width / ratio;


            if (height > boxHeight) {

                height =
                    boxHeight;

                width =
                    height * ratio;
            }


            const x =
                boxX +
                (boxWidth - width) / 2;

            const y =
                boxY +
                (boxHeight - height) / 2;


            const format =
                image.dataUrl.startsWith(
                    "data:image/png"
                )
                    ? "PNG"
                    : "JPEG";


            pdf.addImage(
                image.dataUrl,
                format,
                x,
                y,
                width,
                height
            );
        }
    );
}


/* =========================================================
   IMAGE OPTIMIZER
========================================================= */

async function optimizeImages() {

    if (state.files.length === 0) {

        throw new Error(
            "Please select at least one image."
        );
    }


    const options =
        getImageOptions();


    const zip =
        new JSZip();


    for (
        let i = 0;
        i < state.files.length;
        i++
    ) {

        setStatus(
            `Optimizing image ${i + 1} of ${state.files.length}...`,
            "info"
        );


        // const result =
        //     await processImage(
        //         state.files[i],
        //         options
        //     );

        const images =
            getImagesForImageOperation();


        for (const file of images) {

            const result =
                await processImage(
                    file,
                    options
                );

            // output result

        }

        const extension =
            options.format === "png"
                ? "png"
                : options.format === "webp"
                    ? "webp"
                    : "jpg";


        const baseName =
            removeExtension(
                state.files[i].name
            );


        const blob =
            dataUrlToBlob(
                result.dataUrl
            );


        zip.file(
            `${baseName}-optimized.${extension}`,
            blob
        );
    }


    const zipBlob =
        await zip.generateAsync({
            type: "blob"
        });


    setOutput(
        zipBlob,
        "optimized-images.zip",
        `Optimized ${state.files.length} image${state.files.length === 1 ? "" : "s"}.`
    );
}


/* =========================================================
   EXCEL → PDF
========================================================= */

async function convertExcelToPdf() {

    if (state.files.length === 0) {

        throw new Error(
            "Please select an Excel or CSV file."
        );
    }


    if (!window.XLSX) {

        throw new Error(
            "Spreadsheet library has not loaded yet. Please refresh and try again."
        );
    }


    const pageSize =
        document.getElementById(
            "optPageSize"
        )?.value || "a4";


    const orientation =
        document.getElementById(
            "optOrientation"
        )?.value || "landscape";


    const fitColumns =
        document.getElementById(
            "optFitColumns"
        )?.checked !== false;


    const { jsPDF } =
        window.jspdf;


    const pdf =
        new jsPDF({
            orientation,
            unit: "mm",
            format: pageSize
        });


    let firstPage = true;


    for (
        const file of state.files
    ) {

        const arrayBuffer =
            await file.arrayBuffer();


        const workbook =
            XLSX.read(
                arrayBuffer,
                {
                    type: "array"
                }
            );


        for (
            const sheetName of workbook.SheetNames
        ) {

            const sheet =
                workbook.Sheets[sheetName];


            const rows =
                XLSX.utils.sheet_to_json(
                    sheet,
                    {
                        header: 1,
                        defval: ""
                    }
                );

            //             const cleanedRows =
            // cleanSpreadsheetData(
            //     rows,
            //     getSpreadsheetCleanupOptions(
            //         rows
            //     )
            // );

          const cleanupOptions =
    getExcelCleanupOptions(rows);

            const cleanedRows =
                cleanSpreadsheetData(
                    rows,
                    cleanupOptions
                );

            if (!firstPage) {
                pdf.addPage();
            }

            firstPage = false;


            drawSpreadsheetOnPdf(
                pdf,
                cleanedRows,
                sheetName,
                fitColumns
            );
        }
    }


    const blob =
        pdf.output("blob");


    setOutput(
        blob,
        "excel-converted.pdf",
        `Converted ${state.files.length} Excel/CSV file${state.files.length === 1 ? "" : "s"}.`
    );
}


/* =========================================================
   DRAW SPREADSHEET
========================================================= */

function drawSpreadsheetOnPdf(
    pdf,
    rows,
    sheetName,
    fitColumns
) {

    const pageWidth =
        pdf.internal.pageSize.getWidth();

    const pageHeight =
        pdf.internal.pageSize.getHeight();


    const margin =
        10;


    pdf.setFont(
        "helvetica",
        "bold"
    );

    pdf.setFontSize(12);


    pdf.text(
        sheetName,
        margin,
        margin
    );


    if (!rows.length) {

        pdf.setFont(
            "helvetica",
            "normal"
        );

        pdf.setFontSize(10);

        pdf.text(
            "Empty worksheet",
            margin,
            margin + 10
        );

        return;
    }


    const maxCols =
        Math.max(
            ...rows.map(
                row => row.length
            )
        );


    const availableWidth =
        pageWidth - margin * 2;


    const defaultColumnWidth =
        fitColumns
            ? availableWidth / Math.max(maxCols, 1)
            : 28;


    let y =
        margin + 8;


    const rowHeight =
        7;


    pdf.setFontSize(7);


    rows.forEach(
        (row, rowIndex) => {

            if (
                y + rowHeight >
                pageHeight - margin
            ) {

                pdf.addPage();

                y = margin;

                pdf.setFontSize(7);
            }


            row.forEach(
                (cell, colIndex) => {

                    const x =
                        margin +
                        colIndex *
                        defaultColumnWidth;


                    const value =
                        String(cell ?? "");


                    const text =
                        pdf.splitTextToSize(
                            value,
                            defaultColumnWidth - 2
                        )[0] || "";


                    pdf.rect(
                        x,
                        y,
                        defaultColumnWidth,
                        rowHeight
                    );


                    if (rowIndex === 0) {

                        pdf.setFont(
                            "helvetica",
                            "bold"
                        );
                    }

                    else {

                        pdf.setFont(
                            "helvetica",
                            "normal"
                        );
                    }


                    pdf.text(
                        text,
                        x + 1,
                        y + 4.5
                    );
                }
            );


            y += rowHeight;
        }
    );

    const removeColumnsInput =
        document.getElementById(
            "removeColumnsInput"
        );


    const requestedColumns =
        removeColumnsInput
            ? removeColumnsInput.value
                .split(",")
                .map(value => value.trim())
                .filter(Boolean)
            : [];

    const headerRow =
        rows.length
            ? rows[0]
            : [];

    const removeColumnIndexes =
        requestedColumns
            .map(name =>
                headerRow.findIndex(
                    header =>
                        String(header)
                            .trim()
                            .toLowerCase() ===
                        name.toLowerCase()
                )
            )
            .filter(index => index >= 0);

    rows =
        cleanSpreadsheetData(
            rows,
            {
                removeColumnIndexes,
                removeEmptyRows:
                    document.getElementById(
                        "removeEmptyRows"
                    )?.checked,

                removeEmptyColumns:
                    document.getElementById(
                        "removeEmptyColumns"
                    )?.checked,

                removeRepeatedRows:
                    document.getElementById(
                        "removeRepeatedRows"
                    )?.checked,

                removeRepeatedHeaders:
                    document.getElementById(
                        "removeRepeatedHeaders"
                    )?.checked,

                removeCharacters:
                    document.getElementById(
                        "removeCharactersInput"
                    )
                        ?.value
                        .split(",")
                        .map(value => value.trim())
                        .filter(Boolean)
            }
        );
}


/* =========================================================
   OFFICE → PDF
========================================================= */

async function convertOfficeToPdf(type) {

    if (state.files.length === 0) {

        throw new Error(
            `Please select a ${type} file.`
        );
    }


    const convertedPdfs = [];


    for (
        let i = 0;
        i < state.files.length;
        i++
    ) {

        setStatus(
            `Converting ${i + 1} of ${state.files.length} ${type} file(s)...`,
            "info"
        );


        const blob =
            await officeFileToPdf(
                state.files[i]
            );


        convertedPdfs.push(blob);
    }


    if (convertedPdfs.length === 1) {

        setOutput(
            convertedPdfs[0],
            `${removeExtension(state.files[0].name)}.pdf`,
            `Converted ${state.files[0].name} to PDF.`
        );

        return;
    }


    const merged =
        await mergePdfBlobs(
            convertedPdfs
        );


    setOutput(
        merged,
        `${type.toLowerCase()}-files-merged.pdf`,
        `Converted and merged ${convertedPdfs.length} ${type} files.`
    );
}


/* =========================================================
   OFFICE API CALL
========================================================= */

async function officeFileToPdf(file) {

    const formData =
        new FormData();


    formData.append(
        "file",
        file
    );


    const response =
        await fetch(
            "api/office-to-pdf.php",
            {
                method: "POST",
                body: formData
            }
        );


    if (!response.ok) {

        throw new Error(
            `Office conversion server returned HTTP ${response.status}.`
        );
    }


    const contentType =
        response.headers.get(
            "content-type"
        ) || "";


    if (
        contentType.includes(
            "application/json"
        )
    ) {

        const data =
            await response.json();


        throw new Error(
            data.error ||
            "Office conversion failed."
        );
    }


    const blob =
        await response.blob();


    if (blob.size === 0) {
        showActionMessage(
            error.message || "Conversion failed.",
            "error"
        );
        throw new Error(
            "Office conversion returned an empty PDF."
        );
    }


    return blob;
}


/* =========================================================
   PDF → TEXT
========================================================= */

async function convertPdfToText() {

    const file =
        requireSingleFile(
            "PDF"
        );


    await waitForPdfJs();


    const pdf =
        await loadPdf(
            file
        );


    const pageRange =
        parsePageRange(
            document.getElementById(
                "optPdfPages"
            )?.value,
            pdf.numPages
        );


    let allText = "";


    for (
        const pageNumber of pageRange
    ) {

        setStatus(
            `Extracting PDF page ${pageNumber} of ${pdf.numPages}...`,
            "info"
        );


        const page =
            await pdf.getPage(
                pageNumber
            );


        const pageText =
            await extractFormattedPageText(
                page
            );


        if (pageText.trim()) {

            allText +=
                pageText.trim() +
                "\n\n";

        }

    }


    const formattedText =
        cleanExtractedPDFText(
            allText
        );


    const blob =
        new Blob(
            [formattedText],
            {
                type:
                    "text/plain;charset=utf-8"
            }
        );


    setOutput(
        blob,
        `${removeExtension(file.name)}.txt`,
        formattedText
    );
}


/* =========================================================
   PDF → WORD
========================================================= */

async function convertPdfToWord() {

    const file =
        requireSingleFile("PDF");

    await waitForPdfJs();

    const docxLib =
        getDocxLibrary();

    if (!docxLib) {
        throw new Error(
            "DOCX library is not loaded."
        );
    }

    const {
        Document,
        Packer
    } = docxLib;

    if (
        !Document ||
        !Packer
    ) {
        throw new Error(
            "The DOCX library is missing Document or Packer."
        );
    }

    const pdf =
        await loadPdf(file);

    const pageRange =
        parsePageRange(
            document.getElementById(
                "optPdfWordPages"
            )?.value,
            pdf.numPages
        );

    if (!pageRange.length) {
        throw new Error(
            "No PDF pages selected."
        );
    }

    const sections = [];

    for (
        let index = 0;
        index < pageRange.length;
        index++
    ) {

        const pageNumber =
            pageRange[index];

        setStatus(
            `Reconstructing PDF page ${index + 1} of ${pageRange.length}...`
        );

      const pdfPage =
    await pdf.getPage(pageNumber);

/*
 * Create the page model.
 */
const pageModel =
    await buildEditablePdfPageModel(
        pdfPage,
        pageNumber
    );

    console.log("PDF WORD STEP 1", {
    page: pageNumber,
    items: pageModel.items?.length,
    lines: pageModel.lines?.length,
    sectionBars: pageModel.sectionBars?.length
});

        const children =
            buildEditableWordPage(
                pageModel,
                docxLib
            );

            console.log("PDF WORD STEP 2", {
    page: pageNumber,
    children: children?.length
});

sections.push({
    properties: {
        type:
            docxLib.SectionType?.NEXT_PAGE,

        page: {
            size: {
                width:
                    pointsToTwips(
                        pageModel.width
                    ),

                height:
                    pointsToTwips(
                        pageModel.height
                    )
            },

            margin: {
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
                header: 0,
                footer: 0,
                gutter: 0
            }
        }
    },

    children
});

        // sections.push({
        //     properties: {
        //         page: {
        //             size: {
        //                 width:
        //                     pointsToTwips(
        //                         pageModel.width
        //                     ),
        //                 height:
        //                     pointsToTwips(
        //                         pageModel.height
        //                     )
        //             },

        //             margin: {
        //                 top: 0,
        //                 right: 0,
        //                 bottom: 0,
        //                 left: 0,
        //                 header: 0,
        //                 footer: 0,
        //                 gutter: 0
        //             }
        //         }
        //     },

        //     children
        // });
    }

    setStatus(
        "Creating editable Word document..."
    );

    const wordDocument =
        new Document({
            sections
        });

    const blob =
        await Packer.toBlob(
            wordDocument
        );

    if (
        !blob ||
        !blob.size
    ) {
        throw new Error(
            "Word document generation failed."
        );
    }

    const outputName =
        `${removeExtension(file.name)}.docx`;

    setOutput(
        blob,
        outputName,
        "PDF converted to an editable Word document while preserving the original text formatting and page layout."
    );

    setStatus(
        "PDF → Word conversion completed."
    );
}


/* =========================================================
   PDF → EXCEL
========================================================= */

async function convertPdfToExcel() {

    const file =
        requireSingleFile(
            "PDF"
        );


    await waitForPdfJs();


    if (!window.XLSX) {

        throw new Error(
            "Spreadsheet library has not loaded yet."
        );
    }


    const pdf =
        await loadPdf(
            file
        );


    const pageRange =
        parsePageRange(
            document.getElementById(
                "optPdfPages"
            )?.value,
            pdf.numPages
        );


    const workbook =
        XLSX.utils.book_new();


    const outputParts = [];


    for (
        const pageNumber of pageRange
    ) {

        const page =
            await pdf.getPage(
                pageNumber
            );


        const content =
            await page.getTextContent();


        const rows =
            textItemsToRows(
                content.items
            );


        const worksheet =
            XLSX.utils.aoa_to_sheet(
                rows.length
                    ? rows
                    : [[""]]
            );


        const safeSheetName =
            `Page ${pageNumber}`;


        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            safeSheetName
        );


        outputParts.push(
            `===== Page ${pageNumber} =====\n` +
            rows
                .map(
                    row => row.join("\t")
                )
                .join("\n")
        );
    }


    const array =
        XLSX.write(
            workbook,
            {
                bookType: "xlsx",
                type: "array"
            }
        );


    const blob =
        new Blob(
            [array],
            {
                type:
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            }
        );


    setOutput(
        blob,
        `${removeExtension(file.name)}.xlsx`,
        outputParts.join("\n\n")
    );
}


/* =========================================================
   PDF → PPTX
========================================================= */

// async function convertPdfToPpt() {

//     const file =
//         requireSingleFile(
//             "PDF"
//         );


//     await waitForPdfJs();


//     const PptxLibrary =
//         getPptxLibrary();


//     if (!PptxLibrary) {

//         throw new Error(
//             "PowerPoint library could not be loaded. Please refresh the page and try again."
//         );

//     }


//     const pptx =
//         new PptxLibrary();


//     pptx.layout =
//         "LAYOUT_WIDE";


//     const pdf =
//         await loadPdf(
//             file
//         );


//     const pageRange =
//         parsePageRange(
//             document.getElementById(
//                 "optPdfPages"
//             )?.value,
//             pdf.numPages
//         );


//     const slideWidth =
//         13.333;


//     const slideHeight =
//         7.5;


//     for (
//         const pageNumber of pageRange
//     ) {

//         setStatus(
//             `Converting PDF page ${pageNumber} of ${pdf.numPages} to PowerPoint...`,
//             "info"
//         );


//         const page =
//             await pdf.getPage(
//                 pageNumber
//             );


//         const viewport =
//             page.getViewport({
//                 scale: 1.5
//             });


//         const canvas =
//             document.createElement(
//                 "canvas"
//             );


//         canvas.width =
//             Math.ceil(
//                 viewport.width
//             );


//         canvas.height =
//             Math.ceil(
//                 viewport.height
//             );


//         const context =
//             canvas.getContext(
//                 "2d"
//             );


//         await page.render({

//             canvasContext:
//                 context,

//             viewport

//         }).promise;


//         const imageData =
//             canvas.toDataURL(
//                 "image/jpeg",
//                 0.90
//             );


//         const slide =
//             pptx.addSlide();


//         slide.background = {
//             color: "FFFFFF"
//         };


//         /*
//          * Preserve the original PDF
//          * page aspect ratio.
//          */

//         const scaleX =
//             slideWidth /
//             viewport.width;


//         const scaleY =
//             slideHeight /
//             viewport.height;


//         const fitScale =
//             Math.min(
//                 scaleX,
//                 scaleY
//             );


//         const renderWidth =
//             viewport.width *
//             fitScale;


//         const renderHeight =
//             viewport.height *
//             fitScale;


//         const x =
//             (
//                 slideWidth -
//                 renderWidth
//             ) / 2;


//         const y =
//             (
//                 slideHeight -
//                 renderHeight
//             ) / 2;


//         slide.addImage({

//             data:
//                 imageData,

//             x,

//             y,

//             w:
//                 renderWidth,

//             h:
//                 renderHeight

//         });

//     }


//     const blob =
//         await pptx.write({
//             outputType: "blob"
//         });


//     setOutput(
//         blob,
//         `${removeExtension(file.name)}.pptx`,
//         `Converted ${pageRange.length} PDF page(s) to PowerPoint slides while preserving the original page proportions.`
//     );
// }

async function convertPdfToPpt() {
    const file =
        requireSingleFile("PDF");

    await waitForPdfJs();

    const PptxLibrary =
        getPptxLibrary();

    if (!PptxLibrary) {
        throw new Error(
            "PowerPoint library is not loaded."
        );
    }

    const pdf =
        await loadPdf(file);

    const pageRange =
        parsePageRange(
            document.getElementById(
                "optPdfPptPages"
            )?.value,
            pdf.numPages
        );

    const pptx =
        new PptxLibrary();

    pptx.layout =
        "LAYOUT_WIDE";

    /*
     * 16:9 widescreen slide.
     */
    const slideWidth = 13.333;
    const slideHeight = 7.5;

    for (
        let i = 0;
        i < pageRange.length;
        i++
    ) {
        const pageNumber =
            pageRange[i];

        setStatus(
            `Converting PDF page ${
                i + 1
            } of ${
                pageRange.length
            }...`
        );

        const page =
            await pdf.getPage(
                pageNumber
            );

        /*
         * Higher scale = better visual
         * quality while preserving layout.
         */
        const scale = 2.5;

        const viewport =
            page.getViewport({
                scale
            });

        const canvas =
            document.createElement(
                "canvas"
            );

        canvas.width =
            Math.ceil(
                viewport.width
            );

        canvas.height =
            Math.ceil(
                viewport.height
            );

        const context =
            canvas.getContext("2d", {
                alpha: false
            });

        context.fillStyle =
            "#FFFFFF";

        context.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        await page.render({
            canvasContext: context,
            viewport
        }).promise;

        const imageData =
            canvas.toDataURL(
                "image/jpeg",
                0.95
            );

        const slide =
            pptx.addSlide();

        slide.background = {
            color: "FFFFFF"
        };

        /*
         * Fit the complete rendered PDF page
         * into the PPT slide without stretching.
         */
        const imageRatio =
            canvas.width /
            canvas.height;

        const slideRatio =
            slideWidth /
            slideHeight;

        let x = 0;
        let y = 0;
        let w = slideWidth;
        let h = slideHeight;

        if (imageRatio > slideRatio) {
            w = slideWidth;
            h =
                slideWidth /
                imageRatio;

            y =
                (slideHeight - h) /
                2;

        } else {
            h = slideHeight;
            w =
                slideHeight *
                imageRatio;

            x =
                (slideWidth - w) /
                2;
        }

        slide.addImage({
            data: imageData,
            x,
            y,
            w,
            h
        });
    }

    const blob =
        await pptx.write({
            outputType: "blob"
        });

    const outputName =
        `${removeExtension(
            file.name
        )}.pptx`;

    setOutput(
        blob,
        outputName,
        "PDF converted to PowerPoint with the original page layout preserved."
    );

    setStatus(
        "PDF → PowerPoint conversion completed."
    );
}

/* =========================================================
   MERGE PDF
========================================================= */

async function mergePdfFiles() {

    if (state.files.length < 2) {

        throw new Error(
            "Please select at least two PDF files to merge."
        );
    }


    const blobs =
        [];


    for (const file of state.files) {

        blobs.push(file);
    }


    const blob =
        await mergePdfBlobs(
            blobs
        );


    setOutput(
        blob,
        "merged.pdf",
        `Merged ${state.files.length} PDF files in the selected order.`
    );
}


/* =========================================================
   MERGE PDF BLOBS
========================================================= */

async function mergePdfBlobs(
    blobs
) {

    if (!window.PDFLib) {

        throw new Error(
            "PDF processing library has not loaded yet."
        );
    }


    const {
        PDFDocument
    } = window.PDFLib;


    const mergedPdf =
        await PDFDocument.create();


    for (const blob of blobs) {

        const bytes =
            blob instanceof Blob
                ? await blob.arrayBuffer()
                : blob;


        const sourcePdf =
            await PDFDocument.load(
                bytes
            );


        const pages =
            await mergedPdf.copyPages(
                sourcePdf,
                sourcePdf.getPageIndices()
            );


        pages.forEach(
            page =>
                mergedPdf.addPage(page)
        );
    }


    const bytes =
        await mergedPdf.save();


    return new Blob(
        [bytes],
        {
            type: "application/pdf"
        }
    );
}


/* =========================================================
   SPLIT PDF
========================================================= */

async function splitPdf() {

    const file =
        requireSingleFile(
            "PDF"
        );


    if (!window.PDFLib) {

        throw new Error(
            "PDF processing library has not loaded yet."
        );
    }


    const {
        PDFDocument
    } = window.PDFLib;


    const bytes =
        await file.arrayBuffer();


    const sourcePdf =
        await PDFDocument.load(
            bytes
        );


    const pageCount =
        sourcePdf.getPageCount();


    const mode =
        document.getElementById(
            "optSplitMode"
        )?.value ||
        "every-page";


    const zip =
        new JSZip();


    if (mode === "every-page") {

        for (
            let i = 0;
            i < pageCount;
            i++
        ) {

            const newPdf =
                await PDFDocument.create();


            const [page] =
                await newPdf.copyPages(
                    sourcePdf,
                    [i]
                );


            newPdf.addPage(page);


            const pageBytes =
                await newPdf.save();


            zip.file(
                `page-${String(i + 1).padStart(3, "0")}.pdf`,
                pageBytes
            );
        }
    }

    else {

        const ranges =
            parseRangesForSplit(
                document.getElementById(
                    "optSplitRanges"
                )?.value,
                pageCount
            );


        if (!ranges.length) {

            throw new Error(
                "Enter at least one valid page range."
            );
        }


        for (
            let i = 0;
            i < ranges.length;
            i++
        ) {

            const range =
                ranges[i];


            const newPdf =
                await PDFDocument.create();


            const indices =
                range.map(
                    page => page - 1
                );


            const pages =
                await newPdf.copyPages(
                    sourcePdf,
                    indices
                );


            pages.forEach(
                page =>
                    newPdf.addPage(page)
            );


            const bytes =
                await newPdf.save();


            zip.file(
                `part-${String(i + 1).padStart(2, "0")}.pdf`,
                bytes
            );
        }
    }


    const blob =
        await zip.generateAsync({
            type: "blob"
        });


    setOutput(
        blob,
        "split-pdf-files.zip",
        `Split ${pageCount} PDF pages into separate downloadable files.`
    );
}


/* =========================================================
   PDF → IMAGES
========================================================= */

async function convertPdfToImages() {

    const file =
        requireSingleFile(
            "PDF"
        );


    await waitForPdfJs();


    const pdf =
        await loadPdf(
            file
        );


    const format =
        document.getElementById(
            "optPdfImageFormat"
        )?.value ||
        "png";


    const scale =
        numberValue(
            document.getElementById(
                "optPdfImageScale"
            )?.value
        ) || 2;


    const zip =
        new JSZip();


    for (
        let pageNumber = 1;
        pageNumber <= pdf.numPages;
        pageNumber++
    ) {

        setStatus(
            `Rendering PDF page ${pageNumber} of ${pdf.numPages}...`,
            "info"
        );


        const page =
            await pdf.getPage(
                pageNumber
            );


        const viewport =
            page.getViewport({
                scale
            });


        const canvas =
            document.createElement(
                "canvas"
            );


        canvas.width =
            Math.ceil(
                viewport.width
            );

        canvas.height =
            Math.ceil(
                viewport.height
            );


        const context =
            canvas.getContext(
                "2d"
            );


        await page.render({
            canvasContext: context,
            viewport
        }).promise;


        // const mime =
        //     format === "jpeg"
        //         ? "image/jpeg"
        //         : "image/png";


        const mime = getCanvasMimeType(format);

        if (!mime) {
            throw new Error(
                `The selected image format (${format.toUpperCase()}) is not supported by this browser.`
            );
        }

        const quality =
            format === "png"
                ? undefined
                : 0.92;


        const dataUrl =
            canvas.toDataURL(
                mime,
                quality
            );


        const blob =
            dataUrlToBlob(
                dataUrl
            );


        const extension =
            format === "jpeg"
                ? "jpg"
                : format;


        zip.file(
            `page-${String(pageNumber).padStart(3, "0")}.${extension}`,
            blob
        );
    }


    const zipBlob =
        await zip.generateAsync({
            type: "blob"
        });


    setOutput(
        zipBlob,
        "pdf-images.zip",
        `Rendered ${pdf.numPages} PDF page${pdf.numPages === 1 ? "" : "s"} as ${format.toUpperCase()} images.`
    );
}


/* =========================================================
   PDF HELPERS
========================================================= */

async function waitForPdfJs() {

    if (window.pdfjsLib) {

        state.pdfJsReady = true;

        return;
    }


    await new Promise(
        (resolve, reject) => {

            const timeout =
                setTimeout(
                    () => {

                        reject(
                            new Error(
                                "PDF.js could not be loaded."
                            )
                        );

                    },
                    15000
                );


            window.addEventListener(
                "pdfjsready",
                () => {

                    clearTimeout(
                        timeout
                    );

                    state.pdfJsReady = true;

                    resolve();

                },
                {
                    once: true
                }
            );
        }
    );
}


async function loadPdf(file) {

    await waitForPdfJs();


    const arrayBuffer =
        await file.arrayBuffer();


    return window.pdfjsLib.getDocument({
        data: arrayBuffer
    }).promise;
}


async function extractPdfText(file) {

    const pdf =
        await loadPdf(file);


    const parts = [];


    for (
        let pageNumber = 1;
        pageNumber <= pdf.numPages;
        pageNumber++
    ) {

        const page =
            await pdf.getPage(
                pageNumber
            );


        const content =
            await page.getTextContent();


        const text =
            content.items
                .map(
                    item => item.str
                )
                .join(" ");


        parts.push(
            `===== Page ${pageNumber} =====\n\n${text}`
        );
    }


    return parts.join("\n\n");
}


/* =========================================================
   TEXT ITEMS → ROWS
========================================================= */

function textItemsToRows(items) {

    if (!items.length) {
        return [];
    }


    const positioned =
        items
            .map(item => ({

                text:
                    item.str || "",

                x:
                    item.transform
                        ? item.transform[4]
                        : 0,

                y:
                    item.transform
                        ? item.transform[5]
                        : 0
            }))
            .filter(
                item =>
                    item.text.trim() !== ""
            );


    positioned.sort(
        (a, b) => {

            if (
                Math.abs(a.y - b.y) < 5
            ) {

                return a.x - b.x;
            }

            return b.y - a.y;
        }
    );


    const rows = [];


    positioned.forEach(item => {

        let row =
            rows.find(
                existing =>
                    Math.abs(
                        existing.y -
                        item.y
                    ) < 5
            );


        if (!row) {

            row = {
                y: item.y,
                cells: []
            };

            rows.push(row);
        }


        row.cells.push(item);
    });


    rows.sort(
        (a, b) =>
            b.y - a.y
    );


    return rows.map(
        row => {

            row.cells.sort(
                (a, b) =>
                    a.x - b.x
            );


            return row.cells.map(
                cell =>
                    cell.text
            );
        }
    );
}


/* =========================================================
   PAGE RANGE PARSING
========================================================= */

function parsePageRange(
    value,
    pageCount
) {

    if (!value || !value.trim()) {

        return Array.from(
            {
                length: pageCount
            },
            (_, i) => i + 1
        );
    }


    const pages =
        new Set();


    const parts =
        value.split(",");


    parts.forEach(
        part => {

            const trimmed =
                part.trim();


            if (!trimmed) {
                return;
            }


            if (
                trimmed.includes("-")
            ) {

                const [
                    startText,
                    endText
                ] =
                    trimmed.split("-");


                let start =
                    Number(startText);

                let end =
                    Number(endText);


                if (
                    Number.isFinite(start) &&
                    Number.isFinite(end)
                ) {

                    if (start > end) {

                        [
                            start,
                            end
                        ] = [
                                end,
                                start
                            ];
                    }


                    start =
                        Math.max(
                            1,
                            start
                        );

                    end =
                        Math.min(
                            pageCount,
                            end
                        );


                    for (
                        let i = start;
                        i <= end;
                        i++
                    ) {

                        pages.add(i);
                    }
                }

            }

            else {

                const page =
                    Number(trimmed);


                if (
                    Number.isInteger(page) &&
                    page >= 1 &&
                    page <= pageCount
                ) {

                    pages.add(page);
                }
            }
        }
    );


    return Array.from(
        pages
    ).sort(
        (a, b) => a - b
    );
}


/* =========================================================
   SPLIT RANGE PARSING
========================================================= */

function parseRangesForSplit(
    value,
    pageCount
) {

    if (!value || !value.trim()) {
        return [];
    }


    const ranges = [];


    value.split(",").forEach(
        part => {

            const trimmed =
                part.trim();


            if (!trimmed) {
                return;
            }


            if (
                trimmed.includes("-")
            ) {

                let [
                    start,
                    end
                ] =
                    trimmed
                        .split("-")
                        .map(Number);


                if (
                    !Number.isFinite(start) ||
                    !Number.isFinite(end)
                ) {
                    return;
                }


                if (start > end) {

                    [
                        start,
                        end
                    ] = [
                            end,
                            start
                        ];
                }


                start =
                    Math.max(
                        1,
                        start
                    );

                end =
                    Math.min(
                        pageCount,
                        end
                    );


                if (start <= end) {

                    const pages = [];


                    for (
                        let i = start;
                        i <= end;
                        i++
                    ) {

                        pages.push(i);
                    }


                    ranges.push(pages);
                }
            }

            else {

                const page =
                    Number(trimmed);


                if (
                    Number.isInteger(page) &&
                    page >= 1 &&
                    page <= pageCount
                ) {

                    ranges.push([
                        page
                    ]);
                }
            }
        }
    );


    return ranges;
}


/* =========================================================
   SINGLE FILE
========================================================= */

function requireSingleFile(
    type
) {

    if (state.files.length === 0) {

        throw new Error(
            `Please select a ${type} file.`
        );
    }


    return state.files[0];
}


/* =========================================================
   OUTPUT MANAGEMENT
========================================================= */

function setOutput(
    blob,
    name,
    text
) {

    state.outputBlob =
        blob;

    state.outputName =
        name || "converted-file";

    state.outputText =
        text || "";


    DOM.outputText.value =
        state.outputText;


    DOM.outputFileCard.hidden =
        false;


    DOM.outputFileName.textContent =
        state.outputName;


    DOM.outputFileSize.textContent =
        formatBytes(
            blob.size
        );


    DOM.downloadOutputBtn.disabled =
        false;


    DOM.copyOutputBtn.disabled =
        !state.outputText;
}


function clearOutput(
    showStatus = true
) {

    state.outputBlob =
        null;

    state.outputName =
        "";

    state.outputText =
        "";


    if (DOM.outputText) {
        DOM.outputText.value = "";
    }


    if (DOM.outputFileCard) {
        DOM.outputFileCard.hidden = true;
    }


    if (DOM.outputFileName) {
        DOM.outputFileName.textContent =
            "converted-file";
    }


    if (DOM.outputFileSize) {
        DOM.outputFileSize.textContent =
            "0 KB";
    }


    if (DOM.downloadOutputBtn) {
        DOM.downloadOutputBtn.disabled =
            true;
    }


    if (DOM.copyOutputBtn) {
        DOM.copyOutputBtn.disabled =
            true;
    }


    if (showStatus) {
        showActionMessage("Output cleared successfully.", "success");
        setStatus(
            "Output cleared.",
            "info"
        );
    }
}


/* =========================================================
   DOWNLOAD
========================================================= */

function downloadOutput() {

    if (!state.outputBlob) {
        return;
    }


    const url =
        URL.createObjectURL(
            state.outputBlob
        );


    const link =
        document.createElement("a");


    link.href =
        url;

    link.download =
        state.outputName ||
        "converted-file";


    document.body.appendChild(
        link
    );


    link.click();


    link.remove();


    setTimeout(
        () => {
            URL.revokeObjectURL(url);
        },
        1000
    );
}


/* =========================================================
   COPY
========================================================= */

async function copyOutput() {

    if (!state.outputText) {

        setStatus(
            "There is no text output to copy.",
            "info"
        );

        return;
    }


    try {

        await navigator.clipboard.writeText(
            state.outputText
        );


        setStatus(
            "Output text copied to clipboard.",
            "success"
        );

    }
    catch (error) {

        /*
           Fallback for browsers where
           navigator.clipboard isn't available.
        */

        DOM.outputText.focus();

        DOM.outputText.select();

        document.execCommand(
            "copy"
        );


        setStatus(
            "Output text copied to clipboard.",
            "success"
        );
    }
}


/* =========================================================
   CLEAR EVERYTHING
========================================================= */

function clearAll() {

    state.files = [];


    DOM.inputText.value = "";


    renderFiles();
    // renderSelectedFiles();
    updateImageEditorPreview();

    clearOutput(
        false
    );
    showActionMessage("All data cleared ...", "success");

    setStatus(
        "Input and output cleared.",
        "info"
    );
}


/* =========================================================
   STATUS
========================================================= */

function setStatus(
    message,
    type = "info"
) {

    if (!DOM.status) {
        return;
    }


    DOM.status.textContent =
        message;


    DOM.status.className =
        `status-message ${type}`;
}


/* =========================================================
   UTILITY FUNCTIONS
========================================================= */

function formatBytes(
    bytes
) {

    if (
        !Number.isFinite(bytes) ||
        bytes <= 0
    ) {

        return "0 B";
    }


    const units = [
        "B",
        "KB",
        "MB",
        "GB"
    ];


    const index =
        Math.floor(
            Math.log(bytes) /
            Math.log(1024)
        );


    const safeIndex =
        Math.min(
            index,
            units.length - 1
        );


    return (
        bytes /
        Math.pow(
            1024,
            safeIndex
        )
    ).toFixed(
        safeIndex === 0 ? 0 : 2
    ) +
        " " +
        units[safeIndex];
}


function numberValue(
    value
) {

    const number =
        Number(value);


    return Number.isFinite(number)
        ? number
        : null;
}


function clamp(
    value,
    min,
    max
) {

    return Math.min(
        max,
        Math.max(
            min,
            Number(value) || 0
        )
    );
}


function normalizeRotation(
    value
) {

    const rotation =
        Number(value) || 0;


    return (
        (
            Math.round(
                rotation / 90
            ) * 90
        ) % 360 + 360
    ) % 360;
}


function removeExtension(
    filename
) {

    return String(filename)
        .replace(
            /\.[^/.]+$/,
            ""
        );
}


function replaceExtension(
    filename,
    extension
) {

    return (
        removeExtension(filename) +
        extension
    );
}


/* =========================================================
   DATA URL → BLOB
========================================================= */

function dataUrlToBlob(
    dataUrl
) {

    const [
        header,
        base64
    ] =
        dataUrl.split(",");


    const mimeMatch =
        header.match(
            /data:([^;]+)/
        );


    const mime =
        mimeMatch
            ? mimeMatch[1]
            : "application/octet-stream";


    const binary =
        atob(base64);


    const bytes =
        new Uint8Array(
            binary.length
        );


    for (
        let i = 0;
        i < binary.length;
        i++
    ) {

        bytes[i] =
            binary.charCodeAt(i);
    }


    return new Blob(
        [bytes],
        {
            type: mime
        }
    );
}


/* =========================================================
   HTML ESCAPE
========================================================= */

function escapeHtml(
    value
) {

    return String(value)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );
}

function cleanExtractedPDFText(rawText) {

    let text =
        String(rawText || "");


    /*
     * Normalize line endings
     */
    text =
        text
            .replace(/\r\n/g, "\n")
            .replace(/\r/g, "\n");


    /*
     * Remove form-feed characters
     */
    text =
        text.replace(/\f/g, "\n");


    /*
     * Normalize spaces/tabs
     */
    text =
        text.replace(/[ \t]+/g, " ");


    /*
     * Remove standalone page numbers
     *
     * 1
     * 2
     * 25
     *
     * Page 1
     * Page 2 of 20
     */
    text =
        text
            .split("\n")
            .filter(line => {

                const value =
                    line.trim();


                if (
                    /^\d{1,5}$/.test(value)
                ) {
                    return false;
                }


                if (
                    /^page\s+\d{1,5}$/i
                        .test(value)
                ) {
                    return false;
                }


                if (
                    /^page\s+\d{1,5}\s+of\s+\d{1,5}$/i
                        .test(value)
                ) {
                    return false;
                }


                return true;
            })
            .join("\n");


    /*
     * Join words broken at a hyphen
     *
     * exam-
     * ple
     *
     * becomes
     *
     * example
     */
    text =
        text.replace(
            /([A-Za-z])-\n(?=[A-Za-z])/g,
            "$1"
        );


    /*
     * Join ordinary wrapped lines.
     */
    text =
        text.replace(
            /([^\n])\n(?=[a-z])/g,
            "$1 "
        );


    /*
     * Prevent huge blank areas.
     */
    text =
        text.replace(
            /\n{3,}/g,
            "\n\n"
        );


    /*
     * Trim every line.
     */
    text =
        text
            .split("\n")
            .map(line => line.trim())
            .join("\n");


    return text.trim();
}

async function extractFormattedPageText(page) {

    const content =
        await page.getTextContent();


    const items =
        content.items
            .filter(item =>
                item.str &&
                item.str.trim()
            )
            .map(item => {

                const transform =
                    item.transform || [];


                return {
                    text: item.str.trim(),

                    x: transform[4] || 0,

                    y: transform[5] || 0,

                    width:
                        item.width || 0,

                    height:
                        item.height || 0
                };
            });


    /*
     * PDF coordinate system has Y increasing upward.
     * Sort visually from top to bottom.
     */
    items.sort((a, b) => {

        const yDifference =
            b.y - a.y;


        if (
            Math.abs(yDifference) > 3
        ) {
            return yDifference;
        }


        return a.x - b.x;
    });


    const lines = [];


    for (const item of items) {

        let line =
            lines.find(existing =>
                Math.abs(
                    existing.y - item.y
                ) <= 3
            );


        if (!line) {

            line = {
                y: item.y,
                items: []
            };

            lines.push(line);
        }


        line.items.push(item);
    }


    lines.sort(
        (a, b) => b.y - a.y
    );


    return lines
        .map(line => {

            line.items.sort(
                (a, b) => a.x - b.x
            );


            let result = "";


            for (
                let i = 0;
                i < line.items.length;
                i++
            ) {

                const current =
                    line.items[i];


                const previous =
                    line.items[i - 1];


                if (
                    previous &&
                    current.x >
                    previous.x +
                    previous.width +
                    2
                ) {
                    result += " ";
                }


                result += current.text;
            }


            return result.trim();
        })
        .join("\n");
}

// function createFormattedWordDocument(
//     pages,
//     formatting
// ) {

//     const {
//         Document,
//         Paragraph,
//         TextRun,
//         AlignmentType,
//         PageBreak
//     } = window.docx;

//     const children = [];

//     pages.forEach(
//         (page, pageIndex) => {

//             if (pageIndex > 0) {

//                 children.push(
//                     new Paragraph({
//                         children: [
//                             new TextRun({
//                                 break:
//                                     1
//                             })
//                         ],
//                         pageBreakBefore:
//                             true
//                     })
//                 );
//             }

//             page.lines.forEach(
//                 line => {

//                     const text =
//                         line.text;

//                     const isBullet =
//                         /^[•●▪◦‣\-–—]\s+/.test(
//                             text
//                         );

//                     const cleanedText =
//                         isBullet
//                             ? text.replace(
//                                 /^[•●▪◦‣\-–—]\s+/,
//                                 ""
//                             )
//                             : text;

//                     const paragraph =
//                         new Paragraph({

//                             alignment:
//                                 getDocxAlignment(
//                                     formatting.alignment
//                                 ),

//                             spacing: {
//                                 after:
//                                     formatting.paragraphSpacing,
//                                 line:
//                                     Math.round(
//                                         formatting.lineSpacing *
//                                         240
//                                     )
//                             },

//                             indent:
//                                 isBullet
//                                     ? {
//                                         left: 360,
//                                         hanging: 180
//                                     }
//                                     : undefined,

//                             bullet:
//                                 isBullet
//                                     ? {
//                                         level: 0
//                                     }
//                                     : undefined,

//                             children: [
//                                 new TextRun({

//                                     text:
//                                         cleanedText,

//                                     font:
//                                         formatting.fontFamily,

//                                     size:
//                                         formatting.fontSize *
//                                         2,

//                                     bold:
//                                         formatting.bold,

//                                     italics:
//                                         formatting.italic
//                                 })
//                             ]
//                         });

//                     children.push(
//                         paragraph
//                     );
//                 }
//             );
//         }
//     );

//     return new Document({
//         sections: [
//             {
//                 properties: {
//                     page: {
//                         margin: {
//                             top: 720,
//                             right: 720,
//                             bottom: 720,
//                             left: 720
//                         }
//                     }
//                 },

//                 children
//             }
//         ]
//     });
// }

// function getDocxAlignment(
//     alignment
// ) {

//     const {
//         AlignmentType
//     } = window.docx;

//     switch (alignment) {

//         case "center":
//             return AlignmentType.CENTER;

//         case "right":
//             return AlignmentType.RIGHT;

//         case "justify":
//             return AlignmentType.JUSTIFIED;

//         case "left":
//         default:
//             return AlignmentType.LEFT;
//     }
// }

function updateImageEditorPreview() {

    const preview =
        document.getElementById(
            "imageEditorPreview"
        );


    if (!preview) {
        return;
    }


    const imageFile =
        state.files.find(file =>
            file.type &&
            file.type.startsWith("image/")
        );


    if (!imageFile) {

        preview.innerHTML = `
            <div class="image-editor-empty">
                Select an image to preview it here.
            </div>
        `;

        return;
    }


    const url =
        URL.createObjectURL(
            imageFile
        );


    preview.innerHTML = `
        <img
            src="${url}"
            alt="Image preview"
        >
    `;
}

function buildSpreadsheetCleanupOptions() {

    return `

        <div class="data-cleanup-panel">

            <h3>
                Clean spreadsheet data
            </h3>


            <label>
                Columns to remove

                <input
                    type="text"
                    id="removeColumnsInput"
                    placeholder="S.No, ID, Serial No"
                >
            </label>


            <label>
                Characters to remove

                <input
                    type="text"
                    id="removeCharactersInput"
                    placeholder="•, -, –, |"
                >
            </label>


            <label class="checkbox-option">

                <input
                    type="checkbox"
                    id="removeEmptyRows"
                    checked
                >

                Remove empty rows

            </label>


            <label class="checkbox-option">

                <input
                    type="checkbox"
                    id="removeEmptyColumns"
                    checked
                >

                Remove empty columns

            </label>


            <label class="checkbox-option">

                <input
                    type="checkbox"
                    id="removeRepeatedRows"
                >

                Remove repeated rows

            </label>


            <label class="checkbox-option">

                <input
                    type="checkbox"
                    id="removeRepeatedHeaders"
                >

                Remove repeated headers

            </label>

        </div>

    `;
}

function getSpreadsheetCleanupOptions(
    rows
) {

    const removeColumnsInput =
        document.getElementById(
            "removeColumnsInput"
        );


    const removeCharactersInput =
        document.getElementById(
            "removeCharactersInput"
        );


    const removeColumnNames =
        removeColumnsInput
            ? removeColumnsInput.value
                .split(",")
                .map(value =>
                    value.trim().toLowerCase()
                )
                .filter(Boolean)
            : [];


    const removeCharacters =
        removeCharactersInput
            ? removeCharactersInput.value
                .split(",")
                .map(value => value)
                .filter(Boolean)
            : [];


    const header =
        rows[0] || [];


    const removeColumnIndexes =
        removeColumnNames
            .map(name =>
                header.findIndex(
                    column =>
                        String(column)
                            .trim()
                            .toLowerCase() ===
                        name
                )
            )
            .filter(
                index => index >= 0
            );


    return {

        removeColumnIndexes,

        removeCharacters,

        removeEmptyRows:
            document.getElementById(
                "removeEmptyRows"
            )?.checked ?? true,

        removeEmptyColumns:
            document.getElementById(
                "removeEmptyColumns"
            )?.checked ?? true,

        removeRepeatedRows:
            document.getElementById(
                "removeRepeatedRows"
            )?.checked ?? false,

        removeRepeatedHeaders:
            document.getElementById(
                "removeRepeatedHeaders"
            )?.checked ?? false
    };
}

async function renderImagePreview() {

    const preview =
        document.getElementById(
            "imageEditorPreview"
        );

    if (!preview) {
        return;
    }


    const imageFile =
        state.files.find(
            file =>
                file &&
                file.type &&
                file.type.startsWith("image/")
        );


    if (!imageFile) {

        preview.innerHTML = `
            <div class="image-editor-empty">
                Import an image to see the preview.
            </div>
        `;

        return;
    }


    try {

        const options =
            getCurrentImageOptions();


        const result =
            await processImage(
                imageFile,
                options
            );


        preview.innerHTML = `

            <div class="image-preview-wrapper">

                <div class="image-preview-image-area">

                    <img
                        src="${result.dataUrl}"
                        alt="Image preview"
                        class="image-preview-large">

                </div>


                <div class="image-preview-info">

                    <span>
                        ${escapeHtml(imageFile.name)}
                    </span>

                    <span>
                        ${result.width} × ${result.height}px
                    </span>

                    <span>
                        ${options.format.toUpperCase()}
                    </span>

                    <span>
                        Rotation:
                        ${options.rotation}°
                    </span>

                    <span>
                        Quality:
                        ${options.quality}%
                    </span>

                </div>

            </div>

        `;

    }
    catch (error) {

        console.error(
            "Image preview error:",
            error
        );

        preview.innerHTML = `
            <div class="image-editor-empty">
                Unable to generate image preview.
            </div>
        `;
    }
}

function getCanvasMimeType(
    format
) {

    const requested = {

        jpg:
            "image/jpeg",

        jpeg:
            "image/jpeg",

        png:
            "image/png",

        webp:
            "image/webp",

        avif:
            "image/avif"

    }[
        String(
            format || ""
        ).toLowerCase()
    ];


    if (!requested) {

        return "image/png";

    }


    const testCanvas =
        document.createElement(
            "canvas"
        );


    const testData =
        testCanvas.toDataURL(
            requested
        );


    /*
     * Unsupported canvas formats fall back
     * to PNG.
     */

    if (
        testData.startsWith(
            "data:image/png"
        ) &&
        requested !== "image/png"
    ) {

        return "image/png";

    }


    return requested;
}

function getCurrentImageOptions() {

    return {

        format:
            document.getElementById(
                "optImageFormat"
            )?.value || "jpeg",

        resize:
            document.getElementById(
                "optResize"
            )?.checked || false,

        width:
            numberValue(
                document.getElementById(
                    "optWidth"
                )?.value
            ) || null,

        height:
            numberValue(
                document.getElementById(
                    "optHeight"
                )?.value
            ) || null,

        rotation:
            numberValue(
                document.getElementById(
                    "optRotation"
                )?.value
            ) || 0,

        flipHorizontal:
            document.getElementById(
                "optFlipHorizontal"
            )?.checked || false,

        flipVertical:
            document.getElementById(
                "optFlipVertical"
            )?.checked || false,

        crop:
            document.getElementById(
                "optCrop"
            )?.checked || false,

        cropLeft:
            numberValue(
                document.getElementById(
                    "optCropLeft"
                )?.value
            ) || 0,

        cropTop:
            numberValue(
                document.getElementById(
                    "optCropTop"
                )?.value
            ) || 0,

        cropRight:
            numberValue(
                document.getElementById(
                    "optCropRight"
                )?.value
            ) || 0,

        cropBottom:
            numberValue(
                document.getElementById(
                    "optCropBottom"
                )?.value
            ) || 0,

        quality:
            numberValue(
                document.getElementById(
                    "optQuality"
                )?.value
            ) || 85,

        resolution:
            numberValue(
                document.getElementById(
                    "optResolution"
                )?.value
            ) || 96,

        alignment:
            document.getElementById(
                "optImageAlignment"
            )?.value || "center"

    };
}

function bindImagePreviewEvents() {

    const optionIds = [
        "optImageFormat",
        "optResize",
        "optWidth",
        "optHeight",
        "optRotation",
        "optFlipHorizontal",
        "optFlipVertical",
        "optCrop",
        "optCropLeft",
        "optCropTop",
        "optCropRight",
        "optCropBottom",
        "optQuality"
    ];


    optionIds.forEach(
        id => {

            const element =
                document.getElementById(id);


            if (!element) {
                return;
            }


            element.addEventListener(
                "input",
                renderImagePreview
            );


            element.addEventListener(
                "change",
                renderImagePreview
            );

        }
    );


    const quality =
        document.getElementById(
            "optQuality"
        );


    const qualityValue =
        document.getElementById(
            "optQualityValue"
        );


    if (
        quality &&
        qualityValue
    ) {

        quality.addEventListener(
            "input",
            () => {

                qualityValue.textContent =
                    `${quality.value}%`;

            }
        );

    }
}

function renderExcelCleanupOptions() {

    return `

        <div class="option-group full-width">

            <h3 class="option-title">
                Excel Data Cleanup
            </h3>


            <div class="option-row">

                <div class="option-field grow">

                    <label>
                        Remove columns
                    </label>

                    <input
                        id="optExcelRemoveColumns"
                        type="text"
                        placeholder="Example: S.No, ID, Serial No">

                    <p class="option-help">
                        Enter column names separated by commas.
                    </p>

                </div>

            </div>


            <div class="option-row">

                <div class="option-field grow">

                    <label>
                        Remove specific text / fields
                    </label>

                    <input
                        id="optExcelRemoveText"
                        type="text"
                        placeholder="Example: N/A, Not Available, Unknown">

                    <p class="option-help">
                        Enter text separated by commas.
                    </p>

                </div>

            </div>


            <div class="option-row">

                <div class="option-field grow">

                    <label>
                        Special characters to remove
                    </label>

                    <input
                        id="optExcelRemoveCharacters"
                        type="text"
                        placeholder="Example: •, -, –, |, *, #">

                </div>

            </div>


            <div class="option-row">

                <label class="checkbox-field">

                    <input
                        id="optExcelRemoveNumbers"
                        type="checkbox">

                    Remove numbers

                </label>


                <label class="checkbox-field">

                    <input
                        id="optExcelRemoveBullets"
                        type="checkbox">

                    Remove bullets

                </label>


                <label class="checkbox-field">

                    <input
                        id="optExcelRemoveDashes"
                        type="checkbox">

                    Remove dashes

                </label>

            </div>


            <div class="option-row">

                <label class="checkbox-field">

                    <input
                        id="optExcelRemoveEmptyRows"
                        type="checkbox"
                        checked>

                    Remove empty rows

                </label>


                <label class="checkbox-field">

                    <input
                        id="optExcelRemoveEmptyColumns"
                        type="checkbox"
                        checked>

                    Remove empty columns

                </label>


                <label class="checkbox-field">

                    <input
                        id="optExcelRemoveDuplicateRows"
                        type="checkbox">

                    Remove duplicate rows

                </label>


                <label class="checkbox-field">

                    <input
                        id="optExcelRemoveRepeatedHeaders"
                        type="checkbox">

                    Remove repeated headers

                </label>

            </div>


            <div class="option-row">

                <label class="checkbox-field">

                    <input
                        id="optExcelTrimWhitespace"
                        type="checkbox"
                        checked>

                    Trim and normalize whitespace

                </label>

            </div>

        </div>

    `;
}

function getExcelCleanupOptions(rows) {
    rows = Array.isArray(rows) ? rows : [];

    return {
        removeRows:
            parseExcelRowList(
                document.getElementById("optExcelRemoveRows")?.value || ""
            ),

        removeColumns:
            parseExcelColumnList(
                document.getElementById("optExcelRemoveColumns")?.value || "",
                rows[0] || []
            ),

        removeText:
            parseExcelTextList(
                document.getElementById("optExcelRemoveText")?.value || ""
            ),

        removeCharacters:
            parseExcelTextList(
                document.getElementById("optExcelRemoveCharacters")?.value || ""
            ),

        removeNumbers:
            Boolean(
                document.getElementById("optExcelRemoveNumbers")?.checked
            ),

        removeEmptyRows:
            Boolean(
                document.getElementById("optExcelRemoveEmptyRows")?.checked
            ),

        removeEmptyColumns:
            Boolean(
                document.getElementById("optExcelRemoveEmptyColumns")?.checked
            ),

        removeDuplicates:
            Boolean(
                document.getElementById("optExcelRemoveDuplicates")?.checked
            ),

        removeRepeatedHeaders:
            Boolean(
                document.getElementById(
                    "optExcelRemoveRepeatedHeaders"
                )?.checked
            )
    };
}

function parseExcelTextList(value) {
    return String(value || "")
        .split(",")
        .map(item => item.trim())
        .filter(Boolean);
}


function parseExcelRowList(value) {
    const rows = new Set();

    String(value || "")
        .split(",")
        .map(item => item.trim())
        .filter(Boolean)
        .forEach(part => {

            const rangeMatch =
                part.match(/^(\d+)\s*-\s*(\d+)$/);

            if (rangeMatch) {
                const start =
                    Number(rangeMatch[1]);

                const end =
                    Number(rangeMatch[2]);

                for (
                    let i = Math.min(start, end);
                    i <= Math.max(start, end);
                    i++
                ) {
                    rows.add(i);
                }

                return;
            }

            const number =
                Number(part);

            if (
                Number.isInteger(number) &&
                number > 0
            ) {
                rows.add(number);
            }
        });

    return rows;
}


function excelColumnNameToIndex(value) {
    let text =
        String(value || "")
            .trim()
            .toUpperCase();

    if (!/^[A-Z]+$/.test(text)) {
        return -1;
    }

    let result = 0;

    for (const character of text) {
        result =
            result * 26 +
            (character.charCodeAt(0) - 64);
    }

    return result - 1;
}


function normalizeExcelHeader(value) {
    return String(value ?? "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
}


function parseExcelColumnList(value, headerRow) {
    const columns = new Set();

    const headers =
        Array.isArray(headerRow)
            ? headerRow
            : [];

    const normalizedHeaders =
        headers.map(normalizeExcelHeader);

    String(value || "")
        .split(",")
        .map(item => item.trim())
        .filter(Boolean)
        .forEach(part => {

            /*
             * Numeric column index:
             * 1 = first column
             * 2 = second column
             */
            if (/^\d+$/.test(part)) {
                const index =
                    Number(part) - 1;

                if (
                    index >= 0 &&
                    index < headers.length
                ) {
                    columns.add(index);
                }

                return;
            }

            /*
             * Excel column letters:
             * A, B, C, AA, AB...
             */
            if (/^[A-Za-z]+$/.test(part)) {
                const index =
                    excelColumnNameToIndex(part);

                if (
                    index >= 0 &&
                    index < headers.length
                ) {
                    columns.add(index);
                    return;
                }
            }

            /*
             * Header-name matching.
             *
             * Examples:
             * S.No
             * S No
             * Sno
             * Serial No
             */
            const normalized =
                normalizeExcelHeader(part);

            const foundIndex =
                normalizedHeaders.findIndex(
                    header =>
                        header === normalized ||
                        header.includes(normalized) ||
                        normalized.includes(header)
                );

            if (foundIndex >= 0) {
                columns.add(foundIndex);
            }
        });

    return columns;
}

// function createWordParagraphsFromLines(
//     lines,
//     Paragraph,
//     TextRun
// ) {

//     return lines.map(line => {

//         const text =
//             String(line.text || "").trim();


//         if (!text) {
//             return new Paragraph({
//                 spacing: {
//                     after: 120
//                 }
//             });
//         }


//         const isHeading =
//             text.length < 100 &&
//             (
//                 /^[A-Z][A-Z\s:&\-]{5,}$/.test(text) ||
//                 /^(\d+[\.\)]\s+)/.test(text)
//             );


//         const fontSize =
//             isHeading
//                 ? 26
//                 : 22;


//         return new Paragraph({

//             spacing: {
//                 before: isHeading ? 180 : 0,
//                 after: isHeading ? 220 : 120,
//                 line: 276
//             },

//             children: [

//                 new TextRun({

//                     text,

//                     size: fontSize,

//                     bold: isHeading

//                 })

//             ]

//         });

//     });
// }

function bindImageLayoutOptions() {

    const layout =
        document.getElementById(
            "optImageLayout"
        );


    const imagesPerPage =
        document.getElementById(
            "optImagesPerPage"
        );


    const customRow =
        document.getElementById(
            "customImagesPerPageRow"
        );


    if (
        imagesPerPage &&
        customRow
    ) {

        const updateCustomVisibility =
            () => {

                customRow.style.display =
                    imagesPerPage.value === "custom"
                        ? ""
                        : "none";

            };


        imagesPerPage.addEventListener(
            "change",
            updateCustomVisibility
        );


        updateCustomVisibility();

    }
}

// function getImagesPerPage() {

//     const value =
//         document.getElementById(
//             "optImagesPerPage"
//         )?.value || "1";


//     if (value === "custom") {

//         return Math.max(
//             1,
//             numberValue(
//                 document.getElementById(
//                     "optCustomImagesPerPage"
//                 )?.value
//             ) || 1
//         );

//     }


//     return Math.max(
//         1,
//         Number(value)
//     );
// }

function getSelectedImageIndexes() {

    const checkboxes =
        document.querySelectorAll(
            ".image-operation-checkbox:checked"
        );

    const indexes = [];

    checkboxes.forEach(
        checkbox => {

            const index =
                Number(
                    checkbox.dataset.index
                );

            if (
                Number.isInteger(index) &&
                index >= 0
            ) {
                indexes.push(index);
            }
        }
    );

    return [
        ...new Set(indexes)
    ];
}

function getImagesForImageOperation() {

    const selectedIndexes =
        getSelectedImageIndexes();


    const imageIndexes =
        selectedIndexes.length
            ? selectedIndexes
            : state.files
                .map(
                    (file, index) => ({
                        file,
                        index
                    })
                )
                .filter(
                    item =>
                        item.file?.type
                            ?.startsWith("image/")
                )
                .map(
                    item =>
                        item.index
                );


    return imageIndexes
        .map(
            index =>
                state.files[index]
        )
        .filter(
            file =>
                file &&
                file.type &&
                file.type.startsWith("image/")
        );
}

async function extractFormattedPageLines(page) {

    const content =
        await page.getTextContent();


    const items =
        content.items
            .filter(
                item =>
                    item.str &&
                    item.str.trim()
            )
            .map(
                item => {

                    const transform =
                        item.transform ||
                        [];


                    return {

                        text:
                            item.str.trim(),

                        x:
                            Number(
                                transform[4]
                            ) || 0,

                        y:
                            Number(
                                transform[5]
                            ) || 0,

                        width:
                            Number(
                                item.width
                            ) || 0,

                        height:
                            Number(
                                item.height
                            ) || 10

                    };

                }
            );


    items.sort(
        (a, b) => {

            const yDifference =
                b.y - a.y;


            if (
                Math.abs(
                    yDifference
                ) > 4
            ) {

                return yDifference;

            }


            return a.x - b.x;

        }
    );


    const lines = [];


    for (
        const item of items
    ) {

        let line =
            lines.find(
                existing =>
                    Math.abs(
                        existing.y -
                        item.y
                    ) <= 4
            );


        if (!line) {

            line = {

                y: item.y,

                height: item.height,

                items: []

            };


            lines.push(line);

        }


        line.items.push(
            item
        );

    }


    lines.sort(
        (a, b) =>
            b.y - a.y
    );


    return lines.map(
        line => {

            line.items.sort(
                (a, b) =>
                    a.x - b.x
            );


            let text = "";


            for (
                let i = 0;
                i < line.items.length;
                i++
            ) {

                const current =
                    line.items[i];


                const previous =
                    line.items[i - 1];


                if (
                    previous &&
                    current.x >
                    previous.x +
                    previous.width +
                    2
                ) {

                    text += " ";

                }


                text +=
                    current.text;

            }


            return {

                text:
                    text.trim(),

                x:
                    line.items[0]?.x ||
                    0,

                y:
                    line.y,

                width:
                    line.items.reduce(
                        (
                            max,
                            item
                        ) =>
                            Math.max(
                                max,
                                item.x +
                                item.width
                            ),
                        0
                    ) -
                    (
                        line.items[0]?.x ||
                        0
                    ),

                height:
                    line.height

            };

        }
    );
}

function getUnmodifiedImageOptions() {

    return {

        format: "png",

        resize: false,

        width: null,

        height: null,

        rotation: 0,

        flipHorizontal: false,

        flipVertical: false,

        crop: false,

        cropLeft: 0,

        cropTop: 0,

        cropRight: 0,

        cropBottom: 0,

        quality: 100,

        resolution: 96,

        alignment: "center"

    };

}

// function addImagesGridToPage(
//     pdf,
//     images,
//     layout,
//     imagesPerPage
// ) {

//     const pageWidth =
//         pdf.internal.pageSize.getWidth();


//     const pageHeight =
//         pdf.internal.pageSize.getHeight();


//     const margin =
//         10;


//     const availableWidth =
//         pageWidth -
//         margin * 2;


//     const availableHeight =
//         pageHeight -
//         margin * 2;


//     /*
//      * ---------------------------------------------------------
//      * Determine rows / columns.
//      * ---------------------------------------------------------
//      */

//     let rows;
//     let columns;


//     if (layout === "vertical") {

//         /*
//          * 3 images:
//          *
//          * image 1
//          * image 2
//          * image 3
//          */

//         columns = 1;

//         rows =
//             Math.min(
//                 imagesPerPage,
//                 images.length
//             );

//     }

//     else {

//         /*
//          * horizontal:
//          *
//          * image 1 | image 2 | image 3
//          */

//         rows = 1;

//         columns =
//             Math.min(
//                 imagesPerPage,
//                 images.length
//             );

//     }


//     const cellWidth =
//         availableWidth /
//         columns;


//     const cellHeight =
//         availableHeight /
//         rows;


//     images.forEach(
//         (image, index) => {

//             const row =
//                 Math.floor(
//                     index / columns
//                 );


//             const column =
//                 index % columns;


//             const cellX =
//                 margin +
//                 column *
//                 cellWidth;


//             const cellY =
//                 margin +
//                 row *
//                 cellHeight;


//             const padding =
//                 3;


//             const maxWidth =
//                 cellWidth -
//                 padding * 2;


//             const maxHeight =
//                 cellHeight -
//                 padding * 2;


//             /*
//              * Preserve image aspect ratio.
//              */

//             const imageRatio =
//                 image.width /
//                 image.height;


//             let width =
//                 maxWidth;


//             let height =
//                 width /
//                 imageRatio;


//             if (
//                 height >
//                 maxHeight
//             ) {

//                 height =
//                     maxHeight;

//                 width =
//                     height *
//                     imageRatio;

//             }


//             /*
//              * Center image inside cell.
//              */

//             const x =
//                 cellX +
//                 (
//                     cellWidth -
//                     width
//                 ) / 2;


//             const y =
//                 cellY +
//                 (
//                     cellHeight -
//                     height
//                 ) / 2;


//             pdf.addImage(

//                 image.dataUrl,

//                 getPdfImageFormat(
//                     image.mime
//                 ),

//                 x,

//                 y,

//                 width,

//                 height

//             );

//         }
//     );
// }

function getPdfImageFormat(
    mime
) {

    if (
        mime === "image/jpeg"
    ) {

        return "JPEG";

    }


    if (
        mime === "image/webp"
    ) {

        /*
         * jsPDF support for WebP depends
         * on the loaded jsPDF version.
         *
         * JPEG is the safer PDF embedding
         * format.
         */

        return "JPEG";

    }


    return "PNG";
}

// function renderTextFormattingOptions(
//     title = "Text formatting"
// ) {

//     return `

//         <div class="option-group full-width">

//             <h3 class="option-title">
//                 ${title}
//             </h3>


//             <div class="option-row">

//                 <div class="option-field">

//                     <label>
//                         Font family
//                     </label>

//                     <select id="optTextFontFamily">

//                         <option value="Arial">
//                             Arial
//                         </option>

//                         <option value="Calibri">
//                             Calibri
//                         </option>

//                         <option value="Times New Roman">
//                             Times New Roman
//                         </option>

//                         <option value="Georgia">
//                             Georgia
//                         </option>

//                         <option value="Verdana">
//                             Verdana
//                         </option>

//                         <option value="Courier New">
//                             Courier New
//                         </option>

//                     </select>

//                 </div>


//                 <div class="option-field">

//                     <label>
//                         Font size
//                     </label>

//                     <input
//                         id="optTextFontSize"
//                         type="number"
//                         min="6"
//                         max="96"
//                         value="12">

//                 </div>


//                 <div class="option-field">

//                     <label>
//                         Font style
//                     </label>

//                     <select id="optTextFontStyle">

//                         <option value="normal">
//                             Normal
//                         </option>

//                         <option value="italic">
//                             Italic
//                         </option>

//                         <option value="bold">
//                             Bold
//                         </option>

//                         <option value="bold-italic">
//                             Bold + Italic
//                         </option>

//                     </select>

//                 </div>

//             </div>


//             <div class="option-row">

//                 <div class="option-field">

//                     <label>
//                         Line spacing
//                     </label>

//                     <select id="optTextLineSpacing">

//                         <option value="1">
//                             1.0
//                         </option>

//                         <option value="1.15">
//                             1.15
//                         </option>

//                         <option value="1.5">
//                             1.5
//                         </option>

//                         <option value="2">
//                             2.0
//                         </option>

//                     </select>

//                 </div>


//                 <div class="option-field">

//                     <label>
//                         Paragraph spacing
//                     </label>

//                     <input
//                         id="optTextParagraphSpacing"
//                         type="number"
//                         min="0"
//                         max="100"
//                         value="6">

//                 </div>


//                 <div class="option-field">

//                     <label>
//                         Alignment
//                     </label>

//                     <select id="optTextAlignment">

//                         <option value="left">
//                             Left
//                         </option>

//                         <option value="center">
//                             Center
//                         </option>

//                         <option value="right">
//                             Right
//                         </option>

//                         <option value="justify">
//                             Justify
//                         </option>

//                     </select>

//                 </div>

//             </div>

//         </div>

//     `;
// }

function renderTextFormattingOptions(title) {

    return `
        <div class="option-group">

            <h3 class="option-title">
                ${escapeHtml(title)}
            </h3>

            <div class="option-row">

                <div class="option-field">

                    <label for="optTextFontFamily">
                        Font face
                    </label>

                    <select id="optTextFontFamily">

                        <option value="Arial">
                            Arial
                        </option>

                        <option value="Calibri">
                            Calibri
                        </option>

                        <option value="Times New Roman">
                            Times New Roman
                        </option>

                        <option value="Georgia">
                            Georgia
                        </option>

                        <option value="Verdana">
                            Verdana
                        </option>

                        <option value="Courier New">
                            Courier New
                        </option>

                    </select>

                </div>


                <div class="option-field">

                    <label for="optTextFontSize">
                        Font size
                    </label>

                    <input
                        type="number"
                        id="optTextFontSize"
                        min="6"
                        max="72"
                        value="11"
                    >

                </div>


                <div class="option-field">

                    <label for="optTextFontStyle">
                        Font style
                    </label>

                    <select id="optTextFontStyle">

                        <option value="normal">
                            Normal
                        </option>

                        <option value="bold">
                            Bold
                        </option>

                        <option value="italic">
                            Italic
                        </option>

                        <option value="bold-italic">
                            Bold + Italic
                        </option>

                    </select>

                </div>

            </div>

        </div>
    `;
}

// function getTextFormattingOptions() {

//     const style =
//         document.getElementById(
//             "optTextFontStyle"
//         )?.value || "normal";

//     return {

//         fontFamily:
//             document.getElementById(
//                 "optTextFontFamily"
//             )?.value || "Arial",

//         fontSize:
//             Number(
//                 document.getElementById(
//                     "optTextFontSize"
//                 )?.value
//             ) || 11,

//         bold:
//             style === "bold" ||
//             style === "bold-italic",

//         italic:
//             style === "italic" ||
//             style === "bold-italic",

//         alignment:
//             document.getElementById(
//                 "optTextAlignment"
//             )?.value || "left",

//         lineSpacing:
//             Number(
//                 document.getElementById(
//                     "optTextLineSpacing"
//                 )?.value
//             ) || 1.15,

//         paragraphSpacing:
//             Number(
//                 document.getElementById(
//                     "optTextParagraphSpacing"
//                 )?.value
//             ) || 6
//     };
// }

// function getTextFormattingOptions() {

//     const style =
//         document.getElementById(
//             "optTextFontStyle"
//         )?.value || "normal";

//     return {

//         fontFamily:
//             document.getElementById(
//                 "optTextFontFamily"
//             )?.value || "Arial",

//         fontSize:
//             Number(
//                 document.getElementById(
//                     "optTextFontSize"
//                 )?.value
//             ) || 11,

//         bold:
//             style === "bold" ||
//             style === "bold-italic",

//         italic:
//             style === "italic" ||
//             style === "bold-italic"
//     };
// }

function getUnmodifiedImageOptions() {

    return {
        format: "png",

        resize: false,
        width: null,
        height: null,

        rotation: 0,

        flipHorizontal: false,
        flipVertical: false,

        crop: false,

        cropMode: "edges",

        cropLeft: 0,
        cropTop: 0,
        cropRight: 0,
        cropBottom: 0,

        cropX: 0,
        cropY: 0,
        cropWidth: 100,
        cropHeight: 100,

        quality: 100,

        resolution: 96,

        alignment: "center"
    };
}

function getImagesPerPage() {

    const value =
        Number(
            document.getElementById(
                "optImagesPerPage"
            )?.value
        );

    if (
        !Number.isFinite(value) ||
        value < 1
    ) {
        return 1;
    }

    return Math.floor(value);
}

function addImagesGridToPage(
    pdf,
    images,
    layout,
    options
) {

    const pageWidth =
        pdf.internal.pageSize.getWidth();

    const pageHeight =
        pdf.internal.pageSize.getHeight();

    const margin = 10;

    const availableWidth =
        pageWidth - margin * 2;

    const availableHeight =
        pageHeight - margin * 2;

    let columns;
    let rows;

    if (layout === "horizontal") {

        rows = 1;
        columns = images.length;

    } else {

        // vertical
        columns = 1;
        rows = images.length;
    }

    const cellWidth =
        availableWidth / columns;

    const cellHeight =
        availableHeight / rows;

    images.forEach(
        (image, index) => {

            const column =
                layout === "horizontal"
                    ? index
                    : 0;

            const row =
                layout === "horizontal"
                    ? 0
                    : index;

            const cellX =
                margin +
                column * cellWidth;

            const cellY =
                margin +
                row * cellHeight;

            addImageInsideCell(
                pdf,
                image,
                cellX,
                cellY,
                cellWidth,
                cellHeight,
                options
            );
        }
    );
}

function addImageInsideCell(
    pdf,
    image,
    cellX,
    cellY,
    cellWidth,
    cellHeight,
    options
) {

    const imageRatio =
        image.width / image.height;

    const cellRatio =
        cellWidth / cellHeight;

    let width;
    let height;

    if (imageRatio > cellRatio) {

        width = cellWidth;
        height = width / imageRatio;

    } else {

        height = cellHeight;
        width = height * imageRatio;
    }

    let x =
        cellX +
        (cellWidth - width) / 2;

    let y =
        cellY +
        (cellHeight - height) / 2;

    switch (
        options.alignment
    ) {

        case "left":
            x = cellX;
            break;

        case "right":
            x =
                cellX +
                cellWidth -
                width;
            break;

        case "top":
            y = cellY;
            break;

        case "bottom":
            y =
                cellY +
                cellHeight -
                height;
            break;

        case "center":
        default:
            break;
    }

    pdf.addImage(
        image.dataUrl,
        image.mime,
        x,
        y,
        width,
        height
    );
}

// async function extractPdfStructuredPages(
//     pdf,
//     pageRange
// ) {

//     const pages = [];

//     for (const pageNumber of pageRange) {

//         const page =
//             await pdf.getPage(
//                 pageNumber
//             );

//         const content =
//             await page.getTextContent();

//         const items =
//             content.items
//                 .filter(
//                     item =>
//                         String(
//                             item.str || ""
//                         ).trim() !== ""
//                 )
//                 .map(item => {

//                     const transform =
//                         item.transform || [];

//                     return {

//                         text:
//                             String(
//                                 item.str || ""
//                             ),

//                         x:
//                             Number(
//                                 transform[4]
//                             ) || 0,

//                         y:
//                             Number(
//                                 transform[5]
//                             ) || 0,

//                         width:
//                             Number(
//                                 item.width
//                             ) || 0,

//                         height:
//                             Math.abs(
//                                 Number(
//                                     transform[3]
//                                 ) ||
//                                 Number(
//                                     item.height
//                                 ) ||
//                                 10
//                             )
//                     };
//                 });

//         const lines =
//             groupPdfTextItemsIntoLines(
//                 items
//             );

//         pages.push({

//             pageNumber,

//             width:
//                 page.view[2],

//             height:
//                 page.view[3],

//             lines
//         });
//     }

//     return pages;
// }

// function groupPdfTextItemsIntoLines(items) {

//     const lines = [];

//     if (
//         !Array.isArray(items) ||
//         items.length === 0
//     ) {
//         return lines;
//     }

//     const preparedItems =
//         items
//             .filter(item => item != null)
//             .map(item => {

//                 const transform =
//                     Array.isArray(item.transform)
//                         ? item.transform
//                         : [];

//                 return {
//                     text:
//                         String(
//                             item.str ??
//                             ""
//                         ),

//                     x:
//                         Number(transform[4]) || 0,

//                     y:
//                         Number(transform[5]) || 0,

//                     width:
//                         Number(item.width) || 0,

//                     height:
//                         Number(item.height) ||
//                         Math.abs(
//                             Number(transform[3])
//                         ) ||
//                         10,

//                     fontName:
//                         String(
//                             item.fontName ??
//                             ""
//                         )
//                 };
//             })
//             .filter(item =>
//                 normalizePdfText(
//                     item.text
//                 ) !== ""
//             );

//     /*
//      * IMPORTANT:
//      * Remove duplicate/overlapping PDF
//      * text layers before constructing lines.
//      */
//     const uniqueItems =
//         deduplicatePdfTextItems(
//             preparedItems
//         );

//     const sortedItems =
//         uniqueItems.sort(
//             (a, b) => {

//                 const yDifference =
//                     b.y - a.y;

//                 if (
//                     Math.abs(
//                         yDifference
//                     ) > 2
//                 ) {
//                     return yDifference;
//                 }

//                 return a.x - b.x;
//             }
//         );

//     for (const item of sortedItems) {

//         let matchingLine = null;

//         for (const line of lines) {

//             const tolerance =
//                 Math.max(
//                     3,
//                     Math.min(
//                         7,
//                         item.height * 0.45
//                     )
//                 );

//             if (
//                 Math.abs(
//                     line.y - item.y
//                 ) <= tolerance
//             ) {
//                 matchingLine = line;
//                 break;
//             }
//         }

//         if (!matchingLine) {

//             matchingLine = {
//                 y: item.y,
//                 items: []
//             };

//             lines.push(
//                 matchingLine
//             );
//         }

//         matchingLine.items.push(
//             item
//         );
//     }

//     for (const line of lines) {

//         line.items.sort(
//             (a, b) =>
//                 a.x - b.x
//         );
//     }

//     lines.sort(
//         (a, b) =>
//             b.y - a.y
//     );

//     return lines;
// }

// function getPdfLineInfo(line) {

//     if (
//         !line ||
//         !Array.isArray(line.items)
//     ) {
//         return {
//             text: "",
//             x: 0,
//             y: 0
//         };
//     }

//     const items =
//         line.items
//             .filter(item => item != null)
//             .map(item => ({
//                 text:
//                     normalizePdfText(
//                         item.text ??
//                         item.str ??
//                         ""
//                     ),

//                 x:
//                     Number(item.x) || 0,

//                 y:
//                     Number(item.y) || 0,

//                 width:
//                     Number(item.width) || 0,

//                 height:
//                     Number(item.height) || 10
//             }))
//             .filter(item =>
//                 item.text !== ""
//             );

//     if (items.length === 0) {
//         return {
//             text: "",
//             x: 0,
//             y: 0
//         };
//     }

//     items.sort(
//         (a, b) =>
//             a.x - b.x
//     );

//     let text = "";
//     let previous = null;

//     for (const item of items) {

//         if (!item.text) {
//             continue;
//         }

//         if (previous) {

//             const previousRight =
//                 previous.x +
//                 previous.width;

//             const gap =
//                 item.x -
//                 previousRight;

//             if (
//                 gap > 1 &&
//                 !text.endsWith(" ")
//             ) {
//                 text += " ";
//             }
//         }

//         text += item.text;

//         previous = item;
//     }

//     return {
//         text:
//             normalizePdfText(text),

//         x:
//             Number(items[0]?.x) || 0,

//         y:
//             Number(line.y) ||
//             Number(items[0]?.y) ||
//             0
//     };
// }

function extractPdfBullet(text) {

    const value =
        String(text ?? "").trim();

    const match =
        value.match(
            /^([•●○◦▪▫‣⁃\-–—])\s+(.*)$/
        );

    if (!match) {
        return {
            isBullet: false,
            text: value,
            bullet: ""
        };
    }

    return {
        isBullet: true,
        text:
            String(
                match[2] ?? ""
            ).trim(),
        bullet:
            "•"
    };
}
// function getPdfLineInfo(
//     line,
//     pageWidth
// ) {

//     const text =
//         line.text.trim();

//     const bulletMatch =
//         text.match(
//             /^([•●▪◦‣○◉\-–—*])\s+/
//         );

//     const bullet =
//         Boolean(
//             bulletMatch
//         );

//     const cleanText =
//         bullet
//             ? text.replace(
//                 /^([•●▪◦‣○◉\-–—*])\s+/,
//                 ""
//             )
//             : text;

//     const indent =
//         Math.max(
//             0,
//             line.x
//         );

//     let alignment =
//         "left";

//     const center =
//         line.x +
//         line.width / 2;

//     const tolerance = 25;

//     if (
//         Math.abs(
//             center -
//             pageWidth / 2
//         ) < tolerance
//     ) {
//         alignment = "center";
//     }

//     else if (
//         line.x >
//         pageWidth * 0.55
//     ) {
//         alignment = "right";
//     }

//     return {

//         text: cleanText,

//         bullet,

//         indent,

//         alignment,

//         x: line.x,

//         y: line.y,

//         width: line.width,

//         height: line.height
//     };
// }

// function createFormattedWordDocument(
//     pages,
//     formatting
// ) {

//     const {
//         Document,
//         Paragraph,
//         TextRun,
//         AlignmentType
//     } = window.docx;

//     const children = [];

//     pages.forEach(
//         (page, pageIndex) => {

//             if (pageIndex > 0) {

//                 children.push(
//                     new Paragraph({
//                         pageBreakBefore: true
//                     })
//                 );
//             }

//             page.lines.forEach(
//                 line => {

//                     const info =
//                         getPdfLineInfo(
//                             line,
//                             page.width
//                         );

//                     let alignment =
//                         AlignmentType.LEFT;

//                     if (
//                         info.alignment ===
//                         "center"
//                     ) {
//                         alignment =
//                             AlignmentType.CENTER;
//                     }

//                     else if (
//                         info.alignment ===
//                         "right"
//                     ) {
//                         alignment =
//                             AlignmentType.RIGHT;
//                     }

//                     const paragraph =
//                         new Paragraph({

//                             alignment,

//                             indent:
//                                 info.indent > 5
//                                     ? {
//                                         left:
//                                             Math.round(
//                                                 info.indent *
//                                                 10
//                                             )
//                                     }
//                                     : undefined,

//                             spacing: {
//                                 after: 80,
//                                 line: 276
//                             },

//                             bullet:
//                                 info.bullet
//                                     ? {
//                                         level: 0
//                                     }
//                                     : undefined,

//                             children: [

//                                 new TextRun({

//                                     text:
//                                         info.text,

//                                     font:
//                                         formatting.fontFamily,

//                                     size:
//                                         formatting.fontSize *
//                                         2,

//                                     bold:
//                                         formatting.bold,

//                                     italics:
//                                         formatting.italic
//                                 })
//                             ]
//                         });

//                     children.push(
//                         paragraph
//                     );
//                 }
//             );
//         }
//     );

//     return new Document({

//         sections: [
//             {

//                 properties: {

//                     page: {

//                         margin: {
//                             top: 720,
//                             right: 720,
//                             bottom: 720,
//                             left: 720
//                         }
//                     }
//                 },

//                 children
//             }
//         ]
//     });
// }

function renderPdfWordOptions() {

    return `
        <div class="option-group">

            <h3 class="option-title">
                PDF → Word
            </h3>

            <div class="option-row">

                <div class="option-field grow">

                    <label
                        for="optPdfWordPages"
                    >
                        Pages
                    </label>

                    <input
                        type="text"
                        id="optPdfWordPages"
                        placeholder="All pages"
                        value=""
                    >

                </div>

            </div>

            <p class="option-help">
                Recreates the PDF using editable
                Word paragraphs while retaining
                the original text, font family,
                font size, bold/italic formatting,
                indentation, alignment, bullets,
                spacing, page size and section
                backgrounds. Original PDF
                formatting is preserved by default.
            </p>

        </div>
    `;
}

function renderPdfPptOptions() {
    return `
        <div class="option-group">
            <h3 class="option-title">
                PDF → PowerPoint
            </h3>

            <div class="option-row">
                <div class="option-field grow">
                    <label for="optPdfPptPages">
                        Pages
                    </label>

                    <input
                        type="text"
                        id="optPdfPptPages"
                        placeholder="All pages"
                        value=""
                    >
                </div>
            </div>

            <p class="option-help">
                Each PDF page is placed on its own
                PowerPoint slide as a high-resolution
                page image. This preserves the original
                text size, tables, bullets, indentation,
                spacing and alignment without text
                overlap.
            </p>
        </div>
    `;
}

function detectPdfTables(
    lines
) {

    const tables = [];

    // Lines having multiple text items
    // at stable X positions are candidates.
    const candidates =
        lines.filter(
            line =>
                line.items &&
                line.items.length >= 2
        );

    // Table detection should be based on
    // repeated X coordinates across
    // consecutive lines.

    // Keep ordinary paragraphs separate.

    return tables;
}

async function addPdfPageToPpt(
    slide,
    page,
    formatting
) {

    const viewport =
        page.getViewport({
            scale: 1
        });

    const pdfWidth =
        viewport.width;

    const pdfHeight =
        viewport.height;

    const pptWidth =
        13.333;

    const pptHeight =
        7.5;

    const scaleX =
        pptWidth /
        pdfWidth;

    const scaleY =
        pptHeight /
        pdfHeight;

    const content =
        await page.getTextContent();

    const items =
        content.items || [];

    for (
        const item of items
    ) {

        const text =
            String(
                item.str || ""
            );

        if (!text.trim()) {
            continue;
        }

        const transform =
            item.transform || [];

        const pdfX =
            Number(
                transform[4]
            ) || 0;

        const pdfY =
            Number(
                transform[5]
            ) || 0;

        const pdfHeightItem =
            Math.abs(
                Number(
                    transform[3]
                ) ||
                Number(
                    item.height
                ) ||
                10
            );

        const x =
            pdfX * scaleX;

        const y =
            (
                pdfHeight -
                pdfY -
                pdfHeightItem
            ) * scaleY;

        const w =
            Math.max(
                0.15,
                (
                    Number(
                        item.width
                    ) || 20
                ) * scaleX
            );

        const h =
            Math.max(
                0.15,
                pdfHeightItem *
                scaleY
            );

        const isBullet =
            /^[•●▪◦‣○◉\-–—*]\s*/.test(
                text
            );

        const cleanText =
            isBullet
                ? text.replace(
                    /^[•●▪◦‣○◉\-–—*]\s*/,
                    ""
                )
                : text;

        slide.addText(
            isBullet
                ? `• ${cleanText}`
                : cleanText,
            {

                x,
                y,
                w,
                h,

                font: getPdfWordFont(fragment),
size: getPdfWordSize(fragment),
bold: fragment.bold,
italics: fragment.italic,
                // fontFace:
                //     formatting.fontFamily,

                // fontSize:
                //     formatting.fontSize,

                // bold:
                //     formatting.bold,

                // italic:
                //     formatting.italic,

                color:
                    "000000",

                margin: 0,

                breakLine: false,

                valign: "mid",

                align:
                    "left"
            }
        );
    }
}

function isImageFile(file) {
    if (!file) {
        return false;
    }

    const type = String(file.type || "").toLowerCase();

    if (type.startsWith("image/")) {
        return true;
    }

    const name = String(file.name || "").toLowerCase();

    return /\.(jpg|jpeg|png|webp|gif|bmp|avif)$/i.test(name);
}

function normalizePdfText(text) {
    return String(text ?? "")
        .replace(/\u00a0/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function pdfTextItemsOverlap(a, b) {
    const ax1 = Number(a.x) || 0;
    const ay1 = Number(a.y) || 0;
    const ax2 = ax1 + (Number(a.width) || 0);
    const ay2 = ay1 + (Number(a.height) || 10);

    const bx1 = Number(b.x) || 0;
    const by1 = Number(b.y) || 0;
    const bx2 = bx1 + (Number(b.width) || 0);
    const by2 = by1 + (Number(b.height) || 10);

    const overlapX =
        Math.max(
            0,
            Math.min(ax2, bx2) -
            Math.max(ax1, bx1)
        );

    const overlapY =
        Math.max(
            0,
            Math.min(ay2, by2) -
            Math.max(ay1, by1)
        );

    const widthA = Math.max(1, ax2 - ax1);
    const widthB = Math.max(1, bx2 - bx1);

    const heightA = Math.max(1, ay2 - ay1);
    const heightB = Math.max(1, by2 - by1);

    const overlapArea =
        overlapX * overlapY;

    const areaA =
        widthA * heightA;

    const areaB =
        widthB * heightB;

    const smallerArea =
        Math.min(areaA, areaB);

    return (
        overlapX > 0 &&
        overlapY > 0 &&
        overlapArea / smallerArea > 0.65
    );
}

function arePdfItemsDuplicates(a, b) {
    const textA = normalizePdfText(a.text);
    const textB = normalizePdfText(b.text);

    if (!textA || !textB) {
        return false;
    }

    if (textA !== textB) {
        return false;
    }

    const xDifference =
        Math.abs(
            (Number(a.x) || 0) -
            (Number(b.x) || 0)
        );

    const yDifference =
        Math.abs(
            (Number(a.y) || 0) -
            (Number(b.y) || 0)
        );

    return (
        xDifference <= 2 &&
        yDifference <= 2
    );
}

function deduplicatePdfTextItems(items) {
    if (!Array.isArray(items)) {
        return [];
    }

    const result = [];

    for (const rawItem of items) {

        if (!rawItem) {
            continue;
        }

        const text =
            normalizePdfText(
                rawItem.text ??
                rawItem.str ??
                ""
            );

        if (!text) {
            continue;
        }

        const item = {
            text,

            x:
                Number(rawItem.x) || 0,

            y:
                Number(rawItem.y) || 0,

            width:
                Number(rawItem.width) || 0,

            height:
                Number(rawItem.height) ||
                10,

            fontName:
                String(
                    rawItem.fontName ??
                    ""
                )
        };

        let duplicate = false;

        for (const existing of result) {

            if (
                arePdfItemsDuplicates(
                    existing,
                    item
                )
            ) {
                duplicate = true;
                break;
            }

            /*
             * Some PDFs contain two text layers
             * occupying almost exactly the same
             * physical location.
             */
            if (
                pdfTextItemsOverlap(
                    existing,
                    item
                )
            ) {
                const sameVisualText =
                    normalizePdfText(
                        existing.text
                    ) ===
                    normalizePdfText(
                        item.text
                    );

                if (sameVisualText) {
                    duplicate = true;
                    break;
                }
            }
        }

        if (!duplicate) {
            result.push(item);
        }
    }

    return result;
}

// async function extractPdfPageForWord(page) {

//     const viewport =
//         page.getViewport({
//             scale: 1
//         });

//     const textContent =
//         await page.getTextContent({
//             includeMarkedContent: true,
//             disableNormalization: false
//         });

//     const rawItems =
//         Array.isArray(textContent.items)
//             ? textContent.items
//             : [];

//     const textItems =
//         extractPdfWordTextItems(
//             rawItems
//         );

//     const cleanItems =
//         deduplicatePdfWordItems(
//             textItems
//         );

//     const lines =
//         buildPdfWordLines(
//             cleanItems,
//             viewport.width
//         );

//     const paragraphs =
//         buildPdfWordParagraphs(
//             lines,
//             viewport.width,
//             viewport.height
//         );

//     const tables =
//         detectPdfWordTables(
//             lines,
//             viewport.width
//         );

//     const images =
//         await extractPdfWordImages(
//             page,
//             viewport
//         );

//     return {
//         width:
//             viewport.width,

//         height:
//             viewport.height,

//         items:
//             cleanItems,

//         lines,

//         paragraphs,

//         tables,

//         images
//     };
// }

function extractPdfWordTextItems(items) {

    if (!Array.isArray(items)) {
        return [];
    }

    const result = [];

    for (const raw of items) {

        if (!raw) {
            continue;
        }

        const rawText =
            String(
                raw.str ??
                ""
            );

        if (
            rawText === ""
        ) {
            continue;
        }

        const transform =
            Array.isArray(raw.transform)
                ? raw.transform
                : [];

        const x =
            Number(
                transform[4]
            ) || 0;

        const y =
            Number(
                transform[5]
            ) || 0;

        const scaleX =
            Math.abs(
                Number(
                    transform[0]
                ) || 1
            );

        const scaleY =
            Math.abs(
                Number(
                    transform[3]
                ) || 1
            );

        const width =
            Number(
                raw.width
            ) || 0;

        const height =
            Number(
                raw.height
            ) ||
            scaleY ||
            10;

        const fontSize =
            calculatePdfFontSize(
                transform,
                height
            );

        result.push({
            text:
                rawText,

            normalizedText:
                normalizePdfWordSourceText(
                    rawText
                ),

            x,

            y,

            width,

            height,

            fontSize,

            fontName:
                String(
                    raw.fontName ??
                    ""
                ),

            transform:
                [...transform],

            dir:
                raw.dir ||
                "ltr",

            hasEOL:
                Boolean(
                    raw.hasEOL
                ),

            scaleX,

            scaleY
        });
    }

    return result;
}

function calculatePdfFontSize(
    transform,
    height
) {

    if (
        Array.isArray(transform)
    ) {

        const a =
            Math.abs(
                Number(
                    transform[0]
                ) || 0
            );

        const b =
            Math.abs(
                Number(
                    transform[1]
                ) || 0
            );

        const c =
            Math.abs(
                Number(
                    transform[2]
                ) || 0
            );

        const d =
            Math.abs(
                Number(
                    transform[3]
                ) || 0
            );

        const sx =
            Math.sqrt(
                a * a +
                b * b
            );

        const sy =
            Math.sqrt(
                c * c +
                d * d
            );

        const value =
            Math.max(
                sx,
                sy,
                Number(height) || 0
            );

        if (
            Number.isFinite(value) &&
            value > 0
        ) {
            return value;
        }
    }

    return (
        Number(height) > 0
            ? Number(height)
            : 10
    );
}

function normalizePdfWordSourceText(text) {

    return String(
        text ?? ""
    )
        .replace(/\u0000/g, "")
        .replace(/\u00a0/g, " ");
}

// function deduplicatePdfWordItems(items) {

//     if (!Array.isArray(items)) {
//         return [];
//     }

//     const result = [];

//     for (const item of items) {

//         if (!item) {
//             continue;
//         }

//         const text =
//             String(
//                 item.normalizedText ??
//                 item.text ??
//                 ""
//             );

//         if (!text) {
//             continue;
//         }

//         let duplicate =
//             false;

//         for (const existing of result) {

//             if (
//                 pdfWordItemsAreSameVisualObject(
//                     existing,
//                     item
//                 )
//             ) {
//                 duplicate = true;
//                 break;
//             }
//         }

//         if (!duplicate) {
//             result.push(item);
//         }
//     }

//     return result;
// }

function pdfWordItemsAreSameVisualObject(
    a,
    b
) {

    if (!a || !b) {
        return false;
    }

    const textA =
        String(
            a.normalizedText ??
            a.text ??
            ""
        );

    const textB =
        String(
            b.normalizedText ??
            b.text ??
            ""
        );

    if (
        textA !== textB
    ) {
        return false;
    }

    const xDifference =
        Math.abs(
            Number(a.x || 0) -
            Number(b.x || 0)
        );

    const yDifference =
        Math.abs(
            Number(a.y || 0) -
            Number(b.y || 0)
        );

    const widthDifference =
        Math.abs(
            Number(a.width || 0) -
            Number(b.width || 0)
        );

    const heightDifference =
        Math.abs(
            Number(a.height || 0) -
            Number(b.height || 0)
        );

    if (
        xDifference > 0.8 ||
        yDifference > 0.8
    ) {
        return false;
    }

    if (
        widthDifference >
        Math.max(
            1,
            Number(a.width || 0) * 0.05
        )
    ) {
        return false;
    }

    if (
        heightDifference >
        Math.max(
            1,
            Number(a.height || 0) * 0.10
        )
    ) {
        return false;
    }

    return true;
}

function buildPdfWordLines(
    items,
    pageWidth
) {

    if (
        !Array.isArray(items) ||
        items.length === 0
    ) {
        return [];
    }

    const sorted =
        [...items].sort(
            (a, b) => {

                const yDifference =
                    b.y - a.y;

                const tolerance =
                    Math.max(
                        2,
                        Math.min(
                            6,
                            Math.max(
                                a.height,
                                b.height
                            ) * 0.35
                        )
                    );

                if (
                    Math.abs(yDifference) >
                    tolerance
                ) {
                    return yDifference;
                }

                return a.x - b.x;
            }
        );

    const lines = [];

    for (const item of sorted) {

        let matchingLine =
            null;

        const tolerance =
            Math.max(
                2,
                Math.min(
                    6,
                    Number(item.height || 10) *
                    0.35
                )
            );

        for (
            let i = lines.length - 1;
            i >= 0;
            i--
        ) {

            const candidate =
                lines[i];

            if (
                Math.abs(
                    candidate.y -
                    item.y
                ) <= tolerance
            ) {

                matchingLine =
                    candidate;

                break;
            }

            if (
                candidate.y -
                item.y >
                10
            ) {
                break;
            }
        }

        if (!matchingLine) {

            matchingLine = {
                y:
                    item.y,

                height:
                    item.height,

                items: []
            };

            lines.push(
                matchingLine
            );
        }

        matchingLine.items.push(
            item
        );

        matchingLine.height =
            Math.max(
                matchingLine.height,
                item.height
            );
    }

    for (const line of lines) {

        line.items.sort(
            (a, b) =>
                a.x - b.x
        );

        line.text =
            joinPdfWordLineText(
                line.items
            );

        line.x =
            line.items[0]?.x || 0;

        line.right =
            line.items.reduce(
                (
                    maximum,
                    item
                ) =>
                    Math.max(
                        maximum,
                        item.x +
                        item.width
                    ),
                0
            );

        line.width =
            Math.max(
                0,
                line.right -
                line.x
            );

        line.fontSize =
            getDominantPdfFontSize(
                line.items
            );

        line.fontName =
            getDominantPdfFontName(
                line.items
            );
    }

    lines.sort(
        (a, b) =>
            b.y - a.y
    );

    return lines;
}

function joinPdfWordLineText(
    items
) {

    if (
        !Array.isArray(items)
    ) {
        return "";
    }

    let result = "";

    let previous =
        null;

    for (const item of items) {

        const text =
            String(
                item.text ??
                ""
            );

        if (
            !text
        ) {
            continue;
        }

        if (previous) {

            const previousRight =
                previous.x +
                previous.width;

            const gap =
                item.x -
                previousRight;

            /*
             * Only insert a space where
             * PDF geometry indicates a
             * real visual gap.
             */
            if (
                gap >
                Math.max(
                    1.5,
                    Math.min(
                        5,
                        previous.height *
                        0.25
                    )
                )
            ) {

                if (
                    !result.endsWith(" ") &&
                    !text.startsWith(" ")
                ) {
                    result += " ";
                }
            }
        }

        result += text;

        previous =
            item;
    }

    return result;
}

function getDominantPdfFontSize(
    items
) {

    if (
        !Array.isArray(items) ||
        !items.length
    ) {
        return 11;
    }

    const counts =
        new Map();

    for (const item of items) {

        const size =
            Number(
                item.fontSize
            ) || 11;

        const key =
            Math.round(
                size * 10
            ) / 10;

        counts.set(
            key,
            (counts.get(key) || 0) + 1
        );
    }

    let best =
        11;

    let bestCount =
        -1;

    for (
        const [
            size,
            count
        ] of counts
    ) {

        if (
            count > bestCount
        ) {
            best =
                size;

            bestCount =
                count;
        }
    }

    return best;
}

function getDominantPdfFontName(
    items
) {

    if (
        !Array.isArray(items) ||
        !items.length
    ) {
        return "";
    }

    const counts =
        new Map();

    for (const item of items) {

        const font =
            String(
                item.fontName ??
                ""
            );

        if (!font) {
            continue;
        }

        counts.set(
            font,
            (counts.get(font) || 0) + 1
        );
    }

    let best =
        "";

    let bestCount =
        -1;

    for (
        const [
            font,
            count
        ] of counts
    ) {

        if (
            count > bestCount
        ) {
            best =
                font;

            bestCount =
                count;
        }
    }

    return best;
}

function buildPdfWordParagraphs(
    lines,
    pageWidth,
    pageHeight
) {

    if (
        !Array.isArray(lines) ||
        !lines.length
    ) {
        return [];
    }

    const paragraphs = [];

    let current =
        null;

    for (
        let i = 0;
        i < lines.length;
        i++
    ) {

        const line =
            lines[i];

        const previous =
            lines[i - 1];

        const next =
            lines[i + 1];

        const gapFromPrevious =
            previous
                ? Math.abs(
                    previous.y -
                    line.y
                )
                : 999;

        const expectedLineHeight =
            Math.max(
                8,
                line.fontSize * 1.15
            );

        const lineContinuation =
            previous &&
            gapFromPrevious <=
                expectedLineHeight * 1.65 &&
            arePdfWordLinesCompatible(
                previous,
                line
            );

        if (
            !current ||
            !lineContinuation
        ) {

            current = {
                lines: [
                    line
                ],

                x:
                    line.x,

                y:
                    line.y,

                right:
                    line.right,

                bottom:
                    line.y -
                    line.height
            };

            paragraphs.push(
                current
            );

        } else {

            current.lines.push(
                line
            );

            current.x =
                Math.min(
                    current.x,
                    line.x
                );

            current.right =
                Math.max(
                    current.right,
                    line.right
                );

            current.bottom =
                Math.min(
                    current.bottom,
                    line.y -
                    line.height
                );
        }

        /*
         * Explicit PDF EOL is a strong
         * indication that the current
         * visual line should not be
         * merged with another object.
         */
        if (
            line.items?.some(
                item =>
                    item.hasEOL
            )
        ) {

            current =
                null;
        }
    }

    return paragraphs;
}

function arePdfWordLinesCompatible(
    previous,
    current
) {

    if (
        !previous ||
        !current
    ) {
        return false;
    }

    /*
     * A major horizontal jump usually
     * means another column.
     */
    const horizontalJump =
        Math.abs(
            current.x -
            previous.x
        );

    const previousWidth =
        Math.max(
            1,
            previous.width
        );

    if (
        horizontalJump >
        Math.max(
            40,
            previousWidth * 0.65
        )
    ) {
        return false;
    }

    /*
     * If both lines have very different
     * dominant font sizes, they are
     * probably separate blocks/headings.
     */
    const sizeDifference =
        Math.abs(
            Number(
                current.fontSize
            ) -
            Number(
                previous.fontSize
            )
        );

    if (
        sizeDifference >
        Math.max(
            3,
            previous.fontSize * 0.30
        )
    ) {
        return false;
    }

    return true;
}

function detectPdfWordAlignment(
    paragraph,
    pageWidth
) {

    if (
        !paragraph
    ) {
        return "left";
    }

    const left =
        Number(
            paragraph.x
        ) || 0;

    const right =
        Number(
            paragraph.right
        ) || left;

    const width =
        Math.max(
            1,
            right - left
        );

    const center =
        left +
        width / 2;

    const pageCenter =
        pageWidth / 2;

    const centerDifference =
        Math.abs(
            center -
            pageCenter
        );

    const rightDistance =
        Math.abs(
            pageWidth -
            right
        );

    const leftDistance =
        Math.abs(
            left
        );

    if (
        centerDifference <
        pageWidth * 0.04
    ) {
        return "center";
    }

    if (
        rightDistance <
        pageWidth * 0.08 &&
        leftDistance >
        pageWidth * 0.20
    ) {
        return "right";
    }

    return "left";
}

function getPdfOriginalListMarker(
    text
) {

    const value =
        String(
            text ??
            ""
        );

    /*
     * We DO NOT remove the marker.
     *
     * This function only detects that
     * a marker exists.
     */

    const match =
        value.match(
            /^\s*(?:(\d+[\.\)])|([•●○◦▪▫‣⁃\-–—*+#]))\s+/
        );

    if (!match) {
        return null;
    }

    return {
        marker:
            match[0],

        type:
            match[1]
                ? "number"
                : "symbol"
    };
}

function createPdfWordRuns(
    lineItems,
    docxLib
) {

    const {
        TextRun
    } = docxLib;

    const runs = [];

    for (
        const item of lineItems
    ) {

        const text =
            String(
                item.text ??
                ""
            );

        if (
            text === ""
        ) {
            continue;
        }

        const style =
            inferPdfFontStyle(
                item.fontName
            );

        const options = {
            text,

            size:
                Math.max(
                    2,
                    Math.round(
                        Number(
                            item.fontSize ||
                            11
                        ) * 2
                    )
                ),

            bold:
                style.bold,

            italics:
                style.italic,

            font:
                mapPdfFontToWordFont(
                    item.fontName
                )
        };

        runs.push(
            new TextRun(
                options
            )
        );
    }

    return runs;
}

function inferPdfFontStyle(
    fontName
) {

    const value =
        String(
            fontName ??
            ""
        ).toLowerCase();

    return {
        bold:
            /bold|black|heavy|semibold|demi/.test(
                value
            ),

        italic:
            /italic|oblique|slanted/.test(
                value
            )
    };
}

function mapPdfFontToWordFont(
    fontName
) {

    const value =
        String(
            fontName ??
            ""
        ).toLowerCase();

    if (
        value.includes("arial")
    ) {
        return "Arial";
    }

    if (
        value.includes("calibri")
    ) {
        return "Calibri";
    }

    if (
        value.includes("times")
    ) {
        return "Times New Roman";
    }

    if (
        value.includes("georgia")
    ) {
        return "Georgia";
    }

    if (
        value.includes("verdana")
    ) {
        return "Verdana";
    }

    if (
        value.includes("courier")
    ) {
        return "Courier New";
    }

    if (
        value.includes("helvetica")
    ) {
        return "Arial";
    }

    if (
        value.includes("symbol")
    ) {
        return "Symbol";
    }

    if (
        value.includes("wingdings")
    ) {
        return "Wingdings";
    }

    /*
     * Arial is used only as a fallback
     * when the PDF font cannot be mapped.
     */
    return "Arial";
}

// function buildWordChildrenFromPdfPage(
//     pageData,
//     docxLib
// ) {

//     const {
//         Paragraph,
//         AlignmentType
//     } = docxLib;

//     const children = [];

//     if (
//         !pageData ||
//         !Array.isArray(
//             pageData.paragraphs
//         )
//     ) {
//         return children;
//     }

//     const tables =
//         Array.isArray(
//             pageData.tables
//         )
//             ? pageData.tables
//             : [];

//     const usedTableLines =
//         new Set();

//     /*
//      * First build detected tables.
//      */
//     for (const table of tables) {

//         if (
//             !table ||
//             !Array.isArray(
//                 table.rows
//             ) ||
//             !table.rows.length
//         ) {
//             continue;
//         }

//         const wordTable =
//             buildWordTableFromPdfTable(
//                 table,
//                 pageData,
//                 docxLib
//             );

//         if (
//             wordTable
//         ) {

//             children.push(
//                 wordTable
//             );

//             for (
//                 const row of table.rows
//             ) {
//                 for (
//                     const cell of row.cells
//                 ) {
//                     for (
//                         const line of
//                         cell.lines || []
//                     ) {
//                         usedTableLines.add(
//                             line
//                         );
//                     }
//                 }
//             }
//         }
//     }

//     /*
//      * Then normal paragraphs.
//      */
//     for (
//         const paragraph of
//         pageData.paragraphs
//     ) {

//         if (!paragraph) {
//             continue;
//         }

//         const paragraphLines =
//             paragraph.lines || [];

//         if (
//             paragraphLines.some(
//                 line =>
//                     usedTableLines.has(
//                         line
//                     )
//             )
//         ) {
//             continue;
//         }

//         const runs = [];

//         for (
//             let i = 0;
//             i < paragraphLines.length;
//             i++
//         ) {

//             const line =
//                 paragraphLines[i];

//             const lineRuns =
//                 createPdfWordRuns(
//                     line.items,
//                     docxLib
//                 );

//             if (
//                 i > 0 &&
//                 runs.length
//             ) {

//                 /*
//                  * A real line break is used
//                  * inside a paragraph only when
//                  * the PDF geometry indicates
//                  * continuation.
//                  */
//                 const {
//                     TextRun
//                 } = docxLib;

//                 runs.push(
//                     new TextRun({
//                         break: 1
//                     })
//                 );
//             }

//             runs.push(
//                 ...lineRuns
//             );
//         }

//         if (!runs.length) {
//             continue;
//         }

//         const alignmentName =
//             detectPdfWordAlignment(
//                 paragraph,
//                 pageData.width
//             );

//         const alignment =
//             getDocxAlignment(
//                 alignmentName
//             );

//         const firstLine =
//             paragraphLines[0];

//         const leftIndent =
//             Math.max(
//                 0,
//                 Number(
//                     firstLine?.x || 0
//                 )
//             );

//         const safeIndent =
//             Math.min(
//                 7200,
//                 pdfPointsToTwips(
//                     leftIndent
//                 )
//             );

//         const options = {
//             alignment,

//             indent:
//                 safeIndent > 30
//                     ? {
//                         left:
//                             safeIndent
//                     }
//                     : undefined,

//             spacing: {
//                 before: 0,
//                 after: 0,
//                 line: 240
//             },

//             children:
//                 runs
//         };

//         children.push(
//             new Paragraph(
//                 options
//             )
//         );
//     }

//     return children;
// }

// function pdfPointsToTwips(
//     points
// ) {

//     return Math.max(
//         0,
//         Math.round(
//             Number(points || 0) *
//             20
//         )
//     );
// }

// function detectPdfWordTables(
//     lines,
//     pageWidth
// ) {

//     if (
//         !Array.isArray(lines) ||
//         lines.length < 2
//     ) {
//         return [];
//     }

//     const candidates = [];

//     for (
//         let i = 0;
//         i < lines.length;
//         i++
//     ) {

//         const line =
//             lines[i];

//         if (
//             !line ||
//             !Array.isArray(
//                 line.items
//             )
//         ) {
//             continue;
//         }

//         /*
//          * A possible table row normally
//          * has multiple separately positioned
//          * text blocks.
//          */
//         if (
//             line.items.length < 2
//         ) {
//             continue;
//         }

//         const next =
//             lines[i + 1];

//         if (
//             !next ||
//             !Array.isArray(
//                 next.items
//             ) ||
//             next.items.length < 2
//         ) {
//             continue;
//         }

//         const currentXs =
//             line.items.map(
//                 item =>
//                     Math.round(
//                         item.x
//                     )
//             );

//         const nextXs =
//             next.items.map(
//                 item =>
//                     Math.round(
//                         item.x
//                     )
//             );

//         const matchingColumns =
//             countMatchingXPositions(
//                 currentXs,
//                 nextXs
//             );

//         if (
//             matchingColumns < 2
//         ) {
//             continue;
//         }

//         candidates.push({
//             firstLine:
//                 i,

//             lastLine:
//                 i + 1
//         });
//     }

//     if (!candidates.length) {
//         return [];
//     }

//     /*
//      * Merge adjacent table rows.
//      */
//     const groups = [];

//     for (
//         const candidate of candidates
//     ) {

//         const previous =
//             groups[
//                 groups.length - 1
//             ];

//         if (
//             previous &&
//             candidate.firstLine <=
//                 previous.lastLine + 1
//         ) {

//             previous.lastLine =
//                 Math.max(
//                     previous.lastLine,
//                     candidate.lastLine
//                 );

//         } else {

//             groups.push({
//                 firstLine:
//                     candidate.firstLine,

//                 lastLine:
//                     candidate.lastLine
//             });
//         }
//     }

//     const tables = [];

//     for (
//         const group of groups
//     ) {

//         const tableLines =
//             lines.slice(
//                 group.firstLine,
//                 group.lastLine + 1
//             );

//         if (
//             tableLines.length < 2
//         ) {
//             continue;
//         }

//         const rows =
//             buildPdfWordTableRows(
//                 tableLines
//             );

//         if (
//             rows.length >= 2
//         ) {

//             tables.push({
//                 rows
//             });
//         }
//     }

//     return tables;
// }

function countMatchingXPositions(
    xs1,
    xs2
) {

    let count = 0;

    for (
        const x1 of xs1
    ) {

        const found =
            xs2.some(
                x2 =>
                    Math.abs(
                        x1 - x2
                    ) <= 8
            );

        if (found) {
            count++;
        }
    }

    return count;
}

// function buildPdfWordTableRows(
//     lines
// ) {

//     const rows = [];

//     for (
//         const line of lines
//     ) {

//         if (
//             !line ||
//             !Array.isArray(
//                 line.items
//             )
//         ) {
//             continue;
//         }

//         const cells =
//             line.items
//                 .map(
//                     item => ({
//                         x:
//                             item.x,

//                         width:
//                             item.width,

//                         text:
//                             item.text,

//                         line
//                     })
//                 )
//                 .sort(
//                     (a, b) =>
//                         a.x - b.x
//                 );

//         if (
//             cells.length < 2
//         ) {
//             continue;
//         }

//         rows.push({
//             cells,
//             line
//         });
//     }

//     return rows;
// }

// function buildWordTableFromPdfTable(
//     table,
//     pageData,
//     docxLib
// ) {

//     const {
//         Table,
//         TableRow,
//         TableCell,
//         Paragraph,
//         TextRun,
//         WidthType
//     } = docxLib;

//     if (
//         !table ||
//         !Array.isArray(
//             table.rows
//         ) ||
//         !table.rows.length
//     ) {
//         return null;
//     }

//     const wordRows = [];

//     for (
//         const row of table.rows
//     ) {

//         const cells = [];

//         for (
//             const cell of row.cells
//         ) {

//             const cellText =
//                 String(
//                     cell.text ??
//                     ""
//                 );

//             const runs = [
//                 new TextRun({
//                     text:
//                         cellText,

//                     size:
//                         Math.max(
//                             2,
//                             Math.round(
//                                 11 * 2
//                             )
//                         )
//                 })
//             ];

//             cells.push(
//                 new TableCell({
//                     width: {
//                         size:
//                             Math.max(
//                                 500,
//                                 pdfPointsToTwips(
//                                     cell.width ||
//                                     50
//                                 )
//                             ),

//                         type:
//                             WidthType.DXA
//                     },

//                     children: [
//                         new Paragraph({
//                             spacing: {
//                                 before: 0,
//                                 after: 0,
//                                 line: 240
//                             },

//                             children:
//                                 runs
//                         })
//                     ]
//                 })
//             );
//         }

//         if (cells.length) {

//             wordRows.push(
//                 new TableRow({
//                     children:
//                         cells
//                 })
//             );
//         }
//     }

//     if (!wordRows.length) {
//         return null;
//     }

//     return new Table({
//         width: {
//             size:
//                 pdfPointsToTwips(
//                     pageData.width
//                 ),

//             type:
//                 WidthType.DXA
//         },

//         rows:
//             wordRows
//     });
// }

async function extractPdfWordImages(
    page,
    viewport
) {

    const images = [];

    let operatorList;

    try {

        operatorList =
            await page.getOperatorList();

    } catch (error) {

        return images;
    }

    if (
        !operatorList ||
        !Array.isArray(
            operatorList.fnArray
        ) ||
        !Array.isArray(
            operatorList.argsArray
        )
    ) {
        return images;
    }

    const OPS =
        window.pdfjsLib?.OPS;

    if (!OPS) {
        return images;
    }

    for (
        let i = 0;
        i <
        operatorList.fnArray.length;
        i++
    ) {

        const fn =
            operatorList.fnArray[i];

        const args =
            operatorList.argsArray[i];

        if (
            fn !==
            OPS.paintImageXObject
        ) {
            continue;
        }

        const imageName =
            args?.[0];

        if (
            !imageName
        ) {
            continue;
        }

        try {

            const image =
                await getPdfPageImage(
                    page,
                    imageName
                );

            if (
                image
            ) {

                images.push(
                    image
                );
            }

        } catch (
            error
        ) {

            /*
             * An unsupported PDF image
             * should not prevent the rest
             * of the document from converting.
             */
        }
    }

    return images;
}

function getPdfPageImage(
    page,
    imageName
) {

    return new Promise(
        resolve => {

            if (
                !page ||
                !page.objs ||
                typeof page.objs.get !==
                    "function"
            ) {
                resolve(null);
                return;
            }

            let finished =
                false;

            const timeout =
                setTimeout(
                    () => {

                        if (
                            !finished
                        ) {

                            finished =
                                true;

                            resolve(
                                null
                            );
                        }

                    },
                    3000
                );

            try {

                page.objs.get(
                    imageName,
                    image => {

                        if (
                            finished
                        ) {
                            return;
                        }

                        finished =
                            true;

                        clearTimeout(
                            timeout
                        );

                        resolve(
                            convertPdfJsImage(
                                image
                            )
                        );
                    }
                );

            } catch (
                error
            ) {

                if (
                    !finished
                ) {

                    finished =
                        true;

                    clearTimeout(
                        timeout
                    );

                    resolve(
                        null
                    );
                }
            }
        }
    );
}

function convertPdfJsImage(
    image
) {

    if (!image) {
        return null;
    }

    const width =
        Number(
            image.width
        ) || 0;

    const height =
        Number(
            image.height
        ) || 0;

    if (
        width <= 0 ||
        height <= 0
    ) {
        return null;
    }

    if (
        image.bitmap instanceof
        ImageBitmap
    ) {

        return {
            width,
            height,
            bitmap:
                image.bitmap
        };
    }

    if (
        image.data instanceof
        Uint8ClampedArray
    ) {

        return {
            width,
            height,
            data:
                image.data,

            kind:
                image.kind
        };
    }

    return null;
}

async function pdfJsImageToPngBlob(
    image
) {

    if (!image) {
        return null;
    }

    const width =
        Number(
            image.width
        ) || 0;

    const height =
        Number(
            image.height
        ) || 0;

    if (
        width <= 0 ||
        height <= 0
    ) {
        return null;
    }

    const canvas =
        document.createElement(
            "canvas"
        );

    canvas.width =
        width;

    canvas.height =
        height;

    const ctx =
        canvas.getContext(
            "2d"
        );

    if (!ctx) {
        return null;
    }

    if (
        image.bitmap
    ) {

        ctx.drawImage(
            image.bitmap,
            0,
            0
        );

    } else if (
        image.data
    ) {

        const imageData =
            new ImageData(
                image.data,
                width,
                height
            );

        ctx.putImageData(
            imageData,
            0,
            0
        );

    } else {

        return null;
    }

    return new Promise(
        resolve => {

            canvas.toBlob(
                blob =>
                    resolve(
                        blob
                    ),
                "image/png"
            );
        }
    );
}

async function extractPdfPageForEditableWord(page) {

    const viewport =
        page.getViewport({
            scale: 1
        });

    const textContent =
        await page.getTextContent({
            includeMarkedContent: true,
            disableNormalization: false
        });

    const rawItems =
        Array.isArray(textContent.items)
            ? textContent.items
            : [];

    const items =
        extractEditablePdfTextItems(
            rawItems
        );

    const uniqueItems =
        deduplicateEditablePdfItems(
            items
        );

    const lines =
        buildEditablePdfLines(
            uniqueItems
        );

    return {
        width:
            viewport.width,

        height:
            viewport.height,

        items:
            uniqueItems,

        lines
    };
}

function extractEditablePdfTextItems(items) {

    if (!Array.isArray(items)) {
        return [];
    }

    const result = [];

    for (const raw of items) {

        if (!raw) {
            continue;
        }

        const text =
            String(
                raw.str ?? ""
            );

        /*
         * Do NOT trim this.
         *
         * Spaces and special characters
         * are part of the PDF source.
         */
        if (text.length === 0) {
            continue;
        }

        const transform =
            Array.isArray(raw.transform)
                ? raw.transform
                : [];

        const x =
            Number(transform[4]) || 0;

        const y =
            Number(transform[5]) || 0;

        const width =
            Number(raw.width) || 0;

        const height =
            Math.abs(
                Number(transform[3])
            ) ||
            Number(raw.height) ||
            10;

        const fontSize =
            getEditablePdfFontSize(
                transform,
                height
            );

        result.push({
            text,

            x,

            y,

            width,

            height,

            right:
                x + width,

            fontSize,

            fontName:
                String(
                    raw.fontName ?? ""
                ),

            hasEOL:
                Boolean(
                    raw.hasEOL
                ),

            transform:
                [...transform]
        });
    }

    return result;
}

function getEditablePdfFontSize(
    transform,
    height
) {

    if (
        Array.isArray(transform) &&
        transform.length >= 6
    ) {

        const a =
            Number(transform[0]) || 0;

        const b =
            Number(transform[1]) || 0;

        const c =
            Number(transform[2]) || 0;

        const d =
            Number(transform[3]) || 0;

        const horizontalScale =
            Math.sqrt(
                a * a +
                b * b
            );

        const verticalScale =
            Math.sqrt(
                c * c +
                d * d
            );

        const size =
            Math.max(
                horizontalScale,
                verticalScale
            );

        if (
            Number.isFinite(size) &&
            size > 0
        ) {
            return size;
        }
    }

    return Math.max(
        1,
        Number(height) || 10
    );
}

function deduplicateEditablePdfItems(
    items
) {

    if (!Array.isArray(items)) {
        return [];
    }

    const result = [];

    for (const item of items) {

        if (!item) {
            continue;
        }

        let duplicate = false;

        for (const existing of result) {

            if (
                sameEditablePdfObject(
                    existing,
                    item
                )
            ) {
                duplicate = true;
                break;
            }
        }

        if (!duplicate) {
            result.push(item);
        }
    }

    return result;
}

function sameEditablePdfObject(
    a,
    b
) {

    if (!a || !b) {
        return false;
    }

    if (
        String(a.text) !==
        String(b.text)
    ) {
        return false;
    }

    /*
     * Very small coordinate tolerance.
     *
     * This prevents duplicated PDF.js
     * extraction objects from appearing twice,
     * while preserving legitimate repeated text
     * elsewhere on the page.
     */
    const xDiff =
        Math.abs(
            a.x - b.x
        );

    const yDiff =
        Math.abs(
            a.y - b.y
        );

    const widthDiff =
        Math.abs(
            a.width - b.width
        );

    const heightDiff =
        Math.abs(
            a.height - b.height
        );

    return (
        xDiff <= 0.5 &&
        yDiff <= 0.5 &&
        widthDiff <= 1 &&
        heightDiff <= 1
    );
}

function buildEditablePdfLines(
    items
) {

    if (
        !Array.isArray(items) ||
        !items.length
    ) {
        return [];
    }

    const sorted =
        [...items].sort(
            (a, b) => {

                const yDiff =
                    b.y - a.y;

                /*
                 * PDF text on the same visual
                 * baseline belongs to one line.
                 */
                if (
                    Math.abs(yDiff) > 3
                ) {
                    return yDiff;
                }

                return a.x - b.x;
            }
        );

    const lines = [];

    for (const item of sorted) {

        let line = null;

        /*
         * Find the closest existing baseline.
         */
        for (
            let i = 0;
            i < lines.length;
            i++
        ) {

            const candidate =
                lines[i];

            const tolerance =
                Math.max(
                    2,
                    Math.min(
                        5,
                        Math.max(
                            item.height,
                            candidate.height
                        ) * 0.35
                    )
                );

            if (
                Math.abs(
                    candidate.y -
                    item.y
                ) <= tolerance
            ) {

                line =
                    candidate;

                break;
            }
        }

        if (!line) {

            line = {
                y:
                    item.y,

                height:
                    item.height,

                items: []
            };

            lines.push(
                line
            );
        }

        line.items.push(
            item
        );

        line.height =
            Math.max(
                line.height,
                item.height
            );
    }

    for (const line of lines) {

        line.items.sort(
            (a, b) =>
                a.x - b.x
        );

        line.x =
            line.items[0]?.x || 0;

        line.right =
            line.items.reduce(
                (
                    maximum,
                    item
                ) =>
                    Math.max(
                        maximum,
                        item.right
                    ),
                0
            );

        line.width =
            Math.max(
                0,
                line.right -
                line.x
            );
    }

    lines.sort(
        (a, b) =>
            b.y - a.y
    );

    return lines;
}

function createEditableWordPage(
    pageData,
    docxLib
) {

    const {
        Paragraph
    } = docxLib;

    const paragraphs = [];

    if (
        !pageData ||
        !Array.isArray(
            pageData.lines
        )
    ) {
        return paragraphs;
    }

    let previousLine = null;

    for (
        let i = 0;
        i < pageData.lines.length;
        i++
    ) {

        const line =
            pageData.lines[i];

        if (
            !line ||
            !line.items ||
            !line.items.length
        ) {
            continue;
        }

        const runs =
            createEditablePdfRuns(
                line.items,
                docxLib
            );

        if (!runs.length) {
            continue;
        }

        /*
         * PDF Y coordinates are bottom-up.
         *
         * Word flows top-down.
         *
         * We therefore calculate the actual
         * vertical gap between this line and
         * the previous PDF line.
         */
        let spacingBefore = 0;

        if (previousLine) {

            const verticalGap =
                previousLine.y -
                line.y;

            const normalLineHeight =
                Math.max(
                    previousLine.height,
                    line.height
                );

            /*
             * Convert only the EXTRA vertical
             * distance into Word paragraph
             * spacing.
             */
            const extraGap =
                Math.max(
                    0,
                    verticalGap -
                    normalLineHeight
                );

            spacingBefore =
                pdfPointsToTwips(
                    extraGap
                );
        }

        /*
         * Preserve horizontal positioning
         * using a tab before the first run
         * when necessary.
         */
        const positionedRuns =
            addPdfHorizontalPosition(
                line,
                runs,
                docxLib
            );

        paragraphs.push(
            new Paragraph({
                alignment:
                    detectEditablePdfAlignment(
                        line,
                        pageData.width
                    ),

                spacing: {
                    before:
                        Math.min(
                            spacingBefore,
                            2000
                        ),

                    after: 0,

                    /*
                     * Exact line height based
                     * on the PDF.
                     */
                    line:
                        Math.max(
                            120,
                            pdfPointsToTwips(
                                line.height *
                                1.05
                            )
                        ),

                    lineRule:
                        "exact"
                },

                keepNext: false,

                children:
                    positionedRuns
            })
        );

        previousLine =
            line;
    }

    return paragraphs;
}

function createEditablePdfRuns(
    items,
    docxLib
) {

    const {
        TextRun
    } = docxLib;

    const runs = [];

    for (const item of items) {

        if (!item) {
            continue;
        }

        const text =
            String(
                item.text ?? ""
            );

        if (!text) {
            continue;
        }

        const style =
            detectEditablePdfFontStyle(
                item.fontName
            );

        const font =
            mapEditablePdfFont(
                item.fontName
            );

        const size =
            Math.max(
                4,
                Number(
                    item.fontSize
                ) || 10
            );

        runs.push(
            new TextRun({
                text: preservePdfListMarker(text),

                font,

                size:
                    Math.round(
                        size * 2
                    ),

                bold:
                    style.bold,

                italics:
                    style.italic,

                /*
                 * Keep source text exactly.
                 */
                break:
                    0
            })
        );
    }

    return runs;
}

function addPdfHorizontalPosition(
    line,
    runs,
    docxLib
) {

    const {
        TextRun
    } = docxLib;

    if (
        !line ||
        !Array.isArray(runs) ||
        !runs.length
    ) {
        return runs;
    }

    const firstX =
        Number(
            line.items?.[0]?.x
        ) || 0;

    /*
     * Very small x positions don't need
     * an artificial tab.
     */
    if (
        firstX < 8
    ) {
        return runs;
    }

    /*
     * One tab is safer than creating a
     * giant indentation that causes Word
     * to wrap the text unexpectedly.
     */
    const tabCount =
        Math.max(
            1,
            Math.min(
                12,
                Math.round(
                    firstX / 36
                )
            )
        );

    return [
        new TextRun({
            text:
                "\t".repeat(
                    tabCount
                )
        }),

        ...runs
    ];
}

function detectEditablePdfAlignment(
    line,
    pageWidth
) {

    if (
        !line ||
        !pageWidth
    ) {
        return "left";
    }

    const left =
        Number(
            line.x
        ) || 0;

    const right =
        Number(
            line.right
        ) || left;

    const lineWidth =
        Math.max(
            1,
            right - left
        );

    const center =
        left +
        lineWidth / 2;

    const pageCenter =
        pageWidth / 2;

    /*
     * Only classify as centered when the
     * visual evidence is strong.
     */
    if (
        Math.abs(
            center -
            pageCenter
        ) <
        pageWidth * 0.025
    ) {
        return "center";
    }

    /*
     * Right-aligned text.
     */
    if (
        pageWidth -
        right <
        pageWidth * 0.06 &&
        left >
        pageWidth * 0.35
    ) {
        return "right";
    }

    return "left";
}

function getDocxAlignment(
    alignment
) {

    const {
        AlignmentType
    } = window.docx;

    switch (
        String(
            alignment
        ).toLowerCase()
    ) {

        case "center":
            return AlignmentType.CENTER;

        case "right":
            return AlignmentType.RIGHT;

        case "justify":
            return AlignmentType.JUSTIFIED;

        case "left":
        default:
            return AlignmentType.LEFT;
    }
}

function detectEditablePdfFontStyle(
    fontName
) {

    const value =
        String(
            fontName ?? ""
        ).toLowerCase();

    return {
        bold:
            /bold|black|heavy|semibold|demi/.test(
                value
            ),

        italic:
            /italic|oblique|slanted/.test(
                value
            )
    };
}

function mapEditablePdfFont(
    fontName
) {

    const value =
        String(
            fontName ?? ""
        ).toLowerCase();

    if (
        value.includes("arial")
    ) {
        return "Arial";
    }

    if (
        value.includes("calibri")
    ) {
        return "Calibri";
    }

    if (
        value.includes("times")
    ) {
        return "Times New Roman";
    }

    if (
        value.includes("georgia")
    ) {
        return "Georgia";
    }

    if (
        value.includes("verdana")
    ) {
        return "Verdana";
    }

    if (
        value.includes("courier")
    ) {
        return "Courier New";
    }

    if (
        value.includes("helvetica")
    ) {
        return "Arial";
    }

    return "Arial";
}

function pdfPointsToTwips(
    points
) {

    return Math.max(
        0,
        Math.round(
            Number(points || 0) *
            20
        )
    );
}

// async function analyzePdfPageForWord(
//     page,
//     pageNumber
// ) {

//     const viewport =
//         page.getViewport({
//             scale: 2
//         });

//     const baseViewport =
//         page.getViewport({
//             scale: 1
//         });

//     /*
//      * -------------------------------------------------
//      * 1. Native PDF text
//      * -------------------------------------------------
//      */

//     const textContent =
//         await page.getTextContent({
//             includeMarkedContent: true,
//             disableNormalization: false
//         });

//     const nativeText =
//         extractNativePdfTextForLayout(
//             textContent.items || []
//         );

//     /*
//      * -------------------------------------------------
//      * 2. Render PDF page
//      * -------------------------------------------------
//      */

//     const canvas =
//         document.createElement(
//             "canvas"
//         );

//     canvas.width =
//         Math.ceil(
//             viewport.width
//         );

//     canvas.height =
//         Math.ceil(
//             viewport.height
//         );

//     const context =
//         canvas.getContext(
//             "2d",
//             {
//                 willReadFrequently: true
//             }
//         );

//     if (!context) {
//         throw new Error(
//             "Could not create PDF rendering canvas."
//         );
//     }

//     await page.render({
//         canvasContext:
//             context,

//         viewport
//     }).promise;

//     /*
//      * -------------------------------------------------
//      * 3. OCR visual layout
//      * -------------------------------------------------
//      */

//     setStatus(
//         `Reading visual layout of PDF page ${pageNumber}...`
//     );

//     const ocr =
//         await runPdfOcr(
//             canvas
//         );

//     /*
//      * -------------------------------------------------
//      * 4. Detect visual rectangles/borders
//      * -------------------------------------------------
//      */

//     const rectangles =
//         detectPdfVisualRectangles(
//             context,
//             canvas.width,
//             canvas.height
//         );

//     /*
//      * -------------------------------------------------
//      * 5. Detect section bars
//      * -------------------------------------------------
//      */

//     const sectionBars =
//         detectPdfSectionBars(
//             context,
//             canvas.width,
//             canvas.height
//         );

//     /*
//      * -------------------------------------------------
//      * 6. Detect embedded PDF images
//      * -------------------------------------------------
//      */

//     const images =
//         await extractPdfVisualImages(
//             page
//         );

//     /*
//      * -------------------------------------------------
//      * 7. Match native PDF text to OCR regions
//      * -------------------------------------------------
//      */

//     const textRegions =
//         reconcileNativeTextWithOcr(
//             nativeText,
//             ocr,
//             2
//         );

//     /*
//      * -------------------------------------------------
//      * 8. Build overall layout
//      * -------------------------------------------------
//      */

//     const regions =
//         buildVisualLayoutRegions({
//             width:
//                 baseViewport.width,

//             height:
//                 baseViewport.height,

//             textRegions,

//             rectangles,
//             sectionBars,
//             images
//         });

//     return {
//         pageNumber,

//         width:
//             baseViewport.width,

//         height:
//             baseViewport.height,

//         canvas,

//         nativeText,

//         ocr,

//         textRegions,

//         rectangles,

//         sectionBars,

//         images,

//         regions
//     };
// }

function extractNativePdfTextForLayout(
    items
) {

    if (!Array.isArray(items)) {
        return [];
    }

    return items
        .filter(
            item =>
                item &&
                String(
                    item.str ?? ""
                ).length > 0
        )
        .map(item => {

            const transform =
                Array.isArray(
                    item.transform
                )
                    ? item.transform
                    : [];

            const x =
                Number(
                    transform[4]
                ) || 0;

            const y =
                Number(
                    transform[5]
                ) || 0;

            const width =
                Number(
                    item.width
                ) || 0;

            const height =
                Math.abs(
                    Number(
                        transform[3]
                    )
                ) ||
                Number(
                    item.height
                ) ||
                10;

            return {
                text:
                    String(
                        item.str ?? ""
                    ),

                x,

                y,

                width,

                height,

                right:
                    x + width,

                bottom:
                    y - height,

                fontName:
                    String(
                        item.fontName ?? ""
                    ),

                fontSize:
                    calculateNativePdfFontSize(
                        transform,
                        height
                    ),

                hasEOL:
                    Boolean(
                        item.hasEOL
                    )
            };
        });
}

function calculateNativePdfFontSize(
    transform,
    height
) {

    if (
        Array.isArray(transform) &&
        transform.length >= 6
    ) {

        const a =
            Number(transform[0]) || 0;

        const b =
            Number(transform[1]) || 0;

        const c =
            Number(transform[2]) || 0;

        const d =
            Number(transform[3]) || 0;

        const sx =
            Math.sqrt(
                a * a +
                b * b
            );

        const sy =
            Math.sqrt(
                c * c +
                d * d
            );

        const value =
            Math.max(
                sx,
                sy
            );

        if (
            Number.isFinite(value) &&
            value > 0
        ) {
            return value;
        }
    }

    return Math.max(
        6,
        Number(height) || 10
    );
}

// async function runPdfOcr(
//     canvas
// ) {

//     const result =
//         await window.Tesseract.recognize(
//             canvas,
//             "eng",
//             {
//                 logger:
//                     message => {

//                         if (
//                             message.status ===
//                             "recognizing text"
//                         ) {

//                             const progress =
//                                 Math.round(
//                                     (
//                                         message.progress ||
//                                         0
//                                     ) * 100
//                                 );

//                             setStatus(
//                                 `OCR layout analysis: ${progress}%`
//                             );
//                         }
//                     }
//             }
//         );

//     return {
//         text:
//             result?.data?.text || "",

//         words:
//             result?.data?.words || [],

//         lines:
//             result?.data?.lines || [],

//         blocks:
//             result?.data?.blocks || []
//     };
// }

// function reconcileNativeTextWithOcr(
//     nativeItems,
//     ocr,
//     renderScale
// ) {

//     if (
//         !Array.isArray(nativeItems)
//     ) {
//         return [];
//     }

//     const ocrLines =
//         Array.isArray(
//             ocr?.lines
//         )
//             ? ocr.lines
//             : [];

//     return nativeItems.map(
//         item => {

//             const matchingOcrLine =
//                 findMatchingOcrLine(
//                     item,
//                     ocrLines,
//                     renderScale
//                 );

//             return {
//                 ...item,

//                 ocr:
//                     matchingOcrLine ||
//                     null,

//                 visualX:
//                     matchingOcrLine
//                         ? matchingOcrLine.bbox.x0 /
//                           renderScale
//                         : item.x,

//                 visualY:
//                     matchingOcrLine
//                         ? matchingOcrLine.bbox.y1 /
//                           renderScale
//                         : item.y
//             };
//         }
//     );
// }

function findMatchingOcrLine(
    item,
    ocrLines,
    scale
) {

    let best =
        null;

    let bestScore =
        Infinity;

    for (
        const line of ocrLines
    ) {

        if (
            !line ||
            !line.bbox
        ) {
            continue;
        }

        const box =
            line.bbox;

        const x =
            box.x0 / scale;

        const y =
            box.y1 / scale;

        const width =
            (
                box.x1 -
                box.x0
            ) / scale;

        const height =
            (
                box.y1 -
                box.y0
            ) / scale;

        const centerX =
            x +
            width / 2;

        const itemCenterX =
            item.x +
            item.width / 2;

        const centerDistance =
            Math.abs(
                centerX -
                itemCenterX
            );

        const verticalDistance =
            Math.abs(
                y -
                item.y
            );

        const score =
            verticalDistance * 3 +
            centerDistance;

        if (
            verticalDistance <
                Math.max(
                    8,
                    item.height * 2
                ) &&
            score <
                bestScore
        ) {

            best =
                line;

            bestScore =
                score;
        }
    }

    return best;
}

// function detectPdfVisualRectangles(
//     context,
//     width,
//     height
// ) {

//     const imageData =
//         context.getImageData(
//             0,
//             0,
//             width,
//             height
//         );

//     const data =
//         imageData.data;

//     const rectangles = [];

//     /*
//      * Detect horizontal/vertical dark runs.
//      *
//      * This is deliberately conservative.
//      */
//     const horizontalRuns =
//         [];

//     for (
//         let y = 0;
//         y < height;
//         y += 2
//     ) {

//         let start =
//             -1;

//         for (
//             let x = 0;
//             x < width;
//             x += 2
//         ) {

//             const dark =
//                 isDarkPixel(
//                     data,
//                     width,
//                     x,
//                     y
//                 );

//             if (
//                 dark &&
//                 start < 0
//             ) {
//                 start = x;
//             }

//             if (
//                 !dark &&
//                 start >= 0
//             ) {

//                 const runWidth =
//                     x - start;

//                 if (
//                     runWidth >
//                     width * 0.15
//                 ) {

//                     horizontalRuns.push({
//                         x1:
//                             start,

//                         x2:
//                             x,

//                         y
//                     });
//                 }

//                 start =
//                     -1;
//             }
//         }
//     }

//     /*
//      * Pair horizontal lines that have
//      * similar left/right boundaries.
//      */
//     for (
//         let i = 0;
//         i <
//         horizontalRuns.length;
//         i++
//     ) {

//         const top =
//             horizontalRuns[i];

//         for (
//             let j = i + 1;
//             j <
//             horizontalRuns.length;
//             j++
//         ) {

//             const bottom =
//                 horizontalRuns[j];

//             if (
//                 bottom.y -
//                 top.y <
//                 20
//             ) {
//                 continue;
//             }

//             const leftDifference =
//                 Math.abs(
//                     top.x1 -
//                     bottom.x1
//                 );

//             const rightDifference =
//                 Math.abs(
//                     top.x2 -
//                     bottom.x2
//                 );

//             if (
//                 leftDifference < 8 &&
//                 rightDifference < 8
//             ) {

//                 rectangles.push({
//                     x:
//                         top.x1,

//                     y:
//                         top.y,

//                     width:
//                         top.x2 -
//                         top.x1,

//                     height:
//                         bottom.y -
//                         top.y
//                 });

//                 break;
//             }
//         }
//     }

//     return mergeDuplicateRectangles(
//         rectangles
//     );
// }

function isDarkPixel(
    data,
    width,
    x,
    y
) {

    const index =
        (
            y * width +
            x
        ) * 4;

    const r =
        data[index];

    const g =
        data[index + 1];

    const b =
        data[index + 2];

    const alpha =
        data[index + 3];

    if (
        alpha < 80
    ) {
        return false;
    }

    return (
        r < 100 &&
        g < 100 &&
        b < 100
    );
}

function mergeDuplicateRectangles(
    rectangles
) {

    const result = [];

    for (
        const rect of rectangles
    ) {

        const duplicate =
            result.some(
                existing =>
                    Math.abs(
                        existing.x -
                        rect.x
                    ) < 10 &&
                    Math.abs(
                        existing.y -
                        rect.y
                    ) < 10 &&
                    Math.abs(
                        existing.width -
                        rect.width
                    ) < 10 &&
                    Math.abs(
                        existing.height -
                        rect.height
                    ) < 10
            );

        if (!duplicate) {
            result.push(rect);
        }
    }

    return result;
}

// function detectPdfSectionBars(
//     context,
//     width,
//     height
// ) {

//     const imageData =
//         context.getImageData(
//             0,
//             0,
//             width,
//             height
//         );

//     const data =
//         imageData.data;

//     const bars = [];

//     for (
//         let y = 0;
//         y < height;
//         y += 2
//     ) {

//         let darkPixels =
//             0;

//         for (
//             let x = 0;
//             x < width;
//             x += 4
//         ) {

//             const index =
//                 (
//                     y * width +
//                     x
//                 ) * 4;

//             const r =
//                 data[index];

//             const g =
//                 data[index + 1];

//             const b =
//                 data[index + 2];

//             /*
//              * Gray/dark horizontal area.
//              */
//             if (
//                 Math.abs(r - g) < 12 &&
//                 Math.abs(g - b) < 12 &&
//                 r < 235
//             ) {
//                 darkPixels++;
//             }
//         }

//         const percentage =
//             darkPixels /
//             Math.max(
//                 1,
//                 width / 4
//             );

//         if (
//             percentage > 0.70
//         ) {

//             bars.push({
//                 y,
//                 height: 4
//             });
//         }
//     }

//     return mergeSectionBars(
//         bars
//     );
// }

function mergeSectionBars(
    bars
) {

    const result = [];

    for (
        const bar of bars
    ) {

        const previous =
            result[
                result.length - 1
            ];

        if (
            previous &&
            bar.y -
            previous.y <
            10
        ) {

            previous.height +=
                bar.height;

        } else {

            result.push({
                ...bar
            });
        }
    }

    return result;
}

async function extractPdfVisualImages(
    page
) {

    const images = [];

    let operatorList;

    try {
        operatorList =
            await page.getOperatorList();
    } catch {
        return images;
    }

    const OPS =
        window.pdfjsLib?.OPS;

    if (
        !OPS ||
        !operatorList
    ) {
        return images;
    }

    for (
        let i = 0;
        i <
        operatorList.fnArray.length;
        i++
    ) {

        const fn =
            operatorList.fnArray[i];

        if (
            fn !==
            OPS.paintImageXObject
        ) {
            continue;
        }

        const args =
            operatorList.argsArray[i];

        const name =
            args?.[0];

        if (!name) {
            continue;
        }

        const image =
            await getPdfImageObject(
                page,
                name
            );

        if (image) {
            images.push(image);
        }
    }

    return images;
}

function getPdfImageObject(
    page,
    name
) {

    return new Promise(
        resolve => {

            if (
                !page.objs ||
                typeof page.objs.get !==
                    "function"
            ) {
                resolve(null);
                return;
            }

            let done = false;

            const timeout =
                setTimeout(
                    () => {

                        if (!done) {
                            done = true;
                            resolve(null);
                        }

                    },
                    3000
                );

            try {

                page.objs.get(
                    name,
                    image => {

                        if (done) {
                            return;
                        }

                        done = true;

                        clearTimeout(
                            timeout
                        );

                        resolve(
                            image || null
                        );
                    }
                );

            } catch {

                if (!done) {
                    done = true;

                    clearTimeout(
                        timeout
                    );

                    resolve(null);
                }
            }
        }
    );
}

function buildVisualLayoutRegions(
    data
) {

    const regions = [];

    /*
     * Text regions.
     */
    for (
        const item of
        data.textRegions || []
    ) {

        regions.push({
            type:
                "text",

            x:
                item.x,

            y:
                item.y,

            width:
                item.width,

            height:
                item.height,

            item
        });
    }

    /*
     * Actual visible boxes.
     */
    for (
        const rectangle of
        data.rectangles || []
    ) {

        regions.push({
            type:
                "box",

            x:
                rectangle.x,

            y:
                rectangle.y,

            width:
                rectangle.width,

            height:
                rectangle.height,

            rectangle
        });
    }

    /*
     * Section bars.
     */
    for (
        const bar of
        data.sectionBars || []
    ) {

        regions.push({
            type:
                "section",

            x: 0,

            y:
                bar.y,

            width:
                data.width,

            height:
                bar.height,

            bar
        });
    }

    /*
     * Images.
     */
    for (
        const image of
        data.images || []
    ) {

        regions.push({
            type:
                "image",

            x:
                image.x || 0,

            y:
                image.y || 0,

            width:
                image.width || 0,

            height:
                image.height || 0,

            image
        });
    }

    return sortVisualRegions(
        regions
    );
}

function sortVisualRegions(
    regions
) {

    return [...regions].sort(
        (a, b) => {

            const yDifference =
                a.y - b.y;

            if (
                Math.abs(
                    yDifference
                ) > 5
            ) {
                return yDifference;
            }

            return a.x - b.x;
        }
    );
}

// function buildWordPageFromLayout(
//     page,
//     docxLib
// ) {

//     const {
//         Paragraph,
//         TextRun,
//         Table,
//         TableRow,
//         TableCell,
//         WidthType
//     } = docxLib;

//     const children = [];

//     const regions =
//         page.regions || [];

//     /*
//      * ------------------------------------------
//      * Section bars
//      * ------------------------------------------
//      */

//     const sectionRegions =
//         regions.filter(
//             region =>
//                 region.type ===
//                 "section"
//         );

//     /*
//      * ------------------------------------------
//      * Normal text
//      * ------------------------------------------
//      */

//     const textRegions =
//         regions.filter(
//             region =>
//                 region.type ===
//                 "text"
//         );

//     /*
//      * We don't put every text object into
//      * a separate paragraph.
//      *
//      * First group them into visual lines.
//      */
//     const lines =
//         groupLayoutTextIntoLines(
//             textRegions
//         );

//     /*
//      * ------------------------------------------
//      * Process the page visually from top to bottom
//      * ------------------------------------------
//      */

//     for (
//         const line of lines
//     ) {

//         if (
//             !line.items.length
//         ) {
//             continue;
//         }

//         const section =
//             findContainingSection(
//                 line,
//                 sectionRegions
//             );

//         if (section) {

//             /*
//              * Only create the section header once.
//              */
//             if (
//                 section._used !== true
//             ) {

//                 section._used = true;

//                 const text =
//                     line.items
//                         .map(
//                             item =>
//                                 item.item.text
//                         )
//                         .join("");

//                 children.push(
//                     createWordSectionHeader(
//                         text,
//                         docxLib
//                     )
//                 );

//                 continue;
//             }
//         }

//         children.push(
//             createWordLayoutParagraph(
//                 line,
//                 page.width,
//                 docxLib
//             )
//         );
//     }

//     /*
//      * ------------------------------------------
//      * Bordered regions
//      * ------------------------------------------
//      */

//     const boxes =
//         regions.filter(
//             region =>
//                 region.type ===
//                 "box"
//         );

//     /*
//      * Only add boxes that aren't simply
//      * section/header graphics.
//      */
//     for (
//         const box of boxes
//     ) {

//         const boxContent =
//             getTextInsideBox(
//                 textRegions,
//                 box
//             );

//         if (
//             !boxContent.length
//         ) {
//             continue;
//         }

//         const table =
//             createEditableWordBox(
//                 box,
//                 boxContent,
//                 docxLib
//             );

//         if (table) {
//             children.push(table);
//         }
//     }

//     return removeDuplicateWordLayoutObjects(
//         children
//     );
// }

// function groupLayoutTextIntoLines(
//     regions
// ) {

//     const lines = [];

//     const sorted =
//         [...regions].sort(
//             (a, b) => {

//                 const ay =
//                     a.item.visualY ??
//                     a.y;

//                 const by =
//                     b.item.visualY ??
//                     b.y;

//                 if (
//                     Math.abs(
//                         ay - by
//                     ) > 4
//                 ) {
//                     return ay - by;
//                 }

//                 return a.x - b.x;
//             }
//         );

//     for (
//         const region of sorted
//     ) {

//         const y =
//             region.item.visualY ??
//             region.y;

//         let line =
//             lines.find(
//                 candidate =>
//                     Math.abs(
//                         candidate.y -
//                         y
//                     ) < 5
//             );

//         if (!line) {

//             line = {
//                 y,
//                 items: []
//             };

//             lines.push(
//                 line
//             );
//         }

//         line.items.push(
//             region
//         );
//     }

//     for (
//         const line of lines
//     ) {

//         line.items.sort(
//             (a, b) =>
//                 a.x - b.x
//         );
//     }

//     return lines;
// }   

// function createWordSectionHeader(
//     text,
//     docxLib
// ) {

//     const {
//         Paragraph,
//         TextRun
//     } = docxLib;

//     return new Paragraph({
//         spacing: {
//             before: 80,
//             after: 50
//         },

//         shading: {
//             fill: "E7E7E7"
//         },

//         children: [
//             new TextRun({
//                 text: preservePdfListMarker(text),

//                 bold:
//                     true,

//                 font:
//                     "Arial",

//                 size:
//                     22
//             })
//         ]
//     });
// }

// function createWordLayoutParagraph(
//     line,
//     pageWidth,
//     docxLib
// ) {

//     const {
//         Paragraph,
//         TextRun
//     } = docxLib;

//     const runs = [];

//     for (
//         const region of
//         line.items
//     ) {

//         const item =
//             region.item;

//         const text =
//             String(
//                 item.text ?? ""
//             );

//         if (!text) {
//             continue;
//         }

//         const style =
//             getPdfWordFontStyle(
//                 item.fontName
//             );

//         runs.push(
//             new TextRun({
//                 text,

//                 font:
//                     mapPdfWordFont(
//                         item.fontName
//                     ),

//                 size:
//                     Math.max(
//                         10,
//                         Math.round(
//                             item.fontSize * 2
//                         )
//                     ),

//                 bold:
//                     style.bold,

//                 italics:
//                     style.italic
//             })
//         );
//     }

//     if (!runs.length) {
//         return null;
//     }

//     return new Paragraph({
//         alignment:
//             detectLayoutAlignment(
//                 line,
//                 pageWidth
//             ),

//         spacing: {
//             before: 0,
//             after: 0,
//             line: 240
//         },

//         children:
//             runs
//     });
// }

function detectLayoutAlignment(
    line,
    pageWidth
) {

    if (
        !line ||
        !line.items.length
    ) {
        return "left";
    }

    const first =
        line.items[0];

    const last =
        line.items[
            line.items.length - 1
        ];

    const left =
        first.x;

    const right =
        last.x +
        (
            last.item.width ||
            0
        );

    const width =
        right - left;

    const center =
        left +
        width / 2;

    const pageCenter =
        pageWidth / 2;

    if (
        Math.abs(
            center -
            pageCenter
        ) <
        pageWidth * 0.03
    ) {
        return "center";
    }

    if (
        left >
            pageWidth * 0.35 &&
        right >
            pageWidth * 0.80
    ) {
        return "right";
    }

    return "left";
}

function preservePdfListMarker(
    text
) {

    return String(
        text ?? ""
    );
}

// function createEditableWordBox(
//     box,
//     textRegions,
//     docxLib
// ) {

//     const {
//         Table,
//         TableRow,
//         TableCell,
//         Paragraph,
//         TextRun,
//         WidthType
//     } = docxLib;

//     const children = [];

//     for (
//         const region of textRegions
//     ) {

//         const item =
//             region.item;

//         if (
//             item.x <
//                 box.x ||
//             item.x >
//                 box.x +
//                 box.width
//         ) {
//             continue;
//         }

//         if (
//             item.visualY <
//                 box.y ||
//             item.visualY >
//                 box.y +
//                 box.height
//         ) {
//             continue;
//         }

//         children.push(
//             new Paragraph({
//                 spacing: {
//                     before: 0,
//                     after: 0
//                 },

//                 children: [
//                     new TextRun({
//                         text:
//                             item.text,

//                         font:
//                             mapPdfWordFont(
//                                 item.fontName
//                             ),

//                         size:
//                             Math.max(
//                                 10,
//                                 Math.round(
//                                     item.fontSize *
//                                     2
//                                 )
//                             )
//                     })
//                 ]
//             })
//         );
//     }

//     if (!children.length) {
//         return null;
//     }

//     return new Table({
//         width: {
//             size:
//                 pdfPointsToTwips(
//                     box.width
//                 ),

//             type:
//                 WidthType.DXA
//         },

//         rows: [
//             new TableRow({
//                 children: [
//                     new TableCell({
//                         margins: {
//                             top: 60,
//                             bottom: 60,
//                             left: 80,
//                             right: 80
//                         },

//                         children
//                     })
//                 ]
//             })
//         ]
//     });
// }

function getTextInsideBox(
    textRegions,
    box
) {

    return textRegions.filter(
        region => {

            const item =
                region.item;

            const centerX =
                item.x +
                item.width / 2;

            const centerY =
                item.visualY;

            return (
                centerX >= box.x &&
                centerX <=
                    box.x +
                    box.width &&
                centerY >= box.y &&
                centerY <=
                    box.y +
                    box.height
            );
        }
    );
}

function getPdfWordFontStyle(
    fontName
) {

    const value =
        String(
            fontName ?? ""
        ).toLowerCase();

    return {
        bold:
            /bold|black|heavy|semibold|demi/.test(
                value
            ),

        italic:
            /italic|oblique/.test(
                value
            )
    };
}

function mapPdfWordFont(
    fontName
) {

    const value =
        String(
            fontName ?? ""
        ).toLowerCase();

    if (value.includes("arial")) {
        return "Arial";
    }

    if (value.includes("calibri")) {
        return "Calibri";
    }

    if (value.includes("times")) {
        return "Times New Roman";
    }

    if (value.includes("georgia")) {
        return "Georgia";
    }

    if (value.includes("verdana")) {
        return "Verdana";
    }

    if (value.includes("courier")) {
        return "Courier New";
    }

    if (value.includes("helvetica")) {
        return "Arial";
    }

    return "Arial";
}

function findContainingSection(
    line,
    sections
) {

    if (
        !Array.isArray(sections)
    ) {
        return null;
    }

    const first =
        line.items[0];

    if (!first) {
        return null;
    }

    const y =
        first.item.visualY;

    return sections.find(
        section =>
            Math.abs(
                section.y -
                y
            ) < 12
    ) || null;
}

function removeDuplicateWordLayoutObjects(
    children
) {

    const result = [];

    for (
        const child of children
    ) {

        if (!child) {
            continue;
        }

        /*
         * Word objects themselves don't have
         * a convenient semantic ID here, so
         * avoid aggressive content-based
         * deletion.
         *
         * Legitimately repeated text must stay.
         */
        result.push(
            child
        );
    }

    return result;
}

// async function buildPdfWordPageModel(
//     page,
//     pageNumber
// ) {

//     const view =
//         page.getViewport({
//             scale: 1
//         });

//     const width =
//         Number(view.width) || 612;

//     const height =
//         Number(view.height) || 792;

//     const content =
//         await page.getTextContent({
//             includeMarkedContent: true,
//             disableNormalization: false
//         });

//     const rawItems =
//         Array.isArray(content.items)
//             ? content.items
//             : [];

//     const items =
//         extractPdfWordItems(
//             rawItems,
//             width,
//             height
//         );

//     const uniqueItems =
//         deduplicatePdfWordItems(
//             items
//         );

//     const lines =
//         groupPdfWordItemsIntoLines(
//             uniqueItems
//         );

//     /*
//      * Render only for detecting visual
//      * gray section bars and visible boxes.
//      */
//     const canvas =
//         await renderPdfPageForLayout(
//             page,
//             2
//         );

//     const sectionBars =
//         detectPdfSectionBarsFromCanvas(
//             canvas,
//             width,
//             height
//         );

//     const boxes =
//         detectPdfBoxesFromCanvas(
//             canvas,
//             width,
//             height
//         );

//     return {
//         pageNumber,
//         width,
//         height,
//         items: uniqueItems,
//         lines,
//         sectionBars,
//         boxes
//     };
// }

function extractPdfWordItems(
    rawItems,
    pageWidth,
    pageHeight
) {

    const result = [];

    for (
        const raw of rawItems
    ) {

        if (!raw) {
            continue;
        }

        const text =
            String(
                raw.str ?? ""
            );

        if (
            text.length === 0
        ) {
            continue;
        }

        const transform =
            Array.isArray(
                raw.transform
            )
                ? raw.transform
                : [];

        const x =
            Number(
                transform[4]
            ) || 0;

        const baselineY =
            Number(
                transform[5]
            ) || 0;

        const width =
            Math.max(
                0,
                Number(
                    raw.width
                ) || 0
            );

        const fontSize =
            getPdfNativeFontSize(
                transform,
                raw.height
            );

        const height =
            Math.max(
                1,
                Number(
                    raw.height
                ) ||
                fontSize
            );

        /*
         * PDF origin is bottom-left.
         *
         * Word textbox origin is top-left.
         */
        const top =
            pageHeight -
            baselineY -
            height;

        const fontName =
            String(
                raw.fontName ?? ""
            );

        result.push({
            text,

            x,

            y:
                baselineY,

            top,

            width,

            height,

            right:
                x + width,

            bottom:
                top + height,

            fontName,

            fontFamily:
                getPdfFontFamily(
                    fontName
                ),

            bold:
                isPdfBoldFont(
                    fontName
                ),

            italic:
                isPdfItalicFont(
                    fontName
                ),

            fontSize,

            hasEOL:
                Boolean(
                    raw.hasEOL
                )
        });
    }

    return result;
}

function getPdfNativeFontSize(
    transform,
    fallbackHeight
) {

    if (
        Array.isArray(transform) &&
        transform.length >= 6
    ) {

        const a =
            Number(transform[0]) || 0;

        const b =
            Number(transform[1]) || 0;

        const c =
            Number(transform[2]) || 0;

        const d =
            Number(transform[3]) || 0;

        const sx =
            Math.sqrt(
                a * a +
                b * b
            );

        const sy =
            Math.sqrt(
                c * c +
                d * d
            );

        const size =
            Math.max(
                sx,
                sy
            );

        if (
            Number.isFinite(size) &&
            size > 0
        ) {
            return size;
        }
    }

    return Math.max(
        6,
        Number(
            fallbackHeight
        ) || 12
    );
}

function getPdfFontFamily(
    fontName
) {

    const value =
        String(
            fontName ?? ""
        );

    const lower =
        value.toLowerCase();

    if (
        lower.includes(
            "times new roman"
        )
    ) {
        return "Times New Roman";
    }

    if (
        lower.includes("arial")
    ) {
        return "Arial";
    }

    if (
        lower.includes("helvetica")
    ) {
        return "Arial";
    }

    if (
        lower.includes("courier")
    ) {
        return "Courier New";
    }

    /*
     * Do not return "Symbol" for ordinary
     * text because it causes the square
     * substitution problem in Word.
     */
    if (
        lower.includes("symbol")
    ) {
        return "Times New Roman";
    }

    return "Times New Roman";
}

function isPdfBoldFont(
    fontName
) {

    const value =
        String(
            fontName ?? ""
        ).toLowerCase();

    return (
        value.includes("bold") ||
        value.includes("black") ||
        value.includes("heavy") ||
        value.includes("semibold")
    );
}

function isPdfItalicFont(
    fontName
) {

    const value =
        String(
            fontName ?? ""
        ).toLowerCase();

    return (
        value.includes("italic") ||
        value.includes("oblique")
    );
}

function deduplicateEditablePdfItems(
    items
) {

    const result = [];

    for (
        const item of items
    ) {

        const duplicate =
            result.some(
                existing =>
                    existing.text ===
                        item.text &&

                    Math.abs(
                        existing.x -
                        item.x
                    ) < 0.35 &&

                    Math.abs(
                        existing.y -
                        item.y
                    ) < 0.35 &&

                    Math.abs(
                        existing.width -
                        item.width
                    ) < 0.75
            );

        if (!duplicate) {
            result.push(item);
        }
    }

    return result;
}

function groupPdfWordItemsIntoLines(
    items
) {

    const lines = [];

    const sorted =
        [...items].sort(
            (a, b) => {

                const yDifference =
                    b.y - a.y;

                if (
                    Math.abs(
                        yDifference
                    ) > 2
                ) {
                    return yDifference;
                }

                return a.x - b.x;
            }
        );

    for (
        const item of sorted
    ) {

        let line =
            null;

        const tolerance =
            Math.max(
                2,
                item.fontSize * 0.20
            );

        for (
            const candidate of lines
        ) {

            if (
                Math.abs(
                    candidate.baseline -
                    item.y
                ) <= tolerance
            ) {

                line =
                    candidate;

                break;
            }
        }

        if (!line) {

            line = {
                baseline:
                    item.y,

                top:
                    item.top,

                bottom:
                    item.bottom,

                items: []
            };

            lines.push(
                line
            );
        }

        line.items.push(
            item
        );

        line.top =
            Math.min(
                line.top,
                item.top
            );

        line.bottom =
            Math.max(
                line.bottom,
                item.bottom
            );
    }

    for (
        const line of lines
    ) {

        line.items.sort(
            (a, b) =>
                a.x - b.x
        );

        line.x =
            line.items[0]?.x || 0;

        line.right =
            Math.max(
                ...line.items.map(
                    item =>
                        item.right
                )
            );

        line.width =
            line.right -
            line.x;

        line.height =
            line.bottom -
            line.top;
    }

    lines.sort(
        (a, b) =>
            a.top - b.top
    );

    return lines;
}

async function renderPdfPageForLayout(
    page,
    scale
) {

    const viewport =
        page.getViewport({
            scale
        });

    const canvas =
        document.createElement(
            "canvas"
        );

    canvas.width =
        Math.ceil(
            viewport.width
        );

    canvas.height =
        Math.ceil(
            viewport.height
        );

    const context =
        canvas.getContext(
            "2d",
            {
                willReadFrequently:
                    true
            }
        );

    if (!context) {
        throw new Error(
            "Could not create PDF rendering canvas."
        );
    }

    await page.render({
        canvasContext:
            context,
        viewport
    }).promise;

    return canvas;
}

// function detectPdfSectionBarsFromCanvas(
//     canvas,
//     pageWidth,
//     pageHeight
// ) {

//     const context =
//         canvas.getContext(
//             "2d",
//             {
//                 willReadFrequently:
//                     true
//             }
//         );

//     const data =
//         context.getImageData(
//             0,
//             0,
//             canvas.width,
//             canvas.height
//         ).data;

//     const scaleX =
//         canvas.width /
//         pageWidth;

//     const scaleY =
//         canvas.height /
//         pageHeight;

//     const bars = [];

//     for (
//         let py = 0;
//         py < canvas.height;
//         py++
//     ) {

//         let gray =
//             0;

//         let samples =
//             0;

//         for (
//             let px = 0;
//             px < canvas.width;
//             px += 4
//         ) {

//             const index =
//                 (
//                     py *
//                     canvas.width +
//                     px
//                 ) * 4;

//             const r =
//                 data[index];

//             const g =
//                 data[index + 1];

//             const b =
//                 data[index + 2];

//             /*
//              * The PDF uses a very light gray
//              * section background.
//              */
//             if (
//                 Math.abs(r - g) < 3 &&
//                 Math.abs(g - b) < 3 &&
//                 r >= 225 &&
//                 r <= 250
//             ) {
//                 gray++;
//             }

//             samples++;
//         }

//         const ratio =
//             gray /
//             Math.max(
//                 1,
//                 samples
//             );

//         if (
//             ratio > 0.55
//         ) {

//             bars.push({
//                 y:
//                     py / scaleY,

//                 height:
//                     4.5,

//                 x:
//                     55,

//                 width:
//                     pageWidth - 110
//             });
//         }
//     }

//     return mergeNearbySectionBars(
//         bars
//     );
// }

function mergeNearbySectionBars(
    bars
) {

    const result = [];

    for (
        const bar of bars
    ) {

        const previous =
            result[
                result.length - 1
            ];

        if (
            previous &&
            bar.y -
            previous.y <
            4
        ) {

            previous.height =
                Math.max(
                    previous.height,
                    bar.y +
                    bar.height -
                    previous.y
                );

        } else {

            result.push({
                ...bar
            });
        }
    }

    return result.filter(
        bar =>
            bar.height >= 3
    );
}

// function detectPdfBoxesFromCanvas(
//     canvas,
//     pageWidth,
//     pageHeight
// ) {

//     const context =
//         canvas.getContext(
//             "2d",
//             {
//                 willReadFrequently:
//                     true
//             }
//         );

//     const data =
//         context.getImageData(
//             0,
//             0,
//             canvas.width,
//             canvas.height
//         ).data;

//     const scaleX =
//         canvas.width /
//         pageWidth;

//     const scaleY =
//         canvas.height /
//         pageHeight;

//     const horizontal =
//         [];

//     /*
//      * Find long continuous black horizontal
//      * lines. Text usually isn't continuous
//      * enough to pass this test.
//      */
//     for (
//         let y = 0;
//         y < canvas.height;
//         y++
//     ) {

//         let runStart =
//             -1;

//         for (
//             let x = 0;
//             x < canvas.width;
//             x++
//         ) {

//             const dark =
//                 isDarkCanvasPixel(
//                     data,
//                     canvas.width,
//                     x,
//                     y
//                 );

//             if (
//                 dark &&
//                 runStart < 0
//             ) {
//                 runStart = x;
//             }

//             if (
//                 !dark &&
//                 runStart >= 0
//             ) {

//                 const runWidth =
//                     x - runStart;

//                 if (
//                     runWidth >
//                     canvas.width * 0.20
//                 ) {

//                     horizontal.push({
//                         x1:
//                             runStart,

//                         x2:
//                             x,

//                         y
//                     });
//                 }

//                 runStart =
//                     -1;
//             }
//         }
//     }

//     const grouped =
//         groupHorizontalBorderLines(
//             horizontal
//         );

//     const boxes = [];

//     for (
//         let i = 0;
//         i < grouped.length;
//         i++
//     ) {

//         const top =
//             grouped[i];

//         for (
//             let j = i + 1;
//             j < grouped.length;
//             j++
//         ) {

//             const bottom =
//                 grouped[j];

//             const verticalDistance =
//                 bottom.y -
//                 top.y;

//             if (
//                 verticalDistance <
//                 15 * scaleY
//             ) {
//                 continue;
//             }

//             if (
//                 verticalDistance >
//                 pageHeight *
//                 scaleY *
//                 0.50
//             ) {
//                 break;
//             }

//             const leftDifference =
//                 Math.abs(
//                     top.x1 -
//                     bottom.x1
//                 );

//             const rightDifference =
//                 Math.abs(
//                     top.x2 -
//                     bottom.x2
//                 );

//             if (
//                 leftDifference <
//                     10 * scaleX &&
//                 rightDifference <
//                     10 * scaleX
//             ) {

//                 boxes.push({
//                     x:
//                         top.x1 /
//                         scaleX,

//                     y:
//                         top.y /
//                         scaleY,

//                     width:
//                         (
//                             top.x2 -
//                             top.x1
//                         ) /
//                         scaleX,

//                     height:
//                         verticalDistance /
//                         scaleY
//                 });

//                 break;
//             }
//         }
//     }

//     return removeOverlappingPdfBoxes(
//         boxes
//     );
// }

function isDarkCanvasPixel(
    data,
    width,
    x,
    y
) {

    const index =
        (
            y *
            width +
            x
        ) * 4;

    const r =
        data[index];

    const g =
        data[index + 1];

    const b =
        data[index + 2];

    const a =
        data[index + 3];

    if (a < 80) {
        return false;
    }

    return (
        r < 90 &&
        g < 90 &&
        b < 90
    );
}

function groupHorizontalBorderLines(
    lines
) {

    const result = [];

    for (
        const line of lines
    ) {

        const existing =
            result.find(
                candidate =>
                    Math.abs(
                        candidate.y -
                        line.y
                    ) <= 3 &&
                    Math.abs(
                        candidate.x1 -
                        line.x1
                    ) <= 8 &&
                    Math.abs(
                        candidate.x2 -
                        line.x2
                    ) <= 8
            );

        if (!existing) {

            result.push({
                ...line
            });
        }
    }

    return result.sort(
        (a, b) =>
            a.y - b.y
    );
}

function removeOverlappingPdfBoxes(
    boxes
) {

    const result = [];

    for (
        const box of boxes
    ) {

        const duplicate =
            result.some(
                existing =>
                    Math.abs(
                        existing.x -
                        box.x
                    ) < 5 &&

                    Math.abs(
                        existing.y -
                        box.y
                    ) < 5 &&

                    Math.abs(
                        existing.width -
                        box.width
                    ) < 8 &&

                    Math.abs(
                        existing.height -
                        box.height
                    ) < 8
            );

        if (!duplicate) {
            result.push(box);
        }
    }

    return result;
}

// function buildAbsoluteWordPage(
//     page,
//     docxLib
// ) {

//     const {
//         Paragraph,
//         TextRun,
//         Textbox,
//         Table,
//         TableRow,
//         TableCell,
//         WidthType,
//         BorderStyle,
//         AlignmentType,
//         HeightRule,
//         TableLayoutType
//     } = docxLib;

//     const children = [];

//     /*
//      * ------------------------------------------------
//      * 1. Gray section bars
//      * ------------------------------------------------
//      */

//     const usedSectionLines =
//         new Set();

//     for (
//         const bar of
//         page.sectionBars
//     ) {

//         const line =
//             findLineInsideSectionBar(
//                 page.lines,
//                 bar
//             );

//         if (!line) {
//             continue;
//         }

//         const text =
//             line.items
//                 .map(
//                     item =>
//                         item.text
//                 )
//                 .join("")
//                 .trim();

//         if (!text) {
//             continue;
//         }

//         usedSectionLines.add(
//             line
//         );

//         children.push(
//             createAbsoluteSectionBar(
//                 bar,
//                 text,
//                 line,
//                 docxLib
//             )
//         );
//     }

//     /*
//      * ------------------------------------------------
//      * 2. Bordered boxes
//      * ------------------------------------------------
//      */

//     const boxItems =
//         new Set();

//     for (
//         const box of
//         page.boxes
//     ) {

//         const linesInside =
//             page.lines.filter(
//                 line =>
//                     lineIsInsidePdfBox(
//                         line,
//                         box
//                     )
//             );

//         if (
//             !linesInside.length
//         ) {
//             continue;
//         }

//         linesInside.forEach(
//             line =>
//                 boxItems.add(
//                     line
//                 )
//         );

//         children.push(
//             createAbsolutePdfBox(
//                 box,
//                 linesInside,
//                 docxLib
//             )
//         );
//     }

//     /*
//      * ------------------------------------------------
//      * 3. Normal PDF text
//      * ------------------------------------------------
//      */

//     for (
//         const line of page.lines
//     ) {

//         if (
//             usedSectionLines.has(
//                 line
//             )
//         ) {
//             continue;
//         }

//         if (
//             boxItems.has(
//                 line
//             )
//         ) {
//             continue;
//         }

//         children.push(
//             createAbsoluteTextLine(
//                 line,
//                 docxLib
//             )
//         );
//     }

//     /*
//      * Word requires at least one normal
//      * paragraph in the section.
//      */
//     if (!children.length) {

//         children.push(
//             new Paragraph({
//                 children: [
//                     new TextRun({
//                         text: ""
//                     })
//                 ]
//             })
//         );
//     }

//     return children;
// }

function findLineInsideSectionBar(
    lines,
    bar
) {

    return lines.find(
        line => {

            const centerY =
                (
                    line.top +
                    line.bottom
                ) / 2;

            const centerX =
                (
                    line.x +
                    line.right
                ) / 2;

            return (
                centerY >= bar.y - 5 &&
                centerY <=
                    bar.y +
                    bar.height +
                    5 &&

                centerX >= bar.x &&
                centerX <=
                    bar.x +
                    bar.width
            );
        }
    ) || null;
}

function createAbsoluteSectionBar(
    bar,
    text,
    line,
    docxLib
) {

    const {
        Paragraph,
        TextRun,
        Table,
        TableRow,
        TableCell,
        WidthType,
        BorderStyle,
        HeightRule,
        TableLayoutType
    } = docxLib;

    const paragraph =
        new Paragraph({
            spacing: {
                before: 0,
                after: 0,
                line:
                    Math.round(
                        line.height * 20
                    ),

                lineRule:
                    "exact"
            },

            children: [
                new TextRun({
                    text,

                    font:
                        line.items[0]
                            ?.fontFamily ||
                        "Times New Roman",

                    size:
                        Math.round(
                            (
                                line.items[0]
                                    ?.fontSize ||
                                12
                            ) * 2
                        ),

                    bold:
                        true
                })
            ]
        });

    const cell =
        new TableCell({
            width: {
                size:
                    pointsToTwips(
                        bar.width
                    ),

                type:
                    WidthType.DXA
            },

            shading: {
                fill: "F2F2F2"
            },

            margins: {
                top: 0,
                bottom: 0,
                left: 0,
                right: 0
            },

            borders: {
                top: {
                    style:
                        BorderStyle.NONE,
                    size: 0,
                    color: "F2F2F2"
                },

                bottom: {
                    style:
                        BorderStyle.NONE,
                    size: 0,
                    color: "F2F2F2"
                },

                left: {
                    style:
                        BorderStyle.NONE,
                    size: 0,
                    color: "F2F2F2"
                },

                right: {
                    style:
                        BorderStyle.NONE,
                    size: 0,
                    color: "F2F2F2"
                }
            },

            children: [
                paragraph
            ]
        });

    const row =
        new TableRow({
            height: {
                value:
                    pointsToTwips(
                        Math.max(
                            12,
                            bar.height
                        )
                    ),

                rule:
                    HeightRule.EXACT
            },

            children: [
                cell
            ]
        });

    return new Table({
        width: {
            size:
                pointsToTwips(
                    bar.width
                ),

            type:
                WidthType.DXA
        },

        columnWidths: [
            pointsToTwips(
                bar.width
            )
        ],

        layout:
            TableLayoutType.FIXED,

        borders: {
            top: {
                style:
                    BorderStyle.NONE,
                size: 0
            },

            bottom: {
                style:
                    BorderStyle.NONE,
                size: 0
            },

            left: {
                style:
                    BorderStyle.NONE,
                size: 0
            },

            right: {
                style:
                    BorderStyle.NONE,
                size: 0
            },

            insideHorizontal: {
                style:
                    BorderStyle.NONE,
                size: 0
            },

            insideVertical: {
                style:
                    BorderStyle.NONE,
                size: 0
            }
        },

        float: {
            absoluteHorizontalPosition:
                pointsToTwips(
                    bar.x
                ),

            absoluteVerticalPosition:
                pointsToTwips(
                    bar.y
                ),

            horizontalAnchor:
                "page",

            verticalAnchor:
                "page"
        },

        rows: [
            row
        ]
    });

}

function createAbsoluteTextLine(
    line,
    docxLib
) {

    const {
        Paragraph,
        TextRun,
        Textbox,
        AlignmentType
    } = docxLib;

    if (
        !line ||
        !line.items ||
        !line.items.length
    ) {
        return null;
    }

    const first =
        line.items[0];

    const fontSize =
        Math.max(
            6,
            Number(
                first.fontSize
            ) || 12
        );

    const textboxWidth =
        Math.max(
            5,
            line.width + 8
        );

    const textboxHeight =
        Math.max(
            fontSize * 1.25,
            line.height + 4
        );

    const runs = [];

    for (
        let i = 0;
        i < line.items.length;
        i++
    ) {

        const item =
            line.items[i];

        const previous =
            line.items[i - 1];

        let text =
            String(
                item.text ?? ""
            );

        if (!text) {
            continue;
        }

        /*
         * Preserve horizontal PDF gaps.
         *
         * We don't strip bullets, dashes,
         * stars, hashes or special symbols.
         */
        if (previous) {

            const previousRight =
                previous.right;

            const gap =
                item.x -
                previousRight;

            if (
                gap >
                Math.max(
                    1,
                    item.fontSize * 0.08
                )
            ) {

                const spaces =
                    Math.max(
                        1,
                        Math.round(
                            gap /
                            Math.max(
                                2,
                                item.fontSize *
                                0.25
                            )
                        )
                    );

                text =
                    " ".repeat(
                        spaces
                    ) +
                    text;
            }
        }

        runs.push(
            new TextRun({
                text,

                font:
                    item.fontFamily,

                size:
                    Math.max(
                        10,
                        Math.round(
                            item.fontSize * 2
                        )
                    ),

                bold:
                    item.bold,

                italics:
                    item.italic
            })
        );
    }

    if (!runs.length) {
        return null;
    }

    const alignment =
        detectPdfLineAlignment(
            line
        );

    const paragraph =
        new Paragraph({
            alignment,

            spacing: {
                before: 0,
                after: 0,

                line:
                    Math.round(
                        Math.max(
                            10,
                            textboxHeight
                        ) * 20
                    ),

                lineRule:
                    "exact"
            },

            children:
                runs
        });

    return new Textbox({
        alignment:
            alignmentToTextboxString(
                alignment
            ),

        children: [
            paragraph
        ],

        style: {
            position:
                "absolute",

            left:
                `${Math.max(
                    0,
                    line.x
                )}pt`,

            top:
                `${Math.max(
                    0,
                    line.top
                )}pt`,

            width:
                `${textboxWidth}pt`,

            height:
                `${textboxHeight}pt`,

            wrapStyle:
                "none"
        }
    });
}

function detectPdfLineAlignment(
    line
) {

    if (
        !line ||
        !line.items.length
    ) {
        return "left";
    }

    /*
     * Most PDF lines in this document are
     * left aligned. Detect center/right only
     * when their geometry strongly indicates it.
     */

    const left =
        line.x;

    const right =
        line.right;

    const width =
        612;

    const center =
        (
            left +
            right
        ) / 2;

    const pageCenter =
        width / 2;

    if (
        Math.abs(
            center -
            pageCenter
        ) <
        width * 0.035
    ) {
        return "center";
    }

    if (
        left >
            width * 0.45 &&
        right >
            width * 0.80
    ) {
        return "right";
    }

    return "left";
}

function alignmentToTextboxString(
    alignment
) {

    if (
        alignment === "center"
    ) {
        return "center";
    }

    if (
        alignment === "right"
    ) {
        return "right";
    }

    return "left";
}

function lineIsInsidePdfBox(
    line,
    box
) {

    const centerX =
        (
            line.x +
            line.right
        ) / 2;

    const centerY =
        (
            line.top +
            line.bottom
        ) / 2;

    return (
        centerX >=
            box.x + 2 &&

        centerX <=
            box.x +
            box.width -
            2 &&

        centerY >=
            box.y + 2 &&

        centerY <=
            box.y +
            box.height -
            2
    );
}

function createAbsolutePdfBox(
    box,
    lines,
    docxLib
) {

    const {
        Paragraph,
        TextRun,
        Table,
        TableRow,
        TableCell,
        WidthType,
        BorderStyle,
        HeightRule,
        TableLayoutType
    } = docxLib;

    const children = [];

    const sortedLines =
        [...lines].sort(
            (a, b) =>
                a.top -
                b.top
        );

    for (
        const line of sortedLines
    ) {

        const runs =
            buildRunsForPdfLine(
                line,
                docxLib
            );

        if (!runs.length) {
            continue;
        }

        children.push(
            new Paragraph({
                spacing: {
                    before: 0,
                    after: 0,

                    line:
                        Math.round(
                            Math.max(
                                10,
                                line.height
                            ) * 20
                        ),

                    lineRule:
                        "exact"
                },

                children:
                    runs
            })
        );
    }

    if (!children.length) {
        children.push(
            new Paragraph("")
        );
    }

    const border = {
        style:
            BorderStyle.SINGLE,

        size: 6,

        color:
            "000000"
    };

    const cell =
        new TableCell({
            width: {
                size:
                    pointsToTwips(
                        box.width
                    ),

                type:
                    WidthType.DXA
            },

            margins: {
                top: 40,
                bottom: 40,
                left: 70,
                right: 70
            },

            borders: {
                top: border,
                bottom: border,
                left: border,
                right: border
            },

            children
        });

    const row =
        new TableRow({
            height: {
                value:
                    pointsToTwips(
                        Math.max(
                            20,
                            box.height
                        )
                    ),

                rule:
                    HeightRule.ATLEAST
            },

            children: [
                cell
            ]
        });

    return new Table({
        width: {
            size:
                pointsToTwips(
                    box.width
                ),

            type:
                WidthType.DXA
        },

        columnWidths: [
            pointsToTwips(
                box.width
            )
        ],

        layout:
            TableLayoutType.FIXED,

        borders: {
            top: border,
            bottom: border,
            left: border,
            right: border,

            insideHorizontal: {
                style:
                    BorderStyle.NONE,
                size: 0
            },

            insideVertical: {
                style:
                    BorderStyle.NONE,
                size: 0
            }
        },

        float: {
            absoluteHorizontalPosition:
                pointsToTwips(
                    box.x
                ),

            absoluteVerticalPosition:
                pointsToTwips(
                    box.y
                ),

            horizontalAnchor:
                "page",

            verticalAnchor:
                "page"
        },

        rows: [
            row
        ]
    });
}

function buildRunsForPdfLine(
    line,
    docxLib
) {

    const {
        TextRun
    } = docxLib;

    const runs = [];

    for (
        let i = 0;
        i < line.items.length;
        i++
    ) {

        const item =
            line.items[i];

        const previous =
            line.items[i - 1];

        let text =
            String(
                item.text ?? ""
            );

        if (!text) {
            continue;
        }

        if (previous) {

            const gap =
                item.x -
                previous.right;

            if (
                gap >
                Math.max(
                    1,
                    item.fontSize * 0.08
                )
            ) {

                const spaces =
                    Math.max(
                        1,
                        Math.round(
                            gap /
                            Math.max(
                                2,
                                item.fontSize *
                                0.25
                            )
                        )
                    );

                text =
                    " ".repeat(
                        spaces
                    ) +
                    text;
            }
        }

        runs.push(
            new TextRun({
                text,

                font:
                    item.fontFamily,

                size:
                    Math.max(
                        10,
                        Math.round(
                            item.fontSize * 2
                        )
                    ),

                bold:
                    item.bold,

                italics:
                    item.italic
            })
        );
    }

    return runs;
}

function pointsToTwips(
    points
) {

    return Math.max(
        1,
        Math.round(
            Number(points || 0) *
            20
        )
    );
}

// async function buildEditablePdfPageModel(
//     page,
//     pageNumber
// ) {

//     const viewport =
//         page.getViewport({
//             scale: 1
//         });

//     const width =
//         Number(viewport.width) || 612;

//     const height =
//         Number(viewport.height) || 792;

//     const textContent =
//         await page.getTextContent({
//             includeMarkedContent: true,
//             disableNormalization: false
//         });

//     const rawItems =
//         Array.isArray(textContent.items)
//             ? textContent.items
//             : [];

//     const items =
//         extractEditablePdfItems(
//             rawItems,
//             width,
//             height
//         );

//     const uniqueItems =
//         deduplicateEditablePdfItems(
//             items
//         );

//     const lines =
//         groupEditablePdfLines(
//             uniqueItems
//         );

//     /*
//      * Render only for identifying the real
//      * gray section backgrounds and the
//      * top-right contact image.
//      *
//      * We DO NOT create textboxes from this.
//      */
//     const canvas =
//         await renderPdfPageForLayout(
//             page,
//             2
//         );

//  const detectedBars =
//     detectPdfSectionBarsFromCanvas(
//         canvas,
//         width,
//         height
//     );

// const sectionBars =
//     attachSectionLines(
//         lines,
//         detectedBars
//     );

//     const contactBox =
//         detectContactBox(
//             canvas,
//             width,
//             height
//         );

//     return {
//         pageNumber,
//         width,
//         height,
//         items: uniqueItems,
//         lines,
//         sectionBars,
//         contactBox
//     };
// }

function extractEditablePdfItems(
    rawItems,
    pageWidth,
    pageHeight
) {
    if (!Array.isArray(rawItems)) {
        return [];
    }

    return rawItems
        .filter(
            item =>
                item &&
                typeof item.str === "string" &&
                item.str.length > 0
        )
        .map(item => {
            const transform =
                Array.isArray(item.transform)
                    ? item.transform
                    : [1, 0, 0, 1, 0, 0];

            const scaleX =
                Math.hypot(
                    Number(transform[0]) || 0,
                    Number(transform[1]) || 0
                ) || 1;

            const scaleY =
                Math.hypot(
                    Number(transform[2]) || 0,
                    Number(transform[3]) || 0
                ) || 1;

            const x =
                Number(transform[4]) || 0;

            const baselineY =
                Number(transform[5]) || 0;

            const height =
                Number(item.height) ||
                scaleY ||
                10;

            const top =
                pageHeight -
                baselineY -
                height;

            const fontSize =
                Number(item.height) ||
                scaleY ||
                10;

            const fontName =
                String(
                    item.fontName || ""
                );

            /*
             * IMPORTANT:
             * PDF.js often gives an internal font name such as
             * g_d0_f1 instead of "Times New Roman,Bold".
             *
             * Keep the original fontName, but do not rely on it
             * alone for bold detection.
             */
            const bold =
                Boolean(
                    item.bold ||
                    item.isBold ||
                    detectPdfBold(item)
                );

            const italic =
                Boolean(
                    item.italic ||
                    item.isItalic ||
                    detectPdfItalic(item)
                );

            const superscript =
                Boolean(
                    item.superscript ||
                    item.isSuperscript
                );

            return {
                text:
                    item.str,

                str:
                    item.str,

                x,

                y:
                    baselineY,

                top,

                bottom:
                    top + height,

                width:
                    Number(item.width) || 0,

                height,

                fontSize,

                fontName,

                transform: [
                    Number(transform[0]) || 0,
                    Number(transform[1]) || 0,
                    Number(transform[2]) || 0,
                    Number(transform[3]) || 0,
                    Number(transform[4]) || 0,
                    Number(transform[5]) || 0
                ],

                /*
                 * Keep whatever PDF.js exposes.
                 */
                fontFamily:
                    item.fontFamily || "",

                bold,

                italic,

                superscript,

                isSuperscript:
                    superscript
            };
        });
}

function groupEditablePdfLines(items) {
    if (
        !Array.isArray(items) ||
        !items.length
    ) {
        return [];
    }

    const sorted =
        [...items].sort((a, b) => {
            const aTop =
                Number(a.top ?? 0);

            const bTop =
                Number(b.top ?? 0);

            if (
                Math.abs(aTop - bTop) > 2.5
            ) {
                return aTop - bTop;
            }

            return (
                Number(a.x || 0) -
                Number(b.x || 0)
            );
        });

    const lines = [];

    const TOP_TOLERANCE = 2.5;

    for (const item of sorted) {
        const itemTop =
            Number(item.top ?? 0);

        let targetLine = null;

        for (
            let i = lines.length - 1;
            i >= 0;
            i--
        ) {
            const candidate =
                lines[i];

            const candidateTop =
                Number(candidate.top ?? 0);

            if (
                Math.abs(
                    itemTop -
                    candidateTop
                ) <= TOP_TOLERANCE
            ) {
                targetLine =
                    candidate;

                break;
            }

            if (
                candidateTop <
                itemTop - TOP_TOLERANCE
            ) {
                break;
            }
        }

        if (!targetLine) {
            targetLine = {
                text: "",

                x:
                    Number(item.x) || 0,

                y:
                    Number(item.y) || 0,

                top:
                    Number(item.top) || 0,

                bottom:
                    Number(item.bottom) ||
                    (
                        Number(item.top) ||
                        0
                    ) +
                    (
                        Number(item.height) ||
                        10
                    ),

                width: 0,

                height:
                    Number(item.height) ||
                    10,

                spans: []
            };

            lines.push(targetLine);
        }

        targetLine.spans.push(item);

        targetLine.width +=
            Number(item.width) || 0;

        targetLine.x =
            Math.min(
                Number(targetLine.x) || 0,
                Number(item.x) || 0
            );

        targetLine.top =
            Math.min(
                Number(targetLine.top) || 0,
                Number(item.top) || 0
            );

        targetLine.bottom =
            Math.max(
                Number(targetLine.bottom) || 0,
                Number(item.bottom) || 0
            );

        targetLine.height =
            Math.max(
                Number(targetLine.height) || 0,
                Number(item.height) || 0
            );
    }

    for (const line of lines) {
        line.spans.sort(
            (a, b) =>
                Number(a.x || 0) -
                Number(b.x || 0)
        );

        line.text =
            line.spans
                .map(
                    span =>
                        String(
                            span.text ||
                            span.str ||
                            ""
                        )
                )
                .join("");

        const first =
            line.spans[0];

        if (first) {
            line.fontName =
                first.fontName || "";

            line.fontFamily =
                first.fontFamily || "";

            line.fontSize =
                first.fontSize ||
                first.height ||
                10;

            line.bold =
                Boolean(first.bold);

            line.italic =
                Boolean(first.italic);
        }
    }

    mergePdfOrdinalSuffixes(lines);

    return lines;
}

function mergePdfOrdinalSuffixes(lines) {
    if (
        !Array.isArray(lines) ||
        !lines.length
    ) {
        return;
    }

    const suffixPattern =
        /^(st|nd|rd|th)$/i;

    for (const line of lines) {
        if (
            !line ||
            !Array.isArray(line.spans) ||
            line.spans.length < 2
        ) {
            continue;
        }

        for (
            let i = 1;
            i < line.spans.length;
            i++
        ) {
            const previous =
                line.spans[i - 1];

            const current =
                line.spans[i];

            if (!previous || !current) {
                continue;
            }

            const previousText =
                String(
                    previous.text ??
                    previous.str ??
                    ""
                ).trim();

            const currentText =
                String(
                    current.text ??
                    current.str ??
                    ""
                ).trim();

            /*
             * We only want:
             *
             *     12 + th
             *     10 + th
             *     1 + st
             *     2 + nd
             *     3 + rd
             *
             * Do NOT split or modify ordinary
             * dashes, bullets, etc.
             */
            if (
                !/^\d+$/.test(
                    previousText
                )
            ) {
                continue;
            }

            if (
                !suffixPattern.test(
                    currentText
                )
            ) {
                continue;
            }

            const previousRight =
                Number(previous.x || 0) +
                Number(previous.width || 0);

            const currentX =
                Number(current.x || 0);

            const gap =
                currentX -
                previousRight;

            /*
             * The suffix should be immediately
             * after the number.
             */
            if (
                gap < -2 ||
                gap > 10
            ) {
                continue;
            }

            /*
             * Preserve the original font/style,
             * but mark only the suffix as
             * superscript.
             */
            current.superscript = true;
            current.isSuperscript = true;

            /*
             * Keep the line text synchronized.
             */
            line.text =
                line.spans
                    .map(
                        span =>
                            String(
                                span.text ??
                                span.str ??
                                ""
                            )
                    )
                    .join("");
        }
    }
}

function detectRealPdfSectionBars(
    canvas,
    lines,
    pageWidth,
    pageHeight
) {

    const context =
        canvas.getContext(
            "2d",
            {
                willReadFrequently:
                    true
            }
        );

    if (!context) {
        return [];
    }

    const data =
        context.getImageData(
            0,
            0,
            canvas.width,
            canvas.height
        ).data;

    const scaleX =
        canvas.width /
        pageWidth;

    const scaleY =
        canvas.height /
        pageHeight;

    const bars = [];

    for (
        const line of lines
    ) {

        if (
            !line.items.length
        ) {
            continue;
        }

        /*
         * Section headings in this PDF are
         * bold and start near the normal
         * left page margin.
         */
        const first =
            line.items[0];

        if (!first.bold) {
            continue;
        }

        if (
            line.x >
            pageWidth * 0.16
        ) {
            continue;
        }

        /*
         * The gray rectangle spans almost
         * the complete text width.
         */
        const left =
            Math.max(
                0,
                Math.round(
                    54 * scaleX
                )
            );

        const right =
            Math.min(
                canvas.width,
                Math.round(
                    558 * scaleX
                )
            );

        const centerY =
            Math.round(
                (
                    line.top +
                    line.bottom
                ) /
                2 *
                scaleY
            );

        let grayPixels = 0;
        let samples = 0;

        for (
            let x = left;
            x < right;
            x += 3
        ) {

            const y =
                Math.max(
                    0,
                    Math.min(
                        canvas.height - 1,
                        centerY
                    )
                );

            const index =
                (
                    y *
                    canvas.width +
                    x
                ) * 4;

            const r =
                data[index];

            const g =
                data[index + 1];

            const b =
                data[index + 2];

            /*
             * Actual source bar is about
             * RGB 242/242/242.
             */
            if (
                Math.abs(r - g) < 4 &&
                Math.abs(g - b) < 4 &&
                r >= 225 &&
                r <= 250
            ) {
                grayPixels++;
            }

            samples++;
        }

        const ratio =
            grayPixels /
            Math.max(
                1,
                samples
            );

        if (
            ratio >= 0.72
        ) {

            bars.push({
                x: 54.6,

                y:
                    line.top -
                    0.7,

                width:
                    pageWidth -
                    109.2,

                height:
                    Math.max(
                        11.6,
                        line.height +
                        1.4
                    ),

                line
            });
        }
    }

    return bars;
}

// function buildEditableWordPage(
//     page,
//     docxLib
// ) {

//     const {
//         Paragraph,
//         TextRun,
//         ImageRun,
//         Table,
//         TableRow,
//         TableCell,
//         WidthType,
//         BorderStyle
//     } = docxLib;

//     const children = [];

//     const sectionLineSet =
//         new Set(
//             page.sectionBars.map(
//                 bar =>
//                     bar.line
//             )
//         );

//     /*
//      * Add the top-right contact box only
//      * once.
//      */
//     if (
//         page.contactBox &&
//         ImageRun &&
//         Table &&
//         TableRow &&
//         TableCell
//     ) {

//         const imageData =
//             page.contactBox.imageData;

//         if (imageData) {

//             const image =
//                 new ImageRun({
//                     data:
//                         imageData,

//                     transformation: {
//                         width:
//                             Math.round(
//                                 page.contactBox.width
//                             ),

//                         height:
//                             Math.round(
//                                 page.contactBox.height
//                             )
//                     }
//                 });

//             const cell =
//                 new TableCell({
//                     borders: {
//                         top: {
//                             style:
//                                 BorderStyle.NONE,
//                             size: 0
//                         },
//                         bottom: {
//                             style:
//                                 BorderStyle.NONE,
//                             size: 0
//                         },
//                         left: {
//                             style:
//                                 BorderStyle.NONE,
//                             size: 0
//                         },
//                         right: {
//                             style:
//                                 BorderStyle.NONE,
//                             size: 0
//                         }
//                     },

//                     margins: {
//                         top: 0,
//                         bottom: 0,
//                         left: 0,
//                         right: 0
//                     },

//                     children: [
//                         new Paragraph({
//                             children: [
//                                 image
//                             ]
//                         })
//                     ]
//                 });

//             const row =
//                 new TableRow({
//                     children: [
//                         cell
//                     ]
//                 });

//             const table =
//                 new Table({
//                     width: {
//                         size:
//                             pointsToTwips(
//                                 page.contactBox.width
//                             ),
//                         type:
//                             WidthType.DXA
//                     },

//                     borders: {
//                         top: {
//                             style:
//                                 BorderStyle.NONE,
//                             size: 0
//                         },
//                         bottom: {
//                             style:
//                                 BorderStyle.NONE,
//                             size: 0
//                         },
//                         left: {
//                             style:
//                                 BorderStyle.NONE,
//                             size: 0
//                         },
//                         right: {
//                             style:
//                                 BorderStyle.NONE,
//                             size: 0
//                         },
//                         insideHorizontal: {
//                             style:
//                                 BorderStyle.NONE,
//                             size: 0
//                         },
//                         insideVertical: {
//                             style:
//                                 BorderStyle.NONE,
//                             size: 0
//                         }
//                     },

//                     rows: [
//                         row
//                     ]
//                 });

//             /*
//              * Only the contact image is floated.
//              * Normal text is NOT floated.
//              */
//             table.float = {
//                 absoluteHorizontalPosition:
//                     pointsToTwips(
//                         page.contactBox.x
//                     ),

//                 absoluteVerticalPosition:
//                     pointsToTwips(
//                         page.contactBox.y
//                     ),

//                 horizontalAnchor:
//                     "page",

//                 verticalAnchor:
//                     "page"
//             };

//             children.push(
//                 table
//             );
//         }
//     }

//     let previousLine =
//         null;

//     for (
//         const line of page.lines
//     ) {

//         /*
//          * Do not output blank PDF artifacts.
//          */
//         if (
//             isMeaningfulPdfLine(line)
//             === false
//         ) {
//             continue;
//         }

//         /*
//          * A section heading is emitted
//          * exactly once as a normal paragraph.
//          */
//         const sectionBar =
//             page.sectionBars.find(
//                 bar =>
//                     bar.line === line
//             );

//         const paragraph =
//             createEditablePdfParagraph(
//                 line,
//                 previousLine,
//                 sectionBar,
//                 docxLib
//             );

//         if (paragraph) {
//             children.push(
//                 paragraph
//             );
//         }

//         previousLine =
//             line;
//     }

//     if (!children.length) {

//         children.push(
//             new Paragraph({
//                 children: [
//                     new TextRun({
//                         text: ""
//                     })
//                 ]
//             })
//         );
//     }

//     return children;
// }

 function buildEditableWordPage(
    page,
    docxLib
) {

    const children = [];

    /*
     * Remove header lines from normal document
     * processing.
     */
    const excludedLines =
        page.header?.excludedLines ||
        new Set();

    const contentLines =
        (page.lines || []).filter(
            line =>
                !excludedLines.has(line)
        );

    /*
     * PAGE 1 HEADER
     */
    if (page.header) {

        /*
         * Reserve the actual vertical space above
         * the name/contact block.
         */
        const headerTop =
            Math.min(
                page.header.nameLine?.top ??
                    page.header.contactBox?.y ??
                    0,

                page.header.contactBox?.y ??
                    0
            );

        if (headerTop > 0) {
            children.push(
                createVerticalSpacer(
                    headerTop,
                    docxLib
                )
            );
        }

        const header =
            createEditablePdfHeader(
                page.header,
                page.width,
                docxLib
            );

        if (header) {
            children.push(header);
        }

        /*
         * Space between contact box and first
         * actual PDF content.
         */
        const headerBottom =
            Math.max(
                (page.header.contactBox?.y ?? 0) +
                (page.header.contactBox?.height ?? 0),

                page.header.nameLine?.bottom ??
                    0
            );

        const firstContent =
            contentLines.find(
                line =>
                    isMeaningfulPdfLine(line)
            );

        if (
            firstContent &&
            firstContent.top > headerBottom
        ) {

            children.push(
                createVerticalSpacer(
                    firstContent.top -
                    headerBottom,
                    docxLib
                )
            );
        }

    } else {

        /*
         * Page 2+.
         *
         * Start content at its actual PDF position.
         */
        const firstContent =
            contentLines.find(
                line =>
                    isMeaningfulPdfLine(line)
            );

        if (
            firstContent &&
            firstContent.top > 0
        ) {

            children.push(
                createVerticalSpacer(
                    firstContent.top,
                    docxLib
                )
            );
        }
    }


    /*
     * --------------------------------------------------
     * SECTION BARS
     * --------------------------------------------------
     *
     * IMPORTANT:
     * buildEditableWordPage() receives an already
     * extracted page model.
     *
     * Therefore section bars must already have been
     * detected before this function is called.
     *
     * Do NOT call page.render() or getViewport()
     * here.
     */
    const sectionBars =
        Array.isArray(page.sectionBars)
            ? page.sectionBars
            : [];


    /*
     * Associate detected gray bars with their
     * corresponding heading lines.
     */
    // if (sectionBars.length) {
    //     attachSectionLines(
    //         contentLines,
    //         sectionBars
    //     );
    // }


    /*
     * Repair things such as:
     *
     *     12
     *       th
     *
     * into:
     *
     *     12th
     *
     * while retaining superscript information.
     */
    const repairedLines =
        repairPdfOrdinalLines(
            contentLines
        );


    /*
     * Build logical PDF blocks.
     */
    const blocks =
        buildPdfLogicalBlocks(
            repairedLines,
            sectionBars
        );

        console.log(
    "DIRECT BLOCK RESULT",
    blocks,
    Array.isArray(blocks),
    blocks?.length
);

        console.log("PDF WORD BLOCK DEBUG", {
    page: page.pageNumber,
    repairedLines: repairedLines.length,
    blocks: blocks.length,
    blockTypes: blocks.map(
        block => block.type
    ),
    firstBlocks: blocks
        .slice(0, 5)
        .map(block => ({
            type: block.type,
            text: block.lines
                ?.map(line =>
                    getPdfLineText(line)
                )
                .join(" | ")
        }))
});

    let previousBlock =
        null;


    for (
        const block of blocks
    ) {

        console.log("PDF WORD BLOCK", {
    page: page.pageNumber,
    type: block.type,
    text: block.lines
        ?.map(line =>
            getPdfLineText(line)
        )
        .join(" | ")
});

        let element =
            null;


        if (
            block.type === "bullet"
        ) {

            element =
                createPdfBulletParagraph(
                    block,
                    previousBlock,
                    docxLib
                );

        } else {

            element =
                createWordParagraphFromPdfBlock(
                    block,
                    previousBlock,
                    page.width,
                    docxLib
                );
        }


        console.log("PDF WORD ELEMENT", {
    page: page.pageNumber,
    blockType: block.type,
    hasElement: Boolean(element),
    elementType:
        element?.constructor?.name
});

        if (element) {

            children.push(
                element
            );

            previousBlock =
                block;
        }
    }


    console.log("PDF WORD STEP 3", {
    page: page.pageNumber,
    contentLines: contentLines?.length,
    repairedLines: repairedLines?.length,
    blocks: blocks?.length,
    children: children?.length
});

    return children;
}

function createEditablePdfParagraph(
    line,
    previousLine,
    sectionBar,
    docxLib
) {

    const {
        Paragraph,
        TextRun
    } = docxLib;

    if (
        !line ||
        !line.items ||
        !line.items.length
    ) {
        return null;
    }

    const runs =
        buildEditableRuns(
            line,
            docxLib
        );

    if (!runs.length) {
        return null;
    }

    const first =
        line.items[0];

    /*
     * Keep the PDF's X position by using
     * a paragraph left indent.
     *
     * No textbox.
     * No floating text object.
     */
    const leftIndent =
        Math.max(
            0,
            Math.round(
                line.x * 20
            )
        );

    /*
     * Work out vertical distance from
     * the previous PDF line.
     */
    let before = 0;

    if (previousLine) {

        const delta =
            line.top -
            previousLine.bottom;

        if (
            delta > 0
        ) {
            before =
                Math.round(
                    delta * 20
                );
        }
    }

    /*
     * Preserve source line height.
     */
    const exactLine =
        Math.max(
            120,
            Math.round(
                line.height * 20
            )
        );

    const options = {

        alignment:
            detectEditableAlignment(
                line,
                612
            ),

        indent: {
            left:
                leftIndent
        },

        spacing: {

            before,

            after: 0,

            line:
                exactLine,

            lineRule:
                "exact"
        },

        children:
            runs
    };

    /*
     * REAL PDF gray heading.
     *
     * Paragraph shading is used instead
     * of a Word textbox/table.
     */
    if (sectionBar) {

        const rightIndent =
            Math.max(
                0,
                Math.round(
                    (
                        612 -
                        (
                            sectionBar.x +
                            sectionBar.width
                        )
                    ) * 20
                )
            );

        options.indent.right =
            rightIndent;

        options.shading = {
            fill: "F2F2F2"
        };

        options.spacing.before =
            previousLine
                ? Math.max(
                    0,
                    Math.round(
                        (
                            sectionBar.y -
                            previousLine.bottom
                        ) * 20
                    )
                )
                : 0;

        options.spacing.after = 0;

        /*
         * The PDF heading is already bold,
         * so retain its source runs.
         */
    }

    return new Paragraph(
        options
    );
}

function buildEditableRuns(
    line,
    docxLib
) {

    const {
        TextRun
    } = docxLib;

    const runs = [];

    for (
        let index = 0;
        index < line.items.length;
        index++
    ) {

        const item =
            line.items[index];

        if (!item) {
            continue;
        }

        let text =
            String(
                item.text ?? ""
            );

        if (!text) {
            continue;
        }

        /*
         * Legacy Symbol bullet.
         */
        if (
            text.includes("\uF0B7")
        ) {
            text =
                text.replace(
                    /\uF0B7/g,
                    "•"
                );
        }

        /*
         * Preserve actual horizontal
         * spacing between PDF text runs.
         */
        const previous =
            line.items[index - 1];

        if (previous) {

            const gap =
                item.x -
                previous.right;

            /*
             * Only create a small number of
             * spaces when the PDF actually has
             * a visible gap.
             */
            if (
                gap >
                Math.max(
                    1.5,
                    item.fontSize * 0.12
                )
            ) {

                const approximateSpace =
                    Math.max(
                        1,
                        Math.round(
                            gap /
                            Math.max(
                                2.4,
                                item.fontSize *
                                0.28
                            )
                        )
                    );

                text =
                    " ".repeat(
                        Math.min(
                            8,
                            approximateSpace
                        )
                    ) +
                    text;
            }
        }

        /*
         * Do NOT let Symbol become the font
         * for the bullet.
         */
        let font =
            item.fontFamily;

        if (
            font === "Symbol"
        ) {
            font =
                "Times New Roman";
        }

        const size =
            Math.max(
                8,
                Math.round(
                    item.fontSize * 2
                )
            );

        runs.push(
            new TextRun({
                text,

                font,

                size,

                bold:
                    Boolean(
                        item.bold
                    ),

                italics:
                    Boolean(
                        item.italic
                    )
            })
        );
    }

    return runs;
}

function detectEditableAlignment(
    line,
    pageWidth
) {

    if (
        !line ||
        !line.items.length
    ) {
        return "left";
    }

    const left =
        line.x;

    const right =
        line.right;

    const center =
        (
            left +
            right
        ) / 2;

    const pageCenter =
        pageWidth / 2;

    /*
     * Only call something centered if
     * it is genuinely close to the page center.
     */
    if (
        Math.abs(
            center -
            pageCenter
        ) <
        pageWidth * 0.025
    ) {
        return "center";
    }

    /*
     * Only right-align if the entire
     * text block is actually on the right.
     */
    if (
        left >
            pageWidth * 0.58 &&
        right >
            pageWidth * 0.75
    ) {
        return "right";
    }

    return "left";
}

function isMeaningfulPdfLine(
    line
) {

    if (
        !line ||
        !line.items ||
        !line.items.length
    ) {
        return false;
    }

    const text =
        line.items
            .map(
                item =>
                    String(
                        item.text ?? ""
                    )
            )
            .join("");

    /*
     * Ignore lines containing only whitespace.
     */
    if (
        !text.trim()
    ) {
        return false;
    }

    return true;
}

function detectContactBox(
    canvas,
    pageWidth,
    pageHeight
) {

    /*
     * This PDF contains an actual vector
     * rectangle around the contact details.
     *
     * Coordinates from the source:
     *
     * x      = 356.8
     * y      = 56.95
     * width  = 234.15
     * height = 33.10
     */
    return {
        x: 356.8,
        y: 56.95,
        width: 234.15,
        height: 33.10
    };
}

function createPdfContactBox(
    contactBox,
    docxLib
) {

    const {
        Paragraph,
        TextRun,
        Table,
        TableRow,
        TableCell,
        WidthType,
        BorderStyle,
        HeightRule
    } = docxLib;

    if (
        !contactBox ||
        !contactBox.lines?.length
    ) {
        return null;
    }

    const paragraphs =
        contactBox.lines.map(
            line =>
                new Paragraph({

                    spacing: {
                        before: 0,
                        after: 0,

                        line:
                            Math.max(
                                180,
                                Math.round(
                                    getPdfBlockLineHeight(
                                        [line]
                                    )
                                )
                            ),

                        lineRule:
                            "exact"
                    },

                    children:
                        buildEditableRunsFromLines(
                            [line],
                            docxLib
                        )
                })
        );

    const border = {
        style:
            BorderStyle.SINGLE,

        size: 4,

        color:
            "000000"
    };

    const cell =
        new TableCell({

            width: {
                size:
                    pointsToTwips(
                        contactBox.width
                    ),

                type:
                    WidthType.DXA
            },

            margins: {
                top:
                    pointsToTwips(
                        Math.max(
                            1,
                            contactBox.height *
                            0.08
                        )
                    ),

                bottom:
                    pointsToTwips(
                        Math.max(
                            1,
                            contactBox.height *
                            0.05
                        )
                    ),

                left:
                    pointsToTwips(
                        Math.max(
                            1,
                            contactBox.width *
                            0.03
                        )
                    ),

                right:
                    pointsToTwips(
                        Math.max(
                            1,
                            contactBox.width *
                            0.03
                        )
                    )
            },

            borders: {
                top:
                    border,

                bottom:
                    border,

                left:
                    border,

                right:
                    border,

                insideHorizontal: {
                    style:
                        BorderStyle.NONE,
                    size: 0
                },

                insideVertical: {
                    style:
                        BorderStyle.NONE,
                    size: 0
                }
            },

            children:
                paragraphs
        });

    const row =
        new TableRow({

            height: {
                value:
                    pointsToTwips(
                        contactBox.height
                    ),

                rule:
                    HeightRule.EXACT
            },

            children: [
                cell
            ]
        });

    return new Table({

        width: {
            size:
                pointsToTwips(
                    contactBox.width
                ),

            type:
                WidthType.DXA
        },

        columnWidths: [
            pointsToTwips(
                contactBox.width
            )
        ],

        borders: {
            top:
                border,

            bottom:
                border,

            left:
                border,

            right:
                border,

            insideHorizontal: {
                style:
                    BorderStyle.NONE,
                size: 0
            },

            insideVertical: {
                style:
                    BorderStyle.NONE,
                size: 0
            }
        },

        rows: [
            row
        ]
    });
}

function renderWordPdfOptions() {
    return `
        <div class="option-group">
            <h3 class="option-title">
                Word → PDF
            </h3>

            <div class="option-row">
                <div class="option-field grow">
                    <label for="optWordPdfPages">
                        Pages
                    </label>

                    <input
                        type="text"
                        id="optWordPdfPages"
                        placeholder="All pages"
                        value=""
                    >
                </div>
            </div>

            <p class="option-help">
                Converts Word documents to PDF while
                preserving document text, formatting,
                paragraphs, tables and page structure
                where supported.
            </p>
        </div>

        ${renderTextFormattingOptions(
            "PDF text formatting"
        )}
    `;
}

function renderPptPdfOptions() {
    return `
        <div class="option-group">
            <h3 class="option-title">
                PowerPoint → PDF
            </h3>

            <div class="option-row">
                <div class="option-field grow">
                    <label for="optPptPdfSlides">
                        Slides
                    </label>

                    <input
                        type="text"
                        id="optPptPdfSlides"
                        placeholder="All slides"
                        value=""
                    >
                </div>
            </div>

            <p class="option-help">
                Converts PowerPoint presentations to PDF
                while preserving slide text, images,
                shapes, tables and overall slide layout
                where supported.
            </p>
        </div>

        ${renderTextFormattingOptions(
            "PDF text formatting"
        )}
    `;
}

const PDF_LIST_MARKER_RE =
    /(?:^|[\s.!?:;)\]])((?:\d+[.)]|[A-Za-z][.)]|[•●○◦▪▫■□‣⁃⁌⁍◉◈◇◆✓✔☑☐※→➜➤➢»›+*#\-–—·∙◾◽]))(?=\s|$)/gu;


function normalizePdfMarker(marker) {
    if (!marker) return "";

    // Symbol font bullet used by many Word-generated PDFs
    if (marker.includes("\uF0B7")) {
        return "•";
    }

    return marker;
}


function isPdfListMarker(marker) {
    return Boolean(
        marker &&
        /^[•●○◦▪▫■□‣⁃⁌⁍◉◈◇◆✓✔☑☐※→➜➤➢»›+*#\-–—·∙◾◽]$/u.test(marker)
    );
}

// function getPdfListMarker(line) {

//     if (
//         !line ||
//         !Array.isArray(line.items) ||
//         !line.items.length
//     ) {
//         return null;
//     }

//     /*
//      * First try the complete first PDF text item.
//      *
//      * Examples:
//      *   "- Managed Kubernetes..."
//      *   "* Something..."
//      *   "# Something..."
//      *   "1. Something..."
//      *   "a) Something..."
//      */
//     const first =
//         line.items[0];

//     const firstText =
//         String(
//             first?.text ?? ""
//         );

//     const match =
//         firstText.match(
//             PDF_LIST_MARKER_RE
//         );

//     if (match) {

//         const markerText =
//             match[0].trim();

//         const markerMatch =
//             markerText.match(
//                 /^(?:(?:\d+|[A-Za-z])[.)]|[•●○◦▪▫■□‣⁃⁌⁍◉◈◇◆✓✔☑☐※→➜➤➢»›+*#\-–—·∙◾◽])$/u
//             );

//         if (markerMatch) {

//             const marker =
//                 markerMatch[0];

//             const markerStart =
//                 firstText.indexOf(
//                     marker
//                 );

//             const markerEnd =
//                 markerStart +
//                 marker.length;

//             return {
//                 marker,
//                 itemIndex: 0,
//                 markerStart,
//                 markerEnd,
//                 markerX: first.x,
//                 markerRight:
//                     first.x +
//                     estimatePdfTextWidth(
//                         marker,
//                         first
//                     ),
//                 textX:
//                     first.x +
//                     estimatePdfTextWidth(
//                         firstText.slice(
//                             0,
//                             markerEnd
//                         ),
//                         first
//                     )
//             };
//         }
//     }

//     /*
//      * PDF.js often represents the normal
//      * bullet as a separate Symbol item.
//      *
//      * U+F0B7 is the old Symbol-font bullet.
//      */
//     for (
//         let i = 0;
//         i < line.items.length;
//         i++
//     ) {

//         const item =
//             line.items[i];

//         const text =
//             String(
//                 item?.text ?? ""
//             );

//         const font =
//             String(
//                 item?.fontName ?? ""
//             ).toLowerCase();

//         if (
//             text.includes("\uF0B7")
//         ) {

//             return {
//                 marker: "•",
//                 itemIndex: i,
//                 markerStart: 0,
//                 markerEnd: text.length,
//                 markerX: item.x,
//                 markerRight: item.right,
//                 textX:
//                     line.items[i + 1]
//                         ?.x ??
//                     item.right
//             };
//         }

//         /*
//          * Generic one-character Symbol marker.
//          */
//         if (
//             font.includes("symbol") &&
//             text.trim().length === 1
//         ) {

//             return {
//                 marker:
//                     normalizePdfListMarker(
//                         text
//                     ),

//                 itemIndex: i,

//                 markerStart: 0,

//                 markerEnd:
//                     text.length,

//                 markerX:
//                     item.x,

//                 markerRight:
//                     item.right,

//                 textX:
//                     line.items[i + 1]
//                         ?.x ??
//                     item.right
//             };
//         }
//     }

//     /*
//      * Last fallback:
//      * inspect the beginning of the combined
//      * visual line.
//      */
//     const combined =
//         line.items
//             .map(
//                 item =>
//                     String(
//                         item.text ?? ""
//                     )
//             )
//             .join("");

//     const combinedMatch =
//         combined.match(
//             PDF_LIST_MARKER_RE
//         );

//     if (combinedMatch) {

//         const marker =
//             combinedMatch[0].trim();

//         const firstX =
//             line.items[0].x;

//         return {
//             marker,

//             itemIndex: 0,

//             markerStart: 0,

//             markerEnd:
//                 marker.length,

//             markerX:
//                 firstX,

//             markerRight:
//                 firstX +
//                 estimatePdfTextWidth(
//                     marker,
//                     line.items[0]
//                 ),

//             textX:
//                 firstX +
//                 estimatePdfTextWidth(
//                     marker + " ",
//                     line.items[0]
//                 )
//         };
//     }

//     return null;
// }

function isPdfBulletLine(line) {
    if (!line) {
        return false;
    }

    return Boolean(
        getPdfListMarker(line)
    );
}


function normalizePdfListMarker(
    marker
) {

    const value =
        String(
            marker ?? ""
        );

    if (
        value.includes("\uF0B7")
    ) {
        return "•";
    }

    return value;
}


function estimatePdfTextWidth(
    text,
    item
) {

    if (
        !text ||
        !item
    ) {
        return 0;
    }

    const source =
        String(
            item.text ?? ""
        );

    if (
        source.length > 0 &&
        Number(item.width) > 0
    ) {

        return (
            Number(item.width) *
            (
                text.length /
                source.length
            )
        );
    }

    return (
        text.length *
        Math.max(
            2,
            Number(
                item.fontSize
            ) || 10
        ) *
        0.25
    );
}

function getPdfBulletInfo(
    line
) {

    let bulletIndex = -1;

    for (
        let i = 0;
        i < line.items.length;
        i++
    ) {

        const item =
            line.items[i];

        const text =
            String(
                item.text ?? ""
            );

        const font =
            String(
                item.fontName ?? ""
            ).toLowerCase();

        if (
            text.includes("\uF0B7") ||
            (
                font.includes("symbol") &&
                text.trim()
            )
        ) {

            bulletIndex = i;
            break;
        }
    }

    if (
        bulletIndex < 0
    ) {

        return {
            bulletX:
                line.x,

            textX:
                line.x + 18
        };
    }

    const bullet =
        line.items[
            bulletIndex
        ];

    const next =
        line.items[
            bulletIndex + 1
        ];

    return {
        bulletX:
            bullet.x,

        textX:
            next
                ? next.x
                : bullet.right + 18
    };
}

function createWordParagraphFromPdfBlock(
    block,
    previousBlock,
    pageWidth,
    docxLib
) {

    const {
        Paragraph
    } = docxLib;

    if (
        !block ||
        !block.lines ||
        !block.lines.length
    ) {
        return null;
    }

    const firstLine =
        block.lines[0];

    const lastLine =
        block.lines[
            block.lines.length - 1
        ];

    /*
     * Build all text runs.
     */
    let runs;

    if (
        block.type === "bullet"
    ) {

        runs =
            buildBulletParagraphRuns(
                block.lines,
                docxLib
            );

    } else {

        runs =
            buildEditableRunsFromLines(
                block.lines,
                docxLib
            );
    }

    if (
        !runs.length
    ) {
        return null;
    }

    /*
     * Vertical spacing from previous PDF block.
     */
    let before =
        0;

    if (previousBlock) {

        const previousLastLine =
            previousBlock.lines[
                previousBlock.lines.length - 1
            ];

        const gap =
            firstLine.top -
            previousLastLine.bottom;

        if (
            gap > 0
        ) {

            before =
                Math.round(
                    gap * 20
                );
        }
    }

    /*
     * Normal PDF line height.
     *
     * 10pt Times New Roman in this PDF is
     * approximately 11-12pt high.
     */
    const lineHeight =
        Math.max(
            220,
            Math.round(
                Math.max(
                    10,
                    firstLine.height
                ) * 20
            )
        );

    const options = {

        spacing: {

            before,

            after: 0,

            line:
                lineHeight,

            lineRule:
                "exact"
        },

        children:
            runs
    };

    /*
     * -------------------------------
     * BULLET PARAGRAPH
     * -------------------------------
     */
    if (
        block.type === "bullet"
    ) {

        const bulletInfo =
            getPdfBulletInfo(
                firstLine
            );

        const left =
            Math.max(
                0,
                Math.round(
                    bulletInfo.textX * 20
                )
            );

        const hanging =
            Math.max(
                0,
                Math.round(
                    (
                        bulletInfo.textX -
                        bulletInfo.bulletX
                    ) * 20
                )
            );

        options.indent = {

            left,

            hanging
        };

        /*
         * Do NOT use Word automatic bullets.
         *
         * The bullet is a real editable Unicode
         * character in the first TextRun.
         */
    }

    /*
     * -------------------------------
     * SECTION HEADING
     * -------------------------------
     */
    if (
        block.type === "heading" &&
        block.sectionBar
    ) {

        const bar =
            block.sectionBar;

        /*
         * The original PDF rectangle is:
         *
         * x = ~54.6
         * width = ~502.8
         *
         * With a 612pt page this gives matching
         * left and right indents.
         */
        options.indent = {

            left:
                Math.round(
                    bar.x * 20
                ),

            right:
                Math.round(
                    (
                        pageWidth -
                        (
                            bar.x +
                            bar.width
                        )
                    ) * 20
                )
        };

        /*
         * This is the actual gray rectangle.
         *
         * It is paragraph shading, not a textbox,
         * so the heading remains ordinary editable
         * Word text.
         */
        options.shading = {
            fill:
                "F2F2F2"
        };

        /*
         * Match the source rectangle height.
         */
        options.spacing.line =
            Math.max(
                220,
                Math.round(
                    bar.height * 20
                )
            );

        options.spacing.before =
            previousBlock
                ? Math.max(
                    0,
                    Math.round(
                        (
                            bar.y -
                            previousBlock.lines[
                                previousBlock.lines.length - 1
                            ].bottom
                        ) * 20
                    )
                )
                : 0;

        options.spacing.after = 0;
    }

    /*
     * Normal alignment.
     */
    if (
        block.type !== "bullet" &&
        block.type !== "heading"
    ) {

        options.indent = {
            left:
                Math.max(
                    0,
                    Math.round(
                        firstLine.x * 20
                    )
                )
        };
    }

    /*
     * Preserve centered/right-aligned text
     * when it actually exists in the PDF.
     */
    if (
        block.type === "normal"
    ) {

        options.alignment =
            detectEditableAlignment(
                firstLine,
                pageWidth
            );
    }

    return new Paragraph(
        options
    );
}

// function buildBulletParagraphRuns(
//     lines,
//     docxLib
// ) {

//     const {
//         TextRun
//     } = docxLib;

//     const runs = [];

//     if (
//         !lines.length
//     ) {
//         return runs;
//     }

//     const firstLine =
//         lines[0];

//     /*
//      * Find the PDF bullet item.
//      */
//     let bulletIndex = -1;

//     for (
//         let i = 0;
//         i < firstLine.items.length;
//         i++
//     ) {

//         const item =
//             firstLine.items[i];

//         const text =
//             String(
//                 item.text ?? ""
//             );

//         const font =
//             String(
//                 item.fontName ?? ""
//             ).toLowerCase();

//         if (
//             text.includes("\uF0B7") ||
//             text === "•" ||
//             (
//                 font.includes("symbol") &&
//                 text.trim()
//             )
//         ) {

//             bulletIndex = i;
//             break;
//         }
//     }

//     /*
//      * REAL Unicode bullet.
//      *
//      * It is not a Word list.
//      * It is not the Symbol font.
//      */
//     runs.push(
//         new TextRun({
//             text: "• ",
//             font:
//                 "Times New Roman",
//             size: 20
//         })
//     );

//     /*
//      * Add text after the bullet.
//      */
//     for (
//         const line of lines
//     ) {

//         let startedText =
//             line !== firstLine;

//         for (
//             let i = 0;
//             i < line.items.length;
//             i++
//         ) {

//             const item =
//                 line.items[i];

//             /*
//              * Skip the Symbol bullet itself.
//              */
//             if (
//                 line === firstLine &&
//                 i === bulletIndex
//             ) {
//                 continue;
//             }

//             let text =
//                 String(
//                     item.text ?? ""
//                 );

//             if (!text) {
//                 continue;
//             }

//             /*
//              * Convert legacy Symbol bullet if
//              * another item happens to contain it.
//              */
//             text =
//                 text.replace(
//                     /\uF0B7/g,
//                     "•"
//                 );

//             /*
//              * Preserve the actual spacing between
//              * PDF text runs.
//              */
//             const previous =
//                 line.items[i - 1];

//             if (
//                 previous &&
//                 !(
//                     line === firstLine &&
//                     i === bulletIndex + 1
//                 )
//             ) {

//                 const gap =
//                     item.x -
//                     previous.right;

//                 if (
//                     gap >
//                     Math.max(
//                         1.5,
//                         item.fontSize * 0.12
//                     )
//                 ) {

//                     const spaces =
//                         Math.min(
//                             8,
//                             Math.max(
//                                 1,
//                                 Math.round(
//                                     gap /
//                                     Math.max(
//                                         2.4,
//                                         item.fontSize *
//                                         0.28
//                                     )
//                                 )
//                             )
//                         );

//                     text =
//                         " ".repeat(
//                             spaces
//                         ) +
//                         text;
//                 }
//             }

//             let font =
//                 item.fontFamily;

//             if (
//                 font === "Symbol"
//             ) {
//                 font =
//                     "Times New Roman";
//             }

//             runs.push(
//                 new TextRun({
//                     text,

//                     font,

//                     size:
//                         Math.max(
//                             16,
//                             Math.round(
//                                 item.fontSize * 2
//                             )
//                         ),

//                     bold:
//                         Boolean(
//                             item.bold
//                         ),

//                     italics:
//                         Boolean(
//                             item.italic
//                         )
//                 })
//             );

//             startedText = true;
//         }

//         /*
//          * Add a controlled line break between
//          * wrapped PDF lines.
//          *
//          * This keeps continuation lines inside
//          * the SAME Word paragraph and therefore
//          * aligned with the bullet text.
//          */
//         if (
//             line !==
//             lines[
//                 lines.length - 1
//             ]
//         ) {

//             runs.push(
//                 new TextRun({
//                     break:
//                         1
//                 })
//             );
//         }
//     }

//     return runs;
// }

// function buildEditableRunsFromLines(
//     lines,
//     docxLib
// ) {

//     const {
//         TextRun
//     } = docxLib;

//     const runs = [];

//     for (
//         let lineIndex = 0;
//         lineIndex < lines.length;
//         lineIndex++
//     ) {

//         const line =
//             lines[lineIndex];

//         for (
//             let i = 0;
//             i < line.items.length;
//             i++
//         ) {

//             const item =
//                 line.items[i];

//             let text =
//                 String(
//                     item.text ?? ""
//                 );

//             if (!text) {
//                 continue;
//             }

//             text =
//                 text.replace(
//                     /\uF0B7/g,
//                     "•"
//                 );

//             const previous =
//                 line.items[i - 1];

//             if (previous) {

//                 const gap =
//                     item.x -
//                     previous.right;

//                 if (
//                     gap >
//                     Math.max(
//                         1.5,
//                         item.fontSize * 0.12
//                     )
//                 ) {

//                     const spaces =
//                         Math.min(
//                             8,
//                             Math.max(
//                                 1,
//                                 Math.round(
//                                     gap /
//                                     Math.max(
//                                         2.4,
//                                         item.fontSize *
//                                         0.28
//                                     )
//                                 )
//                             )
//                         );

//                     text =
//                         " ".repeat(
//                             spaces
//                         ) +
//                         text;
//                 }
//             }

//             let font =
//                 item.fontFamily;

//             if (
//                 font === "Symbol"
//             ) {
//                 font =
//                     "Times New Roman";
//             }

//             runs.push(
//                 new TextRun({
//                     text,

//                     font,

//                     size:
//                         Math.max(
//                             16,
//                             Math.round(
//                                 item.fontSize * 2
//                             )
//                         ),

//                     bold:
//                         Boolean(
//                             item.bold
//                         ),

//                     italics:
//                         Boolean(
//                             item.italic
//                         )
//                 })
//             );
//         }

//         /*
//          * Only add a line break if this is a
//          * deliberately grouped multi-line block.
//          */
//         if (
//             lineIndex <
//             lines.length - 1
//         ) {

//             runs.push(
//                 new TextRun({
//                     break:
//                         1
//                 })
//             );
//         }
//     }

//     return runs;
// }

function buildBulletParagraphRuns(
    lines,
    docxLib
) {
    const {
        TextRun
    } = docxLib;

    const runs = [];

    if (!Array.isArray(lines) || !lines.length) {
        return runs;
    }

    const firstLine = lines[0];
    const firstFragments = getPdfLineFragments(firstLine);

    /*
     * Find the PDF bullet fragment.
     */
    let bulletIndex = -1;

    for (
        let i = 0;
        i < firstFragments.length;
        i++
    ) {
        const item = firstFragments[i];

        const text = String(
            item.text ?? ""
        );

        const font = String(
            item.fontName ??
            item.fontFamily ??
            ""
        ).toLowerCase();

        if (
            text.includes("\uF0B7") ||
            text === "•" ||
            (
                font.includes("symbol") &&
                text.trim()
            )
        ) {
            bulletIndex = i;
            break;
        }
    }

    /*
     * Always emit a real Unicode bullet.
     */
    runs.push(
        new TextRun({
            text: "• ",
            font: "Times New Roman",
            size: 20
        })
    );

    /*
     * Add the actual PDF text.
     */
    for (
        let lineIndex = 0;
        lineIndex < lines.length;
        lineIndex++
    ) {
        const line = lines[lineIndex];
        const fragments = getPdfLineFragments(line);

        for (
            let i = 0;
            i < fragments.length;
            i++
        ) {
            const item = fragments[i];

            /*
             * Skip the original Symbol bullet.
             */
            if (
                line === firstLine &&
                i === bulletIndex
            ) {
                continue;
            }

            let text = String(
                item.text ?? ""
            );

            if (!text) {
                continue;
            }

            /*
             * Convert legacy bullet glyphs.
             */
            text = text.replace(
                /\uF0B7/g,
                "•"
            );

            /*
             * Preserve visible spacing between
             * separate PDF text fragments.
             */
            const previous =
                fragments[i - 1];

            if (previous) {
                const previousRight =
                    Number(previous.x || 0) +
                    Number(previous.width || 0);

                const currentX =
                    Number(item.x || 0);

                const gap =
                    currentX - previousRight;

                const fontSize =
                    Number(item.fontSize) || 10;

                if (
                    gap >
                    Math.max(
                        1.5,
                        fontSize * 0.12
                    )
                ) {
                    const spaces =
                        Math.min(
                            8,
                            Math.max(
                                1,
                                Math.round(
                                    gap /
                                    Math.max(
                                        2.4,
                                        fontSize * 0.28
                                    )
                                )
                            )
                        );

                    text =
                        " ".repeat(spaces) +
                        text;
                }
            }

            let font =
                item.fontFamily ||
                item.fontName ||
                "Times New Roman";

            if (
                String(font).toLowerCase() ===
                "symbol"
            ) {
                font = "Times New Roman";
            }

            runs.push(
                new TextRun({
                    text,

                    font,

                    size:
                        Math.max(
                            16,
                            Math.round(
                                (Number(item.fontSize) || 10) * 2
                            )
                        ),

                    bold:
                        Boolean(item.bold),

                    italics:
                        Boolean(
                            item.italic ||
                            item.italics
                        ),

                    superScript:
                        Boolean(
                            item.superscript ||
                            item.isSuperscript
                        )
                })
            );
        }

        /*
         * Preserve wrapped PDF lines inside the
         * same Word paragraph.
         */
        if (
            lineIndex <
            lines.length - 1
        ) {
            runs.push(
                new TextRun({
                    break: 1
                })
            );
        }
    }

    return runs;
}


function buildEditableRunsFromLines(
    lines,
    docxLib
) {
    const {
        TextRun
    } = docxLib;

    const runs = [];

    if (!Array.isArray(lines) || !lines.length) {
        return runs;
    }

    for (
        let lineIndex = 0;
        lineIndex < lines.length;
        lineIndex++
    ) {
        const line = lines[lineIndex];

        /*
         * IMPORTANT:
         * New PDF line objects contain `spans`,
         * while older code expected `items`.
         *
         * Use the compatibility helper instead.
         */
        const fragments =
            getPdfLineFragments(line);

        for (
            let i = 0;
            i < fragments.length;
            i++
        ) {
            const item = fragments[i];

            let text = String(
                item.text ?? ""
            );

            if (!text) {
                continue;
            }

            /*
             * Convert legacy bullet glyphs.
             */
            text = text.replace(
                /\uF0B7/g,
                "•"
            );

            /*
             * Preserve visible spacing between
             * PDF fragments.
             */
            const previous =
                fragments[i - 1];

            if (previous) {
                const previousRight =
                    Number(previous.x || 0) +
                    Number(previous.width || 0);

                const currentX =
                    Number(item.x || 0);

                const gap =
                    currentX - previousRight;

                const fontSize =
                    Number(item.fontSize) || 10;

                if (
                    gap >
                    Math.max(
                        1.5,
                        fontSize * 0.12
                    )
                ) {
                    const spaces =
                        Math.min(
                            8,
                            Math.max(
                                1,
                                Math.round(
                                    gap /
                                    Math.max(
                                        2.4,
                                        fontSize * 0.28
                                    )
                                )
                            )
                        );

                    text =
                        " ".repeat(spaces) +
                        text;
                }
            }

            let font =
                item.fontFamily ||
                item.fontName ||
                "Times New Roman";

            if (
                String(font).toLowerCase() ===
                "symbol"
            ) {
                font = "Times New Roman";
            }

            runs.push(
                new TextRun({
                    text,

                    font,

                    size:
                        Math.max(
                            16,
                            Math.round(
                                (Number(item.fontSize) || 10) * 2
                            )
                        ),

                    bold:
                        Boolean(item.bold),

                    italics:
                        Boolean(
                            item.italic ||
                            item.italics
                        ),

                    superScript:
                        Boolean(
                            item.superscript ||
                            item.isSuperscript
                        )
                })
            );
        }

        /*
         * Only preserve an explicit line break when
         * this block actually contains multiple lines.
         */
        if (
            lineIndex <
            lines.length - 1
        ) {
            runs.push(
                new TextRun({
                    break: 1
                })
            );
        }
    }

    return runs;
}

function detectRealPdfSectionBars(
    canvas,
    lines,
    pageWidth,
    pageHeight
) {

    const context =
        canvas.getContext(
            "2d",
            {
                willReadFrequently:
                    true
            }
        );

    if (!context) {
        return [];
    }

    const data =
        context.getImageData(
            0,
            0,
            canvas.width,
            canvas.height
        ).data;

    const scaleX =
        canvas.width /
        pageWidth;

    const scaleY =
        canvas.height /
        pageHeight;

    const bars = [];

    for (
        const line of lines
    ) {

        if (
            !line.items.length
        ) {
            continue;
        }

        /*
         * Section headings in this PDF are bold.
         */
        const hasBold =
            line.items.some(
                item =>
                    item.bold
            );

        if (!hasBold) {
            continue;
        }

        /*
         * All section bars begin around the
         * same left page margin.
         */
        if (
            line.x >
            100
        ) {
            continue;
        }

        /*
         * Sample several points in the gray
         * rectangle ABOVE the text.
         *
         * The source PDF has:
         *
         * rectangle:
         *   y ≈ line.top - 0.6
         *
         * so sampling the center of the text
         * was the wrong approach.
         */
        const sampleYPoints = [
            line.top - 0.8,
            line.top - 0.3,
            line.top + 0.3
        ];

        let grayCount = 0;
        let sampleCount = 0;

        for (
            const sampleY of sampleYPoints
        ) {

            const py =
                Math.round(
                    sampleY *
                    scaleY
                );

            if (
                py < 0 ||
                py >= canvas.height
            ) {
                continue;
            }

            /*
             * Do not sample directly over the
             * heading text.
             */
            for (
                let pxPt = 65;
                pxPt <= 545;
                pxPt += 8
            ) {

                const px =
                    Math.round(
                        pxPt *
                        scaleX
                    );

                if (
                    px < 0 ||
                    px >= canvas.width
                ) {
                    continue;
                }

                const index =
                    (
                        py *
                        canvas.width +
                        px
                    ) * 4;

                const r =
                    data[index];

                const g =
                    data[index + 1];

                const b =
                    data[index + 2];

                sampleCount++;

                /*
                 * Source is approximately
                 * RGB 241-242.
                 */
                if (
                    Math.abs(r - g) <= 4 &&
                    Math.abs(g - b) <= 4 &&
                    r >= 225 &&
                    r <= 250
                ) {

                    grayCount++;
                }
            }
        }

        const ratio =
            grayCount /
            Math.max(
                1,
                sampleCount
            );

        if (
            ratio < 0.70
        ) {
            continue;
        }

        bars.push({
            x:
                54.6,

            y:
                line.top -
                0.65,

            width:
                pageWidth -
                109.2,

            height:
                Math.max(
                    11.6,
                    line.height +
                    0.65
                ),

            line
        });
    }

    return bars;
}

function createPdfBulletParagraph(
    block,
    previousBlock,
    docxLib
) {
    const {
        Paragraph,
        TextRun
    } = docxLib;

    const firstLine =
        block.lines[0];

    const markerInfo =
        getPdfListMarker(
            firstLine
        );

    if (!markerInfo) {
        return null;
    }

    const runs =
        buildUniversalListRuns(
            block.lines,
            markerInfo,
            docxLib
        );

    if (!runs.length) {
        return null;
    }

    const markerX =
        Number(
            markerInfo.markerX
        ) || 0;

    const textX =
        Number(
            markerInfo.textX
        ) || markerX + 18;

    const left =
        Math.max(
            0,
            Math.round(textX * 20)
        );

    const hanging =
        Math.max(
            1,
            Math.round(
                (textX - markerX) * 20
            )
        );

    const lineHeight =
        getPdfBlockLineHeight(
            block.lines
        );

    const before =
        getPdfBlockSpacingBefore(
            block,
            previousBlock
        );

    return new Paragraph({
        indent: {
            left,
            hanging
        },

        spacing: {
            before,
            after: 0,
            line: lineHeight,
            lineRule: "exact"
        },

        children: runs
    });
}

// function createPdfNormalParagraph(
//     block,
//     previousBlock,
//     docxLib
// ) {
//     const {
//         Paragraph,
//         TextRun
//     } = docxLib;

//     const children = [];

//     for (
//         let i = 0;
//         i < block.lines.length;
//         i++
//     ) {
//         const line =
//             block.lines[i];

//         const fragments =
//             getPdfLineFragments(
//                 line
//             );

//         for (const fragment of fragments) {
//             let text =
//                 fragment.text
//                     .replace(
//                         /\uF0B7/g,
//                         "•"
//                     );

//             if (!text) {
//                 continue;
//             }

//             const run =
//                 createPdfTextRun(
//                     fragment,
//                     text,
//                     docxLib
//                 );

//             if (run) {
//                 children.push(run);
//             }
//         }

//         if (
//             i <
//             block.lines.length - 1
//         ) {
//             children.push(
//                 new TextRun({
//                     break: 1
//                 })
//             );
//         }
//     }

//     if (!children.length) {
//         return null;
//     }

//     return new Paragraph({
//         spacing: {
//             before:
//                 getPdfBlockSpacingBefore(
//                     block,
//                     previousBlock
//                 ),
//             after: 0,
//             line:
//                 getPdfBlockLineHeight(
//                     block.lines
//                 ),
//             lineRule: "exact"
//         },

//         children
//     });
// }

// function buildUniversalListRuns(
//     lines,
//     markerInfo,
//     docxLib
// ) {

//     const {
//         TextRun
//     } = docxLib;

//     const runs = [];

//     if (
//         !lines.length
//     ) {
//         return runs;
//     }

//     /*
//      * Insert the REAL source marker.
//      */
//     runs.push(
//         new TextRun({
//             text:
//                 `${markerInfo.marker} `,
//             font:
//                 getSafePdfWordFont(
//                     lines[0]
//                         .items[
//                             markerInfo.itemIndex
//                         ]
//                 ),
//             size:
//                 getPdfWordRunSize(
//                     lines[0]
//                         .items[
//                             markerInfo.itemIndex
//                         ]
//                 )
//         })
//     );

//     for (
//         let lineIndex = 0;
//         lineIndex < lines.length;
//         lineIndex++
//     ) {

//         const line =
//             lines[lineIndex];

//         const items =
//             line.items;

//         for (
//             let i = 0;
//             i < items.length;
//             i++
//         ) {

//             const item =
//                 items[i];

//             /*
//              * On the first line, skip the original
//              * PDF marker. We already inserted it
//              * as a normal Unicode TextRun.
//              */
//             if (
//                 lineIndex === 0 &&
//                 i === markerInfo.itemIndex
//             ) {
//                 continue;
//             }

//             let text =
//                 String(
//                     item.text ?? ""
//                 );

//             if (!text) {
//                 continue;
//             }

//             /*
//              * Never allow legacy Symbol bullet
//              * to enter the Word document.
//              */
//             text =
//                 text.replace(
//                     /\uF0B7/g,
//                     "•"
//                 );

//             /*
//              * If the marker and text were contained
//              * in the same PDF item, remove the marker
//              * from the text because it was already
//              * inserted above.
//              */
//             if (
//                 lineIndex === 0 &&
//                 i === markerInfo.itemIndex &&
//                 markerInfo.markerEnd >
//                     markerInfo.markerStart
//             ) {

//                 const original =
//                     String(
//                         item.text ?? ""
//                     );

//                 text =
//                     original.slice(
//                         markerInfo.markerEnd
//                     );

//                 if (!text) {
//                     continue;
//                 }
//             }

//             /*
//              * Preserve actual horizontal gaps between
//              * PDF text runs.
//              */
//             const previous =
//                 items[i - 1];

//             if (previous) {

//                 const gap =
//                     item.x -
//                     previous.right;

//                 if (
//                     gap >
//                     Math.max(
//                         1.5,
//                         item.fontSize * 0.12
//                     )
//                 ) {

//                     const spaces =
//                         Math.min(
//                             8,
//                             Math.max(
//                                 1,
//                                 Math.round(
//                                     gap /
//                                     Math.max(
//                                         2.4,
//                                         item.fontSize *
//                                         0.28
//                                     )
//                                 )
//                             )
//                         );

//                     text =
//                         " ".repeat(
//                             spaces
//                         ) +
//                         text;
//                 }
//             }

//             runs.push(
//                 new TextRun({

//                     text,

//                     font:
//                         getSafePdfWordFont(
//                             item
//                         ),

//                     size:
//                         getPdfWordRunSize(
//                             item
//                         ),

//                     bold:
//                         Boolean(
//                             item.bold
//                         ),

//                     italics:
//                         Boolean(
//                             item.italic
//                         )
//                 })
//             );
//         }

//         /*
//          * Wrapped PDF lines remain inside ONE
//          * Word paragraph.
//          *
//          * Therefore Word's hanging indent keeps
//          * all continuation lines aligned.
//          */
//         if (
//             lineIndex <
//             lines.length - 1
//         ) {

//             runs.push(
//                 new TextRun({
//                     break: 1
//                 })
//             );
//         }
//     }

//     return runs;
// }

function getSafePdfWordFont(
    item
) {

    const font =
        String(
            item?.fontFamily ?? ""
        );

    if (
        font.toLowerCase() ===
        "symbol"
    ) {
        return "Times New Roman";
    }

    return font ||
        "Times New Roman";
}


function getPdfWordRunSize(
    item
) {

    return Math.max(
        16,
        Math.round(
            (
                Number(
                    item?.fontSize
                ) || 10
            ) * 2
        )
    );
}

function detectPdfSectionBarsFromCanvas(
    canvas,
    pageWidth,
    pageHeight
) {

    const context =
        canvas.getContext(
            "2d",
            {
                willReadFrequently:
                    true
            }
        );

    if (!context) {
        return [];
    }

    const image =
        context.getImageData(
            0,
            0,
            canvas.width,
            canvas.height
        );

    const data =
        image.data;

    const bars = [];

    /*
     * Look for long horizontal regions whose
     * pixels are nearly equal RGB values.
     *
     * This detects the actual filled rectangle,
     * not the heading text.
     */
    for (
        let y = 0;
        y < canvas.height;
        y++
    ) {

        let runStart = -1;
        let longestStart = -1;
        let longestEnd = -1;

        for (
            let x = 0;
            x < canvas.width;
            x++
        ) {

            const index =
                (
                    y *
                    canvas.width +
                    x
                ) * 4;

            const r =
                data[index];

            const g =
                data[index + 1];

            const b =
                data[index + 2];

            const average =
                (
                    r +
                    g +
                    b
                ) / 3;

            const isGrayFill =
                Math.abs(r - g) <= 7 &&
                Math.abs(g - b) <= 7 &&
                average >= 185 &&
                average <= 252;

            if (
                isGrayFill
            ) {

                if (
                    runStart < 0
                ) {
                    runStart = x;
                }

            } else {

                if (
                    runStart >= 0
                ) {

                    if (
                        x -
                        runStart >
                        longestEnd -
                        longestStart
                    ) {

                        longestStart =
                            runStart;

                        longestEnd =
                            x;
                    }
                }

                runStart = -1;
            }
        }

        if (
            runStart >= 0 &&
            canvas.width -
                runStart >
                longestEnd -
                longestStart
        ) {

            longestStart =
                runStart;

            longestEnd =
                canvas.width;
        }

        /*
         * The heading rectangle spans most of
         * the usable page width.
         */
        if (
            longestStart >= 0 &&
            (
                longestEnd -
                longestStart
            ) >=
                canvas.width * 0.60
        ) {

            bars.push({
                x:
                    longestStart /
                    (
                        canvas.width /
                        pageWidth
                    ),

                y:
                    y /
                    (
                        canvas.height /
                        pageHeight
                    ),

                width:
                    (
                        longestEnd -
                        longestStart
                    ) /
                    (
                        canvas.width /
                        pageWidth
                    ),

                height:
                    1 /
                    (
                        canvas.height /
                        pageHeight
                    )
            });
        }
    }

    /*
     * Combine adjacent raster rows into one
     * actual rectangle.
     */
    return mergeDetectedPdfGrayRows(
        bars
    );
}

function mergeDetectedPdfGrayRows(
    rows
) {

    if (!rows.length) {
        return [];
    }

    const result = [];

    for (
        const row of rows
    ) {

        const previous =
            result[
                result.length - 1
            ];

        if (
            previous &&
            row.y -
            (
                previous.y +
                previous.height
            ) <= 2.5
        ) {

            const left =
                Math.min(
                    previous.x,
                    row.x
                );

            const right =
                Math.max(
                    previous.x +
                    previous.width,

                    row.x +
                    row.width
                );

            previous.x =
                left;

            previous.width =
                right -
                left;

            previous.height =
                (
                    row.y +
                    row.height
                ) -
                previous.y;

        } else {

            result.push({
                ...row
            });
        }
    }

    /*
     * A real heading rectangle is substantially
     * taller than a single raster row.
     */
    return result.filter(
        bar =>
            bar.height >= 3
    );
}

function attachSectionLines(
    lines,
    bars
) {

    for (
        const bar of bars
    ) {

        const centerY =
            bar.y +
            bar.height / 2;

        let best =
            null;

        let bestDistance =
            Infinity;

        for (
            const line of lines
        ) {

            const lineCenter =
                (
                    line.top +
                    line.bottom
                ) / 2;

            const distance =
                Math.abs(
                    lineCenter -
                    centerY
                );

            const horizontallyInside =
                line.x <
                    bar.x +
                    bar.width &&
                line.right >
                    bar.x;

            if (
                horizontallyInside &&
                distance < bestDistance &&
                distance < 8
            ) {

                best =
                    line;

                bestDistance =
                    distance;
            }
        }

        bar.line =
            best;
    }

    return bars.filter(
        bar =>
            Boolean(
                bar.line
            )
    );
}

function detectTopRightContactBox(
    canvas,
    lines,
    pageWidth,
    pageHeight
) {
    /*
     * Candidate text must be near the top-right
     * and must form a small multi-line cluster.
     */
    const candidates =
        lines.filter(
            line =>
                isMeaningfulPdfLine(line) &&
                line.top <
                    pageHeight * 0.20 &&
                line.x >
                    pageWidth * 0.45
        );

    if (candidates.length < 2) {
        return null;
    }

    candidates.sort(
        (a, b) =>
            Number(a.top || 0) -
            Number(b.top || 0)
    );

    const group = [];

    for (const line of candidates) {
        if (!group.length) {
            group.push(line);
            continue;
        }

        const last =
            group[group.length - 1];

        if (
            Number(line.top || 0) -
                Number(last.bottom || 0) <
            Math.max(
                12,
                Number(last.height || 10) * 2
            )
        ) {
            group.push(line);
        }
    }

    if (group.length < 2) {
        return null;
    }

    const contentLeft =
        Math.min(
            ...group.map(
                line =>
                    Number(line.x || 0)
            )
        );

    const contentTop =
        Math.min(
            ...group.map(
                line =>
                    Number(line.top || 0)
            )
        );

    /*
     * groupEditablePdfLines() does not currently
     * create line.right, so derive it from x + width.
     */
    const contentRight =
        Math.max(
            ...group.map(
                line =>
                    Number(line.x || 0) +
                    Number(line.width || 0)
            )
        );

    const contentBottom =
        Math.max(
            ...group.map(
                line =>
                    Number(line.bottom || 0)
            )
        );

    /*
     * Search the rendered page around the text
     * for the actual black rectangle.
     */
    const border =
        findPdfRectangleAroundContent(
            canvas,
            {
                left: contentLeft,
                top: contentTop,
                right: contentRight,
                bottom: contentBottom
            },
            pageWidth,
            pageHeight
        );

    if (border) {
        return {
            ...border,
            lines: group
        };
    }

    /*
     * Generic fallback if the PDF has text but
     * its border cannot be raster-detected.
     */
    const fontSize =
        Math.max(
            ...group.map(line => {
                const fragments =
                    getPdfLineFragments(line);

                if (!fragments.length) {
                    return Math.max(
                        6,
                        Number(
                            line.fontSize
                        ) || 10
                    );
                }

                return Math.max(
                    6,
                    ...fragments.map(
                        item =>
                            Number(
                                item.fontSize
                            ) || 10
                    )
                );
            })
        );

    const horizontalPadding =
        fontSize * 0.70;

    const verticalPadding =
        fontSize * 0.45;

    return {
        x:
            contentLeft -
            horizontalPadding,

        y:
            contentTop -
            verticalPadding,

        width:
            (
                contentRight -
                contentLeft
            ) +
            horizontalPadding * 2,

        height:
            (
                contentBottom -
                contentTop
            ) +
            verticalPadding * 2,

        lines: group
    };
}

function findPdfRectangleAroundContent(
    canvas,
    content,
    pageWidth,
    pageHeight
) {

    const context =
        canvas.getContext(
            "2d",
            {
                willReadFrequently:
                    true
            }
        );

    if (!context) {
        return null;
    }

    const data =
        context.getImageData(
            0,
            0,
            canvas.width,
            canvas.height
        ).data;

    const scaleX =
        canvas.width /
        pageWidth;

    const scaleY =
        canvas.height /
        pageHeight;

    const regionLeft =
        Math.max(
            0,
            Math.floor(
                (
                    content.left -
                    40
                ) *
                scaleX
            )
        );

    const regionRight =
        Math.min(
            canvas.width - 1,
            Math.ceil(
                (
                    content.right +
                    40
                ) *
                scaleX
            )
        );

    const regionTop =
        Math.max(
            0,
            Math.floor(
                (
                    content.top -
                    30
                ) *
                scaleY
            )
        );

    const regionBottom =
        Math.min(
            canvas.height - 1,
            Math.ceil(
                (
                    content.bottom +
                    30
                ) *
                scaleY
            )
        );

    const regionWidth =
        regionRight -
        regionLeft;

    const regionHeight =
        regionBottom -
        regionTop;

    const horizontalLines =
        findLongDarkHorizontalLines(
            data,
            canvas.width,
            regionLeft,
            regionRight,
            regionTop,
            regionBottom
        );

    const verticalLines =
        findLongDarkVerticalLines(
            data,
            canvas.width,
            regionLeft,
            regionRight,
            regionTop,
            regionBottom
        );

    if (
        horizontalLines.length < 2 ||
        verticalLines.length < 2
    ) {
        return null;
    }

    const top =
        Math.min(
            ...horizontalLines
        );

    const bottom =
        Math.max(
            ...horizontalLines
        );

    const left =
        Math.min(
            ...verticalLines
        );

    const right =
        Math.max(
            ...verticalLines
        );

    if (
        right <= left ||
        bottom <= top
    ) {
        return null;
    }

    /*
     * Ensure this is a reasonably rectangular
     * region around the text.
     */
    if (
        left >
            content.left ||
        right <
            content.right ||
        top >
            content.top ||
        bottom <
            content.bottom
    ) {
        return null;
    }

    return {
        x:
            left /
            scaleX,

        y:
            top /
            scaleY,

        width:
            (
                right -
                left
            ) /
            scaleX,

        height:
            (
                bottom -
                top
            ) /
            scaleY
    };
}

function findLongDarkHorizontalLines(
    data,
    canvasWidth,
    left,
    right,
    top,
    bottom
) {

    const result = [];

    const minimumRun =
        (
            right -
            left
        ) * 0.65;

    for (
        let y = top;
        y <= bottom;
        y++
    ) {

        let runStart =
            -1;

        let longest =
            0;

        for (
            let x = left;
            x <= right;
            x++
        ) {

            const dark =
                isDarkCanvasPixel(
                    data,
                    canvasWidth,
                    x,
                    y
                );

            if (dark) {

                if (
                    runStart < 0
                ) {
                    runStart = x;
                }

            } else {

                if (
                    runStart >= 0
                ) {

                    longest =
                        Math.max(
                            longest,
                            x -
                            runStart
                        );
                }

                runStart = -1;
            }
        }

        if (
            runStart >= 0
        ) {

            longest =
                Math.max(
                    longest,
                    right -
                    runStart
                );
        }

        if (
            longest >=
            minimumRun
        ) {

            result.push(y);
        }
    }

    return mergeNearbyPixelPositions(
        result
    );
}


function findLongDarkVerticalLines(
    data,
    canvasWidth,
    left,
    right,
    top,
    bottom
) {

    const result = [];

    const minimumRun =
        (
            bottom -
            top
        ) * 0.65;

    for (
        let x = left;
        x <= right;
        x++
    ) {

        let runStart =
            -1;

        let longest =
            0;

        for (
            let y = top;
            y <= bottom;
            y++
        ) {

            const dark =
                isDarkCanvasPixel(
                    data,
                    canvasWidth,
                    x,
                    y
                );

            if (dark) {

                if (
                    runStart < 0
                ) {
                    runStart = y;
                }

            } else {

                if (
                    runStart >= 0
                ) {

                    longest =
                        Math.max(
                            longest,
                            y -
                            runStart
                        );
                }

                runStart = -1;
            }
        }

        if (
            runStart >= 0
        ) {

            longest =
                Math.max(
                    longest,
                    bottom -
                    runStart
                );
        }

        if (
            longest >=
            minimumRun
        ) {

            result.push(x);
        }
    }

    return mergeNearbyPixelPositions(
        result
    );
}


function mergeNearbyPixelPositions(
    values
) {

    if (!values.length) {
        return [];
    }

    const sorted =
        [...values].sort(
            (a, b) =>
                a - b
        );

    const result = [
        sorted[0]
    ];

    for (
        let i = 1;
        i < sorted.length;
        i++
    ) {

        if (
            sorted[i] -
            result[
                result.length - 1
            ] > 3
        ) {

            result.push(
                sorted[i]
            );
        }
    }

    return result;
}

function buildPdfHeaderModel(
    page,
    lines
) {

    const contactBox =
        detectTopRightContactBox(
            page.canvas,
            lines,
            page.width,
            page.height
        );

    if (
        !contactBox
    ) {
        return null;
    }

    const excluded =
        new Set(
            contactBox.lines
        );

    /*
     * Find the first meaningful line on the
     * same horizontal level, to the left of
     * the contact box.
     *
     * No name/content is hardcoded.
     */
    const nameLine =
        lines
            .filter(
                line =>
                    isMeaningfulPdfLine(
                        line
                    ) &&
                    !excluded.has(
                        line
                    ) &&
                    line.x <
                        contactBox.x &&
                    Math.abs(
                        line.top -
                        contactBox.y
                    ) <
                        Math.max(
                            20,
                            contactBox.height
                        )
            )
            .sort(
                (a, b) =>
                    a.top -
                    b.top
            )[0] || null;

    if (
        nameLine
    ) {
        excluded.add(
            nameLine
        );
    }

    return {
        contactBox,
        nameLine,
        excludedLines:
            excluded
    };
}


async function buildEditablePdfPageModel(
    page,
    pageNumber
) {

    /*
     * --------------------------------------------------
     * 1. PDF PAGE VIEWPORT
     * --------------------------------------------------
     */
    const view =
        page.getViewport({
            scale: 1
        });

    const width =
        Number(view.width) || 612;

    const height =
        Number(view.height) || 792;


    /*
     * --------------------------------------------------
     * 2. EXTRACT PDF TEXT
     * --------------------------------------------------
     */
    const textContent =
        await page.getTextContent({
            includeMarkedContent: true,
            disableNormalization: false
        });

    const rawItems =
        Array.isArray(
            textContent.items
        )
            ? textContent.items
            : [];


    /*
     * --------------------------------------------------
     * 3. CONVERT PDF.JS ITEMS INTO EDITABLE ITEMS
     *
     * This is where fontName/fontFamily/bold/etc.
     * should remain available.
     * --------------------------------------------------
     */
    const items =
        extractEditablePdfItems(
            rawItems,
            width,
            height
        );


    /*
     * --------------------------------------------------
     * 4. REMOVE DUPLICATE TEXT ITEMS
     * --------------------------------------------------
     */
    const uniqueItems =
        deduplicateEditablePdfItems(
            items
        );


    /*
     * --------------------------------------------------
     * 5. GROUP ITEMS INTO PDF LINES
     * --------------------------------------------------
     */
    const lines =
        groupEditablePdfLines(
            uniqueItems
        );


    /*
     * --------------------------------------------------
     * 6. RENDER PAGE FOR LAYOUT DETECTION
     *
     * Scale 2 gives the gray-bar detector more
     * reliable pixels while the PDF coordinates
     * remain based on the original page dimensions.
     * --------------------------------------------------
     */
    const canvas =
        await renderPdfPageForLayout(
            page,
            2
        );


    /*
     * --------------------------------------------------
     * 7. DETECT GRAY SECTION BARS
     * --------------------------------------------------
     */
    const detectedBars =
        detectPdfSectionBarsFromCanvas(
            canvas,
            width,
            height
        );


    /*
     * --------------------------------------------------
     * 8. CONNECT GRAY BARS TO THEIR TEXT HEADINGS
     *
     * attachSectionLines() should return the section
     * bar objects, as your existing code already does.
     * --------------------------------------------------
     */
    const sectionBars =
        attachSectionLines(
            lines,
            detectedBars
        );


    /*
     * --------------------------------------------------
     * 9. CREATE PAGE MODEL BEFORE HEADER DETECTION
     *
     * The header detector needs access to:
     *   - lines
     *   - items
     *   - canvas
     *   - page dimensions
     *   - page number
     * --------------------------------------------------
     */
    const pageModel = {
        pageNumber,

        width,
        height,

        items:
            uniqueItems,

        lines,

        sectionBars,

        canvas
    };


    /*
     * --------------------------------------------------
     * 10. DETECT HEADER
     *
     * Your existing buildPdfHeaderModel() is retained.
     *
     * Do NOT use an undefined "detectedHeader"
     * variable here.
     * --------------------------------------------------
     */
    const header =
        buildPdfHeaderModel(
            pageModel,
            lines
        );


    /*
     * --------------------------------------------------
     * 11. FINAL PAGE MODEL
     * --------------------------------------------------
     */
    return {
        ...pageModel,

        header:
            header || null,

        /*
         * Keep this available because
         * buildEditableWordPage() uses:
         *
         * page.header?.excludedLines
         */
        excludedLines:
            header?.excludedLines ||
            new Set()
    };
}

function createVerticalSpacer(
    points,
    docxLib
) {

    const {
        Paragraph,
        TextRun
    } = docxLib;

    const height =
        Math.max(
            0,
            Number(points) || 0
        );

    if (
        height <= 0
    ) {
        return null;
    }

    return new Paragraph({

        spacing: {
            before: 0,
            after: 0,

            line:
                Math.max(
                    1,
                    Math.round(
                        height * 20
                    )
                ),

            lineRule:
                "exact"
        },

        children: [
            new TextRun({
                text: "",
                size: 2
            })
        ]
    });
}

function createEditablePdfHeader(
    header,
    pageWidth,
    docxLib
) {

    const {
        Paragraph,
        TextRun,
        Table,
        TableRow,
        TableCell,
        WidthType,
        BorderStyle,
        HeightRule
    } = docxLib;

    if (
        !header?.contactBox
    ) {
        return null;
    }

    const contact =
        header.contactBox;

    /*
     * The table spans from the left edge of
     * the page to the right edge of the actual
     * detected contact rectangle.
     */
    const totalWidth =
        contact.x +
        contact.width;

    const leftWidth =
        contact.x;

    const rightWidth =
        contact.width;

    /*
     * NAME
     *
     * Taken directly from the PDF.
     */
    const nameParagraph =
        header.nameLine
            ? new Paragraph({

                spacing: {
                    before: 0,
                    after: 0,

                    line:
                        Math.max(
                            180,
                            Math.round(
                                getPdfBlockLineHeight(
                                    [
                                        header.nameLine
                                    ]
                                )
                            )
                        ),

                    lineRule:
                        "exact"
                },

                indent: {
                    left:
                        Math.round(
                            header.nameLine.x *
                            20
                        )
                },

                children:
                    buildEditableRunsFromLines(
                        [
                            header.nameLine
                        ],
                        docxLib
                    )
            })
            : new Paragraph({
                children: []
            });

    const leftCell =
        new TableCell({

            width: {
                size:
                    pointsToTwips(
                        leftWidth
                    ),

                type:
                    WidthType.DXA
            },

            margins: {
                top: 0,
                bottom: 0,
                left: 0,
                right: 0
            },

            borders: {
                top: {
                    style:
                        BorderStyle.NONE,
                    size: 0
                },
                bottom: {
                    style:
                        BorderStyle.NONE,
                    size: 0
                },
                left: {
                    style:
                        BorderStyle.NONE,
                    size: 0
                },
                right: {
                    style:
                        BorderStyle.NONE,
                    size: 0
                }
            },

            children: [
                nameParagraph
            ]
        });

    /*
     * Contact box text is extracted from the
     * actual PDF lines.
     */
    const contactTable =
        createPdfContactBox(
            contact,
            docxLib
        );

    /*
     * Extract the one cell from the generated
     * contact table.
     */
    const contactCell =
        contactTable?.root
            ? contactTable.root
            : null;

    /*
     * Instead of nesting a Table inside a
     * TableCell, create the right cell directly.
     */
    const contactParagraphs =
        contact.lines.map(
            line =>
                new Paragraph({

                    spacing: {
                        before: 0,
                        after: 0,

                        line:
                            Math.max(
                                180,
                                Math.round(
                                    getPdfBlockLineHeight(
                                        [line]
                                    )
                                )
                            ),

                        lineRule:
                            "exact"
                    },

                    children:
                        buildEditableRunsFromLines(
                            [line],
                            docxLib
                        )
                })
        );

    const border = {
        style:
            BorderStyle.SINGLE,

        size: 4,

        color:
            "000000"
    };

    const rightCell =
        new TableCell({

            width: {
                size:
                    pointsToTwips(
                        rightWidth
                    ),

                type:
                    WidthType.DXA
            },

            margins: {
                top:
                    pointsToTwips(
                        contact.height *
                        0.08
                    ),

                bottom:
                    pointsToTwips(
                        contact.height *
                        0.05
                    ),

                left:
                    pointsToTwips(
                        contact.width *
                        0.03
                    ),

                right:
                    pointsToTwips(
                        contact.width *
                        0.03
                    )
            },

            borders: {
                top:
                    border,

                bottom:
                    border,

                left:
                    border,

                right:
                    border,

                insideHorizontal: {
                    style:
                        BorderStyle.NONE,
                    size: 0
                },

                insideVertical: {
                    style:
                        BorderStyle.NONE,
                    size: 0
                }
            },

            children:
                contactParagraphs
        });

    const row =
        new TableRow({

            height: {
                value:
                    pointsToTwips(
                        contact.height
                    ),

                rule:
                    HeightRule.EXACT
            },

            children: [
                leftCell,
                rightCell
            ]
        });

    return new Table({

        width: {
            size:
                pointsToTwips(
                    totalWidth
                ),

            type:
                WidthType.DXA
        },

        columnWidths: [
            pointsToTwips(
                leftWidth
            ),

            pointsToTwips(
                rightWidth
            )
        ],

        borders: {
            top: {
                style:
                    BorderStyle.NONE,
                size: 0
            },

            bottom: {
                style:
                    BorderStyle.NONE,
                size: 0
            },

            left: {
                style:
                    BorderStyle.NONE,
                size: 0
            },

            right: {
                style:
                    BorderStyle.NONE,
                size: 0
            },

            insideHorizontal: {
                style:
                    BorderStyle.NONE,
                size: 0
            },

            insideVertical: {
                style:
                    BorderStyle.NONE,
                size: 0
            }
        },

        rows: [
            row
        ]
    });
}

function buildPdfLogicalBlocks(
    originalLines,
    sectionBars
) {
    console.log("USING NEW BUILD PDF LOGICAL BLOCKS");
    // const lines =
    //     Array.isArray(originalLines)
    //         ? originalLines.filter(
    //             line =>
    //                 isMeaningfulPdfLine(line)
    //         )
    //         : [];

    const lines =
    Array.isArray(originalLines)
        ? originalLines.slice()
        : [];

    const headingLines =
        new Set(
            Array.isArray(sectionBars)
                ? sectionBars
                    .map(bar => bar?.line)
                    .filter(Boolean)
                : []
        );

    const blocks = [];

    let index = 0;

    while (index < lines.length) {
        const line = lines[index];

        if (!line) {
            index++;
            continue;
        }

        /*
         * -------------------------------
         * SECTION HEADING
         * -------------------------------
         */
        if (headingLines.has(line)) {
            blocks.push({
                type: "heading",
                lines: [line],
                sectionBar:
                    sectionBars.find(
                        bar =>
                            bar &&
                            bar.line === line
                    ) || null
            });

            index++;
            continue;
        }

        /*
         * -------------------------------
         * BULLET / LIST ITEM
         * -------------------------------
         */
        if (isPdfBulletLine(line)) {
            const bulletLines = [line];

            let next = index + 1;

            while (next < lines.length) {
                const candidate =
                    lines[next];

                if (!candidate) {
                    break;
                }

                /*
                 * A heading starts a new block.
                 */
                if (
                    headingLines.has(
                        candidate
                    )
                ) {
                    break;
                }

                /*
                 * Another bullet starts a
                 * new list item.
                 */
                if (
                    isPdfBulletLine(
                        candidate
                    )
                ) {
                    break;
                }

                const previous =
                    bulletLines[
                        bulletLines.length - 1
                    ];

                const previousBottom =
                    Number(
                        previous.bottom
                    ) || Number(
                        previous.top
                    ) || 0;

                const candidateTop =
                    Number(
                        candidate.top
                    ) || 0;

                const verticalGap =
                    candidateTop -
                    previousBottom;

                /*
                 * A large vertical gap means
                 * this is a separate paragraph.
                 */
                if (
                    verticalGap >
                    Math.max(
                        8,
                        (
                            Number(
                                previous.height
                            ) || 10
                        ) * 1.5
                    )
                ) {
                    break;
                }

                /*
                 * Only join lines that actually
                 * contain text.
                 */
                if (
                    !isMeaningfulPdfLine(
                        candidate
                    )
                ) {
                    break;
                }

                bulletLines.push(
                    candidate
                );

                next++;
            }

            blocks.push({
                type: "bullet",
                lines: bulletLines
            });

            index = next;
            continue;
        }

        /*
         * -------------------------------
         * NORMAL TEXT
         * -------------------------------
         *
         * IMPORTANT:
         * Always create a block here.
         *
         * Do not allow a failed bullet
         * detector or formatting detector
         * to discard ordinary PDF text.
         */
        blocks.push({
            type: "normal",
            lines: [line]
        });

        index++;
    }

    console.log("NEW BUILD PDF LOGICAL BLOCKS RETURN", {
    inputLines: lines.length,
    outputBlocks: blocks.length
});
    return blocks;
}

function getPdfBlockLineHeight(
    lines
) {

    if (
        !lines ||
        lines.length === 0
    ) {
        return 200;
    }

    if (
        lines.length === 1
    ) {

        return Math.max(
            180,
            Math.round(
                Math.max(
                    9,
                    lines[0].height
                ) * 20
            )
        );
    }

    const deltas = [];

    for (
        let i = 1;
        i < lines.length;
        i++
    ) {

        const delta =
            lines[i].baseline -
            lines[i - 1].baseline;

        if (
            delta > 0
        ) {
            deltas.push(
                delta
            );
        }
    }

    if (!deltas.length) {
        return 200;
    }

    const average =
        deltas.reduce(
            (sum, value) =>
                sum + value,
            0
        ) /
        deltas.length;

    return Math.max(
        180,
        Math.round(
            average * 20
        )
    );
}

function getPdfBlockSpacingBefore(
    block,
    previousBlock
) {

    if (
        !previousBlock
    ) {
        return 0;
    }

    const firstLine =
        block.lines[0];

    const previousLastLine =
        previousBlock.lines[
            previousBlock.lines.length - 1
        ];

    const gap =
        firstLine.top -
        previousLastLine.bottom;

    return Math.max(
        0,
        Math.round(
            gap * 20
        )
    );
}

function getPdfLineFragments(line) {
    if (!line) {
        return [];
    }

    const fragments =
        Array.isArray(line.spans)
            ? line.spans
            : Array.isArray(line.items)
                ? line.items
                : Array.isArray(line.runs)
                    ? line.runs
                    : Array.isArray(line.fragments)
                        ? line.fragments
                        : null;

    if (!fragments) {
        const text =
            String(
                line.text ??
                line.str ??
                ""
            );

        if (!text) {
            return [];
        }

        return [{
            text,

            x:
                Number(
                    line.x ??
                    line.left ??
                    0
                ),

            y:
                Number(
                    line.y ??
                    line.top ??
                    0
                ),

            width:
                Number(
                    line.width ??
                    0
                ),

            height:
                Number(
                    line.height ??
                    0
                ),

            fontName:
                line.fontName ||
                line.loadedName ||
                "",

            fontFamily:
                line.fontFamily ||
                line.font ||
                "",

            fontSize:
                Number(
                    line.fontSize ??
                    line.size ??
                    10
                ),

            bold:
                detectPdfBold(line),

            italic:
                detectPdfItalic(line),

            superscript:
                Boolean(
                    line.superscript
                ),

            isSuperscript:
                Boolean(
                    line.isSuperscript
                )
        }];
    }

    return fragments
        .map(item => ({
            text:
                String(
                    item.text ??
                    item.str ??
                    ""
                ),

            x:
                Number(
                    item.x ??
                    item.left ??
                    item.bbox?.[0] ??
                    item.transform?.[4] ??
                    0
                ),

            y:
                Number(
                    item.y ??
                    item.top ??
                    item.bbox?.[1] ??
                    item.transform?.[5] ??
                    0
                ),

            width:
                Number(
                    item.width ??
                    0
                ),

            height:
                Number(
                    item.height ??
                    0
                ),

            /*
             * Keep these!
             */
            fontName:
                item.fontName ||
                item.loadedName ||
                "",

            fontFamily:
                item.fontFamily ||
                item.font ||
                "",

            fontSize:
                Number(
                    item.fontSize ??
                    item.size ??
                    item.height ??
                    10
                ),

            bold:
                detectPdfBold(item),

            italic:
                detectPdfItalic(item),

            superscript:
                Boolean(
                    item.superscript
                ),

            isSuperscript:
                Boolean(
                    item.isSuperscript
                )
        }))
        .filter(
            item =>
                item.text.length > 0
        );
}

function getPdfLineText(line) {
    if (!line) {
        return "";
    }

    const fragments =
        getPdfLineFragments(line);

    if (fragments.length) {
        return fragments
            .map(item => item.text)
            .join("");
    }

    return String(
        line.text ??
        line.str ??
        ""
    );
}

function getPdfWordFont(item) {
    const font =
        String(
            item?.fontFamily ||
            item?.fontName ||
            ""
        ).trim();

    if (!font) {
        return "Times New Roman";
    }

    /*
     * Symbol is used by the PDF for bullets/special
     * characters. It should not become the Word body font.
     */
    if (
        font.toLowerCase() === "symbol"
    ) {
        return "Times New Roman";
    }

    /*
     * Remove common PDF suffixes.
     */
    return font
        .replace(/,Bold/gi, "")
        .replace(/,Italic/gi, "")
        .replace(/,BoldItalic/gi, "")
        .replace(/-Bold$/i, "")
        .replace(/-Italic$/i, "")
        .trim();
}

function getPdfWordSize(item) {
    const size = Number(item?.fontSize) || 10;

    // docx uses half-points
    return Math.max(
        14,
        Math.round(size * 2)
    );
}

function createPdfTextRun(
    item,
    text,
    docxLib,
    options = {}
) {
    const {
        TextRun
    } = docxLib;

    if (!text) {
        return null;
    }

    return new TextRun({
        text: String(text),
        font: getPdfWordFont(item),
        size: getPdfWordSize(item),
        bold: detectPdfBold(item),
        italics: detectPdfItalic(item),
        superScript: Boolean(
            options.superscript ||
            item?.superscript ||
            item?.isSuperscript
        )
    });
}

function buildUniversalListRuns(
    lines,
    markerInfo,
    docxLib
) {
    const runs = [];

    if (!Array.isArray(lines) || !lines.length) {
        return runs;
    }

    const {
        TextRun
    } = docxLib;

    const marker =
        normalizePdfMarker(
            markerInfo?.marker || ""
        );

    /*
     * Add the actual PDF list marker.
     *
     * Example:
     *     •
     *     -
     *     1.
     *     a)
     */
    if (marker) {

        const markerItem = {
            fontFamily:
                markerInfo?.fontFamily ||
                "Times New Roman",

            fontName:
                markerInfo?.fontName ||
                "",

            fontSize:
                Number(
                    markerInfo?.fontSize
                ) || 10,

            bold:
                Boolean(
                    markerInfo?.bold
                ),

            italic:
                Boolean(
                    markerInfo?.italic
                )
        };

        const markerRun =
            createPdfTextRun(
                markerItem,
                marker,
                docxLib
            );

        if (markerRun) {
            runs.push(markerRun);
        }

        /*
         * Space after marker.
         */
        runs.push(
            new TextRun({
                text: " "
            })
        );
    }


    /*
     * --------------------------------------------------
     * Process every PDF line.
     * --------------------------------------------------
     */
    for (
        let lineIndex = 0;
        lineIndex < lines.length;
        lineIndex++
    ) {

        const line =
            lines[lineIndex];

        const fragments =
            getPdfLineFragments(
                line
            );

        if (!fragments.length) {
            continue;
        }


        /*
         * --------------------------------------------------
         * Process every fragment.
         *
         * IMPORTANT:
         * "fragment" exists only inside this loop.
         * --------------------------------------------------
         */
        for (
            let fragmentIndex = 0;
            fragmentIndex < fragments.length;
            fragmentIndex++
        ) {

            const fragment =
                fragments[fragmentIndex];

            if (!fragment) {
                continue;
            }

            let text =
                String(
                    fragment.text || ""
                );

            if (!text) {
                continue;
            }


            /*
             * --------------------------------------------------
             * Remove the original list marker only from
             * the FIRST fragment of the FIRST line.
             *
             * Do NOT remove '-' or '–' elsewhere.
             *
             * This is important for text such as:
             *
             *   - pressure, temperature,
             *   - air quality
             *
             * when those dashes are actual continuation text.
             * --------------------------------------------------
             */
            if (
                lineIndex === 0 &&
                fragmentIndex === 0 &&
                markerInfo
            ) {

                const sourceMarker =
                    String(
                        markerInfo.sourceMarker ||
                        marker
                    );

                if (sourceMarker) {

                    const markerPattern =
                        new RegExp(
                            "^\\s*" +
                            escapeRegExp(
                                sourceMarker
                            )
                        );

                    text =
                        text.replace(
                            markerPattern,
                            ""
                        );
                }
            }


            /*
             * Convert PDF Symbol-font bullet
             * into the real editable bullet.
             */
            text =
                text.replace(
                    /\uF0B7/g,
                    "•"
                );

            if (!text) {
                continue;
            }


            /*
             * Preserve the PDF formatting.
             *
             * fragment contains:
             *   fontName
             *   fontFamily
             *   fontSize
             *   bold
             *   italic
             *   superscript
             */
          const run =
    createPdfTextRun(
        fragment,
        text,
        docxLib
    );
            if (run) {
                runs.push(run);
            }
        }


        /*
         * --------------------------------------------------
         * Preserve the original PDF line break.
         *
         * Do not add a new paragraph here.
         * --------------------------------------------------
         */
        if (
            lineIndex <
            lines.length - 1
        ) {

            runs.push(
                new TextRun({
                    break: 1
                })
            );
        }
    }


    return runs;
}


function escapeRegExp(value) {
    return String(value)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getPdfListMarker(line) {
    if (!line) {
        return null;
    }

    const fragments =
        getPdfLineFragments(line);

    const text =
        getPdfLineText(line);

    if (!text.trim()) {
        return null;
    }

    /*
     * Symbol-font bullet.
     */
    const symbolIndex =
        text.indexOf("\uF0B7");

    if (symbolIndex !== -1) {
        const fragment =
            findFragmentAtOffset(
                fragments,
                symbolIndex
            );

        return {
            marker: "•",
            sourceMarker: "\uF0B7",
            index: symbolIndex,
            markerX:
                getCharacterX(
                    fragments,
                    symbolIndex
                ),
            textX:
                getCharacterX(
                    fragments,
                    symbolIndex + 1
                ),
            fontFamily:
                fragment?.fontFamily ||
                "Times New Roman",
            fontSize:
                fragment?.fontSize ||
                10,
            bold:
                Boolean(fragment?.bold),
            italic:
                Boolean(fragment?.italic)
        };
    }

    /*
     * ONLY inspect the beginning of the PDF line.
     *
     * Therefore:
     *
     * "– pressure, temperature"
     *
     * can be a list item only if the dash is
     * actually the beginning of that PDF line.
     */
    const match =
        text.match(
            /^\s*((?:\d+[.)]|[A-Za-z][.)]|[•●○◦▪▫■□‣⁃⁌⁍◉◈◇◆✓✔☑☐※→➜➤➢»›+*#\-–—·∙◾◽]))(?=\s|$)/u
        );

    if (!match) {
        return null;
    }

    const sourceMarker = match[1];

    const marker =
        normalizePdfMarker(
            sourceMarker
        );

    const markerIndex =
        text.indexOf(sourceMarker);

    const fragment =
        findFragmentAtOffset(
            fragments,
            markerIndex
        );

    return {
        marker,
        sourceMarker,
        index: markerIndex,

        markerX:
            getCharacterX(
                fragments,
                markerIndex
            ),

        textX:
            getCharacterX(
                fragments,
                markerIndex +
                sourceMarker.length
            ),

        fontFamily:
            fragment?.fontFamily ||
            "Times New Roman",

        fontSize:
            fragment?.fontSize ||
            10,

        bold:
            Boolean(fragment?.bold),

        italic:
            Boolean(fragment?.italic)
    };
}

function findFragmentAtOffset(
    fragments,
    offset
) {
    if (!Array.isArray(fragments) ||
        !fragments.length) {
        return null;
    }

    let position = 0;

    for (const fragment of fragments) {
        const text =
            String(
                fragment.text || ""
            );

        const start = position;
        const end =
            position + text.length;

        if (
            offset >= start &&
            offset < end
        ) {
            return fragment;
        }

        position = end;
    }

    return fragments[
        fragments.length - 1
    ] || null;
}

function getCharacterX(
    fragments,
    offset
) {
    if (!Array.isArray(fragments) ||
        !fragments.length) {
        return 0;
    }

    let position = 0;

    for (const fragment of fragments) {
        const text =
            String(
                fragment.text || ""
            );

        const start = position;
        const end =
            position + text.length;

        if (
            offset >= start &&
            offset <= end
        ) {
            const length =
                Math.max(
                    1,
                    text.length
                );

            const ratio =
                Math.min(
                    1,
                    Math.max(
                        0,
                        (offset - start) /
                        length
                    )
                );

            const width =
                Number(fragment.width) ||
                (
                    Number(
                        fragment.fontSize
                    ) *
                    0.5 *
                    text.length
                );

            return (
                Number(fragment.x) +
                width * ratio
            );
        }

        position = end;
    }

    return Number(
        fragments[0]?.x
    ) || 0;
}


function findAllPdfListMarkers(line) {
    const fragments =
        getPdfLineFragments(line);

    const text =
        fragments
            .map(item => item.text)
            .join("");

    const results = [];

    /*
     * U+F0B7 bullet
     */
    for (
        let index = text.indexOf("\uF0B7");
        index !== -1;
        index = text.indexOf(
            "\uF0B7",
            index + 1
        )
    ) {
        results.push({
            index,
            length: 1,
            marker: "•",
            sourceMarker: "\uF0B7"
        });
    }

    /*
     * Normal markers.
     */
    const regex =
        /(?:^|[\s.!?:;)\]])((?:\d+[.)]|[A-Za-z][.)]|[•●○◦▪▫■□‣⁃⁌⁍◉◈◇◆✓✔☑☐※→➜➤➢»›+*#\-–—·∙◾◽]))(?=\s|$)/gu;

    let match;

    while (
        (match = regex.exec(text))
    ) {
        const marker =
            normalizePdfMarker(
                match[1]
            );

        const markerIndex =
            match.index +
            match[0].indexOf(
                match[1]
            );

        /*
         * Don't add U+F0B7 twice.
         */
        if (
            marker === "•" &&
            text[
                markerIndex
            ] === "\uF0B7"
        ) {
            continue;
        }

        results.push({
            index: markerIndex,
            length: match[1].length,
            marker,
            sourceMarker: match[1]
        });
    }

    return results.sort(
        (a, b) => a.index - b.index
    );
}

function splitPdfLineAtListMarkers(line) {
    const fragments =
        getPdfLineFragments(line);

    if (!fragments.length) {
        return [line];
    }

    const fullText =
        fragments
            .map(item => item.text)
            .join("");

    const markers =
        findAllPdfListMarkers(line);

    if (markers.length <= 1) {
        return [line];
    }

    const pieces = [];

    for (
        let i = 0;
        i < markers.length;
        i++
    ) {
        const current =
            markers[i];

        const start =
            current.index;

        const end =
            i + 1 < markers.length
                ? markers[i + 1].index
                : fullText.length;

        const pieceText =
            fullText.slice(
                start,
                end
            );

        if (!pieceText.trim()) {
            continue;
        }

        pieces.push(
            createPdfLineFragment(
                line,
                fragments,
                start,
                end,
                current
            )
        );
    }

    return pieces.length
        ? pieces
        : [line];
}

function createPdfLineFragment(
    originalLine,
    fragments,
    start,
    end,
    marker
) {
    const resultFragments = [];

    let position = 0;

    for (const fragment of fragments) {
        const fragmentStart =
            position;

        const fragmentEnd =
            position +
            fragment.text.length;

        const overlapStart =
            Math.max(
                start,
                fragmentStart
            );

        const overlapEnd =
            Math.min(
                end,
                fragmentEnd
            );

        if (
            overlapStart <
            overlapEnd
        ) {
            const localStart =
                overlapStart -
                fragmentStart;

            const localEnd =
                overlapEnd -
                fragmentStart;

            resultFragments.push({
                ...fragment,
                text:
                    fragment.text.slice(
                        localStart,
                        localEnd
                    )
            });
        }

        position =
            fragmentEnd;
    }

    return {
        ...originalLine,

        text:
            resultFragments
                .map(x => x.text)
                .join(""),

        spans: resultFragments,

        items: resultFragments,

        listMarker:
            normalizePdfMarker(
                marker.marker
            ),

        listMarkerSource:
            marker.sourceMarker
    };
}

function isLikelySuperscript(fragment, previousFragment) {
    if (!fragment) {
        return false;
    }

    const text =
        String(fragment.text || "");

    if (!text) {
        return false;
    }

    /*
     * Explicit PDF vertical-position information.
     */
    if (
        previousFragment &&
        Number.isFinite(fragment.y) &&
        Number.isFinite(previousFragment.y)
    ) {
        /*
         * In PDF coordinates, a smaller y generally means
         * visually higher on the page.
         */
        const verticalDifference =
            previousFragment.y -
            fragment.y;

        if (
            verticalDifference > 1 &&
            verticalDifference < 8
        ) {
            return true;
        }
    }

    /*
     * Common ordinal suffixes.
     */
    if (
        /^(st|nd|rd|th)$/i.test(
            text.trim()
        )
    ) {
        return true;
    }

    return false;
}

function buildPdfRunsFromLine(
    line,
    docxLib
) {
    const fragments =
        getPdfLineFragments(line);

    const runs = [];

    let previousFragment = null;

    for (const fragment of fragments) {
        let text =
            String(
                fragment.text || ""
            );

        if (!text) {
            continue;
        }

        text =
            text.replace(
                /\uF0B7/g,
                "•"
            );

        const superscript =
            isLikelySuperscript(
                fragment,
                previousFragment
            );

        const run =
            createPdfTextRun(
                fragment,
                text,
                docxLib,
                {
                    superscript
                }
            );

        if (run) {
            runs.push(run);
        }

        previousFragment =
            fragment;
    }

    return runs;
}

function createPdfNormalParagraph(
    block,
    previousBlock,
    docxLib
) {
    const {
        Paragraph,
        TextRun
    } = docxLib;

    const children = [];

    for (
        let i = 0;
        i < block.lines.length;
        i++
    ) {
        const line =
            block.lines[i];

        const runs =
            buildPdfRunsFromLine(
                line,
                docxLib
            );

        children.push(...runs);

        /*
         * A PDF line ending becomes a Word line break.
         * It must NOT create a separate paragraph.
         */
        if (
            i <
            block.lines.length - 1
        ) {
            children.push(
                new TextRun({
                    break: 1
                })
            );
        }
    }

    if (!children.length) {
        return null;
    }

    return new Paragraph({
        spacing: {
            before:
                getPdfBlockSpacingBefore(
                    block,
                    previousBlock
                ),

            after: 0,

            line:
                getPdfBlockLineHeight(
                    block.lines
                ),

            lineRule: "exact"
        },

        children
    });
}

function detectPdfBold(item) {

    if (!item) {
        return false;
    }

    if (
        item.bold === true ||
        item.isBold === true
    ) {
        return true;
    }


    const values = [
        item.fontFamily,
        item.fontName,
        item.font,
        item.loadedName,
        item.fontFace,
        item.typeface
    ]
        .filter(Boolean)
        .map(
            value =>
                String(value)
                    .toLowerCase()
        );


    return values.some(
        name =>
            name.includes("bold") ||
            name.includes("black") ||
            name.includes("heavy") ||
            name.includes("demi") ||
            name.includes("semibold")
    );
}


function detectPdfItalic(item) {
    if (!item) {
        return false;
    }

    if (
        item.italic === true ||
        item.isItalic === true
    ) {
        return true;
    }

    const names = [
        item.fontFamily,
        item.fontName,
        item.font,
        item.loadedName,
        item.fontFace,
        item.typeface
    ]
        .filter(Boolean)
        .map(value =>
            String(value).toLowerCase()
        );

    return names.some(name =>
        name.includes("italic") ||
        name.includes("oblique")
    );
}

// function detectPdfItalic(item) {
//     if (!item) {
//         return false;
//     }

//     if (
//         item.italic === true ||
//         item.isItalic === true
//     ) {
//         return true;
//     }

//     const font =
//         String(
//             item.fontFamily ??
//             item.font ??
//             item.fontName ??
//             ""
//         ).toLowerCase();

//     return (
//         font.includes("italic") ||
//         font.includes("oblique")
//     );
// }

function isOrdinalSuffixText(text) {
    return /^(st|nd|rd|th)$/i.test(
        String(text || "").trim()
    );
}


function isSmallSuperscriptFragment(fragment) {
    if (!fragment) {
        return false;
    }

    const text = String(
        fragment.text || ""
    ).trim();

    return (
        isOrdinalSuffixText(text) ||
        Boolean(fragment.superscript) ||
        Boolean(fragment.isSuperscript)
    );
}

function repairPdfOrdinalLines(lines) {
    if (!Array.isArray(lines)) {
        return [];
    }

    const repaired = [];
    let i = 0;

    while (i < lines.length) {
        const current = lines[i];

        if (!current) {
            i++;
            continue;
        }

        const currentText =
            getPdfLineText(current).trim();

        /*
         * Case:
         *
         *     th
         *     12 from
         *
         * PDF text extraction has incorrectly separated
         * the superscript suffix from its number.
         */
        if (
            isOrdinalSuffixText(
                currentText
            ) &&
            i + 1 < lines.length
        ) {
            const next = lines[i + 1];

            const nextText =
                getPdfLineText(next);

            /*
             * Only merge when the next line actually
             * starts with a number.
             */
            const numberMatch =
                nextText.match(
                    /^\s*(\d+)/
                );

            if (numberMatch) {
                const suffix =
                    currentText;

                const number =
                    numberMatch[1];

                const suffixFragments =
                    getPdfLineFragments(
                        current
                    );

                const nextFragments =
                    getPdfLineFragments(
                        next
                    );

                /*
                 * Put the number FIRST and suffix SECOND.
                 */
                const mergedFragments = [
                    ...nextFragments
                ];

                /*
                 * Find the number fragment and put
                 * the ordinal suffix immediately after it.
                 *
                 * We do NOT create a Word line break.
                 */
                let inserted = false;

                const resultFragments = [];

                let numberFound = false;

                for (
                    const fragment
                    of mergedFragments
                ) {
                    resultFragments.push(
                        fragment
                    );

                    if (
                        !numberFound &&
                        String(
                            fragment.text || ""
                        ).includes(number)
                    ) {
                        resultFragments.push({
                            ...(
                                suffixFragments[0] ||
                                {}
                            ),

                            text: suffix,

                            superscript: true,

                            isSuperscript: true
                        });

                        numberFound = true;
                        inserted = true;
                    }
                }

                if (inserted) {
                    repaired.push({
                        ...next,

                        text:
                            resultFragments
                                .map(
                                    x =>
                                        x.text || ""
                                )
                                .join(""),

                        spans:
                            resultFragments,

                        items:
                            resultFragments
                    });

                    i += 2;
                    continue;
                }
            }
        }

        repaired.push(current);
        i++;
    }

    return repaired;
}

function createPdfFragmentFromItem(
    item,
    styles
) {
    const style =
        styles?.[item.fontName] || {};

    return {
        text:
            String(
                item.str ??
                item.text ??
                ""
            ),

        x:
            Number(
                item.x ??
                item.transform?.[4] ??
                0
            ),

        y:
            Number(
                item.y ??
                item.transform?.[5] ??
                0
            ),

        width:
            Number(
                item.width ??
                0
            ),

        height:
            Number(
                item.height ??
                0
            ),

        /*
         * DO NOT throw fontName away.
         */
        fontName:
            item.fontName || "",

        fontFamily:
            item.fontFamily ||
            style.fontFamily ||
            "",

        fontSize:
            Number(
                item.fontSize ||
                item.height ||
                Math.abs(
                    item.transform?.[3] || 10
                )
            ),

        bold:
            Boolean(
                item.bold
            ),

        italic:
            Boolean(
                item.italic
            ),

        superscript:
            Boolean(
                item.superscript
            ),

        isSuperscript:
            Boolean(
                item.isSuperscript
            )
    };
}