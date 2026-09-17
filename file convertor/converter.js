const conversionType =
document.getElementById("conversionType");

const inputText =
document.getElementById("inputText");

const outputText =
document.getElementById("outputText");

const fileInput =
document.getElementById("fileInput");

const dropZone =
document.getElementById("dropZone");

const selectedFiles =
document.getElementById("selectedFiles");

const convertBtn =
document.getElementById("convertBtn");

const clearBtn =
document.getElementById("clearBtn");

const copyBtn =
document.getElementById("copyBtn");

const downloadBtn =
document.getElementById("downloadBtn");

const statusBox =
document.getElementById("status");

const textInputArea =
document.getElementById("textInputArea");

const fileInputArea =
document.getElementById("fileInputArea");

const textOutputArea =
document.getElementById("textOutputArea");

const fileOutputArea =
document.getElementById("fileOutputArea");

const inputTypeLabel =
document.getElementById("inputTypeLabel");

const outputTypeLabel =
document.getElementById("outputTypeLabel");

const acceptedFormats =
document.getElementById("acceptedFormats");

const outputFileName =
document.getElementById("outputFileName");

let selectedFileList = [];

let outputBlob = null;

let outputName = "converted";

/* =====================================================
CONVERSION CONFIGURATION
===================================================== */

const conversionConfig = {


"text-pdf": {
    input: "text",
    output: "file",
    inputLabel: "Text",
    outputLabel: "PDF",
    accept: ""
},

"image-pdf": {
    input: "file",
    output: "file",
    inputLabel: "Images",
    outputLabel: "PDF",
    accept: "image/*"
},

"excel-pdf": {
    input: "file",
    output: "file",
    inputLabel: "Excel",
    outputLabel: "PDF",
    accept: ".xls,.xlsx,.csv"
},

"word-pdf": {
    input: "file",
    output: "file",
    inputLabel: "Word",
    outputLabel: "PDF",
    accept: ".doc,.docx,.odt"
},

"pptx-pdf": {
    input: "file",
    output: "file",
    inputLabel: "PowerPoint",
    outputLabel: "PDF",
    accept: ".ppt,.pptx,.odp"
},

"pdf-text": {
    input: "file",
    output: "text",
    inputLabel: "PDF",
    outputLabel: "Text",
    accept: ".pdf"
},

"pdf-word": {
    input: "file",
    output: "file",
    inputLabel: "PDF",
    outputLabel: "Word",
    accept: ".pdf"
},

"pdf-excel": {
    input: "file",
    output: "file",
    inputLabel: "PDF",
    outputLabel: "Excel",
    accept: ".pdf"
},

"pdf-pptx": {
    input: "file",
    output: "file",
    inputLabel: "PDF",
    outputLabel: "PowerPoint",
    accept: ".pdf"
}


};

/* =====================================================
UI UPDATE
===================================================== */

function updateUI() {


const type =
    conversionType.value;

const config =
    conversionConfig[type];

inputTypeLabel.textContent =
    config.inputLabel;

outputTypeLabel.textContent =
    config.outputLabel;

acceptedFormats.textContent =
    config.accept
        ? "Accepted: " + config.accept
        : "Paste text above";

fileInput.accept =
    config.accept;


if (config.input === "text") {

    textInputArea.classList.remove("hidden");

    fileInputArea.classList.add("hidden");

} else {

    textInputArea.classList.add("hidden");

    fileInputArea.classList.remove("hidden");

}


if (config.output === "text") {

    textOutputArea.classList.remove("hidden");

    fileOutputArea.classList.add("hidden");

} else {

    textOutputArea.classList.add("hidden");

    fileOutputArea.classList.remove("hidden");

}


clearOutput();

clearStatus();


}

/* =====================================================
FILE SELECTION
===================================================== */

fileInput.addEventListener(
"change",
function () {


    selectedFileList =
        Array.from(this.files);

    displaySelectedFiles();

}


);

