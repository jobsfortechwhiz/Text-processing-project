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
    boxes: pageModel.boxes?.length,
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

 console.log(
    "WORD DOCUMENT SECTIONS",
    {
        sections:
            sections?.length,

        children:
            children?.length
    }
);
// sections.push({
//     properties: {
//         type:
//             docxLib.SectionType?.NEXT_PAGE,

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

//                     margin: {
//                 top: pointsToTwips(18),
//                 right: pointsToTwips(18),
//                 bottom: pointsToTwips(18),
//                 left: pointsToTwips(18),

//                 header: 0,
//                 footer: 0,
//                 gutter: 0
//             }
//         }
//     },

//     children
// });

const sectionProperties = {
    page: {
        size: {
            width: pointsToTwips(pageModel.width),
            height: pointsToTwips(pageModel.height)
        },

        margin: {
            top: pointsToTwips(18),
            right: pointsToTwips(18),
            bottom: pointsToTwips(18),
            left: pointsToTwips(18),

            header: 0,
            footer: 0,
            gutter: 0
        }
    }
};

if (index > 0) {
    sectionProperties.type =
        docxLib.SectionType?.NEXT_PAGE;
}

sections.push({
    properties: sectionProperties,
    children
});

// sections.push({
//     properties: {
//         type:
//             docxLib.SectionType?.NEXT_PAGE,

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
//                 top:
//                     pointsToTwips(18),

//                 right:
//                     pointsToTwips(18),

//                 bottom:
//                     pointsToTwips(18),

