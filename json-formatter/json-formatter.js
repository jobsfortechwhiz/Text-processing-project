document.addEventListener("DOMContentLoaded", () => {
let currentDownloadType = "txt";let text = "";
const downloadModal = document.getElementById("downloadModal");
 if (downloadModal) { downloadModal.style.display = "none"; }

const inputJson = document.getElementById("input");
const outputJson = document.getElementById("output");


const formatBtn=document.getElementById("formatBtn");
const minifyBtn=document.getElementById("minifyBtn");
const validateBtn=document.getElementById("validateBtn");
const escapeBtn=document.getElementById("escapeBtn");
const unescapeBtn=document.getElementById("unescapeBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");
const sortKeysBtn = document.getElementById("sortKeysBtn");
const flattenBtn =
document.getElementById(
"flattenBtn"
);
const csvFile = document.getElementById("csvFile");
//const API_BASE = "http://10.131.97.61:8080/api/v1/text/json";
const API_BASE = "http://127.0.0.1:8080/api/v1/text/json";
formatBtn.addEventListener("click",formatJson);

minifyBtn.addEventListener("click",minifyJson);

validateBtn.addEventListener("click",validateJson);

escapeBtn.addEventListener("click",escapeJson);

unescapeBtn.addEventListener("click",unescapeJson);
clearBtn.addEventListener("click", clearEditor);
copyBtn.addEventListener("click", copyOutput);
downloadBtn.addEventListener("click", downloadJson);
sortKeysBtn.addEventListener("click", sortKeysJson);
flattenBtn.addEventListener(
    "click",
    flattenJson
);
const removeDuplicateBtn =
    document.getElementById(
        "removeDuplicateBtn"
    );
    removeDuplicateBtn.addEventListener(

    "click",

    removeDuplicateKeys

);
flattenBtn.addEventListener(

"click",

flattenJson

);
async function flattenJson()
{
    hideDownloadModal();
    const result =
        await callApi(
            "flatten"
        );

    output.value =
        result.data.flattenedContent;

        text= result.data.flattenedContent;
}
const unflattenBtn =
document.getElementById(
"unflattenBtn"
);

unflattenBtn.addEventListener(
"click",
unflattenJson
);

async function unflattenJson()
{
    hideDownloadModal();
    const result =
        await callApi(
            "unflatten"
        );

    output.value =
        result.data.unflattenedContent;

        text= result.data.unflattenedContent;
}

const jsonToCsvBtn =
document.getElementById(
"jsonToCsvBtn"
);

jsonToCsvBtn.addEventListener(
"click",
jsonToCsv
);

// async function jsonToCsv()
// {
//     const result =

//         await callApi(

//             "json-to-csv"

//         );

//     output.value =
//         result.data.csvContent;
//         currentDownloadType = "csv";
//         lastCsvOutput =  result.data.csvContent;
//          text = lastCsvOutput;
//         renderCsvTable(lastCsvOutput);
       
// }


// async function jsonToCsv() {

//     try {

//         // Hide modal before starting conversion
//          hideDownloadModal();
//         /*
//         ============================================
//         CALL JSON TO CSV API
//         ============================================
//         */

//         const blob =
//             await callDownloadApi(
//                 "json-to-csv"
//             );


//         /*
//         ============================================
//         READ ZIP CONTENT
//         ============================================
//         */

//         const zipBlob = blob;


//         /*
//         IMPORTANT:
//         The backend currently returns a ZIP.

//         The ZIP contains the readable CSV.
//         Therefore, the browser cannot directly
//         display the CSV unless we read the ZIP.
//         */

//         const zip = await JSZip.loadAsync(
//             zipBlob
//         );


//         /*
//         ============================================
//         FIND READABLE CSV
//         ============================================
//         */

//         let csvFile = null;


//         for (
//             const filename in zip.files
//         ) {

//             if (
//                 filename.toLowerCase().endsWith(".csv")
//                 &&
//                 filename.includes("readable")
//             ) {

//                 csvFile =
//                     zip.files[filename];

//                 break;
//             }
//         }


//         /*
//         ============================================
//         CSV NOT FOUND
//         ============================================
//         */

//         if (!csvFile) {

//             throw new Error(
//                 "Readable CSV file was not found inside the ZIP."
//             );
//         }


//         /*
//         ============================================
//         EXTRACT CSV TEXT
//         ============================================
//         */

//         const csvContent =
//             await csvFile.async("text");


//         /*
//         ============================================
//         SHOW RAW CSV IN OUTPUT
//         ============================================
//         */

//         output.value =
//             csvContent;


//         /*
//         ============================================
//         STORE FOR DOWNLOAD
//         ============================================
//         */

//         text =
//             csvContent;

//         lastCsvOutput =
//             csvContent;

//         currentDownloadType =
//             "csv";


//         /*
//         ============================================
//         RENDER TABLE
//         ============================================
//         */

//         renderCsvTable(
//             csvContent
//         );


//         /*
//         ============================================
//         SHOW DOWNLOAD MODAL
//         ============================================
//         */

//         openDownloadModal();


//     } catch (error) {

//         console.error(
//             "JSON to CSV error:",
//             error
//         );

//         output.value =
//             error.message ||
//             "JSON to CSV conversion failed.";
//     }
// }

async function jsonToCsv() {

// Keep modal hidden while conversion is running
hideDownloadModal();

try {

    /*
    --------------------------------
    CALL EXISTING BACKEND
    --------------------------------
    */

    const blob =
        await callDownloadApi("json-to-csv");


    /*
    --------------------------------
    READ ZIP
    --------------------------------
    */

    const zip =
        await JSZip.loadAsync(blob);


    /*
    Find CSV inside readable folder
    */

    let csvFile = null;

    Object.keys(zip.files).forEach(
        function (fileName) {

            if (
                fileName.startsWith("readable/") &&
                fileName.toLowerCase().endsWith(".csv")
            ) {
                csvFile = zip.files[fileName];
            }

        }
    );


    if (!csvFile) {

        throw new Error(
            "CSV file was not found inside the ZIP."
        );

    }


    /*
    --------------------------------
    EXTRACT CSV TEXT
    --------------------------------
    */

    const csvContent =
        await csvFile.async("text");


    if (!csvContent.trim()) {

        throw new Error(
            "Generated CSV is empty."
        );

    }


    /*
    --------------------------------
    SHOW CSV IN OUTPUT TEXTAREA
    --------------------------------
    */

    output.value = csvContent;

    text = csvContent;

    lastCsvOutput = csvContent;

    currentDownloadType = "csv";


    /*
    --------------------------------
    SHOW CSV AS TABLE
    --------------------------------
    */

    renderCsvTable(csvContent);


    /*
    --------------------------------
    NOW SHOW DOWNLOAD MODAL
    --------------------------------
    */

    showDownloadModal();


} catch (error) {

    console.error(
        "JSON to CSV error:",
        error
    );

    output.value =
        error.message ||
        "JSON to CSV conversion failed.";

    hideDownloadModal();

}


}

async function callDownloadApi(endpoint) {

    const input = document
        .getElementById("input")
        .value;

    console.log("INPUT TEXT:");
    console.log(input);

    const payload = {
        content: input
    };

    console.log("PAYLOAD:");
    console.log(payload);

    console.log("JSON SENT:");
    console.log(JSON.stringify(payload));

    const response = await fetch(
        `${API_BASE}/${endpoint}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/zip"
            },
            body: JSON.stringify(payload)
        }
    );

    console.log("STATUS:", response.status);
    console.log("CONTENT TYPE:", response.headers.get("content-type"));

    if (!response.ok) {

        // Error responses from your API are JSON,
        // so parse JSON only when the request failed.
        let errorMessage = "Request failed.";

        try {
            const result = await response.json();

            errorMessage =
                result.errors?.join("\n") ||
                result.message ||
                errorMessage;

        } catch (e) {
            errorMessage = await response.text();
        }

        throw new Error(errorMessage);
    }

    // SUCCESS = ZIP binary data
    return await response.blob();
}


const csvToJsonBtn =
document.getElementById(
"csvToJsonBtn"
);


csvToJsonBtn.addEventListener(
"click",
csvToJson
);

async function csvToJson()
{ 
    hideDownloadModal();
    const result =

        await callApi(

            "csv-to-json"

        );

    output.value =

        result.data.jsonContent;
        currentDownloadType = "json";
        text = result.data.jsonContent;
}

csvFile.addEventListener(

"change",

function(e)
{

    const file=e.target.files[0];

    if(!file)return;

    const reader=new FileReader();

    reader.onload=function(ev)
    {
           console.log("CSV FILE CONTENT:");

    console.log(e.target.result);
       inputJson.value=ev.target.result;

    };

    reader.readAsText(file);

});

// function renderCsvTable(csv)
// {
//     const rows = csv.trim().split(/\r?\n/);

//     if(rows.length===0)return;

//     const headers=rows[0].split(",");

//     let html="<table class='csv-table'>";

//     html+="<thead><tr>";

//     headers.forEach(h=>{

//         html+=`<th>${h}</th>`;

//     });

//     html+="</tr></thead>";

//     html+="<tbody>";

//     for(let i=1;i<rows.length;i++)
//     {
//         const cols=rows[i].split(",");

//         html+="<tr>";

//         cols.forEach(c=>{

//             html+=`<td>${c}</td>`;

//         });

//         html+="</tr>";
//     }

//     html+="</tbody></table>";

//     document.getElementById("csvTableContainer").innerHTML=html;
// }

async function removeDuplicateKeys()
{ hideDownloadModal();
    const result = await callApi(

        "remove-duplicate-keys"
    );

    output.value =
        result.data.cleanedContent;
}
async function flattenJson()
{
    hideDownloadModal();
    const result =
        await callApi("flatten");

    output.value =
        result.data.flattenedContent;
}

async function sortKeysJson() {

    hideDownloadModal();
    const result = await callApi("sort-keys");

    document.getElementById("output").value =
        result.data.sortedContent;
        
        text =  result.data.sortedContent;
}


async function callApi(endpoint) {

    const input = document
        .getElementById("input")
        .value;
console.log(input.length);
    const payload = {
        content: input
    };

    console.log("INPUT TEXT:");
    console.log(input);

    console.log("PAYLOAD:");
    console.log(payload);

    console.log("JSON SENT:");
    console.log(JSON.stringify(payload));

    const response = await fetch(
        `${API_BASE}/${endpoint}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)   // <-- use payload here
        }
    );

    const result = await response.json();

    console.log("SERVER RESPONSE:");
    console.log(result);

    if (!response.ok) {
    throw new Error(result.errors?.join("\n") || result.message);
}

    return result;
}