dropZone.addEventListener(
"dragover",
function (event) {


    event.preventDefault();

    dropZone.classList.add("dragover");

}


);

dropZone.addEventListener(
"dragleave",
function () {


    dropZone.classList.remove("dragover");

}


);

dropZone.addEventListener(
"drop",
function (event) {


    event.preventDefault();

    dropZone.classList.remove("dragover");

    selectedFileList =
        Array.from(event.dataTransfer.files);

    displaySelectedFiles();

}


);

function displaySelectedFiles() {


selectedFiles.innerHTML = "";

if (!selectedFileList.length) {
    return;
}


selectedFileList.forEach(
    function (file) {

        const item =
            document.createElement("div");

        item.className =
            "file-item";

        item.innerHTML = `

            <span>
                ${escapeHTML(file.name)}
            </span>

            <span class="file-size">
                ${formatFileSize(file.size)}
            </span>

        `;

        selectedFiles.appendChild(item);

    }
);


}

/* =====================================================
CONVERT
===================================================== */

convertBtn.addEventListener(
"click",
async function () {


    try {

        clearStatus();

        outputBlob = null;

        downloadBtn.disabled = true;


        const type =
            conversionType.value;


        setStatus(
            "Converting...",
            "normal"
        );


        switch (type) {

            case "text-pdf":

                await convertTextToPDF();

                break;


            case "image-pdf":

                await convertImagesToPDF();

                break;


            case "excel-pdf":

                await convertExcelToPDF();

                break;


            case "word-pdf":

                await convertOfficeToPDF();

                break;


            case "pptx-pdf":

                await convertOfficeToPDF();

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


            default:

                throw new Error(
                    "Unsupported conversion."
                );

        }


        setStatus(
            "Conversion completed successfully.",
            "success"
        );

    }

    catch (error) {

        console.error(error);

        setStatus(
            error.message ||
            "Conversion failed.",
            "error"
        );

    }

}


);

/* =====================================================
TEXT → PDF
===================================================== */

async function convertTextToPDF() {


const text =
    inputText.value;

if (!text.trim()) {

    throw new Error(
        "Please enter some text."
    );

}


const { jsPDF } =
    window.jspdf;


const pdf =
    new jsPDF({
        orientation: "p",
        unit: "mm",
        format: "a4"
    });


const margin = 15;

const pageWidth = 210;

const pageHeight = 297;

const usableWidth =
    pageWidth - margin * 2;


pdf.setFont(
    "courier",
    "normal"
);

pdf.setFontSize(10);


const lines =
    pdf.splitTextToSize(
        text,
        usableWidth
    );


let y = margin;

const lineHeight = 5;


for (const line of lines) {

    if (
        y >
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


outputBlob =
    pdf.output("blob");


outputName =
    "converted-text.pdf";


prepareDownload();


}

/* =====================================================
IMAGE → PDF
===================================================== */

async function convertImagesToPDF() {


if (!selectedFileList.length) {

    throw new Error(
        "Please select at least one image."
    );

}


const { jsPDF } =
    window.jspdf;


const pdf =
    new jsPDF({
        orientation: "p",
        unit: "mm",
        format: "a4"
    });


for (
    let i = 0;
    i < selectedFileList.length;
    i++
) {

    if (i > 0) {
        pdf.addPage();
    }


    setStatus(
        `Processing image ${i + 1} of ${selectedFileList.length}...`
    );


    const file =
        selectedFileList[i];


    const dataURL =
        await fileToDataURL(file);


    const image =
        await loadImage(dataURL);


    const pageWidth = 210;

    const pageHeight = 297;

    const margin = 10;


    let width =
        pageWidth - margin * 2;


    let height =
        image.height *
        width /
        image.width;


    if (
        height >
        pageHeight - margin * 2
    ) {

        height =
            pageHeight - margin * 2;

        width =
            image.width *
            height /
            image.height;

    }


    const x =
        (pageWidth - width) / 2;

    const y =
        (pageHeight - height) / 2;


    const format =
        file.type === "image/png"
            ? "PNG"
            : "JPEG";


    pdf.addImage(
        dataURL,
        format,
        x,
        y,
        width,
        height
    );

}


outputBlob =
    pdf.output("blob");


outputName =
    "images-to-pdf.pdf";


prepareDownload();


}

/* =====================================================
EXCEL → PDF
===================================================== */

async function convertExcelToPDF() {


if (!selectedFileList.length) {

    throw new Error(
        "Please select an Excel file."
    );

}


const file =
    selectedFileList[0];


const buffer =
    await file.arrayBuffer();


const workbook =
    XLSX.read(
        buffer,
        {
            type: "array"
        }
    );


const { jsPDF } =
    window.jspdf;


const pdf =
    new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4"
    });


workbook.SheetNames.forEach(
    function (sheetName, sheetIndex) {

        if (sheetIndex > 0) {
            pdf.addPage();
        }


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


        drawExcelSheet(
            pdf,
            rows,
            sheetName
        );

    }
);


outputBlob =
    pdf.output("blob");


outputName =
    "excel-to-pdf.pdf";


prepareDownload();


}