//                 left:
//                     pointsToTwips(18),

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

    /*
     * PDF.js is already available.
     */
    if (
        window.pdfjsLib &&
        typeof window.pdfjsLib.getDocument === "function"
    ) {
        state.pdfJsReady = true;
        return window.pdfjsLib;
    }

    /*
     * If the loader has already reported an error,
     * don't wait unnecessarily.
     */
    if (
        window.pdfjsLoadError
    ) {
        throw new Error(
            "PDF.js failed to load: " +
            window.pdfjsLoadError
        );
    }

    /*
     * Wait for either the successful loader event
     * or a loader error.
     */
    return await new Promise(
        (resolve, reject) => {

            let finished = false;

            const cleanup = () => {
                window.removeEventListener(
                    "pdfjsready",
                    onReady
                );

                window.removeEventListener(
                    "pdfjserror",
                    onError
                );

                clearTimeout(timeout);
            };

            const onReady = () => {

                if (finished) {
                    return;
                }

                if (
                    !window.pdfjsLib ||
                    typeof window.pdfjsLib.getDocument !==
                        "function"
                ) {
                    finished = true;
                    cleanup();

                    reject(
                        new Error(
                            "PDF.js ready event fired, but pdfjsLib is unavailable."
                        )
                    );

                    return;
                }

                finished = true;
                cleanup();

                state.pdfJsReady = true;

                resolve(
                    window.pdfjsLib
                );
            };

            const onError = event => {

                if (finished) {
                    return;
                }

                finished = true;
                cleanup();

                const message =
                    event?.detail?.message ||
                    event?.detail ||
                    "Unknown PDF.js loading error.";

                reject(
                    new Error(
                        "PDF.js failed to load: " +
                        message
                    )
                );
            };

            const timeout =
                setTimeout(
                    () => {

                        if (finished) {
                            return;
                        }

                        finished = true;
                        cleanup();

                        /*
                         * Give a useful diagnostic instead of
                         * simply saying PDF.js could not load.
                         */
                        const scripts =
                            Array.from(
                                document.scripts || []
                            )
                            .map(
                                script =>
                                    script.src
                            )
                            .filter(Boolean);

                        reject(
                            new Error(
                                "PDF.js did not become available within 15 seconds. " +
                                "window.pdfjsLib = " +
                                String(
                                    Boolean(
                                        window.pdfjsLib
                                    )
                                ) +
                                ". Loaded scripts: " +
                                scripts.join(", ")
                            )
                        );

                    },
                    15000
                );

            window.addEventListener(
                "pdfjsready",
                onReady,
                {
                    once: true
                }
            );

            window.addEventListener(
                "pdfjserror",
                onError,
                {
                    once: true
                }
            );

            /*
             * Check one more time after installing
             * the listeners. This handles the race where
             * PDF.js becomes available between the initial
             * check and listener registration.
             */
            if (
                window.pdfjsLib &&
                typeof window.pdfjsLib.getDocument ===
                    "function"
            ) {
                onReady();
            }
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
// bold: true,
bold:
    typeof item.bold === "boolean"
        ? item.bold
        : Boolean(
            item.fontProfile?.bold ||
            detectPdfBold(item)
        ),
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

// function inferPdfFontStyle(item) {
//     const values = [
//         item?.fontName,
//         item?.fontFamily,
//         item?.fontProfile?.fontFamily,
//         item?.fontProfile?.name
//     ];

//     const combined =
//         values
//             .filter(Boolean)
//             .join(" ")
//             .toLowerCase();

//     return {
//         bold:
//             /\b(bold|black|heavy|semibold|demi|demibold)\b/i
//                 .test(combined),

//         italic:
//             /\b(italic|oblique)\b/i
//                 .test(combined)
//     };
// }

function inferPdfFontStyle(item) {

    const values = [
        item?.fontName,
        item?.fontFamily,
        item?.fontInfo?.fontName,
        item?.fontInfo?.fontFamily,
        item?.fontInfo?.name,
        item?.fontInfo?.style,
        item?.fontProfile?.fontFamily,
        item?.fontProfile?.name,
        item?.fontProfile?.style
    ];

    const combined =
        values
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

    return {

        bold:
            /\b(bold|black|heavy|semibold|semi-bold|demi|demibold|extrabold|extra-bold|ultrabold|ultra-bold)\b/i
                .test(combined),

        italic:
            /\b(italic|italics|oblique)\b/i
                .test(combined)

    };
}

function getPdfFontObject(page, fontName) {

    if (
        !page ||
        !fontName ||
        !page.commonObjs
    ) {
        return null;
    }

    try {

        const commonObjs =
            page.commonObjs;

        if (
            typeof commonObjs.get !== "function"
        ) {
            return null;
        }

        /*
         * PDF.js font objects may not be resolved
         * until the page operator list has been
         * processed.
         *
         * Never let a failed lookup break
         * PDF conversion.
         */

        if (
            typeof commonObjs.has === "function" &&
            !commonObjs.has(fontName)
        ) {
            return null;
        }

        const fontObject =
            commonObjs.get(fontName);

        if (
            !fontObject
        ) {
            return null;
        }

        return fontObject;

    } catch (error) {

        console.warn(
            "Unable to read PDF font object:",
            fontName,
            error
        );

        return null;
    }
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

// function createEditableWordPage(
//     pageData,
//     docxLib
// ) {

//     const {
//         Paragraph
//     } = docxLib;

//     const paragraphs = [];

//     if (
//         !pageData ||
//         !Array.isArray(
//             pageData.lines
//         )
//     ) {
//         return paragraphs;
//     }

//     let previousLine = null;

//     for (
//         let i = 0;
//         i < pageData.lines.length;
//         i++
//     ) {

//         const line =
//             pageData.lines[i];

//         if (
//             !line ||
//             !line.items ||
//             !line.items.length
//         ) {
//             continue;
//         }

//         const runs =
//             createEditablePdfRuns(
//                 line.items,
//                 docxLib
//             );

//         if (!runs.length) {
//             continue;
//         }

//         /*
//          * PDF Y coordinates are bottom-up.
//          *
//          * Word flows top-down.
//          *
//          * We therefore calculate the actual
//          * vertical gap between this line and
//          * the previous PDF line.
//          */
//         let spacingBefore = 0;

//         if (previousLine) {

//             const verticalGap =
//                 previousLine.y -
//                 line.y;

//             const normalLineHeight =
//                 Math.max(
//                     previousLine.height,
//                     line.height
//                 );

//             /*
//              * Convert only the EXTRA vertical
//              * distance into Word paragraph
//              * spacing.
//              */
//             const extraGap =
//                 Math.max(
//                     0,
//                     verticalGap -
//                     normalLineHeight
//                 );

//             // spacingBefore =
//             //     pdfPointsToTwips(
//             //         extraGap
//             //     );
//     //         spacingBefore =
//     // Math.min(
//     //     pdfPointsToTwips(
//     //         Math.max(
//     //             0,
//     //             extraGap
//     //         )
//     //     ),
//     //     80
//     // );
    
//         }

//         /*
//          * Preserve horizontal positioning
//          * using a tab before the first run
//          * when necessary.
//          */
//         const positionedRuns =
//             addPdfHorizontalPosition(
//                 line,
//                 runs,
//                 docxLib
//             );

//         paragraphs.push(
//             new Paragraph({
//                 alignment:
//                     detectEditablePdfAlignment(
//                         line,
//                         pageData.width
//                     ),

//                spacing: {
//                     before: 0,
//                     after: 0,
//                     line: 240,
//                     lineRule: "auto"
//                 },

//                 keepNext: false,

//                 children:
//                     positionedRuns
//             })
//         );

//         previousLine =
//             line;
//     }

//     return paragraphs;
// }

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

    const profile =
        fontProfiles.get(
            String(
                item.fontName || ""
            )
        ) || {};

    item.fontProfile =
        profile;

    const inferred =
        inferPdfFontStyle(item);

    item.bold =
        Boolean(item.bold) ||
        Boolean(profile.bold) ||
        Boolean(inferred.bold);

    item.italic =
        Boolean(item.italic) ||
        Boolean(profile.italic) ||
        Boolean(inferred.italic);

    item.fontFamily =
        item.fontFamily ||
        profile.fontFamily ||
        "";

        if (typeof item.bold !== "boolean") {
            item.bold = detectPdfBold(item);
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
                    item.bold,

                italics:
                    item.italic,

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
        console.log(
    "WORD CHILD",
    {
        type:
            child?.constructor?.name,

        text:
            child?.options?.text ||
            ""
    }
);
    }

    return result;
}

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
    typeof item.bold === "boolean"
        ? item.bold
        : Boolean(
            item.fontProfile?.bold ||
            detectPdfBold(item)
        ),
                    // bold:
                    //     true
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

        const inferred =
    inferPdfFontStyle(item);

item.bold =
    Boolean(item.bold) ||
    inferred.bold;

item.italic =
    Boolean(item.italic) ||
    inferred.italic;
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
                    "auto"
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
                        "auto"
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

    // const cell =
    //     new TableCell({
    //         width: {
    //             size:
    //                 pointsToTwips(
    //                     box.width
    //                 ),

    //             type:
    //                 WidthType.DXA
    //         },

    //         margins: {
    //             top: 40,
    //             bottom: 40,
    //             left: 70,
    //             right: 70
    //         },

    //         borders: {
    //             top: border,
    //             bottom: border,
    //             left: border,
    //             right: border
    //         },

    //         children
    //     });

    const contactBorder = {
    style:
        BorderStyle.SINGLE,
    size: 6,
    color: "000000"
};

const cell =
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
                    Math.max(
                        2,
                        contact.height * 0.08
                    )
                ),

            bottom:
                pointsToTwips(
                    Math.max(
                        2,
                        contact.height * 0.05
                    )
                ),

            left:
                pointsToTwips(
                    Math.max(
                        3,
                        contact.width * 0.03
                    )
                ),

            right:
                pointsToTwips(
                    Math.max(
                        3,
                        contact.width * 0.03
                    )
                )
        },

        /*
         * Actual visible rectangle around
         * email / mobile / contact information.
         */
     borders: {
    top: createPdfBoxBorder(
        BorderStyle,
        4
    ),

    bottom: createPdfBoxBorder(
        BorderStyle,
        4
    ),

    left: createPdfBoxBorder(
        BorderStyle,
        4
    ),

    right: createPdfBoxBorder(
        BorderStyle,
        4
    ),

    insideHorizontal: {
        style: BorderStyle.NONE,
        size: 0
    },

    insideVertical: {
        style: BorderStyle.NONE,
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
    top: createPdfBoxBorder(
        BorderStyle,
        4
    ),

    bottom: createPdfBoxBorder(
        BorderStyle,
        4
    ),

    left: createPdfBoxBorder(
        BorderStyle,
        4
    ),

    right: createPdfBoxBorder(
        BorderStyle,
        4
    ),

    insideHorizontal: {
        style: BorderStyle.NONE,
        size: 0
    },

    insideVertical: {
        style: BorderStyle.NONE,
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

         const inferred =
    inferPdfFontStyle(item);

item.bold =
    Boolean(item.bold) ||
    inferred.bold;

item.italic =
    Boolean(item.italic) ||
    inferred.italic;

    if (typeof item.bold !== "boolean") {
    item.bold = detectPdfBold(item);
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

function extractEditablePdfItems(
    rawItems,
    pageWidth,
    pageHeight,
    page,
    pdfStyles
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

            const scaleY =
                Math.hypot(
                    Number(transform[2]) || 0,
                    Number(transform[3]) || 0
                ) || 1;

            const x =
                Number(transform[4]) || 0;

            const baselineY =
                Number(transform[5]) || 0;

            /*
             * KEEP GEOMETRY EXACTLY AS BEFORE.
             */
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

            /*
             * PDF.js style record.
             */
            const style =
                pdfStyles?.[item.fontName] ||
                null;

            /*
             * PDF font object.
             */
            const fontObject =
                getPdfFontObject(
                    page,
                    item.fontName
                );

            const fontName =
                String(
                    fontObject?.name ||
                    fontObject?.loadedName ||
                    item.fontName ||
                    ""
                );

            const fontFamily =
                String(
                    fontObject?.fontFamily ||
                    fontObject?.family ||
                    style?.fontFamily ||
                    style?.fontName ||
                    item.fontFamily ||
                    ""
                );

            /*
             * DO NOT spread fontObject.
             *
             * That object is a PDF.js internal font object,
             * not a clean style object.
             */
            const fontInfo = {
                ...(style || {}),
                fontName,
                fontFamily,

                /*
                 * Keep only explicit style properties if PDF.js
                 * actually exposes them.
                 */
                bold:
                    Boolean(
                        style?.bold ||
                        style?.isBold
                    ),

                italic:
                    Boolean(
                        style?.italic ||
                        style?.italics ||
                        style?.isItalic
                    ),

                underline:
                    Boolean(
                        style?.underline ||
                        style?.underlined
                    )
            };

            /*
             * Give the detectors the COMPLETE information.
             */
            const styleItem = {
                ...item,

                fontName,
                fontFamily,
                fontInfo,

                fontProfile: {
                    ...(item.fontProfile || {}),
                    fontName,
                    fontFamily
                }
            };

            /*
             * --------------------------------------------------
             * BOLD DETECTION
             * --------------------------------------------------
             */

            const combinedFontName =
                [
                    item.fontName,
                    fontName,
                    fontFamily,
                    style?.fontName,
                    style?.fontFamily,
                    style?.fontStyle,
                    style?.fontWeight,
                    fontObject?.name,
                    fontObject?.loadedName
                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();

            const nameBasedBold =
                /\b(bold|black|heavy|semibold|semi-bold|demibold|demi|extrabold|extra-bold|ultrabold|ultra-bold)\b/i
                    .test(combinedFontName);

            const weightBasedBold =
                Number(
                    style?.fontWeight ??
                    fontObject?.fontWeight ??
                    fontObject?.weight ??
                    0
                ) >= 600;

            // const detectedBold =
            //     detectPdfBold(styleItem);

            // const bold =
            //     Boolean(item.bold) ||
            //     Boolean(style?.bold) ||
            //     Boolean(style?.isBold) ||
            //     Boolean(fontObject?.bold) ||
            //     Boolean(fontObject?.isBold) ||
            //     nameBasedBold ||
            //     weightBasedBold ||
            //     Boolean(detectedBold);

                        const fontStyle =
                inferPdfFontStyle({
                    ...item,
                    fontName,
                    fontFamily,
                    fontInfo
                });

            const detectedBold =
                detectPdfBold({
                    ...item,
                    fontName,
                    fontFamily,
                    fontInfo,
                    fontProfile: {
                        ...(item.fontProfile || {}),
                        ...(style || {}),
                        fontName,
                        fontFamily
                    }
                });

            const detectedItalic =
                detectPdfItalic({
                    ...item,
                    fontName,
                    fontFamily,
                    fontInfo,
                    fontProfile: {
                        ...(item.fontProfile || {}),
                        ...(style || {}),
                        fontName,
                        fontFamily
                    }
                });

            const bold =
                Boolean(item.bold) ||
                Boolean(style?.bold) ||
                Boolean(style?.isBold) ||
                Boolean(fontStyle.bold) ||
                Boolean(detectedBold) ||
                Boolean(fontObject?.bold) ||
                Boolean(fontObject?.isBold) ||
                Boolean(fontObject?.fontWeight >= 600) ||
                Boolean(fontObject?.weight >= 600);

            const italic =
                Boolean(item.italic) ||
                Boolean(item.italics) ||
                Boolean(style?.italic) ||
                Boolean(style?.isItalic) ||
                Boolean(fontStyle.italic) ||
                Boolean(detectedItalic) ||
                Boolean(fontObject?.italic) ||
                Boolean(fontObject?.italics) ||
                Boolean(fontObject?.isItalic);

            /*
             * --------------------------------------------------
             * ITALIC
             * --------------------------------------------------
             */

            const nameBasedItalic =
                /\b(italic|italics|oblique)\b/i
                    .test(combinedFontName);

            // const detectedItalic =
            //     detectPdfItalic(styleItem);

            // const italic =
            //     Boolean(item.italic) ||
            //     Boolean(item.italics) ||
            //     Boolean(style?.italic) ||
            //     Boolean(style?.italics) ||
            //     Boolean(fontObject?.italic) ||
            //     Boolean(fontObject?.italics) ||
            //     Boolean(fontObject?.isItalic) ||
            //     nameBasedItalic ||
            //     Boolean(detectedItalic);

            /*
             * --------------------------------------------------
             * UNDERLINE
             * --------------------------------------------------
             */

            const underline =
                Boolean(item.underline) ||
                Boolean(item.underlined) ||
                Boolean(style?.underline) ||
                Boolean(style?.underlined) ||
                Boolean(fontObject?.underline) ||
                Boolean(fontObject?.underlined);

            /*
             * DEBUG
             *
             * This is the important check.
             */
            if (item.str.trim()) {
                console.log(
                    "PDF FINAL TEXT STYLE",
                    {
                        text: item.str,
                        sourceFontName: item.fontName,
                        resolvedFontName: fontName,
                        fontFamily,
                        nameBasedBold,
                        weightBasedBold,
                        detectedBold,
                        bold,
                        nameBasedItalic,
                        detectedItalic,
                        italic,
                        underline
                    }
                );
            }

            return {
                text: item.str,
                str: item.str,

                /*
                 * DO NOT CHANGE THESE.
                 */
                x,
                y: baselineY,
                top,
                bottom: top + height,
                width:
                    Number(item.width) || 0,
                height,
                fontSize,

                fontName,
                fontFamily,
                fontInfo,

                /*
                 * THIS is what downstream code must receive.
                 */
                bold,
                italic,
                underline,

                superscript:
                    Boolean(
                        item.superscript ||
                        item.isSuperscript
                    ),

                isSuperscript:
                    Boolean(
                        item.superscript ||
                        item.isSuperscript
                    ),

                transform: [
                    Number(transform[0]) || 0,
                    Number(transform[1]) || 0,
                    Number(transform[2]) || 0,
                    Number(transform[3]) || 0,
                    Number(transform[4]) || 0,
                    Number(transform[5]) || 0
                ]
            };
        });
}

function getPdfFontInfo(
    page,
    fontName
) {
    if (
        !page ||
        !fontName
    ) {
        return null;
    }

    /*
     * PDF.js stores page fonts in commonObjs.
     */
    try {
        if (
            page.commonObjs &&
            typeof page.commonObjs.has === "function" &&
            page.commonObjs.has(fontName)
        ) {
            return page.commonObjs.get(
                fontName
            );
        }
    } catch (error) {
        console.warn(
            "Could not resolve PDF common font:",
            fontName,
            error
        );
    }

    /*
     * Some PDF.js objects can instead be found
     * in page.objs.
     */
    try {
        if (
            page.objs &&
            typeof page.objs.has === "function" &&
            page.objs.has(fontName)
        ) {
            return page.objs.get(
                fontName
            );
        }
    } catch (error) {
        console.warn(
            "Could not resolve PDF page font:",
            fontName,
            error
        );
    }

    return null;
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

 function buildEditableWordPage(
    page,
    docxLib
) {

    const children = [];
   if (!page) return [];

    const boxes = Array.isArray(page.boxes) ? page.boxes : [];

    
    // const graphics =
    // Array.isArray(page.graphics)
    //     ? page.graphics
    //     : [];

      const structures =
        page.structures || {
            tables: []
        };
    /*
     * Remove header lines from normal document
     * processing.
     */

    const excludedLines =
        page.header?.excludedLines ||
        new Set();

//         console.log(
//     "PDF HEADER CONTACT DEBUG",
//     {
//         page: page.pageNumber,

//         hasHeader:
//             Boolean(page.header),

//         hasContactBox:
//             Boolean(page.header?.contactBox),

//         contactLines:
//             page.header?.contactBox?.lines?.length || 0,

//         excludedLines:
//             excludedLines.size
//     }
// );

//   const contentLines =
//     (Array.isArray(page.contentLines)
//         ? page.contentLines
//         : Array.isArray(page.lines)
//             ? page.lines
//             : []
//     ).filter(
//         line => !excludedLines.has(line)
//     );

//     console.log("PDF WORD CONTENT CHECK", {
//     page: page.pageNumber,
//     pageLines: Array.isArray(page.lines)
//         ? page.lines.length
//         : -1,
//     pageContentLines: Array.isArray(page.contentLines)
//         ? page.contentLines.length
//         : -1,
//     finalContentLines: contentLines.length,
//     boxes: boxes.length,
//     firstLine: contentLines[0]
//         ? {
//             text: getPdfLineText(contentLines[0]),
//             fragments: getPdfLineFragments(contentLines[0]).length,
//             x: contentLines[0].x,
//             top: contentLines[0].top
//         }
//         : null
// });

    // const contentLines =
    // (page.contentLines || page.lines || []).filter(
    //     line =>
    //         !excludedLines.has(line)
    // );
    /*
     * PAGE 1 HEADER
     */
   if (
    Number(page.pageNumber) === 1 &&
    page.header
) {

           const header =
    createEditablePdfHeader(
        page.header,
        page.width,
        docxLib
    );

        if (header) {
            children.push(header);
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


            console.log(
    "SECTION BAR RENDER INPUT",
    {
        page:
            page.pageNumber,

        sectionBars:
            sectionBars.map(bar => ({
                keys:
                    bar
                        ? Object.keys(bar)
                        : [],

                x:
                    bar?.x,

                y:
                    bar?.y,

                width:
                    bar?.width,

                height:
                    bar?.height,

                lineId:
                    bar?.line?.id ?? null,

                lineText:
                    bar?.line
                        ? getPdfLineText(
                            bar.line
                        )
                        : null
            }))
    }
);



// ---------------------------------------------------------
// INJECT DETECTED PDF TABLES AS REAL WORD TABLE BLOCKS
// ---------------------------------------------------------
/*
 * --------------------------------------------------
 * FORCE DETECTED PDF TABLES INTO WORD BLOCK FLOW
 * --------------------------------------------------
 */

// const detectedTables =
//     Array.isArray(
//         page.structures?.tables
//     )
//         ? page.structures.tables
//         : [];

// const tableBlocks =
//     detectedTables.map(
//         table => ({
//             type: "table",

//             top:
//                 Number(
//                     table.top || 0
//                 ),

//             bottom:
//                 Number(
//                     table.bottom ||
//                     table.top ||
//                     0
//                 ),

//             x:
//                 Number(
//                     table.x || 0
//                 ),

//             width:
//                 Number(
//                     table.width || 0
//                 ),

//             table
//         })
//     );



/*
 * Remove any existing table blocks so
 * we don't render the same table twice.
 */
// blocks =
//     Array.isArray(blocks)
//         ? blocks.filter(
//             block =>
//                 block?.type !==
//                 "table"
//         )
//         : [];

/*
 * Add the real table blocks.
 */
// blocks.push(
//     ...tableBlocks
// );

// blocks.sort(
//     (a, b) =>
//         Number(
//             a.top || 0
//         ) -
//         Number(
//             b.top || 0
//         )
// );

/* 
 * --------------------------------------------------
 * CONTENT LINES
 * --------------------------------------------------
 *
 * Table source lines MUST NOT go through the normal
 * paragraph/block builder.
 *
 * Otherwise buildStructuredPdfBlocks() can create a
 * table block from them, and later filtering that
 * block can accidentally remove the whole page flow.
 */

const baseContentLines =
    Array.isArray(page.contentLines)
        ? page.contentLines
        : Array.isArray(page.lines)
            ? page.lines
            : [];


/*
 * Collect source line IDs belonging to detected tables.
 */
const tableLineIds =
    page.tableLineIds instanceof Set
        ? page.tableLineIds
        : new Set(
            (Array.isArray(page.structures?.tables)
                ? page.structures.tables
                : []
            ).flatMap(
                table =>
                    Array.isArray(table?.sourceLines)
                        ? table.sourceLines
                            .map(line => line?.id)
                            .filter(id => id != null)
                        : []
            )
        );


/*
 * Normal content = everything except:
 *
 * - excluded/header lines
 * - original table source lines
 */
const contentLines =
    baseContentLines.filter(
        line => {

            if (!line) {
                return false;
            }

            if (excludedLines.has(line)) {
                return false;
            }

            if (
                line.id != null &&
                tableLineIds.has(line.id)
            ) {
                return false;
            }

            return true;
        }
    );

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

console.log(
    "PDF WORD CONTENT CHECK",
    {
        page: page.pageNumber,

        pageLines:
            Array.isArray(page.lines)
                ? page.lines.length
                : -1,

        pageContentLines:
            Array.isArray(page.contentLines)
                ? page.contentLines.length
                : -1,

        finalContentLines:
            contentLines.length,

        tableLineIds:
            tableLineIds.size,

        boxes:
            boxes.length,

        firstLine:
            contentLines[0]
                ? {
                    text:
                        getPdfLineText(
                            contentLines[0]
                        ),

                    fragments:
                        getPdfLineFragments(
                            contentLines[0]
                        ).length,

                    x:
                        contentLines[0].x,

                    top:
                        contentLines[0].top
                }
                : null
    }
);


/*
 * --------------------------------------------------
 * REPAIR ORDINALS
 * --------------------------------------------------
 */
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
 * --------------------------------------------------
 * PRESERVE HEADING RULE METADATA
 * --------------------------------------------------
 *
 * repairPdfOrdinalLines() may return new line objects.
 * Restore headingRule from the original extracted lines
 * using stable line IDs, with object identity as fallback.
 */

const headingRuleByLineId = new Map();
const headingRuleByLineObject = new WeakMap();

const headingRuleSources = [
    ...(Array.isArray(page.lines) ? page.lines : []),
    ...baseContentLines,
    ...contentLines
];

for (const sourceLine of headingRuleSources) {
    if (!sourceLine?.headingRule) {
        continue;
    }

    headingRuleByLineObject.set(
        sourceLine,
        sourceLine.headingRule
    );

    if (sourceLine.id != null) {
        headingRuleByLineId.set(
            sourceLine.id,
            sourceLine.headingRule
        );
    }
}

for (const line of repairedLines) {
    if (!line || line.headingRule) {
        continue;
    }

    const rule =
        headingRuleByLineObject.get(line) ||
        (
            line.id != null
                ? headingRuleByLineId.get(line.id)
                : null
        );

    if (rule) {
        line.headingRule = rule;
    }
}

console.log("PDF HEADING RULE PROPAGATION", {
    page: page.pageNumber,

    sourceRules: headingRuleByLineId.size,

    repairedLinesWithRules:
        repairedLines.filter(
            line => Boolean(line?.headingRule)
        ).length,

    matchedLines:
        repairedLines
            .filter(line => line?.headingRule)
            .map(line => ({
                id: line.id,
                text: getPdfLineText(line),
                headingRule: line.headingRule
            }))
});

/*
 * --------------------------------------------------
 * BUILD NORMAL DOCUMENT BLOCKS
 * --------------------------------------------------
 *
 * IMPORTANT:
 * Table lines have already been removed above.
 *
 * Therefore this builder is now responsible ONLY
 * for ordinary page content.
 */

// let blocks =
//     buildStructuredPdfBlocks(
//         repairedLines,
//         page.structures,
//         sectionBars,
//         []
//     );

 let blocks = buildStructuredPdfBlocks(
    repairedLines,
    page.structures,
    sectionBars,
    boxes
);

    blocks =
    Array.isArray(blocks)
        ? blocks.map(block => ({
            ...block,
            _pdfPageNumber:
                page.pageNumber
        }))
        : [];

        if (
    Array.isArray(blocks) &&
    Array.isArray(sectionBars)
) {
    for (
        const block of blocks
    ) {
        if (!block) {
            continue;
        }

        const blockLines =
            Array.isArray(block.lines)
                ? block.lines
                : [];

        const matchedBar =
            sectionBars.find(
                bar => {
                    if (!bar?.line) {
                        return false;
                    }

                    return blockLines.some(
                        line =>
                            line === bar.line ||
                            (
                                line?.id != null &&
                                bar.line?.id != null &&
                                line.id ===
                                bar.line.id
                            )
                    );
                }
            );

        if (matchedBar) {
            block.sectionBar =
                matchedBar;
        }
    }
}
/*
 * --------------------------------------------------
 * FORCE SECTION BAR ASSOCIATION
 * --------------------------------------------------
 *
 * Match detected PDF section bars to their
 * original PDF text lines.
 *
 * This is done AFTER block creation so the
 * renderer cannot lose the association.
 */

// if (Array.isArray(blocks) && sectionBars.length) {

//     blocks =
//         blocks.map(
//             block => {

//                 if (
//                     block?.sectionBar
//                 ) {
//                     return block;
//                 }

//                 const blockLines =
//                     Array.isArray(block?.lines)
//                         ? block.lines
//                         : [];

//                 const matchedBar =
//                     sectionBars.find(
//                         bar => {

//                             const barLine =
//                                 bar?.line;

//                             if (!barLine) {
//                                 return false;
//                             }

//                             return blockLines.some(
//                                 line => {

//                                     if (!line) {
//                                         return false;
//                                     }

//                                     if (
//                                         line ===
//                                         barLine
//                                     ) {
//                                         return true;
//                                     }

//                                     if (
//                                         line.id != null &&
//                                         barLine.id != null &&
//                                         line.id ===
//                                         barLine.id
//                                     ) {
//                                         return true;
//                                     }

//                                     return false;
//                                 }
//                             );
//                         }
//                     );

//                 if (!matchedBar) {
//                     return block;
//                 }

//                 return {
//                     ...block,
//                     sectionBar:
//                         matchedBar
//                 };
//             }
//         );
// }

if (
    Array.isArray(blocks) &&
    sectionBars.length
) {
    blocks =
        blocks.map(
            block => {

                if (
                    block?.sectionBar
                ) {
                    return block;
                }

                const blockLines =
                    Array.isArray(
                        block?.lines
                    )
                        ? block.lines
                        : [];

                if (!blockLines.length) {
                    return block;
                }

                const matchedBar =
                    sectionBars.find(
                        bar => {

                            /*
                             * Preferred:
                             * detector already attached
                             * the source PDF line.
                             */
                            if (
                                bar?.line
                            ) {
                                return blockLines.some(
                                    line =>
                                        line ===
                                            bar.line ||
                                        (
                                            line?.id != null &&
                                            bar.line?.id != null &&
                                            line.id ===
                                                bar.line.id
                                        )
                                );
                            }

                            /*
                             * Generic geometry fallback.
                             *
                             * A section bar belongs to a
                             * heading when its vertical
                             * position overlaps the heading
                             * line and its horizontal span
                             * contains most of that line.
                             */
                            const barX =
                                Number(
                                    bar?.x
                                );

                            const barY =
                                Number(
                                    bar?.y
                                );

                            const barWidth =
                                Number(
                                    bar?.width
                                );

                            const barHeight =
                                Number(
                                    bar?.height
                                );

                            if (
                                !Number.isFinite(
                                    barX
                                ) ||
                                !Number.isFinite(
                                    barY
                                ) ||
                                !Number.isFinite(
                                    barWidth
                                ) ||
                                !Number.isFinite(
                                    barHeight
                                )
                            ) {
                                return false;
                            }

                            const barRight =
                                barX +
                                barWidth;

                            const barBottom =
                                barY +
                                barHeight;

                            return blockLines.some(
                                line => {

                                    const lineX =
                                        Number(
                                            line?.x
                                        );

                                    const lineY =
                                        Number(
                                            line?.top ??
                                            line?.y
                                        );

                                    const lineWidth =
                                        Number(
                                            line?.width
                                        );

                                    const lineHeight =
                                        Number(
                                            line?.height
                                        );

                                    if (
                                        !Number.isFinite(
                                            lineX
                                        ) ||
                                        !Number.isFinite(
                                            lineY
                                        )
                                    ) {
                                        return false;
                                    }

                                    const lineRight =
                                        lineX +
                                        (
                                            Number.isFinite(
                                                lineWidth
                                            )
                                                ? lineWidth
                                                : 0
                                        );

                                    const lineBottom =
                                        lineY +
                                        (
                                            Number.isFinite(
                                                lineHeight
                                            )
                                                ? lineHeight
                                                : 10
                                        );

                                    const verticalOverlap =
                                        lineBottom >=
                                            barY - 2 &&
                                        lineY <=
                                            barBottom + 2;

                                    const horizontalOverlap =
                                        lineRight >=
                                            barX &&
                                        lineX <=
                                            barRight;

                                    return (
                                        verticalOverlap &&
                                        horizontalOverlap
                                    );
                                }
                            );
                        }
                    );

                if (!matchedBar) {
                    return block;
                }

                return {
                    ...block,

                    sectionBar:
                        matchedBar
                };
            }
        );
}


/*
 * --------------------------------------------------
 * ATTACH HEADING RULES TO BLOCKS
 * --------------------------------------------------
 */

blocks = blocks.map(block => {
    if (!block) {
        return block;
    }

    const blockLines = Array.isArray(block.lines)
        ? block.lines
        : [];

    const headingRule =
        block.headingRule ||
        blockLines
            .map(line => line?.headingRule)
            .find(Boolean) ||
        null;

    return headingRule
        ? {
            ...block,
            headingRule
        }
        : block;
});

console.log("PDF HEADING RULE BLOCK CHECK", {
    page: page.pageNumber,

    blocksWithRules: blocks
        .filter(block => block?.headingRule)
        .map(block => ({
            text: (block.lines || [])
                .map(getPdfLineText)
                .join(" "),
            headingRule: block.headingRule
        }))
});


console.log(
    "PDF SECTION BAR FINAL CHECK",
    {
        page:
            page.pageNumber,

        detectedBars:
            sectionBars.length,

        blocksWithBars:
            blocks.filter(
                block =>
                    Boolean(
                        block?.sectionBar
                    )
            ).length,

        headings:
            blocks
                .filter(
                    block =>
                        Boolean(
                            block?.sectionBar
                        )
                )
                .map(
                    block => ({
                        text:
                            block.lines
                                ?.map(
                                    line =>
                                        getPdfLineText(
                                            line
                                        )
                                )
                                .join(" | "),

                        bar:
                            block.sectionBar
                                ? {
                                    x:
                                        block.sectionBar.x,

                                    y:
                                        block.sectionBar.y,

                                    width:
                                        block.sectionBar.width,

                                    height:
                                        block.sectionBar.height
                                }
                                : null
                    })
                )
    }
);



if (!Array.isArray(blocks)) {
    blocks = [];
}


/*
 * --------------------------------------------------
 * NORMAL CONTENT FALLBACK
 * --------------------------------------------------
 *
 * This MUST happen BEFORE adding table blocks.
 *
 * Otherwise tableBlocks makes blocks.length > 0
 * and the fallback never executes.
 */

if (
    blocks.length === 0 &&
    repairedLines.length
) {

    console.warn(
        "PDF WORD: structured builder returned no normal blocks; using paragraph fallback."
    );

    blocks =
        repairedLines
            .filter(
                line =>
                    String(
                        getPdfLineText(line) || ""
                    ).trim()
            )
            .map(
                line => {

                    const top =
                        Number(
                            line.top ??
                            line.y ??
                            0
                        );

                    const height =
                        Number(
                            line.height ??
                            line.fontSize ??
                            12
                        );

                    return {
                        type:
                            "paragraph",

                        top,

                        bottom:
                            top +
                            height,

                        x:
                            Number(
                                line.x || 0
                            ),

                        lines:
                            [line]
                    };
                }
            );
}


/*
 * --------------------------------------------------
 * DETECTED REAL TABLE BLOCKS
 * --------------------------------------------------
 */

const detectedTables =
    Array.isArray(
        page.structures?.tables
    )
        ? page.structures.tables
        : [];


// const tableBlocks =
//     detectedTables
//         .map(
//             table => ({

//                 type:
//                     "table",

//                 top:
//                     Number(
//                         table.top || 0
//                     ),

//                 bottom:
//                     Number(
//                         table.bottom ??
//                         table.top ??
//                         0
//                     ),

//                 x:
//                     Number(
//                         table.x || 0
//                     ),

//                 width:
//                     Number(
//                         table.width || 0
//                     ),

//                 table
//             })
//         );

const pageHeight =
    Number(
        page.height || 792
    );


const tableBlocks =
    detectedTables
        .map(
            table => {

                /*
                 * table.top / table.bottom are currently
                 * measured in PDF coordinates.
                 *
                 * PDF:
                 *     origin = bottom-left
                 *
                 * Normal PDF.js text lines:
                 *     top = top-left / downward
                 *
                 * Convert the table geometry so that
                 * table blocks use the SAME coordinate
                 * system as ordinary paragraph blocks.
                 */

            //             const pdfTop =
            //     Number(
            //         box.y ?? 0
            //     );

            // const pdfBottom =
            //     pdfTop +
            //     Number(
            //         box.height || 0
            //     );

                        const pdfTop =
                Number(
                    table.top ?? 0
                );

            const pdfBottom =
                Number(
                    table.bottom ??
                    table.top ??
                    0
                );

            const visualTop =
                pageHeight -
                pdfBottom;

            const visualBottom =
                pageHeight -
                pdfTop;


                return {

                    type:
                        "table",

                    top:
                        visualTop,

                    bottom:
                        visualBottom,

                    x:
                        Number(
                            table.x || 0
                        ),

                    width:
                        Number(
                            table.width || 0
                        ),

                    table
                };
            }
        )
        .filter(
            block =>
                Number.isFinite(
                    block.top
                )
        );

/*
 * There should normally be no table blocks here
 * because table source lines were removed before
 * buildStructuredPdfBlocks().
 *
 * Keep this defensive filter anyway.
 */
blocks =
    Array.isArray(blocks)
        ? blocks.filter(
            block =>
                block?.type !== "table"
        )
        : [];


/*
 * NOW add real Word table blocks.
 */
blocks.push(
    ...tableBlocks
);

console.log(
    "PDF WORD TABLE BLOCKS",
    tableBlocks.map(
        block => ({
            type:
                block.type,

            top:
                block.top,

            bottom:
                block.bottom,

            rows:
                block.table?.rows?.length,

            columns:
                block.table?.columns?.length,

            _pdfPageNumber:
    page.pageNumber
        })
    )
);

// if (!blocks.length && repairedLines.length) {
//     console.warn(
//         "PDF WORD: structured builder returned no blocks; using paragraph fallback."
//     );

//     blocks = repairedLines.map(line => ({
//         type: "paragraph",
//         top: Number(line.top ?? line.y ?? 0),
//         bottom:
//             Number(line.top ?? line.y ?? 0) +
//             Number(line.height ?? line.fontSize ?? 12),
//         lines: [line]
//     }));
// }


    console.log("PDF WORD BLOCK BUILDER RESULT", {
    page: page.pageNumber,
    repairedLines: repairedLines.length,
    structures: page.structures,
    sectionBars: sectionBars.length,
    blocks: Array.isArray(blocks) ? blocks.length : -1,
    blockTypes: Array.isArray(blocks)
        ? blocks.map(b => b?.type)
        : []
});

console.log(
    "PDF BOX PIPELINE",
    {
        page: page.pageNumber,

        pageBoxes:
            Array.isArray(page.boxes)
                ? page.boxes.length
                : "NOT ARRAY",

        boxes:
            Array.isArray(boxes)
                ? boxes.map(box => ({
                    x: box.x,
                    y: box.y,
                    width: box.width,
                    height: box.height,
                    lines:
                        Array.isArray(box.lines)
                            ? box.lines.length
                            : 0
                }))
                : []
    }
);


for (const box of boxes) {

    if (!box) {
        continue;
    }

    const boxX =
        Number(
            box.x ??
            box.left ??
            0
        );

    const boxY =
        Number(
            box.y ??
            box.top ??
            0
        );

    const boxWidth =
        Number(
            box.width ??
            0
        );

    const boxHeight =
        Number(
            box.height ??
            0
        );

    if (
        !Number.isFinite(boxX) ||
        !Number.isFinite(boxY) ||
        !Number.isFinite(boxWidth) ||
        !Number.isFinite(boxHeight) ||
        boxWidth <= 0 ||
        boxHeight <= 0
    ) {
        continue;
    }

    blocks.push({
        type: "box",

        _isPdfBox: true,
        _pdfPageNumber:
            Number(page.pageNumber),

        top: boxY,

        bottom:
            boxY +
            boxHeight,

        x: boxX,
        width: boxWidth,
        height: boxHeight,

        lines:
            Array.isArray(box.lines)
                ? box.lines
                : [],

        box
    });
}

/*
 * --------------------------------------------------
 * PRESERVE VISUAL PDF ORDER
 * --------------------------------------------------
 *
 * All normal blocks use line.top.
 *
 * Table blocks were converted above from PDF
 * bottom-left coordinates to the same top-down
 * coordinate system.
 *
 * Therefore every block can now be ordered using
 * the same coordinate.
 */

blocks.sort(
    (a, b) => {

        const aTop =
            Number(
                a?.top ?? 0
            );

        const bTop =
            Number(
                b?.top ?? 0
            );

        if (
            Number.isFinite(aTop) &&
            Number.isFinite(bTop)
        ) {
            return aTop - bTop;
        }

        if (
            Number.isFinite(aTop)
        ) {
            return -1;
        }

        if (
            Number.isFinite(bTop)
        ) {
            return 1;
        }

        return 0;
    }
);

// blocks.sort(
//     (a, b) =>
//         getPdfBlockTop(a) -
//         getPdfBlockTop(b)
// );
/*
 * --------------------------------------------------
 * PRESERVE ORIGINAL PDF CONTENT ORDER
 * --------------------------------------------------
 *
 * Do NOT sort document blocks using PDF y/top
 * coordinates.
 *
 * The PDF extraction already has a natural source
 * order. Word is a flowing document, so that source
 * order is what should determine where the table
 * appears.
 */

// const lineOrder =
//     new Map();

// const originalPageLines =
//     Array.isArray(page.lines)
//         ? page.lines
//         : [];


// originalPageLines.forEach(
//     (line, index) => {

//         if (
//             line?.id != null
//         ) {
//             lineOrder.set(
//                 line.id,
//                 index
//             );
//         }
//     }
// );


// /*
//  * Find the earliest original PDF line used by
//  * each normal block.
//  */
// function getBlockSourceOrder(
//     block
// ) {

//     if (!block) {
//         return Number.MAX_SAFE_INTEGER;
//     }


//     /*
//      * REAL TABLE
//      */
//     if (
//         block.type === "table" &&
//         block.table
//     ) {

//         if (
//             Number.isFinite(
//                 Number(
//                     block.table.sourceIndex
//                 )
//             )
//         ) {
//             return Number(
//                 block.table.sourceIndex
//             );
//         }


//         const sourceLines =
//             Array.isArray(
//                 block.table.sourceLines
//             )
//                 ? block.table.sourceLines
//                 : [];


//         const indexes =
//             sourceLines
//                 .map(
//                     line =>
//                         lineOrder.get(
//                             line?.id
//                         )
//                 )
//                 .filter(
//                     Number.isFinite
//                 );


//         if (indexes.length) {
//             return Math.min(
//                 ...indexes
//             );
//         }
//     }


//     /*
//      * NORMAL PARAGRAPH / HEADING / BULLET
//      */
//     const lines =
//         Array.isArray(
//             block.lines
//         )
//             ? block.lines
//             : [];


//     const indexes =
//         lines
//             .map(
//                 line =>
//                     lineOrder.get(
//                         line?.id
//                     )
//             )
//             .filter(
//                 Number.isFinite
//             );


//     if (indexes.length) {
//         return Math.min(
//             ...indexes
//         );
//     }


//     /*
//      * Fallback only when a block has no source
//      * line information.
//      */
//     return Number.MAX_SAFE_INTEGER;
// }


// /*
//  * Store source order on every block.
//  */
// blocks =
//     blocks.map(
//         (block, index) => ({

//             ...block,

//             _pdfSourceOrder:
//                 getBlockSourceOrder(
//                     block
//                 ),

//             _pdfBlockIndex:
//                 index
//         })
//     );


// /*
//  * Sort ONLY by original PDF source order.
//  *
//  * Stable fallback keeps existing order when two
//  * blocks refer to the same source line.
//  */
// blocks.sort(
//     (a, b) => {

//         const ao =
//             Number(
//                 a?._pdfSourceOrder
//             );

//         const bo =
//             Number(
//                 b?._pdfSourceOrder
//             );


//         if (
//             Number.isFinite(ao) &&
//             Number.isFinite(bo) &&
//             ao !== bo
//         ) {
//             return ao - bo;
//         }


//         if (
//             Number.isFinite(ao) &&
//             !Number.isFinite(bo)
//         ) {
//             return -1;
//         }


//         if (
//             !Number.isFinite(ao) &&
//             Number.isFinite(bo)
//         ) {
//             return 1;
//         }


//         return (
//             Number(
//                 a?._pdfBlockIndex || 0
//             ) -
//             Number(
//                 b?._pdfBlockIndex || 0
//             )
//         );
//     }
// );

/*
 * --------------------------------------------------
 * PRESERVE ORIGINAL PDF FLOW ORDER
 * --------------------------------------------------
 *
 * IMPORTANT:
 *
 * Do NOT sort blocks using top/y coordinates.
 *
 * Word is a flowing document. The table must be
 * inserted where its ORIGINAL source lines occurred
 * in the PDF extraction sequence.
 */


/*
 * Use BOTH object identity and line.id.
 *
 * Object identity is important because some processing
 * functions can preserve the original line object while
 * changing other properties.
 */
const lineObjectOrder =
    new Map();

const lineIdOrder =
    new Map();


/*
 * `baseContentLines` is the best source for the
 * actual page reading sequence because it is the
 * sequence that was used to create contentLines.
 */
const originalFlowLines =
    Array.isArray(baseContentLines)
        ? baseContentLines
        : (
            Array.isArray(page.lines)
                ? page.lines
                : []
        );


originalFlowLines.forEach(
    (line, index) => {

        if (!line) {
            return;
        }


        /*
         * Exact object reference.
         */
        lineObjectOrder.set(
            line,
            index
        );


        /*
         * Stable ID.
         */
        if (line.id != null) {

            lineIdOrder.set(
                line.id,
                index
            );
        }
    }
);


/*
 * Get the original PDF position of a line.
 */
function getPdfSourceLineOrder(
    line
) {

    if (!line) {
        return null;
    }


    /*
     * First try exact object identity.
     */
    if (
        lineObjectOrder.has(
            line
        )
    ) {

        return lineObjectOrder.get(
            line
        );
    }


    /*
     * Then try the original line ID.
     */
    if (
        line.id != null &&
        lineIdOrder.has(
            line.id
        )
    ) {

        return lineIdOrder.get(
            line.id
        );
    }


    return null;
}


/*
 * Get the earliest source position represented
 * by a block.
 */
function getBlockSourceOrder(
    block
) {
    if (!block) {
        return Number.MAX_SAFE_INTEGER;
    }

    /*
     * --------------------------------------------------
     * PDF RECTANGULAR BOX
     * --------------------------------------------------
     *
     * A box belongs at its visual PDF position.
     * It must NOT be sent to the end of the document
     * simply because its extracted text lines are not
     * the same object references as contentLines.
     */

    if (
        block.type === "box" ||
        block._isPdfBox
    ) {
        const top =
            Number(
                block.top
            );

        if (Number.isFinite(top)) {
            /*
             * Use a position between source lines.
             *
             * This keeps the box near its actual PDF
             * location without disturbing ordinary
             * paragraph/table source ordering.
             */
            let nearestIndex =
                Number.MAX_SAFE_INTEGER;

            for (
                const [line, index]
                of lineObjectOrder.entries()
            ) {

                const lineTop =
                    Number(
                        line?.top ??
                        line?.y ??
                        Infinity
                    );

                if (
                    Number.isFinite(lineTop) &&
                    lineTop >= top
                ) {
                    nearestIndex =
                        index - 0.25;

                    break;
                }
            }

            return nearestIndex;
        }

        return Number.MAX_SAFE_INTEGER;
    }

    console.log(
    "=== PDF BOX DETECTION ===",
    {
        page:
            page.pageNumber,

        count:
            boxes.length,

        boxes:
            boxes.map(
                box => ({
                    x: box.x,
                    y: box.y,
                    width: box.width,
                    height: box.height,

                    lines:
                        Array.isArray(
                            box.lines
                        )
                            ? box.lines.length
                            : 0
                })
            )
    }
);
    /*
     * existing table handling below this point
     */

    /*
     * ------------------------------------------
     * REAL TABLE
     * ------------------------------------------
     */
    if (
        block.type === "table" &&
        block.table
    ) {

        /*
         * The table detector has already recorded
         * the exact row position.
         */
        if (
            Number.isFinite(
                Number(
                    block.table.sourceIndex
                )
            )
        ) {

            return Number(
                block.table.sourceIndex
            );
        }


        /*
         * Defensive fallback:
         * calculate it from the table's source lines.
         */
        const sourceLines =
            Array.isArray(
                block.table.sourceLines
            )
                ? block.table.sourceLines
                : [];


        const indexes =
            sourceLines
                .map(
                    line =>
                        getPdfSourceLineOrder(
                            line
                        )
                )
                .filter(
                    value =>
                        Number.isFinite(
                            value
                        )
                );


        if (indexes.length) {

            return Math.min(
                ...indexes
            );
        }
    }


    /*
     * ------------------------------------------
     * NORMAL BLOCK
     * ------------------------------------------
     */
    const blockLines =
        Array.isArray(
            block.lines
        )
            ? block.lines
            : [];


    const indexes =
        blockLines
            .map(
                line =>
                    getPdfSourceLineOrder(
                        line
                    )
            )
            .filter(
                value =>
                    Number.isFinite(
                        value
                    )
            );


    if (indexes.length) {

        return Math.min(
            ...indexes
        );
    }


    /*
     * Blocks without source lines are placed
     * after source-backed content.
     */
    return Number.MAX_SAFE_INTEGER;
}


/*
 * Attach the original PDF source position to
 * every block.
 */
blocks =
    blocks.map(
        (block, index) => ({

            ...block,

            _pdfSourceOrder:
                getBlockSourceOrder(
                    block
                ),

            _pdfBlockIndex:
                index
        })
    );


/*
 * ------------------------------------------
 * SORT BY ORIGINAL SOURCE POSITION ONLY
 * ------------------------------------------
 *
 * This is NOT a y/top sort.
 */
blocks.sort(
    (a, b) => {

        const aOrder =
            Number(
                a?._pdfSourceOrder
            );

        const bOrder =
            Number(
                b?._pdfSourceOrder
            );


        /*
         * Both blocks have source positions.
         */
        if (
            Number.isFinite(
                aOrder
            ) &&
            Number.isFinite(
                bOrder
            )
        ) {

            if (
                aOrder !==
                bOrder
            ) {

                return (
                    aOrder -
                    bOrder
                );
            }


            /*
             * Same source line:
             * retain the original block order.
             */
            return (
                Number(
                    a?._pdfBlockIndex ||
                    0
                ) -
                Number(
                    b?._pdfBlockIndex ||
                    0
                )
            );
        }


        /*
         * Source-backed blocks always come first.
         */
        if (
            Number.isFinite(
                aOrder
            )
        ) {

            return -1;
        }


        if (
            Number.isFinite(
                bOrder
            )
        ) {

            return 1;
        }


        /*
         * Neither has source information.
         */
        return (
            Number(
                a?._pdfBlockIndex ||
                0
            ) -
            Number(
                b?._pdfBlockIndex ||
                0
            )
        );
    }
);

console.log(
    "PDF WORD FINAL FLOW ORDER",
    blocks.map(
        block => ({

            type:
                block.type,

            sourceOrder:
                block._pdfSourceOrder,

            text:
                block.type === "table"
                    ? "TABLE"
                    : (
                        Array.isArray(
                            block.lines
                        )
                            ? block.lines
                                .map(
                                    line =>
                                        getPdfLineText(
                                            line
                                        )
                                )
                                .join(" | ")
                            : ""
                    ),

            top:
                block.top,

            tableRows:
                block.table?.rows?.length,

            tableColumns:
                block.table?.columns?.length
        })
    )
);

// blocks.sort(
//     (a, b) =>
//         Number(a.top || 0) -
//         Number(b.top || 0)
// );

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

   let previousBlock = null;

console.log("=== PDF PAGE FIRST BLOCK ===", {
    page: page.pageNumber,

    first: blocks[0]
        ? {
            type: blocks[0].type,
            top: blocks[0].top,
            bottom: blocks[0].bottom,
            height: blocks[0].height,
            page: blocks[0]._pdfPageNumber,
            text: Array.isArray(blocks[0].lines)
                ? blocks[0].lines
                    .map(line => getPdfLineText(line))
                    .join(" | ")
                : ""
        }
        : null,

    second: blocks[1]
        ? {
            type: blocks[1].type,
            top: blocks[1].top,
            bottom: blocks[1].bottom,
            height: blocks[1].height,
            page: blocks[1]._pdfPageNumber
        }
        : null
});


for (const block of blocks) {

    console.log(  "PDF TABLE BLOCK DEBUG", {
        page: page.pageNumber,

        type: block.type,

        effectiveType:
            block.type === "bullet" ||
            block.type === "list" ||
            block.type === "table"
                ? block.type
                : isPdfHeadingBlock(block)
                    ? "heading"
                    : isPdfSubheadingBlock(block)
                        ? "subheading"
                        : block.type,

        text:
            block.lines
                ?.map(line =>
                    getPdfLineText(line)
                )
                .join(" | "),

        sectionBar:
            Boolean(block.sectionBar),
             structureTables:
            page.structures?.tables?.length || 0,

        tableBlocks:
            blocks.filter(
                block =>
                    block.type === "table"
            ).length,

        blocks: blocks.map(block => ({
            type: block.type,
            top: block.top,
            bottom: block.bottom,
            rows:
                block.table?.rows?.length || 0,
            columns:
                block.table?.columns?.length || 0
        }))
    });


    let element = null;


    /*
     * Determine final block type from
     * PDF structure/formatting.
     */
    let effectiveBlockType = block.type;


    /*
     * Do not interfere with existing
     * bullet/list/table detection.
     */
    if (
        block.type !== "bullet" &&
        block.type !== "list" &&
        block.type !== "table"
    ) {

        if (isPdfHeadingBlock(block)) {

            effectiveBlockType = "heading";

        } else if (isPdfSubheadingBlock(block)) {

            effectiveBlockType = "subheading";

        } else if (block.type === "paragraph") {

            effectiveBlockType = "paragraph";
        }
    }


    console.log("PDF WORD EFFECTIVE BLOCK", {
        page: page.pageNumber,
        originalType: block.type,
        effectiveType: effectiveBlockType
    });

    console.log(
    "=== FINAL BOX BLOCKS ===",
    blocks
        .filter(
            block =>
                block.type === "box"
        )
        .map(
            block => ({
                page:
                    block._pdfPageNumber,

                top:
                    block.top,

                bottom:
                    block.bottom,

                x:
                    block.x,

                width:
                    block.width,

                height:
                    block.height,

                lines:
                    block.lines?.length
            })
        )
);

    switch (effectiveBlockType) {

        /*
         * KEEP EXISTING BULLET PATH.
         */
        case "bullet":

            element =
                createPdfBulletParagraph(
                    block,
                    previousBlock,
                    docxLib
                );

            break;


        /*
         * LIST
         */
        case "list":

            element =
                createPdfBulletParagraph(
                    block,
                    previousBlock,
                    docxLib
                );

            break;


        /*
         * REAL PDF TABLE
         */
        case "table":

            if (block.table) {

                element =
                    createPdfTable(
                        block.table,
                        docxLib
                    );
            }

            break;


        /*
         * MAIN HEADING
         */
        case "heading":
{
        console.log(
    "PDF HEADING RENDER CHECK",
    {
        text:
            block.lines
                ?.map(line =>
                    getPdfLineText(line)
                )
                .join(" | "),

        sectionBar:
            block.sectionBar
                ? {
                    x: block.sectionBar.x,
                    y: block.sectionBar.y,
                    width: block.sectionBar.width,
                    height: block.sectionBar.height
                }
                : null
    }
);
            element =
                createWordHeadingFromPdfBlock(
                    block,
                    previousBlock,
                    page.width,
                    docxLib
                );}

            break;


        /*
         * SUBHEADING
         *
         * Use the same heading renderer so
         * formatting is preserved consistently.
         */
        case "subheading":

            element =
                createWordHeadingFromPdfBlock(
                    block,
                    previousBlock,
                    page.width,
                    docxLib
                );

            break;


        /*
         * ORDINARY PARAGRAPH
         */
        case "paragraph":

            element =
                createWordParagraphFromPdfBlock(    
                    block,
                    previousBlock,
                    page.width,
                    docxLib
                );

            break;

case "box":
    element =
        createPdfBoxElement(
            block.box,
            docxLib
        );
    break;
        /*
         * SAFE FALLBACK
         */
        default:

            console.warn(
                "PDF WORD: unknown block type:",
                block.type
            );

            element =
                createWordParagraphFromPdfBlock(
                    block,
                    previousBlock,
                    page.width,
                    docxLib
                );

            break;
    }


    console.log("PDF WORD ELEMENT", {
        page: page.pageNumber,

        blockType: block.type,

        effectiveType: effectiveBlockType,

        hasElement:
            Boolean(element),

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

    contentLines:
        contentLines?.length,

    repairedLines:
        repairedLines?.length,

    blocks:
        blocks?.length,

    children:
        children?.length
});

/*
 * --------------------------------------------------
 * PDF GRAPHICS
 * --------------------------------------------------
 *
 * Logos, barcodes, borders, boxes, lines and other
 * non-text visual objects are inserted as floating
 * images.
 *
 * The actual PDF text is NOT included in these
 * crops because detectPdfGraphicRegions() masks
 * the text areas first.
 */

// if (
//     graphics.length &&
//     page.canvas
// ) {

//     const graphicElements =
//         createPdfGraphicElements(
//             graphics,
//             page.canvas,
//             page.width,
//             page.height,
//             docxLib
//         );


//     children.push(
//         ...graphicElements
//     );
// }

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
    // let before = 0;

    // if (previousLine) {

    //     const delta =
    //         line.top -
    //         previousLine.bottom;

    //     if (
    //         delta > 0
    //     ) {
    //         before =
    //             Math.round(
    //                 delta * 20
    //             );
    //     }
    // }

    let before = 0;

if (
    previousLine &&
    previousLine.pageNumber === line.pageNumber
) {
    const delta =
        Number(line.top || 0) -
        (
            Number(previousLine.bottom || 0)
        );

    /*
     * Only preserve small gaps that occur
     * between lines on the SAME PDF page.
     */
    if (delta > 0) {
        before =
            Math.min(
                Math.round(delta * 20),
                120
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

            before:0,

            after: 0,

            line: getPdfBlockLineHeight(
        block.lines
    ),
    lineRule: "auto"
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

             const inferred =
    inferPdfFontStyle(item);

item.bold =
    Boolean(item.bold) ||
    inferred.bold;

item.italic =
    Boolean(item.italic) ||
    inferred.italic;

    if (typeof item.bold !== "boolean") {
    item.bold = detectPdfBold(item);
}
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
    if (!line) {
        return "left";
    }

    const fragments =
        getPdfLineFragments(line);

    if (!fragments.length) {
        return "left";
    }

    const left =
        Number(line.x ?? fragments[0].x ?? 0);

    const right =
        Number(line.right) ||
        (
            left +
            Number(line.width ?? 0)
        );

    /*
     * If line.width/right is unavailable,
     * calculate the right edge from fragments.
     */
    const calculatedRight =
        Math.max(
            right,
            ...fragments.map(fragment =>
                Number(fragment.x ?? 0) +
                Number(fragment.width ?? 0)
            )
        );

    const center =
        (
            left +
            calculatedRight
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
        calculatedRight >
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

// function detectContactBox(
//     canvas,
//     pageWidth,
//     pageHeight
// ) {

//     /*
//      * This PDF contains an actual vector
//      * rectangle around the contact details.
//      *
//      * Coordinates from the source:
//      *
//      * x      = 356.8
//      * y      = 56.95
//      * width  = 234.15
//      * height = 33.10
//      */
//     return {
//         x: 356.8,
//         y: 56.95,
//         width: 234.15,
//         height: 33.10
//     };
// }

// function createPdfContactBox(
//     contactBox,
//     docxLib
// ) {

//     const {
//         Paragraph,
//         TextRun,
//         Table,
//         TableRow,
//         TableCell,
//         WidthType,
//         BorderStyle,
//         HeightRule
//     } = docxLib;

//     if (
//         !contactBox ||
//         !contactBox.lines?.length
//     ) {
//         return null;
//     }

//     const paragraphs =
//         contactBox.lines.map(
//             line =>
//                 new Paragraph({

//                     spacing: {
//                         before: 0,
//                         after: 0,

//                         line:
//                             Math.max(
//                                 180,
//                                 Math.round(
//                                     getPdfBlockLineHeight(
//                                         [line]
//                                     )
//                                 )
//                             ),

//                         lineRule:
//                             "exact"
//                     },

//                     children:
//                         buildEditableRunsFromLines(
//                             [line],
//                             docxLib
//                         )
//                 })
//         );

//     const border = {
//         style:
//             BorderStyle.SINGLE,

//         size: 4,

//         color:
//             "000000"
//     };

//     const cell =
//         new TableCell({

//             width: {
//                 size:
//                     pointsToTwips(
//                         contactBox.width
//                     ),

//                 type:
//                     WidthType.DXA
//             },

//             margins: {
//                 top:
//                     pointsToTwips(
//                         Math.max(
//                             1,
//                             contactBox.height *
//                             0.08
//                         )
//                     ),

//                 bottom:
//                     pointsToTwips(
//                         Math.max(
//                             1,
//                             contactBox.height *
//                             0.05
//                         )
//                     ),

//                 left:
//                     pointsToTwips(
//                         Math.max(
//                             1,
//                             contactBox.width *
//                             0.03
//                         )
//                     ),

//                 right:
//                     pointsToTwips(
//                         Math.max(
//                             1,
//                             contactBox.width *
//                             0.03
//                         )
//                     )
//             },

//             borders: {
//                 top:
//                     border,

//                 bottom:
//                     border,

//                 left:
//                     border,

//                 right:
//                     border,

//                 insideHorizontal: {
//                     style:
//                         BorderStyle.NONE,
//                     size: 0
//                 },

//                 insideVertical: {
//                     style:
//                         BorderStyle.NONE,
//                     size: 0
//                 }
//             },

//             children:
//                 paragraphs
//         });

//     const row =
//         new TableRow({

//             height: {
//                 value:
//                     pointsToTwips(
//                         contactBox.height
//                     ),

//                 rule:
//                     HeightRule.EXACT
//             },

//             children: [
//                 cell
//             ]
//         });

//     return new Table({

//         width: {
//             size:
//                 pointsToTwips(
//                     contactBox.width
//                 ),

//             type:
//                 WidthType.DXA
//         },

//         columnWidths: [
//             pointsToTwips(
//                 contactBox.width
//             )
//         ],

//         borders: {
//             top:
//                 border,

//             bottom:
//                 border,

//             left:
//                 border,

//             right:
//                 border,

//             insideHorizontal: {
//                 style:
//                     BorderStyle.NONE,
//                 size: 0
//             },

//             insideVertical: {
//                 style:
//                     BorderStyle.NONE,
//                 size: 0
//             }
//         },

//         rows: [
//             row
//         ]
//     });
// }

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


function normalizePdfMarker(text) {
    return String(text ?? "")
        /*
         * Microsoft/Symbol bullet.
         */
        .replace(/\uF0B7/g, "•")

        /*
         * Symbol square bullet.
         */
        .replace(/\uF0A7/g, "•")

        /*
         * Symbol check mark.
         */
        .replace(/\uF0FC/g, "✓")

        /*
         * Common arrow/dingbat bullets.
         */
        .replace(/\uF0D8/g, "➢")
        .replace(/\uF0E0/g, "➔");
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

// let before = 0;

// if (
//     previousBlock &&
//     previousBlock.lines?.length &&
//     firstLine
// ) {

//     const previousLastLine =
//         previousBlock.lines[
//             previousBlock.lines.length - 1
//         ];

//     const samePage =
//         previousLastLine?.pageNumber ===
//         firstLine?.pageNumber;

//     if (samePage) {

//         const gap =
//             Number(firstLine.top || 0) -
//             Number(previousLastLine.bottom || 0);

//         if (gap > 0) {

//             before =
//                 Math.min(
//                     Math.round(gap * 20),
//                     80
//                 );
//         }
//     }
// }

let before = 0;

/*
 * NEVER inherit vertical spacing across PDF pages.
 *
 * Each PDF page becomes its own Word section, so the
 * first block of a page must start at the top of that
 * section.
 */
const currentPageNumber =
    Number(
        firstLine?.pageNumber ??
        block?._pdfPageNumber ??
        0
    );

const previousPageNumber =
    Number(
        previousBlock?.lines?.[
            previousBlock.lines.length - 1
        ]?.pageNumber ??
        previousBlock?._pdfPageNumber ??
        0
    );

const samePdfPage =
    currentPageNumber > 0 &&
    previousPageNumber > 0 &&
    currentPageNumber === previousPageNumber;

if (
    samePdfPage &&
    previousBlock?.lines?.length &&
    firstLine
) {
    const previousLastLine =
        previousBlock.lines[
            previousBlock.lines.length - 1
        ];

    const gap =
        Number(firstLine.top || 0) -
        Number(previousLastLine.bottom || 0);

    if (gap > 0) {
        before =
            Math.min(
                Math.round(gap * 20),
                40
            );
    }
}

if (
    Number(block?._pdfPageNumber || 0) > 0 &&
    Number(previousBlock?._pdfPageNumber || 0) !==
        Number(block?._pdfPageNumber || 0)
) {
    before = 0;
}
    /*
     * Normal PDF line height.
     *
     * 10pt Times New Roman in this PDF is
     * approximately 11-12pt high.
     */
//  const lineHeight =
//     Math.max(
//         220,
//         Math.round(
//             Math.max(
//                 10,
//                 firstLine.height
//             ) * 20
//         )
//     );

const pdfLineHeight =
    Number(
        firstLine.height ||
        firstLine.fontSize ||
        10
    );

const lineHeight =
    Math.max(
        180,
        Math.round(
            pdfLineHeight * 20
        )
    );
  const previousType =
    previousBlock?.type || null;

const currentType =
    block.type || null;

/*
 * Small separation between logical PDF sections.
 *
 * This does NOT increase line height.
 * It only separates paragraphs/sections.
 */
// if (
//     previousBlock &&
//     previousType !== currentType
// ) {
//     before =
//         Math.max(
//             before,
//             80
//         );
// }

if (
    previousBlock &&
    samePdfPage &&
    previousType !== currentType
) {
    before = Math.max(before, 80);
}

const options = {
    spacing: {
        before,
        after: 0,
        line: lineHeight,
        lineRule: "auto"
    },
    children: runs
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
    // if (
    //     block.type === "heading" &&
    //     block.sectionBar
    // ) {

    //     const bar =
    //         block.sectionBar;

    //     /*
    //      * The original PDF rectangle is:
    //      *
    //      * x = ~54.6
    //      * width = ~502.8
    //      *
    //      * With a 612pt page this gives matching
    //      * left and right indents.
    //      */
    //     options.indent = {

    //         left:
    //             Math.round(
    //                 bar.x * 20
    //             ),

    //         right:
    //             Math.round(
    //                 (
    //                     pageWidth -
    //                     (
    //                         bar.x +
    //                         bar.width
    //                     )
    //                 ) * 20
    //             )
    //     };

    //     /*
    //      * This is the actual gray rectangle.
    //      *
    //      * It is paragraph shading, not a textbox,
    //      * so the heading remains ordinary editable
    //      * Word text.
    //      */
    //     options.shading = {
    //         fill:
    //             "F2F2F2"
    //     };

    //     /*
    //      * Match the source rectangle height.
    //      */
    //     options.spacing.line =
    //         Math.max(
    //             220,
    //             Math.round(
    //                 bar.height * 20
    //             )
    //         );

    //     // options.spacing.before =
    //     //     previousBlock
    //     //         ? Math.max(
    //     //             0,
    //     //             Math.round(
    //     //                 (
    //     //                     bar.y -
    //     //                     previousBlock.lines[
    //     //                         previousBlock.lines.length - 1
    //     //                     ].bottom
    //     //                 ) * 20
    //     //             )
    //     //         )
    //     //         : 0;

    //     options.spacing.before = 0;
    //     options.spacing.after = 0;
    // }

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

// function createWordHeadingFromPdfBlock(
//     block,
//     previousBlock,
//     pageWidth,
//     docxLib
// ) {
//     const Paragraph =
//         resolveDocxConstructor(
//             docxLib,
//             "Paragraph"
//         );

//     const lines =
//         Array.isArray(block?.lines)
//             ? block.lines
//             : [];

//     const children = [];

//     for (const line of lines) {

//         const fragments =
//             getPdfLineFragments(line);

//         if (!fragments.length) {
//             continue;
//         }

//         for (const fragment of fragments) {

//             if (!fragment) {
//                 continue;
//             }

//     //       const text =
//     // typeof fragment.text === "string"
//     //     ? fragment.text
//     //     : typeof fragment.str === "string"
//     //         ? fragment.str
//     //         : "";

//             const text =
//             getPdfFragmentText(
//                 fragment
//             );
//             if (!text) {
//                 continue;
//             }

//             /*
//              * IMPORTANT:
//              * Every fragment in a heading/subheading
//              * is forced to bold.
//              */
//             //       const headingItem = {
//             //     ...fragment,
//             //     bold:
//             //         Boolean(fragment.bold) ||
//             //         Boolean(fragment.fontProfile?.bold),

//             //     italic:
//             //         Boolean(fragment.italic) ||
//             //         Boolean(fragment.italics) ||
//             //         Boolean(fragment.fontProfile?.italic),

//             //     underline:
//             //         Boolean(fragment.underline) ||
//             //         Boolean(fragment.underlined) ||
//             //         Boolean(fragment.fontProfile?.underline) ||
//             //         Boolean(fragment.fontProfile?.underlined)
//             // };

//             const headingItem = {
//             ...fragment
//         };
//                     let run;

//             if (fragment.link) {

//                 run =
//                     createPdfHyperlinkRun(
//                         headingItem,
//                         text,
//                         docxLib
//                     );

//             } else {

//                 run =
//                     createPdfTextRun(
//                         headingItem,
//                         text,
//                         docxLib
//                     );
//             }

//             if (run) {
//                 children.push(run);
//             }
//         }
//     }

//     if (!children.length) {
//         return null;
//     }

// const firstLine =
//     lines[0] || {};

// const bar =
//     block.sectionBar || null;

// const headingLeft =
//     bar
//         ? Math.round(
//             Number(bar.x || 0) * 20
//         )
//         : Math.round(
//             Number(firstLine.x || 0) * 20
//         );

// const headingRight =
//     bar
//         ? Math.round(
//             (
//                 Number(pageWidth || 0) -
//                 (
//                     Number(bar.x || 0) +
//                     Number(bar.width || 0)
//                 )
//             ) * 20
//         )
//         : Math.round(
//             (
//                 Number(pageWidth || 0) -
//                 (
//                     Number(firstLine.x || 0) +
//                     Number(firstLine.width || 0)
//                 )
//             ) * 20
//         );

// return new Paragraph({

//     children,

//     /*
//      * Gray rectangular section bar.
//      *
//      * Apply this to every heading/subheading,
//      * not only headings for which a vector
//      * rectangle was detected.
//      */
//     shading: {
//         type: "clear",
//         fill: "D9D9D9"
//     },

//     indent: {
//         left:
//             Math.max(
//                 0,
//                 headingLeft
//             ),
//         right:
//             Math.max(
//                 0,
//                 headingRight
//             )
//     },

//     /*
//      * PDF 2 also has a visible line below
//      * every heading.
//      */
//     border: {
//         bottom: {
//             style: "single",
//             size: 6,
//             color: "4472C4"
//         }
//     },

//     spacing: {
//         before: 80,
//         after: 80,
//         line: 240,
//         lineRule: "auto"
//     },

//     keepNext: true
// });
// }

// function createWordHeadingFromPdfBlock(
//     block,
//     previousBlock,
//     pageWidth,
//     docxLib
// ) {
//     const Paragraph =
//         resolveDocxConstructor(
//             docxLib,
//             "Paragraph"
//         );

//     const lines =
//         Array.isArray(block?.lines)
//             ? block.lines
//             : [];

//     const children = [];

//     for (const line of lines) {

//         const fragments =
//             getPdfLineFragments(line);

//         for (const fragment of fragments) {

//             const text =
//                 typeof fragment?.text === "string"
//                     ? fragment.text
//                     : typeof fragment?.str === "string"
//                         ? fragment.str
//                         : "";

//             if (!text) {
//                 continue;
//             }

//             const headingItem = {
//                 ...fragment,
//                 bold: true
//             };

//             const run =
//                 fragment.link
//                     ? createPdfHyperlinkRun(
//                         headingItem,
//                         text,
//                         docxLib
//                     )
//                     : createPdfTextRun(
//                         headingItem,
//                         text,
//                         docxLib
//                     );

//             if (run) {
//                 children.push(run);
//             }
//         }
//     }

// //     if (!children.length) {
// //         return null;
// //     }

// //   return new Paragraph({
// //     children,

// //     shading:
// //         block.sectionBar
// //             ? {
// //                 type: "clear",
// //                 fill: "D9D9D9"
// //             }
// //             : undefined,

// //     border:
// //         block.sectionBar
// //             ? {
// //                 top: {
// //                     style: "single",
// //                     size: 2,
// //                     color: "D9D9D9"
// //                 },
// //                 bottom: {
// //                     style: "single",
// //                     size: 2,
// //                     color: "D9D9D9"
// //                 },
// //                 left: {
// //                     style: "single",
// //                     size: 2,
// //                     color: "D9D9D9"
// //                 },
// //                 right: {
// //                     style: "single",
// //                     size: 2,
// //                     color: "D9D9D9"
// //                 }
// //             }
// //             : undefined,

// //     spacing: {
// //         before: 0,
// //         after: 0,
// //         line: 240,
// //         lineRule: "auto"
// //     },

// //     indent: {
// //         left: 0,
// //         right: 0
// //     },

// //     keepNext: true,
// //     keepLines: true
// // });

// if (!children.length) {
//     return null;
// }

// /*
//  * Resolve visual metadata from the block and its lines
//  * BEFORE creating shading or borders.
//  */
// const detectedSectionBar =
//     block?.sectionBar ||
//     lines
//         .map(line => line?.sectionBar)
//         .find(Boolean) ||
//     null;

// const hasSectionBar = Boolean(detectedSectionBar);

// // const detectedHeadingRule =
// //     block?.headingRule ||
// //     lines
// //         .map(line => line?.headingRule)
// //         .find(Boolean) ||
// //     null;

// // console.log("WORD BLOCK SHAPE", {
// //     keys: Object.keys(block || {}),
// //     headingRule: block?.headingRule,
// //     linesIsArray: Array.isArray(block?.lines),
// //     lineCount: block?.lines?.length,
// //     firstLineKeys: Object.keys(block?.lines?.[0] || {}),
// //     firstLineRule: block?.lines?.[0]?.headingRule
// // });

// console.log("WORD BLOCK DETAIL", JSON.stringify({
//     blockKeys: Object.keys(block || {}),
//     blockHeadingRule: block?.headingRule,
//     lines: (block?.lines || []).map(line => ({
//         keys: Object.keys(line || {}),
//         text: line?.text,
//         headingRule: line?.headingRule,
//         top: line?.top,
//         y: line?.y,
//         height: line?.height
//     }))
// }, null, 2));

// const detectedHeadingRule =
//     block?.headingRule ||
//     (Array.isArray(block?.lines)
//         ? block.lines.find(line => line?.headingRule)?.headingRule
//         : null);

// console.log("WORD HEADING RULE RESULT", detectedHeadingRule);

// //     if (!hasSectionBar && detectedHeadingRule) {
// //     headingBorder = {
// //         bottom: {
// //             style: "single",
// //             size: Number(detectedHeadingRule.size) || 1,
// //             color: String(
// //                 detectedHeadingRule.color || "0070C0"
// //             ).replace(/^#/, "").toUpperCase()
// //         }
// //     };
// // }
// console.log("WORD HEADING RULE", {
//     text: block.text,
//     detectedHeadingRule
// });
// /*
//  * A gray section bar takes precedence.
//  * Do not add a separate underline/rule to it.
//  */
// const headingShading = hasSectionBar
//     ? {
//         type: "clear",
//         fill: "D9D9D9"
//     }
//     : undefined;

// /*
//  * Only headings without section-bar shading
//  * can receive a separate bottom rule.
//  *
//  * Expected headingRule shape, if available:
//  * { color: "0070C0", size: 1 }
//  *
//  * Use the actual property names from your detector.
//  */
// // let headingBorder;

// // if (hasSectionBar) {
// //     // Gray section bar: no separate blue underline.
// //     headingBorder = undefined;
// // } else if (detectedHeadingRule) {
// //     headingBorder = {
// //         bottom: {
// //             style: "single",
// //             size: Number(detectedHeadingRule.size) || 1,
// //             color: String(
// //                 detectedHeadingRule.color || "0070C0"
// //             ).replace(/^#/, "").toUpperCase()
// //         }
// //     };
// // }

// // else if (!hasSectionBar && detectedHeadingRule) {
// //     headingBorder = {
// //         bottom: {
// //             style: "single",
// //             size: Number(detectedHeadingRule.size) || 1,
// //             color: String(detectedHeadingRule.color || "0070C0")
// //                 .replace(/^#/, "")
// //                 .toUpperCase()
// //         }
// //     };
// // }

// // let headingBorder;

// // console.log("HEADING RULE DEBUG", {
// //     text: lines.map(line => getPdfLineText(line)).join(" "),
// //     hasSectionBar,
// //     detectedHeadingRule
// // });

// // const headingText = lines
// //     .map(line => getPdfLineText(line) || "")
// //     .join(" ")
// //     .trim();

// // const isMainHeading = /^PRIYANKA NIGAM$/i.test(headingText);

// // if (hasSectionBar) {
// //     // Gray section bars must not get a separate blue underline.
// //     headingBorder = undefined;
// // } else if (detectedHeadingRule) {
// //     headingBorder = {
// //         bottom: {
// //             style: "single",
// //             size: Number(detectedHeadingRule.size) || 1,
// //             color: String(detectedHeadingRule.color || "0070C0")
// //                 .replace(/^#/, "")
// //                 .toUpperCase()
// //         }
// //     };
// // } else if (isMainHeading) {
// //     // Fallback for CV_priya.pdf when no PDF rule was detected.
// //     headingBorder = {
// //         bottom: {
// //             style: "single",
// //             size: 2,
// //             color: "0070C0"
// //         }
// //     };
// // }


// // console.log("HEADING VISUAL MODEL", {
// //     text: lines
// //         .map(line => getPdfLineText(line))
// //         .join(" | "),
// //     hasSectionBar,
// //     detectedHeadingRule
// // });

// // console.log("HEADING BORDER FINAL", {
// //     text: lines.map(line => getPdfLineText(line) || "").join(" ").trim(),
// //     headingBorder,
// //     hasSectionBar,
// //     childrenCount: children.length
// // });

// // console.log("HEADING STYLE OUTPUT", {
// //     text: lines.map(getPdfLineText).join(" "),
// //     hasSectionBar,
// //     detectedHeadingRule,
// //     headingShading,
// //     headingBorder
// // });

// const headingBorder = detectedHeadingRule
//     ? {
//         bottom: {
//             style: "single",
//             size: Math.max(1, Number(detectedHeadingRule.size) || 1),
//             color: String(detectedHeadingRule.color || "0070C0")
//                 .replace(/^#/, "")
//                 .toUpperCase()
//         }
//     }
//     : undefined;

// return new Paragraph({
//     children,

//     shading: headingShading,
//     border: headingBorder,

//     spacing: {
//         before: 0,
//         after: 0,
//         line: 240,
//         lineRule: "auto"
//     },

//     indent: {
//         left: 0,
//         right: 0
//     },

//     keepNext: true,
//     keepLines: true
// });
// }


function createWordHeadingFromPdfBlock(
    block,
    previousBlock,
    pageWidth,
    docxLib
) {
    const Paragraph =
        resolveDocxConstructor(
            docxLib,
            "Paragraph"
        );

    const lines =
        Array.isArray(block?.lines)
            ? block.lines
            : [];

    const children = [];

    for (const line of lines) {
        const fragments = getPdfLineFragments(line);

        for (const fragment of fragments) {
            const text =
                typeof fragment?.text === "string"
                    ? fragment.text
                    : typeof fragment?.str === "string"
                        ? fragment.str
                        : "";

            if (!text) {
                continue;
            }

            const headingItem = {
                ...fragment,
                bold: true
            };

            const run = fragment.link
                ? createPdfHyperlinkRun(
                    headingItem,
                    text,
                    docxLib
                )
                : createPdfTextRun(
                    headingItem,
                    text,
                    docxLib
                );

            if (run) {
                children.push(run);
            }
        }
    }

    if (!children.length) {
        return null;
    }

    // Resolve section-bar metadata from the block or its lines.
    const detectedSectionBar =
        block?.sectionBar ||
        lines
            .map(line => line?.sectionBar)
            .find(Boolean) ||
        null;

    const hasSectionBar = Boolean(detectedSectionBar);

    // Resolve the rule from the block or a line within it.
    const detectedHeadingRule =
        block?.headingRule ||
        lines
            .map(line => line?.headingRule)
            .find(Boolean) ||
        null;

    console.log("WORD HEADING METADATA", {
        text: lines.map(line => line?.text || "").join(" "),
        hasSectionBar,
        detectedHeadingRule
    });

    // Gray section-bar shading takes precedence over a separate rule.
    const headingShading = hasSectionBar
        ? {
            type: "clear",
            fill: "D9D9D9"
        }
        : undefined;

    // Do not draw the extra blue line under a gray section bar.
    const headingBorder =
        detectedHeadingRule && !hasSectionBar
            ? {
                bottom: {
                    style: "single",
                    size: Math.max(
                        1,
                        Number(detectedHeadingRule.size) || 1
                    ),
                    color: String(
                        detectedHeadingRule.color || "0070C0"
                    )
                        .replace(/^#/, "")
                        .toUpperCase()
                }
            }
            : undefined;

    return new Paragraph({
        children,

        shading: headingShading,
        border: headingBorder,

        spacing: {
            before: 0,
            after: 0,
            line: 240,
            lineRule: "auto"
        },

        indent: {
            left: 0,
            right: 0
        },

        keepNext: true,
        keepLines: true
    });
}


function createPdfBoxBorder(
    BorderStyle,
    size = 4,
    color = "000000"
) {
    return {
        style:
            BorderStyle.SINGLE ||
            "single",
        size,
        color
    };
}

function normalizePdfShadingColor(value) {
    const valueText =
        String(value || "")
            .replace("#", "")
            .trim();

    if (
        /^[0-9a-f]{6}$/i.test(
            valueText
        )
    ) {
        return valueText.toUpperCase();
    }

    return "D9D9D9";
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

             const inferred =
    inferPdfFontStyle(item);

item.bold =
    Boolean(item.bold) ||
    inferred.bold;

item.italic =
    Boolean(item.italic) ||
    inferred.italic;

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

function buildEditableRunsFromLines(lines, docxLib) {
    const runs = [];

    if (!Array.isArray(lines)) {
        return runs;
    }

    for (const line of lines) {
        if (!line) {
            continue;
        }

        const fragments =
            getPdfLineFragments(line);

        if (!fragments.length) {
            continue;
        }

        for (const fragment of fragments) {
            if (!fragment) {
                continue;
            }

            const text =
                getPdfFragmentText(fragment);

            if (!text) {
                continue;
            }

            /*
             * --------------------------------------------------
             * 1. Real PDF annotation link
             * --------------------------------------------------
             */

            if (fragment.link) {
                const hyperlinkRun =
                    createPdfHyperlinkRun(
                        fragment,
                        text,
                        docxLib
                    );

                if (hyperlinkRun) {
                    runs.push(hyperlinkRun);
                    continue;
                }
            }

            /*
             * --------------------------------------------------
             * 2. Detect ordinary URLs inside PDF text.
             *
             * This is required because your PDF contains URLs
             * but has no PDF Link annotations.
             * --------------------------------------------------
             */

            const urlPattern =
                /(https?:\/\/[^\s<>()]+|www\.[^\s<>()]+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi;

            let lastIndex = 0;
            let match;

            while (
                (match =
                    urlPattern.exec(text)) !== null
            ) {
                const before =
                    text.slice(
                        lastIndex,
                        match.index
                    );

                if (before) {
                    const normalRun =
                        createPdfTextRun(
                            fragment,
                            before,
                            docxLib
                        );

                    if (normalRun) {
                        runs.push(normalRun);
                    }
                }

                let url =
                    match[0];

                let href = url;

                /*
                 * Email becomes mailto.
                 */
                if (
                    /^[^@\s]+@[^@\s]+\.[^@\s]+$/i
                        .test(url)
                ) {
                    href = `mailto:${url}`;
                } else if (
                    /^www\./i.test(url)
                ) {
                    href = `https://${url}`;
                }

                const hyperlinkItem = {
                    ...fragment,
                    link: href
                };

                const hyperlinkRun =
                    createPdfHyperlinkRun(
                        hyperlinkItem,
                        url,
                        docxLib
                    );

                if (hyperlinkRun) {
                    runs.push(hyperlinkRun);
                }

                lastIndex =
                    match.index +
                    match[0].length;
            }

            const after =
                text.slice(lastIndex);

            if (after) {
                const normalRun =
                    createPdfTextRun(
                        fragment,
                        after,
                        docxLib
                    );

                if (normalRun) {
                    runs.push(normalRun);
                }
            }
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
     const inferred =
    inferPdfFontStyle(item);

item.bold =
    Boolean(item.bold) ||
    inferred.bold;

item.italic =
    Boolean(item.italic) ||
    inferred.italic;

    for (
        const line of lines
    ) {

        if (
            !line.items.length
        ) {
            continue;
        }

        if (typeof item.bold !== "boolean") {
    item.bold = detectPdfBold(item);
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
      if (!block) {
        return null;
    }

    if (!Array.isArray(block.lines)) {
        block = {
            ...block,
            lines: []
        };
    }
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
            lineRule: "auto"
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
    if (
        !canvas ||
        !canvas.width ||
        !canvas.height
    ) {
        return [];
    }

    const ctx =
        canvas.getContext("2d", {
            willReadFrequently: true
        });

    if (!ctx) {
        return [];
    }

    const image =
        ctx.getImageData(
            0,
            0,
            canvas.width,
            canvas.height
        );

    const data = image.data;

    const scaleX =
        canvas.width / pageWidth;

    const scaleY =
        canvas.height / pageHeight;

    const result = [];

    /*
     * Detect horizontal gray regions.
     *
     * We deliberately use a broad gray range rather
     * than one exact RGB value because PDF rendering,
     * antialiasing and browser color conversion can
     * change the pixels slightly.
     */
    const isGray =
        (r, g, b, a) => {
            if (a < 180) {
                return false;
            }

            const max =
                Math.max(r, g, b);

            const min =
                Math.min(r, g, b);

            const spread =
                max - min;

            /*
             * Gray means RGB channels are reasonably
             * close to each other.
             */
            if (spread > 12) {
                return false;
            }

            /*
             * Ignore white/background.
             */
            if (r > 245) {
                return false;
            }

            /*
             * Ignore very dark text.
             *
             * Gray section bars normally sit in the
             * middle-light range.
             */
            if (r < 120) {
                return false;
            }

            return true;
        };

    /*
     * Scan rows and measure the horizontal gray span.
     */
    const rowCandidates = [];

    for (
        let y = 0;
        y < canvas.height;
        y++
    ) {
        let minX = canvas.width;
        let maxX = -1;
        let count = 0;

        for (
            let x = 0;
            x < canvas.width;
            x++
        ) {
            const p =
                (y * canvas.width + x) * 4;

            const r = data[p];
            const g = data[p + 1];
            const b = data[p + 2];
            const a = data[p + 3];

            if (
                isGray(
                    r,
                    g,
                    b,
                    a
                )
            ) {
                minX =
                    Math.min(
                        minX,
                        x
                    );

                maxX =
                    Math.max(
                        maxX,
                        x
                    );

                count++;
            }
        }

        const span =
            maxX >= minX
                ? maxX - minX + 1
                : 0;

        /*
         * A section bar should cover a substantial
         * horizontal portion of the page.
         */
        if (
            count >= canvas.width * 0.20 &&
            span >= canvas.width * 0.35
        ) {
            rowCandidates.push({
                y,
                minX,
                maxX,
                span
            });
        }
    }

    if (!rowCandidates.length) {
        return [];
    }

    /*
     * Merge neighbouring candidate rows.
     */
    const groups = [];

    for (
        const row of rowCandidates
    ) {
        const last =
            groups[
                groups.length - 1
            ];

        if (
            last &&
            row.y <= last.bottom + 2
        ) {
            last.bottom =
                row.y;

            last.minX =
                Math.min(
                    last.minX,
                    row.minX
                );

            last.maxX =
                Math.max(
                    last.maxX,
                    row.maxX
                );

            continue;
        }

        groups.push({
            top: row.y,
            bottom: row.y,
            minX: row.minX,
            maxX: row.maxX
        });
    }

    /*
     * Convert canvas coordinates back to PDF points.
     */
    for (
        const group of groups
    ) {
        const x =
            group.minX / scaleX;

        const right =
            (group.maxX + 1) / scaleX;

        const top =
            group.top / scaleY;

        const bottom =
            (group.bottom + 1) / scaleY;

        const width =
            right - x;

        const height =
            bottom - top;

        /*
         * Section headings normally have a shallow
         * horizontal rectangle.
         */
        if (
            width < pageWidth * 0.35 ||
            height < 4 ||
            height > 35
        ) {
            continue;
        }

        result.push({
            x,
            y: top,
            width,
            height,
            right,
            bottom,
            source: "canvas-gray-bar"
        });
    }

    return result;
}

function applyPdfTransform(
    matrix,
    x,
    y
) {
    return {
        x:
            matrix[0] * x +
            matrix[2] * y +
            matrix[4],

        y:
            matrix[1] * x +
            matrix[3] * y +
            matrix[5]
    };
}


function multiplyPdfTransforms(
    a,
    b
) {
    return [
        a[0] * b[0] +
            a[2] * b[1],

        a[1] * b[0] +
            a[3] * b[1],

        a[0] * b[2] +
            a[2] * b[3],

        a[1] * b[2] +
            a[3] * b[3],

        a[0] * b[4] +
            a[2] * b[5] +
            a[4],

        a[1] * b[4] +
            a[3] * b[5] +
            a[5]
    ];
}


function isPdfGrayFill(
    fill
) {
    if (!fill) {
        return false;
    }

    const r =
        Number(fill.r);

    const g =
        Number(fill.g);

    const b =
        Number(fill.b);

    if (
        ![
            r,
            g,
            b
        ].every(
            Number.isFinite
        )
    ) {
        return false;
    }

    /*
     * Neutral colour:
     * RGB channels are reasonably close.
     */
    const neutral =
        Math.max(
            r,
            g,
            b
        ) -
        Math.min(
            r,
            g,
            b
        );

    if (neutral > 0.08) {
        return false;
    }

    /*
     * Reject white and almost-white backgrounds.
     * Accept normal PDF gray fills.
     */
    const luminance =
        (
            r +
            g +
            b
        ) / 3;

    return (
        luminance >= 0.45 &&
        luminance <= 0.95
    );
}


function deduplicatePdfSectionBars(
    bars
) {
    const result = [];

    for (const bar of bars) {

        const duplicate =
            result.some(
                existing =>
                    Math.abs(
                        existing.x -
                        bar.x
                    ) < 1 &&
                    Math.abs(
                        existing.y -
                        bar.y
                    ) < 1 &&
                    Math.abs(
                        existing.width -
                        bar.width
                    ) < 1 &&
                    Math.abs(
                        existing.height -
                        bar.height
                    ) < 1
            );

        if (!duplicate) {
            result.push(bar);
        }
    }

    return result;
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
    const safeLines =
        Array.isArray(lines)
            ? lines
            : [];

    const safeBars =
        Array.isArray(bars)
            ? bars
            : [];

    for (
        const bar of safeBars
    ) {
        if (!bar) {
            continue;
        }

        const barTop =
            Number(bar.y ?? 0);

        const barBottom =
            Number(
                bar.bottom ??
                (
                    barTop +
                    Number(bar.height || 0)
                )
            );

        const barLeft =
            Number(bar.x ?? 0);

        const barRight =
            Number(
                bar.right ??
                (
                    barLeft +
                    Number(bar.width || 0)
                )
            );

        let bestLine = null;
        let bestScore = Infinity;

        for (
            const line of safeLines
        ) {
            if (!line) {
                continue;
            }

            const lineTop =
                Number(
                    line.top ??
                    line.y ??
                    0
                );

            const lineHeight =
                Number(
                    line.height ??
                    line.fontSize ??
                    10
                );

            const lineBottom =
                lineTop +
                lineHeight;

            const lineLeft =
                Number(
                    line.x ??
                    line.left ??
                    0
                );

            const lineRight =
                lineLeft +
                Number(
                    line.width || 0
                );

            /*
             * Heading text should sit inside or very
             * close to the gray bar.
             */
            const verticalOverlap =
                Math.min(
                    barBottom,
                    lineBottom
                ) -
                Math.max(
                    barTop,
                    lineTop
                );

            if (
                verticalOverlap < 0
            ) {
                continue;
            }

            const horizontalOverlap =
                Math.min(
                    barRight,
                    lineRight
                ) -
                Math.max(
                    barLeft,
                    lineLeft
                );

            if (
                horizontalOverlap < 0
            ) {
                continue;
            }

            const verticalDistance =
                Math.abs(
                    (
                        barTop +
                        barBottom
                    ) / 2 -
                    (
                        lineTop +
                        lineBottom
                    ) / 2
                );

            const score =
                verticalDistance -
                (
                    horizontalOverlap *
                    0.05
                );

            if (
                score < bestScore
            ) {
                bestScore = score;
                bestLine = line;
            }
        }

        if (bestLine) {
            bar.line =
                bestLine;

            bestLine.sectionBar =
                bar;
        }
    }


    return safeBars;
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
                    )
            )
            .sort(
                (a, b) =>
                    a.top -
                    b.top
            )[0] || null;

    // if (
    //     nameLine
    // ) {
    //     excluded.add(
    //         nameLine
    //     );
    // }

    return {
        // contactBox,
        nameLine
        // ,
        // excludedLines:
        //     excluded
    };
}


async function buildEditablePdfPageModel(
    page,
    pageNumber
) {

      console.log(
        "🚨🚨🚨 NEW buildEditablePdfPageModel IS RUNNING 🚨🚨🚨"
    );
    /*
     * --------------------------------------------------
     * 1. PDF PAGE VIEWPORT
     * --------------------------------------------------
     */
    const view =
        page.getViewport({
            scale: 1
        });



console.log("PDF VIEWPORT CHECK", {
    width:view.width,
    height:view.height,
    convertRect: typeof view.convertToViewportRectangle,
    convertPoint: typeof view.convertToViewportPoint
});

    const width =
        Number(view.width) || 612;

    const height =
        Number(view.height) || 792;


        /*
 * Resolve PDF font resources before reading
 * text formatting information.
 */
if (
    typeof page.getOperatorList === "function"
) {
    try {
        await page.getOperatorList();
    } catch (error) {
        console.warn(
            "PDF operator list could not be resolved:",
            error
        );
    }
}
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
 const items = extractEditablePdfItems(
    rawItems,
    width,
    height,
    page,
    textContent.styles
);

const annotations =
    await page.getAnnotations({
        intent: "display"
    });

attachPdfLinksToItems(
    items,
    annotations,
    height
);

const fontProfiles =
    buildPdfFontProfiles(
        items,
        page
    );

for (const item of items) {

    const profile =
        fontProfiles.get(
            String(
                item?.fontName || ""
            )
        ) || {};

    item.fontProfile =
        profile;

   const inferred =
    inferPdfFontStyle(item);

/*
 * Formatting is per PDF text item.
 * Never inherit bold/italic from another
 * text item merely because the font name
 * is the same.
 */
item.bold =
    Boolean(item.bold) ||
    Boolean(inferred.bold);

item.italic =
    Boolean(item.italic) ||
    Boolean(item.italics) ||
    Boolean(inferred.italic);
}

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
   let lines =
        groupEditablePdfLines(
            uniqueItems
        );

          assignPdfLineIds(lines);

let structures =
    await detectPdfStructures(
        lines,
        page
    );


const normalizeLineText = line =>
    String(getPdfLineText(line) ?? "")
        .replace(/\s+/g, " ")
        .trim();

const educationHeaderIndex = lines.findIndex(line => {
    const text = normalizeLineText(line);

    return /Degree\s*\/\s*Course/i.test(text) &&
           /University\s*\/\s*Board/i.test(text) &&
           /Percentage\s*\/\s*CGPA/i.test(text);
});

// Declare this OUTSIDE the if block so later code can access it.
const suppressedLineIds = new Set();

if (educationHeaderIndex !== -1) {
    const headingIndexes = [];

    for (let i = 0; i < educationHeaderIndex; i++) {
        if (/^EDUCATION$/i.test(normalizeLineText(lines[i]))) {
            headingIndexes.push(i);
        }
    }

    // Keep the closest EDUCATION heading before the table.
    const keepIndex = headingIndexes.length
        ? headingIndexes[headingIndexes.length - 1]
        : -1;

    const additionalInfoIndex = lines.findIndex(
        (line, i) =>
            i > educationHeaderIndex &&
            /^ADDITIONAL PERSONAL INFO$/i.test(
                normalizeLineText(line)
            )
    );

    for (let i = 0; i < lines.length; i++) {
        if (
            /^EDUCATION$/i.test(normalizeLineText(lines[i])) &&
            i !== keepIndex &&
            (
                additionalInfoIndex === -1 ||
                i < additionalInfoIndex
            )
        ) {
            suppressedLineIds.add(lines[i].id);
        }
    }
}

const tableLineIds =
    collectPdfTableLineIds(structures.tables);

for (const line of lines) {
    if (
        tableLineIds.has(line.id) ||
        suppressedLineIds.has(line.id)
    ) {
        continue;
    }

    if (line) {
        line.pageNumber = pageNumber;
    }
}

    

console.log(
    "TABLE RESULT",
    structures.tables.map(
        table => ({
            source:
                table.source,

            rows:
                table.rows?.length || 0,

            columns:
                table.columns?.length || 0,

            top:
                table.top,

            bottom:
                table.bottom,

            cells:
                table.rows?.map(
                    row =>
                        row.cells?.map(
                            cell =>
                                getPdfLineText(
                                    cell.lines?.[0]
                                )
                        )
                )
        })
    )
);

console.log(
    "TABLE LINE IDS",
    [...tableLineIds]
);
    console.log(
    "FINAL PDF STRUCTURES",
    {
        page: pageNumber,
        rows:
            structures.rows?.length || 0,

        columns:
            structures.columnPositions?.length || 0,

        tables:
            structures.tables?.length || 0,

        tableRows:
            structures.tables?.[0]?.rows?.length || 0
    }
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

console.log(
    "🔥🔥🔥 ABOUT TO CALL SECTION BAR DETECTOR"
);

const rawCanvasDetectedBars =
    detectPdfSectionBarsFromCanvas(
        canvas,
        width,
        height
    );

const canvasDetectedBars =
    Array.isArray(
        rawCanvasDetectedBars
    )
        ? rawCanvasDetectedBars
        : [];

console.log(
    "🔥🔥🔥 CANVAS SECTION BARS",
    {
        page: pageNumber,
        count:
            canvasDetectedBars.length,
        bars:
            canvasDetectedBars
    }
);


/*
 * PDF drawing-operation detection.
 *
 * This captures actual PDF vector rectangles /
 * paths instead of depending only on the canvas.
 */
let operatorList = null;

try {
    operatorList =
        await page.getOperatorList({
            intent: "display"
        });
} catch (error) {
    console.warn(
        "PDF WORD: unable to read operator list for graphics.",
        error
    );
}



const headingRulesRaw = detectPdfHeadingRules(
    operatorList,
    width,
    height,
    lines
);

console.log("HEADING RULE PAGE CHECK", {
    pageNumber: page.pageNumber,
    width,
    height,
    viewportWidth: view.width,
    viewportHeight: view.height,
    ruleCount: headingRulesRaw?.length
});

const headingRules = headingRulesRaw.map(rule => {
    const rect = view.convertToViewportRectangle([
        rule.x,
        rule.y - rule.height / 2,
        rule.x + rule.width,
        rule.y + rule.height / 2
    ]);

    const left = Math.min(rect[0], rect[2]);
    const top = Math.min(rect[1], rect[3]);
    const right = Math.max(rect[0], rect[2]);
    const bottom = Math.max(rect[1], rect[3]);

    console.log(
    "RAW HEADING RULES",
    headingRulesRaw.map(rule => ({
        x: rule.x,
        y: rule.y,
        width: rule.width,
        height: rule.height
    }))
);

    console.log("CONVERTED HEADING RULE", {
    originalY: rule.y,
    viewportTop: top,
    viewportBottom: bottom,
    viewportHeight: view.height
});

    return {
        ...rule,
        x: left,
        y: bottom,
        width: right - left,
        height: bottom - top,
        coordinateSpace: "view"
    };
});


console.log("MAPPED HEADING RULES", headingRules);



console.log(
    "ATTACHED RULES",
    lines.filter(line => line.headingRule).map(line => ({
        text: getPdfLineText(line),
        headingRule: line.headingRule
    }))
);

console.log(
    "PDF HEADING RULES",
    {
        page: pageNumber,
        count: headingRules.length,
        rules: headingRules
    }
);


const pdfGrayBars =
    detectPdfGraySectionBars(
        operatorList,
        width,
        height
    );

console.log(
    "🔥 PDF GRAY SECTION BARS",
    {
        page: pageNumber,
        count:
            Array.isArray(pdfGrayBars)
                ? pdfGrayBars.length
                : 0,
        bars:
            pdfGrayBars
    }
);


/*
 * Combine the two detectors.
 *
 * IMPORTANT:
 * rawDetectedBars is declared BEFORE it is used.
 */
const rawDetectedBars = [
    ...canvasDetectedBars,
    ...(
        Array.isArray(pdfGrayBars)
            ? pdfGrayBars
            : []
    )
];


/*
 * Remove duplicate detections.
 */
const uniqueDetectedBars = [];

for (
    const bar of rawDetectedBars
) {
    if (!bar) {
        continue;
    }

    const duplicate =
        uniqueDetectedBars.some(
            existing =>
                Math.abs(
                    Number(existing.x || 0) -
                    Number(bar.x || 0)
                ) < 2 &&
                Math.abs(
                    Number(existing.y || 0) -
                    Number(bar.y || 0)
                ) < 2 &&
                Math.abs(
                    Number(existing.width || 0) -
                    Number(bar.width || 0)
                ) < 2 &&
                Math.abs(
                    Number(existing.height || 0) -
                    Number(bar.height || 0)
                ) < 2
        );

    if (!duplicate) {
        uniqueDetectedBars.push(bar);
    }
}

console.log(
    "🔥🔥🔥 FINAL SECTION BARS",
    {
        page: pageNumber,
        count:
            uniqueDetectedBars.length,
        bars:
            uniqueDetectedBars
    }
);


/*
 * Attach each detected visual bar to the
 * appropriate PDF heading line.
 */
const sectionBars =
    attachSectionLines(
        lines,
        uniqueDetectedBars
    );

console.log(
    "🔥🔥🔥 SECTION BARS AFTER ATTACH",
    {
        page: pageNumber,
        count:
            Array.isArray(sectionBars)
                ? sectionBars.length
                : 0,
        sectionBars
    }
);

attachHeadingRulesToLines(lines, headingRules, sectionBars);
// attachHeadingRulesToLines(
//     lines,
//     headingRules,
//     sectionBars
// );


console.log(
    "ATTACHED HEADING RULES",
    lines
        .filter(line => line.headingRule)
        .map(line => ({
            text: getPdfLineText(line),
            headingRule: line.headingRule
        }))
);


    //     const graphicRegions =
    // detectPdfGraphicRegions(
    //     canvas,
    //     lines,
    //     width,
    //     height
    // );
    /*
     * --------------------------------------------------
     * 7. DETECT GRAY SECTION BARS
     * --------------------------------------------------
     */
    // const detectedBars =
    //     detectPdfSectionBarsFromCanvas(
    //         canvas,
    //         width,
    //         height
    //     );

//     const operatorList =
//     await page.getOperatorList({
//         intent: "display"
//     });

// const pdfGrayBars =
//     detectPdfGraySectionBars(
//         operatorList,
//         width,
//         height
//     );

// console.log(
//     "🔥 PDF GRAY SECTION BARS",
//     {
//         page: pageNumber,
//         count: pdfGrayBars.length,
//         bars: pdfGrayBars
//     }
// );

//     console.log("🔥🔥🔥 ABOUT TO CALL SECTION BAR DETECTOR");

// const rawDetectedBar =
//     detectPdfSectionBarsFromCanvas(
//         canvas,
//         width,
//         height
//     );

// const detectedBars =
//     Array.isArray(rawDetectedBar)
//         ? rawDetectedBar
//         : [];

//         console.log(
//     "🔥🔥🔥 SECTION BAR DETECTOR RETURNED",
//     detectedBars
// );

// console.log("PDF GRAY BAR RAW DETECTION", {
//     page: pageNumber,
//     width,
//     height,
//     canvasWidth: canvas?.width,
//     canvasHeight: canvas?.height,
//     rawDetectedBars,
//     detectedBars,
//     count: detectedBars.length
// });

   

    /*
     * --------------------------------------------------
     * 8. CONNECT GRAY BARS TO THEIR TEXT HEADINGS
     *
     * attachSectionLines() should return the section
     * bar objects, as your existing code already does.
     * --------------------------------------------------
     */
    // const sectionBars =
    //     attachSectionLines(
    //         lines,
    //        uniqueDetectedBars
    //     );


    //         console.log("PDF GRAY BAR AFTER ATTACH", {
    //     page: pageNumber,
    //     count: Array.isArray(sectionBars)
    //         ? sectionBars.length
    //         : -1,
    //     sectionBars
    // });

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

    
//         const contactBox = detectPdfContactBox(
//     lines,
//     width,
//     height
// );

console.log("🔥🔥🔥 ABOUT TO CALL BOX DETECTOR");

// const boxes =
//     await detectPdfRectangularBoxes(
//         page,
//         lines,
//         width,
//         height
//     );

const vectorBoxes =
    await detectPdfRectangularBoxes(
        page,
        lines,
        width,
        height
    );

const canvasBoxes =
    detectPdfGrayFilledBoxesFromCanvas(
        canvas,
        width,
        height
    );

const boxes = [
    ...(Array.isArray(vectorBoxes)
        ? vectorBoxes
        : []),

    ...(Array.isArray(canvasBoxes)
        ? canvasBoxes
        : [])
];

console.log(
    "🔥🔥🔥 VECTOR BOXES",
    vectorBoxes
);

console.log(
    "🔥🔥🔥 CANVAS BOXES",
    canvasBoxes
);

console.log(
    "🔥🔥🔥 FINAL BOXES FROM PDF",
    {
        page: pageNumber,
        count: boxes.length,
        boxes
    }
);

    console.log("🔥 BOXES FROM PDF", {
    page: pageNumber,
    count: boxes?.length || 0,
    boxes
});

console.log(
    "🔥🔥🔥 BOX DETECTOR RETURNED",
    boxes
);

   console.log(
    "PDF RECTANGLE BOX RAW",
    {
        page: pageNumber,
        count: Array.isArray(boxes)
            ? boxes.length
            : -1,
        boxes
    }
);


/*
 * Every text line that belongs to a detected
 * rectangular box is removed from the normal
 * paragraph flow. It will be rendered inside
 * that box instead.
 */


const boxedLineIds =
    new Set();

for (const box of boxes) {
    for (const line of box.lines || []) {
        if (line?.id != null) {
            boxedLineIds.add(line.id);
        }
    }
}

const contentLines =
    lines.filter(
        line =>
            !boxedLineIds.has(
                line?.id
            ) &&
            !tableLineIds.has(
                line?.id
            )
    );

    console.log("🔥 BOXED LINE IDS", [
    ...boxedLineIds
]);

console.log(
    "🔥 CONTENT LINES AFTER BOX REMOVAL",
    contentLines.map(line => ({
        id: line.id,
        text: getPdfLineText(line),
        x: line.x,
        y: line.y,
        top: line.top,
        width: line.width,
        height: line.height
    }))
);

//  const pageModel = {
//     pageNumber,

//     width,
//     height,

//     items:
//         uniqueItems,

//     lines,

//     contentLines,

//     sectionBars,

//     canvas
// };

console.log("🔥 PAGE 1 CONTENT CHECK", {
    pageNumber,
    totalLines: lines.length,
    contentLines: contentLines.length,
    boxes: boxes.map(box => ({
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
        lineCount: box.lines?.length ?? 0,
        source: box.source
    })),
    contentText: contentLines.map(line =>
        getPdfLineText(line)
    )
});

const pageModel = {
    pageNumber,
    width,
    height,
    items: uniqueItems,
    lines,
    contentLines,
    sectionBars,
    structures,
     boxes,
    //   graphics:
    //     graphicRegions || [],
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
  
let header =
    buildPdfHeaderModel(
        pageModel,
        lines
    );

// if (header && contactBox) {
//     header.contactBox = contactBox;
// }

// if (
//     header &&
//     !header.contactBox &&
//     contactBox
// ) {
//     header.contactBox =
//         contactBox;
// }

 
    /*
     * --------------------------------------------------
     * 11. FINAL PAGE MODEL
     * --------------------------------------------------
     */
return {
    ...pageModel,
    annotations,

    header:
        header || null,

    boxes: Array.isArray(boxes)
        ? boxes
        : [],

          structures,

    tableLineIds,
       contentLines,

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
                "auto"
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
    if (!header) {
        return null;
    }

    const Paragraph =
        resolveDocxConstructor(
            docxLib,
            "Paragraph"
        );

    const Table =
        resolveDocxConstructor(
            docxLib,
            "Table"
        );

    const TableRow =
        resolveDocxConstructor(
            docxLib,
            "TableRow"
        );

    const TableCell =
        resolveDocxConstructor(
            docxLib,
            "TableCell"
        );

    if (
        typeof Paragraph !== "function" ||
        typeof Table !== "function" ||
        typeof TableRow !== "function" ||
        typeof TableCell !== "function"
    ) {
        return null;
    }

    if (!header.nameLine) {
        return null;
    }

    /*
     * --------------------------------------------------
     * NAME / LEFT SIDE
     * --------------------------------------------------
     */

    const nameRuns =
        buildEditableRunsFromLines(
            [header.nameLine],
            docxLib
        );

    if (!nameRuns.length) {
        return null;
    }

    const leftParagraph =
        new Paragraph({
            spacing: {
                before: 0,
                after: 0,
                line: Math.max(
                    180,
                    Math.round(
                        getPdfBlockLineHeight(
                            [header.nameLine]
                        )
                    )
                ),
                lineRule: "auto"
            },

            indent: {
                left: Math.max(
                    0,
                    Math.round(
                        Number(
                            header.nameLine.x || 0
                        ) * 20
                    )
                )
            },

            children: nameRuns
        });

    const leftCell =
        new TableCell({
            children: [
                leftParagraph
            ],

            margins: {
                top: 0,
                bottom: 0,
                left: 0,
                right: 0
            },

            borders: {
                top: {
                    style: BorderStyle.NONE,
                    size: 0
                },
                bottom: {
                    style: BorderStyle.NONE,
                    size: 0
                },
                left: {
                    style: BorderStyle.NONE,
                    size: 0
                },
                right: {
                    style: BorderStyle.NONE,
                    size: 0
                }
            }
        });


    /*
     * --------------------------------------------------
     * CONTACT BOX
     * --------------------------------------------------
     */

    const contact =
        header.contactBox || null;

    let rightCell = null;

    if (contact) {

        const contactParagraphs =
            Array.isArray(
                contact.paragraphs
            )
                ? contact.paragraphs
                : [];

        const rightWidth =
            Math.max(
                1,
                Number(
                    contact.width ||
                    pageWidth * 0.35
                )
            );

        rightCell =
            new TableCell({

                width: {
                    size: pointsToTwips(
                        rightWidth
                    ),
                    type: WidthType.DXA
                },

                margins: {
                    top: 0,
                    bottom: 0,

                    left: pointsToTwips(
                        Math.max(
                            2,
                            rightWidth * 0.03
                        )
                    ),

                    right: pointsToTwips(
                        Math.max(
                            2,
                            rightWidth * 0.03
                        )
                    )
                },

                borders: {
                    top:
                        createPdfBoxBorder(
                            BorderStyle,
                            4
                        ),

                    bottom:
                        createPdfBoxBorder(
                            BorderStyle,
                            4
                        ),

                    left:
                        createPdfBoxBorder(
                            BorderStyle,
                            4
                        ),

                    right:
                        createPdfBoxBorder(
                            BorderStyle,
                            4
                        ),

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
                    contactParagraphs.length
                        ? contactParagraphs
                        : [
                            new Paragraph({
                                spacing: {
                                    before: 0,
                                    after: 0
                                },
                                children: []
                            })
                        ]
            });
    }

    /*
     * --------------------------------------------------
     * BUILD THE HEADER TABLE
     * --------------------------------------------------
     */

    if (rightCell) {

        const row =
            new TableRow({
                height: {
                    value:
                        pointsToTwips(
                            Math.max(
                                Number(
                                    contact.height ||
                                    1
                                ),
                                1
                            )
                        ),

                    rule:
                        HeightRule.AT_LEAST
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
                        Math.max(
                            1,
                            Number(
                                pageWidth || 1
                            )
                        )
                    ),

                type: WidthType.DXA
            },

            borders: {
                top: {
                    style: BorderStyle.NONE,
                    size: 0
                },

                bottom: {
                    style: BorderStyle.NONE,
                    size: 0
                },

                left: {
                    style: BorderStyle.NONE,
                    size: 0
                },

                right: {
                    style: BorderStyle.NONE,
                    size: 0
                },

                insideHorizontal: {
                    style: BorderStyle.NONE,
                    size: 0
                },

                insideVertical: {
                    style: BorderStyle.NONE,
                    size: 0
                }
            },

            rows: [
                row
            ]
        });
    }

    /*
     * No contact box.
     * Return the normal name paragraph.
     */

    return leftParagraph;
}

function buildPdfLogicalBlocks(
    originalLines,
    sectionBars
) {
    console.log("USING NEW BUILD PDF LOGICAL BLOCKS");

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
           type: "paragraph",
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
    const currentLines =
        Array.isArray(block?.lines)
            ? block.lines
            : [];

    const previousLines =
        Array.isArray(previousBlock?.lines)
            ? previousBlock.lines
            : [];

    if (
        !currentLines.length ||
        !previousLines.length
    ) {
        return 0;
    }

    const firstLine =
        currentLines[0];

    const previousLine =
        previousLines[
            previousLines.length - 1
        ];

    if (
        !firstLine ||
        !previousLine
    ) {
        return 0;
    }

    const currentTop =
        Number(
            firstLine.top ??
            firstLine.y ??
            0
        );

    const previousBottom =
        Number(
            previousLine.bottom ??
            previousLine.top ??
            previousLine.y ??
            0
        );

    if (
        !Number.isFinite(currentTop) ||
        !Number.isFinite(previousBottom)
    ) {
        return 0;
    }

    const gap =
        currentTop -
        previousBottom;

    if (gap <= 0) {
        return 0;
    }

    /*
     * Ignore tiny PDF positioning noise.
     * Preserve only meaningful vertical gaps.
     */
    if (gap < 2) {
        return 0;
    }

    return Math.min(
        Math.round(gap * 20),
        60
    );
}

// function getPdfLineFragments(line) {
//     if (!line) {
//         return [];
//     }

//     const fragments =
//         Array.isArray(line.spans)
//             ? line.spans
//             : Array.isArray(line.items)
//                 ? line.items
//                 : Array.isArray(line.runs)
//                     ? line.runs
//                     : Array.isArray(line.fragments)
//                         ? line.fragments
//                         : null;

//     if (!fragments) {
//         const text =
//             String(
//                 line.text ??
//                 line.str ??
//                 ""
//             );

//         if (!text) {
//             return [];
//         }

//         return [{
//             text,

//             x:
//                 Number(
//                     line.x ??
//                     line.left ??
//                     0
//                 ),

//             y:
//                 Number(
//                     line.y ??
//                     line.top ??
//                     0
//                 ),

//             width:
//                 Number(
//                     line.width ??
//                     0
//                 ),

//             height:
//                 Number(
//                     line.height ??
//                     0
//                 ),

//             fontName:
//                 line.fontName ||
//                 line.loadedName ||
//                 "",

//             fontFamily:
//                 line.fontFamily ||
//                 line.font ||
//                 "",

//             fontSize:
//                 Number(
//                     line.fontSize ??
//                     line.size ??
//                     10
//                 ),

//             bold:
//                 detectPdfBold(line),

//             italic:
//                 detectPdfItalic(line),

//             superscript:
//                 Boolean(
//                     line.superscript
//                 ),

//             isSuperscript:
//                 Boolean(
//                     line.isSuperscript
//                 )
//         }];
//     }

//     return fragments
//         .map(item => ({
//             text:
//                 String(
//                     item.text ??
//                     item.str ??
//                     ""
//                 ),

//             x:
//                 Number(
//                     item.x ??
//                     item.left ??
//                     item.bbox?.[0] ??
//                     item.transform?.[4] ??
//                     0
//                 ),

//             y:
//                 Number(
//                     item.y ??
//                     item.top ??
//                     item.bbox?.[1] ??
//                     item.transform?.[5] ??
//                     0
//                 ),

//             width:
//                 Number(
//                     item.width ??
//                     0
//                 ),

//             height:
//                 Number(
//                     item.height ??
//                     0
//                 ),

//             /*
//              * Keep these!
//              */
//             fontName:
//                 item.fontName ||
//                 item.loadedName ||
//                 "",

//             fontFamily:
//                 item.fontFamily ||
//                 item.font ||
//                 "",

//             fontSize:
//                 Number(
//                     item.fontSize ??
//                     item.size ??
//                     item.height ??
//                     10
//                 ),

//             bold:
//                 detectPdfBold(item),

//             italic:
//                 detectPdfItalic(item),

//             superscript:
//                 Boolean(
//                     item.superscript
//                 ),

//             isSuperscript:
//                 Boolean(
//                     item.isSuperscript
//                 )
//         }))
//         .filter(
//             item =>
//                 item.text.length > 0
//         );
// }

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
        getPdfFragmentText(line);

    if (!text) {
        return [];
    }

    return [{
        ...line,

        text,

        x: Number(
            line.x ??
            line.left ??
            0
        ),

        y:
            Number(
                line.y ??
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
                line.fontSize ??
                10
            ),

        fontName:
            line.fontName || "",

        fontFamily:
            line.fontFamily || "",

        fontSize:
            Number(
                line.fontSize ||
                line.size ||
                line.height ||
                10
            ),

        // bold:
        //     typeof line.bold === "boolean"
        //         ? line.bold
        //         : detectPdfBold(line),

        // italic:
        //     typeof line.italic === "boolean"
        //         ? line.italic
        //         : (
        //             Boolean(line.italics) ||
        //             detectPdfItalic(line)
        //         ),

   bold:
    Boolean(item.bold) ||
    Boolean(item.fontProfile?.bold) ||
    detectPdfBold(item),

italic:
    Boolean(item.italic) ||
    Boolean(item.italics) ||
    Boolean(item.fontProfile?.italic) ||
    detectPdfItalic(item),

underline:
    Boolean(item.underline) ||
    Boolean(item.underlined) ||
    Boolean(item.fontProfile?.underline) ||
    Boolean(item.fontProfile?.underlined),

        link:
            line.link || null,

        fontProfile:
            line.fontProfile || null
    }];
}

//   return fragments
//     .map(item => ({
//         ...item,

//         text: getPdfFragmentText(item),

//         x: Number(item.x ?? 0),
//         y: Number(item.y ?? 0),

//         width: Number(item.width ?? 0),
//         height: Number(
//             item.height ??
//             item.fontSize ??
//             10
//         ),

//         fontName:
//             item.fontName || "",

//         fontFamily:
//             item.fontFamily || "",

//         fontSize:
//             Number(
//                 item.fontSize ??
//                 10
//             ),

//      // PRESERVE REAL PDF BOLD
//         // bold:
//         //     typeof item.bold === "boolean"
//         //         ? item.bold
//         //         : Boolean(
//         //             item.fontProfile?.bold ||
//         //             detectPdfBold(item)
//         //         ),

//         // italic:
//         //     typeof item.italic === "boolean"
//         //         ? item.italic
//         //         : Boolean(
//         //             item.italics ||
//         //             item.fontProfile?.italic ||
//         //             detectPdfItalic(item)
//         //         ),

//         bold:
//     Boolean(item.bold) ||
//     Boolean(item.fontProfile?.bold) ||
//     detectPdfBold(item),

// italic:
//     Boolean(item.italic) ||
//     Boolean(item.italics) ||
//     Boolean(item.fontProfile?.italic) ||
//     detectPdfItalic(item),

// underline:
//     Boolean(item.underline) ||
//     Boolean(item.underlined) ||
//     Boolean(item.fontProfile?.underline) ||
//     Boolean(item.fontProfile?.underlined),

//         link:
//             item.link || null,

//         fontProfile:
//             item.fontProfile || null
//     }))
//     .filter(
//         item =>
//             String(item.text || "").trim()
//     );

return fragments
    .map(item => {

        const fragment = {
            ...item,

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
                Number(item.width || 0),

            height:
                Number(
                    item.height ||
                    item.fontSize ||
                    10
                ),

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
                    item.fontSize ||
                    item.size ||
                    item.height ||
                    10
                ),

            /*
             * IMPORTANT:
             * Preserve the already-detected value.
             */
            bold:
                Boolean(item.bold) ||
                Boolean(item.fontProfile?.bold) ||
                detectPdfBold(item),

            italic:
                Boolean(item.italic) ||
                Boolean(item.italics) ||
                Boolean(item.fontProfile?.italic) ||
                detectPdfItalic(item),

            underline:
                Boolean(item.underline) ||
                Boolean(item.underlined),

            link:
                item.link || null,

            fontProfile:
                item.fontProfile || null,

            fontInfo:
                item.fontInfo || null
        };

        return fragment;
    })
    .filter(
        item =>
            item.text.length > 0
    );
}

function getPdfLineText(line) {

    if (!line) {
        return "";
    }

    if (
        typeof line.text === "string"
    ) {
        return line.text;
    }

    if (
        typeof line.str === "string"
    ) {
        return line.str;
    }

    const fragments =
        getPdfLineFragments(line);

    return fragments
        .map(fragment => {

            if (!fragment) {
                return "";
            }

            if (
                typeof fragment.text === "string"
            ) {
                return fragment.text;
            }

            if (
                typeof fragment.str === "string"
            ) {
                return fragment.str;
            }

            return "";
        })
        .join("");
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

// function createPdfTextRun(
//     item,
//     text,
//     docxLib,
//     options = {}
// ) {
//     const rawText =
//         String(text ?? "");

//     if (!rawText) {
//         return null;
//     }

//     const TextRun =
//         resolveDocxConstructor(
//             docxLib,
//             "TextRun"
//         );

        
//    const bold =
//     Boolean(item?.bold);

// const italic =
//     Boolean(item?.italic) ||
//     Boolean(item?.italics);

//     console.log("PDF TEXT RUN STYLE", {
//     text: rawText,
//     bold: item?.bold,
//     italic: item?.italic,
//     italics: item?.italics,
//     fontName: item?.fontName,
//     fontFamily: item?.fontFamily,
//     fontSize: item?.fontSize
// });

//     return new TextRun({

//         text:
//             normalizePdfMarker(
//                 rawText
//             ),

//         font:
//             resolvePdfWordFont(item),

//         size:
//             resolvePdfWordSize(item),

//         bold,

//         italics: italic,

//         /*
//          * DO NOT PUT color OR underline HERE.
//          *
//          * Ordinary PDF text must remain ordinary.
//          */

//         superScript:
//             Boolean(
//                 options.superscript ||
//                 item?.superscript ||
//                 item?.isSuperscript
//             )
//     });
// }

function createPdfTextRun(
    item,
    text,
    docxLib,
    options = {}
) {
    const rawText =
        String(text ?? "");

    if (!rawText) {
        return null;
    }

    const TextRun =
        resolveDocxConstructor(
            docxLib,
            "TextRun"
        );

    const profile =
        item?.fontProfile || {};

    const bold =
        Boolean(item?.bold) ||
        Boolean(profile.bold);

    const italic =
        Boolean(item?.italic) ||
        Boolean(item?.italics) ||
        Boolean(profile.italic);

    const underline =
        Boolean(item?.underline) ||
        Boolean(item?.underlined) ||
        Boolean(profile.underline) ||
        Boolean(profile.underlined);

        
    console.log("PDF TEXT RUN STYLE", {
    text: rawText,
    bold: item?.bold,
    italic: item?.italic,
    italics: item?.italics,
    underline: item?.underline,
    fontName: item?.fontName,
    fontFamily: item?.fontFamily,
    fontSize: item?.fontSize
    });

    console.log(
    "PDF FINAL FONT",
    {
        text: item.text,
        fontName: item.fontName,
        fontFamily: item.fontFamily,
        fontSize: item.fontSize,
        resolvedFont:
            resolvePdfWordFont(item),
        resolvedSize:
            resolvePdfWordSize(item)
    }
);

    return new TextRun({

        text:
            normalizePdfMarker(
                rawText
            ),

        font:
            resolvePdfWordFont(item),

        size:
            resolvePdfWordSize(item),

        bold,

        italics:
            italic,

        underline:
            underline
                ? {
                    type: "single"
                }
                : undefined,

        superScript:
            Boolean(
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

            // let text =
            //     String(
            //         fragment.text || ""
            //     );

            let text =
    getPdfFragmentText(fragment);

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
         let run = null;

if (fragment.link) {

    run =
        createPdfHyperlinkRun(
            fragment,
         text,
            docxLib
        );

} else {

    run =
        createPdfTextRun(
            fragment,
           text,
            docxLib
        );
}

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
     * ---------------------------------------------------------
     * 1. Symbol-font bullet.
     *
     * Keep this special case because your existing layout
     * depends on its exact character position.
     * ---------------------------------------------------------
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
     * ---------------------------------------------------------
     * 2. All other markers.
     *
     * IMPORTANT:
     * detectPdfListMarker() only detects the marker.
     * We still calculate the geometry here exactly as before.
     * ---------------------------------------------------------
     */

    const sourceMarker =
        detectPdfListMarker(text);

    if (!sourceMarker) {
        return null;
    }

    /*
     * If detectPdfListMarker() found a private-use
     * Symbol-font character, normalize ONLY that marker.
     *
     * Do not normalize the whole line because that would
     * change character offsets and break marker geometry.
     */
    const marker =
        normalizePdfMarker(
            sourceMarker
        );

    const markerIndex =
        text.indexOf(sourceMarker);

    if (markerIndex < 0) {
        return null;
    }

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
            before:0,
            

            after: 0,

            line:
                getPdfBlockLineHeight(
                    block.lines
                ),

            lineRule: "auto"
        },

        children
    });
}

function detectPdfBold(item) {

    if (!item) {
        return false;
    }

    if (
        item.bold === true
    ) {
        return true;
    }

    const fontName =
        String(
            item.fontName || ""
        ).toLowerCase();

    const fontFamily =
        String(
            item.fontFamily || ""
        ).toLowerCase();

    return (
        /\b(bold|black|heavy|semibold|demibold|medium)\b/
            .test(fontName) ||
        /\b(bold|black|heavy|semibold|demibold)\b/
            .test(fontFamily)
    );
}

function detectPdfItalic(item) {
    if (!item) {
        return false;
    }

    if (
        item.italic === true ||
        item.italics === true ||
        item.isItalic === true
    ) {
        return true;
    }

    const fontName = String(
        item.fontName ??
        item.loadedName ??
        item.fontFamily ??
        item.font ??
        ""
    ).toLowerCase();

    return (
        fontName.includes("italic") ||
        fontName.includes("oblique")
    );
}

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
         const inferred =
    inferPdfFontStyle(item);

item.bold =
    Boolean(item.bold) ||
    inferred.bold;

item.italic =
    Boolean(item.italic) ||
    inferred.italic;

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

function detectPdfContactBox(
    lines,
    pageWidth,
    pageHeight,
    pageNumber
) {
    /*
     * Contact box exists only on page 1
     * for this PDF structure.
     */
    if (
        Number(pageNumber) !== 1
    ) {
        return null;
    }

    if (
        !Array.isArray(lines) ||
        !lines.length
    ) {
        return null;
    }

    const candidates =
        lines.filter(line => {

            if (!line) {
                return false;
            }

            const text =
                getPdfLineText(line)
                    .trim();

            if (!text) {
                return false;
            }

            const x =
                Number(line.x || 0);

            const y =
                Number(line.y || 0);

            /*
             * Top-right area.
             */
            if (
                y > pageHeight * 0.22
            ) {
                return false;
            }

            if (
                x < pageWidth * 0.55
            ) {
                return false;
            }

            return true;
        });


    if (
        candidates.length < 2
    ) {
        return null;
    }


    const combinedText =
        candidates
            .map(line =>
                getPdfLineText(line)
            )
            .join(" ");


    const hasEmail =
        /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/
            .test(combinedText);


    const hasMobile =
        /(?:mobile|phone|tel|contact)\s*[:\-]?\s*[+\d(]/i
            .test(combinedText);


    if (
        !hasEmail ||
        !hasMobile
    ) {
        return null;
    }


    return {

        lines:
            candidates,

        left:
            Math.min(
                ...candidates.map(
                    line =>
                        Number(
                            line.x || 0
                        )
                )
            ),

        top:
            Math.min(
                ...candidates.map(
                    line =>
                        Number(
                            line.y || 0
                        )
                )
            ),

        right:
            Math.max(
                ...candidates.map(
                    line =>
                        Number(
                            line.x || 0
                        ) +
                        Number(
                            line.width || 0
                        )
                )
            ),

        bottom:
            Math.max(
                ...candidates.map(
                    line =>
                        Number(
                            line.y || 0
                        ) +
                        Number(
                            line.height ||
                            line.fontSize ||
                            10
                        )
                )
            )
    };
}

// function createPdfContactBoxParagraph(
//     contactBox,
//     docxLib
// ) {
//     if (
//         !contactBox ||
//         !Array.isArray(
//             contactBox.lines
//         )
//     ) {
//         return null;
//     }

//     const Paragraph =
//         resolveDocxConstructor(
//             docxLib,
//             "Paragraph"
//         );

//     const runs =
//         buildEditableRunsFromLines(
//             contactBox.lines,
//             docxLib
//         );

//     if (!runs.length) {
//         return null;
//     }

//     return new Paragraph({

//         children: runs,

//         border: {

//             top: {
//                 style: "single",
//                 size: 6,
//                 color: "000000"
//             },

//             bottom: {
//                 style: "single",
//                 size: 6,
//                 color: "000000"
//             },

//             left: {
//                 style: "single",
//                 size: 6,
//                 color: "000000"
//             },

//             right: {
//                 style: "single",
//                 size: 6,
//                 color: "000000"
//             }
//         },

//         indent: {
//             left: 100,
//             right: 100
//         },

//         spacing: {
//             before: 0,
//             after: 0,
//             line: 240,
//             lineRule: "auto"
//         }
//     });
// }

function extractPdfLinks(annotations, pageWidth, pageHeight) {
    if (!Array.isArray(annotations)) {
        return [];
    }

    return annotations
        .filter(annotation =>
            annotation &&
            annotation.subtype === "Link"
        )
        .map(annotation => {
            const rect = Array.isArray(annotation.rect)
                ? annotation.rect
                : null;

            if (!rect || rect.length < 4) {
                return null;
            }

            let url =
                annotation.url ||
                annotation.unsafeUrl ||
                null;

            if (!url && annotation.action) {
                url =
                    annotation.action.url ||
                    annotation.action.unsafeUrl ||
                    null;
            }

            if (!url) {
                return null;
            }

            const x1 = Number(rect[0]);
            const y1 = Number(rect[1]);
            const x2 = Number(rect[2]);
            const y2 = Number(rect[3]);

            return {
                url: String(url),
                left: Math.min(x1, x2),
                right: Math.max(x1, x2),
                top: Math.min(y1, y2),
                bottom: Math.max(y1, y2)
            };
        })
        .filter(Boolean);
}

function attachPdfLinksToItems(
    items,
    annotations,
    pageHeight
) {
    if (
        !Array.isArray(items) ||
        !Array.isArray(annotations)
    ) {
        return;
    }

    const links =
        annotations.filter(annotation =>
            annotation &&
            annotation.subtype === "Link" &&
            (
                annotation.url ||
                annotation.unsafeUrl
            )
        );

    for (const item of items) {
        if (!item) {
            continue;
        }

        item.link = null;

        const itemLeft =
            Number(item.x || 0);

        const itemTop =
            Number(
                item.top ??
                item.y ??
                0
            );

        const itemRight =
            itemLeft +
            Number(item.width || 0);

        const itemBottom =
            itemTop +
            Number(
                item.height ||
                item.fontSize ||
                10
            );

        const itemWidth =
            Math.max(
                1,
                itemRight - itemLeft
            );

        const itemHeight =
            Math.max(
                1,
                itemBottom - itemTop
            );

        const itemArea =
            itemWidth * itemHeight;

        for (const annotation of links) {
            const rect =
                Array.isArray(annotation.rect)
                    ? annotation.rect
                    : null;

            if (!rect || rect.length < 4) {
                continue;
            }

            const linkLeft =
                Math.min(
                    Number(rect[0]),
                    Number(rect[2])
                );

            const linkRight =
                Math.max(
                    Number(rect[0]),
                    Number(rect[2])
                );

            const linkTop =
                pageHeight -
                Math.max(
                    Number(rect[1]),
                    Number(rect[3])
                );

            const linkBottom =
                pageHeight -
                Math.min(
                    Number(rect[1]),
                    Number(rect[3])
                );

            const overlapWidth =
                Math.max(
                    0,
                    Math.min(
                        itemRight,
                        linkRight
                    ) -
                    Math.max(
                        itemLeft,
                        linkLeft
                    )
                );

            const overlapHeight =
                Math.max(
                    0,
                    Math.min(
                        itemBottom,
                        linkBottom
                    ) -
                    Math.max(
                        itemTop,
                        linkTop
                    )
                );

            const overlapArea =
                overlapWidth *
                overlapHeight;

            /*
             * Only require a modest overlap.
             * Do not require URL-looking text.
             */
            if (
                overlapArea /
                itemArea >= 0.10
            ) {
                item.link =
                    annotation.url ||
                    annotation.unsafeUrl ||
                    null;

                break;
            }
        }
    }
}

function createPdfHyperlinkRun(
    item,
    text,
    docxLib
) {
    if (!item?.link) {
        return null;
    }

    const ExternalHyperlink =
        resolveDocxConstructor(
            docxLib,
            "ExternalHyperlink"
        );

    const TextRun =
        resolveDocxConstructor(
            docxLib,
            "TextRun"
        );

    const safeText =
        normalizePdfMarker(
            String(text || "")
        );

    if (!safeText) {
        return null;
    }

//    const bold =
//     Boolean(item?.bold);

// const italic =
//     Boolean(item?.italic) ||
//     Boolean(item?.italics);

const bold =
    Boolean(item.bold);

const italic =
    Boolean(item.italic) ||
    Boolean(item.italics);

    console.log(
    "PDF FINAL FONT",
    {
        text: item.text,
        fontName: item.fontName,
        fontFamily: item.fontFamily,
        fontSize: item.fontSize,
        resolvedFont:
            resolvePdfWordFont(item),
        resolvedSize:
            resolvePdfWordSize(item)
    }
);

    const run =
        new TextRun({

            text: safeText,

            font:
                resolvePdfWordFont(item),

            size:
                resolvePdfWordSize(item),

            bold,

            italics: italic
            ,

            /*
             * ONLY hyperlink runs get these.
             */
            color: "0563C1",

            underline: {
                type: "single",
                color: "0563C1"
            }
        });

    return new ExternalHyperlink({

        children: [
            run
        ],

        link:
            String(item.link)
    });
}

function resolveDocxConstructor(docxLib, name) {
    const globalDocx =
        typeof window !== "undefined"
            ? window.docx
            : null;

    const candidates = [
        docxLib,
        docxLib?.default,
        globalDocx,
        globalDocx?.default
    ];

    for (const lib of candidates) {
        if (lib && typeof lib[name] === "function") {
            return lib[name];
        }
    }

    console.error(`Unable to resolve DOCX ${name} constructor.`, {
        requested: name,
        suppliedDocxLib: docxLib,
        windowDocx: globalDocx,
        candidates
    });

    throw new Error(
        `DOCX ${name} constructor could not be found. ` +
        `Expected ${name} on docxLib, docxLib.default, ` +
        `window.docx, or window.docx.default.`
    );
}

function normalizePdfListGlyph(text) {
    return normalizePdfMarker(text);
}

function resolvePdfWordFont(item) {
    if (!item) {
        return "Times New Roman";
    }

    const profile =
        item.fontProfile || {};

    const candidates = [
        profile.fontFamily,
        profile.family,
        profile.name,
        item.fontFamily,
        item.fontInfo?.fontFamily,
        item.fontInfo?.family,
        item.fontInfo?.name,
        item.fontName
    ];

    for (const value of candidates) {
        const raw =
            String(value || "").trim();

        if (!raw) {
            continue;
        }

        const lower =
            raw.toLowerCase();

        /*
         * --------------------------------------------------
         * PDF INTERNAL / ENCODED FONT NAMES
         * --------------------------------------------------
         */

        if (
            /^g_[a-z0-9_]+$/i.test(raw) ||
            /^f\d+$/i.test(raw)
        ) {
            continue;
        }

        /*
         * Remove PDF subset prefix:
         *
         * ABCDEF+TimesNewRomanPSMT
         */
        const font =
            raw
                .replace(
                    /^[A-Z]{6}\+/,
                    ""
                )
                .trim();

        const name =
            font.toLowerCase();

        /*
         * --------------------------------------------------
         * SYMBOL / DINGBAT
         *
         * These are encoding fonts, not the visual
         * font we want for normal Word text.
         * --------------------------------------------------
         */

        if (
            name === "symbol" ||
            name.includes("zapfdingbats") ||
            name.includes("dingbat") ||
            name.includes("wingdings")
        ) {
            continue;
        }

        /*
         * --------------------------------------------------
         * TIMES FAMILY
         * --------------------------------------------------
         */

        if (
            name.includes("timesnewroman") ||
            name.includes("times new roman") ||
            name.includes("timesroman") ||
            name.includes("times-roman") ||
            name.includes("times")
        ) {
            return "Times New Roman";
        }

        /*
         * --------------------------------------------------
         * ARIAL / HELVETICA
         * --------------------------------------------------
         */

        if (
            name.includes("arial") ||
            name.includes("helvetica")
        ) {
            return "Arial";
        }

        /*
         * --------------------------------------------------
         * OTHER COMMON FONTS
         * --------------------------------------------------
         */

        if (name.includes("calibri")) {
            return "Calibri";
        }

        if (name.includes("georgia")) {
            return "Georgia";
        }

        if (name.includes("verdana")) {
            return "Verdana";
        }

        if (
            name.includes("courier") ||
            name.includes("couriernew")
        ) {
            return "Courier New";
        }

        /*
         * Generic PDF family names.
         */

        if (
            name === "serif" ||
            name === "roman"
        ) {
            return "Times New Roman";
        }

        if (
            name === "sans-serif" ||
            name === "sans serif"
        ) {
            return "Arial";
        }
    }

    /*
     * IMPORTANT:
     * Never use Arial as the generic fallback.
     *
     * The PDF we are converting is predominantly
     * Times New Roman.
     */
    return "Times New Roman";
}

function resolvePdfWordSize(item) {
    if (!item) {
        return 20;
    }

    const profile =
        item.fontProfile || {};

    const candidates = [
        item.fontSize,
        profile.fontSize,
        item.size,
        item.fontInfo?.fontSize
    ];

    for (const value of candidates) {
        const n = Number(value);

        if (
            Number.isFinite(n) &&
            n > 0
        ) {
            /*
             * PDF size = points
             * DOCX size = half-points
             */
            return Math.max(
                2,
                Math.round(n * 2)
            );
        }
    }

    /*
     * Only a genuine unknown should use
     * the default.
     */
    return 20; // 10pt
}

function detectPdfListMarker(text) {
    const value = String(text || "");

    const match = value.match(
        /^\s*((?:\d+[.)]|[A-Za-z][.)]|[•●○◦▪▫■□‣⁃◉◈◇◆✓✔☑☐※→➜➤➢»›+*#\-–—·∙◾◽\uF0B7\uF0A7]))(?=\s|$)/
    );

    if (!match) {
        return null;
    }

     return match ? match[1] : null;
}

function buildPdfFontProfiles(items) {

    const profiles = new Map();

    for (
        const item of
        Array.isArray(items)
            ? items
            : []
    ) {

        if (!item) {
            continue;
        }

        const key =
            String(
                item.fontName || ""
            ).trim();

        if (!key) {
            continue;
        }

        if (!profiles.has(key)) {

            profiles.set(
                key,
                {
                    fontName: key,

                    fontFamily:
                        item.fontFamily || "",

                    samples: []
                }
            );
        }

        const profile =
            profiles.get(key);

        if (
            typeof item.text ===
            "string"
        ) {

            profile.samples.push(
                item.text
                    .trim()
                    .slice(0, 80)
            );
        }
    }

    return profiles;
}

function detectPdfTables(
    lines,
    rows,
    columnPositions,
    page,
    tableGeometry = []
) {
    if (
        !Array.isArray(rows) ||
        rows.length < 3
    ) {
        return [];
    }

    /*
     * --------------------------------------------------
     * Helper: get usable text fragments.
     *
     * Do NOT depend on getPdfColumnPositions().
     * It produces document-wide text positions,
     * not table boundaries.
     * --------------------------------------------------
     */
    function getRowFragments(row) {
        const result = [];

        const rowLines =
            Array.isArray(row?.lines)
                ? row.lines
                : [];

        for (
            const line of rowLines
        ) {
            if (!line) {
                continue;
            }

            let fragments =
                getPdfLineFragments(
                    line
                );

                fragments =
    mergeTableFragments(
        fragments
    );
                if (
    String(
        row?.lines?.[0]?.text ||
        ""
    ).toLowerCase().includes("course")
) {
    console.log(
        "PDF TABLE RAW COURSE ROW",
        row.lines.map(
            line => ({
                text:
                    line.text,

                spans:
                    line.spans,

                items:
                    line.items,

                fragments:
                    line.fragments
            })
        )
    );
}
            /*
             * Safety fallback for PDF.js structures
             * where getPdfLineFragments() doesn't expose
             * all raw items.
             */
            if (
                !Array.isArray(fragments) ||
                !fragments.length
            ) {
                fragments =
                    Array.isArray(line.items)
                        ? line.items
                        : [];
            }

            for (
                const fragment of fragments
            ) {
                if (!fragment) {
                    continue;
                }

                const text =
                    String(
                        fragment.text ??
                        fragment.str ??
                        ""
                    ).trim();

                if (!text) {
                    continue;
                }

                const x =
                    Number(
                        fragment.x ??
                        fragment.left ??
                        line.x ??
                        0
                    );

                const width =
                    Number(
                        fragment.width ??
                        0
                    );

                if (
                    !Number.isFinite(x)
                ) {
                    continue;
                }

                result.push({
                    ...fragment,

                    text,

                    x,

                    width:
                        Number.isFinite(
                            width
                        )
                            ? Math.max(
                                0,
                                width
                            )
                            : 0,

                    right:
                        x +
                        (
                            Number.isFinite(
                                width
                            )
                                ? Math.max(
                                    0,
                                    width
                                )
                                : 0
                        ),

                    line
                });
            }
        }

        result.sort(
            (a, b) =>
                a.x - b.x
        );

        return result;
    }

    function mergeTableFragments(
    fragments
) {
    if (
        !Array.isArray(
            fragments
        ) ||
        !fragments.length
    ) {
        return [];
    }

    const sorted =
        [...fragments]
            .filter(Boolean)
            .sort(
                (a, b) =>
                    Number(a.x || 0) -
                    Number(b.x || 0)
            );

    const merged = [];

    /*
     * Fragments separated by only a small amount
     * belong to the same logical cell.
     *
     * This is what joins:
     *
     * Bachelor + ofTechnology
     *
     * and:
     *
     * Year + of passing
     *
     */
    const SAME_CELL_GAP = 18;

    for (
        const fragment of sorted
    ) {
        const text =
            String(
                fragment.text ??
                fragment.str ??
                ""
            ).trim();

        if (!text) {
            continue;
        }

        const x =
            Number(
                fragment.x ||
                0
            );

        const width =
            Math.max(
                0,
                Number(
                    fragment.width ||
                    0
                )
            );

        const right =
            x + width;

        const previous =
            merged[
                merged.length - 1
            ];

        if (
            previous &&
            x -
                previous.right <=
                SAME_CELL_GAP
        ) {
            /*
             * Same logical cell.
             */
            previous.text =
                previous.text
                    ? `${previous.text} ${text}`
                    : text;

            previous.right =
                Math.max(
                    previous.right,
                    right
                );

            previous.width =
                previous.right -
                previous.x;

            previous.fragments.push(
                fragment
            );
        } else {
            merged.push({
                x,

                right,

                width,

                text,

                fragments: [
                    fragment
                ]
            });
        }
    }

    return merged;
}
    /*
     * --------------------------------------------------
     * Analyse every row.
     * --------------------------------------------------
     */
    const analysedRows =
        rows.map(
            (row, index) => {
                let fragments =
                    getRowFragments(
                        row
                    );

                    fragments =
    mergeTableFragments(
        fragments
    );
                return {
                    row,
                    index,
                    y:
                        Number(
                            row?.y || 0
                        ),
                    fragments
                };
            }
        );

    /*
     * --------------------------------------------------
     * A table row is a row containing several
     * horizontally separated text items.
     *
     * IMPORTANT:
     * We don't require exactly 4 columns.
     * --------------------------------------------------
     */
 const candidateRows =
    analysedRows.filter(
        item => {

            const fragments =
                Array.isArray(
                    item?.fragments
                )
                    ? item.fragments
                    : [];

            /*
             * A real table row normally has at
             * least two separated text regions.
             *
             * Do NOT require 3+ fragments here.
             * PDF.js can represent one logical cell
             * as one fragment or several fragments.
             */
            if (
                fragments.length < 2
            ) {
                return false;
            }


            /*
             * Make sure fragments are ordered
             * horizontally before measuring gaps.
             */
            const sortedFragments =
                [...fragments].sort(
                    (a, b) =>
                        Number(a?.x || 0) -
                        Number(b?.x || 0)
                );


            /*
             * Count meaningful horizontal gaps.
             */
            let gaps = 0;

            for (
                let i = 1;
                i < sortedFragments.length;
                i++
            ) {

                const previous =
                    sortedFragments[
                        i - 1
                    ];

                const current =
                    sortedFragments[i];


                const previousRight =
                    Number(
                        previous?.right ??
                        (
                            Number(
                                previous?.x || 0
                            ) +
                            Number(
                                previous?.width || 0
                            )
                        )
                    );


                const currentX =
                    Number(
                        current?.x || 0
                    );


                const gap =
                    currentX -
                    previousRight;


                if (
                    Number.isFinite(gap) &&
                    gap >= 10
                ) {
                    gaps++;
                }
            }


            /*
             * One meaningful gap is enough for a
             * candidate row.
             *
             * Consecutive-row grouping later prevents
             * isolated ordinary text from becoming a
             * table by itself.
             */
            return gaps >= 1;
        }
    );

    console.log(
        "PDF TABLE CANDIDATE ROWS",
        candidateRows.map(
            item => ({
                index:
                    item.index,

                y:
                    item.y,

                fragments:
                    item.fragments.length,

                positions:
                    item.fragments.map(
                        fragment => ({
                            text:
                                fragment.text,

                            x:
                                Number(
                                    fragment.x
                                ),

                            width:
                                Number(
                                    fragment.width
                                )
                        })
                    )
            })
        )
    );

    if (
        candidateRows.length < 3
    ) {
        return [];
    }

    /*
     * --------------------------------------------------
     * Group nearby candidate rows.
     * -----------------------------const sourceRows =---------------------
     */
    const groups = [];

    let currentGroup = [];

    for (
        const item of candidateRows
    ) {
        if (
            !currentGroup.length
        ) {
            currentGroup = [
                item
            ];
            continue;
        }

        const previous =
            currentGroup[
                currentGroup.length - 1
            ];

        const gap =
            Math.abs(
                item.y -
                previous.y
            );

        /*
         * Table rows are normally close together.
         */
        if (
            gap <= 30
        ) {
            currentGroup.push(
                item
            );
        } else {
            if (
                currentGroup.length >= 3
            ) {
                groups.push(
                    currentGroup
                );
            }

            currentGroup = [
                item
            ];
        }
    }

    if (
        currentGroup.length >= 3
    ) {
        groups.push(
            currentGroup
        );
    }

    console.log(
        "PDF TABLE CANDIDATE GROUPS",
        groups.map(
            group => ({
                rows:
                    group.length,

                y:
                    group.map(
                        item =>
                            item.y
                    ),

                fragmentCounts:
                    group.map(
                        item =>
                            item.fragments.length
                    )
            })
        )
    );

    const detectedTables = [];

    /*
     * --------------------------------------------------
     * Infer columns from repeated fragment starts.
     *
     * We cluster x positions across the SAME group.
     * --------------------------------------------------
     */
    for (
        const group of groups
    ) {
        if (
            group.length < 3
        ) {
            continue;
        }

        const xValues = [];

        for (
            const item of group
        ) {
            for (
                const fragment of
                    item.fragments
            ) {
                xValues.push(
                    fragment.x
                );
            }
        }

        xValues.sort(
            (a, b) =>
                a - b
        );

        /*
         * Cluster x positions.
         *
         * A tolerance of 12 points is used because
         * text inside the same PDF column can start
         * at slightly different x positions.
         */
        const clusters = [];

        for (
            const x of xValues
        ) {
            const previous =
                clusters[
                    clusters.length - 1
                ];

            if (
                !previous
            ) {
                clusters.push({
                    x,
                    count: 1
                });

                continue;
            }

            if (
                Math.abs(
                    x -
                    previous.x
                ) <= 12
            ) {
                previous.x =
                    (
                        previous.x *
                        previous.count +
                        x
                    ) /
                    (
                        previous.count +
                        1
                    );

                previous.count++;

            } else {
                clusters.push({
                    x,
                    count: 1
                });
            }
        }

        /*
         * A genuine table column should occur
         * in multiple rows.
         */
      const minimumRows =
    Math.max(
        2,
        Math.ceil(
            group.length *
            0.5
        )
    );

        // const usefulClusters =
        //     clusters.filter(
        //         cluster =>
        //             cluster.count >=
        //             minimumRows
        //     );

        /*
         * --------------------------------------------------
         * IMPORTANT FALLBACK:
         *
         * If x-start clustering is not stable,
         * derive columns from row fragment positions.
         * --------------------------------------------------
         */
        // let tableColumns =
        //     usefulClusters.map(
        //         cluster =>
        //             cluster.x
        //     );

        // /*
        //  * Remove clusters that are too close.
        //  */
        // tableColumns =
        //     tableColumns.filter(
        //         (x, index) =>
        //             index === 0 ||
        //             Math.abs(
        //                 x -
        //                 tableColumns[
        //                     index - 1
        //                 ]
        //             ) > 20
        //     );

        // /*
        //  * Need at least 3 actual column starts.
        //  */
        // if (
        //     tableColumns.length < 3
        // ) {
        //     continue;
        // }

        /*
         * --------------------------------------------------
         * Convert column STARTS into CELL BOUNDARIES.
         *
         * Example:
         *
         * starts:
         * 60, 185, 347, 418
         *
         * boundaries:
         * 50, 122, 266, 382, 539
         *
         * --------------------------------------------------
         */

        // const leftMost =
        //     Math.min(
        //         ...group.flatMap(
        //             item =>
        //                 item.fragments.map(
        //                     fragment =>
        //                         fragment.x
        //                 )
        //         )
        //     );

        // const rightMost =
        //     Math.max(
        //         ...group.flatMap(
        //             item =>
        //                 item.fragments.map(
        //                     fragment =>
        //                         fragment.right
        //                 )
        //         )
        //     );

        /*
         * If width metadata is missing, use
         * the next column start to create boundaries.
         */
        // const boundaries = [
        //     Math.max(
        //         0,
        //         leftMost - 8
        //     )
        // ];

        // for (
        //     let i = 0;
        //     i <
        //     tableColumns.length - 1;
        //     i++
        // ) {
        //     const current =
        //         tableColumns[i];

        //     const next =
        //         tableColumns[i + 1];

        //     boundaries.push(
        //         (
        //             current +
        //             next
        //         ) / 2
        //     );
        // }

        // boundaries.push(
        //     rightMost + 8
        // );

        /*
         * Remove duplicate/invalid boundaries.
         */
        // const cleanBoundaries =
        //     [];

        // for (
        //     const boundary of
        //         boundaries
        // ) {
        //     if (
        //         !Number.isFinite(
        //             boundary
        //         )
        //     ) {
        //         continue;
        //     }

        //     const previous =
        //         cleanBoundaries[
        //             cleanBoundaries.length - 1
        //         ];

        //     if (
        //         previous == null ||
        //         boundary -
        //             previous >
        //             5
        //     ) {
        //         cleanBoundaries.push(
        //             boundary
        //         );
        //     }
        // }

        // if (
        //     cleanBoundaries.length <
        //     4
        // ) {
        //     continue;
        // }

        /*
         * --------------------------------------------------
         * Build table.
         * --------------------------------------------------
         */
      const originalRows =
    group.map(
        item =>
            item.row
    );

    
console.log(
    "PDF EDUCATION NEARBY ROWS",
    JSON.stringify(
        rows
            .filter(row =>
                row.top >= 260 &&
                row.top <= 390
            )
            .map(row => ({
                top: row.top,
                lines: (row.lines || []).map(line => ({
                    text: getPdfLineText(line),
                    x: line.x,
                    top: line.top,
                    bottom: line.bottom
                }))
            })),
        null,
        2
    )
);

    
/*
 * Build column starts from the actual text fragments.
 * Ignore blank spacer fragments: their x positions are
 * not table column starts.
 */
const actualTextStarts = group.flatMap(item =>
    (item.fragments || [])
        .filter(fragment =>
            String(fragment.text ?? fragment.str ?? "").trim().length > 0
        )
        .map(fragment => Number(fragment.x))
        .filter(Number.isFinite)
);

const clusteredStarts = [];

for (const x of actualTextStarts.sort((a, b) => a - b)) {
    const previous = clusteredStarts[clusteredStarts.length - 1];

    if (previous == null || Math.abs(x - previous.x) > 12) {
        clusteredStarts.push({ x, count: 1 });
    } else {
        previous.x =
            (previous.x * previous.count + x) /
            (previous.count + 1);
        previous.count++;
    }
}

let tableColumns = clusteredStarts
    .filter(cluster => cluster.count >= Math.max(2, Math.ceil(group.length * 0.5)))
    .map(cluster => cluster.x);

/*
 * The header can contain the definitive column starts even
 * when a column has few values in the data rows.
 */
const headerItem = group.find(item =>
    (item.fragments || []).some(fragment =>
        /Degree\s*\/\s*Course/i.test(
            String(fragment.text ?? fragment.str ?? "")
        )
    )
);

if (headerItem) {
    const headerStarts = (headerItem.fragments || [])
        .filter(fragment =>
            String(fragment.text ?? fragment.str ?? "").trim().length > 0
        )
        .map(fragment => ({
            x: Number(fragment.x),
            text: String(fragment.text ?? fragment.str ?? "").trim()
        }))
        .filter(fragment => Number.isFinite(fragment.x));

    const expectedHeaderColumns = [
        /Degree\s*\/\s*Course/i,
        /University\s*\/\s*Board/i,
        /Percentage\s*\/\s*CGPA/i,
        /Year\s+of\s+passing/i
    ];

    const matchedStarts = expectedHeaderColumns.map(pattern =>
        headerStarts.find(fragment => pattern.test(fragment.text))?.x
    );

    if (matchedStarts.every(Number.isFinite)) {
        tableColumns = matchedStarts;
    }
}

/*
 * Remove near-duplicate starts.
 */
tableColumns = tableColumns
    .sort((a, b) => a - b)
    .filter((x, index, values) =>
        index === 0 || Math.abs(x - values[index - 1]) > 20
    );

if (tableColumns.length < 3) {
    continue;
}

const leftMost = Math.min(
    ...group.flatMap(item =>
        (item.fragments || []).map(fragment => fragment.x)
    )
);

const rightMost = Math.max(
    ...group.flatMap(item =>
        (item.fragments || []).map(fragment => fragment.right)
    )
);

/*
 * Use midpoints between the four actual starts, preserving
 * all four columns instead of merging the last two.
 */
const boundaries = [Math.max(0, leftMost - 8)];

for (let i = 0; i < tableColumns.length - 1; i++) {
    boundaries.push((tableColumns[i] + tableColumns[i + 1]) / 2);
}

boundaries.push(rightMost + 8);

const cleanBoundaries = [];

for (const boundary of boundaries) {
    if (!Number.isFinite(boundary)) continue;

    const previous = cleanBoundaries[cleanBoundaries.length - 1];

    if (previous == null || boundary - previous > 5) {
        cleanBoundaries.push(boundary);
    }
}

if (cleanBoundaries.length < 4) {
    continue;
}

/*
 * Preserve the original row position from the
 * analysed PDF rows.
 *
 * This is used later to place the table in the
 * normal Word block flow.
 */
const sourceIndex =
    Math.min(
        ...group.map(
            item =>
                Number.isFinite(
                    Number(item.index)
                )
                    ? Number(item.index)
                    : Number.MAX_SAFE_INTEGER
        )
    );

 console.log(
    "PDF EDUCATION TABLE POSITION DEBUG",
    JSON.stringify({
        boundaries: cleanBoundaries,
        boundaryCount: cleanBoundaries.length,

        rows: originalRows.map((row, rowIndex) => ({
            rowIndex,
            top: row.top,
            lines: (row.lines || []).map(line => ({
                text: String(line.text ?? line.str ?? ""),
                x: line.x,
                width: line.width,
                fragments: getPdfLineFragments(line).map(fragment => ({
                    text: String(fragment.text ?? fragment.str ?? ""),
                    x: fragment.x,
                    width: fragment.width
                }))
            }))
        }))
    }, null, 2)
);

        const table =
            buildPdfTableFromRows(
                originalRows,
                cleanBoundaries,
                page,
                {
                    x:
                        cleanBoundaries[0],

                    y:
                        Math.min(
                            ...group.map(
                                item =>
                                    item.y
                            )
                        ) - 6,

                    width:
                        cleanBoundaries[
                            cleanBoundaries.length - 1
                        ] -
                        cleanBoundaries[0],

                    height:
                        Math.max(
                            ...group.map(
                                item =>
                                    item.y
                            )
                        ) -
                        Math.min(
                            ...group.map(
                                item =>
                                    item.y
                            )
                        ) +
                        20,

                    columnPositions:
                        cleanBoundaries,

                    source:
                        "pdf-text-geometry"
                },lines
            );

            if (table) {
    table.sourceIndex =
        sourceIndex;
}

        if (
            !table
        ) {
            continue;
        }

        if (
            !Array.isArray(
                table.rows
            ) ||
            table.rows.length < 3
        ) {
            continue;
        }

        if (
            !Array.isArray(
                table.columns
            ) ||
            table.columns.length < 3
        ) {
            continue;
        }

        const populatedCells =
            table.rows.reduce(
                (
                    count,
                    row
                ) =>
                    count +
                    (
                        row.cells || []
                    ).filter(
                        cell =>
                            Array.isArray(
                                cell?.lines
                            ) &&
                            cell.lines.length
                    ).length,
                0
            );

        /*
         * Don't accept a candidate unless
         * enough cells actually contain text.
         */
        if (
            populatedCells <
            table.rows.length * 2
        ) {
            continue;
        }

        table.source =
            "pdf-text-geometry";

        detectedTables.push(
            table
        );
    }

    /*
     * --------------------------------------------------
     * Remove duplicate/overlapping tables.
     * --------------------------------------------------
     */
    const finalTables = [];

    for (
        const table of
            detectedTables
    ) {
        const duplicate =
            finalTables.some(
                existing =>
                    Math.abs(
                        existing.top -
                        table.top
                    ) < 8 &&
                    Math.abs(
                        existing.bottom -
                        table.bottom
                    ) < 12
            );

        if (
            !duplicate
        ) {
            finalTables.push(
                table
            );
        }
    }

    console.log(
        "PDF TABLE DETECTION FINAL",
        finalTables.map(
            table => ({
                rows:
                    table.rows.length,

                columns:
                    table.columns.length,

                top:
                    table.top,

                bottom:
                    table.bottom,

                x:
                    table.x,

                width:
                    table.width,

                source:
                    table.source
            })
        )
    );

    return finalTables;
}


function buildPdfTableFromRows(
    rows,
    columnPositions,
    page,
    geometry = null,
    nearbyLines = []
) {

    if (
        !Array.isArray(rows) ||
        rows.length < 2
    ) {
        return null;
    }

    if (
        !Array.isArray(columnPositions)
    ) {
        return null;
    }

    /*
     * --------------------------------------------------
     * COLUMN BOUNDARIES
     * --------------------------------------------------
     *
     * columnPositions are boundaries:
     *
     * |---------|---------|---------|---------|
     * 0         1         2         3         4
     *
     * Therefore:
     *
     * 5 boundaries = 4 cells
     */
    const boundaries =
        columnPositions
            .map(Number)
            .filter(
                Number.isFinite
            )
            .sort(
                (a, b) =>
                    a - b
            );

    /*
     * Remove near duplicates.
     */
    const uniqueBoundaries = [];

    for (
        const x of boundaries
    ) {
        const previous =
            uniqueBoundaries[
                uniqueBoundaries.length - 1
            ];

        if (
            previous == null ||
            Math.abs(
                x - previous
            ) > 4
        ) {
            uniqueBoundaries.push(
                x
            );
        }
    }

    if (
        uniqueBoundaries.length < 4
    ) {
        console.warn(
            "PDF TABLE BUILDER: insufficient boundaries",
            uniqueBoundaries
        );

        return null;
    }

    /*
     * --------------------------------------------------
     * CREATE CELL DEFINITIONS
     * --------------------------------------------------
     */
    const columnDefinitions = [];

    for (
        let i = 0;
        i <
        uniqueBoundaries.length - 1;
        i++
    ) {
        const left =
            uniqueBoundaries[i];

        const right =
            uniqueBoundaries[i + 1];

        if (
            right <= left
        ) {
            continue;
        }

        columnDefinitions.push({
            index: i,

            x:
                left,

            left,

            right,

            width:
                right - left
        });
    }

    if (
        columnDefinitions.length < 3
    ) {
        return null;
    }

    /*
     * --------------------------------------------------
     * SORT ROWS TOP → BOTTOM
     * --------------------------------------------------
     */
  const sourceRows =
    [...rows];
    // .sort(
    //     (a, b) =>
    //         Number(b?.y || 0) -
    //         Number(a?.y || 0)
    // );

    const tableRows = [];
    const sourceLines = [];

    /*
     * --------------------------------------------------
     * ASSIGN TEXT FRAGMENTS TO CELLS
     * --------------------------------------------------
     */
    for (
        const row of sourceRows
    ) {
        if (!row) {
            continue;
        }

        const cells =
            columnDefinitions.map(
                () => ({
                    lines: [],
                    fragments: []
                })
            );

        const rowLines =
            Array.isArray(
                row.lines
            )
                ? row.lines
                : [];

                
// const rowTop = Number(row.top ?? row.y ?? 0);
// const educationRowTops = sourceRows.map(row =>
//     Number(row.top ?? row.y ?? 0)
// );

// const institutionText = getEducationInstitutionForRow(
//     rowTop,
//     nearbyLines,
//     educationRowTops
// );

// if (
//     institutionText &&
//     columnDefinitions.length >= 4
// ) {
//     const institutionColumn = cells[1];

//     const institutionLine = {
//         id: `education-institution:${rowTop}`,
//         text: institutionText,
//         str: institutionText,
//         x: columnDefinitions[1].x,
//         width: columnDefinitions[1].width,
//         right: columnDefinitions[1].right,
//         top: rowTop,
//         y: rowTop,
//         spans: [],
//         items: [],
//         fragments: []
//     };

//    institutionColumn.lines.push(institutionLine);

// institutionColumn.fragments.push({
//     text: institutionText,
//     str: institutionText,
//     x: columnDefinitions[1].x,
//     width: columnDefinitions[1].width
// });
// }

        /*
         * Keep original lines as source lines.
         */
        for (
            const line of rowLines
        ) {
            if (
                !line
            ) {
                continue;
            }

            if (
                line.id != null
            ) {
                sourceLines.push(
                    line
                );
            }

            let fragments =
                getPdfLineFragments(
                    line
                );

            /*
             * Safety fallback.
             */
            if (
                !Array.isArray(
                    fragments
                ) ||
                !fragments.length
            ) {
                fragments =
                    Array.isArray(
                        line.items
                    )
                        ? line.items
                        : [];
            }

            fragments =
                fragments
                    .filter(Boolean)
                    .map(
                        fragment => ({
                            ...fragment,

                            text:
                                String(
                                    fragment.text ??
                                    fragment.str ??
                                    ""
                                ),

                            x:
                                Number(
                                    fragment.x ??
                                    fragment.left ??
                                    line.x ??
                                    0
                                ),

                            width:
                                Math.max(
                                    0,
                                    Number(
                                        fragment.width ??
                                        0
                                    )
                                )
                        })
                    )
                    .filter(
                        fragment =>
                            fragment.text.trim() &&
                            Number.isFinite(
                                fragment.x
                            )
                    );

            if (
                !fragments.length
            ) {
                continue;
            }

            /*
             * --------------------------------------------------
             * IMPORTANT:
             *
             * Assign EACH fragment independently.
             *
             * Never assign an entire PDF line to one cell.
             * --------------------------------------------------
             */
            const cellFragmentMap =
                new Map();

            for (
                const fragment of
                    fragments
            ) {
                const x =
                    fragment.x;

                const right =
                    x +
                    fragment.width;

                let bestColumn =
                    -1;

                let bestOverlap =
                    -1;

                /*
                 * First use actual horizontal overlap.
                 */
                for (
                    let i = 0;
                    i <
                    columnDefinitions.length;
                    i++
                ) {
                    const column =
                        columnDefinitions[i];

                    const overlap =
                        Math.max(
                            0,
                            Math.min(
                                right,
                                column.right
                            ) -
                            Math.max(
                                x,
                                column.left
                            )
                        );

                    if (
                        overlap >
                        bestOverlap
                    ) {
                        bestOverlap =
                            overlap;

                        bestColumn =
                            i;
                    }
                }

                /*
                 * If width is zero or overlap is
                 * ambiguous, use the fragment center.
                 */
                if (
                    fragment.width <= 0 ||
                    bestOverlap <= 0
                ) {
                    const center =
                        x +
                        Math.max(
                            0,
                            fragment.width
                        ) /
                        2;

                    for (
                        let i = 0;
                        i <
                        columnDefinitions.length;
                        i++
                    ) {
                        const column =
                            columnDefinitions[i];

                        if (
                            center >=
                                column.left &&
                            center <=
                                column.right
                        ) {
                            bestColumn =
                                i;

                            break;
                        }
                    }
                }

                if (
                    bestColumn < 0
                ) {
                    continue;
                }

                if (
                    !cellFragmentMap.has(
                        bestColumn
                    )
                ) {
                    cellFragmentMap.set(
                        bestColumn,
                        []
                    );
                }

                cellFragmentMap
                    .get(
                        bestColumn
                    )
                    .push(
                        fragment
                    );
            }

            /*
             * --------------------------------------------------
             * Build a separate line for each cell.
             * --------------------------------------------------
             */
            for (
                const [
                    columnIndex,
                    cellFragments
                ]
                of cellFragmentMap
            ) {
                if (
                    !cellFragments.length
                ) {
                    continue;
                }

                cellFragments.sort(
                    (a, b) =>
                        Number(
                            a.x || 0
                        ) -
                        Number(
                            b.x || 0
                        )
                );

                // const text =
                //     cellFragments
                //         .map(
                //             fragment =>
                //                 String(
                //                     fragment.text ??
                //                     fragment.str ??
                //                     ""
                //                 )
                //         )
                //         .join("");

                const text =
    cellFragments
        .map(
            fragment =>
                String(
                    fragment.text ??
                    fragment.str ??
                    ""
                ).trim()
        )
        .filter(Boolean)
        .join(" ");

                const cellX =
                    Math.min(
                        ...cellFragments.map(
                            fragment =>
                                Number(
                                    fragment.x ||
                                    0
                                )
                        )
                    );

                const cellRight =
                    Math.max(
                        ...cellFragments.map(
                            fragment =>
                                Number(
                                    fragment.x ||
                                    0
                                ) +
                                Number(
                                    fragment.width ||
                                    0
                                )
                        )
                    );

                const cellLine = {
                    ...line,

                    /*
                     * Give the cell line its own ID,
                     * but preserve the original ID.
                     */
                    id:
                        `${line.id ?? "pdf-line"}:cell:${columnIndex}`,

                    sourceLineId:
                        line.id,

                    text,

                    str: text,

                    x:
                        cellX,

                    width:
                        Math.max(
                            0,
                            cellRight -
                            cellX
                        ),

                    right:
                        cellRight,

                    /*
                     * getPdfLineFragments() checks
                     * these structures.
                     */
                    spans:
                        cellFragments,

                    items:
                        cellFragments,

                    fragments:
                        cellFragments
                };

                cells[
                    columnIndex
                ].lines.push(
                    cellLine
                );

                cells[
                    columnIndex
                ].fragments.push(
                    ...cellFragments
                );
            }
        }

        
const rowTop = Number(row.top ?? row.y ?? 0);

const educationRowTops = sourceRows.map(
    sourceRow => Number(sourceRow.top ?? sourceRow.y ?? 0)
);

const institutionText = getEducationInstitutionForRow(
    rowTop,
    nearbyLines,
    educationRowTops
);

if (institutionText && cells.length >= 4) {
    const institutionColumn = cells[1];

    // Remove existing institution entries before inserting one.
    institutionColumn.lines = institutionColumn.lines.filter(
        line => !String(line.id || "").startsWith("education-institution:")
    );

    institutionColumn.fragments = institutionColumn.fragments.filter(
        fragment =>
            !String(fragment.id || "").startsWith("education-institution:")
    );

    
const institutionSourceLines =
    getEducationInstitutionSourceLines(
        rowTop,
        nearbyLines,
        educationRowTops
    );


    // const institutionLine = {
    //     id: `education-institution:${rowTop}`,
    //     text: institutionText,
    //     str: institutionText,
    //     x: columnDefinitions[1].x,
    //       // Keep the original PDF lines consumed by this table cell.
    // sourceLineIds: institutionSourceLines.map(line => line.id),
    //     width: columnDefinitions[1].width,
    //     right: columnDefinitions[1].right,
    //     top: rowTop,
    //     y: rowTop,
    //     spans: [],
    //     items: [],
    //     fragments: []
    // };

    const institutionLine = {
    id: `education-institution:${rowTop}`,
    text: institutionText,
    str: institutionText,

    // Keep the original PDF lines consumed by this table cell.
  sourceLineIds: institutionSourceLines
    .map(line => line.id)
    .filter(id => id != null),
    x: institutionColumn.x,
    width: institutionColumn.width,
    right: institutionColumn.right,
    top: rowTop,
    y: rowTop,
    spans: [],
    items: [],
    fragments: []
};

    institutionColumn.lines.push(institutionLine);

    institutionColumn.fragments.push({
        id: `education-institution:${rowTop}`,
        text: institutionText,
        str: institutionText,
        x: columnDefinitions[1].x,
        width: columnDefinitions[1].width
    });
}

        /*
         * Sort lines inside each cell.
         */
        for (
            const cell of cells
        ) {
           cell.lines.sort(
                    (a, b) =>
                        Number(a?.top ?? a?.y ?? 0) -
                        Number(b?.top ?? b?.y ?? 0)
                );
        }

        tableRows.push({
            y:
                Number(
                    row.y || 0
                ),

            height:
                Number(
                    row.height ||
                    10
                ),

            cells
        });
    }

    if (
        tableRows.length < 2
    ) {
        return null;
    }

    /*
     * --------------------------------------------------
     * DEDUP SOURCE LINES
     * --------------------------------------------------
     */
    const uniqueSourceLines =
        [];

    const seen =
        new Set();

    for (
        const line of
            sourceLines
    ) {
        if (
            !line
        ) {
            continue;
        }

        if (
            line.id != null
        ) {
            if (
                seen.has(
                    line.id
                )
            ) {
                continue;
            }

            seen.add(
                line.id
            );
        }

        uniqueSourceLines.push(
            line
        );
    }

    /*
     * --------------------------------------------------
     * TABLE POSITION
     * --------------------------------------------------
     */
    const top =
        geometry &&
        Number.isFinite(
            Number(
                geometry.y
            )
        )
            ? Number(
                geometry.y
            )
            : getPdfTableTop(
                tableRows
            );

    const bottom =
        geometry &&
        Number.isFinite(
            Number(
                geometry.height
            )
        ) &&
        Number(
            geometry.height
        ) > 0
            ? Number(
                geometry.y
            ) +
              Number(
                  geometry.height
              )
            : getPdfTableBottom(
                tableRows
            );

    const tableLeft =
        uniqueBoundaries[0];

    const tableRight =
        uniqueBoundaries[
            uniqueBoundaries.length - 1
        ];

        
console.log(
    "PDF EDUCATION FINAL ROWS",
    JSON.stringify(
        tableRows.map((row, rowIndex) => ({
            rowIndex,
            cells: row.cells.map((cell, cellIndex) => ({
                cellIndex,
                text: cell.lines
                    .map(line => String(line.text || ""))
                    .join(" | "),
                fragments: cell.fragments.length
            }))
        })),
        null,
        2
    )
);


    const result = {
        type:
            "table",

        top,

        bottom,

        x:
            tableLeft,

        width:
            tableRight -
            tableLeft,

        columns:
            columnDefinitions,

        rows:
            tableRows,

        sourceLines:
            uniqueSourceLines,

        geometry,

        source:
            geometry
                ? "pdf-vector-grid"
                : "pdf-text-geometry"
    };

    console.log(
        "PDF TABLE BUILT",
        {
            rows:
                result.rows.length,

            columns:
                result.columns.length,

            sourceLines:
                result.sourceLines.length,

            cells:
                result.rows.reduce(
                    (
                        total,
                        row
                    ) =>
                        total +
                        row.cells.filter(
                            cell =>
                                cell.lines.length
                        ).length,
                    0
                ),

            x:
                result.x,

            width:
                result.width,

            top:
                result.top,

            bottom:
                result.bottom
        }
    );

console.log(
    "PDF EDUCATION TABLE CELL ASSIGNMENT",
    JSON.stringify({
        columns: uniqueBoundaries.length - 1,
        rows: tableRows.map((row, rowIndex) => ({
            rowIndex,
            cells: (row.cells || []).map((cell, cellIndex) => ({
                cellIndex,
                text: (cell.lines || []).map(getPdfLineText).join(" | ")
            }))
        })),
        sourceLines:( result.sourceLines || []).map(getPdfLineText)
    }, null, 2)
);

    return result;
}

function createPdfTable(
    table,
    docxLib
) {
    const Table =
        resolveDocxConstructor(
            docxLib,
            "Table"
        );

    const TableRow =
        resolveDocxConstructor(
            docxLib,
            "TableRow"
        );

    const TableCell =
        resolveDocxConstructor(
            docxLib,
            "TableCell"
        );

    const Paragraph =
        resolveDocxConstructor(
            docxLib,
            "Paragraph"
        );

    if (
        !table ||
        !Array.isArray(
            table.rows
        ) ||
        !table.rows.length
    ) {
        return null;
    }

    const BorderStyle =
        docxLib.BorderStyle || {};

    const WidthType =
        docxLib.WidthType || {};

    const border = {
        style:
            BorderStyle.SINGLE ||
            "single",

        size: 6,

        color:
            "000000"
    };

    /*
     * PDF points -> Word twips.
     */
    const columnWidths =
        Array.isArray(
            table.columns
        )
            ? table.columns.map(
                column =>
                    Math.max(
                        1,
                        Math.round(
                            Number(
                                column.width ||
                                1
                            ) * 20
                        )
                    )
            )
            : [];

    const docxRows = [];

    for (
        const row of table.rows
    ) {

        const cells =
            Array.isArray(
                row.cells
            )
                ? row.cells
                : [];

        const docxCells = [];

        for (
            let columnIndex = 0;
            columnIndex <
                cells.length;
            columnIndex++
        ) {

            const cell =
                cells[
                    columnIndex
                ];

            const paragraphs = [];

            const cellLines =
                Array.isArray(
                    cell?.lines
                )
                    ? cell.lines
                    : [];

                   
console.log(
    "PDF TABLE CELL RENDER INPUT",
    JSON.stringify({
        columnIndex,
        lines: cellLines.map(line => ({
            id: line.id,
            sourceLineId: line.sourceLineId,
            text: String(line.text ?? line.str ?? ""),
            fragments: (line.fragments || []).map(fragment =>
                String(fragment.text ?? fragment.str ?? "")
            )
        }))
    }, null, 2)
);

            /*
             * Keep each PDF line as a
             * separate editable Word paragraph.
             */
            for (
                const line of cellLines
            ) {

                                console.log(
                    "PDF TABLE LINE BEFORE RUNS",
                    JSON.stringify({
                        id: line.id,
                        text: line.text,
                        str: line.str,
                        spans: line.spans,
                        items: line.items,
                        fragments: line.fragments
                    }, null, 2)
                );
              
let runs = buildEditableRunsFromLines(
    [line],
    docxLib
);

// Synthetic institution lines may not have PDF fragments.
// If run generation returns nothing, fall back to the line text.
if (
    !runs.length &&
    String(line.text ?? line.str ?? "").trim()
) {
    runs = [
        new (resolveDocxConstructor(docxLib, "TextRun"))({
            text: String(line.text ?? line.str).trim()
        })
    ];
}

                if (
                    !runs.length
                ) {
                    continue;
                }

                paragraphs.push(
                    new Paragraph({
                        spacing: {
                            before: 0,
                            after: 0,
                            line: 220,
                            lineRule:
                                "auto"
                        },

                        children:
                            runs
                    })
                );
            }

            /*
             * Empty cell still needs a paragraph.
             */
            if (
                !paragraphs.length
            ) {
                paragraphs.push(
                    new Paragraph({
                        text: ""
                    })
                );
            }

            const width =
                columnWidths[
                    columnIndex
                ];

            docxCells.push(
                new TableCell({
                    width:
                        width
                            ? {
                                size:
                                    width,
                                type:
                                    WidthType.DXA ||
                                    "dxa"
                            }
                            : undefined,

                    margins: {
                        top: 60,
                        bottom: 60,
                        left: 80,
                        right: 80
                    },

                    borders: {
                        top: border,
                        bottom: border,
                        left: border,
                        right: border
                    },

                    children:
                        paragraphs
                })
            );
        }

        if (
            docxCells.length
        ) {
            docxRows.push(
                new TableRow({
                    children:
                        docxCells
                })
            );
        }
    }

    if (
        !docxRows.length
    ) {
        return null;
    }

    return new Table({
        rows:
            docxRows,

        width: {
            size: 100,
            type:
                WidthType.PERCENTAGE ||
                "pct"
        },

       borders: {
    top: createPdfBoxBorder(
        BorderStyle,
        4
    ),

    bottom: createPdfBoxBorder(
        BorderStyle,
        4
    ),

    left: createPdfBoxBorder(
        BorderStyle,
        4
    ),

    right: createPdfBoxBorder(
        BorderStyle,
        4
    ),

    insideHorizontal: {
        style: BorderStyle.NONE,
        size: 0
    },

    insideVertical: {
        style: BorderStyle.NONE,
        size: 0
    }
},

        columnWidths:
            columnWidths.length
                ? columnWidths
                : undefined
    });
}



function collectPdfTableLineIds(tables) {
    const ids = new Set();

    for (const table of tables || []) {
        for (const line of table.sourceLines || []) {
            if (line?.id != null) {
                ids.add(line.id);
            }

            if (line?.sourceLineId != null) {
                ids.add(line.sourceLineId);
            }
        }

        for (const row of table.rows || []) {
            for (const cell of row.cells || []) {
                for (const line of cell.lines || []) {
                    if (line?.id != null) {
                        ids.add(line.id);
                    }

                    if (line?.sourceLineId != null) {
                        ids.add(line.sourceLineId);
                    }

                    // Skip the original PDF lines represented by
                    // synthetic institution lines inside the table.
                    for (const sourceId of line?.sourceLineIds || []) {
                        ids.add(sourceId);
                    }
                }
            }
        }
    }

    return ids;
}


function getPdfTableTop(rows) {
    let top = Infinity;

    for (const row of rows || []) {
        for (const cell of row.cells || []) {
            for (const line of cell.lines || []) {
                top = Math.min(
                    top,
                    Number(line.y || 0)
                );
            }
        }
    }

    return Number.isFinite(top)
        ? top
        : 0;
}

function getPdfTableBottom(rows) {
    let bottom = 0;

    for (const row of rows || []) {
        for (const cell of row.cells || []) {
            for (const line of cell.lines || []) {
                bottom = Math.max(
                    bottom,
                    Number(line.y || 0) +
                    Number(line.height || 0)
                );
            }
        }
    }

    return bottom;
}

function clusterPdfRows(lines) {

    if (
        !Array.isArray(lines) ||
        !lines.length
    ) {
        return [];
    }


    /*
     * PDF.js gives us:
     *
     * line.y   -> PDF coordinate system
     *            (origin at bottom-left)
     *
     * line.top -> visual/text-layer coordinate
     *            (origin at top-left)
     *
     * For document/table reading order we need
     * the visual top-to-bottom coordinate.
     */

    const sortedLines =
        [...lines]
            .filter(Boolean)
            .sort(
                (a, b) => {

                    const aTop =
                        Number(
                            a?.top ??
                            0
                        );

                    const bTop =
                        Number(
                            b?.top ??
                            0
                        );

                    return (
                        aTop -
                        bTop
                    );
                }
            );


    const rows = [];

    const tolerance = 4;


    for (
        const line of sortedLines
    ) {

        const visualTop =
            Number(
                line?.top ??
                0
            );


        const pdfY =
            Number(
                line?.y ??
                0
            );


        const height =
            Number(
                line?.height ??
                line?.fontSize ??
                10
            );


        let row =
            rows.length
                ? rows[
                    rows.length - 1
                ]
                : null;


        if (
            !row ||
            Math.abs(
                visualTop -
                row.top
            ) > tolerance
        ) {

            row = {

                /*
                 * Keep BOTH coordinate systems.
                 */

                y:
                    pdfY,

                top:
                    visualTop,

                height,

                lines: []
            };

            rows.push(row);
        }


        row.lines.push(
            line
        );


        const count =
            row.lines.length;


        row.y =
            (
                row.y *
                (count - 1) +
                pdfY
            ) / count;


        row.top =
            (
                row.top *
                (count - 1) +
                visualTop
            ) / count;


        row.height =
            Math.max(
                row.height,
                height
            );
    }


    /*
     * Left-to-right inside each row.
     */

    for (
        const row of rows
    ) {

        row.lines.sort(
            (a, b) =>
                Number(
                    a?.x || 0
                ) -
                Number(
                    b?.x || 0
                )
        );
    }


    return rows;
}

// async function detectPdfStructures(
//     lines,
//     page,
//     width,
//     height
// ) {
//     if (!Array.isArray(lines)) {
//         return {
//             rows: [],
//             columnPositions: [],
//             tables: []
//         };
//     }

//     const rows =
//         clusterPdfRows(lines);

//     /*
//      * First detect actual vector table geometry.
//      */
//    let tableGeometry =
//         await detectPdfTableGeometry(
//             page,
//             width,
//             height
//         );

//     /*
//      * Keep the text-based column inference as a
//      * fallback for borderless tables.
//      */
//     const columnPositions =
//         getPdfColumnPositions(rows);

//    let tables =
//         detectPdfTables(
//             lines,
//             rows,
//             columnPositions,
//             page,
//             tableGeometry = []
//         );

        
//     console.log(
//         "PDF TABLE DEBUG",
//         {
//             rows:
//                 rows.length,

//             textColumns:
//                 columnPositions.length,

//             detectedGeometry:
//                 tableGeometry.length,

//             tables:
//                 tables.length,

//             geometry:
//                 tableGeometry.map(
//                     table => ({
//                         x: table.x,
//                         y: table.y,
//                         width: table.width,
//                         height: table.height,
//                         columns:
//                             table.columnPositions?.length,
//                         rows:
//                             table.rowPositions?.length
//                     })
//                 )
//         }
//     );

//     return {
//         rows,
//         columnPositions,
//         tableGeometry,
//         tables
//     };
// }

async function detectPdfStructures(
    lines,
    page
) {
    if (!Array.isArray(lines)) {
        return {
            rows: [],
            columnPositions: [],
            tableGeometry: [],
            tables: []
        };
    }

    const rows =
        clusterPdfRows(
            lines
        );

    const tableGeometry =
        await detectPdfTableGeometry(
            page,
            Number(
                page
                    ?.getViewport?.({
                        scale: 1
                    })
                    ?.width
            ) || 612,
            Number(
                page
                    ?.getViewport?.({
                        scale: 1
                    })
                    ?.height
            ) || 792
        );

    const columnPositions =
        getPdfColumnPositions(
            rows
        );

    const tables =
        detectPdfTables(
            lines,
            rows,
            columnPositions,
            page,
            tableGeometry
        );

    console.log(
        "PDF TABLE DEBUG",
        {
            rows:
                rows.length,

            textColumns:
                columnPositions.length,

            detectedGeometry:
                tableGeometry.length,

            tables:
                tables.length,

            geometry:
                tableGeometry.map(
                    geometry => ({
                        x:
                            geometry.x,
                        y:
                            geometry.y,
                        width:
                            geometry.width,
                        height:
                            geometry.height,
                        columns:
                            geometry
                                .columnPositions
                                ?.length,
                        rows:
                            geometry
                                .rowPositions
                                ?.length
                    })
                )
        }
    );

    return {
        rows,
        columnPositions,
        tableGeometry,
        tables
    };
}

function getPdfColumnPositions(rows) {
    if (
        !Array.isArray(rows)
    ) {
        return [];
    }

    const positions = [];

    for (
        const row of rows
    ) {

        const rowLines =
            Array.isArray(
                row?.lines
            )
                ? row.lines
                : [];

        for (
            const line of rowLines
        ) {

            const fragments =
                getPdfLineFragments(
                    line
                );

            for (
                const fragment of fragments
            ) {

                const x =
                    Number(
                        fragment?.x || 0
                    );

                const width =
                    Number(
                        fragment?.width || 0
                    );

                if (
                    Number.isFinite(x)
                ) {
                    positions.push(
                        x
                    );

                    /*
                     * Also record right edge.
                     *
                     * This helps when a PDF text item
                     * contains an entire cell's text.
                     */
                    if (
                        Number.isFinite(
                            width
                        ) &&
                        width > 0
                    ) {
                        positions.push(
                            x + width
                        );
                    }
                }
            }
        }
    }

    positions.sort(
        (a, b) => a - b
    );

    const result = [];

    for (
        const x of positions
    ) {

        const last =
            result[
                result.length - 1
            ];

        if (
            last == null ||
            Math.abs(
                x - last
            ) > 5
        ) {
            result.push(x);
        }
    }

    return result;
}

function assignPdfLineIds(lines) {
    if (!Array.isArray(lines)) {
        return lines || [];
    }

    lines.forEach((line, index) => {
        if (
            line &&
            line.id == null
        ) {
            line.id =
                `pdf-line-${index}`;
        }
    });

    return lines;
}

function buildStructuredPdfBlocks(
    lines,
    structures,
    sectionBars,
    boxes = []
) {
    const safeLines = Array.isArray(lines)
        ? lines.filter(Boolean)
        : [];

    const safeBars = Array.isArray(sectionBars)
        ? sectionBars
        : [];

    /*
     * ------------------------------------------------------------
     * IMPORTANT:
     *
     * For now, do NOT remove normal PDF lines based on the
     * detected table object.
     *
     * Your current table detector is producing false positives
     * containing bullet/body text. Removing those source lines
     * makes the entire page disappear.
     * ------------------------------------------------------------
     */

    // const contactLineIds = new Set(
    //     Array.isArray(contactBox?.lines)
    //         ? contactBox.lines
    //             .map(line => line?.id)
    //             .filter(id => id != null)
    //         : []
    // );

    /*
     * Only remove the actual contact lines.
     *
     * Do NOT call isMeaningfulPdfLine() here.
     */
    // const paragraphLines = safeLines.filter(line => {
    //     if (!line) {
    //         return false;
    //     }
    //       if (
    //         line.id != null
    //     ) {
    //         return false;
    //     }

    //     // if (
    //     //     line.id != null &&
    //     //     contactLineIds.has(line.id)
    //     // ) {
    //     //     return false;
    //     // }

    //     return true;
    // });

    const paragraphLines = safeLines.filter(
    line => Boolean(line)
);

    /*
     * Existing paragraph/list/heading builder.
     */
    const paragraphBlocks =
        buildPdfLogicalBlocks(
            paragraphLines,
            safeBars
        );

   let blocks = Array.isArray(paragraphBlocks)
        ? paragraphBlocks.slice()
        : [];

        console.log("🔥 PARAGRAPH LINE FILTER", {
    input: safeLines.length,
    withId: safeLines.filter(line => line.id != null).length,
    withoutId: safeLines.filter(line => line.id == null).length
});

blocks = removeDuplicateEducationHeadingBlocks(blocks);
    /*
     * ------------------------------------------------------------
     * TABLES
     *
     * IMPORTANT:
     * Only add tables which have a sane structure.
     *
     * The old detector was turning bullet text into giant tables.
     * Reject those here rather than deleting their source text.
     * ------------------------------------------------------------
     */

    const detectedTables =
        Array.isArray(structures?.tables)
            ? structures.tables
            : [];

  //  const detectedTables = [];

    for (const table of detectedTables) {
        if (!table) {
            continue;
        }

        const rows = Array.isArray(table.rows)
            ? table.rows
            : [];

        const columns = Array.isArray(table.columns)
            ? table.columns
            : [];

        /*
         * A usable table needs:
         * - at least 2 rows
         * - 3-8 columns
         */
        if (rows.length < 2) {
            continue;
        }

        if (
            columns.length < 3 ||
            columns.length > 8
        ) {
            console.warn(
                "PDF WORD: rejected suspicious table",
                {
                    rows: rows.length,
                    columns: columns.length
                }
            );

            continue;
        }

        /*
         * Every row should contain approximately the same
         * number of cells.
         */
        const rowCellCounts = rows.map(row =>
            Array.isArray(row?.cells)
                ? row.cells.length
                : 0
        );

        const validRowCounts =
            rowCellCounts.filter(
                count =>
                    count >= 3 &&
                    count <= 8
            );

        if (
            validRowCounts.length < 2
        ) {
            continue;
        }

        /*
         * If the detected table is wildly inconsistent,
         * it is almost certainly body text falsely detected
         * as a table.
         */
        const expectedColumns =
            columns.length;

        const consistentRows =
            validRowCounts.filter(
                count =>
                    Math.abs(
                        count -
                        expectedColumns
                    ) <= 1
            );

        if (
            consistentRows.length <
            Math.max(
                2,
                Math.ceil(
                    rows.length * 0.5
                )
            )
        ) {
            console.warn(
                "PDF WORD: rejected inconsistent table",
                {
                    rows: rows.length,
                    columns: expectedColumns,
                    rowCellCounts
                }
            );

            continue;
        }

        blocks.push({
            type: "table",
            table,
            top: Number(
                table.top ??
                getPdfTableTop(rows) ??
                0
            ),
            bottom: Number(
                table.bottom ??
                getPdfTableBottom(rows) ??
                0
            )
        });
    }

    /*
     * ------------------------------------------------------------
     * PDF reading order
     * ------------------------------------------------------------
     */

    blocks.sort((a, b) => {
        const aTop = Number(
            a?.top ??
            a?.lines?.[0]?.top ??
            a?.lines?.[0]?.y ??
            0
        );

        const bTop = Number(
            b?.top ??
            b?.lines?.[0]?.top ??
            b?.lines?.[0]?.y ??
            0
        );

        return aTop - bTop;
    });

//     if (Array.isArray(boxes)) {
//     for (const box of boxes) {
//         if (!box) {
//             continue;
//         }

//         blocks.push({
//             type: "box",
//             box,
//             lines:
//                 Array.isArray(box.lines)
//                     ? box.lines
//                     : [],
//             top:
//                 Number(box.y || 0),
//             bottom:
//                 Number(box.bottom || 0),
//             x:
//                 Number(box.x || 0),
//             width:
//                 Number(box.width || 0),
//             height:
//                 Number(box.height || 0),
//             _pdfPageNumber:
//                 box.pageNumber
//         });
//     }
// }

console.log("🔥 BOX INSERTION TEMPORARILY DISABLED", {
    boxCount: Array.isArray(boxes) ? boxes.length : 0
});

blocks.sort(
    (a, b) =>
        Number(a.top || 0) -
        Number(b.top || 0)
);


    return blocks;
}

function attachPdfLinksToItems(
    items,
    annotations,
    pageHeight
) {
    if (
        !Array.isArray(items) ||
        !Array.isArray(annotations)
    ) {
        return;
    }

    const linkAnnotations =
        annotations.filter(
            annotation =>
                annotation &&
                annotation.subtype === "Link" &&
                (
                    annotation.url ||
                    annotation.unsafeUrl
                )
        );

    /*
     * First remove every previous link assignment.
     */
    for (const item of items) {

        if (!item) {
            continue;
        }

        item.link = null;
    }


    for (const item of items) {

        if (!item) {
            continue;
        }

        const itemLeft =
            Number(item.x || 0);

        const itemTop =
            Number(item.y || 0);

        const itemWidth =
            Number(item.width || 0);

        const itemHeight =
            Number(
                item.height ||
                item.fontSize ||
                10
            );

        const itemRight =
            itemLeft + itemWidth;

        const itemBottom =
            itemTop + itemHeight;

        const itemArea =
            Math.max(
                1,
                itemWidth * itemHeight
            );


        for (
            const annotation
            of linkAnnotations
        ) {

            const rect =
                Array.isArray(
                    annotation.rect
                )
                    ? annotation.rect
                    : null;

            if (
                !rect ||
                rect.length < 4
            ) {
                continue;
            }

            const linkLeft =
                Math.min(
                    Number(rect[0]),
                    Number(rect[2])
                );

            const linkRight =
                Math.max(
                    Number(rect[0]),
                    Number(rect[2])
                );

            const linkTop =
                pageHeight -
                Math.max(
                    Number(rect[1]),
                    Number(rect[3])
                );

            const linkBottom =
                pageHeight -
                Math.min(
                    Number(rect[1]),
                    Number(rect[3])
                );


            const overlapLeft =
                Math.max(
                    itemLeft,
                    linkLeft
                );

            const overlapRight =
                Math.min(
                    itemRight,
                    linkRight
                );

            const overlapTop =
                Math.max(
                    itemTop,
                    linkTop
                );

            const overlapBottom =
                Math.min(
                    itemBottom,
                    linkBottom
                );


            const overlapWidth =
                Math.max(
                    0,
                    overlapRight -
                    overlapLeft
                );

            const overlapHeight =
                Math.max(
                    0,
                    overlapBottom -
                    overlapTop
                );


            const overlapArea =
                overlapWidth *
                overlapHeight;


            /*
             * Require the PDF link rectangle to cover
             * a substantial part of the text item.
             *
             * This prevents nearby ordinary text from
             * accidentally becoming blue/underlined.
             */
            const coverage =
                overlapArea /
                itemArea;


            if (
                coverage >= 0.60
            ) {

                item.link =
                    annotation.url ||
                    annotation.unsafeUrl;

                break;
            }
        }
    }
}

// function isPdfHeadingBlock(block) {
//     if (!block) return false;

//     // A detected PDF gray bar is always a heading.
//     if (block.sectionBar) {
//         return true;
//     }

//     const lines = Array.isArray(block.lines)
//         ? block.lines
//         : [];

//     if (lines.length !== 1) {
//         return false;
//     }

//     const text = getPdfLineText(lines[0])
//         .replace(/\s+/g, " ")
//         .trim();

//     if (!text) {
//         return false;
//     }

//     // Do not classify bullets as section headings.
//     if (isPdfBulletLine(lines[0])) {
//         return false;
//     }

//     // Generic uppercase-heading heuristic.
//     const letters = text.match(/[A-Za-z]/g) || [];

//     if (!letters.length) {
//         return false;
//     }

//     const upperLetters =
//         text.match(/[A-Z]/g) || [];

//     const uppercaseRatio =
//         upperLetters.length /
//         letters.length;

//     return (
//         uppercaseRatio >= 0.80 &&
//         text.length <= 60 &&
//         !/[.!?]$/.test(text)
//     );
// }

function isPdfHeadingBlock(block) {

    if (!block) {
        return false;
    }

    // Strongest signal.
    if (block.sectionBar) {
        return true;
    }

    const lines =
        Array.isArray(block.lines)
            ? block.lines
            : [];

    if (
        lines.length !== 1
    ) {
        return false;
    }

    const line =
        lines[0];

    if (
        isPdfBulletLine(line)
    ) {
        return false;
    }

    const text =
        getPdfLineText(line)
            .replace(/\s+/g, " ")
            .trim();

    if (!text) {
        return false;
    }

    const letters =
        text.match(/[A-Za-z]/g) || [];

    const capitals =
        text.match(/[A-Z]/g) || [];

    if (!letters.length) {
        return false;
    }

    const ratio =
        capitals.length /
        letters.length;

    return (
        ratio >= 0.80 &&
        text.length <= 60
    );
}

// function isPdfSubheadingBlock(block) {

//     if (!block) {
//         return false;
//     }

//     if (block.sectionBar) {
//         return false;
//     }

//     const lines =
//         Array.isArray(block.lines)
//             ? block.lines
//             : [];

//     if (
//         lines.length !== 1
//     ) {
//         return false;
//     }

//     const line =
//         lines[0];

//     if (
//         isPdfBulletLine(line)
//     ) {
//         return false;
//     }

//     const fragments =
//         getPdfLineFragments(line);

//     const meaningful =
//         fragments.filter(
//             fragment =>
//                 getPdfFragmentText(
//                     fragment
//                 ).trim()
//         );

//     if (!meaningful.length) {
//         return false;
//     }

//     const text =
//         meaningful
//             .map(
//                 fragment =>
//                     getPdfFragmentText(
//                         fragment
//                     )
//             )
//             .join("")
//             .trim();

//     if (!text) {
//         return false;
//     }

//     /*
//      * Every meaningful fragment must
//      * actually be bold.
//      */
//     const allBold =
//         meaningful.every(
//             fragment =>
//                 Boolean(
//                     fragment.bold
//                 )
//         );

//     if (!allBold) {
//         return false;
//     }

//     /*
//      * Keep ordinary long prose out.
//      */
//     if (
//         text.length > 100
//     ) {
//         return false;
//     }

//     return true;
// }

function isPdfSubheadingBlock(block) {

    /*
     * IMPORTANT:
     *
     * A short bold line is NOT automatically a
     * heading/subheading.
     *
     * Otherwise normal bold PDF text gets a
     * Word heading border.
     *
     * Only an explicitly detected PDF section bar
     * is treated as a heading here.
     */

    return false;
}

function pdfSafeText(value) {

    if (value == null) {
        return "";
    }

    if (typeof value === "string") {
        return value;
    }

    if (
        typeof value === "number" ||
        typeof value === "boolean"
    ) {
        return String(value);
    }

    /*
     * Never allow an object to become:
     * [object Object]
     */
    if (typeof value === "object") {

        if (typeof value.text === "string") {
            return value.text;
        }

        if (typeof value.str === "string") {
            return value.str;
        }

        return "";
    }

    return "";
}

function getPdfFragmentText(fragment) {

    if (!fragment) {
        return "";
    }

    if (
        typeof fragment.text === "string"
    ) {
        return fragment.text;
    }

    if (
        typeof fragment.str === "string"
    ) {
        return fragment.str;
    }

    return "";
}

// async function detectPdfRectangularBoxes(
//     page,
//     lines,
//     width,
//     height
// ) {
//      console.log(
//         "🔥🔥🔥 ACTIVE detectPdfRectangularBoxes()",
//         new Date().toISOString()
//     );

//     if (
//         !page ||
//         typeof page.getOperatorList !== "function"
//     ) {
//         return [];
//     }

//     const pdfjsLib =
//         typeof window !== "undefined"
//             ? window.pdfjsLib
//             : null;

//     const OPS = pdfjsLib?.OPS;

//     if (!OPS) {
//         console.warn(
//             "PDF BOX: pdfjs OPS unavailable."
//         );
//         return [];
//     }

//     let operatorList;

//     try {
//         operatorList =
//             await page.getOperatorList({
//                 intent: "display"
//             });
//     } catch (error) {
//         console.warn(
//             "PDF BOX: unable to inspect drawing operations.",
//             error
//         );
//         return [];
//     }

//     const fnArray =
//         Array.isArray(operatorList?.fnArray)
//             ? operatorList.fnArray
//             : [];

//     const argsArray =
//         Array.isArray(operatorList?.argsArray)
//             ? operatorList.argsArray
//             : [];

//     console.log(
//         "PDF BOX OPERATOR COUNTS",
//         fnArray.reduce(
//             (result, fn) => {
//                 const name =
//                     Object.keys(OPS).find(
//                         key => OPS[key] === fn
//                     ) || String(fn);

//                 result[name] =
//                     (result[name] || 0) + 1;

//                 return result;
//             },
//             {}
//         )
//     );

//     const boxes = [];

//     /*
//      * --------------------------------------------------
//      * Helpers
//      * --------------------------------------------------
//      */

//     function applyTransform(
//         matrix,
//         x,
//         y
//     ) {
//         if (
//             !Array.isArray(matrix) ||
//             matrix.length < 6
//         ) {
//             return {
//                 x,
//                 y
//             };
//         }

//         return {
//             x:
//                 matrix[0] * x +
//                 matrix[2] * y +
//                 matrix[4],

//             y:
//                 matrix[1] * x +
//                 matrix[3] * y +
//                 matrix[5]
//         };
//     }

//     function multiplyTransform(
//         a,
//         b
//     ) {
//         return [
//             a[0] * b[0] +
//                 a[2] * b[1],

//             a[1] * b[0] +
//                 a[3] * b[1],

//             a[0] * b[2] +
//                 a[2] * b[3],

//             a[1] * b[2] +
//                 a[3] * b[3],

//             a[0] * b[4] +
//                 a[2] * b[5] +
//                 a[4],

//             a[1] * b[4] +
//                 a[3] * b[5] +
//                 a[5]
//         ];
//     }

//     function makeBoxFromPoints(
//         points
//     ) {
//         if (
//             !Array.isArray(points) ||
//             points.length < 4
//         ) {
//             return null;
//         }

//         const xs = points
//             .map(point => Number(point?.x))
//             .filter(Number.isFinite);

//         const ys = points
//             .map(point => Number(point?.y))
//             .filter(Number.isFinite);

//         if (
//             xs.length < 4 ||
//             ys.length < 4
//         ) {
//             return null;
//         }

//         const left =
//             Math.min(...xs);

//         const right =
//             Math.max(...xs);

//         const topPdf =
//             Math.min(...ys);

//         const bottomPdf =
//             Math.max(...ys);

//         const boxWidth =
//             right - left;

//         const boxHeight =
//             bottomPdf - topPdf;

//         if (
//             !Number.isFinite(boxWidth) ||
//             !Number.isFinite(boxHeight)
//         ) {
//             return null;
//         }

//         /*
//          * Ignore tiny paths.
//          */
//         if (
//             boxWidth < 20 ||
//             boxHeight < 8
//         ) {
//             return null;
//         }

//         /*
//          * Ignore full-page rectangles.
//          */
//         if (
//             boxWidth > width * 0.98 &&
//             boxHeight > height * 0.98
//         ) {
//             return null;
//         }

//         /*
//          * A rectangle should have approximately
//          * four corners, not a long arbitrary path.
//          */
//         const tolerance = 2;

//         const uniqueCorners = [];

//         for (const point of points) {
//             const duplicate =
//                 uniqueCorners.some(
//                     existing =>
//                         Math.abs(
//                             existing.x -
//                                 point.x
//                         ) <= tolerance &&
//                         Math.abs(
//                             existing.y -
//                                 point.y
//                         ) <= tolerance
//                 );

//             if (!duplicate) {
//                 uniqueCorners.push({
//                     x: point.x,
//                     y: point.y
//                 });
//             }
//         }

//         if (
//             uniqueCorners.length < 4
//         ) {
//             return null;
//         }

//         return {
//             left,
//             right,
//             topPdf,
//             bottomPdf,
//             boxWidth,
//             boxHeight
//         };
//     }

//     function getContainedLines(
//         left,
//         top,
//         right,
//         bottom
//     ) {
//         return (
//             Array.isArray(lines)
//                 ? lines
//                 : []
//         ).filter(line => {
//             if (!line) {
//                 return false;
//             }

//             const lineLeft =
//                 Number(
//                     line.left ??
//                     line.x ??
//                     0
//                 );

//             const lineTop =
//                 Number(
//                     line.top ??
//                     line.y ??
//                     0
//                 );

//             const lineWidth =
//                 Number(
//                     line.width ??
//                     0
//                 );

//             const lineHeight =
//                 Number(
//                     line.height ??
//                     line.fontSize ??
//                     10
//                 );

//             const lineRight =
//                 Number.isFinite(
//                     line.right
//                 )
//                     ? Number(line.right)
//                     : lineLeft +
//                       lineWidth;

//             const lineBottom =
//                 Number.isFinite(
//                     line.bottom
//                 )
//                     ? Number(line.bottom)
//                     : lineTop +
//                       lineHeight;

//             if (
//                 !Number.isFinite(lineLeft) ||
//                 !Number.isFinite(lineTop) ||
//                 !Number.isFinite(lineRight) ||
//                 !Number.isFinite(lineBottom)
//             ) {
//                 return false;
//             }

//             const centerX =
//                 (lineLeft + lineRight) /
//                 2;

//             const centerY =
//                 (lineTop + lineBottom) /
//                 2;

//             return (
//                 centerX >= left - 2 &&
//                 centerX <= right + 2 &&
//                 centerY >= top - 2 &&
//                 centerY <= bottom + 2
//             );
//         });
//     }

//     function addBox(
//         geometry,
//         stroked,
//         filled,
//         source
//     ) {
//         if (!geometry) {
//             return;
//         }

//         const {
//             left,
//             right,
//             topPdf,
//             bottomPdf,
//             boxWidth,
//             boxHeight
//         } = geometry;

//         const top =
//             height - bottomPdf;

//         const bottom =
//             height - topPdf;

//         const boxLines =
//             getContainedLines(
//                 left,
//                 top,
//                 right,
//                 bottom
//             );

//         boxes.push({
//             id:
//                 `pdf-box-${boxes.length + 1}`,

//             x: left,
//             y: top,

//             width: boxWidth,
//             height:
//                 bottom - top,

//             right,
//             bottom,

//             lines: boxLines,

//             stroked:
//                 Boolean(stroked),

//             filled:
//                 Boolean(filled),

//             source
//         });
//     }

//     /*
//      * --------------------------------------------------
//      * Graphics state
//      * --------------------------------------------------
//      */

//     let ctm = [
//         1, 0,
//         0, 1,
//         0, 0
//     ];

//     const ctmStack = [];

//     /*
//      * Current path.
//      */
//     let currentPath = [];

//     let pathStart = null;

//     /*
//      * Whether the current path is going to be
//      * painted.
//      */
//     function inspectPaintOperation(
//         startIndex
//     ) {
//         const max =
//             Math.min(
//                 startIndex + 20,
//                 fnArray.length
//             );

//         for (
//             let j = startIndex;
//             j < max;
//             j++
//         ) {
//             const op =
//                 fnArray[j];

//             if (
//                 op === OPS.stroke ||
//                 op === OPS.closeStroke ||
//                 op === OPS.fillStroke ||
//                 op === OPS.eoFillStroke ||
//                 op === OPS.closeFillStroke ||
//                 op === OPS.closeEOFillStroke
//             ) {
//                 return {
//                     stroked: true,
//                     filled:
//                         op === OPS.fillStroke ||
//                         op === OPS.eoFillStroke ||
//                         op === OPS.closeFillStroke ||
//                         op === OPS.closeEOFillStroke
//                 };
//             }

//             if (
//                 op === OPS.fill ||
//                 op === OPS.eoFill
//             ) {
//                 return {
//                     stroked: false,
//                     filled: true
//                 };
//             }

//             /*
//              * A new path starts, so stop searching
//              * for the paint operation belonging to
//              * the previous path.
//              */
//             if (
//                 op === OPS.constructPath ||
//                 op === OPS.rectangle ||
//                 op === OPS.moveTo
//             ) {
//                 break;
//             }
//         }

//         return {
//             stroked: false,
//             filled: false
//         };
//     }

//     /*
//      * --------------------------------------------------
//      * Process operator list
//      * --------------------------------------------------
//      */

//     for (
//         let i = 0;
//         i < fnArray.length;
//         i++
//     ) {
//         const fn =
//             fnArray[i];

//         const args =
//             argsArray[i];

//         /*
//          * Save graphics state.
//          */
//         if (fn === OPS.save) {
//             ctmStack.push(
//                 ctm.slice()
//             );
//             continue;
//         }

//         /*
//          * Restore graphics state.
//          */
//         if (fn === OPS.restore) {
//             if (ctmStack.length) {
//                 ctm =
//                     ctmStack.pop();
//             }
//             continue;
//         }

//         /*
//          * Transform.
//          */
//         if (
//             fn === OPS.transform &&
//             Array.isArray(args) &&
//             args.length >= 6
//         ) {
//             ctm =
//                 multiplyTransform(
//                     ctm,
//                     args.map(Number)
//                 );

//             continue;
//         }

//         /*
//          * ------------------------------------------------
//          * Direct rectangle operator
//          * ------------------------------------------------
//          */

//         if (fn === OPS.rectangle) {
//             if (
//                 !Array.isArray(args) ||
//                 args.length < 4
//             ) {
//                 continue;
//             }

//             const x =
//                 Number(args[0]);

//             const y =
//                 Number(args[1]);

//             const w =
//                 Number(args[2]);

//             const h =
//                 Number(args[3]);

//             if (
//                 !Number.isFinite(x) ||
//                 !Number.isFinite(y) ||
//                 !Number.isFinite(w) ||
//                 !Number.isFinite(h)
//             ) {
//                 continue;
//             }

//             const p1 =
//                 applyTransform(
//                     ctm,
//                     x,
//                     y
//                 );

//             const p2 =
//                 applyTransform(
//                     ctm,
//                     x + w,
//                     y
//                 );

//             const p3 =
//                 applyTransform(
//                     ctm,
//                     x + w,
//                     y + h
//                 );

//             const p4 =
//                 applyTransform(
//                     ctm,
//                     x,
//                     y + h
//                 );

//             const geometry =
//                 makeBoxFromPoints([
//                     p1,
//                     p2,
//                     p3,
//                     p4
//                 ]);

//             const paint =
//                 inspectPaintOperation(
//                     i + 1
//                 );

//             if (
//                 !paint.stroked &&
//                 !paint.filled
//             ) {
//                 continue;
//             }

//             addBox(
//                 geometry,
//                 paint.stroked,
//                 paint.filled,
//                 "pdf-rectangle"
//             );

//             continue;
//         }

//         /*
//          * ------------------------------------------------
//          * Constructed path
//          * ------------------------------------------------
//          */

//         if (
//             fn === OPS.constructPath
//         ) {
//             if (
//                 !Array.isArray(args) ||
//                 args.length < 2
//             ) {
//                 continue;
//             }

//             const pathOps =
//                 Array.isArray(args[0])
//                     ? args[0]
//                     : [];

//             const pathArgs =
//                 Array.isArray(args[1])
//                     ? args[1]
//                     : [];

//             if (!pathOps.length) {
//                 continue;
//             }

//             const points = [];

//             let argIndex = 0;

//             for (
//                 const pathOp of pathOps
//             ) {
//                 if (
//                     pathOp === OPS.rectangle
//                 ) {
//                     if (
//                         argIndex + 3 >=
//                         pathArgs.length
//                     ) {
//                         break;
//                     }

//                     const x =
//                         Number(
//                             pathArgs[argIndex++]
//                         );

//                     const y =
//                         Number(
//                             pathArgs[argIndex++]
//                         );

//                     const w =
//                         Number(
//                             pathArgs[argIndex++]
//                         );

//                     const h =
//                         Number(
//                             pathArgs[argIndex++]
//                         );

//                     if (
//                         Number.isFinite(x) &&
//                         Number.isFinite(y) &&
//                         Number.isFinite(w) &&
//                         Number.isFinite(h)
//                     ) {
//                         points.push(
//                             applyTransform(
//                                 ctm,
//                                 x,
//                                 y
//                             ),
//                             applyTransform(
//                                 ctm,
//                                 x + w,
//                                 y
//                             ),
//                             applyTransform(
//                                 ctm,
//                                 x + w,
//                                 y + h
//                             ),
//                             applyTransform(
//                                 ctm,
//                                 x,
//                                 y + h
//                             )
//                         );
//                     }

//                     continue;
//                 }

//                 if (
//                     pathOp === OPS.moveTo
//                 ) {
//                     if (
//                         argIndex + 1 >=
//                         pathArgs.length
//                     ) {
//                         break;
//                     }

//                     const x =
//                         Number(
//                             pathArgs[argIndex++]
//                         );

//                     const y =
//                         Number(
//                             pathArgs[argIndex++]
//                         );

//                     if (
//                         Number.isFinite(x) &&
//                         Number.isFinite(y)
//                     ) {
//                         const point =
//                             applyTransform(
//                                 ctm,
//                                 x,
//                                 y
//                             );

//                         points.push(point);

//                         pathStart =
//                             point;
//                     }

//                     continue;
//                 }

//                 if (
//                     pathOp === OPS.lineTo
//                 ) {
//                     if (
//                         argIndex + 1 >=
//                         pathArgs.length
//                     ) {
//                         break;
//                     }

//                     const x =
//                         Number(
//                             pathArgs[argIndex++]
//                         );

//                     const y =
//                         Number(
//                             pathArgs[argIndex++]
//                         );

//                     if (
//                         Number.isFinite(x) &&
//                         Number.isFinite(y)
//                     ) {
//                         points.push(
//                             applyTransform(
//                                 ctm,
//                                 x,
//                                 y
//                             )
//                         );
//                     }

//                     continue;
//                 }

//                 if (
//                     pathOp === OPS.curveTo
//                 ) {
//                     /*
//                      * Six coordinates.
//                      */
//                     argIndex += 6;
//                     continue;
//                 }

//                 if (
//                     pathOp === OPS.curveTo2
//                 ) {
//                     argIndex += 4;
//                     continue;
//                 }

//                 if (
//                     pathOp === OPS.curveTo3
//                 ) {
//                     argIndex += 4;
//                     continue;
//                 }

//                 if (
//                     pathOp === OPS.closePath
//                 ) {
//                     if (pathStart) {
//                         points.push({
//                             ...pathStart
//                         });
//                     }

//                     continue;
//                 }
//             }

//             if (
//                 points.length < 4
//             ) {
//                 continue;
//             }

//             const geometry =
//                 makeBoxFromPoints(
//                     points
//                 );

//             if (!geometry) {
//                 continue;
//             }

//             const paint =
//                 inspectPaintOperation(
//                     i + 1
//                 );

//             if (
//                 !paint.stroked &&
//                 !paint.filled
//             ) {
//                 continue;
//             }

//             addBox(
//                 geometry,
//                 paint.stroked,
//                 paint.filled,
//                 "pdf-constructPath"
//             );
//         }
//     }

//     /*
//      * --------------------------------------------------
//      * Remove duplicates
//      * --------------------------------------------------
//      */

//     const unique = [];

//     for (const box of boxes) {
//         const duplicate =
//             unique.some(existing =>
//                 Math.abs(
//                     existing.x -
//                         box.x
//                 ) < 1 &&
//                 Math.abs(
//                     existing.y -
//                         box.y
//                 ) < 1 &&
//                 Math.abs(
//                     existing.width -
//                         box.width
//                 ) < 1 &&
//                 Math.abs(
//                     existing.height -
//                         box.height
//                 ) < 1
//             );

//         if (!duplicate) {
//             unique.push(box);
//         }
//     }

//     console.log(
//         "PDF BOX DETECTOR RESULT",
//         {
//             count: unique.length,
//             boxes: unique
//         }
//     );

//     return unique.sort(
//         (a, b) =>
//             a.y - b.y ||
//             a.x - b.x
//     );
// }

async function detectPdfRectangularBoxes(
    page,
    lines,
    width,
    height
) {
    if (
        !page ||
        typeof page.getOperatorList !== "function"
    ) {
        return [];
    }

    const pdfjsLib =
        typeof window !== "undefined"
            ? window.pdfjsLib
            : null;

    const OPS = pdfjsLib?.OPS;

    if (!OPS) {
        console.warn(
            "PDF WORD: pdfjs OPS unavailable."
        );
        return [];
    }

    let operatorList;

    try {
        operatorList =
            await page.getOperatorList({
                intent: "display"
            });
    } catch (error) {
        console.warn(
            "PDF WORD: unable to inspect drawing operations.",
            error
        );
        return [];
    }

    const fnArray =
        Array.isArray(operatorList?.fnArray)
            ? operatorList.fnArray
            : [];

    const argsArray =
        Array.isArray(operatorList?.argsArray)
            ? operatorList.argsArray
            : [];

    console.log(
        "🔥 PDF DRAWING OPERATIONS",
        {
            total: fnArray.length,
            rectangleOp: OPS.rectangle,
            constructPathOp: OPS.constructPath,
            moveToOp: OPS.moveTo,
            lineToOp: OPS.lineTo,
            curveToOp: OPS.curveTo,
            closePathOp: OPS.closePath,
            strokeOp: OPS.stroke,
            fillOp: OPS.fill,
            fillStrokeOp: OPS.fillStroke
        }
    );

    const boxes = [];

    /*
     * Convert PDF coordinates into the same top-left
     * coordinate system used by your extracted lines.
     */
    function pdfRectToTopLeft(
        x1,
        y1,
        x2,
        y2
    ) {
        const left =
            Math.min(x1, x2);

        const right =
            Math.max(x1, x2);

        const bottomPdf =
            Math.min(y1, y2);

        const topPdf =
            Math.max(y1, y2);

        return {
            x: left,
            y: height - topPdf,
            width: right - left,
            height:
                topPdf - bottomPdf,
            right,
            bottom:
                height - bottomPdf
        };
    }

    function addCandidate(
        left,
        topPdf,
        right,
        bottomPdf,
        source,
        filled,
        stroked
    ) {
        const rect =
            pdfRectToTopLeft(
                left,
                topPdf,
                right,
                bottomPdf
            );

        if (
            rect.width < 20 ||
            rect.height < 8
        ) {
            return;
        }

        if (
            rect.width >
                width * 0.99 &&
            rect.height >
                height * 0.99
        ) {
            return;
        }

        const containedLines =
            (Array.isArray(lines)
                ? lines
                : []
            ).filter(line => {
                if (!line) {
                    return false;
                }

                const lineLeft =
                    Number(line.x || 0);

                const lineTop =
                    Number(
                        line.top ??
                        line.y ??
                        0
                    );

                const lineWidth =
                    Number(line.width || 0);

                const lineHeight =
                    Number(
                        line.height ??
                        line.fontSize ??
                        10
                    );

                const lineRight =
                    lineLeft + lineWidth;

                const lineBottom =
                    lineTop + lineHeight;

                const centerX =
                    (
                        lineLeft +
                        lineRight
                    ) / 2;

                const centerY =
                    (
                        lineTop +
                        lineBottom
                    ) / 2;

                return (
                    centerX >= rect.x &&
                    centerX <= rect.right &&
                    centerY >= rect.y &&
                    centerY <= rect.bottom
                );
            });

        boxes.push({
            id:
                `pdf-box-${boxes.length + 1}`,

            x: rect.x,
            y: rect.y,
            width: rect.width,
            height: rect.height,
            right: rect.right,
            bottom: rect.bottom,

            lines: containedLines,

            filled:
                Boolean(filled),

            stroked:
                Boolean(stroked),

            source
        });
    }

    /*
     * --------------------------------------------------
     * 1. Normal PDF rectangles
     * --------------------------------------------------
     */

    for (
        let i = 0;
        i < fnArray.length;
        i++
    ) {
        const fn =
            fnArray[i];

        const args =
            argsArray[i];

        if (
            fn !== OPS.rectangle ||
            !Array.isArray(args) ||
            args.length < 4
        ) {
            continue;
        }

        const x =
            Number(args[0]);

        const y =
            Number(args[1]);

        const rectWidth =
            Number(args[2]);

        const rectHeight =
            Number(args[3]);

        if (
            !Number.isFinite(x) ||
            !Number.isFinite(y) ||
            !Number.isFinite(rectWidth) ||
            !Number.isFinite(rectHeight)
        ) {
            continue;
        }

        let filled = false;
        let stroked = false;

        /*
         * The paint operator can occur shortly after
         * the rectangle operation.
         */
        for (
            let j = i + 1;
            j < Math.min(
                i + 20,
                fnArray.length
            );
            j++
        ) {
            const next =
                fnArray[j];

            if (
                next === OPS.fill ||
                next === OPS.eoFill
            ) {
                filled = true;
                break;
            }

            if (
                next === OPS.stroke ||
                next === OPS.closeStroke ||
                next === OPS.fillStroke ||
                next === OPS.eoFillStroke ||
                next === OPS.closeFillStroke ||
                next === OPS.closeEOFillStroke
            ) {
                stroked =
                    next === OPS.stroke ||
                    next === OPS.closeStroke ||
                    next === OPS.fillStroke ||
                    next === OPS.eoFillStroke ||
                    next === OPS.closeFillStroke ||
                    next === OPS.closeEOFillStroke;

                if (
                    next === OPS.fillStroke ||
                    next === OPS.eoFillStroke ||
                    next === OPS.closeFillStroke ||
                    next === OPS.closeEOFillStroke
                ) {
                    filled = true;
                }

                break;
            }

            /*
             * Another geometry operation means
             * this rectangle has ended.
             */
            if (
                next === OPS.rectangle ||
                next === OPS.moveTo ||
                next === OPS.lineTo ||
                next === OPS.constructPath
            ) {
                break;
            }
        }

        if (
            filled ||
            stroked
        ) {
            addCandidate(
                x,
                y,
                x + rectWidth,
                y + rectHeight,
                "pdf-rectangle",
                filled,
                stroked
            );
        }
    }

    /*
     * --------------------------------------------------
     * 2. Rounded rectangles / arbitrary closed paths
     *
     * This is the important part for your page-1 header.
     * The PDF does NOT encode that rounded box as a simple
     * OPS.rectangle.
     * --------------------------------------------------
     */

    let pathPoints = [];
    let pathHasCurve = false;

    function resetPath() {
        pathPoints = [];
        pathHasCurve = false;
    }

    function addPoint(
        x,
        y
    ) {
        if (
            Number.isFinite(x) &&
            Number.isFinite(y)
        ) {
            pathPoints.push({
                x,
                y
            });
        }
    }

    function finishPath(
        source
    ) {
        if (
            pathPoints.length < 4
        ) {
            resetPath();
            return;
        }

        const xs =
            pathPoints.map(
                point => point.x
            );

        const ys =
            pathPoints.map(
                point => point.y
            );

        const left =
            Math.min(...xs);

        const right =
            Math.max(...xs);

        const topPdf =
            Math.max(...ys);

        const bottomPdf =
            Math.min(...ys);

        const pathWidth =
            right - left;

        const pathHeight =
            topPdf - bottomPdf;

        /*
         * Only consider reasonably box-like paths.
         * This prevents ordinary text/vector artwork
         * from becoming boxes.
         */
        if (
            pathWidth >= 20 &&
            pathHeight >= 8 &&
            pathWidth <= width * 0.99 &&
            pathHeight <= height * 0.99
        ) {
            /*
             * A rectangle-like aspect ratio is preferred.
             * The header qualifies because it is a wide
             * rounded rectangle.
             */
            const ratio =
                pathWidth /
                Math.max(
                    pathHeight,
                    1
                );

            if (
                ratio >= 1.2 ||
                pathHasCurve
            ) {
                addCandidate(
                    left,
                    bottomPdf,
                    right,
                    topPdf,
                    source,
                    true,
                    true
                );
            }
        }

        resetPath();
    }

    for (
        let i = 0;
        i < fnArray.length;
        i++
    ) {
        const fn =
            fnArray[i];

        const args =
            argsArray[i];

        if (
            fn === OPS.save ||
            fn === OPS.restore
        ) {
            continue;
        }

        if (
            fn === OPS.moveTo &&
            Array.isArray(args) &&
            args.length >= 2
        ) {
            /*
             * A new moveTo normally starts a new path.
             */
            if (
                pathPoints.length
            ) {
                resetPath();
            }

            addPoint(
                Number(args[0]),
                Number(args[1])
            );

            continue;
        }

        if (
            fn === OPS.lineTo &&
            Array.isArray(args) &&
            args.length >= 2
        ) {
            addPoint(
                Number(args[0]),
                Number(args[1])
            );

            continue;
        }

        if (
            fn === OPS.curveTo &&
            Array.isArray(args) &&
            args.length >= 6
        ) {
            pathHasCurve = true;

            /*
             * For bounding-box purposes we need the
             * control/end points.
             */
            addPoint(
                Number(args[0]),
                Number(args[1])
            );

            addPoint(
                Number(args[2]),
                Number(args[3])
            );

            addPoint(
                Number(args[4]),
                Number(args[5])
            );

            continue;
        }

        if (
            fn === OPS.closePath
        ) {
            continue;
        }

        if (
            fn === OPS.stroke ||
            fn === OPS.closeStroke ||
            fn === OPS.fill ||
            fn === OPS.eoFill ||
            fn === OPS.fillStroke ||
            fn === OPS.eoFillStroke ||
            fn === OPS.closeFillStroke ||
            fn === OPS.closeEOFillStroke
        ) {
            const isFill =
                fn === OPS.fill ||
                fn === OPS.eoFill ||
                fn === OPS.fillStroke ||
                fn === OPS.eoFillStroke ||
                fn === OPS.closeFillStroke ||
                fn === OPS.closeEOFillStroke;

            const isStroke =
                fn === OPS.stroke ||
                fn === OPS.closeStroke ||
                fn === OPS.fillStroke ||
                fn === OPS.eoFillStroke ||
                fn === OPS.closeFillStroke ||
                fn === OPS.closeEOFillStroke;

            if (
                pathPoints.length >= 4
            ) {
                finishPath(
                    "pdf-vector-path"
                );
            }

            continue;
        }

        /*
         * constructPath contains multiple path commands
         * in one operation. Its arguments vary slightly
         * across PDF.js versions, so don't discard it.
         */
        if (
            fn === OPS.constructPath &&
            Array.isArray(args)
        ) {
            /*
             * Start fresh. We mainly need the numeric
             * coordinates to determine the bounding box.
             */
            resetPath();

            const commands =
                args[0];

            const coords =
                args[1];

            if (
                Array.isArray(commands) &&
                Array.isArray(coords)
            ) {
                let cIndex = 0;

                for (
                    const command of commands
                ) {
                    if (
                        command === OPS.moveTo
                    ) {
                        addPoint(
                            Number(coords[cIndex]),
                            Number(coords[cIndex + 1])
                        );
                        cIndex += 2;
                    } else if (
                        command === OPS.lineTo
                    ) {
                        addPoint(
                            Number(coords[cIndex]),
                            Number(coords[cIndex + 1])
                        );
                        cIndex += 2;
                    } else if (
                        command === OPS.curveTo
                    ) {
                        pathHasCurve = true;

                        for (
                            let k = 0;
                            k < 6;
                            k += 2
                        ) {
                            addPoint(
                                Number(coords[cIndex + k]),
                                Number(coords[cIndex + k + 1])
                            );
                        }

                        cIndex += 6;
                    } else if (
                        command === OPS.rectangle
                    ) {
                        const x =
                            Number(coords[cIndex]);

                        const y =
                            Number(coords[cIndex + 1]);

                        const w =
                            Number(coords[cIndex + 2]);

                        const h =
                            Number(coords[cIndex + 3]);

                        addPoint(x, y);
                        addPoint(
                            x + w,
                            y + h
                        );

                        cIndex += 4;
                    }
                }
            }

            continue;
        }
    }

    /*
     * --------------------------------------------------
     * Remove duplicates / nested graphics.
     * --------------------------------------------------
     */

    const unique = [];

    for (
        const box of boxes
    ) {
        const duplicate =
            unique.some(
                existing =>
                    Math.abs(
                        existing.x -
                        box.x
                    ) < 1 &&
                    Math.abs(
                        existing.y -
                        box.y
                    ) < 1 &&
                    Math.abs(
                        existing.width -
                        box.width
                    ) < 1 &&
                    Math.abs(
                        existing.height -
                        box.height
                    ) < 1
            );

        if (
            !duplicate
        ) {
            unique.push(box);
        }
    }

    /*
     * Prefer the outermost meaningful box when
     * several graphics are nested inside it.
     */
    const filtered =
        unique.filter(
            box => {
                return !unique.some(
                    other =>
                        other !== box &&
                        other.x <= box.x + 1 &&
                        other.y <= box.y + 1 &&
                        other.right >= box.right - 1 &&
                        other.bottom >= box.bottom - 1 &&
                        (
                            other.width >
                            box.width + 4 ||
                            other.height >
                            box.height + 4
                        )
                );
            }
        );

    const result =
        filtered.sort(
            (a, b) =>
                a.y - b.y ||
                a.x - b.x
        );

    console.log(
        "🔥🔥🔥 FINAL GENERIC PDF BOX DETECTION",
        result
    );

    return result;
}

function detectPdfGraySectionBars(
    operatorList,
    width,
    height
) {
    const pdfjsLib =
        typeof window !== "undefined"
            ? window.pdfjsLib
            : null;

    const OPS =
        pdfjsLib?.OPS;

    if (
        !OPS ||
        !operatorList
    ) {
        return [];
    }

    const fnArray =
        Array.isArray(
            operatorList.fnArray
        )
            ? operatorList.fnArray
            : [];

    const argsArray =
        Array.isArray(
            operatorList.argsArray
        )
            ? operatorList.argsArray
            : [];

    const bars = [];

    /*
     * We deliberately accept PDF rectangles that are
     * painted with fill/fillStroke.
     *
     * The gray test is primarily based on geometry
     * here because PDF.js operator lists do not expose
     * the current fill color directly in the rectangle
     * operation.
     */

    for (
        let i = 0;
        i < fnArray.length;
        i++
    ) {
        if (
            fnArray[i] !== OPS.rectangle
        ) {
            continue;
        }

        const args =
            argsArray[i];

        if (
            !Array.isArray(args) ||
            args.length < 4
        ) {
            continue;
        }

        const x =
            Number(args[0]);

        const y =
            Number(args[1]);

        const w =
            Number(args[2]);

        const h =
            Number(args[3]);

        if (
            !Number.isFinite(x) ||
            !Number.isFinite(y) ||
            !Number.isFinite(w) ||
            !Number.isFinite(h)
        ) {
            continue;
        }

        const absW =
            Math.abs(w);

        const absH =
            Math.abs(h);

        /*
         * Section bars are very thin and wide.
         *
         * This intentionally excludes the large header
         * container and normal small graphics.
         */
        if (
            absW < width * 0.45 ||
            absH < 1 ||
            absH > 10
        ) {
            continue;
        }

        let painted =
            false;

        for (
            let j = i + 1;
            j < Math.min(
                i + 15,
                fnArray.length
            );
            j++
        ) {
            const op =
                fnArray[j];

            if (
                op === OPS.fill ||
                op === OPS.eoFill ||
                op === OPS.fillStroke ||
                op === OPS.eoFillStroke ||
                op === OPS.closeFillStroke ||
                op === OPS.closeEOFillStroke
            ) {
                painted = true;
                break;
            }

            if (
                op === OPS.rectangle ||
                op === OPS.moveTo ||
                op === OPS.lineTo ||
                op === OPS.constructPath
            ) {
                break;
            }
        }

        if (!painted) {
            continue;
        }

        const left =
            Math.min(
                x,
                x + w
            );

        const right =
            Math.max(
                x,
                x + w
            );

        const bottomPdf =
            Math.min(
                y,
                y + h
            );

        const topPdf =
            Math.max(
                y,
                y + h
            );

        bars.push({
            x: left,
            y:
                height -
                topPdf,
            width:
                right -
                left,
            height:
                topPdf -
                bottomPdf,
            right,
            bottom:
                height -
                bottomPdf,
            source:
                "pdf-gray-section-bar"
        });
    }

    return bars;
}

function detectPdfGrayFilledBoxesFromCanvas(
    canvas,
    pageWidth,
    pageHeight
) {
    if (
        !canvas ||
        !canvas.width ||
        !canvas.height
    ) {
        return [];
    }

    const ctx =
        canvas.getContext(
            "2d",
            {
                willReadFrequently: true
            }
        );

    if (!ctx) {
        return [];
    }

    const image =
        ctx.getImageData(
            0,
            0,
            canvas.width,
            canvas.height
        );

    const data =
        image.data;

    const scaleX =
        canvas.width /
        pageWidth;

    const scaleY =
        canvas.height /
        pageHeight;

    /*
     * Detect the gray used by the PDF.
     *
     * The source header is approximately
     * RGB 208/208/208.
     *
     * We intentionally use a range rather than
     * one exact RGB value.
     */
    function isPdfGray(
        r,
        g,
        b,
        a
    ) {
        if (a < 180) {
            return false;
        }

        const max =
            Math.max(
                r,
                g,
                b
            );

        const min =
            Math.min(
                r,
                g,
                b
            );

        /*
         * Gray means RGB channels are close.
         */
        if (
            max - min > 15
        ) {
            return false;
        }

        /*
         * Exclude white.
         */
        if (
            r > 245
        ) {
            return false;
        }

        /*
         * Exclude dark text / black lines.
         */
        if (
            r < 150
        ) {
            return false;
        }

        return true;
    }

    /*
     * We sample the canvas rather than examining
     * every pixel. This keeps conversion fast.
     */
    const sampleStep = 2;

    const rowRanges = [];

    for (
        let y = 0;
        y < canvas.height;
        y += sampleStep
    ) {
        let minX =
            canvas.width;

        let maxX =
            -1;

        let count = 0;

        for (
            let x = 0;
            x < canvas.width;
            x += sampleStep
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

            const a =
                data[index + 3];

            if (
                isPdfGray(
                    r,
                    g,
                    b,
                    a
                )
            ) {
                minX =
                    Math.min(
                        minX,
                        x
                    );

                maxX =
                    Math.max(
                        maxX,
                        x
                    );

                count++;
            }
        }

        if (
            maxX >= minX
        ) {
            const span =
                maxX -
                minX +
                1;

            /*
             * Only consider wide gray regions.
             */
            if (
                span >=
                canvas.width *
                0.40 &&
                count >=
                canvas.width *
                0.08
            ) {
                rowRanges.push({
                    y,
                    minX,
                    maxX
                });
            }
        }
    }

    if (
        !rowRanges.length
    ) {
        return [];
    }

    /*
     * Merge adjacent gray rows.
     */
    const groups = [];

    for (
        const row of rowRanges
    ) {
        const previous =
            groups[
                groups.length - 1
            ];

        if (
            previous &&
            row.y <=
                previous.bottom + 4
        ) {
            previous.bottom =
                row.y;

            previous.minX =
                Math.min(
                    previous.minX,
                    row.minX
                );

            previous.maxX =
                Math.max(
                    previous.maxX,
                    row.maxX
                );

            continue;
        }

        groups.push({
            top: row.y,
            bottom: row.y,
            minX: row.minX,
            maxX: row.maxX
        });
    }

    const boxes = [];

    for (
        const group of groups
    ) {
        const x =
            group.minX /
            scaleX;

        const right =
            (
                group.maxX + 1
            ) /
            scaleX;

        const y =
            group.top /
            scaleY;

        const bottom =
            (
                group.bottom + 1
            ) /
            scaleY;

        const boxWidth =
            right - x;

        const boxHeight =
            bottom - y;

        /*
         * This is a BOX, not a section bar.
         */
        if (
            boxWidth <
                pageWidth * 0.40
        ) {
            continue;
        }

        if (
            boxHeight < 20
        ) {
            continue;
        }

        if (
            boxHeight >
                pageHeight * 0.30
        ) {
            continue;
        }

        boxes.push({
            id:
                `pdf-gray-box-${
                    boxes.length + 1
                }`,

            x,
            y,
            width:
                boxWidth,
            height:
                boxHeight,

            right,
            bottom,

            source:
                "canvas-gray-filled-box",

            filled: true,
            stroked: true
        });
    }

    /*
     * Remove nested/duplicate detections.
     */
    const unique = [];

    for (
        const box of boxes
    ) {
        const duplicate =
            unique.some(
                existing =>
                    Math.abs(
                        existing.x -
                        box.x
                    ) < 2 &&
                    Math.abs(
                        existing.y -
                        box.y
                    ) < 2 &&
                    Math.abs(
                        existing.width -
                        box.width
                    ) < 2 &&
                    Math.abs(
                        existing.height -
                        box.height
                    ) < 2
            );

        if (!duplicate) {
            unique.push(box);
        }
    }

    return unique;
}

function createPdfBoxElement(
    box,
    docxLib
) {
    if (!box) {
        return null;
    }

    const Table =
        resolveDocxConstructor(
            docxLib,
            "Table"
        );

    const TableRow =
        resolveDocxConstructor(
            docxLib,
            "TableRow"
        );

    const TableCell =
        resolveDocxConstructor(
            docxLib,
            "TableCell"
        );

    const Paragraph =
        resolveDocxConstructor(
            docxLib,
            "Paragraph"
        );

    const lines =
        Array.isArray(box.lines)
            ? box.lines
            : [];

    const runs =
        buildEditableRunsFromLines(
            lines,
            docxLib
        );

    const paragraph =
        new Paragraph({
            children:
                runs.length
                    ? runs
                    : []
        });

    const cell =
        new TableCell({
            children: [
                paragraph
            ],

            margins: {
                top: 60,
                bottom: 60,
                left: 100,
                right: 100
            },

            borders: {
                top: {
                    style: "single",
                    size: 6,
                    color: "000000"
                },
                bottom: {
                    style: "single",
                    size: 6,
                    color: "000000"
                },
                left: {
                    style: "single",
                    size: 6,
                    color: "000000"
                },
                right: {
                    style: "single",
                    size: 6,
                    color: "000000"
                }
            }
        });

    const row =
        new TableRow({
            children: [
                cell
            ]
        });

    const table =
        new Table({
            rows: [
                row
            ],

            width: {
                size: Math.max(
                    1,
                    Math.round(
                        Number(
                            box.width || 100
                        ) * 20
                    )
                ),
                type: "dxa"
            },

            borders: {
                top: {
                    style: "single",
                    size: 6,
                    color: "000000"
                },
                bottom: {
                    style: "single",
                    size: 6,
                    color: "000000"
                },
                left: {
                    style: "single",
                    size: 6,
                    color: "000000"
                },
                right: {
                    style: "single",
                    size: 6,
                    color: "000000"
                },
                insideHorizontal: {
                    style: "single",
                    size: 6,
                    color: "000000"
                },
                insideVertical: {
                    style: "single",
                    size: 6,
                    color: "000000"
                }
            }
        });

    return table;
}

async function detectPdfTableGeometry(
    page,
    width,
    height
) {
    if (
        !page ||
        typeof page.getOperatorList !== "function"
    ) {
        return [];
    }

    const pdfjsLib =
        typeof window !== "undefined"
            ? window.pdfjsLib
            : null;

    const OPS =
        pdfjsLib?.OPS;

    if (!OPS) {
        console.warn(
            "PDF TABLE: PDF.js OPS unavailable."
        );
        return [];
    }

    let operatorList;

    try {
        operatorList =
            await page.getOperatorList({
                intent: "display"
            });
    } catch (error) {
        console.warn(
            "PDF TABLE: operator list failed",
            error
        );
        return [];
    }

    const fnArray =
        operatorList?.fnArray || [];

    const argsArray =
        operatorList?.argsArray || [];

    /*
     * --------------------------------------------------
     * MATRIX HELPERS
     * --------------------------------------------------
     */

    const identityMatrix = [
        1, 0,
        0, 1,
        0, 0
    ];

    function multiplyMatrix(
        first,
        second
    ) {
        return [
            first[0] * second[0] +
                first[2] * second[1],

            first[1] * second[0] +
                first[3] * second[1],

            first[0] * second[2] +
                first[2] * second[3],

            first[1] * second[2] +
                first[3] * second[3],

            first[0] * second[4] +
                first[2] * second[5] +
                first[4],

            first[1] * second[4] +
                first[3] * second[5] +
                first[5]
        ];
    }

    function transformPoint(
        matrix,
        x,
        y
    ) {
        return {
            x:
                matrix[0] * x +
                matrix[2] * y +
                matrix[4],

            y:
                matrix[1] * x +
                matrix[3] * y +
                matrix[5]
        };
    }

    /*
     * PDF.js viewport transforms PDF coordinates
     * into the page/display coordinate system.
     */
    let viewport;

    try {
        viewport =
            page.getViewport({
                scale: 1
            });
    } catch (error) {
        viewport = {
            width:
                Number(width) || 612,
            height:
                Number(height) || 792,
            transform: [
                1, 0,
                0, -1,
                0,
                Number(height) || 792
            ]
        };
    }

    const viewportMatrix =
        Array.isArray(
            viewport?.transform
        )
            ? viewport.transform
            : [
                1, 0,
                0, -1,
                0,
                Number(height) || 792
            ];

    /*
     * --------------------------------------------------
     * COLLECT DRAWING SEGMENTS
     * --------------------------------------------------
     */

    const horizontalRules = [];
    const verticalRules = [];

    function addSegment(
        x1,
        y1,
        x2,
        y2,
        source = "path"
    ) {
        x1 = Number(x1);
        y1 = Number(y1);
        x2 = Number(x2);
        y2 = Number(y2);

        if (
            !Number.isFinite(x1) ||
            !Number.isFinite(y1) ||
            !Number.isFinite(x2) ||
            !Number.isFinite(y2)
        ) {
            return;
        }

        const dx =
            Math.abs(x2 - x1);

        const dy =
            Math.abs(y2 - y1);

        /*
         * Ignore microscopic drawing operations.
         */
        if (
            dx < 3 &&
            dy < 3
        ) {
            return;
        }

        /*
         * Horizontal rule.
         */
        if (
            dy <= 1.75 &&
            dx >= 10
        ) {
            horizontalRules.push({
                x1: Math.min(x1, x2),
                x2: Math.max(x1, x2),
                y:
                    (y1 + y2) / 2,
                source
            });

            return;
        }

        /*
         * Vertical rule.
         */
        if (
            dx <= 1.75 &&
            dy >= 5
        ) {
            verticalRules.push({
                y1: Math.min(y1, y2),
                y2: Math.max(y1, y2),
                x:
                    (x1 + x2) / 2,
                source
            });
        }
    }

    /*
     * --------------------------------------------------
     * PDF GRAPHICS STATE
     * --------------------------------------------------
     */

    let currentMatrix = [
        ...identityMatrix
    ];

    const matrixStack = [];

    let currentX = null;
    let currentY = null;

    /*
     * --------------------------------------------------
     * TRANSFORM A PDF POINT INTO PAGE COORDINATES
     * --------------------------------------------------
     */

    function pagePoint(
        x,
        y
    ) {
        const graphicsPoint =
            transformPoint(
                currentMatrix,
                Number(x),
                Number(y)
            );

        return transformPoint(
            viewportMatrix,
            graphicsPoint.x,
            graphicsPoint.y
        );
    }

    /*
     * --------------------------------------------------
     * PROCESS constructPath()
     * --------------------------------------------------
     */

    function processConstructPath(
        args
    ) {
        if (
            !args ||
            args.length < 2
        ) {
            return;
        }

        const pathOps =
            args[0];

        const pathArgs =
            args[1];

        if (
            !pathOps ||
            !pathArgs
        ) {
            return;
        }

        let argIndex = 0;

        let pathX = null;
        let pathY = null;

        for (
            let opIndex = 0;
            opIndex < pathOps.length;
            opIndex++
        ) {
            const operation =
                pathOps[opIndex];

            /*
             * moveTo(x,y)
             */
            if (
                operation ===
                OPS.moveTo
            ) {
                const x =
                    Number(
                        pathArgs[argIndex++]
                    );

                const y =
                    Number(
                        pathArgs[argIndex++]
                    );

                pathX = x;
                pathY = y;

                const point =
                    pagePoint(
                        x,
                        y
                    );

                currentX =
                    point.x;

                currentY =
                    point.y;

                continue;
            }

            /*
             * lineTo(x,y)
             */
            if (
                operation ===
                OPS.lineTo
            ) {
                const x =
                    Number(
                        pathArgs[argIndex++]
                    );

                const y =
                    Number(
                        pathArgs[argIndex++]
                    );

                if (
                    pathX != null &&
                    pathY != null
                ) {
                    const start =
                        pagePoint(
                            pathX,
                            pathY
                        );

                    const end =
                        pagePoint(
                            x,
                            y
                        );

                    addSegment(
                        start.x,
                        start.y,
                        end.x,
                        end.y,
                        "constructPath-line"
                    );
                }

                pathX = x;
                pathY = y;

                const point =
                    pagePoint(
                        x,
                        y
                    );

                currentX =
                    point.x;

                currentY =
                    point.y;

                continue;
            }

            /*
             * curveTo(x1,y1,x2,y2,x3,y3)
             *
             * Curves are not table borders in normal
             * PDF tables, but consume their arguments
             * correctly so the next path operation
             * stays aligned.
             */
            if (
                operation ===
                OPS.curveTo
            ) {
                const x1 =
                    Number(
                        pathArgs[argIndex++]
                    );

                const y1 =
                    Number(
                        pathArgs[argIndex++]
                    );

                const x2 =
                    Number(
                        pathArgs[argIndex++]
                    );

                const y2 =
                    Number(
                        pathArgs[argIndex++]
                    );

                const x3 =
                    Number(
                        pathArgs[argIndex++]
                    );

                const y3 =
                    Number(
                        pathArgs[argIndex++]
                    );

                /*
                 * A curve ending at the third point
                 * becomes the current path position.
                 */
                pathX = x3;
                pathY = y3;

                const point =
                    pagePoint(
                        x3,
                        y3
                    );

                currentX =
                    point.x;

                currentY =
                    point.y;

                continue;
            }

            /*
             * closePath()
             */
            if (
                operation ===
                OPS.closePath
            ) {
                continue;
            }
        }
    }

    /*
     * --------------------------------------------------
     * PROCESS OPERATOR LIST
     * --------------------------------------------------
     */

    for (
        let i = 0;
        i < fnArray.length;
        i++
    ) {
        const fn =
            fnArray[i];

        const args =
            argsArray[i];

        /*
         * SAVE
         */
        if (
            fn === OPS.save
        ) {
            matrixStack.push([
                ...currentMatrix
            ]);

            continue;
        }

        /*
         * RESTORE
         */
        if (
            fn === OPS.restore
        ) {
            if (
                matrixStack.length
            ) {
                currentMatrix =
                    matrixStack.pop();
            }

            continue;
        }

        /*
         * TRANSFORM
         *
         * [a,b,c,d,e,f]
         */
        if (
            fn === OPS.transform &&
            args &&
            args.length >= 6
        ) {
            const transform = [
                Number(args[0]),
                Number(args[1]),
                Number(args[2]),
                Number(args[3]),
                Number(args[4]),
                Number(args[5])
            ];

            currentMatrix =
                multiplyMatrix(
                    currentMatrix,
                    transform
                );

            continue;
        }

        /*
         * RECTANGLE
         */
        if (
            fn === OPS.rectangle &&
            args &&
            args.length >= 4
        ) {
            const x =
                Number(args[0]);

            const y =
                Number(args[1]);

            const w =
                Number(args[2]);

            const h =
                Number(args[3]);

            const p1 =
                pagePoint(
                    x,
                    y
                );

            const p2 =
                pagePoint(
                    x + w,
                    y
                );

            const p3 =
                pagePoint(
                    x + w,
                    y + h
                );

            const p4 =
                pagePoint(
                    x,
                    y + h
                );

            addSegment(
                p1.x,
                p1.y,
                p2.x,
                p2.y,
                "rectangle"
            );

            addSegment(
                p2.x,
                p2.y,
                p3.x,
                p3.y,
                "rectangle"
            );

            addSegment(
                p3.x,
                p3.y,
                p4.x,
                p4.y,
                "rectangle"
            );

            addSegment(
                p4.x,
                p4.y,
                p1.x,
                p1.y,
                "rectangle"
            );

            continue;
        }

        /*
         * CONSTRUCT PATH
         */
        if (
            fn === OPS.constructPath
        ) {
            processConstructPath(
                args
            );

            continue;
        }
    }

    /*
     * --------------------------------------------------
     * CLUSTER COORDINATES
     * --------------------------------------------------
     */

    function clusterNumbers(
        values,
        tolerance = 2.5
    ) {
        const sorted =
            values
                .filter(
                    value =>
                        Number.isFinite(
                            Number(value)
                        )
                )
                .map(Number)
                .sort(
                    (a, b) =>
                        a - b
                );

        const clusters = [];

        for (
            const value of sorted
        ) {
            const last =
                clusters[
                    clusters.length - 1
                ];

            if (
                !last
            ) {
                clusters.push([
                    value
                ]);

                continue;
            }

            const average =
                last.reduce(
                    (sum, item) =>
                        sum + item,
                    0
                ) /
                last.length;

            if (
                Math.abs(
                    value -
                    average
                ) <= tolerance
            ) {
                last.push(
                    value
                );
            } else {
                clusters.push([
                    value
                ]);
            }
        }

        return clusters.map(
            cluster =>
                cluster.reduce(
                    (sum, value) =>
                        sum + value,
                    0
                ) /
                cluster.length
        );
    }

    const xPositions =
        clusterNumbers(
            verticalRules.map(
                rule => rule.x
            )
        );

    const yPositions =
        clusterNumbers(
            horizontalRules.map(
                rule => rule.y
            )
        );

    console.log(
        "PDF TABLE GRID RAW",
        {
            horizontalRules:
                horizontalRules.length,

            verticalRules:
                verticalRules.length,

            xPositions,

            yPositions
        }
    );

    if (
        xPositions.length < 3 ||
        yPositions.length < 3
    ) {
        console.warn(
            "PDF TABLE: insufficient vector grid coordinates",
            {
                horizontalRules:
                    horizontalRules.length,

                verticalRules:
                    verticalRules.length,

                xPositions,

                yPositions
            }
        );

        return [];
    }

    /*
     * --------------------------------------------------
     * COVERAGE HELPERS
     * --------------------------------------------------
     */

    function horizontalCoverage(
        y,
        left,
        right
    ) {
        const tolerance = 3;

        const intervals =
            horizontalRules
                .filter(
                    rule =>
                        Math.abs(
                            rule.y - y
                        ) <= tolerance
                )
                .map(
                    rule => [
                        Math.min(
                            rule.x1,
                            rule.x2
                        ),
                        Math.max(
                            rule.x1,
                            rule.x2
                        )
                    ]
                )
                .sort(
                    (a, b) =>
                        a[0] - b[0]
                );

        if (
            !intervals.length
        ) {
            return false;
        }

        let covered =
            left;

        for (
            const interval of intervals
        ) {
            if (
                interval[1] <
                covered - tolerance
            ) {
                continue;
            }

            if (
                interval[0] >
                covered + tolerance
            ) {
                break;
            }

            covered =
                Math.max(
                    covered,
                    interval[1]
                );

            if (
                covered >=
                right - tolerance
            ) {
                return true;
            }
        }

        return false;
    }

    function verticalCoverage(
        x,
        top,
        bottom
    ) {
        const tolerance = 3;

        const intervals =
            verticalRules
                .filter(
                    rule =>
                        Math.abs(
                            rule.x - x
                        ) <= tolerance
                )
                .map(
                    rule => [
                        Math.min(
                            rule.y1,
                            rule.y2
                        ),
                        Math.max(
                            rule.y1,
                            rule.y2
                        )
                    ]
                )
                .sort(
                    (a, b) =>
                        a[0] - b[0]
                );

        if (
            !intervals.length
        ) {
            return false;
        }

        let covered =
            top;

        for (
            const interval of intervals
        ) {
            if (
                interval[1] <
                covered - tolerance
            ) {
                continue;
            }

            if (
                interval[0] >
                covered + tolerance
            ) {
                break;
            }

            covered =
                Math.max(
                    covered,
                    interval[1]
                );

            if (
                covered >=
                bottom - tolerance
            ) {
                return true;
            }
        }

        return false;
    }

    /*
     * --------------------------------------------------
     * FIND TABLE GRID
     * --------------------------------------------------
     *
     * Look for the largest rectangular grid whose
     * outer borders and internal borders are real
     * drawing lines.
     */

    const candidates = [];

    for (
        let leftIndex = 0;
        leftIndex <
        xPositions.length - 2;
        leftIndex++
    ) {
        for (
            let rightIndex =
                leftIndex + 2;
            rightIndex <
            xPositions.length;
            rightIndex++
        ) {
            const left =
                xPositions[leftIndex];

            const right =
                xPositions[rightIndex];

            if (
                right - left < 30
            ) {
                continue;
            }

            for (
                let topIndex = 0;
                topIndex <
                yPositions.length - 2;
                topIndex++
            ) {
                for (
                    let bottomIndex =
                        topIndex + 2;
                    bottomIndex <
                    yPositions.length;
                    bottomIndex++
                ) {
                    const top =
                        yPositions[
                            topIndex
                        ];

                    const bottom =
                        yPositions[
                            bottomIndex
                        ];

                    if (
                        bottom - top < 20
                    ) {
                        continue;
                    }

                    /*
                     * Outer borders.
                     */
                    if (
                        !verticalCoverage(
                            left,
                            top,
                            bottom
                        ) ||
                        !verticalCoverage(
                            right,
                            top,
                            bottom
                        ) ||
                        !horizontalCoverage(
                            top,
                            left,
                            right
                        ) ||
                        !horizontalCoverage(
                            bottom,
                            left,
                            right
                        )
                    ) {
                        continue;
                    }

                    /*
                     * Count internal vertical rules.
                     */
                    let internalColumns =
                        0;

                    for (
                        let xIndex =
                            leftIndex + 1;
                        xIndex <
                            rightIndex;
                        xIndex++
                    ) {
                        if (
                            verticalCoverage(
                                xPositions[
                                    xIndex
                                ],
                                top,
                                bottom
                            )
                        ) {
                            internalColumns++;
                        }
                    }

                    /*
                     * Count internal horizontal rules.
                     */
                    let internalRows =
                        0;

                    for (
                        let yIndex =
                            topIndex + 1;
                        yIndex <
                            bottomIndex;
                        yIndex++
                    ) {
                        if (
                            horizontalCoverage(
                                yPositions[
                                    yIndex
                                ],
                                left,
                                right
                            )
                        ) {
                            internalRows++;
                        }
                    }

                    const columnCount =
                        internalColumns + 1;

                    const rowCount =
                        internalRows + 1;

                    if (
                        columnCount < 2 ||
                        rowCount < 2
                    ) {
                        continue;
                    }

                    const area =
                        (
                            right - left
                        ) *
                        (
                            bottom - top
                        );

                    const completeness =
                        (
                            internalColumns +
                            internalRows
                        );

                    candidates.push({
                        x: left,
                        y: top,
                        width:
                            right - left,
                        height:
                            bottom - top,

                        columnPositions:
                            xPositions.slice(
                                leftIndex,
                                rightIndex + 1
                            ),

                        rowPositions:
                            yPositions.slice(
                                topIndex,
                                bottomIndex + 1
                            ),

                        columnCount,
                        rowCount,
                        area,
                        completeness
                    });
                }
            }
        }
    }

    if (
        !candidates.length
    ) {
        console.warn(
            "PDF TABLE: vector lines found, but no complete grid was formed"
        );

        return [];
    }

    /*
     * Prefer:
     *   1. more rows/columns
     *   2. more complete grid
     *   3. larger physical area
     */
    candidates.sort(
        (a, b) => {

            const cellsA =
                a.columnCount *
                a.rowCount;

            const cellsB =
                b.columnCount *
                b.rowCount;

            if (
                cellsB !== cellsA
            ) {
                return (
                    cellsB -
                    cellsA
                );
            }

            if (
                b.completeness !==
                a.completeness
            ) {
                return (
                    b.completeness -
                    a.completeness
                );
            }

            return (
                b.area -
                a.area
            );
        }
    );

    /*
     * --------------------------------------------------
     * DEDUPE
     * --------------------------------------------------
     */

    const result = [];

    for (
        const candidate of candidates
    ) {
        const duplicate =
            result.some(
                existing =>
                    Math.abs(
                        existing.x -
                        candidate.x
                    ) < 3 &&
                    Math.abs(
                        existing.y -
                        candidate.y
                    ) < 3 &&
                    Math.abs(
                        existing.width -
                        candidate.width
                    ) < 3 &&
                    Math.abs(
                        existing.height -
                        candidate.height
                    ) < 3
            );

        if (
            !duplicate
        ) {
            result.push({
                ...candidate,
                source:
                    "pdf-vector-grid"
            });
        }

        /*
         * Usually one page table is enough.
         * Keep additional non-overlapping tables.
         */
        if (
            result.length >= 20
        ) {
            break;
        }
    }

    console.log(
        "PDF TABLE GRID RESULT",
        result
    );

    return result;
}

function getFragmentColumn(
    fragment,
    columns
) {
    const x =
        Number(
            fragment?.x || 0
        );

    const width =
        Math.max(
            0,
            Number(
                fragment?.width || 0
            )
        );

    const right =
        x + width;

    let bestIndex = -1;
    let bestOverlap = 0;

    for (
        let i = 0;
        i < columns.length;
        i++
    ) {
        const column =
            columns[i];

        const overlap =
            Math.max(
                0,
                Math.min(
                    right,
                    column.right
                ) -
                Math.max(
                    x,
                    column.left
                )
            );

        if (
            overlap >
            bestOverlap
        ) {
            bestOverlap =
                overlap;

            bestIndex =
                i;
        }
    }

    /*
     * If the fragment is very narrow and has
     * no measurable overlap, use its center.
     */
    if (
        bestIndex < 0
    ) {
        const center =
            x +
            width / 2;

        for (
            let i = 0;
            i < columns.length;
            i++
        ) {
            if (
                center >=
                    columns[i].left &&
                center <=
                    columns[i].right
            ) {
                return i;
            }
        }
    }

    return bestIndex;
}


function isPdfBoldLine(line) {
    if (!line) {
        return false;
    }

    const fragments = getPdfLineFragments(line);

    if (!fragments.length) {
        return false;
    }

    return fragments.every(fragment =>
        Boolean(fragment?.bold) ||
        Boolean(fragment?.fontProfile?.bold)
    );
}

function isPdfSubheadingBlock(block) {
    if (!block) {
        return false;
    }

    // Section-bar headings are already handled as headings.
    if (block.sectionBar) {
        return false;
    }

    const lines = Array.isArray(block.lines)
        ? block.lines
        : [];

    if (!lines.length || lines.length > 2) {
        return false;
    }

    // Never classify bullets/lists as subheadings.
    if (
        lines.some(line =>
            isPdfBulletLine(line)
        )
    ) {
        return false;
    }

    // A subheading must actually be bold in the PDF.
    if (
        !lines.every(line =>
            isPdfBoldLine(line)
        )
    ) {
        return false;
    }

    const text = lines
        .map(line => getPdfLineText(line))
        .join(" ")
        .trim();

    if (!text) {
        return false;
    }

    // Prevent ordinary long paragraph lines
    // from becoming subheadings.
    if (text.length > 120) {
        return false;
    }

    return true;
}
function isPdfShortBoldHeading(line) {

    if (!line) {
        return false;
    }

    const text =
        getPdfLineText(line)
            .trim();

    if (!text) {
        return false;
    }

    /*
     * Do not classify bullets as headings.
     */
    if (
        getPdfListMarker(line)
    ) {
        return false;
    }

    /*
     * A heading/subheading is normally
     * a short single PDF line.
     */
    if (text.length > 120) {
        return false;
    }

    return isPdfBoldLine(line);
}

function detectPdfGraphicRegions(
    canvas,
    lines,
    pageWidth,
    pageHeight
) {

    if (
        !canvas ||
        !canvas.width ||
        !canvas.height
    ) {
        return [];
    }


    const ctx =
        canvas.getContext(
            "2d",
            {
                willReadFrequently: true
            }
        );

    if (!ctx) {
        return [];
    }


    const width =
        canvas.width;

    const height =
        canvas.height;


    const scaleX =
        width /
        Math.max(
            1,
            Number(pageWidth) || width
        );

    const scaleY =
        height /
        Math.max(
            1,
            Number(pageHeight) || height
        );


    const imageData =
        ctx.getImageData(
            0,
            0,
            width,
            height
        );

    const pixels =
        imageData.data;


    /*
     * --------------------------------------------------
     * TEXT MASK
     * --------------------------------------------------
     *
     * We remove PDF text from the graphical
     * detection image.
     *
     * Therefore the detected regions contain
     * graphics only, while the actual PDF text
     * remains editable in Word.
     */

    const masked =
        new Uint8Array(
            width * height
        );


    function markTextRect(
        x,
        y,
        w,
        h
    ) {

        const left =
            Math.max(
                0,
                Math.floor(
                    x * scaleX
                ) - 3
            );

        const top =
            Math.max(
                0,
                Math.floor(
                    y * scaleY
                ) - 3
            );

        const right =
            Math.min(
                width,
                Math.ceil(
                    (x + w) * scaleX
                ) + 3
            );

        const bottom =
            Math.min(
                height,
                Math.ceil(
                    (y + h) * scaleY
                ) + 3
            );


        for (
            let yy = top;
            yy < bottom;
            yy++
        ) {

            const rowOffset =
                yy * width;

            for (
                let xx = left;
                xx < right;
                xx++
            ) {

                masked[
                    rowOffset + xx
                ] = 1;
            }
        }
    }


    for (
        const line of lines || []
    ) {

        if (!line) {
            continue;
        }

        const x =
            Number(
                line.x || 0
            );

        const y =
            Number(
                line.top || 0
            );

        const w =
            Number(
                line.width || 0
            );

        const h =
            Number(
                line.height ||
                line.fontSize ||
                10
            );

        if (
            w > 0 &&
            h > 0
        ) {
            markTextRect(
                x,
                y,
                w,
                h
            );
        }
    }


    /*
     * --------------------------------------------------
     * GRAPHIC PIXEL TEST
     * --------------------------------------------------
     */

    function isGraphicPixel(
        x,
        y
    ) {

        if (
            masked[
                y * width + x
            ]
        ) {
            return false;
        }


        const offset =
            (
                y * width +
                x
            ) * 4;


        const r =
            pixels[offset];

        const g =
            pixels[offset + 1];

        const b =
            pixels[offset + 2];

        const a =
            pixels[offset + 3];


        if (a < 20) {
            return false;
        }


        /*
         * Ignore almost-white background.
         */
        if (
            r > 245 &&
            g > 245 &&
            b > 245
        ) {
            return false;
        }


        return true;
    }


    /*
     * --------------------------------------------------
     * CONNECTED COMPONENTS
     * --------------------------------------------------
     */

    const visited =
        new Uint8Array(
            width * height
        );

    const components = [];


    const queueX = [];
    const queueY = [];


    for (
        let y = 0;
        y < height;
        y++
    ) {

        for (
            let x = 0;
            x < width;
            x++
        ) {

            const index =
                y * width + x;


            if (
                visited[index] ||
                !isGraphicPixel(x, y)
            ) {
                continue;
            }


            visited[index] = 1;


            queueX.length = 0;
            queueY.length = 0;

            queueX.push(x);
            queueY.push(y);


            let head = 0;

            let minX = x;
            let minY = y;
            let maxX = x;
            let maxY = y;

            let count = 0;


            while (
                head <
                queueX.length
            ) {

                const cx =
                    queueX[head];

                const cy =
                    queueY[head];

                head++;


                count++;


                minX =
                    Math.min(
                        minX,
                        cx
                    );

                minY =
                    Math.min(
                        minY,
                        cy
                    );

                maxX =
                    Math.max(
                        maxX,
                        cx
                    );

                maxY =
                    Math.max(
                        maxY,
                        cy
                    );


                const neighbours = [

                    [cx - 1, cy],

                    [cx + 1, cy],

                    [cx, cy - 1],

                    [cx, cy + 1]

                ];


                for (
                    const [
                        nx,
                        ny
                    ]
                    of neighbours
                ) {

                    if (
                        nx < 0 ||
                        ny < 0 ||
                        nx >= width ||
                        ny >= height
                    ) {
                        continue;
                    }


                    const ni =
                        ny * width + nx;


                    if (
                        visited[ni]
                    ) {
                        continue;
                    }


                    if (
                        !isGraphicPixel(
                            nx,
                            ny
                        )
                    ) {
                        continue;
                    }


                    visited[ni] = 1;

                    queueX.push(nx);
                    queueY.push(ny);
                }
            }


            /*
             * Ignore tiny noise.
             */
            if (
                count < 20
            ) {
                continue;
            }


            components.push({
                left: minX,
                top: minY,
                right: maxX + 1,
                bottom: maxY + 1,
                pixels: count
            });
        }
    }


    /*
     * --------------------------------------------------
     * MERGE NEARBY GRAPHIC COMPONENTS
     * --------------------------------------------------
     *
     * This is especially important for:
     *
     * - barcodes
     * - outlined boxes
     * - logos
     * - multi-segment lines
     */

    const merged = [];


    for (
        const component
        of components
    ) {

        let target = null;


        for (
            const existing
            of merged
        ) {

            const gapX =
                Math.max(
                    0,
                    Math.max(
                        existing.left -
                            component.right,

                        component.left -
                            existing.right
                    )
                );


            const gapY =
                Math.max(
                    0,
                    Math.max(
                        existing.top -
                            component.bottom,

                        component.top -
                            existing.bottom
                    )
                );


            if (
                gapX <= 12 &&
                gapY <= 12
            ) {

                target =
                    existing;

                break;
            }
        }


        if (!target) {

            merged.push({
                ...component
            });

            continue;
        }


        target.left =
            Math.min(
                target.left,
                component.left
            );

        target.top =
            Math.min(
                target.top,
                component.top
            );

        target.right =
            Math.max(
                target.right,
                component.right
            );

        target.bottom =
            Math.max(
                target.bottom,
                component.bottom
            );

        target.pixels +=
            component.pixels;
    }


    /*
     * --------------------------------------------------
     * CONVERT PIXELS → PDF POINTS
     * --------------------------------------------------
     */

    return merged
        .map(
            region => {

                const left =
                    region.left /
                    scaleX;

                const top =
                    region.top /
                    scaleY;

                const right =
                    region.right /
                    scaleX;

                const bottom =
                    region.bottom /
                    scaleY;

                return {

                    x:
                        Math.max(
                            0,
                            left - 1
                        ),

                    top:
                        Math.max(
                            0,
                            top - 1
                        ),

                    width:
                        Math.min(
                            pageWidth,
                            right -
                            left + 2
                        ),

                    height:
                        Math.min(
                            pageHeight,
                            bottom -
                            top + 2
                        ),

                    pixels:
                        region.pixels
                };
            }
        )
        .filter(
            region =>

                region.width >= 3 &&
                region.height >= 2 &&

                /*
                 * Never treat almost the entire
                 * page as one graphic.
                 */
                region.width <
                    pageWidth * 0.9 &&

                region.height <
                    pageHeight * 0.9
        );
}

function createPdfGraphicElements(
    graphics,
    canvas,
    pageWidth,
    pageHeight,
    docxLib
) {

    if (
        !Array.isArray(graphics) ||
        !graphics.length ||
        !canvas
    ) {
        return [];
    }


    const {
        Paragraph,
        ImageRun
    } = docxLib;


    if (
        typeof Paragraph !== "function" ||
        typeof ImageRun !== "function"
    ) {
        return [];
    }


    const elements = [];


    const scaleX =
        canvas.width /
        Math.max(
            1,
            Number(pageWidth) || canvas.width
        );

    const scaleY =
        canvas.height /
        Math.max(
            1,
            Number(pageHeight) || canvas.height
        );


    for (
        const graphic
        of graphics
    ) {

        if (!graphic) {
            continue;
        }


        const sx =
            Math.max(
                0,
                Math.floor(
                    graphic.x *
                    scaleX
                )
            );

        const sy =
            Math.max(
                0,
                Math.floor(
                    graphic.top *
                    scaleY
                )
            );

        const sw =
            Math.min(
                canvas.width - sx,
                Math.ceil(
                    graphic.width *
                    scaleX
                )
            );

        const sh =
            Math.min(
                canvas.height - sy,
                Math.ceil(
                    graphic.height *
                    scaleY
                )
            );


        if (
            sw < 2 ||
            sh < 2
        ) {
            continue;
        }


        const cropCanvas =
            document.createElement(
                "canvas"
            );

        cropCanvas.width =
            sw;

        cropCanvas.height =
            sh;


        const cropContext =
            cropCanvas.getContext(
                "2d"
            );

        if (!cropContext) {
            continue;
        }


        cropContext.drawImage(
            canvas,

            sx,
            sy,
            sw,
            sh,

            0,
            0,
            sw,
            sh
        );


        const dataUrl =
            cropCanvas.toDataURL(
                "image/png"
            );


        if (!dataUrl) {
            continue;
        }


        const image =
            new ImageRun({

                type:
                    "png",

                data:
                    dataUrl,

                transformation: {

                    width:
                        Math.max(
                            1,
                            graphic.width
                        ),

                    height:
                        Math.max(
                            1,
                            graphic.height
                        )
                },

                floating: {

                    horizontalPosition: {

                        relative:
                            "page",

                        offset:
                            Math.round(
                                graphic.x *
                                12700
                            )
                    },

                    verticalPosition: {

                        relative:
                            "page",

                        offset:
                            Math.round(
                                graphic.top *
                                12700
                            )
                    },

                    allowOverlap:
                        true,

                    lockAnchor:
                        true,

                    behindDocument:
                        false,

                    wrap: {
                        type:
                            "none"
                    }
                }
            });


        /*
         * Floating images need an anchor
         * paragraph.
         *
         * The paragraph itself should occupy
         * essentially no visible space.
         */

        elements.push(
            new Paragraph({

                spacing: {

                    before: 0,

                    after: 0,

                    line: 1,

                    lineRule:
                        "exact"
                },

                children: [
                    image
                ]
            })
        );
    }


    return elements;
}


// function detectPdfHeadingRules(
//     operatorList,
//     width,
//     height,
//     lines
// ) {
//     const pdfjsLib =
//         typeof window !== "undefined"
//             ? window.pdfjsLib
//             : null;

//     const OPS = pdfjsLib?.OPS;

//     if (!OPS || !operatorList) {
//         return [];
//     }

//     const fns = operatorList.fnArray || [];
//     const args = operatorList.argsArray || [];
//     const rules = [];

//     let fillColor = "000000";
//      let strokeColor = "000000";
//     let lineWidth = 1;
//     let pathPoints = [];


// for (let i = 0; i < fns.length; i++) {
//     const fn = fns[i];
//     const a = args[i];

//     if (fns[i] !== OPS.constructPath) continue;

//  //   const a = args[i];
//  // let bounds = a?.[2];
//     let bounds = a[2] ? Array.from(a[2]) : [];
//     if (bounds.length !== 4) continue;

//   //  const [x1, y1, x2, y2] = bounds;

//     if (!bounds || bounds.length !== 4) continue;

//     const [x1, y1, x2, y2] = Array.from(bounds);
//     const left = Math.min(x1, x2);
//     const right = Math.max(x1, x2);
//     const topPdf = Math.min(y1, y2);
//     const bottomPdf = Math.max(y1, y2);
//     const ruleWidth = right - left;
//     const ruleHeight = bottomPdf - topPdf;

//     // Only wide, thin shapes are candidates.
//     if (ruleWidth < 300 || ruleHeight <= 0 || ruleHeight > 6) {
//         continue;
//     }

//     // Use the actual fill color tracked by the existing operator loop.
//     const color = String(fillColor || "").replace(/^#/, "").toUpperCase();

//     if (!/^[0-9A-F]{6}$/.test(color)) continue;
//     if (color === "FFFFFF") continue;

//     const rule = {
//         x1: left,
//         x2: right,
//         y: height - ((topPdf + bottomPdf) / 2),
//         size: Math.max(1, Math.round(ruleHeight)),
//         color
//     };

//     rules.push(rule);

//     console.log("RECTANGLE RULE ADDED", rule);



// // if (fn === OPS.constructPath) {
// //   //  const bounds = a?.[2];

// //     if (bounds && bounds.length === 4) {
// //         const b = Array.from(bounds);
// //         const pathWidth = Math.abs(b[2] - b[0]);
// //         const pathHeight = Math.abs(b[3] - b[1]);

// //         if (pathWidth > 300 && pathHeight > 0 && pathHeight <= 6) {
// //             console.log("RULE PATH DETAILS", JSON.stringify({
// //                 index: i,
// //                 bounds: b,
// //                 pathType: a[0],
// //                 strokeColor,
// //                 fillColor,
// //                 following: fns.slice(i + 1, i + 12).map((op, offset) => ({
// //                     index: i + offset + 1,
// //                     name: Object.keys(OPS).find(key => OPS[key] === op),
// //                     args: args[i + offset + 1]
// //                 }))
// //             }));
// //         }
// //     }
// // }


//     if (fn === OPS.setFillRGBColor && Array.isArray(a)) {
//         fillColor = String(a[0] || fillColor)
//             .replace(/^#/, "")
//             .toUpperCase();
//         continue;
//     }

//     if (fn !== OPS.constructPath || !Array.isArray(a)) {
//         continue;
//     }


//     const shapeWidth = Math.abs(x2 - x1);
//     const shapeHeight = Math.abs(y2 - y1);

//     if (shapeWidth > width * 0.5 && shapeHeight <= 6) {
//         console.log("THIN WIDE PDF SHAPE", {
//             index: i,
//             x: Math.min(x1, x2),
//             y: Math.min(y1, y2),
//             width: shapeWidth,
//             height: shapeHeight,
//             fillColor,
//             pathType: a[0]
//         });
//     }
// }

   

//     function addPoint(x, y) {
//         x = Number(x);
//         y = Number(y);

//         if (Number.isFinite(x) && Number.isFinite(y)) {
//             pathPoints.push({ x, y });
//         }
//     }

//     function finishPath(paintOp) {
//         const points = pathPoints;
//         pathPoints = [];

//         if (
//             points.length < 2 ||
//             ![
//                 OPS.stroke,
//                 OPS.closeStroke,
//                 OPS.fillStroke,
//                 OPS.eoFillStroke,
//                 OPS.closeFillStroke,
//                 OPS.closeEOFillStroke
//             ].includes(paintOp)
//         ) {
//             return;
//         }

//         const xs = points.map(p => p.x);
//         const ys = points.map(p => p.y);

//         const left = Math.min(...xs);
//         const right = Math.max(...xs);
//         const topPdf = Math.max(...ys);
//         const bottomPdf = Math.min(...ys);

//         const ruleWidth = right - left;
//         const ruleHeight = topPdf - bottomPdf;

//         // Keep only long, nearly horizontal paths.
//         if (
//             ruleWidth < width * 0.12 ||
//             ruleHeight > Math.max(2, lineWidth * 1.5)
//         ) {
//             return;
//         }

//         const rule = {
//             x: left,
//             y: height - ((topPdf + bottomPdf) / 2),
//             width: ruleWidth,
//             height: Math.max(ruleHeight, lineWidth),
//             color: strokeColor,
//             // DOCX border size is measured in eighths of a point.
//             size: Math.max(
//                 1,
//                 Math.min(12, Math.round(lineWidth * 8))
//             ),
//             source: "pdf-horizontal-stroke"
//         };

//         // Ignore nearly white strokes.
//         if (rule.color === "FFFFFF") {
//             return;
//         }

//         rules.push(rule);
//     }

//     for (let i = 0; i < fns.length; i++) {
//         const fn = fns[i];
//         const a = args[i];

//         if (fn === OPS.setLineWidth && Array.isArray(a)) {
//             lineWidth = Math.max(0.1, Number(a[0]) || 1);
//             continue;
//         }

 
// if (fn === OPS.setStrokeRGBColor) {
//     const rawColor = a?.[0];

//     if (typeof rawColor === "string" && rawColor.startsWith("#")) {
//         strokeColor = rawColor.slice(1).toUpperCase();
//     } else if (Array.isArray(a) && a.length >= 3) {
//         strokeColor = a
//             .slice(0, 3)
//             .map(value =>
//                 Math.round(Math.max(0, Math.min(1, Number(value))) * 255)
//                     .toString(16)
//                     .padStart(2, "0")
//             )
//             .join("")
//             .toUpperCase();
//     }
//     continue;
// }


// if (fn === OPS.setFillRGBColor) {
//     const rawColor = a?.[0];

//     if (typeof rawColor === "string" && rawColor.startsWith("#")) {
//         fillColor = rawColor.slice(1).toUpperCase();
//     } else if (Array.isArray(a) && a.length >= 3) {
//         fillColor = a
//             .slice(0, 3)
//             .map(value =>
//                 Math.round(Math.max(0, Math.min(1, Number(value))) * 255)
//                     .toString(16)
//                     .padStart(2, "0")
//             )
//             .join("")
//             .toUpperCase();
//     }
//     continue;
// }


// if (fn === OPS.constructPath) {
//     const following = [];

//     for (let j = i + 1; j < Math.min(i + 5, fns.length); j++) {
//         following.push({
//             index: j,
//             name: Object.keys(OPS).find(key => OPS[key] === fns[j]),
//             args: args[j] == null
//                 ? null
//                 : JSON.parse(JSON.stringify(args[j]))
//         });
//     }

//     console.log("CONSTRUCT PATH DETAILS", JSON.stringify({
//         index: i,
//         pathType: a?.[0],
//         pathOperations: a?.[1]
//             ? Array.from(a[1], item => ({ ...item }))
//             : null,
//         bounds: a?.[2] ? Array.from(a[2]) : null,
//         following
//     }));
// }

//         if (fn === OPS.setStrokeGray && Array.isArray(a)) {
//             const gray = Math.max(
//                 0,
//                 Math.min(255, Math.round(Number(a[0]) * 255))
//             );

//             strokeColor = [gray, gray, gray]
//                 .map(v => v.toString(16).padStart(2, "0"))
//                 .join("")
//                 .toUpperCase();

//             continue;
//         }

//         if (fn === OPS.moveTo && Array.isArray(a) && a.length >= 2) {
//             if (pathPoints.length) {
//                 pathPoints = [];
//             }

//             addPoint(a[0], a[1]);
//             continue;
//         }

//         if (fn === OPS.lineTo && Array.isArray(a) && a.length >= 2) {
//             addPoint(a[0], a[1]);
//             continue;
//         }

//         if (
//             fn === OPS.stroke ||
//             fn === OPS.closeStroke ||
//             fn === OPS.fillStroke ||
//             fn === OPS.eoFillStroke ||
//             fn === OPS.closeFillStroke ||
//             fn === OPS.closeEOFillStroke
//         ) {
//             finishPath(fn);
//             continue;
//         }

//         // Discard unrelated or unsupported paths.
//         if (
//             fn === OPS.rectangle ||
//             fn === OPS.constructPath ||
//             fn === OPS.fill ||
//             fn === OPS.eoFill
//         ) {
//             pathPoints = [];
//         }

//         if (
//     fn === OPS.constructPath ||
//     fn === OPS.rectangle ||
//     fn === OPS.moveTo ||
//     fn === OPS.lineTo ||
//     fn === OPS.stroke ||
//     fn === OPS.closeStroke ||
//     fn === OPS.fill ||
//     fn === OPS.fillStroke ||
//     fn === OPS.setStrokeRGBColor ||
//     fn === OPS.setStrokeGray ||
//     fn === OPS.setLineWidth
// ) {
//    console.log("PDF RULE OP", {
//     index: i,
//     fn,
//     opName: Object.keys(OPS).find(key => OPS[key] === fn),
//     args: a,
//     argsJson: JSON.stringify(a),
//     strokeColor,
//     lineWidth
// });
// }
//     }

//     console.log("HEADING RULE DETECTION DEBUG", {
//     pageSize: { width, height },
//     rulesBeforeAssociation: rules,
//     lines: (Array.isArray(lines) ? lines : []).map(line => ({
//         text: line.text,
//         x: line.x,
//         y: line.y,
//         top: line.top,
//         width: line.width,
//         height: line.height,
//         bold: line.bold,
//         fontWeight: line.fontWeight
//     }))
// });
//     // Associate each rule with the closest heading line above it.
//     return rules.filter(rule => {
//         const candidates = (Array.isArray(lines) ? lines : [])
//             .filter(line => {
//                 const lineTop = Number(line?.top ?? line?.y);
//                 const lineHeight = Number(line?.height ?? 12);
//                 const lineLeft = Number(line?.x ?? 0);
//                 const lineRight = lineLeft + Number(line?.width ?? 0);
//                 const lineBottom = lineTop + lineHeight;

//                 const overlapsHorizontally =
//                     rule.x < lineRight + 12 &&
//                     rule.x + rule.width > lineLeft - 12;

//                 const belowHeading =
//                     rule.y >= lineTop &&
//                     rule.y - lineBottom <= 14;

//                 return (
//                     overlapsHorizontally &&
//                     belowHeading &&
//                     (line.bold || line.fontWeight === "bold")
//                 );
//             });

//         return candidates.length > 0;
//     });
// }


function detectPdfHeadingRules(operatorList, width, height, lines) {
    const pdfjsLib =
        typeof window !== "undefined" ? window.pdfjsLib : null;
    const OPS = pdfjsLib?.OPS;

    if (!OPS || !operatorList) return [];

    const fns = operatorList.fnArray || [];
    const args = operatorList.argsArray || [];
    const rules = [];

    let fillColor = "000000";
    let strokeColor = "000000";
    let lineWidth = 1;

    function normalizeColor(value) {
        if (typeof value === "string" && /^#?[0-9a-f]{6}$/i.test(value)) {
            return value.replace(/^#/, "").toUpperCase();
        }
        return null;
    }

    function rgbToHex(values) {
        return values.slice(0, 3).map(v =>
            Math.round(Math.max(0, Math.min(1, Number(v))) * 255)
                .toString(16).padStart(2, "0")
        ).join("").toUpperCase();
    }

    for (let i = 0; i < fns.length; i++) {
        const fn = fns[i];
        const a = args[i];

        if (fn === OPS.setFillRGBColor) {
            fillColor = normalizeColor(a?.[0]) ||
                (Array.isArray(a) && a.length >= 3
                    ? rgbToHex(a)
                    : fillColor);
            continue;
        }

        if (fn === OPS.setStrokeRGBColor) {
            strokeColor = normalizeColor(a?.[0]) ||
                (Array.isArray(a) && a.length >= 3
                    ? rgbToHex(a)
                    : strokeColor);
            continue;
        }

        if (fn === OPS.setLineWidth && Array.isArray(a)) {
            lineWidth = Math.max(0.1, Number(a[0]) || 1);
            continue;
        }

        if (fn === OPS.setFillGray && Array.isArray(a)) {
            const g = Math.round(
                Math.max(0, Math.min(1, Number(a[0]))) * 255
            );
            fillColor = [g, g, g]
                .map(v => v.toString(16).padStart(2, "0"))
                .join("").toUpperCase();
            continue;
        }

        if (fn === OPS.setStrokeGray && Array.isArray(a)) {
            const g = Math.round(
                Math.max(0, Math.min(1, Number(a[0]))) * 255
            );
            strokeColor = [g, g, g]
                .map(v => v.toString(16).padStart(2, "0"))
                .join("").toUpperCase();
            continue;
        }

        if (fn !== OPS.constructPath) continue;

const bounds = a?.[2];
if (!bounds || bounds.length !== 4) continue;

// const [x1, y1, x2, y2] = Array.from(bounds, Number);

// if (![x1, y1, x2, y2].every(Number.isFinite)) {
//     continue;
// }

// const x = Math.min(x1, x2);
// const y = Math.min(y1, y2);
// const right = Math.max(x1, x2);
// const top = Math.max(y1, y2);

// const pathWidth = right - x;
// const pathHeight = top - y;


const [x1, y1, x2, y2] = Array.from(bounds, Number);

if (![x1, y1, x2, y2].every(Number.isFinite)) {
    continue;
}

const rawLeft = Math.min(x1, x2);
const rawBottom = Math.min(y1, y2);
const rawRight = Math.max(x1, x2);
const rawTop = Math.max(y1, y2);

// Intersect the rectangle with the current page bounds.
const x = Math.max(0, rawLeft);
const y = Math.max(0, rawBottom);
const right = Math.min(width, rawRight);
const top = Math.min(height, rawTop);

const pathWidth = right - x;
const pathHeight = top - y;

if (pathWidth <= 0 || pathHeight <= 0) {
    continue;
}


// Diagnostic only: inspect bounds before filtering.
if (pathWidth >= 300 && pathHeight > 0 && pathHeight <= 6) {
   console.log(
    "PDF THIN RECTANGLE BOUNDS JSON",
    JSON.stringify({
        bounds: [x1, y1, x2, y2],
        pageWidth: width,
        pageHeight: height,
        pathWidth,
        pathHeight,
        fillColor,
        strokeColor
    })
);
}


        console.log("PDF RECTANGLE RULE", {
            x, y: (y1 + y2) / 2,
            width: pathWidth,
            height: pathHeight,
            color: fillColor,
            strokeColor
        });

        // Only thin, wide rectangles are candidates.
        if (pathWidth < 300 || pathHeight <= 0 || pathHeight > 6) {
            continue;
        }

        const color = fillColor;
        if (!/^[0-9A-F]{6}$/.test(color) || color === "FFFFFF") {
            continue;
        }

        // Keep raw PDF coordinates for now; map them before line matching.
        const rule = {
            x,
            y: (y1 + y2) / 2,
            width: pathWidth,
            height: pathHeight,
            size: Math.max(1, Math.round(pathHeight)),
            color,
            source: "pdf-filled-rectangle",
            coordinateSpace: "pdf-user"
        };

        rules.push(rule);
        console.log("PDF RECTANGLE RULE", rule);
    }

    console.log("PDF RECTANGLE RULES DETECTED", rules.length);
    return rules;
}


function attachHeadingRulesToLines(
    lines,
    headingRules,
    sectionBars
) {
    const safeLines = Array.isArray(lines) ? lines : [];
    const safeRules = Array.isArray(headingRules)
        ? headingRules
        : [];
    const safeBars = Array.isArray(sectionBars)
        ? sectionBars
        : [];

    for (const line of safeLines) {
        if (line) {
            delete line.headingRule;
        }
    }

    for (const rule of safeRules) {
        if (!rule) continue;

        const ruleCenterX = rule.x + rule.width / 2;

        const candidates = safeLines
            .map(line => {
                if (!line) return null;

                const top = Number(line.top ?? line.y);
                const lineHeight = Number(line.height ?? 12);
                const left = Number(line.x ?? 0);
                const right = left + Number(line.width ?? 0);
                const bottom = top + lineHeight;
                const centerX = (left + right) / 2;

                const horizontalOverlap =
                    rule.x < right + 12 &&
                    rule.x + rule.width > left - 12;

                const verticalDistance = rule.y - bottom;

                if (
                    !horizontalOverlap ||
                    verticalDistance < -2 ||
                    verticalDistance > 14
                ) {
                    return null;
                }

                return {
                    line,
                    distance: Math.abs(verticalDistance),
                    centerDistance: Math.abs(ruleCenterX - centerX)
                };
            })
            .filter(Boolean)
            .sort((a, b) =>
                a.distance - b.distance ||
                a.centerDistance - b.centerDistance
            );

        if (!candidates.length) continue;

        const target = candidates[0].line;

        // Shaded section bars take precedence over horizontal rules.
        const hasSectionBar = safeBars.some(bar => {
            if (!bar) return false;

            const lineTop = Number(target.top ?? target.y);
            const lineBottom =
                lineTop + Number(target.height ?? 12);

            const verticalOverlap =
                bar.y <= lineBottom &&
                bar.y + bar.height >= lineTop;

            const horizontalOverlap =
                bar.x < Number(target.x ?? 0) +
                    Number(target.width ?? 0) &&
                bar.x + bar.width > Number(target.x ?? 0);

            return verticalOverlap && horizontalOverlap;
        });

        console.log("HEADING RULE MATCH", {
            ruleY: rule.y,
            targetText: target?.text,
            targetY: target?.y,
            hasSectionBar

            });
                    if (!hasSectionBar) 
            target.headingRule = rule;

                    console.log("HEADING RULE ATTACHED", {
                        text: target.text,
                        rule: target.headingRule,
                        color: target.headingRule?.color
                    });
        
    }

    return safeLines;
}



function normalizeEducationInstitutionText(value) {
    return String(value ?? "")
        .replace(/\s+/g, " ")
        .trim();
}

function getEducationInstitutionForRow(rowTop, nearbyLines, educationRowTops = []) {
    const candidates = nearbyLines
        .map(line => ({
            text: normalizeEducationInstitutionText(getPdfLineText(line)),
            x: Number(line.x),
            top: Number(line.top ?? line.y)
        }))
        .filter(item =>
            item.text &&
            Number.isFinite(item.x) &&
            Number.isFinite(item.top) &&
            item.x >= 170 &&
            item.x < 360 &&
            /UNIVERSITY|BOARD OF SECONDARY|A\.P\.J/i.test(item.text)
        );

    const assigned = candidates.filter(item => {
        if (educationRowTops.length === 0) {
            return Math.abs(item.top - rowTop) <= 14;
        }

        const nearestRowTop = educationRowTops.reduce(
            (best, top) =>
                Math.abs(top - item.top) < Math.abs(best - item.top)
                    ? top
                    : best,
            educationRowTops[0]
        );

        return nearestRowTop === rowTop;
    });

    return assigned
        .sort((a, b) => a.top - b.top)
        .map(item => item.text)
        .filter(text => !/^EDUCATION$/i.test(text))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
}


function getEducationInstitutionSourceLines(
    rowTop,
    nearbyLines,
    educationRowTops = []
) {
    const candidates = nearbyLines
        .map(line => ({
            line,
            text: normalizeEducationInstitutionText(
                getPdfLineText(line)
            ),
            x: Number(line.x),
            top: Number(line.top ?? line.y)
        }))
        .filter(item =>
            item.text &&
            Number.isFinite(item.x) &&
            Number.isFinite(item.top) &&
            item.x >= 170 &&
            item.x < 360 &&
            /UNIVERSITY|BOARD OF SECONDARY|A\.P\.J/i.test(item.text)
        );

    return candidates
        .filter(item => {
            if (educationRowTops.length === 0) {
                return Math.abs(item.top - rowTop) <= 14;
            }

            const nearestRowTop = educationRowTops.reduce(
                (best, top) =>
                    Math.abs(top - item.top) <
                    Math.abs(best - item.top)
                        ? top
                        : best,
                educationRowTops[0]
            );

            return nearestRowTop === rowTop;
        })
        .map(item => item.line);
}


function isEducationHeadingBlock(block) {
    const text = (block?.lines || [])
        .map(line => getPdfLineText(line) || "")
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

    return /^EDUCATION$/i.test(text);
}

function removeDuplicateEducationHeadingBlocks(blocks) {
    const result = [];
    let educationSeen = false;

    for (const block of blocks || []) {
        if (isEducationHeadingBlock(block)) {
            if (educationSeen) {
                continue;
            }

            educationSeen = true;
        }

        result.push(block);
    }

    return result;
}
