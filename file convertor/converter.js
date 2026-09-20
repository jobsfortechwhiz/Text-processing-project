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

    const pdf =
        await loadPdf(file);

    const pageRange =
        parsePageRange(
            document.getElementById(
                "optPdfWordPages"
            )?.value,
            pdf.numPages
        );

    const {
        Document,
        Packer,
        Paragraph,
        TextRun
    } = docxLib;

    if (
        !Document ||
        !Packer ||
        !Paragraph ||
        !TextRun
    ) {
        throw new Error(
            "The loaded DOCX library does not provide the required Document, Packer, Paragraph and TextRun classes."
        );
    }

    /*
     * -------------------------------------------------------
     * WORD FONT OPTIONS
     * -------------------------------------------------------
     */
    const formatting =
        getTextFormattingOptions();


    const children = [];


    /*
     * -------------------------------------------------------
     * PROCESS EACH PDF PAGE
     * -------------------------------------------------------
     */
    for (
        let pageIndex = 0;
        pageIndex < pageRange.length;
        pageIndex++
    ) {

        const pageNumber =
            pageRange[pageIndex];

        setStatus(
            `Reading PDF page ${pageIndex + 1} of ${pageRange.length}...`
        );


        const page =
            await pdf.getPage(
                pageNumber
            );


        const textContent =
            await page.getTextContent();


        const items =
            Array.isArray(
                textContent.items
            )
                ? textContent.items
                : [];


        /*
         * Group PDF text items into visual lines.
         */
        const lines =
            groupPdfTextItemsIntoLines(
                items
            );


        /*
         * Add a page break before every PDF page
         * except the first.
         */
        if (
            pageIndex > 0
        ) {
            children.push(
                new Paragraph({
                    pageBreakBefore: true,
                    children: []
                })
            );
        }


        /*
         * If the PDF page contains no text,
         * add an empty paragraph so the page is
         * represented in Word.
         */
        if (
            lines.length === 0
        ) {

            children.push(
                new Paragraph({
                    children: [
                        new TextRun({
                            text: "",
                            font:
                                formatting.fontFamily,
                            size:
                                formatting.fontSize * 2
                        })
                    ]
                })
            );

            continue;
        }


        /*
         * ---------------------------------------------------
         * CREATE WORD PARAGRAPHS
         * ---------------------------------------------------
         */
        for (
            const line of lines
        ) {

                    const lineInfo =
                getPdfLineInfo(line);

            const lineText =
                String(
                    lineInfo?.text ?? ""
                );

            const bulletMatch =
                lineText.match(
                    /^\s*([•●○◦▪▫‣⁃\-–—])\s+(.*)$/
                );

            let paragraphText =
                lineText;


            let isBullet =
                false;

                        paragraphText =
            String(
                paragraphText ?? ""
            ).trim();

                if (bulletMatch) {

            isBullet = true;

            paragraphText =
                String(
                    bulletMatch[2] ?? ""
                ).trim();
        }


            /*
             * Skip completely empty PDF lines only
             * when they contain no meaningful data.
             */
            if (
                paragraphText.trim() === ""
            ) {

                children.push(
                    new Paragraph({
                        spacing: {
                            after: 80
                        },

                        children: [
                            new TextRun({
                                text: "",
                                font:
                                    formatting.fontFamily,
                                size:
                                    formatting.fontSize * 2,
                                bold:
                                    formatting.bold,
                                italics:
                                    formatting.italic
                            })
                        ]
                    })
                );

                continue;
            }


            /*
             * Convert PDF X position into an approximate
             * Word indentation.
             *
             * PDF coordinates are points.
             * Word indentation is in twips.
             */
            const leftIndent =
                Math.max(
                    0,
                    Math.round(
                        lineInfo.x * 20
                    )
                );


            /*
             * Do not allow extreme indentation.
             */
            const safeIndent =
                Math.min(
                    leftIndent,
                    7000
                );


            const paragraphOptions = {
                spacing: {
                    after: 80,
                    line: 240
                },

                indent: {
                    left:
                        isBullet
                            ? safeIndent + 360
                            : safeIndent,

                    hanging:
                        isBullet
                            ? 360
                            : 0
                },

                children: [
                    new TextRun({
                        text:
                            paragraphText,

                        font:
                            formatting.fontFamily,

                        size:
                            formatting.fontSize * 2,

                        bold:
                            formatting.bold,

                        italics:
                            formatting.italic
                    })
                ]
            };


            /*
             * Use Word's bullet numbering for detected
             * bullet lines.
             */
            if (
                isBullet
            ) {

                paragraphOptions.text =
                    paragraphText;

                paragraphOptions.bullet = {
                    level: 0
                };

                /*
                 * Word will supply the bullet.
                 * Remove the manually added hanging
                 * bullet character.
                 */
                paragraphOptions.indent = {
                    left:
                        safeIndent + 360,

                    hanging:
                        360
                };
            }


            children.push(
                new Paragraph(
                    paragraphOptions
                )
            );
        }
    }


    /*
     * -------------------------------------------------------
     * CREATE VALID DOCX
     * -------------------------------------------------------
     */
    const wordDocument =
        new Document({
            sections: [
                {
                    properties: {
                        page: {
                            margin: {
                                top: 720,
                                right: 720,
                                bottom: 720,
                                left: 720
                            }
                        }
                    },

                    children
                }
            ]
        });


    /*
     * IMPORTANT:
     * Generate a real DOCX Blob.
     */
    const outputBlob =
        await Packer.toBlob(
            wordDocument
        );


    if (
        !outputBlob ||
        outputBlob.size === 0
    ) {
        throw new Error(
            "The Word document could not be generated."
        );
    }


    const outputName =
        `${removeExtension(file.name)}.docx`;


    setOutput(
        outputBlob,
        outputName,
        "PDF converted to an editable Word document."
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

function getDocxAlignment(
    alignment
) {

    const {
        AlignmentType
    } = window.docx;

    switch (alignment) {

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

function createWordParagraphsFromLines(
    lines,
    Paragraph,
    TextRun
) {

    return lines.map(line => {

        const text =
            String(line.text || "").trim();


        if (!text) {
            return new Paragraph({
                spacing: {
                    after: 120
                }
            });
        }


        const isHeading =
            text.length < 100 &&
            (
                /^[A-Z][A-Z\s:&\-]{5,}$/.test(text) ||
                /^(\d+[\.\)]\s+)/.test(text)
            );


        const fontSize =
            isHeading
                ? 26
                : 22;


        return new Paragraph({

            spacing: {
                before: isHeading ? 180 : 0,
                after: isHeading ? 220 : 120,
                line: 276
            },

            children: [

                new TextRun({

                    text,

                    size: fontSize,

                    bold: isHeading

                })

            ]

        });

    });
}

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

function getTextFormattingOptions() {

    const style =
        document.getElementById(
            "optTextFontStyle"
        )?.value || "normal";

    return {

        fontFamily:
            document.getElementById(
                "optTextFontFamily"
            )?.value || "Arial",

        fontSize:
            Number(
                document.getElementById(
                    "optTextFontSize"
                )?.value
            ) || 11,

        bold:
            style === "bold" ||
            style === "bold-italic",

        italic:
            style === "italic" ||
            style === "bold-italic"
    };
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

async function extractPdfStructuredPages(
    pdf,
    pageRange
) {

    const pages = [];

    for (const pageNumber of pageRange) {

        const page =
            await pdf.getPage(
                pageNumber
            );

        const content =
            await page.getTextContent();

        const items =
            content.items
                .filter(
                    item =>
                        String(
                            item.str || ""
                        ).trim() !== ""
                )
                .map(item => {

                    const transform =
                        item.transform || [];

                    return {

                        text:
                            String(
                                item.str || ""
                            ),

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
                            Math.abs(
                                Number(
                                    transform[3]
                                ) ||
                                Number(
                                    item.height
                                ) ||
                                10
                            )
                    };
                });

        const lines =
            groupPdfTextItemsIntoLines(
                items
            );

        pages.push({

            pageNumber,

            width:
                page.view[2],

            height:
                page.view[3],

            lines
        });
    }

    return pages;
}

function groupPdfTextItemsIntoLines(items) {

    const lines = [];

    if (
        !Array.isArray(items) ||
        items.length === 0
    ) {
        return lines;
    }

    const preparedItems =
        items
            .filter(item => item != null)
            .map(item => {

                const transform =
                    Array.isArray(item.transform)
                        ? item.transform
                        : [];

                return {
                    text:
                        String(
                            item.str ??
                            ""
                        ),

                    x:
                        Number(transform[4]) || 0,

                    y:
                        Number(transform[5]) || 0,

                    width:
                        Number(item.width) || 0,

                    height:
                        Number(item.height) ||
                        Math.abs(
                            Number(transform[3])
                        ) ||
                        10,

                    fontName:
                        String(
                            item.fontName ??
                            ""
                        )
                };
            })
            .filter(item =>
                normalizePdfText(
                    item.text
                ) !== ""
            );

    /*
     * IMPORTANT:
     * Remove duplicate/overlapping PDF
     * text layers before constructing lines.
     */
    const uniqueItems =
        deduplicatePdfTextItems(
            preparedItems
        );

    const sortedItems =
        uniqueItems.sort(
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

    for (const item of sortedItems) {

        let matchingLine = null;

        for (const line of lines) {

            const tolerance =
                Math.max(
                    3,
                    Math.min(
                        7,
                        item.height * 0.45
                    )
                );

            if (
                Math.abs(
                    line.y - item.y
                ) <= tolerance
            ) {
                matchingLine = line;
                break;
            }
        }

        if (!matchingLine) {

            matchingLine = {
                y: item.y,
                items: []
            };

            lines.push(
                matchingLine
            );
        }

        matchingLine.items.push(
            item
        );
    }

    for (const line of lines) {

        line.items.sort(
            (a, b) =>
                a.x - b.x
        );
    }

    lines.sort(
        (a, b) =>
            b.y - a.y
    );

    return lines;
}

function getPdfLineInfo(line) {

    if (
        !line ||
        !Array.isArray(line.items)
    ) {
        return {
            text: "",
            x: 0,
            y: 0
        };
    }

    const items =
        line.items
            .filter(item => item != null)
            .map(item => ({
                text:
                    normalizePdfText(
                        item.text ??
                        item.str ??
                        ""
                    ),

                x:
                    Number(item.x) || 0,

                y:
                    Number(item.y) || 0,

                width:
                    Number(item.width) || 0,

                height:
                    Number(item.height) || 10
            }))
            .filter(item =>
                item.text !== ""
            );

    if (items.length === 0) {
        return {
            text: "",
            x: 0,
            y: 0
        };
    }

    items.sort(
        (a, b) =>
            a.x - b.x
    );

    let text = "";
    let previous = null;

    for (const item of items) {

        if (!item.text) {
            continue;
        }

        if (previous) {

            const previousRight =
                previous.x +
                previous.width;

            const gap =
                item.x -
                previousRight;

            if (
                gap > 1 &&
                !text.endsWith(" ")
            ) {
                text += " ";
            }
        }

        text += item.text;

        previous = item;
    }

    return {
        text:
            normalizePdfText(text),

        x:
            Number(items[0]?.x) || 0,

        y:
            Number(line.y) ||
            Number(items[0]?.y) ||
            0
    };
}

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

function createFormattedWordDocument(
    pages,
    formatting
) {

    const {
        Document,
        Paragraph,
        TextRun,
        AlignmentType
    } = window.docx;

    const children = [];

    pages.forEach(
        (page, pageIndex) => {

            if (pageIndex > 0) {

                children.push(
                    new Paragraph({
                        pageBreakBefore: true
                    })
                );
            }

            page.lines.forEach(
                line => {

                    const info =
                        getPdfLineInfo(
                            line,
                            page.width
                        );

                    let alignment =
                        AlignmentType.LEFT;

                    if (
                        info.alignment ===
                        "center"
                    ) {
                        alignment =
                            AlignmentType.CENTER;
                    }

                    else if (
                        info.alignment ===
                        "right"
                    ) {
                        alignment =
                            AlignmentType.RIGHT;
                    }

                    const paragraph =
                        new Paragraph({

                            alignment,

                            indent:
                                info.indent > 5
                                    ? {
                                        left:
                                            Math.round(
                                                info.indent *
                                                10
                                            )
                                    }
                                    : undefined,

                            spacing: {
                                after: 80,
                                line: 276
                            },

                            bullet:
                                info.bullet
                                    ? {
                                        level: 0
                                    }
                                    : undefined,

                            children: [

                                new TextRun({

                                    text:
                                        info.text,

                                    font:
                                        formatting.fontFamily,

                                    size:
                                        formatting.fontSize *
                                        2,

                                    bold:
                                        formatting.bold,

                                    italics:
                                        formatting.italic
                                })
                            ]
                        });

                    children.push(
                        paragraph
                    );
                }
            );
        }
    );

    return new Document({

        sections: [
            {

                properties: {

                    page: {

                        margin: {
                            top: 720,
                            right: 720,
                            bottom: 720,
                            left: 720
                        }
                    }
                },

                children
            }
        ]
    });
}

function renderPdfWordOptions() {

    return `
        <div class="option-group">

            <h3 class="option-title">
                PDF → Word
            </h3>

            <div class="option-row">

                <div class="option-field grow">

                    <label for="optPdfWordPages">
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
                Preserves PDF layout, paragraphs,
                bullets, indentation, alignment
                and detected tables.
            </p>

        </div>

        ${renderTextFormattingOptions(
            "Word text formatting"
        )}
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

                fontFace:
                    formatting.fontFamily,

                fontSize:
                    formatting.fontSize,

                bold:
                    formatting.bold,

                italic:
                    formatting.italic,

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