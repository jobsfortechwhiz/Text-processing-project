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
   APPLICATION ENDPOINTS + OFFICE PACKAGE VALIDATION
========================================================= */

/**
 * Resolve API paths relative to the currently opened converter page.
 * This supports both:
 *   http://localhost:8000/index2.html
 *   http://localhost:8000/file%20convertor/index2.html
 */
function appEndpoint(relativePath) {
    const cleanPath = String(relativePath || "").replace(/^\/+/, "");
    return new URL(cleanPath, document.baseURI).href;
}

async function responseErrorMessage(response) {
    const body = await response.text();
    if (!body) return `Request failed (HTTP ${response.status}).`;

    try {
        const data = JSON.parse(body);
        return data.message || data.error || `Request failed (HTTP ${response.status}).`;
    } catch (_) {
        const readable = body
            .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
            .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 350);

        return readable
            ? `The server returned an unexpected response (HTTP ${response.status}): ${readable}`
            : `Request failed (HTTP ${response.status}).`;
    }
}

/**
 * DOCX and PPTX are ZIP-based Office Open XML packages.
 * Check both the ZIP signature and the required package entry so an HTML
 * error page cannot be downloaded with an Office extension.
 */
// async function validateOfficeBlob(blob, kind) {
//     if (!(blob instanceof Blob) || blob.size < 100) {
//         throw new Error("The server returned an empty or incomplete Office document.");
//     }

//     const signature = new Uint8Array(await blob.slice(0, 4).arrayBuffer());
//     const isZip = signature[0] === 0x50 && signature[1] === 0x4B &&
//         (
//             (signature[2] === 0x03 && signature[3] === 0x04) ||
//             (signature[2] === 0x05 && signature[3] === 0x06) ||
//             (signature[2] === 0x07 && signature[3] === 0x08)
//         );

//     if (!isZip) {
//         const start = await blob.slice(0, 300).text();
//         throw new Error(
//             "The server did not return an Office ZIP package. Response begins: " +
//             start.replace(/\s+/g, " ").slice(0, 180)
//         );
//     }

//     const tail = await blob.slice(Math.max(0, blob.size - 4 * 1024 * 1024)).arrayBuffer();
//     const directoryText = new TextDecoder("latin1").decode(tail);
//     const requiredEntry = kind === "word" ? "word/document.xml" : "ppt/presentation.xml";

//     if (!directoryText.includes(requiredEntry)) {
//         throw new Error(
//             `The downloaded ${kind === "word" ? "DOCX" : "PPTX"} package is missing ${requiredEntry}.`
//         );
//     }

//     return true;
// }