function drawExcelSheet(
pdf,
rows,
sheetName
) {


const pageWidth = 297;

const pageHeight = 210;

const margin = 8;

const usableWidth =
    pageWidth - margin * 2;


pdf.setFontSize(13);

pdf.text(
    sheetName,
    margin,
    12
);


if (!rows.length) {
    return;
}


const columnCount =
    Math.max(
        ...rows.map(
            row => row.length
        )
    );


const columnWidth =
    usableWidth /
    Math.max(columnCount, 1);


let y = 18;

const rowHeight = 7;


pdf.setFontSize(6);


rows.forEach(
    function (row, rowIndex) {

        if (
            y >
            pageHeight - margin
        ) {

            pdf.addPage(
                "landscape"
            );

            y = 12;

        }


        for (
            let col = 0;
            col < columnCount;
            col++
        ) {

            const value =
                row[col] === undefined
                    ? ""
                    : String(row[col]);


            const x =
                margin +
                col * columnWidth;


            pdf.rect(
                x,
                y,
                columnWidth,
                rowHeight
            );


            const text =
                value.substring(
                    0,
                    30
                );


            pdf.text(
                text,
                x + 1,
                y + 4.5
            );

        }


        y += rowHeight;

    }
);


}

/* =====================================================
WORD / PPTX → PDF
===================================================== */

async function convertOfficeToPDF() {


if (!selectedFileList.length) {

    throw new Error(
        "Please select a file."
    );

}


const file =
    selectedFileList[0];


const formData =
    new FormData();


formData.append(
    "file",
    file
);


setStatus(
    "Uploading file to conversion server..."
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

    const errorText =
        await response.text();

    throw new Error(
        errorText ||
        "Office conversion failed."
    );

}


outputBlob =
    await response.blob();


outputName =
    removeExtension(file.name) +
    ".pdf";


prepareDownload();


}

/* =====================================================
PDF → TEXT
===================================================== */

async function convertPDFToText() {


if (!selectedFileList.length) {

    throw new Error(
        "Please select a PDF."
    );

}


if (!window.pdfjsLib) {

    throw new Error(
        "PDF.js is still loading. Please try again."
    );

}


const file =
    selectedFileList[0];


const buffer =
    await file.arrayBuffer();


const pdf =
    await window.pdfjsLib.getDocument({
        data: buffer
    }).promise;


let result = "";


for (
    let pageNo = 1;
    pageNo <= pdf.numPages;
    pageNo++
) {

    setStatus(
        `Reading PDF page ${pageNo} of ${pdf.numPages}...`
    );


    const page =
        await pdf.getPage(pageNo);


    const content =
        await page.getTextContent();


    result +=
        `--- Page ${pageNo} ---\n\n`;


    result +=
        content.items
            .map(
                item => item.str
            )
            .join(" ");


    result += "\n\n";

}


outputText.value =
    result.trim();


}