async function formatJson(){

    hideDownloadModal();
    try{

        const result = await callApi("format");

        document
            .getElementById("output")
            .value = result.data.formattedContent;

            text = result.data.formattedContent;

    }catch(e){

        alert(e.message);

    }

}

async function minifyJson(){

    try{
        hideDownloadModal();

        const result = await callApi("minify");

        document
            .getElementById("output")
            .value = result.data.minifiedContent;

            text = result.data.minifiedContent;

    }catch(e){

        alert(e.message);

    }

}

async function escapeJson(){

    hideDownloadModal();
    const result = await callApi("escape");

    if(result.success){

        output.value=result.data.escapedContent;

        text = result.data.escapedContent;

    }else{

        alert(result.message);

    }

}

async function unescapeJson() {

    try {
        hideDownloadModal();

        const result =
            await callUnEscapeApi("unescape");


        console.log(
            "Unescape result:",
            result
        );


        if (
            result.success &&
            result.data &&
            typeof result.data.unescapedContent === "string"
        ) {

            output.value =
                result.data.unescapedContent;

            text =
                result.data.unescapedContent;

            return;
        }


        throw new Error(
            result.message ||
            "Unable to unescape JSON."
        );

    } catch (error) {

        console.error(
            "Unescape JSON error:",
            error
        );

        alert(
            error.message ||
            "Unable to unescape JSON."
        );
    }
}