async function validateOfficeBlob(blob, kind) {

    if (!(blob instanceof Blob) || blob.size < 100) {
        throw new Error(
            "The server returned an empty or incomplete Office document."
        );
    }

    // Check ZIP signature.
    const signature = new Uint8Array(
        await blob.slice(0, 4).arrayBuffer()
    );

    const isZip =
        signature[0] === 0x50 &&
        signature[1] === 0x4B &&
        (
            (signature[2] === 0x03 && signature[3] === 0x04) ||
            (signature[2] === 0x05 && signature[3] === 0x06) ||
            (signature[2] === 0x07 && signature[3] === 0x08)
        );

    if (!isZip) {
        const start = await blob.slice(0, 300).text();

        throw new Error(
            "The server did not return an Office ZIP package. " +
            "Response begins: " +
            start.replace(/\s+/g, " ").slice(0, 180)
        );
    }

    // Check that JSZip is available.
    if (typeof JSZip === "undefined") {
        throw new Error(
            "JSZip library is not loaded. Cannot validate Office package."
        );
    }

    let zip;

    try {

        zip = await JSZip.loadAsync(blob);

    } catch (error) {

        throw new Error(
            "The server returned a ZIP signature, but the ZIP package " +
            "could not be opened: " + error.message
        );
    }

    // Required Office package entries.
    const requiredEntries = kind === "word"
        ? [
            "[Content_Types].xml",
            "word/document.xml"
        ]
        : [
            "[Content_Types].xml",
            "ppt/presentation.xml"
        ];

    for (const entry of requiredEntries) {

        if (!zip.file(entry)) {

            throw new Error(
                `The downloaded ${kind.toUpperCase()} package ` +
                `is missing ${entry}.`
            );
        }
    }

    return true;
}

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

    "merge-excel": {
        title: "Merge Excel",
        inputLabel: "Upload two or more Excel files",
        outputLabel: "Merged Excel workbook",
        accept: ".xls,.xlsx,.csv",
        multiple: true
    },

    "merge-word": {
        title: "Merge Word",
        inputLabel: "Upload two or more DOC/DOCX files",
        outputLabel: "Merged Word document",
        accept: ".doc,.docx",
        multiple: true
    },

    "merge-ppt": {
        title: "Merge PowerPoint",
        inputLabel: "Upload two or more PPT/PPTX files",
        outputLabel: "Merged PowerPoint presentation",
        accept: ".ppt,.pptx",
        multiple: true
    },

    "merge-images": {
        title: "Merge Images",
        inputLabel: "Upload two or more images",
        outputLabel: "Merged image layout PDF",
        accept: "image/*",
        multiple: true
    },

    "merge-mixed": {
        title: "Merge Different File Types",
        inputLabel: "Upload PDF, Word, Excel, PowerPoint or image files",
        outputLabel: "Combined PDF",
        accept: ".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.gif,.bmp",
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

    const previewObjectUrls = [];

    if (previewOutputButton) {

        previewOutputButton.addEventListener(
            "click",
            async () => {

                if (!state.outputBlob) {

                    showActionMessage(
                        "There is no output file to preview.",
                        "error"
                    );

                    return;
                }

                try {
                if (previewObjectUrls.length) {
                    previewObjectUrls.forEach(url => URL.revokeObjectURL(url));
                    previewObjectUrls.length = 0;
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

                    previewObjectUrls.push(url);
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

                    previewObjectUrls.push(url);
                    iframe.src = url;

                    iframe.title =
                        "PDF preview";

                    outputPreviewContent.appendChild(
                        iframe
                    );

                } else if (
                    state.outputBlob.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
                    /\.xlsx?$/i.test(state.outputName)
                ) {
                    const wb = XLSX.read(await state.outputBlob.arrayBuffer(), { type: "array" });
                    const wrap = document.createElement("div");
                    wb.SheetNames.forEach(sheetName => {
                        const heading = document.createElement("h3");
                        heading.textContent = sheetName;
                        wrap.appendChild(heading);
                        const table = document.createElement("table");
                        table.style.borderCollapse = "collapse";
                        table.style.width = "100%";
                        XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: "" }).slice(0, 100).forEach(row => {
                            const tr = document.createElement("tr");
                            row.forEach(value => {
                                const td = document.createElement("td");
                                td.textContent = String(value ?? "");
                                td.style.border = "1px solid #ccc";
                                td.style.padding = "6px";
                                tr.appendChild(td);
                            });
                            table.appendChild(tr);
                        });
                        wrap.appendChild(table);
                    });
                    outputPreviewContent.appendChild(wrap);

                } else if (/\.zip$/i.test(state.outputName) || type.includes("application/zip")) {
                    if (!window.JSZip) {
                        throw new Error("JSZip has not loaded, so this ZIP preview cannot be opened.");
                    }

                    const archive = await JSZip.loadAsync(state.outputBlob);
                    const wrap = document.createElement("div");
                    wrap.className = "zip-preview-list";

                    const entries = Object.values(archive.files).filter(entry => !entry.dir);
                    if (!entries.length) {
                        throw new Error("The ZIP archive contains no previewable files.");
                    }

                    for (const entry of entries) {
                        const item = document.createElement("section");
                        item.className = "zip-preview-item";

                        const heading = document.createElement("h3");
                        heading.textContent = entry.name;
                        item.appendChild(heading);

                        const ext = entry.name.split(".").pop().toLowerCase();

                        if (["png", "jpg", "jpeg", "gif", "webp", "bmp"].includes(ext)) {
                            const imageBlob = await entry.async("blob");
                            const imageUrl = URL.createObjectURL(imageBlob);
                            previewObjectUrls.push(imageUrl);

                            const img = document.createElement("img");
                            img.src = imageUrl;
                            img.alt = entry.name;
                            img.loading = "lazy";
                            item.appendChild(img);
                        } else if (ext === "pdf") {
                            const pdfBlob = await entry.async("blob");
                            const pdfUrl = URL.createObjectURL(pdfBlob);
                            previewObjectUrls.push(pdfUrl);

                            const frame = document.createElement("iframe");
                            frame.src = pdfUrl;
                            frame.title = entry.name;
                            item.appendChild(frame);
                        } else if (["txt", "csv", "json", "xml"].includes(ext)) {
                            const textContent = await entry.async("string");
                            const pre = document.createElement("pre");
                            pre.textContent = textContent.slice(0, 50000);
                            item.appendChild(pre);
                        } else {
                            const note = document.createElement("p");
                            note.textContent = "This file is included in the archive but does not have an inline preview.";
                            item.appendChild(note);
                        }

                        wrap.appendChild(item);
                    }

                    outputPreviewContent.appendChild(wrap);

                } else if (/\.(docx|pptx)$/i.test(state.outputName)) {
                    try {
                        const previewFile = new File([state.outputBlob], state.outputName, { type: state.outputBlob.type });
                        const pdfBlob = await officeFileToPdf(previewFile);
                        const url = URL.createObjectURL(pdfBlob);
                        previewObjectUrls.push(url);
                        const iframe = document.createElement("iframe");
                        iframe.src = url;
                        iframe.title = "Office document preview";
                        outputPreviewContent.appendChild(iframe);
                    } catch (error) {
                        showActionMessage("Office preview failed: " + error.message, "error");
                        return;
                    }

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
                } catch (error) {
                    console.error("Output preview error:", error);
                    showActionMessage(
                        "Preview could not be created: " + (error?.message || error),
                        "error"
                    );
                }
            }
        );
    }

    if (closePreviewButton) {

        closePreviewButton.addEventListener(
            "click",
            () => {

                outputPreview.hidden = true;

                outputPreviewContent.innerHTML = "";
                previewObjectUrls.forEach(url => URL.revokeObjectURL(url));
                previewObjectUrls.length = 0;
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

        case "merge-excel": return "XLS, XLSX and CSV files";
        case "merge-word": return "DOC and DOCX files";
        case "merge-ppt": return "PPT and PPTX files";
        case "merge-images": return "JPG, PNG, WebP, GIF and BMP images";
        case "merge-mixed": return "PDF, Word, Excel, PowerPoint and common image files";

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

        case "merge-excel": return /\.(xls|xlsx|csv)$/i.test(name);
        case "merge-word": return /\.(doc|docx)$/i.test(name);
        case "merge-ppt": return /\.(ppt|pptx)$/i.test(name);
        case "merge-images":
            return type.startsWith("image/") || /\.(jpg|jpeg|png|webp|gif|bmp)$/i.test(name);
        case "merge-mixed":
            return /\.(pdf|doc|docx|xls|xlsx|csv|ppt|pptx|jpg|jpeg|png|webp|gif|bmp)$/i.test(name);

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

             html =
                renderWordPdfOptions();
            break;

        case "ppt-pdf":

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

            break;

        case "merge-pdf":
            html = renderMergePdfOptions();
            break;

        case "merge-excel":
            html = renderMergeExcelOptions();
            break;
        case "merge-word":
            html = renderMergeOfficeOptions("Word");
            break;
        case "merge-ppt":
            html = renderMergeOfficeOptions("PowerPoint");
            break;
        case "merge-images":
            html = renderMergeImagesOptions();
            break;
        case "merge-mixed":
            html = renderMergeMixedOptions();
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

            case "merge-excel": await mergeExcelFiles(); break;
            case "merge-word": await mergeOfficeNative("word"); break;
            case "merge-ppt": await mergeOfficeNative("powerpoint"); break;
            case "merge-images": await mergeImagesLayout(); break;
            case "merge-mixed": await mergeMixedFiles(); break;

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
   ADD SINGLE IMAGE TO PDF PAGE
========================================================= */

function addSingleImageToPdfPage(
    pdf,
    processedImage,
    options = {}
) {

    if (!pdf) {
        throw new Error(
            "PDF document is missing."
        );
    }

    if (!processedImage) {
        throw new Error(
            "Image data is missing."
        );
    }

    /*
     * Extract the image source.
     *
     * Expected source is normally a Base64
     * data URL returned by processImage().
     */
    const imageData =
        processedImage.dataUrl ||
        processedImage.dataURL ||
        processedImage.imageData ||
        processedImage.src ||
        processedImage.url ||
        processedImage.base64 ||
        processedImage.data;

    if (
        typeof imageData !== "string" ||
        imageData.length === 0
    ) {
        throw new Error(
            "Processed image does not contain a valid image data URL."
        );
    }

    /*
     * Determine image format.
     */
    let imageFormat = "JPEG";

    if (
        imageData.startsWith("data:image/png")
    ) {
        imageFormat = "PNG";

    } else if (
        imageData.startsWith("data:image/jpeg") ||
        imageData.startsWith("data:image/jpg")
    ) {
        imageFormat = "JPEG";

    } else if (
        imageData.startsWith("data:image/webp")
    ) {
        imageFormat = "WEBP";

    } else if (
        processedImage.format
    ) {
        imageFormat =
            String(processedImage.format).toUpperCase();
    }

    /*
     * Get PDF page dimensions.
     */
    const pageWidth =
        pdf.internal.pageSize.getWidth();

    const pageHeight =
        pdf.internal.pageSize.getHeight();

    /*
     * Page margins.
     *
     * Default: 10 mm.
     */
    const marginValue =
        Number(options.margin ?? options.pageMargin ?? 10);

    const margin =
        Number.isFinite(marginValue)
            ? Math.max(0, marginValue)
            : 10;

    const availableWidth =
        pageWidth - margin * 2;

    const availableHeight =
        pageHeight - margin * 2;

    if (
        availableWidth <= 0 ||
        availableHeight <= 0
    ) {
        throw new Error(
            "Image margins are larger than the PDF page."
        );
    }

    /*
     * Get actual image dimensions.
     */
    const imageProperties =
        pdf.getImageProperties(imageData);

    const imageWidth =
        Number(imageProperties.width);

    const imageHeight =
        Number(imageProperties.height);

    if (
        !imageWidth ||
        !imageHeight
    ) {
        throw new Error(
            "Unable to determine image dimensions."
        );
    }

    /*
     * Preserve aspect ratio.
     *
     * The complete image fits inside the page.
     * No cropping or stretching.
     */
    const scale =
        Math.min(
            availableWidth / imageWidth,
            availableHeight / imageHeight
        );

    const finalWidth =
        imageWidth * scale;

    const finalHeight =
        imageHeight * scale;

    /*
     * Center image horizontally and vertically.
     */
    const x =
        (pageWidth - finalWidth) / 2;

    const y =
        (pageHeight - finalHeight) / 2;

    /*
     * Add image to PDF.
     */
    pdf.addImage(
        imageData,
        imageFormat,
        x,
        y,
        finalWidth,
        finalHeight,
        undefined,
        "FAST"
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

// async function optimizeImages() {

//     if (state.files.length === 0) {

//         throw new Error(
//             "Please select at least one image."
//         );
//     }

//     const options =
//         getImageOptions();

//     const zip =
//         new JSZip();

//     for (
//         let i = 0;
//         i < state.files.length;
//         i++
//     ) {

//         setStatus(
//             `Optimizing image ${i + 1} of ${state.files.length}...`,
//             "info"
//         );

//         const images =
//             getImagesForImageOperation();

//         for (const file of images) {

//             const result =
//                 await processImage(
//                     file,
//                     options
//                 );

//         }

//         const extension =
//             options.format === "png"
//                 ? "png"
//                 : options.format === "webp"
//                     ? "webp"
//                     : "jpg";

//         const baseName =
//             removeExtension(
//                 state.files[i].name
//             );

//         const blob =
//             dataUrlToBlob(
//                 result.dataUrl
//             );

//         zip.file(
//             `${baseName}-optimized.${extension}`,
//             blob
//         );
//     }

//     const zipBlob =
//         await zip.generateAsync({
//             type: "blob"
//         });

//     setOutput(
//         zipBlob,
//         "optimized-images.zip",
//         `Optimized ${state.files.length} image${state.files.length === 1 ? "" : "s"}.`
//     );
// }


async function optimizeImages() {

    if (state.files.length === 0) {
        throw new Error(
            "Please select at least one image."
        );
    }

    const options = getImageOptions();

    const zip = new JSZip();

    // Get images once, before processing.
    const images = getImagesForImageOperation();

    if (!images || images.length === 0) {
        throw new Error("No valid images found.");
    }

    const extension =
        options.format === "png"
            ? "png"
            : options.format === "webp"
                ? "webp"
                : "jpg";

    // Process every image separately.
    for (let i = 0; i < images.length; i++) {

        const file = images[i];

        setStatus(
            `Optimizing image ${i + 1} of ${images.length}...`,
            "info"
        );

        const result = await processImage(
            file,
            options
        );

        if (!result || !result.dataUrl) {
            throw new Error(
                `Failed to process image: ${file.name}`
            );
        }

        const blob = dataUrlToBlob(
            result.dataUrl
        );

        const baseName = removeExtension(
            file.name
        );

        zip.file(
            `${baseName}-optimized.${extension}`,
            blob
        );
    }

    // Generate ZIP after all images are processed.
    const zipBlob = await zip.generateAsync({
        type: "blob"
    });

    setOutput(
        zipBlob,
        "optimized-images.zip",
        `Optimized ${images.length} image${images.length === 1 ? "" : "s"}.`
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

// async function officeFileToPdf(file) {

//     const formData =
//         new FormData();

//     formData.append(
//         "file",
//         file
//     );

//     const response =
//         await fetch(
//             "api/office-to-pdf.php",
//             {
//                 method: "POST",
//                 body: formData
//             }
//         );

//     if (!response.ok) {

//         throw new Error(
//             `Office conversion server returned HTTP ${response.status}.`
//         );
//     }

//     const contentType =
//         response.headers.get(
//             "content-type"
//         ) || "";

//     if (
//         contentType.includes(
//             "application/json"
//         )
//     ) {

//         const data =
//             await response.json();

//         throw new Error(
//             data.error ||
//             "Office conversion failed."
//         );
//     }

//     const blob =
//         await response.blob();

//     if (blob.size === 0) {
//         showActionMessage(
//             error.message || "Conversion failed.",
//             "error"
//         );
//         throw new Error(
//             "Office conversion returned an empty PDF."
//         );
//     }

//     return blob;
// }


async function officeFileToPdf(file) {

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
        appEndpoint("api/office-to-pdf.php"),
        {
            method: "POST",
            body: formData,
            headers: { "Accept": "application/pdf, application/json" }
        }
    );

    const contentType =
        response.headers.get("content-type") || "";

    if (!response.ok) {

        const errorText = await response.text();

        let message = errorText;

        try {
            const data = JSON.parse(errorText);

            message =
                data.error ||
                data.message ||
                errorText;

        } catch (_) {}

        throw new Error(
            message ||
            `Office conversion failed. HTTP ${response.status}`
        );
    }

    if (!contentType.includes("application/pdf")) {

        const responseText = await response.text();

        throw new Error(
            "Unexpected conversion response: " +
            responseText.substring(0, 300)
        );
    }

    const blob = await response.blob();

    if (!blob || blob.size < 5) {
        throw new Error("Office conversion returned an empty PDF.");
    }

    const pdfSignature = await blob.slice(0, 5).text();
    if (pdfSignature !== "%PDF-") {
        throw new Error("The Office preview endpoint did not return a valid PDF.");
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

// async function convertPdfToWord() {

//     const file =
//         requireSingleFile("PDF");

//     await waitForPdfJs();

//     const docxLib =
//         getDocxLibrary();

//     if (!docxLib) {
//         throw new Error(
//             "DOCX library is not loaded."
//         );
//     }

//     const {
//         Document,
//         Packer
//     } = docxLib;

//     if (
//         !Document ||
//         !Packer
//     ) {
//         throw new Error(
//             "The DOCX library is missing Document or Packer."
//         );
//     }

//     const pdf =
//         await loadPdf(file);

//     const pageRange =
//         parsePageRange(
//             document.getElementById(
//                 "optPdfWordPages"
//             )?.value,
//             pdf.numPages
//         );

//     if (!pageRange.length) {
//         throw new Error(
//             "No PDF pages selected."
//         );
//     }

//     const sections = [];

//     for (
//         let index = 0;
//         index < pageRange.length;
//         index++
//     ) {

//         const pageNumber =
//             pageRange[index];

//         setStatus(
//             `Reconstructing PDF page ${index + 1} of ${pageRange.length}...`
//         );

//       const pdfPage =
//     await pdf.getPage(pageNumber);

// /*
//  * Create the page model.
//  */
// const pageModel =
//     await buildEditablePdfPageModel(
//         pdfPage,
//         pageNumber
//     );

//    console.log("PDF WORD STEP 1", {
//     page: pageNumber,
//     items: pageModel.items?.length,
//     lines: pageModel.lines?.length,
//     boxes: pageModel.boxes?.length,
//     sectionBars: pageModel.sectionBars?.length
// });

//         const children =
//             buildEditableWordPage(
//                 pageModel,
//                 docxLib
//             );

//             console.log("PDF WORD STEP 2", {
//     page: pageNumber,
//     children: children?.length
// });

//  console.log(
//     "WORD DOCUMENT SECTIONS",
//     {
//         sections:
//             sections?.length,

//         children:
//             children?.length
//     }
// );

// const sectionProperties = {
//     page: {
//         size: {
//             width: pointsToTwips(pageModel.width),
//             height: pointsToTwips(pageModel.height)
//         },

//         margin: {
//             top: pointsToTwips(18),
//             right: pointsToTwips(18),
//             bottom: pointsToTwips(18),
//             left: pointsToTwips(18),

//             header: 0,
//             footer: 0,
//             gutter: 0
//         }
//     }
// };

// if (index > 0) {
//     sectionProperties.type =
//         docxLib.SectionType?.NEXT_PAGE;
// }

// sections.push({
//     properties: sectionProperties,
//     children
// });

//     }

//     setStatus(
//         "Creating editable Word document..."
//     );

//     const wordDocument =
//         new Document({
//             sections
//         });

//     const blob =
//         await Packer.toBlob(
//             wordDocument
//         );

//     if (
//         !blob ||
//         !blob.size
//     ) {
//         throw new Error(
//             "Word document generation failed."
//         );
//     }

//     const outputName =
//         `${removeExtension(file.name)}.docx`;

//     setOutput(
//         blob,
//         outputName,
//         "PDF converted to an editable Word document while preserving the original text formatting and page layout."
//     );

//     setStatus(
//         "PDF → Word conversion completed."
//     );

// }
// async function stripLeadingCrlf(blob) {
//     const bytes = new Uint8Array(await blob.arrayBuffer());

//     let start = 0;

//     while (
//         start + 1 < bytes.length &&
//         bytes[start] === 0x0D &&
//         bytes[start + 1] === 0x0A
//     ) {
//         start += 2;
//     }

//     return new Blob(
//         [bytes.slice(start)],
//         { type: blob.type }
//     );
// }
/* =========================================================
   PDF → WORD USING ASPOSE CLOUD PHP API
========================================================= */

async function convertPdfToWord() {

    /*
     * Get the selected PDF from your existing
     * converter state.
     */
    const file = requireSingleFile("PDF");

    if (
        !file ||
        !file.name.toLowerCase().endsWith(".pdf")
    ) {
        throw new Error("Please select a valid PDF file.");
    }

    /*
     * Prepare the PDF upload.
     */
    const formData = new FormData();

    formData.append("pdf", file);

    try {

        setStatus(
            "Uploading PDF to Aspose for Word conversion...",
            "info"
        );

        /*
         * Your PHP endpoint.
         *
         * Since your PHP server starts from:
         * D:\TextToolkit\file convertor
         *
         * the endpoint is:
         * http://localhost:8000/pdfapi/convert.php
         */
        // const response = await fetch(
        //     appEndpoint("pdfapi/convert.php"),
        //     {
        //         method: "POST",
        //         body: formData,
        //         headers: { "Accept": "application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/json" }
        //     }
        // );

            const endpoint = new URL(
        "pdfapi/convert.php",
        window.location.href
    );

    console.log("PDF-to-Word endpoint:", endpoint.href);

    const response = await fetch(endpoint.href, {
        method: "POST",
        body: formData,
        headers: {
            "Accept": "application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/json"
        }
    });
        console.log("PDF-to-Word HTTP status:", response.status);

console.log(
    "PDF-to-Word Content-Type:",
    response.headers.get("content-type")
);

console.log(
    "PDF-to-Word Content-Disposition:",
    response.headers.get("content-disposition")
);

console.log(
    "PDF-to-Word Content-Length:",
    response.headers.get("content-length")
);

        /*
         * Check whether PHP returned an error.
         */
        const contentType =
            response.headers.get("content-type") || "";

        if (
            contentType.includes("application/json")
        ) {

            const result = await response.json();

            throw new Error(
                result.message ||
                result.error ||
                "Aspose PDF conversion failed."
            );
        }

        if (!response.ok) {
            throw new Error(await responseErrorMessage(response));
        }

        if (
            contentType.toLowerCase().includes("application/json") ||
            contentType.toLowerCase().includes("text/html")
        ) {
            throw new Error(await responseErrorMessage(response));
        }

        /*
         * Receive and validate the converted DOCX before exposing it
         * to the download/preview controls.
         */
      let blob = await response.blob();
      const diagnosticBytes = new Uint8Array(
    await blob.slice(0, 16).arrayBuffer()
);

console.log(
    "DOCX FIRST 16 BYTES:",
    Array.from(diagnosticBytes)
        .map(b => b.toString(16).padStart(2, "0"))
        .join(" ")
);

console.log("DOCX SIZE:", blob.size);

// blob = await stripLeadingCrlf(blob);

await validateOfficeBlob(blob, "word");

        console.log("DOCX response diagnostics:", {
    size: blob.size,
    type: blob.type,
    firstBytes: Array.from(
        new Uint8Array(
            await blob.slice(0, 8).arrayBuffer()
        )
    ).map(b => b.toString(16).padStart(2, "0")).join(" ")
});
       // await validateOfficeBlob(blob, "word");

        /*
         * Generate output filename.
         */
        const outputName =
            removeExtension(file.name) + ".docx";

        /*
         * Store the converted document in your
         * existing output management system.
         */
        setOutput(
            blob,
            outputName,
            ""
        );

        setStatus(
            "PDF successfully converted to Word.",
            "success"
        );

        showActionMessage(
            "PDF successfully converted to Word.",
            "success"
        );

    }
    catch (error) {

        console.error(
            "Aspose PDF-to-Word error:",
            error
        );

        throw error;
    }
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
//         requireSingleFile("PDF");

//     await waitForPdfJs();

//     const PptxLibrary =
//         getPptxLibrary();

//     if (!PptxLibrary) {
//         throw new Error(
//             "PowerPoint library is not loaded."
//         );
//     }

//     const pdf =
//         await loadPdf(file);

//     const pageRange =
//         parsePageRange(
//             document.getElementById(
//                 "optPdfPptPages"
//             )?.value,
//             pdf.numPages
//         );

//     const pptx =
//         new PptxLibrary();

//     pptx.layout =
//         "LAYOUT_WIDE";

//     /*
//      * 16:9 widescreen slide.
//      */
//     const slideWidth = 13.333;
//     const slideHeight = 7.5;

//     for (
//         let i = 0;
//         i < pageRange.length;
//         i++
//     ) {
//         const pageNumber =
//             pageRange[i];

//         setStatus(
//             `Converting PDF page ${
//                 i + 1
//             } of ${
//                 pageRange.length
//             }...`
//         );

//         const page =
//             await pdf.getPage(
//                 pageNumber
//             );

//         /*
//          * Higher scale = better visual
//          * quality while preserving layout.
//          */
//         const scale = 2.5;

//         const viewport =
//             page.getViewport({
//                 scale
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
//             canvas.getContext("2d", {
//                 alpha: false
//             });

//         context.fillStyle =
//             "#FFFFFF";

//         context.fillRect(
//             0,
//             0,
//             canvas.width,
//             canvas.height
//         );

//         await page.render({
//             canvasContext: context,
//             viewport
//         }).promise;

//         const imageData =
//             canvas.toDataURL(
//                 "image/jpeg",
//                 0.95
//             );

//         const slide =
//             pptx.addSlide();

//         slide.background = {
//             color: "FFFFFF"
//         };

//         /*
//          * Fit the complete rendered PDF page
//          * into the PPT slide without stretching.
//          */
//         const imageRatio =
//             canvas.width /
//             canvas.height;

//         const slideRatio =
//             slideWidth /
//             slideHeight;

//         let x = 0;
//         let y = 0;
//         let w = slideWidth;
//         let h = slideHeight;

//         if (imageRatio > slideRatio) {
//             w = slideWidth;
//             h =
//                 slideWidth /
//                 imageRatio;

//             y =
//                 (slideHeight - h) /
//                 2;

//         } else {
//             h = slideHeight;
//             w =
//                 slideHeight *
//                 imageRatio;

//             x =
//                 (slideWidth - w) /
//                 2;
//         }

//         slide.addImage({
//             data: imageData,
//             x,
//             y,
//             w,
//             h
//         });
//     }

//     const blob =
//         await pptx.write({
//             outputType: "blob"
//         });

//     const outputName =
//         `${removeExtension(
//             file.name
//         )}.pptx`;

//     setOutput(
//         blob,
//         outputName,
//         "PDF converted to PowerPoint with the original page layout preserved."
//     );

//     setStatus(
//         "PDF → PowerPoint conversion completed."
//     );
// }

/* =========================================================
   PDF → POWERPOINT USING ASPOSE SLIDES CLOUD
========================================================= */

async function convertPdfToPpt() {

    const file = requireSingleFile("PDF");

    if (!file || !file.name.toLowerCase().endsWith(".pdf")) {
        throw new Error("Please select a valid PDF file.");
    }

    const formData = new FormData();
    formData.append("pdf", file, file.name);

    try {
        setStatus("Uploading PDF for PowerPoint conversion...", "info");

        /*
         * Resolve the endpoint relative to the current application folder.
         *
         * Example:
         * Page:     http://localhost:8000/file%20convertor/index2.html
         * Endpoint: http://localhost:8000/file%20convertor/pdfapi/convert-ppt.php
         *
         * Do NOT start this URL with "/" because that would point to:
         * http://localhost:8000/pdfapi/convert-ppt.php
         */
        const endpoint = new URL(
            appEndpoint("pdfapi/convert-ppt.php")
        );

        console.log("PDF-to-PPTX endpoint:", endpoint.href);

        const response = await fetch(endpoint.href, {
            method: "POST",
            body: formData,
            headers: {
                "Accept": "application/vnd.openxmlformats-officedocument.presentationml.presentation, application/json"
            }
        });

        const contentType = (
            response.headers.get("content-type") || ""
        ).toLowerCase();

        // Read backend error responses before attempting to treat them as PPTX.
        if (!response.ok || contentType.includes("application/json") ||
            contentType.includes("text/html") || contentType.includes("text/plain")) {

            const responseText = await response.text();
            let message = responseText;

            try {
                const data = JSON.parse(responseText);
                message = data.message || data.error || responseText;
            } catch (e) {
                // Keep the original text for diagnostics.
            }

            if (contentType.includes("text/html")) {
                const preview = responseText
                    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
                    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
                    .replace(/<[^>]+>/g, " ")
                    .replace(/\s+/g, " ")
                    .trim()
                    .slice(0, 350);

                throw new Error(
                    "The conversion URL returned HTML instead of a PPTX. " +
                    "Requested: " + endpoint.href +
                    ". Response preview: " + (preview || "No response text")
                );
            }

            throw new Error(
                message || `Conversion server returned HTTP ${response.status}.`
            );
        }

        const blob = await response.blob();

        if (!blob || blob.size < 100) {
            throw new Error("The server returned an empty or incomplete PowerPoint file.");
        }

        // A PPTX is a ZIP package and must begin with the ZIP signature "PK".
        const signatureBuffer = await blob.slice(0, 4).arrayBuffer();
        const signature = new Uint8Array(signatureBuffer);

        const isZip =
            signature.length >= 4 &&
            signature[0] === 0x50 &&
            signature[1] === 0x4B &&
            (
                (signature[2] === 0x03 && signature[3] === 0x04) ||
                (signature[2] === 0x05 && signature[3] === 0x06) ||
                (signature[2] === 0x07 && signature[3] === 0x08)
            );

        if (!isZip) {
            const textPreview = await blob.slice(0, 500).text();
            throw new Error(
                "The server response is not a valid PPTX ZIP file. " +
                "Content-Type: " + (contentType || "not provided") +
                ". Response starts with: " +
                textPreview.replace(/\s+/g, " ").slice(0, 250)
            );
        }

        await validateOfficeBlob(blob, "powerpoint");

        const outputName = removeExtension(file.name) + ".pptx";

        setOutput(
            blob,
            outputName,
            "PDF converted to a PowerPoint presentation."
        );

        setStatus("PDF successfully converted to PowerPoint.", "success");

        showActionMessage(
            "PDF successfully converted to PowerPoint.",
            "success"
        );

    } catch (error) {
        console.error("PDF-to-PowerPoint error:", error);
        throw error;
    }
}

/* =========================================================
   MULTI-FORMAT MERGING — SINGLE-FILE IMPLEMENTATION
========================================================= */

function renderMergeExcelOptions() {
    return `
        <div class="options-grid">
            <div class="option-group full-width">
                <h3 class="option-title">Excel merge mode</h3>
                <div class="option-field">
                    <label for="mergeExcelMode">How should workbooks be combined?</label>
                    <select id="mergeExcelMode">
                        <option value="sheets">Keep every source sheet as a separate sheet</option>
                        <option value="append">Append rows into one worksheet</option>
                    </select>
                </div>
                <label class="checkbox-option">
                    <input type="checkbox" id="mergeExcelSourceColumn">
                    Add source filename as a column (append mode)
                </label>
                <p class="option-help">Files are processed in the order shown in Selected Files. SheetJS community edition preserves cell values and formulas where supported, but not every advanced Excel feature or style.</p>
            </div>
        </div>`;
}

function renderMergeOfficeOptions(kind) {
    return `
        <div class="options-grid">
            <div class="option-group full-width">
                <h3 class="option-title">${kind} merge</h3>
                <p class="option-help">Files are combined in Selected Files order. Native merging preserves editable Office content using the Aspose server endpoint.</p>
                <label class="checkbox-option">
                    <input type="checkbox" id="mergeOfficePageBreak" checked>
                    Start each Word document on a new page
                </label>
                <p class="option-help">${kind === "Word" ? "Output: one editable DOCX document." : "Output: one editable PPTX presentation."}</p>
            </div>
        </div>`;
}

function renderMergeImagesOptions() {
    return `
        <div class="options-grid">
            <div class="option-group">
                <label for="mergeImageLayout">Image layout</label>
                <select id="mergeImageLayout">
                    <option value="page">One image per page</option>
                    <option value="horizontal">2 images side by side</option>
                    <option value="vertical">2 images stacked</option>
                    <option value="grid-2x2">2 × 2 grid (4 images)</option>
                    <option value="triangle">3 images triangular</option>
                    <option value="grid-3x3">3 × 3 grid (9 images)</option>
                </select>
            </div>
            <div class="option-group">
                <label for="mergeImagesPerPage">Images per page</label>
                <select id="mergeImagesPerPage">
                    <option value="1">1</option><option value="2">2</option>
                    <option value="3">3</option><option value="4" selected>4</option>
                    <option value="6">6</option><option value="9">9</option>
                </select>
            </div>
            <div class="option-group">
                <label for="mergeImageFit">Image fitting</label>
                <select id="mergeImageFit">
                    <option value="contain">Fit / preserve aspect ratio</option>
                    <option value="cover">Fill cell / crop</option>
                </select>
            </div>
            <div class="option-group">
                <label for="mergeImageMargin">Page margin (mm)</label>
                <input id="mergeImageMargin" type="number" min="0" max="40" value="10">
            </div>
        </div>`;
}

function renderMergeMixedOptions() {
    return `
        <div class="options-grid">
            <div class="option-group full-width">
                <h3 class="option-title">Mixed file merge</h3>
                <p class="option-help">Files are appended in Selected Files order. Word and PowerPoint files are converted through your existing Aspose endpoint; Excel sheets are rendered into PDF pages; images become PDF pages.</p>
                <div class="option-row">
                    <div class="option-field">
                        <label for="mixedPageSize">PDF page size</label>
                        <select id="mixedPageSize">
                            <option value="a4">A4</option>
                            <option value="letter">Letter</option>
                            <option value="a3">A3</option>
                        </select>
                    </div>
                    <div class="option-field">
                        <label for="mixedImageMode">Image handling</label>
                        <select id="mixedImageMode">
                            <option value="page">Add each image as a full page</option>
                            <option value="overlay">Overlay image on target page</option>
                        </select>
                    </div>
                </div>
                <div class="option-row">
                    <div class="option-field">
                        <label for="mixedTargetPage">Overlay target page (1-based)</label>
                        <input id="mixedTargetPage" type="number" min="1" value="1">
                    </div>
                    <div class="option-field">
                        <label for="mixedImagePosition">Overlay position</label>
                        <select id="mixedImagePosition">
                            <option value="right">Right</option>
                            <option value="left">Left</option>
                            <option value="top">Top</option>
                            <option value="bottom">Bottom</option>
                            <option value="center">Center</option>
                        </select>
                    </div>
                    <div class="option-field">
                        <label for="mixedOverlayWidth">Image width (mm)</label>
                        <input id="mixedOverlayWidth" type="number" min="10" max="250" value="55">
                    </div>
                </div>
                <p class="option-help">Overlay mode applies to image files. Other files are appended as pages. Preview the final PDF before downloading.</p>
            </div>
        </div>`;
}

async function mergeExcelFiles() {
    if (state.files.length < 2) throw new Error("Select at least two Excel or CSV files.");
    if (!window.XLSX) throw new Error("SheetJS has not loaded.");

    const mode = document.getElementById("mergeExcelMode")?.value || "sheets";
    const addSource = !!document.getElementById("mergeExcelSourceColumn")?.checked;
    const output = XLSX.utils.book_new();

    if (mode === "sheets") {
        for (const file of state.files) {
            const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
            for (const originalName of wb.SheetNames) {
                let name = `${removeExtension(file.name)}_${originalName}`.replace(/[\\/?*[\]:]/g, "_").slice(0, 31);
                let unique = name, n = 2;
                while (output.SheetNames.includes(unique)) {
                    const suffix = `_${n++}`;
                    unique = name.slice(0, 31 - suffix.length) + suffix;
                }
                const ws = wb.Sheets[originalName];
                XLSX.utils.book_append_sheet(output, ws, unique || `Sheet${output.SheetNames.length + 1}`);
            }
        }
    } else {
        let combined = [];
        let header = null;
        for (const file of state.files) {
            const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
            for (const sheetName of wb.SheetNames) {
                const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: "" });
                if (!rows.length) continue;
                if (!header) {
                    header = [...rows[0]];
                    if (addSource) header.push("Source file");
                    combined.push(header);
                }
                const start = 1; // Treat the first row of each sheet as its column header.
                for (const row of rows.slice(start)) {
                    const normalized = [...row];
                    while (normalized.length < header.length - (addSource ? 1 : 0)) normalized.push("");
                    if (addSource) normalized.push(file.name);
                    combined.push(normalized);
                }
            }
        }
        if (!combined.length) throw new Error("No worksheet data was found.");
        XLSX.utils.book_append_sheet(output, XLSX.utils.aoa_to_sheet(combined), "Combined");
    }

    const array = XLSX.write(output, { bookType: "xlsx", type: "array" });
    setOutput(new Blob([array], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
        "merged-workbooks.xlsx", `Merged ${state.files.length} Excel files.`);
}


async function mergeOfficeNative(kind) {

    if (state.files.length < 2) {
        throw new Error(
            `Select at least two ${kind === "word" ? "Word" : "PowerPoint"} files.`
        );
    }

    // Prepare the request
    const formData = new FormData();

    // Use the existing function parameter: kind
    formData.append("kind", kind);

    // Preserve the selected file order
    formData.append(
        "page_break_between_documents",
        document.getElementById("mergeOfficePageBreak")?.checked ? "1" : "0"
    );

    state.files.forEach(file => {
        formData.append("files[]", file, file.name);
    });

    setStatus(
        `Merging ${state.files.length} ${kind} files on the server...`,
        "info"
    );

    // Send files to PHP
    const response = await fetch(
        appEndpoint("api/merge-office.php"),
        {
            method: "POST",
            body: formData,
            headers: { "Accept": "application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/json" }
        }
    );

    const responseType = (response.headers.get("content-type") || "").toLowerCase();

    // Do not treat an HTML fallback page or JSON error as an Office file.
    if (!response.ok || responseType.includes("application/json") || responseType.includes("text/html")) {
        throw new Error(await responseErrorMessage(response));
    }

    // Read and validate the merged Office package before setting it as output.
    const blob = await response.blob();
    await validateOfficeBlob(blob, kind);

    // Set output format
    const extension = kind === "word" ? "docx" : "pptx";

    const mime = kind === "word"
        ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        : "application/vnd.openxmlformats-officedocument.presentationml.presentation";

    setOutput(
        new Blob([blob], { type: mime }),
        `merged-${kind}.${extension}`,
        `Merged ${state.files.length} ${kind} files in the selected order.`
    );
}


async function loadImageAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
        reader.readAsDataURL(file);
    });
}

function getMergeImageCells(layout, count, pageW, pageH, margin) {
    const w = pageW - margin * 2, h = pageH - margin * 2;
    if (layout === "horizontal") return [
        { x: margin, y: margin, w: w / 2, h }, { x: margin + w / 2, y: margin, w: w / 2, h }
    ];
    if (layout === "vertical") return [
        { x: margin, y: margin, w, h: h / 2 }, { x: margin, y: margin + h / 2, w, h: h / 2 }
    ];
    if (layout === "triangle") return [
        { x: margin + w / 4, y: margin, w: w / 2, h: h / 2 },
        { x: margin, y: margin + h / 2, w: w / 2, h: h / 2 },
        { x: margin + w / 2, y: margin + h / 2, w: w / 2, h: h / 2 }
    ];
    const cols = layout === "grid-3x3" ? 3 : 2;
    const rows = Math.ceil(count / cols);
    return Array.from({ length: count }, (_, i) => ({
        x: margin + (i % cols) * (w / cols),
        y: margin + Math.floor(i / cols) * (h / rows),
        w: w / cols, h: h / rows
    }));
}

async function mergeImagesLayout() {
    if (state.files.length < 2) throw new Error("Select at least two images.");
    if (!window.jspdf?.jsPDF) throw new Error("jsPDF has not loaded.");

    const layout = document.getElementById("mergeImageLayout")?.value || "grid-2x2";
    const selectedPerPage = Number(document.getElementById("mergeImagesPerPage")?.value || 4);
    const perPage = layout === "page" ? 1 :
        layout === "horizontal" || layout === "vertical" ? 2 :
        layout === "triangle" ? 3 :
        layout === "grid-2x2" ? 4 :
        layout === "grid-3x3" ? 9 : selectedPerPage;
    const margin = Math.max(0, Number(document.getElementById("mergeImageMargin")?.value || 10));
    const fit = document.getElementById("mergeImageFit")?.value || "contain";
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageW = pdf.internal.pageSize.getWidth(), pageH = pdf.internal.pageSize.getHeight();

    for (let start = 0; start < state.files.length; start += perPage) {
        if (start > 0) pdf.addPage();
        const group = state.files.slice(start, start + perPage);
        const cells = getMergeImageCells(layout, group.length, pageW, pageH, margin);
        for (let i = 0; i < group.length; i++) {
            const data = await loadImageAsDataUrl(group[i]);
            const props = pdf.getImageProperties(data);
            const cell = cells[i] || cells[cells.length - 1];
            const scale = fit === "cover"
                ? Math.max(cell.w / props.width, cell.h / props.height)
                : Math.min(cell.w / props.width, cell.h / props.height);
            const iw = props.width * scale, ih = props.height * scale;
            const x = cell.x + (cell.w - iw) / 2, y = cell.y + (cell.h - ih) / 2;
            pdf.addImage(data, props.fileType || "JPEG", x, y, iw, ih, undefined, "FAST");
        }
    }
    setOutput(pdf.output("blob"), "merged-images.pdf",
        `Combined ${state.files.length} images using ${layout} layout.`);
}

async function excelFileToPdf(file, pageSize = "a4") {
    if (!window.XLSX || !window.jspdf?.jsPDF) throw new Error("Excel/PDF libraries are not loaded.");
    const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: pageSize });
    let firstPage = true;
    for (const sheetName of wb.SheetNames) {
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: "" });
        if (!firstPage) pdf.addPage();
        firstPage = false;
        pdf.setFontSize(14);
        pdf.text(String(sheetName).slice(0, 80), 10, 12);
        const maxRowsPerPage = 32, colCount = Math.max(1, ...rows.map(r => r.length));
        const usableW = pdf.internal.pageSize.getWidth() - 20;
        const colW = usableW / Math.min(colCount, 10);
        let y = 20;
        for (let r = 0; r < rows.length; r++) {
            if (r > 0 && r % maxRowsPerPage === 0) { pdf.addPage(); y = 12; }
            const row = rows[r];
            for (let c = 0; c < Math.min(row.length, 10); c++) {
                const value = String(row[c] ?? "").replace(/\s+/g, " ").slice(0, 28);
                pdf.setFontSize(r === 0 ? 8 : 7);
                pdf.text(value, 10 + c * colW, y, { maxWidth: colW - 2 });
            }
            y += 7;
        }
    }
    return pdf.output("blob");
}

async function imageFileToPdf(file, pageSize = "a4") {
    const { jsPDF } = window.jspdf;
    const data = await loadImageAsDataUrl(file);
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: pageSize });
    const props = pdf.getImageProperties(data);
    const pw = pdf.internal.pageSize.getWidth(), ph = pdf.internal.pageSize.getHeight();
    const scale = Math.min((pw - 20) / props.width, (ph - 20) / props.height);
    const w = props.width * scale, h = props.height * scale;
    pdf.addImage(data, props.fileType || "JPEG", (pw - w) / 2, (ph - h) / 2, w, h, undefined, "FAST");
    return pdf.output("blob");
}