/* =====================================================
PDF → WORD
===================================================== */

async function convertPDFToWord() {


if (!selectedFileList.length) {

    throw new Error(
        "Please select a PDF."
    );

}


const text =
    await extractPDFText(
        selectedFileList[0]
    );


const paragraphs =
    text
        .split(/\n+/)
        .filter(
            p => p.trim()
        );


const children =
    paragraphs.map(
        function (paragraph) {

            return new docx.Paragraph({

                children: [

                    new docx.TextRun({
                        text: paragraph
                    })

                ]

            });

        }
    );


const document =
    new docx.Document({

        sections: [

            {
                children:
                    children
            }

        ]

    });


outputBlob =
    await docx.Packer.toBlob(
        document
    );


outputName =
    "converted.docx";


prepareDownload();


}

/* =====================================================
PDF → EXCEL
===================================================== */

async function convertPDFToExcel() {


if (!selectedFileList.length) {

    throw new Error(
        "Please select a PDF."
    );

}


const pdf =
    await loadPDF(
        selectedFileList[0]
    );


const workbook =
    XLSX.utils.book_new();


for (
    let pageNo = 1;
    pageNo <= pdf.numPages;
    pageNo++
) {

    setStatus(
        `Converting PDF page ${pageNo}...`
    );


    const page =
        await pdf.getPage(pageNo);


    const content =
        await page.getTextContent();


    const rows =
        reconstructPDFRows(
            content.items
        );


    const sheet =
        XLSX.utils.aoa_to_sheet(
            rows
        );


    XLSX.utils.book_append_sheet(
        workbook,
        sheet,
        `Page ${pageNo}`
    );

}


const arrayBuffer =
    XLSX.write(
        workbook,
        {
            bookType: "xlsx",
            type: "array"
        }
    );


outputBlob =
    new Blob(
        [arrayBuffer],
        {
            type:
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        }
    );


outputName =
    "converted.xlsx";


prepareDownload();


}

/* =====================================================
PDF → PPTX
===================================================== */