async function callUnEscapeApi(endpoint) {

    const inputElement =
        document.getElementById("input");


    if (!inputElement) {

        throw new Error(
            'Input element with id="input" was not found.'
        );
    }


    const input =
        inputElement.value;


    console.log(
        "INPUT TEXT:"
    );

    console.log(
        input
    );


    console.log(
        "INPUT LENGTH:",
        input.length
    );


    const payload = {
        content: input
    };


    console.log(
        "PAYLOAD:"
    );

    console.log(
        payload
    );


    console.log(
        "JSON SENT:"
    );

    console.log(
        JSON.stringify(payload)
    );


    /*
    ============================================
    REQUEST
    ============================================
    */

    const response =
        await fetch(
            `${API_BASE}/${endpoint}`,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify(payload)
            }
        );


    /*
    ============================================
    READ RESPONSE
    ============================================
    */

    const responseText =
        await response.text();


    console.log(
        "RAW SERVER RESPONSE:"
    );

    console.log(
        responseText
    );


    /*
    ============================================
    PARSE JSON
    ============================================
    */

    let result;

    try {

        result =
            JSON.parse(
                responseText
            );

    } catch (error) {

        console.error(
            "Invalid JSON response from server:",
            responseText
        );

        throw new Error(
            "Server returned an invalid response."
        );
    }


    console.log(
        "SERVER RESPONSE:"
    );

    console.log(
        result
    );


    /*
    ============================================
    HTTP ERROR
    ============================================
    */

    if (!response.ok) {

        const errorMessage =
            result.errors?.join("\n") ||
            result.message ||
            "API request failed.";

        throw new Error(
            errorMessage
        );
    }


    return result;
}