// async function mergeMixedFiles() {
//     if (state.files.length < 2) throw new Error("Select at least two files to merge.");
//     if (!window.PDFLib) throw new Error("pdf-lib has not loaded.");

//     const pageSize = document.getElementById("mixedPageSize")?.value || "a4";
//     const imageMode = document.getElementById("mixedImageMode")?.value || "page";
//     const targetPage = Math.max(1, Number(document.getElementById("mixedTargetPage")?.value || 1));
//     const position = document.getElementById("mixedImagePosition")?.value || "right";
//     const overlayWidth = Math.max(10, Number(document.getElementById("mixedOverlayWidth")?.value || 55));
//     const pdfParts = [], overlays = [];

//     for (let i = 0; i < state.files.length; i++) {
//         const file = state.files[i], ext = file.name.split(".").pop().toLowerCase();
//         setStatus(`Preparing ${i + 1} of ${state.files.length}: ${file.name}`, "info");
//         if (ext === "pdf") {
//             pdfParts.push({ blob: file, name: file.name });
//         } else if (["jpg","jpeg","png","webp","gif","bmp"].includes(ext)) {
//             if (imageMode === "overlay") overlays.push(file);
//             else pdfParts.push({ blob: await imageFileToPdf(file, pageSize), name: file.name });
//         } else if (["xls","xlsx","csv"].includes(ext)) {
//             pdfParts.push({ blob: await excelFileToPdf(file, pageSize), name: file.name });
//         } else if (["doc","docx","ppt","pptx"].includes(ext)) {
//             pdfParts.push({ blob: await officeFileToPdf(file), name: file.name });
//         } else {
//             throw new Error(`Unsupported file type: ${file.name}`);
//         }
//     }

