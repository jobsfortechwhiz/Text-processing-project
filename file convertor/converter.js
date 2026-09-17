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

    const config =
        TOOL_CONFIG[tool];


    /* Active button */

    DOM.conversionButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.tool === tool
        );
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
            return "XLS, XLSX and CSV";

        case "word-pdf":
            return "DOC, DOCX and ODT";

        case "ppt-pdf":
            return "PPT, PPTX and ODP";

        case "pdf-text":
        case "pdf-word":
        case "pdf-excel":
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


                item.innerHTML = `
                    <div class="file-number">
                        ${index + 1}
                    </div>

                    <div class="file-info">

                        <span class="file-name"
                              title="${escapeHtml(file.name)}">

                            ${escapeHtml(file.name)}

                        </span>

                        <span class="file-meta">
                            ${formatBytes(file.size)}
                            ${file.type ? " • " + escapeHtml(file.type) : ""}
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
            html = renderTextPdfOptions();
            break;

        case "image-pdf":
            html = renderImageOptions(true);
            break;

        case "image-optimize":
            html = renderImageOptions(false);
            break;

        case "excel-pdf":
            html = renderExcelOptions();
            break;

        case "word-pdf":
            html = renderOfficeOptions(
                "Word"
            );
            break;

        case "ppt-pdf":
            html = renderOfficeOptions(
                "PowerPoint"
            );
            break;

        case "pdf-text":
            html = renderPdfTextOptions();
            break;

        case "pdf-word":
        case "pdf-excel":
        case "pdf-ppt":
            html = renderPdfConversionOptions();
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

                    ${
                        forPdf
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
                        `
                        : `
                            <div class="option-field grow">

                                <label>
                                    Output format
                                </label>

                                <select id="optImageFormat">

                                    <option value="jpeg">
                                        JPEG
                                    </option>

                                    <option value="png">
                                        PNG
                                    </option>

                                    <option value="webp">
                                        WebP
                                    </option>

                                </select>

                            </div>
                        `
                    }

                </div>

                ${
                    forPdf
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
                await convertExcelToPdf();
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

    }
    catch (error) {

        console.error(
            "Conversion error:",
            error
        );

        setStatus(
            error.message ||
            "Conversion failed.",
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

async function convertImagesToPdf() {

    if (state.files.length === 0) {

        throw new Error(
            "Please select at least one image."
        );
    }


    const options =
        getImageOptions();


    const processed = [];


    for (let i = 0; i < state.files.length; i++) {

        setStatus(
            `Processing image ${i + 1} of ${state.files.length}...`,
            "info"
        );


        const result =
            await processImage(
                state.files[i],
                options
            );


        processed.push(result);
    }


    const { jsPDF } =
        window.jspdf;


    const pdf =
        new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4"
        });


    if (options.layout === "page") {

        for (
            let i = 0;
            i < processed.length;
            i++
        ) {

            if (i > 0) {
                pdf.addPage();
            }


            addImageFitToPage(
                pdf,
                processed[i].dataUrl
            );
        }
    }

    else {

        addImagesCombined(
            pdf,
            processed,
            options.layout
        );
    }


    const blob =
        pdf.output("blob");


    const name =
        state.files.length === 1
            ? replaceExtension(
                state.files[0].name,
                ".pdf"
            )
            : "merged-images.pdf";


    setOutput(
        blob,
        name,
        `Converted ${state.files.length} image${state.files.length === 1 ? "" : "s"} to PDF.`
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


    let mime =
        "image/jpeg";


    if (options.format === "png") {
        mime = "image/png";
    }

    else if (options.format === "webp") {
        mime = "image/webp";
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


        const result =
            await processImage(
                state.files[i],
                options
            );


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


            if (!firstPage) {
                pdf.addPage();
            }

            firstPage = false;


            drawSpreadsheetOnPdf(
                pdf,
                rows,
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


    const parts = [];


    for (
        const pageNumber of pageRange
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


    const outputText =
        parts.join("\n\n");


    const blob =
        new Blob(
            [outputText],
            {
                type: "text/plain;charset=utf-8"
            }
        );


    setOutput(
        blob,
        `${removeExtension(file.name)}.txt`,
        outputText
    );
}


/* =========================================================
   PDF → WORD
========================================================= */

async function convertPdfToWord() {

    const file =
        requireSingleFile(
            "PDF"
        );


    await waitForPdfJs();


    if (!window.docx) {

        throw new Error(
            "Word document library has not loaded yet."
        );
    }


    const text =
        await extractPdfText(
            file
        );


    const paragraphs =
        text.split(/\n{2,}/);


    const children =
        paragraphs.map(
            paragraph =>
                new docx.Paragraph({
                    children: [
                        new docx.TextRun(
                            paragraph
                        )
                    ]
                })
        );


    const document =
        new docx.Document({
            sections: [
                {
                    children
                }
            ]
        });


    const blob =
        await docx.Packer.toBlob(
            document
        );


    setOutput(
        blob,
        `${removeExtension(file.name)}.docx`,
        text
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
        requireSingleFile(
            "PDF"
        );


    await waitForPdfJs();


    if (!window.pptxgen) {

        throw new Error(
            "PowerPoint library has not loaded yet."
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


    const pptx =
        new pptxgen();


    pptx.layout =
        "LAYOUT_WIDE";


    for (
        const pageNumber of pageRange
    ) {

        const page =
            await pdf.getPage(
                pageNumber
            );


        const viewport =
            page.getViewport({
                scale: 1.5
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


        const imageData =
            canvas.toDataURL(
                "image/jpeg",
                0.90
            );


        const slide =
            pptx.addSlide();


        slide.background = {
            color: "FFFFFF"
        };


        slide.addImage({
            data: imageData,
            x: 0,
            y: 0,
            w: 13.333,
            h: 7.5
        });
    }


    const blob =
        await pptx.write({
            outputType: "blob"
        });


    setOutput(
        blob,
        `${removeExtension(file.name)}.pptx`,
        `Converted ${pageRange.length} PDF page(s) to PowerPoint slides.`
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


        const mime =
            format === "jpeg"
                ? "image/jpeg"
                : "image/png";


        const dataUrl =
            canvas.toDataURL(
                mime,
                0.92
            );


        const blob =
            dataUrlToBlob(
                dataUrl
            );


        zip.file(
            `page-${String(pageNumber).padStart(3, "0")}.${format === "jpeg" ? "jpg" : "png"}`,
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


    clearOutput(
        false
    );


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

/* =========================================================
   CONVERTER.JS
   =========================================================
   Supported:
   - Text -> PDF
   - Images -> PDF
   - Excel -> PDF
   - Word -> PDF
   - PowerPoint -> PDF
   - PDF -> Text
   - PDF -> Word
   - PDF -> Excel
   - PDF -> PPTX
   - PDF -> Images
   - PDF Merge
   - PDF Split
   - Image optimization
   - Multiple files
   - Reorder files
   - Delete individual files
   ========================================================= */

(() => {
    "use strict";

    /* =====================================================
       GLOBAL STATE
       ===================================================== */

    const state = {
        currentTool: "text-pdf",
        files: [],
        outputBlob: null,
        outputName: "",
        outputText: "",
        busy: false
    };

    /* =====================================================
       DOM HELPERS
       ===================================================== */

    const $ = (selector) => document.querySelector(selector);

    const requiredIds = [
        "inputText",
        "fileInput",
        "selectedFiles",
        "fileSummary",
        "optionsPanel",
        "convertButton",
        "clearButton",
        "statusMessage",
        "outputText",
        "outputFileCard",
        "outputFileName",
        "outputFileSize",
        "copyOutputButton",
        "downloadOutputButton",
        "clearOutputButton"
    ];

    function checkRequiredElements() {
        const missing = [];

        requiredIds.forEach((id) => {
            if (!document.getElementById(id)) {
                missing.push(`#${id}`);
            }
        });

        if (missing.length) {
            console.error(
                "Converter initialization failed. Missing elements:",
                missing.join(", ")
            );
            return false;
        }

        return true;
    }

    if (!checkRequiredElements()) {
        return;
    }

    /* =====================================================
       DOM REFERENCES
       ===================================================== */

    const inputText = $("#inputText");
    const fileInput = $("#fileInput");
    const selectedFiles = $("#selectedFiles");
    const fileSummary = $("#fileSummary");
    const optionsPanel = $("#optionsPanel");

    const convertButton = $("#convertButton");
    const clearButton = $("#clearButton");
    const statusMessage = $("#statusMessage");

    const outputText = $("#outputText");
    const outputFileCard = $("#outputFileCard");
    const outputFileName = $("#outputFileName");
    const outputFileSize = $("#outputFileSize");

    const copyOutputButton = $("#copyOutputButton");
    const downloadOutputButton = $("#downloadOutputButton");
    const clearOutputButton = $("#clearOutputButton");

    const removeAllFiles = $("#removeAllFiles");

    const progressWrapper = $("#progressWrapper");
    const progressBar = $("#progressBar");
    const progressText = $("#progressText");

    /* =====================================================
       LIBRARY HELPERS
       ===================================================== */

    function getJsPDF() {
        if (!window.jspdf || !window.jspdf.jsPDF) {
            throw new Error(
                "jsPDF is not loaded. Please check the jsPDF CDN script."
            );
        }

        return window.jspdf.jsPDF;
    }

    function getPDFLib() {
        if (!window.PDFLib) {
            throw new Error(
                "pdf-lib is not loaded. Please check the pdf-lib CDN script."
            );
        }

        return window.PDFLib;
    }

    function getXLSX() {
        if (!window.XLSX) {
            throw new Error(
                "SheetJS is not loaded. Please check the XLSX CDN script."
            );
        }

        return window.XLSX;
    }

    function getJSZip() {
        if (!window.JSZip) {
            throw new Error(
                "JSZip is not loaded. Please check the JSZip CDN script."
            );
        }

        return window.JSZip;
    }

    function getDocx() {
        if (!window.docx) {
            throw new Error(
                "docx library is not loaded. Please check the docx CDN script."
            );
        }

        return window.docx;
    }

    function getPptxGenJS() {
        if (!window.pptxgen) {
            throw new Error(
                "PptxGenJS is not loaded. Please check the PptxGenJS CDN script."
            );
        }

        return window.pptxgen;
    }

    async function getPDFJS() {
        if (window.pdfjsLib) {
            return window.pdfjsLib;
        }

        if (window.pdfjsReadyPromise) {
            await window.pdfjsReadyPromise;

            if (window.pdfjsLib) {
                return window.pdfjsLib;
            }
        }

        if (window.pdfjsReady) {
            await window.pdfjsReady;

            if (window.pdfjsLib) {
                return window.pdfjsLib;
            }
        }

        if (window.pdfjsLib) {
            return window.pdfjsLib;
        }

        throw new Error(
            "PDF.js is not loaded. Please check the PDF.js CDN/module script."
        );
    }

    /* =====================================================
       TOOL CONFIGURATION
       ===================================================== */

    const TOOL_CONFIG = {
        "text-pdf": {
            title: "Text to PDF",
            accept: ".txt,.text",
            multiple: false
        },

        "image-pdf": {
            title: "Images to PDF",
            accept:
                "image/*,.jpg,.jpeg,.png,.webp,.gif,.bmp,.tif,.tiff,.svg,.avif",
            multiple: true
        },

        "excel-pdf": {
            title: "Excel to PDF",
            accept: ".xls,.xlsx,.csv,.ods",
            multiple: true
        },

        "word-pdf": {
            title: "Word to PDF",
            accept: ".doc,.docx,.odt,.rtf",
            multiple: true
        },

        "ppt-pdf": {
            title: "PowerPoint to PDF",
            accept: ".ppt,.pptx,.odp",
            multiple: true
        },

        "pdf-text": {
            title: "PDF to Text",
            accept: ".pdf",
            multiple: true
        },

        "pdf-word": {
            title: "PDF to Word",
            accept: ".pdf",
            multiple: true
        },

        "pdf-excel": {
            title: "PDF to Excel",
            accept: ".pdf",
            multiple: true
        },

        "pdf-pptx": {
            title: "PDF to PowerPoint",
            accept: ".pdf",
            multiple: true
        },

        "merge-pdf": {
            title: "Merge PDF",
            accept: ".pdf",
            multiple: true
        },

        "split-pdf": {
            title: "Split PDF",
            accept: ".pdf",
            multiple: false
        },

        "pdf-images": {
            title: "PDF to Images",
            accept: ".pdf",
            multiple: true
        },

        "image-optimize": {
            title: "Optimize Images",
            accept:
                "image/*,.jpg,.jpeg,.png,.webp,.gif,.bmp,.tif,.tiff,.svg,.avif",
            multiple: true
        }
    };

    /* =====================================================
       TOOL BUTTONS
       ===================================================== */

    function setupToolButtons() {
        const buttons = document.querySelectorAll("[data-tool]");

        buttons.forEach((button) => {
            button.addEventListener("click", () => {
                const tool = button.dataset.tool;

                if (!TOOL_CONFIG[tool]) {
                    console.warn("Unknown converter tool:", tool);
                    return;
                }

                selectTool(tool);
            });
        });
    }

    function selectTool(tool) {
        state.currentTool = tool;

        document.querySelectorAll("[data-tool]").forEach((button) => {
            button.classList.toggle(
                "active",
                button.dataset.tool === tool
            );
        });

        const config = TOOL_CONFIG[tool];

        fileInput.accept = config.accept || "";
        fileInput.multiple = !!config.multiple;

        if (tool === "text-pdf") {
            inputText.disabled = false;
            inputText.placeholder =
                "Type or paste your text here...\n\nYou can also upload a .txt file below.";
        } else {
            inputText.disabled = true;
            inputText.placeholder =
                "This converter uses uploaded files.";
        }

        renderOptions();
        updateFileUI();
        setStatus(`${config.title} selected.`, "info");
    }

    /* =====================================================
       OPTIONS
       ===================================================== */

    function renderOptions() {
        const tool = state.currentTool;

        let html = "";

        if (tool === "image-pdf") {
            html = `
                <div class="options-title">Image PDF Options</div>

                <div class="option-grid">

                    <div class="option-group">
                        <label>Image arrangement</label>
                        <select id="imageArrangement">
                            <option value="one-per-page">One image per page</option>
                            <option value="vertical">All images vertical</option>
                            <option value="horizontal">All images horizontal</option>
                        </select>
                    </div>

                    <div class="option-group">
                        <label>PDF page size</label>
                        <select id="imagePageSize">
                            <option value="a4">A4</option>
                            <option value="letter">Letter</option>
                        </select>
                    </div>

                    <div class="option-group">
                        <label>Page orientation</label>
                        <select id="imageOrientation">
                            <option value="auto">Auto</option>
                            <option value="portrait">Portrait</option>
                            <option value="landscape">Landscape</option>
                        </select>
                    </div>

                    <div class="option-group">
                        <label>Margin (mm)</label>
                        <input
                            id="imageMargin"
                            type="number"
                            min="0"
                            max="50"
                            value="10"
                        >
                    </div>

                </div>

                <div class="optimization-card">

                    <div class="optimization-card-title">
                        Image Optimization
                    </div>

                    <label class="check-row">
                        <input id="imageResizeEnabled" type="checkbox">
                        <span>Resize image</span>
                    </label>

                    <div class="option-grid">

                        <div class="option-group">
                            <label>Width (px)</label>
                            <input
                                id="imageWidth"
                                type="number"
                                min="1"
                                value="1600"
                            >
                        </div>

                        <div class="option-group">
                            <label>Height (px)</label>
                            <input
                                id="imageHeight"
                                type="number"
                                min="1"
                                value="1600"
                            >
                        </div>

                    </div>

                    <label class="check-row">
                        <input
                            id="imageKeepRatio"
                            type="checkbox"
                            checked
                        >
                        <span>Keep aspect ratio</span>
                    </label>

                    <div class="option-grid">

                        <div class="option-group">
                            <label>Quality</label>
                            <input
                                id="imageQuality"
                                type="range"
                                min="10"
                                max="100"
                                value="85"
                            >
                            <span id="imageQualityValue">85%</span>
                        </div>

                        <div class="option-group">
                            <label>Rotation</label>
                            <select id="imageRotation">
                                <option value="0">0°</option>
                                <option value="90">90°</option>
                                <option value="180">180°</option>
                                <option value="270">270°</option>
                            </select>
                        </div>

                    </div>

                    <div class="option-grid">

                        <div class="option-group">
                            <label>Output image format</label>
                            <select id="imageOutputFormat">
                                <option value="auto">Automatic</option>
                                <option value="jpeg">JPEG</option>
                                <option value="png">PNG</option>
                                <option value="webp">WebP</option>
                            </select>
                        </div>

                        <div class="option-group">
                            <label>Flip</label>
                            <select id="imageFlip">
                                <option value="none">None</option>
                                <option value="horizontal">Horizontal</option>
                                <option value="vertical">Vertical</option>
                                <option value="both">Horizontal + Vertical</option>
                            </select>
                        </div>

                    </div>

                    <div class="crop-title">Crop (%)</div>

                    <div class="option-grid four-columns">

                        <div class="option-group">
                            <label>Left</label>
                            <input
                                id="cropLeft"
                                type="number"
                                min="0"
                                max="49"
                                value="0"
                            >
                        </div>

                        <div class="option-group">
                            <label>Top</label>
                            <input
                                id="cropTop"
                                type="number"
                                min="0"
                                max="49"
                                value="0"
                            >
                        </div>

                        <div class="option-group">
                            <label>Right</label>
                            <input
                                id="cropRight"
                                type="number"
                                min="0"
                                max="49"
                                value="0"
                            >
                        </div>

                        <div class="option-group">
                            <label>Bottom</label>
                            <input
                                id="cropBottom"
                                type="number"
                                min="0"
                                max="49"
                                value="0"
                            >
                        </div>

                    </div>

                </div>
            `;
        }

        else if (tool === "image-optimize") {
            html = `
                <div class="options-title">Image Optimization</div>

                <div class="option-grid">

                    <div class="option-group">
                        <label>Width (px)</label>
                        <input id="imageWidth" type="number" value="1600" min="1">
                    </div>

                    <div class="option-group">
                        <label>Height (px)</label>
                        <input id="imageHeight" type="number" value="1600" min="1">
                    </div>

                    <div class="option-group">
                        <label>Quality</label>
                        <input
                            id="imageQuality"
                            type="range"
                            min="10"
                            max="100"
                            value="85"
                        >
                        <span id="imageQualityValue">85%</span>
                    </div>

                    <div class="option-group">
                        <label>Rotation</label>
                        <select id="imageRotation">
                            <option value="0">0°</option>
                            <option value="90">90°</option>
                            <option value="180">180°</option>
                            <option value="270">270°</option>
                        </select>
                    </div>

                    <div class="option-group">
                        <label>Flip</label>
                        <select id="imageFlip">
                            <option value="none">None</option>
                            <option value="horizontal">Horizontal</option>
                            <option value="vertical">Vertical</option>
                            <option value="both">Both</option>
                        </select>
                    </div>

                    <div class="option-group">
                        <label>Format</label>
                        <select id="imageOutputFormat">
                            <option value="auto">Automatic</option>
                            <option value="jpeg">JPEG</option>
                            <option value="png">PNG</option>
                            <option value="webp">WebP</option>
                        </select>
                    </div>

                </div>

                <div class="crop-title">Crop (%)</div>

                <div class="option-grid four-columns">

                    <div class="option-group">
                        <label>Left</label>
                        <input id="cropLeft" type="number" value="0" min="0" max="49">
                    </div>

                    <div class="option-group">
                        <label>Top</label>
                        <input id="cropTop" type="number" value="0" min="0" max="49">
                    </div>

                    <div class="option-group">
                        <label>Right</label>
                        <input id="cropRight" type="number" value="0" min="0" max="49">
                    </div>

                    <div class="option-group">
                        <label>Bottom</label>
                        <input id="cropBottom" type="number" value="0" min="0" max="49">
                    </div>

                </div>
            `;
        }

        else if (tool === "text-pdf") {
            html = `
                <div class="options-title">Text PDF Options</div>

                <div class="option-grid">

                    <div class="option-group">
                        <label>Font size</label>
                        <input
                            id="textFontSize"
                            type="number"
                            min="6"
                            max="48"
                            value="12"
                        >
                    </div>

                    <div class="option-group">
                        <label>Line spacing</label>
                        <input
                            id="textLineSpacing"
                            type="number"
                            min="1"
                            max="3"
                            step="0.1"
                            value="1.2"
                        >
                    </div>

                    <div class="option-group">
                        <label>Page size</label>
                        <select id="textPageSize">
                            <option value="a4">A4</option>
                            <option value="letter">Letter</option>
                        </select>
                    </div>

                    <div class="option-group">
                        <label>Orientation</label>
                        <select id="textOrientation">
                            <option value="portrait">Portrait</option>
                            <option value="landscape">Landscape</option>
                        </select>
                    </div>

                    <div class="option-group">
                        <label>Margin (mm)</label>
                        <input
                            id="textMargin"
                            type="number"
                            min="0"
                            max="50"
                            value="15"
                        >
                    </div>

                </div>

                <label class="check-row">
                    <input id="normalizeText" type="checkbox">
                    <span>Normalize excessive spaces and blank lines</span>
                </label>
            `;
        }

        else if (tool === "split-pdf") {
            html = `
                <div class="options-title">PDF Split Options</div>

                <div class="option-group">
                    <label>Split mode</label>
                    <select id="splitMode">
                        <option value="pages">Every page separately</option>
                        <option value="ranges">Custom page ranges</option>
                    </select>
                </div>

                <div
                    class="option-group"
                    id="splitRangesGroup"
                    style="display:none;"
                >
                    <label>Page ranges</label>
                    <input
                        id="splitRanges"
                        type="text"
                        placeholder="Example: 1-3,5,7-9"
                    >
                    <small>
                        Each range becomes a separate PDF inside a ZIP file.
                    </small>
                </div>
            `;
        }

        else if (tool === "pdf-images") {
            html = `
                <div class="options-title">PDF to Images Options</div>

                <div class="option-grid">

                    <div class="option-group">
                        <label>Image format</label>
                        <select id="pdfImageFormat">
                            <option value="png">PNG</option>
                            <option value="jpeg">JPEG</option>
                            <option value="webp">WebP</option>
                        </select>
                    </div>

                    <div class="option-group">
                        <label>Scale</label>
                        <select id="pdfImageScale">
                            <option value="1">1×</option>
                            <option value="1.5" selected>1.5×</option>
                            <option value="2">2×</option>
                            <option value="3">3×</option>
                        </select>
                    </div>

                </div>
            `;
        }

        else if (
            tool === "pdf-text" ||
            tool === "pdf-word" ||
            tool === "pdf-excel" ||
            tool === "pdf-pptx"
        ) {
            html = `
                <div class="options-title">PDF Conversion Options</div>

                <label class="check-row">
                    <input id="includePageBreaks" type="checkbox" checked>
                    <span>Keep page boundaries where possible</span>
                </label>

                <div class="option-note">
                    PDF conversions can reconstruct text and page appearance,
                    but complex original layouts may not remain fully editable.
                </div>
            `;
        }

        else if (
            tool === "excel-pdf" ||
            tool === "word-pdf" ||
            tool === "ppt-pdf"
        ) {
            html = `
                <div class="options-title">Office Conversion</div>

                <div class="option-note">
                    Office files are converted through the configured
                    server-side Office conversion endpoint.
                </div>

                <label class="check-row">
                    <input id="mergeOfficeFiles" type="checkbox" checked>
                    <span>Merge multiple selected files into one PDF</span>
                </label>
            `;
        }

        else if (tool === "merge-pdf") {
            html = `
                <div class="options-title">PDF Merge</div>

                <div class="option-note">
                    The files will be merged in the exact order shown above.
                    Use ↑ and ↓ to change their order.
                </div>
            `;
        }

        optionsPanel.innerHTML = html;

        setupDynamicOptionListeners();
    }

    function setupDynamicOptionListeners() {
        const quality = $("#imageQuality");
        const qualityValue = $("#imageQualityValue");

        if (quality && qualityValue) {
            quality.addEventListener("input", () => {
                qualityValue.textContent = `${quality.value}%`;
            });
        }

        const splitMode = $("#splitMode");
        const splitRangesGroup = $("#splitRangesGroup");

        if (splitMode && splitRangesGroup) {
            splitMode.addEventListener("change", () => {
                splitRangesGroup.style.display =
                    splitMode.value === "ranges" ? "block" : "none";
            });
        }
    }

    /* =====================================================
       FILE INPUT
       ===================================================== */

    function setupFileInput() {
        fileInput.addEventListener("change", (event) => {
            const files = Array.from(event.target.files || []);

            addFiles(files);

            // Allows selecting the same file again.
            fileInput.value = "";
        });
    }

    /* =====================================================
       DRAG AND DROP
       ===================================================== */

    function setupDropZone() {
        const dropZone = document.querySelector(".drop-zone");

        if (!dropZone) {
            return;
        }

        ["dragenter", "dragover"].forEach((eventName) => {
            dropZone.addEventListener(eventName, (event) => {
                event.preventDefault();
                event.stopPropagation();
                dropZone.classList.add("drag-over");
            });
        });

        ["dragleave", "drop"].forEach((eventName) => {
            dropZone.addEventListener(eventName, (event) => {
                event.preventDefault();
                event.stopPropagation();
                dropZone.classList.remove("drag-over");
            });
        });

        dropZone.addEventListener("drop", (event) => {
            const files = Array.from(
                event.dataTransfer?.files || []
            );

            addFiles(files);
        });
    }

    /* =====================================================
       ADD FILES
       ===================================================== */

    function addFiles(files) {
        if (!files.length) {
            return;
        }

        const config = TOOL_CONFIG[state.currentTool];

        if (!config) {
            return;
        }

        let accepted = 0;

        files.forEach((file) => {
            if (!isFileAccepted(file, config.accept)) {
                setStatus(
                    `${file.name} is not supported for this conversion.`,
                    "error"
                );
                return;
            }

            if (!config.multiple && state.files.length >= 1) {
                state.files = [];
            }

            state.files.push(file);
            accepted++;
        });

        if (accepted) {
            updateFileUI();

            setStatus(
                `${accepted} file${accepted > 1 ? "s" : ""} added.`,
                "success"
            );
        }
    }

    function isFileAccepted(file, acceptString) {
        if (!acceptString) {
            return true;
        }

        const rules = acceptString
            .split(",")
            .map((item) => item.trim().toLowerCase())
            .filter(Boolean);

        const name = file.name.toLowerCase();
        const type = (file.type || "").toLowerCase();

        return rules.some((rule) => {
            if (rule === "*/*") {
                return true;
            }

            if (rule.endsWith("/*")) {
                return type.startsWith(rule.slice(0, -1));
            }

            if (rule.startsWith(".")) {
                return name.endsWith(rule);
            }

            return type === rule;
        });
    }

    /* =====================================================
       FILE LIST UI
       ===================================================== */

    function updateFileUI() {
        renderFileList();

        if (!state.files.length) {
            fileSummary.textContent = "No files selected";
        } else {
            const count = state.files.length;

            fileSummary.textContent =
                `${count} file${count === 1 ? "" : "s"} selected`;
        }

        if (removeAllFiles) {
            removeAllFiles.style.display =
                state.files.length ? "inline-flex" : "none";
        }
    }

    function renderFileList() {
        if (!state.files.length) {
            selectedFiles.innerHTML = `
                <div class="empty-file-list">
                    No files selected yet.
                </div>
            `;
            return;
        }

        selectedFiles.innerHTML = state.files
            .map((file, index) => {
                const size = formatBytes(file.size);
                const icon = getFileIcon(file);

                return `
                    <div class="selected-file" data-index="${index}">

                        <div class="file-number">
                            ${index + 1}
                        </div>

                        <div class="file-icon">
                            ${icon}
                        </div>

                        <div class="file-info">
                            <div class="file-name" title="${escapeHTML(file.name)}">
                                ${escapeHTML(file.name)}
                            </div>

                            <div class="file-size">
                                ${size}
                            </div>
                        </div>

                        <div class="file-actions">

                            <button
                                type="button"
                                class="icon-button"
                                data-file-action="up"
                                data-index="${index}"
                                title="Move up"
                                ${index === 0 ? "disabled" : ""}
                            >
                                ↑
                            </button>

                            <button
                                type="button"
                                class="icon-button"
                                data-file-action="down"
                                data-index="${index}"
                                title="Move down"
                                ${index === state.files.length - 1 ? "disabled" : ""}
                            >
                                ↓
                            </button>

                            <button
                                type="button"
                                class="icon-button danger"
                                data-file-action="delete"
                                data-index="${index}"
                                title="Delete file"
                            >
                                🗑
                            </button>

                        </div>

                    </div>
                `;
            })
            .join("");
    }

    /* =====================================================
       FILE ACTIONS
       ===================================================== */

    function setupFileActions() {
        selectedFiles.addEventListener("click", (event) => {
            const button = event.target.closest(
                "[data-file-action]"
            );

            if (!button) {
                return;
            }

            const index = Number(button.dataset.index);
            const action = button.dataset.fileAction;

            if (!Number.isInteger(index)) {
                return;
            }

            if (action === "delete") {
                deleteFile(index);
            }

            if (action === "up") {
                moveFile(index, -1);
            }

            if (action === "down") {
                moveFile(index, 1);
            }
        });
    }

    function deleteFile(index) {
        if (
            index < 0 ||
            index >= state.files.length
        ) {
            return;
        }

        const removed = state.files.splice(index, 1)[0];

        updateFileUI();

        setStatus(
            `${removed.name} removed.`,
            "info"
        );
    }

    function moveFile(index, direction) {
        const newIndex = index + direction;

        if (
            index < 0 ||
            index >= state.files.length ||
            newIndex < 0 ||
            newIndex >= state.files.length
        ) {
            return;
        }

        const temp = state.files[index];

        state.files[index] = state.files[newIndex];
        state.files[newIndex] = temp;

        updateFileUI();
    }

    /* =====================================================
       CLEAR
       ===================================================== */

    function setupClearButtons() {
        clearButton.addEventListener("click", clearAll);

        if (removeAllFiles) {
            removeAllFiles.addEventListener(
                "click",
                () => {
                    state.files = [];
                    updateFileUI();
                    setStatus("All selected files removed.", "info");
                }
            );
        }

        clearOutputButton.addEventListener(
            "click",
            clearOutput
        );
    }

    function clearAll() {
        state.files = [];
        inputText.value = "";

        clearOutput();

        updateFileUI();

        setStatus(
            "Input and output cleared.",
            "info"
        );
    }

    function clearOutput() {
        state.outputBlob = null;
        state.outputName = "";
        state.outputText = "";

        outputText.value = "";

        outputFileCard.style.display = "none";

        copyOutputButton.disabled = true;
        downloadOutputButton.disabled = true;

        setStatus(
            "Output cleared.",
            "info"
        );
    }

    /* =====================================================
       OUTPUT
       ===================================================== */

    function setOutput(blob, fileName, text = "") {
        state.outputBlob = blob;
        state.outputName = fileName;
        state.outputText = text || "";

        outputText.value = state.outputText;

        outputFileName.textContent = fileName;
        outputFileSize.textContent = formatBytes(blob.size);

        outputFileCard.style.display = "block";

        downloadOutputButton.disabled = false;

        copyOutputButton.disabled =
            !state.outputText.trim();
    }

    function setupOutputButtons() {
        downloadOutputButton.addEventListener(
            "click",
            downloadOutput
        );

        copyOutputButton.addEventListener(
            "click",
            copyOutput
        );
    }

    function downloadOutput() {
        if (!state.outputBlob) {
            return;
        }

        const url = URL.createObjectURL(
            state.outputBlob
        );

        const anchor = document.createElement("a");

        anchor.href = url;
        anchor.download =
            state.outputName || "converted-file";

        document.body.appendChild(anchor);

        anchor.click();

        anchor.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);
    }

    async function copyOutput() {
        if (!state.outputText.trim()) {
            return;
        }

        try {
            await navigator.clipboard.writeText(
                state.outputText
            );

            setStatus(
                "Output copied to clipboard.",
                "success"
            );
        } catch (error) {
            outputText.select();

            document.execCommand("copy");

            setStatus(
                "Output copied.",
                "success"
            );
        }
    }

    /* =====================================================
       CONVERT BUTTON
       ===================================================== */

    function setupConvertButton() {
        convertButton.addEventListener(
            "click",
            handleConvert
        );
    }

    async function handleConvert() {
        if (state.busy) {
            return;
        }

        try {
            state.busy = true;

            convertButton.disabled = true;

            clearStatus();

            showProgress(5, "Preparing...");

            await delay(50);

            switch (state.currentTool) {
                case "text-pdf":
                    await convertTextToPDF();
                    break;

                case "image-pdf":
                    await convertImagesToPDF();
                    break;

                case "image-optimize":
                    await optimizeImages();
                    break;

                case "excel-pdf":
                    await convertExcelToPDF();
                    break;

                case "word-pdf":
                    await convertOfficeToPDF("word");
                    break;

                case "ppt-pdf":
                    await convertOfficeToPDF("ppt");
                    break;

                case "pdf-text":
                    await convertPDFToText();
                    break;

                case "pdf-word":
                    await convertPDFToWord();
                    break;

                case "pdf-excel":
                    await convertPDFToExcel();
                    break;

                case "pdf-pptx":
                    await convertPDFToPPTX();
                    break;

                case "merge-pdf":
                    await mergePDFs();
                    break;

                case "split-pdf":
                    await splitPDF();
                    break;

                case "pdf-images":
                    await convertPDFToImages();
                    break;

                default:
                    throw new Error(
                        "Unknown conversion type."
                    );
            }

            showProgress(100, "Complete");

            setStatus(
                "Conversion completed successfully.",
                "success"
            );
        } catch (error) {
            console.error(error);

            setStatus(
                error.message ||
                "Conversion failed.",
                "error"
            );
        } finally {
            state.busy = false;

            convertButton.disabled = false;

            setTimeout(() => {
                hideProgress();
            }, 800);
        }
    }

    /* =====================================================
       TEXT -> PDF
       ===================================================== */

    async function convertTextToPDF() {
        let text = inputText.value;

        if (!text.trim() && state.files.length) {
            const textFile = state.files[0];

            text = await textFile.text();
        }

        if (!text.trim()) {
            throw new Error(
                "Please enter text or upload a text file."
            );
        }

        if ($("#normalizeText")?.checked) {
            text = normalizeText(text);
        }

        showProgress(20, "Creating PDF...");

        const jsPDF = getJsPDF();

        const pageSize =
            $("#textPageSize")?.value || "a4";

        const orientation =
            $("#textOrientation")?.value || "portrait";

        const margin =
            Number($("#textMargin")?.value || 15);

        const fontSize =
            Number($("#textFontSize")?.value || 12);

        const lineSpacing =
            Number($("#textLineSpacing")?.value || 1.2);

        const pdf = new jsPDF({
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

        const usableWidth =
            pageWidth - margin * 2;

        const usableHeight =
            pageHeight - margin * 2;

        const lineHeight =
            fontSize * 0.3528 * lineSpacing;

        const lines = [];

        text.split(/\r?\n/).forEach((line) => {
            if (!line.trim()) {
                lines.push("");
                return;
            }

            const wrapped =
                pdf.splitTextToSize(
                    line,
                    usableWidth
                );

            lines.push(...wrapped);
        });

        let y = margin;

        lines.forEach((line) => {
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
        });

        const blob =
            pdf.output("blob");

        setOutput(
            blob,
            "text-to-pdf.pdf",
            text
        );
    }

    /* =====================================================
       IMAGE HELPERS
       ===================================================== */

    async function loadImage(file) {
        return new Promise((resolve, reject) => {
            const url =
                URL.createObjectURL(file);

            const img =
                new Image();

            img.onload = () => {
                URL.revokeObjectURL(url);
                resolve(img);
            };

            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(
                    new Error(
                        `Unable to read image: ${file.name}`
                    )
                );
            };

            img.src = url;
        });
    }

    function getImageOptions() {
        return {
            width: Number(
                $("#imageWidth")?.value || 1600
            ),

            height: Number(
                $("#imageHeight")?.value || 1600
            ),

            resize:
                $("#imageResizeEnabled")?.checked !== false,

            keepRatio:
                $("#imageKeepRatio")?.checked !== false,

            quality:
                Number(
                    $("#imageQuality")?.value || 85
                ) / 100,

            rotation:
                Number(
                    $("#imageRotation")?.value || 0
                ),

            flip:
                $("#imageFlip")?.value || "none",

            format:
                $("#imageOutputFormat")?.value ||
                "auto",

            cropLeft:
                Number(
                    $("#cropLeft")?.value || 0
                ) / 100,

            cropTop:
                Number(
                    $("#cropTop")?.value || 0
                ) / 100,

            cropRight:
                Number(
                    $("#cropRight")?.value || 0
                ) / 100,

            cropBottom:
                Number(
                    $("#cropBottom")?.value || 0
                ) / 100
        };
    }

    async function processImage(file, options) {
        const img = await loadImage(file);

        let sourceWidth =
            img.naturalWidth ||
            img.width;

        let sourceHeight =
            img.naturalHeight ||
            img.height;

        const left =
            Math.min(
                Math.max(options.cropLeft, 0),
                0.49
            );

        const top =
            Math.min(
                Math.max(options.cropTop, 0),
                0.49
            );

        const right =
            Math.min(
                Math.max(options.cropRight, 0),
                0.49
            );

        const bottom =
            Math.min(
                Math.max(options.cropBottom, 0),
                0.49
            );

        const cropX =
            Math.round(
                sourceWidth * left
            );

        const cropY =
            Math.round(
                sourceHeight * top
            );

        const cropWidth =
            Math.max(
                1,
                Math.round(
                    sourceWidth *
                    (1 - left - right)
                )
            );

        const cropHeight =
            Math.max(
                1,
                Math.round(
                    sourceHeight *
                    (1 - top - bottom)
                )
            );

        let outputWidth =
            cropWidth;

        let outputHeight =
            cropHeight;

        if (options.resize) {
            if (options.keepRatio) {
                const scale =
                    Math.min(
                        options.width / cropWidth,
                        options.height / cropHeight
                    );

                outputWidth =
                    Math.max(
                        1,
                        Math.round(
                            cropWidth * scale
                        )
                    );

                outputHeight =
                    Math.max(
                        1,
                        Math.round(
                            cropHeight * scale
                        )
                    );
            } else {
                outputWidth =
                    Math.max(
                        1,
                        options.width
                    );

                outputHeight =
                    Math.max(
                        1,
                        options.height
                    );
            }
        }

        const rotated =
            options.rotation === 90 ||
            options.rotation === 270;

        const canvas =
            document.createElement("canvas");

        canvas.width =
            rotated
                ? outputHeight
                : outputWidth;

        canvas.height =
            rotated
                ? outputWidth
                : outputHeight;

        const ctx =
            canvas.getContext("2d");

        ctx.save();

        ctx.translate(
            canvas.width / 2,
            canvas.height / 2
        );

        let rotation =
            options.rotation *
            Math.PI /
            180;

        ctx.rotate(rotation);

        let scaleX = 1;
        let scaleY = 1;

        if (
            options.flip === "horizontal" ||
            options.flip === "both"
        ) {
            scaleX = -1;
        }

        if (
            options.flip === "vertical" ||
            options.flip === "both"
        ) {
            scaleY = -1;
        }

        ctx.scale(
            scaleX,
            scaleY
        );

        ctx.drawImage(
            img,
            cropX,
            cropY,
            cropWidth,
            cropHeight,
            -outputWidth / 2,
            -outputHeight / 2,
            outputWidth,
            outputHeight
        );

        ctx.restore();

        let mimeType;

        if (options.format === "jpeg") {
            mimeType = "image/jpeg";
        } else if (options.format === "png") {
            mimeType = "image/png";
        } else if (options.format === "webp") {
            mimeType = "image/webp";
        } else {
            mimeType =
                file.type === "image/png"
                    ? "image/png"
                    : "image/jpeg";
        }

        const blob =
            await new Promise((resolve) => {
                canvas.toBlob(
                    resolve,
                    mimeType,
                    options.quality
                );
            });

        if (!blob) {
            throw new Error(
                `Unable to process ${file.name}`
            );
        }

        return {
            blob,
            width: canvas.width,
            height: canvas.height
        };
    }

    /* =====================================================
       IMAGES -> PDF
       ===================================================== */

    async function convertImagesToPDF() {
        if (!state.files.length) {
            throw new Error(
                "Please select at least one image."
            );
        }

        showProgress(
            10,
            "Preparing images..."
        );

        const options =
            getImageOptions();

        const processed = [];

        for (
            let i = 0;
            i < state.files.length;
            i++
        ) {
            const file =
                state.files[i];

            const result =
                await processImage(
                    file,
                    options
                );

            processed.push({
                ...result,
                name: file.name
            });

            showProgress(
                10 +
                Math.round(
                    ((i + 1) /
                        state.files.length) *
                    40
                ),
                `Processing image ${i + 1} of ${state.files.length}`
            );
        }

        const jsPDF = getJsPDF();

        const pageSize =
            $("#imagePageSize")?.value || "a4";

        let orientation =
            $("#imageOrientation")?.value ||
            "auto";

        const margin =
            Number(
                $("#imageMargin")?.value || 10
            );

        const arrangement =
            $("#imageArrangement")?.value ||
            "one-per-page";

        if (orientation === "auto") {
            orientation =
                processed.length &&
                processed[0].width >
                    processed[0].height
                    ? "landscape"
                    : "portrait";
        }

        const pdf =
            new jsPDF({
                orientation,
                unit: "mm",
                format: pageSize
            });

        const pageWidth =
            pdf.internal.pageSize.getWidth();

        const pageHeight =
            pdf.internal.pageSize.getHeight();

        if (arrangement === "one-per-page") {
            for (
                let i = 0;
                i < processed.length;
                i++
            ) {
                if (i > 0) {
                    pdf.addPage(
                        pageSize,
                        orientation
                    );
                }

                drawImageOnPDFPage(
                    pdf,
                    processed[i],
                    margin,
                    margin,
                    pageWidth -
                        margin * 2,
                    pageHeight -
                        margin * 2
                );

                showProgress(
                    50 +
                    Math.round(
                        ((i + 1) /
                            processed.length) *
                        40
                    ),
                    `Creating PDF page ${i + 1}`
                );
            }
        }

        else if (arrangement === "vertical") {
            const slotHeight =
                (pageHeight -
                    margin * 2) /
                processed.length;

            for (
                let i = 0;
                i < processed.length;
                i++
            ) {
                if (i > 0) {
                    pdf.addPage(
                        pageSize,
                        orientation
                    );
                }

                drawImageOnPDFPage(
                    pdf,
                    processed[i],
                    margin,
                    margin +
                        i * slotHeight,
                    pageWidth -
                        margin * 2,
                    slotHeight
                );
            }
        }

        else if (arrangement === "horizontal") {
            const slotWidth =
                (pageWidth -
                    margin * 2) /
                processed.length;

            for (
                let i = 0;
                i < processed.length;
                i++
            ) {
                if (i > 0) {
                    pdf.addPage(
                        pageSize,
                        orientation
                    );
                }

                drawImageOnPDFPage(
                    pdf,
                    processed[i],
                    margin +
                        i * slotWidth,
                    margin,
                    slotWidth,
                    pageHeight -
                        margin * 2
                );
            }
        }

        const blob =
            pdf.output("blob");

        setOutput(
            blob,
            "images-to-pdf.pdf",
            ""
        );
    }

    function drawImageOnPDFPage(
        pdf,
        image,
        x,
        y,
        boxWidth,
        boxHeight
    ) {
        const ratio =
            Math.min(
                boxWidth / image.width,
                boxHeight / image.height
            );

        const width =
            image.width * ratio;

        const height =
            image.height * ratio;

        const drawX =
            x +
            (boxWidth - width) / 2;

        const drawY =
            y +
            (boxHeight - height) / 2;

        const dataURL =
            URL.createObjectURL(
                image.blob
            );

        try {
            pdf.addImage(
                dataURL,
                detectPDFImageFormat(
                    image.blob
                ),
                drawX,
                drawY,
                width,
                height
            );
        } finally {
            setTimeout(
                () => URL.revokeObjectURL(dataURL),
                1000
            );
        }
    }

    function detectPDFImageFormat(blob) {
        if (blob.type === "image/png") {
            return "PNG";
        }

        return "JPEG";
    }

    /* =====================================================
       IMAGE OPTIMIZER
       ===================================================== */

    async function optimizeImages() {
        if (!state.files.length) {
            throw new Error(
                "Please select at least one image."
            );
        }

        const options =
            getImageOptions();

        const zip =
            state.files.length > 1
                ? getJSZip() &&
                  new window.JSZip()
                : null;

        let singleResult = null;

        for (
            let i = 0;
            i < state.files.length;
            i++
        ) {
            const file =
                state.files[i];

            const result =
                await processImage(
                    file,
                    options
                );

            const extension =
                getBlobExtension(
                    result.blob
                );

            const baseName =
                file.name
                    .replace(/\.[^/.]+$/, "");

            const outputName =
                `${baseName}-optimized.${extension}`;

            if (zip) {
                zip.file(
                    outputName,
                    result.blob
                );
            } else {
                singleResult = {
                    blob: result.blob,
                    name: outputName
                };
            }

            showProgress(
                Math.round(
                    ((i + 1) /
                        state.files.length) *
                    80
                ),
                `Optimizing image ${i + 1}`
            );
        }

        if (zip) {
            const blob =
                await zip.generateAsync({
                    type: "blob"
                });

            setOutput(
                blob,
                "optimized-images.zip",
                ""
            );
        } else {
            setOutput(
                singleResult.blob,
                singleResult.name,
                ""
            );
        }
    }

    function getBlobExtension(blob) {
        if (blob.type === "image/png") {
            return "png";
        }

        if (blob.type === "image/webp") {
            return "webp";
        }

        return "jpg";
    }

    /* =====================================================
       EXCEL -> PDF
       ===================================================== */

    async function convertExcelToPDF() {
        if (!state.files.length) {
            throw new Error(
                "Please select an Excel file."
            );
        }

        const XLSX = getXLSX();
        const jsPDF = getJsPDF();

        const pdf =
            new jsPDF({
                orientation: "landscape",
                unit: "mm",
                format: "a4"
            });

        let firstSheet = true;

        for (
            let fileIndex = 0;
            fileIndex < state.files.length;
            fileIndex++
        ) {
            const file =
                state.files[fileIndex];

            const buffer =
                await file.arrayBuffer();

            const workbook =
                XLSX.read(
                    buffer,
                    {
                        type: "array"
                    }
                );

            for (
                const sheetName of
                workbook.SheetNames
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

                if (!firstSheet) {
                    pdf.addPage(
                        "a4",
                        "landscape"
                    );
                }

                firstSheet = false;

                drawTableToPDF(
                    pdf,
                    rows,
                    sheetName
                );

                showProgress(
                    20 +
                    Math.round(
                        ((fileIndex + 1) /
                            state.files.length) *
                        60
                    ),
                    `Processing ${file.name}`
                );
            }
        }

        const blob =
            pdf.output("blob");

        setOutput(
            blob,
            "excel-to-pdf.pdf",
            ""
        );
    }

    function drawTableToPDF(
        pdf,
        rows,
        sheetName
    ) {
        const pageWidth =
            pdf.internal.pageSize.getWidth();

        const pageHeight =
            pdf.internal.pageSize.getHeight();

        const margin = 8;

        pdf.setFontSize(14);

        pdf.text(
            String(sheetName),
            margin,
            margin + 4
        );

        pdf.setFontSize(7);

        const startY = margin + 10;

        const maxRows =
            Math.max(
                1,
                Math.floor(
                    (pageHeight -
                        startY -
                        margin) /
                    6
                )
            );

        const maxColumns =
            Math.max(
                1,
                Math.min(
                    12,
                    rows.reduce(
                        (max, row) =>
                            Math.max(
                                max,
                                row.length
                            ),
                        0
                    )
                )
            );

        const columnWidth =
            (pageWidth -
                margin * 2) /
            maxColumns;

        rows
            .slice(0, maxRows)
            .forEach(
                (row, rowIndex) => {
                    const y =
                        startY +
                        rowIndex * 6;

                    for (
                        let column = 0;
                        column < maxColumns;
                        column++
                    ) {
                        const value =
                            row[column] ??
                            "";

                        const text =
                            String(value)
                                .replace(
                                    /\s+/g,
                                    " "
                                )
                                .slice(
                                    0,
                                    35
                                );

                        const x =
                            margin +
                            column *
                                columnWidth;

                        pdf.rect(
                            x,
                            y - 4,
                            columnWidth,
                            6
                        );

                        pdf.text(
                            text,
                            x + 1,
                            y
                        );
                    }
                }
            );
    }

    /* =====================================================
       OFFICE -> PDF
       ===================================================== */

    async function convertOfficeToPDF(type) {
        if (!state.files.length) {
            throw new Error(
                "Please select an Office file."
            );
        }

        const PDFs = [];

        for (
            let i = 0;
            i < state.files.length;
            i++
        ) {
            const file =
                state.files[i];

            showProgress(
                Math.round(
                    (i /
                        state.files.length) *
                    80
                ),
                `Converting ${file.name}`
            );

            const blob =
                await officeToPDF(file);

            PDFs.push(blob);
        }

        if (PDFs.length === 1) {
            setOutput(
                PDFs[0],
                replaceExtension(
                    state.files[0].name,
                    "pdf"
                ),
                ""
            );

            return;
        }

        const merged =
            await mergePDFBlobs(PDFs);

        setOutput(
            merged,
            `${type}-files-to-pdf.pdf`,
            ""
        );
    }

    async function officeToPDF(file) {
        const endpoint =
            "api/office-to-pdf.php";

        const formData =
            new FormData();

        formData.append(
            "file",
            file
        );

        const response =
            await fetch(
                endpoint,
                {
                    method: "POST",
                    body: formData
                }
            );

        if (!response.ok) {
            let message =
                "Office to PDF conversion failed.";

            try {
                const data =
                    await response.json();

                if (data.error) {
                    message =
                        data.error;
                }
            } catch (_) {
                // Ignore invalid JSON.
            }

            throw new Error(message);
        }

        const contentType =
            response.headers.get(
                "content-type"
            ) || "";

        if (
            !contentType.includes(
                "application/pdf"
            )
        ) {
            const text =
                await response.text();

            throw new Error(
                text ||
                "Server did not return a PDF."
            );
        }

        return response.blob();
    }

    /* =====================================================
       PDF HELPERS
       ===================================================== */

    async function loadPDF(file) {
        const pdfjs =
            await getPDFJS();

        const data =
            await file.arrayBuffer();

        return pdfjs.getDocument({
            data
        }).promise;
    }

    async function extractPDFText(
        file
    ) {
        const pdf =
            await loadPDF(file);

        const pages = [];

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
                        (item) =>
                            item.str || ""
                    )
                    .join(" ");

            pages.push(text.trim());

            showProgress(
                Math.round(
                    (pageNumber /
                        pdf.numPages) *
                    80
                ),
                `Reading PDF page ${pageNumber}`
            );
        }

        return pages;
    }

    /* =====================================================
       PDF -> TEXT
       ===================================================== */

    async function convertPDFToText() {
        if (!state.files.length) {
            throw new Error(
                "Please select a PDF."
            );
        }

        let completeText = "";

        for (
            let i = 0;
            i < state.files.length;
            i++
        ) {
            const pages =
                await extractPDFText(
                    state.files[i]
                );

            completeText +=
                pages
                    .map(
                        (pageText, index) =>
                            `Page ${index + 1}\n${pageText}`
                    )
                    .join("\n\n");

            if (
                i <
                state.files.length - 1
            ) {
                completeText +=
                    "\n\n====================\n\n";
            }
        }

        const blob =
            new Blob(
                [completeText],
                {
                    type: "text/plain;charset=utf-8"
                }
            );

        setOutput(
            blob,
            "pdf-to-text.txt",
            completeText
        );
    }

    /* =====================================================
       PDF -> WORD
       ===================================================== */

    async function convertPDFToWord() {
        if (!state.files.length) {
            throw new Error(
                "Please select a PDF."
            );
        }

        const docx =
            getDocx();

        const {
            Document,
            Packer,
            Paragraph,
            TextRun,
            PageBreak
        } = docx;

        const children = [];

        for (
            let i = 0;
            i < state.files.length;
            i++
        ) {
            const pages =
                await extractPDFText(
                    state.files[i]
                );

            pages.forEach(
                (pageText, pageIndex) => {
                    children.push(
                        new Paragraph({
                            children: [
                                new TextRun({
                                    text:
                                        pageText ||
                                        ""
                                })
                            ]
                        })
                    );

                    if (
                        pageIndex <
                        pages.length - 1
                    ) {
                        children.push(
                            new Paragraph({
                                children: [
                                    new PageBreak()
                                ]
                            })
                        );
                    }
                }
            );
        }

        const document =
            new Document({
                sections: [
                    {
                        properties: {},
                        children
                    }
                ]
            });

        const blob =
            await Packer.toBlob(
                document
            );

        setOutput(
            blob,
            "pdf-to-word.docx",
            ""
        );
    }

    /* =====================================================
       PDF -> EXCEL
       ===================================================== */

    async function convertPDFToExcel() {
        if (!state.files.length) {
            throw new Error(
                "Please select a PDF."
            );
        }

        const XLSX = getXLSX();

        const workbook =
            XLSX.utils.book_new();

        for (
            let fileIndex = 0;
            fileIndex < state.files.length;
            fileIndex++
        ) {
            const pages =
                await extractPDFText(
                    state.files[fileIndex]
                );

            pages.forEach(
                (pageText, pageIndex) => {
                    const rows =
                        pdfTextToRows(
                            pageText
                        );

                    const worksheet =
                        XLSX.utils.aoa_to_sheet(
                            rows
                        );

                    let sheetName =
                        `File${fileIndex + 1}_Page${pageIndex + 1}`;

                    sheetName =
                        sheetName.slice(
                            0,
                            31
                        );

                    XLSX.utils.book_append_sheet(
                        workbook,
                        worksheet,
                        sheetName
                    );
                }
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
            "pdf-to-excel.xlsx",
            ""
        );
    }

    function pdfTextToRows(text) {
        const lines =
            text.split(/\r?\n/);

        return lines.map((line) => {
            if (!line.trim()) {
                return [""];
            }

            if (line.includes("\t")) {
                return line.split("\t");
            }

            if (/\s{2,}/.test(line)) {
                return line
                    .split(/\s{2,}/)
                    .map(
                        (item) =>
                            item.trim()
                    );
            }

            return [line.trim()];
        });
    }

    /* =====================================================
       PDF -> PPTX
       ===================================================== */

    async function convertPDFToPPTX() {
        if (!state.files.length) {
            throw new Error(
                "Please select a PDF."
            );
        }

        const PptxGenJS =
            getPptxGenJS();

        const pptx =
            new PptxGenJS();

        pptx.layout =
            "LAYOUT_WIDE";

        pptx.author =
            "Online File Converter";

        pptx.subject =
            "PDF converted to PowerPoint";

        pptx.title =
            "PDF to PowerPoint";

        let slideNumber = 0;

        for (
            let fileIndex = 0;
            fileIndex < state.files.length;
            fileIndex++
        ) {
            const pdf =
                await loadPDF(
                    state.files[fileIndex]
                );

            for (
                let pageNumber = 1;
                pageNumber <=
                pdf.numPages;
                pageNumber++
            ) {
                const page =
                    await pdf.getPage(
                        pageNumber
                    );

                const viewport =
                    page.getViewport({
                        scale: 1.5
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
                    canvasContext:
                        context,
                    viewport
                }).promise;

                const imageData =
                    canvas.toDataURL(
                        "image/png"
                    );

                const slide =
                    pptx.addSlide();

                slide.background = {
                    color: "FFFFFF"
                };

                slide.addImage({
                    data: imageData,
                    x: 0,
                    y: 0,
                    w: 13.333,
                    h: 7.5
                });

                slideNumber++;

                showProgress(
                    Math.round(
                        (slideNumber /
                            countPDFPages(
                                state.files
                            )) *
                        90
                    ),
                    `Creating slide ${slideNumber}`
                );
            }
        }

        const blob =
            await pptx.write({
                outputType: "blob"
            });

        setOutput(
            blob,
            "pdf-to-powerpoint.pptx",
            ""
        );
    }

    /*
       Counts PDF pages approximately by loading them.
       This is only used for progress display.
    */
    async function countPDFPages(files) {
        let total = 0;

        for (const file of files) {
            try {
                const pdf =
                    await loadPDF(file);

                total += pdf.numPages;
            } catch (_) {
                // Ignore for progress calculation.
            }
        }

        return Math.max(total, 1);
    }

    /* =====================================================
       MERGE PDF
       ===================================================== */

    async function mergePDFs() {
        if (state.files.length < 2) {
            throw new Error(
                "Please select at least two PDF files to merge."
            );
        }

        const PDFLib =
            getPDFLib();

        const {
            PDFDocument
        } = PDFLib;

        const outputPDF =
            await PDFDocument.create();

        for (
            let i = 0;
            i < state.files.length;
            i++
        ) {
            const file =
                state.files[i];

            const bytes =
                await file.arrayBuffer();

            const sourcePDF =
                await PDFDocument.load(
                    bytes
                );

            const pages =
                await outputPDF.copyPages(
                    sourcePDF,
                    sourcePDF.getPageIndices()
                );

            pages.forEach((page) => {
                outputPDF.addPage(page);
            });

            showProgress(
                Math.round(
                    ((i + 1) /
                        state.files.length) *
                    90
                ),
                `Merging ${file.name}`
            );
        }

        const bytes =
            await outputPDF.save();

        const blob =
            new Blob(
                [bytes],
                {
                    type: "application/pdf"
                }
            );

        setOutput(
            blob,
            "merged.pdf",
            ""
        );
    }

    async function mergePDFBlobs(blobs) {
        const PDFLib =
            getPDFLib();

        const {
            PDFDocument
        } = PDFLib;

        const output =
            await PDFDocument.create();

        for (const blob of blobs) {
            const bytes =
                await blob.arrayBuffer();

            const source =
                await PDFDocument.load(
                    bytes
                );

            const pages =
                await output.copyPages(
                    source,
                    source.getPageIndices()
                );

            pages.forEach(
                (page) =>
                    output.addPage(page)
            );
        }

        const bytes =
            await output.save();

        return new Blob(
            [bytes],
            {
                type: "application/pdf"
            }
        );
    }

    /* =====================================================
       SPLIT PDF
       ===================================================== */

    async function splitPDF() {
        if (!state.files.length) {
            throw new Error(
                "Please select a PDF."
            );
        }

        const file =
            state.files[0];

        const PDFLib =
            getPDFLib();

        const {
            PDFDocument
        } = PDFLib;

        const source =
            await PDFDocument.load(
                await file.arrayBuffer()
            );

        const pageCount =
            source.getPageCount();

        const mode =
            $("#splitMode")?.value ||
            "pages";

        const zip =
            new window.JSZip();

        if (mode === "pages") {
            for (
                let i = 0;
                i < pageCount;
                i++
            ) {
                const newPDF =
                    await PDFDocument.create();

                const pages =
                    await newPDF.copyPages(
                        source,
                        [i]
                    );

                newPDF.addPage(
                    pages[0]
                );

                const bytes =
                    await newPDF.save();

                zip.file(
                    `page-${String(i + 1).padStart(3, "0")}.pdf`,
                    bytes
                );

                showProgress(
                    Math.round(
                        ((i + 1) /
                            pageCount) *
                        90
                    ),
                    `Splitting page ${i + 1}`
                );
            }
        } else {
            const rangeText =
                $("#splitRanges")?.value
                    ?.trim();

            if (!rangeText) {
                throw new Error(
                    "Please enter page ranges."
                );
            }

            const ranges =
                parsePageRanges(
                    rangeText,
                    pageCount
                );

            for (
                let i = 0;
                i < ranges.length;
                i++
            ) {
                const range =
                    ranges[i];

                const newPDF =
                    await PDFDocument.create();

                const indices =
                    range.map(
                        (page) =>
                            page - 1
                    );

                const pages =
                    await newPDF.copyPages(
                        source,
                        indices
                    );

                pages.forEach(
                    (page) =>
                        newPDF.addPage(page)
                );

                const bytes =
                    await newPDF.save();

                zip.file(
                    `range-${i + 1}.pdf`,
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
            ""
        );
    }

    function parsePageRanges(
        input,
        maxPage
    ) {
        const ranges = [];

        input
            .split(",")
            .map(
                (part) =>
                    part.trim()
            )
            .filter(Boolean)
            .forEach((part) => {
                if (part.includes("-")) {
                    const [startRaw, endRaw] =
                        part.split("-");

                    let start =
                        Number(startRaw);

                    let end =
                        Number(endRaw);

                    if (
                        !Number.isInteger(start) ||
                        !Number.isInteger(end)
                    ) {
                        throw new Error(
                            `Invalid page range: ${part}`
                        );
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
                            maxPage,
                            end
                        );

                    const pages = [];

                    for (
                        let page = start;
                        page <= end;
                        page++
                    ) {
                        pages.push(page);
                    }

                    if (pages.length) {
                        ranges.push(pages);
                    }
                } else {
                    const page =
                        Number(part);

                    if (
                        !Number.isInteger(page) ||
                        page < 1 ||
                        page > maxPage
                    ) {
                        throw new Error(
                            `Invalid page number: ${part}`
                        );
                    }

                    ranges.push([page]);
                }
            });

        if (!ranges.length) {
            throw new Error(
                "No valid page ranges found."
            );
        }

        return ranges;
    }

    /* =====================================================
       PDF -> IMAGES
       ===================================================== */

    async function convertPDFToImages() {
        if (!state.files.length) {
            throw new Error(
                "Please select a PDF."
            );
        }

        const format =
            $("#pdfImageFormat")?.value ||
            "png";

        const scale =
            Number(
                $("#pdfImageScale")?.value ||
                1.5
            );

        const zip =
            new window.JSZip();

        let imageCount = 0;

        for (
            let fileIndex = 0;
            fileIndex < state.files.length;
            fileIndex++
        ) {
            const pdf =
                await loadPDF(
                    state.files[fileIndex]
                );

            for (
                let pageNumber = 1;
                pageNumber <=
                pdf.numPages;
                pageNumber++
            ) {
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
                    canvasContext:
                        context,
                    viewport
                }).promise;

                const mime =
                    format === "jpeg"
                        ? "image/jpeg"
                        : format === "webp"
                        ? "image/webp"
                        : "image/png";

                const blob =
                    await new Promise(
                        (resolve) => {
                            canvas.toBlob(
                                resolve,
                                mime,
                                0.9
                            );
                        }
                    );

                imageCount++;

                const extension =
                    format === "jpeg"
                        ? "jpg"
                        : format;

                zip.file(
                    `${fileIndex + 1}-page-${String(pageNumber).padStart(3, "0")}.${extension}`,
                    blob
                );

                showProgress(
                    Math.min(
                        95,
                        imageCount * 5
                    ),
                    `Rendering page ${pageNumber}`
                );
            }
        }

        const blob =
            await zip.generateAsync({
                type: "blob"
            });

        setOutput(
            blob,
            "pdf-images.zip",
            ""
        );
    }

    /* =====================================================
       UTILITY FUNCTIONS
       ===================================================== */

    function normalizeText(text) {
        return text
            .replace(/[ \t]+/g, " ")
            .replace(/\n{3,}/g, "\n\n")
            .trim();
    }

    function replaceExtension(
        fileName,
        extension
    ) {
        return (
            fileName.replace(
                /\.[^/.]+$/,
                ""
            ) +
            "." +
            extension
        );
    }

    function formatBytes(bytes) {
        if (!Number.isFinite(bytes) || bytes <= 0) {
            return "0 Bytes";
        }

        const units = [
            "Bytes",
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

        const value =
            bytes /
            Math.pow(
                1024,
                safeIndex
            );

        return `${value.toFixed(
            safeIndex === 0 ? 0 : 2
        )} ${units[safeIndex]}`;
    }

    function getFileIcon(file) {
        const name =
            file.name.toLowerCase();

        if (
            file.type.startsWith(
                "image/"
            )
        ) {
            return "🖼️";
        }

        if (name.endsWith(".pdf")) {
            return "📕";
        }

        if (
            name.endsWith(".doc") ||
            name.endsWith(".docx")
        ) {
            return "📘";
        }

        if (
            name.endsWith(".xls") ||
            name.endsWith(".xlsx") ||
            name.endsWith(".csv")
        ) {
            return "📗";
        }

        if (
            name.endsWith(".ppt") ||
            name.endsWith(".pptx")
        ) {
            return "📙";
        }

        if (
            name.endsWith(".txt") ||
            name.endsWith(".text")
        ) {
            return "📄";
        }

        return "📁";
    }

    function escapeHTML(value) {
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

    function delay(ms) {
        return new Promise(
            (resolve) =>
                setTimeout(
                    resolve,
                    ms
                )
        );
    }

    /* =====================================================
       STATUS
       ===================================================== */

    function setStatus(
        message,
        type = "info"
    ) {
        statusMessage.textContent =
            message;

        statusMessage.className =
            `status-message ${type}`;
    }

    function clearStatus() {
        statusMessage.textContent =
            "";

        statusMessage.className =
            "status-message";
    }

    /* =====================================================
       PROGRESS
       ===================================================== */

    function showProgress(
        percent,
        message
    ) {
        if (
            progressWrapper &&
            progressBar
        ) {
            progressWrapper.style.display =
                "block";

            progressBar.style.width =
                `${Math.max(
                    0,
                    Math.min(
                        100,
                        percent
                    )
                )}%`;
        }

        if (progressText) {
            progressText.textContent =
                message || "";
        }
    }

    function hideProgress() {
        if (progressWrapper) {
            progressWrapper.style.display =
                "none";
        }

        if (progressBar) {
            progressBar.style.width =
                "0%";
        }

        if (progressText) {
            progressText.textContent =
                "";
        }
    }

    /* =====================================================
       INPUT TEXT CHANGE
       ===================================================== */

    function setupTextInput() {
        inputText.addEventListener(
            "input",
            () => {
                if (
                    state.currentTool ===
                    "text-pdf" &&
                    inputText.value.trim()
                ) {
                    setStatus(
                        "Text ready for conversion.",
                        "info"
                    );
                }
            }
        );
    }

    /* =====================================================
       INITIALIZATION
       ===================================================== */

    function initialize() {
        setupToolButtons();

        setupFileInput();

        setupDropZone();

        setupFileActions();

        setupClearButtons();

        setupOutputButtons();

        setupConvertButton();

        setupTextInput();

        selectTool(
            "text-pdf"
        );

        updateFileUI();

        hideProgress();

        copyOutputButton.disabled =
            true;

        downloadOutputButton.disabled =
            true;

        outputFileCard.style.display =
            "none";

        console.log(
            "Online File Converter initialized successfully."
        );
    }

    initialize();

})();