async function convertPDFToPPTX() {


if (!selectedFileList.length) {

    throw new Error(
        "Please select a PDF."
    );

}


const pdf =
    await loadPDF(
        selectedFileList[0]
    );


const pptx =
    new pptxgen();


pptx.layout =
    "LAYOUT_WIDE";


for (
    let pageNo = 1;
    pageNo <= pdf.numPages;
    pageNo++
) {

    setStatus(
        `Rendering PDF page ${pageNo} of ${pdf.numPages}...`
    );


    const page =
        await pdf.getPage(pageNo);


    const viewport =
        page.getViewport({
            scale: 1.5
        });


    const canvas =
        document.createElement(
            "canvas"
        );


    const context =
        canvas.getContext("2d");


    canvas.width =
        viewport.width;

    canvas.height =
        viewport.height;


    await page.render({

        canvasContext:
            context,

        viewport:
            viewport

    }).promise;


    const image =
        canvas.toDataURL(
            "image/png"
        );


    const slide =
        pptx.addSlide();


    slide.addImage({

        data: image,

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


outputBlob =
    blob;


outputName =
    "converted.pptx";


prepareDownload();


}

/* =====================================================
PDF HELPERS
===================================================== */

async function loadPDF(file) {


if (!window.pdfjsLib) {

    throw new Error(
        "PDF.js is still loading."
    );

}


const buffer =
    await file.arrayBuffer();


return await window.pdfjsLib.getDocument({
    data: buffer
}).promise;


}

async function extractPDFText(file) {


const pdf =
    await loadPDF(file);


let result = "";


for (
    let pageNo = 1;
    pageNo <= pdf.numPages;
    pageNo++
) {

    const page =
        await pdf.getPage(pageNo);


    const content =
        await page.getTextContent();


    result +=
        content.items
            .map(
                item => item.str
            )
            .join(" ");


    result += "\n\n";

}


return result;


}

function reconstructPDFRows(items) {


const rows = [];


const tolerance = 5;


items.forEach(
    function (item) {

        const x =
            item.transform[4];

        const y =
            item.transform[5];


        let row =
            rows.find(
                r =>
                    Math.abs(
                        r.y - y
                    ) < tolerance
            );


        if (!row) {

            row = {
                y: y,
                items: []
            };

            rows.push(row);

        }


        row.items.push({
            x: x,
            text: item.str
        });

    }
);


rows.sort(
    (a, b) =>
        b.y - a.y
);


return rows.map(
    function (row) {

        row.items.sort(
            (a, b) =>
                a.x - b.x
        );


        return row.items.map(
            item =>
                item.text
        );

    }
);


}

/* =====================================================
DOWNLOAD
===================================================== */

function prepareDownload() {


if (!outputBlob) {
    return;
}


outputFileName.textContent =
    outputName;


downloadBtn.disabled =
    false;


}

downloadBtn.addEventListener(
"click",
function () {


    if (!outputBlob) {
        return;
    }


    const url =
        URL.createObjectURL(
            outputBlob
        );


    const a =
        document.createElement("a");


    a.href =
        url;

    a.download =
        outputName;


    document.body.appendChild(a);

    a.click();

    a.remove();


    setTimeout(
        function () {

            URL.revokeObjectURL(url);

        },
        1000
    );

}


);

/* =====================================================
COPY OUTPUT
===================================================== */

copyBtn.addEventListener(
"click",
async function () {


    const text =
        outputText.value;


    if (!text) {

        setStatus(
            "There is no output to copy.",
            "error"
        );

        return;

    }


    try {

        await navigator.clipboard.writeText(
            text
        );


        setStatus(
            "Output copied to clipboard.",
            "success"
        );

    }

    catch (error) {

        outputText.select();

        document.execCommand(
            "copy"
        );


        setStatus(
            "Output copied.",
            "success"
        );

    }

}


);

/* =====================================================
CLEAR
===================================================== */

clearBtn.addEventListener(
"click",
function () {


    inputText.value = "";

    outputText.value = "";

    selectedFileList = [];

    fileInput.value = "";

    selectedFiles.innerHTML = "";

    clearOutput();

    clearStatus();

}


);

function clearOutput() {


outputText.value = "";

outputBlob = null;

outputName = "converted";

outputFileName.textContent =
    "No converted file yet";

downloadBtn.disabled =
    true;


}

/* =====================================================
STATUS
===================================================== */

function setStatus(
message,
type = "normal"
) {


statusBox.textContent =
    message;


statusBox.className =
    "status";


if (type === "error") {

    statusBox.classList.add(
        "error"
    );

}


if (type === "success") {

    statusBox.classList.add(
        "success"
    );

}


}

function clearStatus() {


setStatus("Ready");


}

/* =====================================================
UTILITY
===================================================== */

function fileToDataURL(file) {


return new Promise(
    function (resolve, reject) {

        const reader =
            new FileReader();


        reader.onload =
            () =>
                resolve(
                    reader.result
                );


        reader.onerror =
            reject;


        reader.readAsDataURL(file);

    }
);


}

function loadImage(src) {


return new Promise(
    function (resolve, reject) {

        const image =
            new Image();


        image.onload =
            () =>
                resolve(image);


        image.onerror =
            reject;


        image.src =
            src;

    }
);


}

function formatFileSize(bytes) {


if (bytes < 1024)
    return bytes + " B";


if (bytes < 1024 * 1024)
    return (
        (bytes / 1024).toFixed(1) +
        " KB"
    );


return (
    (bytes / (1024 * 1024)).toFixed(1) +
    " MB"
);


}

function removeExtension(filename) {


return filename.replace(
    /\.[^/.]+$/,
    ""
);


}

function escapeHTML(value) {


return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");


}

/* =====================================================
INITIALIZE
===================================================== */

conversionType.addEventListener(
"change",
updateUI
);

updateUI();