//     if (!pdfParts.length && overlays.length) throw new Error("Add at least one PDF or document to receive the image overlay.");
//     const merged = await mergePdfBlobs(pdfParts.map(p => p.blob));

//     if (overlays.length) {
//         const { PDFDocument, rgb } = window.PDFLib;
//         const doc = await PDFDocument.load(await merged.arrayBuffer());
//         if (targetPage > doc.getPageCount()) throw new Error(`Overlay page ${targetPage} does not exist. The merged PDF has ${doc.getPageCount()} pages.`);
//         const page = doc.getPage(targetPage - 1);
//         const { width, height } = page.getSize();
//         for (const imageFile of overlays) {
//             const bytes = await imageFile.arrayBuffer();
//             let embedded;
//             if (/\.png$/i.test(imageFile.name)) embedded = await doc.embedPng(bytes);
//             else if (/\.jpe?g$/i.test(imageFile.name)) embedded = await doc.embedJpg(bytes);
//             else {
//                 const data = await loadImageAsDataUrl(imageFile);
//                 const canvas = document.createElement("canvas"), img = new Image();
//                 await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = data; });
//                 canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
//                 canvas.getContext("2d").drawImage(img, 0, 0);
//                 const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
//                 embedded = await doc.embedPng(await png.arrayBuffer());
//             }
//             const scale = Math.min(overlayWidth / embedded.width, (height - 30) / embedded.height);
//             const w = embedded.width * scale, h = embedded.height * scale;
//             let x = (width - w) / 2, y = (height - h) / 2;
//             if (position === "right") x = width - w - 20;
//             if (position === "left") x = 20;
//             if (position === "top") y = height - h - 20;
//             if (position === "bottom") y = 20;
//             page.drawImage(embedded, { x, y, width: w, height: h, opacity: 0.95 });
//         }
//         const bytes = await doc.save();
//         setOutput(new Blob([bytes], { type: "application/pdf" }), "merged-mixed-files.pdf",
//             `Combined ${state.files.length} files and overlaid ${overlays.length} image(s).`);
//     } else {
//         setOutput(merged, "merged-mixed-files.pdf",
//             `Combined ${state.files.length} files in the selected order.`);
//     }
// }