async function validateJson(){

    hideDownloadModal();
     const result = await callApi("validate");
    if(result.success){

        alert("✅ JSON is valid.");

    }else{

        alert(result.errors.join("\n"));

    }

}

function clearEditor() {

    hideDownloadModal();
    inputJson.value = "";

    outputJson.value = "";

    inputJson.focus();

}


async function copyOutput() {

    hideDownloadModal();
    if (outputJson.value === "") {

        alert("Nothing to copy.");

        return;

    }

    await navigator.clipboard.writeText(outputJson.value);

    alert("Copied.");

}


function downloadJson() {

    hideDownloadModal();
  //  const text = outputJson.value.trim();

    if (!text) {

        alert("Nothing to download.");

        return;

    }

    let filename = "output.txt";

   // let mime = "text/plain";
   let mime = "application/json";

    if (currentDownloadType === "json") {

        filename = "output.json";
        mime = "application/json";

    }

    else if (currentDownloadType === "csv") {

        filename = "output.csv";
        mime = "text/csv";

    }

    const blob = new Blob(
        [text],
        {
            type: mime
        }
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = filename;

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    URL.revokeObjectURL(url);

}

// function openDownloadModal() {

//     const modal =
//         document.getElementById(
//             "downloadModal"
//         );

//     if (!modal) {

//         console.error(
//             "downloadModal not found."
//         );

//         return;
//     }


//     /*
//     Default filename
//     */

//     const filenameInput =
//         document.getElementById(
//             "downloadFileName"
//         );

//     if (filenameInput) {

//         filenameInput.value =
//             "output";
//     }


//     /*
//     Default selected format
//     */

//     document
//         .querySelectorAll(
//             ".download-type"
//         )
//         .forEach(button => {

//             button.classList.remove(
//                 "active"
//             );

//         });


//     const csvButton =
//         document.querySelector(
//             '.download-type[data-type="csv"]'
//         );

//     if (csvButton) {

//         csvButton.classList.add(
//             "active"
//         );
//     }


//     /*
//     Set current type
//     */

//     currentDownloadType =
//         "csv";


//     /*
//     Show modal
//     */

//     modal.style.display =
//         "flex";
// }


function closeDownloadModal() {

    const modal =
        document.getElementById(
            "downloadModal"
        );

    if (modal) {

        modal.style.display =
            "none";
    }
}

document
    .querySelectorAll(
        ".download-type"
    )
    .forEach(button => {

        button.addEventListener(
            "click",
            function () {

                /*
                Remove previous selection
                */

                document
                    .querySelectorAll(
                        ".download-type"
                    )
                    .forEach(btn => {

                        btn.classList.remove(
                            "active"
                        );

                    });


                /*
                Select current button
                */

                this.classList.add(
                    "active"
                );


                /*
                Store selected format
                */

                currentDownloadType =
                    this.dataset.type;


                console.log(
                    "Selected download type:",
                    currentDownloadType
                );
            }
        );

    });

document
    .getElementById(
        "confirmDownload"
    )
    .addEventListener(
        "click",
        async function () {

            try {

                if (!text) {

                    alert(
                        "Nothing to download."
                    );

                    return;
                }


                const filenameInput =
                    document.getElementById(
                        "downloadFileName"
                    );


                let filename =
                    filenameInput
                    ? filenameInput.value.trim()
                    : "output";


                if (!filename) {

                    filename =
                        "output";
                }


                /*
                Remove existing extension
                */

                filename =
                    filename.replace(
                        /\.[^/.]+$/,
                        ""
                    );


                /*
                ========================================
                CSV
                ========================================
                */

                if (
                    currentDownloadType === "csv"
                ) {

                    downloadBlob(
                        text,
                        `${filename}.csv`,
                        "text/csv;charset=utf-8"
                    );
                }


                /*
                ========================================
                TXT
                ========================================
                */

                else if (
                    currentDownloadType === "txt"
                ) {

                    downloadBlob(
                        text,
                        `${filename}.txt`,
                        "text/plain;charset=utf-8"
                    );
                }


                /*
                ========================================
                JSON
                ========================================
                */

                else if (
                    currentDownloadType === "json"
                ) {

                   const json = parseCsvToJson(text);


                    downloadBlob(
                        JSON.stringify(
                            json,
                            null,
                            4
                        ),
                        `${filename}.json`,
                        "application/json;charset=utf-8"
                    );
                }

                 else if (
                    currentDownloadType === "pdf"
                ) {

                     downloadPdf();

                        return;
                }
                /*
                ========================================
                OTHER FORMATS
                ========================================
                */

                else {

                    alert(
                        `${currentDownloadType.toUpperCase()} download is not implemented yet.`
                    );

                    return;
                }


                /*
                Close modal
                */

                closeDownloadModal();

            } catch (error) {

                console.error(
                    "Download error:",
                    error
                );

                alert(
                    error.message ||
                    "Download failed."
                );
            }
        }
    );

function downloadBlob(
    content,
    filename,
    mimeType
) {

    const blob =
        new Blob(
            [content],
            {
                type: mimeType
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const a =
        document.createElement(
            "a"
        );

    a.href =
        url;

    a.download =
        filename;


    document.body.appendChild(
        a
    );

    a.click();


    document.body.removeChild(
        a
    );


    URL.revokeObjectURL(
        url
    );
}

function parseCsvLine(line) {

    const result = [];

    let current = "";

    let insideQuotes =
        false;


    for (
        let i = 0;
        i < line.length;
        i++
    ) {

        const char =
            line[i];


        /*
        Double quote
        */

        if (
            char === '"'
        ) {

            /*
            Escaped quote:
            ""
            */

            if (
                insideQuotes &&
                line[i + 1] === '"'
            ) {

                current += '"';

                i++;

            } else {

                insideQuotes =
                    !insideQuotes;
            }

            continue;
        }


        /*
        Comma outside quotes
        */

        if (
            char === "," &&
            !insideQuotes
        ) {

            result.push(
                current
            );

            current = "";

            continue;
        }


        current += char;
    }


    result.push(
        current
    );


    return result;
}


function renderCsvTable(csv) {

    if (
        !csv ||
        !csv.trim()
    ) {

        return;
    }


    const rows =
        csv
            .trim()
            .split(/\r?\n/);


    if (
        rows.length === 0
    ) {

        return;
    }


    const headers =
        parseCsvLine(
            rows[0]
        );


    let html =
        "<table class='csv-table'>";


    /*
    ============================================
    HEADER
    ============================================
    */

    html +=
        "<thead><tr>";


    headers.forEach(
        header => {

            html +=
                `<th>${escapeHtml(header)}</th>`;

        }
    );


    html +=
        "</tr></thead>";


    /*
    ============================================
    BODY
    ============================================
    */

    html +=
        "<tbody>";


    for (
        let i = 1;
        i < rows.length;
        i++
    ) {

        const cols =
            parseCsvLine(
                rows[i]
            );


        html +=
            "<tr>";


        headers.forEach(
            (_, index) => {

                const value =
                    cols[index] ?? "";


                html +=
                    `<td>${escapeHtml(value)}</td>`;

            }
        );


        html +=
            "</tr>";
    }


    html +=
        "</tbody>";


    html +=
        "</table>";


    /*
    ============================================
    DISPLAY
    ============================================
    */

    const container =
        document.getElementById(
            "csvTableContainer"
        );


    if (container) {

        container.innerHTML =
            html;
    }
}


function escapeHtml(value) {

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

function showDownloadModal() {


const modal =
    document.getElementById("downloadModal");

if (!modal) {
    console.error("downloadModal not found.");
    return;
}

modal.style.display = "flex";


}

function hideDownloadModal() {


const modal =
    document.getElementById("downloadModal");

if (!modal) {
    return;
}

modal.style.display = "none";


}

function downloadPdf() {

const container =
    document.getElementById("csvTableContainer");

if (!container) {

    alert("CSV table not found.");

    return;

}

const table =
    container.querySelector("table");

if (!table) {

    alert("Nothing to download.");

    return;

}

const fileNameInput =
    document.getElementById("downloadFileName");

let fileName =
    fileNameInput?.value.trim() || "output";

if (!fileName.toLowerCase().endsWith(".pdf")) {

    fileName += ".pdf";

}

const {
    jsPDF
} = window.jspdf;

const doc =
    new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4"
    });


/*
--------------------------------
TITLE
--------------------------------
*/

doc.setFontSize(16);

doc.text(
    fileName.replace(/\.pdf$/i, ""),
    14,
    15
);


/*
--------------------------------
CONVERT HTML TABLE TO PDF
--------------------------------
*/

doc.autoTable({

    html: table,

    startY: 22,

    theme: "grid",

    styles: {
        fontSize: 8,
        cellPadding: 3,
        overflow: "linebreak"
    },

    headStyles: {
        fillColor: [52, 73, 94],
        textColor: [255, 255, 255],
        fontStyle: "bold"
    },

    alternateRowStyles: {
        fillColor: [245, 245, 245]
    },

    margin: {
        top: 22,
        left: 10,
        right: 10,
        bottom: 10
    },

    didDrawPage: function (data) {

        const pageNumber =
            doc.internal.getNumberOfPages();

        doc.setFontSize(8);

        doc.text(
            "Page " + pageNumber,
            doc.internal.pageSize.getWidth() - 25,
            doc.internal.pageSize.getHeight() - 8
        );

    }

});


/*
--------------------------------
DOWNLOAD
--------------------------------
*/

doc.save(fileName);

}

function parseCsvToJson(csv) {

const rows = csv
    .trim()
    .split(/\r?\n/);

if (rows.length === 0) {
    return [];
}

/*
Parse a CSV line while respecting
quoted values containing commas.
*/
function parseCsvLine(line) {

    const values = [];
    let value = "";
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {

        const char = line[i];

        if (char === '"') {

            if (
                insideQuotes &&
                line[i + 1] === '"'
            ) {

                value += '"';
                i++;

            } else {

                insideQuotes =
                    !insideQuotes;

            }

        } else if (
            char === "," &&
            !insideQuotes
        ) {

            values.push(value);
            value = "";

        } else {

            value += char;

        }
    }

    values.push(value);

    return values;
}


const headers =
    parseCsvLine(rows[0]);


const result = [];


for (
    let i = 1;
    i < rows.length;
    i++
) {

    if (!rows[i].trim()) {
        continue;
    }

    const values =
        parseCsvLine(rows[i]);

    const item = {};


    headers.forEach(
        (header, index) => {

            let value =
                values[index] ?? "";

            /*
            Convert JSON arrays/objects
            stored inside CSV cells back
            into real JSON values.
            */

            if (
                typeof value === "string" &&
                (
                    value.trim().startsWith("[") ||
                    value.trim().startsWith("{")
                )
            ) {

                try {

                    value =
                        JSON.parse(value);

                } catch (e) {
                    // Keep as string
                }

            }

            /*
            Convert primitive values
            */

            if (
                value === "true"
            ) {

                value = true;

            } else if (
                value === "false"
            ) {

                value = false;

            } else if (
                value !== "" &&
                !isNaN(value)
            ) {

                value = Number(value);

            }

            item[header] = value;

        }
    );


    result.push(item);
}


return result;


}

});

document.querySelectorAll(".download-type")
    .forEach(button => {

        button.addEventListener("click", function () {

            document
                .querySelectorAll(".download-type")
                .forEach(btn =>
                    btn.classList.remove("selected")
                );

            this.classList.add("selected");

            currentDownloadType =
                this.dataset.type;

        });

    });

// JSON Formatter portal deep links: focus only; never activate controls.
document.addEventListener("DOMContentLoaded", function () {
    const operation =
        new URLSearchParams(window.location.search).get("operation") || "";

    if (!operation) return;

    const target = document.getElementById(operation);

    if (target) {
        target.focus();
        target.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    } else {
        console.warn("Portal operation control not found:", operation);
    }
});