async function mergeMixedFiles() {

    if (state.files.length < 2) {
        throw new Error("Select at least two files to merge.");
    }

    if (!window.PDFLib) {
        throw new Error("pdf-lib has not loaded.");
    }

    const pageSize =
        document.getElementById("mixedPageSize")?.value || "a4";

    const imageMode =
        document.getElementById("mixedImageMode")?.value || "page";

    const targetPage = Math.max(
        1,
        Number(
            document.getElementById("mixedTargetPage")?.value || 1
        )
    );

    const position =
        document.getElementById("mixedImagePosition")?.value || "right";

    const overlayWidth = Math.max(
        10,
        Number(
            document.getElementById("mixedOverlayWidth")?.value || 55
        )
    );

    const pdfParts = [];
    const overlays = [];

    // Preserve the selected file order for document content.
    for (let i = 0; i < state.files.length; i++) {

        const file = state.files[i];

        const ext = file.name
            .split(".")
            .pop()
            .toLowerCase();

        setStatus(
            `Preparing ${i + 1} of ${state.files.length}: ${file.name}`,
            "info"
        );

        if (ext === "pdf") {

            pdfParts.push({
                blob: file,
                name: file.name
            });

        } else if (
            ["jpg", "jpeg", "png", "webp", "gif", "bmp"].includes(ext)
        ) {

            if (imageMode === "overlay") {
                overlays.push(file);
            } else {
                pdfParts.push({
                    blob: await imageFileToPdf(file, pageSize),
                    name: file.name
                });
            }

        } else if (["xls", "xlsx", "csv"].includes(ext)) {

            pdfParts.push({
                blob: await excelFileToPdf(file, pageSize),
                name: file.name
            });

        } else if (["doc", "docx", "ppt", "pptx"].includes(ext)) {

            pdfParts.push({
                blob: await officeFileToPdf(file),
                name: file.name
            });

        } else {

            throw new Error(
                `Unsupported file type: ${file.name}`
            );
        }
    }

    if (!pdfParts.length) {
        throw new Error(
            "Add at least one PDF or document to receive image overlays."
        );
    }

    // Use your existing PDF merge implementation.
    const merged = await mergePdfBlobs(
        pdfParts.map(part => part.blob)
    );

    if (!overlays.length) {

        setOutput(
            merged,
            "merged-mixed-files.pdf",
            `Combined ${state.files.length} files in the selected order.`
        );

        return;
    }

    const { PDFDocument } = window.PDFLib;

    const doc = await PDFDocument.load(
        await merged.arrayBuffer()
    );

    if (targetPage > doc.getPageCount()) {
        throw new Error(
            `Target page ${targetPage} does not exist. ` +
            `The merged PDF has ${doc.getPageCount()} pages.`
        );
    }

    const page = doc.getPage(targetPage - 1);

    const { width: pageW, height: pageH } = page.getSize();

    // Leave a margin around the overlay images.
    const margin = 20;
    const gap = 12;

    const usableW = pageW - margin * 2;
    const usableH = pageH - margin * 2;

    // Calculate a separate cell for every image.
    // Two columns are used whenever possible.
    const columns = overlays.length === 1 ? 1 : 2;

    const rows = Math.ceil(overlays.length / columns);

    const cellW =
        (usableW - gap * (columns - 1)) / columns;

    const cellH =
        (usableH - gap * (rows - 1)) / rows;

    for (let i = 0; i < overlays.length; i++) {

        const imageFile = overlays[i];

        const bytes = await imageFile.arrayBuffer();

        let embedded;

        if (/\.png$/i.test(imageFile.name)) {

            embedded = await doc.embedPng(bytes);

        } else if (/\.jpe?g$/i.test(imageFile.name)) {

            embedded = await doc.embedJpg(bytes);

        } else {

            // Convert GIF, WebP and BMP into PNG.
            const data = await loadImageAsDataUrl(imageFile);

            const canvas = document.createElement("canvas");
            const img = new Image();

            await new Promise((resolve, reject) => {

                img.onload = resolve;
                img.onerror = reject;

                img.src = data;
            });

            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;

            const context = canvas.getContext("2d");

            if (!context) {
                throw new Error(
                    `Could not process image ${imageFile.name}.`
                );
            }

            context.drawImage(img, 0, 0);

            const pngBlob = await new Promise(resolve => {
                canvas.toBlob(resolve, "image/png");
            });

            if (!pngBlob) {
                throw new Error(
                    `Could not convert ${imageFile.name} to PNG.`
                );
            }

            embedded = await doc.embedPng(
                await pngBlob.arrayBuffer()
            );
        }

        const col = i % columns;
        const row = Math.floor(i / columns);

        let cellX =
            margin + col * (cellW + gap);

        let cellY =
            pageH - margin - (row + 1) * cellH - row * gap;

        // Preserve the selected position as the initial alignment.
        if (position === "right") {
            cellX += cellW * 0.08;
        } else if (position === "left") {
            cellX -= cellW * 0.08;
        } else if (position === "top") {
            cellY += cellH * 0.08;
        } else if (position === "bottom") {
            cellY -= cellH * 0.08;
        }

        // Fit each image independently inside its cell.
        const maxW = Math.min(
            cellW,
            overlayWidth * 2.83465
        );

        const scale = Math.min(
            maxW / embedded.width,
            cellH / embedded.height
        );

        const imageW = embedded.width * scale;
        const imageH = embedded.height * scale;

        const x =
            cellX + (cellW - imageW) / 2;

        const y =
            cellY + (cellH - imageH) / 2;

        page.drawImage(embedded, {
            x,
            y,
            width: imageW,
            height: imageH,
            opacity: 0.95
        });
    }

    const outputBytes = await doc.save();

    setOutput(
        new Blob(
            [outputBytes],
            { type: "application/pdf" }
        ),
        "merged-mixed-files.pdf",
        `Combined ${state.files.length} files and placed ` +
        `${overlays.length} images in separate positions.`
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

bold:
    typeof item.bold === "boolean"
        ? item.bold
        : Boolean(
            item.fontProfile?.bold ||
            detectPdfBold(item)
        ),
italics: fragment.italic,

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

/*
 * --------------------------------------------------
 * FORCE DETECTED PDF TABLES INTO WORD BLOCK FLOW
 * --------------------------------------------------
 */

/*
 * Remove any existing table blocks so
 * we don't render the same table twice.
 */

/*
 * Add the real table blocks.
 */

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

const normalizeHeadingText = value =>
    String(value ?? "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();

const repairedLineById = new Map(
    repairedLines
        .filter(line => line?.id != null)
        .map(line => [String(line.id), line])
);

const mappedSectionBars = (sectionBars || []).map(bar => {
    const sourceLine = bar?.line;

    let targetLine =
        sourceLine?.id != null
            ? repairedLineById.get(String(sourceLine.id))
            : null;

    if (!targetLine && sourceLine) {
        const sourceText = normalizeHeadingText(
            getPdfLineText(sourceLine)
        );

        const sourceY = Number(
            sourceLine.top ?? sourceLine.y
        );

        if (sourceText && Number.isFinite(sourceY)) {
            const candidates = repairedLines
                .filter(line =>
                    normalizeHeadingText(getPdfLineText(line)) === sourceText
                )
                .map(line => ({
                    line,
                    distance: Math.abs(
                        Number(line.top ?? line.y) - sourceY
                    )
                }))
                .filter(item =>
                    Number.isFinite(item.distance) &&
                    item.distance <= 18
                )
                .sort((a, b) => a.distance - b.distance);

            targetLine = candidates[0]?.line || null;
        }
    }

    return {
        ...bar,
        line: targetLine || null,
        lineId: targetLine?.id ?? bar?.lineId ?? null
    };
});

console.log("SECTION BAR LINE MATCH DIAGNOSTIC", {
    pageNumber: page.pageNumber,
    repairedLines: repairedLines.map(line => ({
        id: line.id,
        text: getPdfLineText(line),
        y: line.top ?? line.y
    })),
    bars: (sectionBars || []).map(bar => ({
        lineId: bar?.line?.id ?? bar?.lineId ?? null,
        text: bar?.line ? getPdfLineText(bar.line) : null,
        y: bar?.line?.top ?? bar?.line?.y ?? null,
        x: bar?.x,
        barY: bar?.y,
        width: bar?.width
    })),
    matchedCount: mappedSectionBars.filter(bar => bar.line).length
});

const mappedHeadingRules = (page.headingRules || []).map(rule => {
    const originalLine = rule?.line;

    const repairedLine =
        originalLine?.id != null
            ? repairedLineById.get(String(originalLine.id))
            : null;

    return repairedLine
        ? { ...rule, line: repairedLine }
        : rule;
});

for (const rule of mappedHeadingRules) {
    if (rule.line) {
        rule.line.headingRule = rule;
    }
}

console.log("WORD PAGE DECORATION MAPPING", {
    pageNumber: page.pageNumber,
    repairedLineCount: repairedLines.length,
    detectedSectionBars: (sectionBars || []).length,
    mappedSectionBars: mappedSectionBars.filter(bar => bar?.line).length,
    detectedHeadingRules: (page.headingRules || []).length,
    mappedHeadingRules: mappedHeadingRules.filter(rule => rule?.line).length
});

let blocks = buildStructuredPdfBlocks(
    repairedLines,
    page.structures,
    mappedSectionBars,
    boxes,
    mappedHeadingRules
);

const attachedHeadingRules = Array.isArray(page.headingRules)
    ? page.headingRules
    : [];

console.log("WORD PAGE HEADING RULES", {
    pageNumber: page.pageNumber,
    ruleCount: attachedHeadingRules.length,
    rules: attachedHeadingRules
});

for (const block of blocks) {
    const blockLines = Array.isArray(block?.lines)
        ? block.lines
        : [];

    for (const line of blockLines) {
        if (line?.sectionBar && !block.sectionBar) {
            block.sectionBar = line.sectionBar;
        }

        if (line?.headingRule && !block.headingRule) {
            block.headingRule = line.headingRule;
        }
    }

    const lineIds = new Set(
        blockLines
            .map(line => line?.id)
            .filter(id => id != null)
            .map(String)
    );

    if (!block.sectionBar) {
        block.sectionBar = sectionBars.find(bar =>
            bar?.line?.id != null &&
            lineIds.has(String(bar.line.id))
        ) || null;
    }

    if (!block.headingRule) {
        block.headingRule = attachedHeadingRules.find(rule =>
            rule?.line?.id != null &&
            lineIds.has(String(rule.line.id))
        ) || null;
    }
}

console.log("WORD BLOCK HEADING RULE CHECK", blocks.map(block => ({
    type: block.type,
    text: block.text,
    lineId: block.line?.id ?? block.id,
    headingRule: block.headingRule ?? block.line?.headingRule ?? null
})));

blocks = (Array.isArray(blocks) ? blocks : []).map(block => {
    if (!block || block.sectionBar) {
        return block;
    }

   let blockLines = Array.isArray(block.lines)
        ? block.lines
        : [];

    if (!blockLines.length) {
        return block;
    }

    let matchedBar = sectionBars.find(bar =>
        bar?.line && blockLines.some(line =>
            line === bar.line ||
            (
                line?.id != null &&
                bar.line?.id != null &&
                line.id === bar.line.id
            )
        )
    );

    if (!matchedBar) {
        matchedBar = sectionBars.find(bar => {
            const bx = Number(bar?.x);
            const by = Number(bar?.y);
            const bw = Number(bar?.width);
            const bh = Number(bar?.height);

            if (![bx, by, bw, bh].every(Number.isFinite)) {
                return false;
            }

            const barLeft = bx;
            const barRight = bx + bw;
            const barTop = by;
            const barBottom = by + bh;

            return blockLines.some(line => {
                const lx = Number(line?.x);
                const ly = Number(line?.top ?? line?.y);
                const lw = Number(line?.width);
                const lh = Number(line?.height ?? line?.fontSize ?? 10);

                if (![lx, ly, lw, lh].every(Number.isFinite)) {
                    return false;
                }

                const horizontalOverlap =
                    Math.min(barRight, lx + lw) >
                    Math.max(barLeft, lx);

                const verticalOverlap =
                    Math.min(barBottom, ly + lh) >=
                    Math.max(barTop, ly);

                return horizontalOverlap && verticalOverlap;
            });
        });
    }

    return matchedBar
        ? { ...block, sectionBar: matchedBar }
        : block;
});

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

console.log(
    "SECTION BAR ASSOCIATION CHECK",
    blocks
        .filter(block =>
            isPdfHeadingBlock(block) ||
            isPdfSubheadingBlock(block)
        )
        .map(block => ({
            type: block.type,
            text: (block.lines || [])
                .map(getPdfLineText)
                .join(" "),
            hasSectionBar: !!block.sectionBar,
            sectionBar: block.sectionBar
                ? {
                    x: block.sectionBar.x,
                    y: block.sectionBar.y,
                    width: block.sectionBar.width,
                    height: block.sectionBar.height,
                    lineText: block.sectionBar.line
                        ? getPdfLineText(block.sectionBar.line)
                        : null
                }
                : null
        }))
);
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

function getPdfHeadingStyle(line, filledBoxes = [], sectionBars = [], headingRules = []) {
    if (!line) return {};

    const lineLeft = Number(line.x ?? line.left ?? 0);
    const lineRight = Number(line.right ?? (lineLeft + (line.width ?? 0)));
    const lineTop = Number(line.top ?? line.y ?? 0);
    const lineBottom = Number(line.bottom ?? (lineTop + (line.height ?? 0)));

    const lineWidth = Math.max(1, lineRight - lineLeft);
    const lineHeight = Math.max(1, lineBottom - lineTop);
    const lineCenterY = (lineTop + lineBottom) / 2;

    function overlapRatio(left, right, otherLeft, otherRight) {
        const overlap = Math.max(
            0,
            Math.min(right, otherRight) - Math.max(left, otherLeft)
        );
        return overlap / Math.max(1, Math.min(right - left, otherRight - otherLeft));
    }

    const fill = filledBoxes
        .filter(box => box?.filled === true && box.width > 0 && box.height > 0)
        .map(box => {
            const left = Number(box.x ?? 0);
            const right = Number(box.right ?? (left + box.width));
            const top = Number(box.y ?? 0);
            const bottom = Number(box.bottom ?? (top + box.height));

            const verticalOverlap = Math.max(
                0,
                Math.min(lineBottom, bottom) - Math.max(lineTop, top)
            );

            return {
                box,
                score: overlapRatio(lineLeft, lineRight, left, right),
                verticalOverlap,
                centerDistance: Math.abs((top + bottom) / 2 - lineCenterY),
                top,
                bottom
            };
        })
        .filter(item =>
            item.score >= 0.65 &&
            item.verticalOverlap >= Math.min(lineHeight * 0.5, 4) &&
            item.centerDistance <= Math.max(lineHeight * 1.5, 8)
        )
        .sort((a, b) =>
            b.score - a.score || a.centerDistance - b.centerDistance
        )[0]?.box;

    const grayLine = sectionBars
        .filter(bar => {
            const left = Number(bar.x ?? 0);
            const right = Number(bar.right ?? (left + (bar.width ?? 0)));
            const y = Number(bar.y ?? bar.bottom ?? 0);

            return (
                overlapRatio(lineLeft, lineRight, left, right) >= 0.5 &&
                y >= lineBottom - 2 &&
                y <= lineBottom + Math.max(18, lineHeight)
            );
        })
        .sort((a, b) =>
            Math.abs(Number(a.y ?? a.bottom) - lineBottom) -
            Math.abs(Number(b.y ?? b.bottom) - lineBottom)
        )[0];

    const blueRule = headingRules
        .filter(rule => {
            const left = Number(rule.x ?? 0);
            const right = Number(rule.right ?? (left + (rule.width ?? 0)));
            const y = Number(rule.y ?? 0);

            return (
                overlapRatio(lineLeft, lineRight, left, right) >= 0.5 &&
                Math.abs(y - lineBottom) <= Math.max(20, lineHeight * 1.5)
            );
        })
        .sort((a, b) =>
            Math.abs(Number(a.y ?? 0) - lineBottom) -
            Math.abs(Number(b.y ?? 0) - lineBottom)
        )[0];

    return {
        headingFill: fill || null,
        sectionBar: grayLine || null,
        headingRule: blueRule || null
    };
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


