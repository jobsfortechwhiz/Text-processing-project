document.addEventListener("DOMContentLoaded", () => {
let currentDownloadType = "txt";
const inputJson = document.getElementById("input");
const outputJson = document.getElementById("output");

const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
var downloadBtn = document.getElementById("downloadBtn");

const clearBtn2 = document.getElementById("clearBtn2");
const copyBtn2 = document.getElementById("copyBtn2");
 downloadBtn = document.getElementById("downloadBtn2");

const csvFile = document.getElementById("csvFile");
//const API_BASE = "http://10.131.97.61:8080/api/v1/text/json";
// const API_BASE = "http://127.0.0.1:8080/api/v1/text/json";
const API_BASE = "http://[::1]:8080/api/v1/text/json";
window.jsonToBson = jsonToBson;
window.bsonToJson = bsonToJson;
window.jsonToPython = jsonToPython;
window.javascriptToJson = javascriptToJson;

window.jsonToJavaScript = jsonToJavaScript;
window.jsonToTypeScript = jsonToTypeScript;
window.typeScriptToJson = typeScriptToJson;
window.jsonToCSharp = jsonToCSharp;
window.cSharpToJson = cSharpToJson;

window.jsonToPhp = jsonToPhp;
window.phpToJson = phpToJson;
window.jsonToCPlusPlus = jsonToCPlusPlus;
window.cPlusPlusToJson = cPlusPlusToJson;

window.jsonToGo = jsonToGo;
window.goToJson = goToJson;
window.kotlinToJson = kotlinToJson;
window.jsonToKotlin = jsonToKotlin;

clearBtn.addEventListener("click", clearEditor);
copyBtn.addEventListener("click", copyOutput);
//downloadBtn.addEventListener("click", downloadJson);

clearBtn2.addEventListener("click", clearEditor);
copyBtn2.addEventListener("click", copyOutput);

document
.getElementById("csvToSqlBtn")
.addEventListener("click",csvToSql);

document
.getElementById("sqlToCsvBtn")
.addEventListener("click", sqlToCsv);

document
.getElementById("jsonToXmlBtn")
.addEventListener("click",jsonToXml);

document
.getElementById("xmlToJsonBtn")
.addEventListener("click",xmlToJson);

document
.getElementById("jsonToAvroBtn")
.addEventListener("click",jsonToAvro);

document
.getElementById("avroToJsonBtn")
.addEventListener("click",avroToJson);

document
.getElementById("jsonToBase64Btn")
.addEventListener("click",jsonToBase64);

document
.getElementById("jsonToSql")
.addEventListener("click",jsonToSql);

document
.getElementById("Base64ToJsonBtn")
.addEventListener("click",base64ToJson);

document
.getElementById("sqlToJsonBtn")
.addEventListener("click",sqlToJson);

jsonToYamlBtn.addEventListener(
"click",
jsonToYaml
);

yamlToJsonBtn.addEventListener(
"click",
yamlToJson
);

jsonToJavaBtn.addEventListener(
"click",
jsonToJava
);

javaToJsonBtn.addEventListener(

    "click",

    javaToJson

);

document
.getElementById("jsonToProperties")
.addEventListener("click",jsonToProperties);

document
.getElementById("propertiesToJsonBtn")
.addEventListener("click",propertiesToJson);

document
    .getElementById("btn-json-to-ini")
    .addEventListener(
        "click",
        jsonToIni
    );

document
    .getElementById("btn-ini-to-json")
    .addEventListener(
        "click",
        iniToJson
    );

    document
.getElementById("btn-json-to-hcl")
.addEventListener(
    "click",
    jsonToHcl
);

document
.getElementById("btn-hcl-to-json")
.addEventListener(
    "click",
    hclToJson
);

document
.getElementById("btn-json-to-graphql")
.addEventListener(
    "click",
    jsonToGraphql
);

document
.getElementById("btn-graphql-to-json")
.addEventListener(
    "click",
    graphqlToJson
);

document
.getElementById("btn-json-to-excel")
.addEventListener(
    "click",
    jsonToExcel
);

document
.getElementById("btn-excel-to-json")
.addEventListener(
    "click",
    excelToJson
);


async function excelToJson() {

    try {

        const fileInput =
            document.getElementById("csvFile");

        if (!fileInput) {

            throw new Error(
                'File input with id="csvFile" was not found.'
            );
        }


        const file =
            fileInput.files[0];


        if (!file) {

            alert("Choose an Excel file.");

            return;
        }


        console.log("Selected file:", file.name);
        console.log("File type:", file.type);
        console.log("File size:", file.size);


        /*
        ============================================
        CREATE FORM DATA
        ============================================
        */

        const formData =
            new FormData();

        formData.append(
            "file",
            file
        );


        /*
        ============================================
        SEND REQUEST
        ============================================
        */

        const response =
            await fetch(
                `${API_BASE}/excel-to-json`,
                {
                    method: "POST",
                    body: formData
                }
            );


        /*
        ============================================
        READ RESPONSE SAFELY
        ============================================
        */

        const responseText =
            await response.text();

        console.log(
            "Raw server response:",
            responseText
        );


        let result;

        try {

            result =
                JSON.parse(
                    responseText
                );

        } catch (error) {

            console.error(
                "Server did not return JSON:",
                responseText
            );

            throw new Error(
                "Server returned an invalid response. Check the CodeIgniter/PHP error log."
            );
        }


        /*
        ============================================
        SERVER ERROR
        ============================================
        */

        if (!response.ok) {

            const message =
                result.errors?.join("\n") ||
                result.message ||
                "Excel to JSON conversion failed.";

            throw new Error(
                message
            );
        }


        /*
        ============================================
        SUCCESS
        ============================================
        */

        if (
            !result.data ||
            typeof result.data.jsonContent !== "string"
        ) {

            throw new Error(
                "Server response does not contain jsonContent."
            );
        }


        outputJson.value =
            result.data.jsonContent;


        console.log(
            "Generated JSON:",
            result.data.jsonContent
        );

    } catch (error) {

        console.error(
            "Excel to JSON error:",
            error
        );

        alert(
            error.message ||
            "Excel to JSON conversion failed."
        );
    }
}



async function jsonToExcel() {

    const response = await fetch(

        `${API_BASE}/json-to-excel`,

        {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

                content: inputJson.value

            })

        }

    );

    if (!response.ok) {

        alert("Excel conversion failed.");

        return;

    }

    const blob = await response.blob();

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = "output_excel.zip";

    document.body.appendChild(a);

    a.click();

    a.remove();

    URL.revokeObjectURL(url);

}

async function graphqlToJson(){

    const res=await callApi(

        "graphql-to-json",

        {

            content:inputJson.value

        }

    );

    outputJson.value=

        res.data.jsonContent;

    currentDownloadType="json";

}   

async function jsonToGraphql(){

    const res = await callApi(

        "json-to-graphql",

        {

            content:inputJson.value

        }

    );

    outputJson.value =

        res.data.graphqlContent;

    currentDownloadType = "graphql";

}
async function hclToJson(){

    const res = await callApi(

        "hcl-to-json",

        {

            content:inputJson.value

        }

    );

    outputJson.value =

        res.data.jsonContent;

    currentDownloadType = "json";

}

async function jsonToHcl(){

    const res = await callApi(

        "json-to-hcl",

        {

            content:inputJson.value

        }

    );

    outputJson.value =

        res.data.hclContent;

    currentDownloadType = "hcl";

}

async function jsonToIni(){

    const result = await callApi(

        "json-to-ini",

       inputJson.value,

        "iniContent"

    );

     outputJson.value = result.data.iniContent;

}

async function iniToJson() {

    const result = await callApi(

        "ini-to-json",

       inputJson.value,

        "jsonContent"

    );

    outputJson.value = result.data.jsonContent;

}

async function sqlToJson(){

    const res = await callApi(

        "sql-to-json",

        {

            content:inputJson.value

        }

    );
alert(JSON.stringify(res.errors));
    outputJson.value =

        res.data.jsonContent;

    currentDownloadType = "json";

}

async function jsonToProperties(){

    const res = await callApi(

        "json-to-properties",

        {

            content:inputJson.value

        }

    );

    outputJson.value =

        res.data.propertiesContent;

    currentDownloadType="properties";

}

async function propertiesToJson(){

    const res = await callApi(

        "properties-to-json",

        {

            content:inputJson.value

        }

    );

    outputJson.value =

        res.data.jsonContent;

    currentDownloadType="json";

}

async function jsonToSql(){

    const res = await callApi(

        "json-to-sql",

        {

            content:inputJson.value

        }

    );

    outputJson.value =
        res.data.sqlContent;

    currentDownloadType="sql";

}

async function avroToJson(){

    const res = await callApi(

        "avro-to-json",

        {

            content:inputJson.value

        }

    );

    outputJson.value =

        res.data.jsonContent;

    currentDownloadType="json";

}

async function jsonToAvro(){

    const res = await callApi(

        "json-to-avro",

        {

            content:inputJson.value

        }

    );

    outputJson.value =

        res.data.schemaContent;

    currentDownloadType="avsc";

}

async function base64ToJson(){

    const res=await callApi(

        "base64-to-json",

        {
            content:inputJson.value
        }

    );

    outputJson.value=res.data.jsonContent;

    currentDownloadType="json";

}

async function jsonToBase64(){

    const res = await callApi(

        "json-to-base64",

        {

            content: inputJson.value

        }

    );

    outputJson.value =

        res.data.Base64Content;

    currentDownloadType = "txt";

}

async function javaToJson(){

    const res = await callApi(

        "java-class-to-json",

        {

            content: inputJson.value

        }

    );

    outputJson.value =

        res.data.jsonContent;

    currentDownloadType = "json";

}


async function jsonToYaml() {

    const res = await callApi(
        "json-to-yaml",
        {
            content: inputJson.value
        }
    );

    outputJson.value =
        res.data.yamlContent;

}

async function yamlToJson() {

    const response = await callApi(

        "yaml-to-json",

        {
            content: inputJson.value
        }

    );

    console.log(response);

    console.log(response.data);

    console.log(response.data.jsonContent);

    outputJson.value = response.data.jsonContent;

}

async function jsonToJava() {
    try {

        const content =
            document.getElementById("input").value.trim();

        if (!content) {
            alert("Please enter JSON.");
            return;
        }

        const payload = {
            content: content
        };

        console.log("PAYLOAD:", payload);
        console.log("JSON SENT:", JSON.stringify(payload));

       const response = await callApi(
    "json-to-java-class",
    payload
);

        console.log("SERVER RESPONSE:", response);

        if (!response || !response.success) {

            throw new Error(
                response?.errors?.join(", ") ||
                "Java conversion failed."
            );
        }

        /*
         * IMPORTANT:
         * Backend returns javaContent,
         * NOT javaCode.
         */
        const javaCode =
            response.javaContent || "";

        if (!javaCode.trim()) {
            throw new Error(
                "Conversion succeeded, but server returned empty Java code."
            );
        }

        /*
         * Put generated Java into output textarea
         */
        document.getElementById("output").value =
            javaCode;

        /*
         * Download Java file
         */
        const blob =
            new Blob(
                [javaCode],
                {
                    type: "text/plain;charset=utf-8"
                }
            );

        const url =
            URL.createObjectURL(blob);

        const a =
            document.createElement("a");

        a.href = url;
        a.download =
            response.filename ||
            "Root.java";

        document.body.appendChild(a);

        a.click();

        a.remove();

        URL.revokeObjectURL(url);

    } catch (error) {

        console.error(
            "JSON TO JAVA ERROR:",
            error
        );

        alert(
            error.message ||
            "Java conversion failed."
        );
    }
}

window.jsonToJava = jsonToJava;

async function jsonToXml(){

    const result =
        await callApi("json-to-xml");

    output.value =
        result.data.xmlContent;

    currentDownloadType="xml";
}

async function xmlToJson(){

    const result =
        await callApi("xml-to-json");

    output.value =
        result.data.jsonContent;

    currentDownloadType="json";
}

downloadBtn.addEventListener("click", () => {

   const content = outputJson.value.trim();

    if(content===""){

        alert("Nothing to download.");

        return;

    }

    const formats =

        currentDownloadType==="csv"

        ?

        [

            "csv",
            "xlsx",
            "txt",
            "pdf"

        ]

        :

        [

            "json",
            "txt",
            "xml",
            "yaml",
            "pdf",
            "docx"

        ];

window.openDownloadModal({

    filename: "output",

    content: content,

    supportedFormats: formats

});


});



const jsonToCsvBtn =
document.getElementById(
"jsonToCsvBtn"
);

jsonToCsvBtn.addEventListener(
"click",
jsonToCsv
);

document.getElementById(
"jsonToTsvBtn"
).addEventListener(
"click",
jsonToTsv
);

document.getElementById(
"jsonToMarkdownBtn"
).addEventListener(
"click",
jsonToMarkdown
);

document.getElementById(
"MarkdownTojsonBtn"
).addEventListener(
"click",
MarkdownToJson
);
document.getElementById(
"HtmlTojsonBtn"
).addEventListener(
"click",
HtmlToJson

);

document.getElementById(
"jsonToHtmlBtn"
).addEventListener(
"click",
jsonToHtml
);

document.getElementById(
    "TsvTojsonBtn"
).addEventListener(
    "click",
    TsvToJson
);

async function HtmlToJson()
{

    const result =

        await callApi(

            "html-to-json"

        );


       output.value = result.jsonContent;

    currentDownloadType =

        "json";

}


async function MarkdownToJson()
{

    const result =

        await callApi(

            "markdown-to-json"

        );

     output.value = result.jsonContent;

    currentDownloadType =

        "json";

}

async function TsvToJson()
{
    try {

        const result =
            await callApi(
                "tsv-to-json"
            );

        console.log(
            "TSV result:",
            result
        );

        if (!result.success) {

            console.log(
                "errors:",
                result.errors
            );

            alert(
                (result.errors || []).join("\n")
            );

            return;
        }

        output.value =
            result.json;

        currentDownloadType =
            "json";

    }
    catch (error) {

        console.error(
            "TSV to JSON failed:",
            error
        );

        alert(
            error.message ||
            "TSV to JSON conversion failed."
        );
    }
}



async function jsonToHtml()
{
    const input = inputJson.value;

    const response = await fetch(

        `${API_BASE}/json-to-html`,

        {

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                content:input

            })

        }

    );

    if(!response.ok)
    {
        alert("Html conversion failed.");
        return;
    }

    const blob =
        await response.blob();

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

   a.download =
"output_html.zip";

    document.body.appendChild(a);

    a.click();

    a.remove();

    URL.revokeObjectURL(url);

}

async function jsonToMarkdown()
{
    const input = inputJson.value;

    const response = await fetch(

        `${API_BASE}/json-to-markdown`,

        {

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                content:input

            })

        }

    );

    if(!response.ok)
    {
        alert("Markdown conversion failed.");
        return;
    }

    const blob =
        await response.blob();

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

   a.download =
"output_md.zip";

    document.body.appendChild(a);

    a.click();

    a.remove();

    URL.revokeObjectURL(url);

}

async function jsonToTsv()
{
    const input = inputJson.value;

    const response = await fetch(

        `${API_BASE}/json-to-tsv`,

        {

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                content:input

            })

        }

    );

    if(!response.ok)
    {
        alert("TSV conversion failed.");
        return;
    }

    const blob =
        await response.blob();

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

   a.download =
"output_tsv.zip";

    document.body.appendChild(a);

    a.click();

    a.remove();

    URL.revokeObjectURL(url);

}

async function jsonToCsv()
{
    const input = inputJson.value;

    const response = await fetch(

        `${API_BASE}/json-to-csv`,

        {

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                content:input

            })

        }

    );

    if(!response.ok)
    {
        alert("CSV conversion failed.");
        return;
    }

    const blob =
        await response.blob();

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

    a.download = "output_csv.zip";

    document.body.appendChild(a);

    a.click();

    a.remove();

    URL.revokeObjectURL(url);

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
    const result =

        await callApi(

            "csv-to-json"

        );

    output.value =

        result.data.jsonContent;
        currentDownloadType = "json";
       
}

csvFile.addEventListener(

"change",

function(e)
{

    const file=e.target.files[0];

    if(!file)return;

    const reader=new FileReader();

    reader.onload = function(ev)
{
    console.log("CSV FILE CONTENT:");

    console.log(ev.target.result);

    inputJson.value = ev.target.result;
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


function clearEditor() {

    inputJson.value = "";

    outputJson.value = "";

    inputJson.focus();

}


async function copyOutput() {

    if (outputJson.value === "") {

        alert("Nothing to copy.");

        return;

    }

    await navigator.clipboard.writeText(outputJson.value);

    alert("Copied.");

}

function downloadJson(){

    const content = outputJson.value.trim();

    if(content===""){

        alert("Nothing to download.");

        return;

    }

    const formats =

        currentDownloadType==="csv"

        ?

        [

            "csv",
            "xlsx",
            "txt",
            "pdf"

        ]

        :

        [

            "json",
            "txt",
            "xml",
            "yaml",
            "pdf",
            "docx"

        ];

    openDownloadModal({

        filename:"output",

        content:content,

        supportedFormats:formats

    });

}

document.addEventListener("DOMContentLoaded", function () {

    const jsonToBsonBtn =
        document.getElementById("jsonToBsonBtn");

    const bsonToJsonBtn =
        document.getElementById("bsonToJsonBtn");


    if (jsonToBsonBtn) {

        jsonToBsonBtn.addEventListener(
            "click",
            jsonToBson
        );

    }


    if (bsonToJsonBtn) {

        bsonToJsonBtn.addEventListener(
            "click",
            bsonToJson
        );

    }

});

async function bsonToJson() {

    const file =
        document.getElementById("csvFile")?.files[0];

    if (!file) {

        alert("Please select a BSON file.");

        return;
    }

    const formData =
        new FormData();

    formData.append(
        "file",
        file
    );

    console.log(
        "BSON FILE:",
        file.name,
        file.size
    );

    const result =
        await callBsonApi(
            "bson-to-json",
            formData
        );

    if (!result.success) {

        alert(
            (result.errors || []).join("\n") ||
            "BSON to JSON conversion failed."
        );

        return;
    }

    console.log(
        "JSON RECEIVED FROM BSON:"
    );

    console.log(
        result.jsonContent
    );

    /*
     * Put converted JSON into
     * the SAME textarea used by
     * your other converters.
     */
    const textarea =
        document.getElementById("input");

    if (!textarea) {

        console.error(
            'Textarea with id="input" was not found.'
        );

        alert(
            'Output textarea with id="input" was not found.'
        );

        return;
    }

      const output =
        document.getElementById("output");

    if (!output) {

        console.error(
            'Textarea with id="output" not found.'
        );

        return;
    }

    output.value =
        result.jsonContent || "";

    output.dispatchEvent(
        new Event("input", {
            bubbles: true
        })
    );

    console.log(
        "JSON successfully written to textarea."
    );

     /*
     * =====================================
     * 2. DOWNLOAD JSON FILE
     * =====================================
     */

    const jsonBlob =
        new Blob(
            [
                result.jsonContent || ""
            ],
            {
                type: "application/json;charset=utf-8"
            }
        );

    const url =
        URL.createObjectURL(jsonBlob);

        const a =
        document.createElement("a");

    a.href = url;

    a.download =
        "output.json";

    document.body.appendChild(a);

    a.click();

    a.remove();

    URL.revokeObjectURL(url);

    console.log(
        "JSON output displayed and downloaded."
    );
}


async function jsonToBson() {

    const file = document.getElementById("csvFile")?.files[0];
    const text = document.getElementById("input")?.value.trim();

    const formData = new FormData();

    if (file) {

        formData.append("file", file);

    } else if (text !== "") {

        formData.append("content", text);

    } else {

        alert("Please enter JSON content or select a JSON file.");
        return;
    }

    const result = await callBsonApi(
        "json-to-bson",
        formData
    );

    if (!result.success) {

        alert(
            (result.errors || []).join("\n") ||
            "JSON to BSON conversion failed."
        );

        return;
    }

    console.log("BSON conversion successful.");

    /*
     * BSON is binary.
     * Therefore don't display it in the textarea.
     */

    if (!result.bsonBase64) {

        alert("BSON was generated but no BSON data was returned.");

        return;
    }

    const output =
        document.getElementById("output");

    if (output) {

        output.value =
            result.bsonBase64 || "";

        output.dispatchEvent(
            new Event("input", {
                bubbles: true
            })
        );
    }
    /*
     * Base64 -> binary
     */

    const binary = atob(result.bsonBase64);

    const bytes = new Uint8Array(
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

    /*
     * Create BSON file
     */

    const blob = new Blob(
        [bytes],
        {
            type: "application/octet-stream"
        }
    );

    /*
     * Download automatically
     */

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

    a.download =
        result.filename ||
        "output.bson";

    document.body.appendChild(a);

    a.click();

    a.remove();

    URL.revokeObjectURL(url);

    console.log(
        "BSON file downloaded:",
        a.download
    );
}



function downloadBson(base64, filename = "converted.bson")
{
    const binary = atob(base64);

    const bytes = new Uint8Array(
        binary.length
    );

    for (let i = 0; i < binary.length; i++) {

        bytes[i] =
            binary.charCodeAt(i);
    }

    const blob =
        new Blob(
            [bytes],
            {
                type: "application/octet-stream"
            }
        );

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

    a.download = filename;

    document.body.appendChild(a);

    a.click();

    a.remove();

    URL.revokeObjectURL(url);
}


async function callBsonApi(action, formData = null) {

    const url = API_BASE + "/" + action;

    console.log("BSON API URL:", url);

    let response;

    if (formData) {

        response = await fetch(url, {
            method: "POST",
            body: formData
        });

    } else {

        response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({})
        });

    }

    const raw = await response.text();

    console.log("HTTP STATUS:", response.status);
    console.log("RAW SERVER RESPONSE:");
    console.log(raw);

    let result;

    try {

        result = JSON.parse(raw);

    } catch (e) {

        throw new Error(
            "Server returned non-JSON response. HTTP " +
            response.status +
            "\n\n" +
            raw
        );

    }

    console.log("PARSED SERVER RESPONSE:");
    console.log(result);

    if (!response.ok) {

        throw new Error(
            (result.errors || []).join("\n") ||
            result.message ||
            "Server error"
        );

    }

    return result;
}

async function jsonToPython() {

    const file =
        document.getElementById("csvFile")?.files[0];

    const text =
        document.getElementById("input")?.value.trim();

    const formData = new FormData();

    if (file) {

        formData.append("file", file);

    } else if (text !== "") {

        formData.append("content", text);

    } else {

        alert(
            "Please enter JSON content or select a JSON file."
        );

        return;
    }

    try {

        const result = await callJsonPythonApi(
            "json-to-python",
            formData
        );

        if (!result.success) {

            alert(
                (result.errors || []).join("\n")
            );

            return;
        }

        const pythonContent =
            result.pythonContent || "";

        // Show generated Python in existing output textarea
        const output =
            document.getElementById("output");

        if (output) {
            output.value = pythonContent;
        }

        // Download the same generated Python file
        const blob = new Blob(
            [pythonContent],
            {
                type: "text/x-python"
            }
        );

        const url =
            URL.createObjectURL(blob);

        const a =
            document.createElement("a");

        a.href = url;

        a.download =
            result.filename ||
            "output.py";

        document.body.appendChild(a);

        a.click();

        a.remove();

        URL.revokeObjectURL(url);

    } catch (error) {

        console.error(
            "JSON TO PYTHON ERROR:",
            error
        );

        alert(error.message);
    }
}


function downloadTextFile(
    content,
    filename,
    mimeType = "text/plain"
) {

    const blob =
        new Blob(
            [content],
            {
                type: mimeType +
                    ";charset=utf-8"
            }
        );

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;
    a.download = filename;

    document.body.appendChild(a);

    a.click();

    a.remove();

    URL.revokeObjectURL(url);
}

async function callJsonPythonApi(
    action,
    formData
) {

    const url =
        API_BASE + "/" + action;

    console.log(
        "JSON → PYTHON API URL:",
        url
    );

    const response = await fetch(
        url,
        {
            method: "POST",
            body: formData
        }
    );

    const raw =
        await response.text();

    console.log(
        "HTTP STATUS:",
        response.status
    );

    console.log(
        "RAW SERVER RESPONSE:",
        raw
    );

    let result;

    try {

        result =
            JSON.parse(raw);

    } catch (error) {

        throw new Error(
            "Invalid server response: " +
            raw
        );
    }

    console.log(
        "PARSED SERVER RESPONSE:",
        result
    );

    if (!response.ok) {

        throw new Error(
            (result.errors || [])
                .join("\n") ||
            "Server error"
        );
    }

    return result;
}

async function pythonToJson() {

    const file =
        document.getElementById("csvFile")?.files[0];

    const text =
        document.getElementById("input")?.value.trim();

    const formData = new FormData();

    if (file) {

        formData.append("file", file);

    } else if (text !== "") {

        formData.append("content", text);

    } else {

        alert(
            "Please enter Python content or select a Python file."
        );

        return;
    }

    try {

        const result =
            await callPythonJsonApi(
                "python-to-json",
                formData
            );

        if (!result.success) {

            alert(
                (result.errors || []).join("\n")
            );

            return;
        }

        const jsonContent =
            result.jsonContent || "";

        /*
         * Show JSON in output textarea
         */
        const output =
            document.getElementById("output");

        if (output) {

            output.value =
                jsonContent;
        }

        /*
         * Download JSON simultaneously
         */
        const blob =
            new Blob(
                [jsonContent],
                {
                    type: "application/json"
                }
            );

        const url =
            URL.createObjectURL(blob);

        const a =
            document.createElement("a");

        a.href = url;

        a.download =
            result.filename ||
            "output.json";

        document.body.appendChild(a);

        a.click();

        a.remove();

        URL.revokeObjectURL(url);

    } catch (error) {

        console.error(
            "PYTHON TO JSON ERROR:",
            error
        );

        alert(error.message);
    }
}

window.pythonToJson = pythonToJson;

async function callPythonJsonApi(
    action,
    formData
) {

    const url =
        API_BASE + "/" + action;

    console.log(
        "PYTHON → JSON API URL:",
        url
    );

    const response =
        await fetch(
            url,
            {
                method: "POST",
                body: formData
            }
        );

    const raw =
        await response.text();

    console.log(
        "HTTP STATUS:",
        response.status
    );

    console.log(
        "RAW SERVER RESPONSE:",
        raw
    );

    let result;

    try {

        result =
            JSON.parse(raw);

    } catch (error) {

        throw new Error(
            "Invalid server response: " +
            raw
        );
    }

    console.log(
        "PARSED SERVER RESPONSE:",
        result
    );

    if (!response.ok) {

        throw new Error(
            (result.errors || [])
                .join("\n") ||
            "Server error"
        );
    }

    return result;
}

async function javascriptToJson() {

    const file =
        document.getElementById("csvFile")?.files[0];

    const text =
        document.getElementById("input")?.value.trim();

    const formData = new FormData();

    if (file) {

        formData.append("file", file);

    } else if (text !== "") {

        formData.append("content", text);

    } else {

        alert(
            "Please enter JavaScript content or select a JavaScript file."
        );

        return;
    }

    console.log("JAVASCRIPT SENT TO JSON:");
    console.log(file ? file.name : text);

    try {

        const result = await callJavaScriptJsonApi(
            "javascript-to-json",
            formData
        );

        if (!result.success) {

            alert(
                (result.errors || []).join("\n")
            );

            return;
        }

        /*
         * Put converted JSON into the existing
         * output textarea.
         */
        const output =
            document.getElementById("output");

        if (output) {

            output.value =
                result.jsonContent || "";
        }

        /*
         * Make converted JSON downloadable
         * at the same time.
         */
        const jsonContent =
            result.jsonContent || "";

        const blob =
            new Blob(
                [jsonContent],
                {
                    type: "application/json;charset=utf-8"
                }
            );

        const url =
            URL.createObjectURL(blob);

        const a =
            document.createElement("a");

        a.href = url;

        a.download =
            result.filename || "output.json";

        document.body.appendChild(a);

        a.click();

        a.remove();

        URL.revokeObjectURL(url);

    } catch (error) {

        console.error(
            "JAVASCRIPT TO JSON ERROR:",
            error
        );

        alert(
            error.message ||
            "JavaScript to JSON conversion failed."
        );
    }
}

async function callJavaScriptJsonApi(
    action,
    formData = null
) {

    const url =
        API_BASE + "/" + action;

    console.log(
        "JAVASCRIPT → JSON API URL:",
        url
    );

    let response;

    if (formData) {

        response = await fetch(url, {

            method: "POST",

            body: formData

        });

    } else {

        response = await fetch(url, {

            method: "POST",

            headers: {
                "Content-Type":
                    "application/json"
            },

            body: JSON.stringify({})
        });
    }

    console.log(
        "HTTP STATUS:",
        response.status
    );

    const raw =
        await response.text();

    console.log(
        "RAW SERVER RESPONSE:",
        raw
    );

    let result = null;

    if (raw.trim() !== "") {

        try {

            result =
                JSON.parse(raw);

        } catch (e) {

            console.error(
                "JSON RESPONSE PARSE ERROR:",
                e
            );

            throw new Error(
                "Invalid JSON response from server."
            );
        }
    }

    console.log(
        "PARSED SERVER RESPONSE:",
        result
    );

    if (!response.ok) {

        throw new Error(
            result?.errors?.join("\n") ||
            "Server error"
        );
    }

    if (!result) {

        throw new Error(
            "Empty response from server."
        );
    }

    return result;
}

function handleConversionOutput(result, defaultFilename) {

    console.log("========== CONVERSION RESULT ==========");
    console.log(result);
    console.log("RESULT KEYS:", Object.keys(result));

    for (const key of Object.keys(result)) {

        console.log(
            "KEY:",
            key,
            "VALUE:",
            result[key]
        );
    }

    const output =
        document.getElementById("output");

    /*
     * Find the first non-empty string returned
     * by the server, excluding filename/errors.
     */
    let content = "";

    for (const key of Object.keys(result)) {

        if (
            key === "filename" ||
            key === "errors" ||
            key === "success"
        ) {
            continue;
        }

        if (
            typeof result[key] === "string" &&
            result[key].trim() !== ""
        ) {

            content = result[key];

            console.log(
                "FOUND OUTPUT IN FIELD:",
                key
            );

            break;
        }
    }

    console.log("FINAL OUTPUT CONTENT:");
    console.log(content);

    if (!content) {

        alert(
            "Server returned success, but no output field was found. Check console RESULT KEYS."
        );

        return;
    }

    /*
     * Show in textarea
     */
    if (output) {

        output.value = content;

    }

    /*
     * Download
     */
    const filename =
        result.filename ||
        defaultFilename;

    const blob =
        new Blob(
            [content],
            {
                type: "text/plain;charset=utf-8"
            }
        );

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;
    a.download = filename;

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 1000);
}

function showCodeOutput(content, filename) {

    console.log("CODE OUTPUT:");
    console.log(content);

    const output =
        document.getElementById("output");

    if (!output) {
        console.error("Textarea #output not found.");
        return;
    }

    /*
     * Show generated code in textarea
     */
    output.value = content;

    /*
     * Also download it
     */
    const blob = new Blob(
        [content],
        {
            type: "text/plain;charset=utf-8"
        }
    );

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;
    a.download = filename;

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}
function getConversionFormData() {

    const file =
        document.getElementById("csvFile")?.files[0];

    const text =
        document.getElementById("input")?.value.trim();

    const formData = new FormData();

    if (file) {

        formData.append("file", file);

    } else if (text) {

        formData.append("content", text);

    } else {

        throw new Error(
            "Please enter content or select a file."
        );
    }

    return formData;
}

async function callConversionApi(action, formData) {

    const url = API_BASE + "/" + action;

    console.log("CONVERSION API URL:", url);

    let response;

    try {

        response = await fetch(url, {
            method: "POST",
            body: formData
        });

    } catch (error) {

        console.error("FETCH ERROR:", error);

        throw new Error(
            "Unable to connect to conversion API."
        );
    }

    const rawResponse = await response.text();

    console.log("HTTP STATUS:", response.status);
    console.log("RAW SERVER RESPONSE:", rawResponse);

    let result = {};

    try {

        result = rawResponse
            ? JSON.parse(rawResponse)
            : {};

    } catch (error) {

        console.error(
            "JSON RESPONSE PARSE ERROR:",
            error
        );

        throw new Error(
            "Invalid response received from server."
        );
    }

    console.log("PARSED SERVER RESPONSE:", result);

    if (!response.ok || !result.success) {

        throw new Error(
            (result.errors || []).join("\n") ||
            "Server error"
        );
    }

    return result;
}

async function callCodeJsonApi(
    action,
    formData
) {

    const url =
        API_BASE + "/" + action;

    console.log(
        "CODE → JSON API URL:",
        url
    );

    const response =
        await fetch(
            url,
            {
                method: "POST",
                body: formData
            }
        );

    console.log(
        "HTTP STATUS:",
        response.status
    );

    const raw =
        await response.text();

    console.log(
        "RAW SERVER RESPONSE:",
        raw
    );

    let result;

    try {

        result =
            JSON.parse(raw);

    } catch (error) {

        console.error(
            "INVALID SERVER JSON:",
            error
        );

        throw new Error(
            "Server returned invalid JSON."
        );
    }

    console.log(
        "PARSED SERVER RESPONSE:",
        result
    );

    if (!response.ok) {

        throw new Error(
            (result.errors || []).join("\n") ||
            "Server error"
        );
    }

    if (!result.success) {

        throw new Error(
            (result.errors || []).join("\n") ||
            "Conversion failed."
        );
    }

    return result;
}
function showJsonOutput(
    jsonContent,
    filename = "output.json"
) {

    console.log(
        "JSON OUTPUT:",
        jsonContent
    );

    if (!jsonContent) {

        throw new Error(
            "Server returned empty JSON content."
        );
    }

    const output =
        document.getElementById("output");

    if (!output) {

        throw new Error(
            "Textarea with id='output' was not found."
        );
    }

    /*
     * Show JSON in textarea
     */
    output.value =
        jsonContent;

    /*
     * Download JSON
     */
    const blob =
        new Blob(
            [jsonContent],
            {
                type:
                    "application/json;charset=utf-8"
            }
        );

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

    a.download =
        filename;

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    setTimeout(
        () => URL.revokeObjectURL(url),
        1000
    );
}

async function jsonToJavaScript() {

    try {

        const formData =
            getConversionFormData();

        const result =
            await callConversionApi(
                "json-to-javascript",
                formData
            );

        if (!result.success) {
            throw new Error(
                (result.errors || []).join("\n")
            );
        }

        showCodeOutput(
            result.javascriptContent,
            result.filename || "output.js"
        );

    } catch (error) {

        console.error(
            "JSON TO JAVASCRIPT ERROR:",
            error
        );

        alert(error.message);
    }
}

async function jsonToTypeScript() {

    try {

        const formData =
            getConversionFormData();

        const result =
            await callConversionApi(
                "json-to-typescript",
                formData
            );

        if (!result.success) {
            throw new Error(
                (result.errors || []).join("\n")
            );
        }

        showCodeOutput(
            result.typescriptContent,
            result.filename || "output.ts"
        );

    } catch (error) {

        console.error(
            "JSON TO TYPESCRIPT ERROR:",
            error
        );

        alert(error.message);
    }
}

async function typeScriptToJson() {

    try {

        const file =
            document.getElementById("csvFile")?.files[0];

        const input =
            document.getElementById("input");

        const content =
            input?.value.trim() || "";

        const formData =
            new FormData();

        if (file) {

            console.log(
                "TYPESCRIPT FILE:",
                file.name
            );

            formData.append(
                "file",
                file
            );

        } else if (content !== "") {

            console.log(
                "TYPESCRIPT CONTENT:",
                content
            );

            formData.append(
                "content",
                content
            );

        } else {

            alert(
                "Please enter TypeScript code or select a TypeScript file."
            );

            return;
        }

        const url =
            API_BASE +
            "/typescript-to-json";

        console.log(
            "TYPESCRIPT → JSON API URL:",
            url
        );

        const response =
            await fetch(
                url,
                {
                    method: "POST",
                    body: formData
                }
            );

        console.log(
            "HTTP STATUS:",
            response.status
        );

        const raw =
            await response.text();

        console.log(
            "RAW SERVER RESPONSE:",
            raw
        );

        let result;

        try {

            result =
                JSON.parse(raw);

        } catch (e) {

            throw new Error(
                "Server returned invalid JSON."
            );
        }

        console.log(
            "PARSED SERVER RESPONSE:",
            result
        );

        if (!response.ok || !result.success) {

            throw new Error(
                (result.errors || []).join("\n") ||
                "TypeScript → JSON conversion failed."
            );
        }

        if (!result.jsonContent) {

            throw new Error(
                "Conversion succeeded, but server returned empty JSON content."
            );
        }

        /*
         * SHOW OUTPUT
         */
        const output =
            document.getElementById("output");

        if (!output) {

            throw new Error(
                "Output textarea #output was not found."
            );
        }

        output.value =
            result.jsonContent;

        /*
         * DOWNLOAD OUTPUT
         */
        const blob =
            new Blob(
                [result.jsonContent],
                {
                    type:
                        "application/json;charset=utf-8"
                }
            );

        const downloadUrl =
            URL.createObjectURL(blob);

        const a =
            document.createElement("a");

        a.href =
            downloadUrl;

        a.download =
            result.filename ||
            "output.json";

        document.body.appendChild(a);

        a.click();

        document.body.removeChild(a);

        setTimeout(
            () => URL.revokeObjectURL(downloadUrl),
            1000
        );

    } catch (error) {

        console.error(
            "TYPESCRIPT TO JSON ERROR:",
            error
        );

        alert(
            error.message
        );
    }
}

async function jsonToCSharp() {

    try {

        const formData =
            getConversionFormData();

        const result =
            await callConversionApi(
                "json-to-csharp",
                formData
            );

        if (!result.success) {
            throw new Error(
                (result.errors || []).join("\n")
            );
        }

        showCodeOutput(
            result.csharpContent,
            result.filename || "Data.cs"
        );

    } catch (error) {

        console.error(
            "JSON TO CSHARP ERROR:",
            error
        );

        alert(error.message);
    }
}


async function cSharpToJson() {

    try {

        const file =
            document.getElementById("csvFile")?.files[0];

        const input =
            document.getElementById("input");

        const content =
            input?.value.trim() || "";

        const formData =
            new FormData();

        if (file) {

            console.log(
                "CSHARP FILE:",
                file.name
            );

            formData.append(
                "file",
                file
            );

        } else if (content !== "") {

            console.log(
                "CSHARP CONTENT:",
                content
            );

            formData.append(
                "content",
                content
            );

        } else {

            alert(
                "Please enter C# code or select a C# file."
            );

            return;
        }

        const url =
            API_BASE +
            "/csharp-to-json";

        console.log(
            "C# → JSON API URL:",
            url
        );

        const response =
            await fetch(
                url,
                {
                    method: "POST",
                    body: formData
                }
            );

        console.log(
            "HTTP STATUS:",
            response.status
        );

        const raw =
            await response.text();

        console.log(
            "RAW SERVER RESPONSE:",
            raw
        );

        let result;

        try {

            result =
                JSON.parse(raw);

        } catch (e) {

            throw new Error(
                "Server returned invalid JSON."
            );
        }

        console.log(
            "PARSED SERVER RESPONSE:",
            result
        );

        if (!response.ok || !result.success) {

            throw new Error(
                (result.errors || []).join("\n") ||
                "C# → JSON conversion failed."
            );
        }

        if (!result.jsonContent) {

            throw new Error(
                "Conversion succeeded, but server returned empty JSON content."
            );
        }

        /*
         * SHOW OUTPUT
         */
        const output =
            document.getElementById("output");

        if (!output) {

            throw new Error(
                "Output textarea #output was not found."
            );
        }

        output.value =
            result.jsonContent;

        /*
         * DOWNLOAD OUTPUT
         */
        const blob =
            new Blob(
                [result.jsonContent],
                {
                    type:
                        "application/json;charset=utf-8"
                }
            );

        const downloadUrl =
            URL.createObjectURL(blob);

        const a =
            document.createElement("a");

        a.href =
            downloadUrl;

        a.download =
            result.filename ||
            "output.json";

        document.body.appendChild(a);

        a.click();

        document.body.removeChild(a);

        setTimeout(
            () => URL.revokeObjectURL(downloadUrl),
            1000
        );

    } catch (error) {

        console.error(
            "CSHARP TO JSON ERROR:",
            error
        );

        alert(
            error.message
        );
    }
}

function setConversionOutput(result, propertyName) {

    if (!result || typeof result !== "object") {
        throw new Error("Invalid server response.");
    }

    if (result.success !== true) {

        throw new Error(
            result.errors?.join("\n") ||
            result.message ||
            "Conversion failed."
        );
    }

    if (!result.data || typeof result.data !== "object") {
        console.error("INVALID DATA:", result.data);
        throw new Error("Invalid response data.");
    }

    const content = result.data[propertyName];

    console.log("EXPECTED PROPERTY:", propertyName);
    console.log("RESPONSE DATA:", result.data);
    console.log("EXTRACTED CONTENT:", content);
    console.log("CONTENT TYPE:", typeof content);

    if (typeof content !== "string") {
        throw new Error(
            `Invalid response: expected "${propertyName}" to be a string.`
        );
    }

    const outputElement =
        document.getElementById("output");

    if (!outputElement) {
        throw new Error("Output textarea not found.");
    }

    outputElement.value = content;
}

async function jsonToPhp() {

    try {

        const result =
            await callClassApi("json-to-php");

        setConversionOutput(
            result,
            "phpContent"
        );

    } catch (error) {

        console.error(
            "JSON TO PHP ERROR:",
            error
        );

        alert(error.message);
    }
}

async function jsonToCPlusPlus() {

    try {

        const result =
            await callClassApi("json-to-cplusplus");

        setConversionOutput(
            result,
            "cppContent"
        );

    } catch (error) {

        console.error(
            "JSON TO C++ ERROR:",
            error
        );

        alert(error.message);
    }
}

async function jsonToKotlin() {

    try {

        const result =
            await callClassApi("json-to-kotlin");

        setConversionOutput(
            result,
            "kotlinContent"
        );

    } catch (error) {

        console.error(
            "JSON TO KOTLIN ERROR:",
            error
        );

        alert(error.message);
    }
}

async function jsonToGo() {

    try {

        const result =
            await callClassApi("json-to-go");

        setConversionOutput(
            result,
            "goContent"
        );

    } catch (error) {

        console.error(
            "JSON TO GO ERROR:",
            error
        );

        alert(error.message);
    }

}
async function goToJson() {

    try {

        const res = await callClassApi(
            "go-to-json"
        );
console.log("FULL RESPONSE:", JSON.stringify(res, null, 2));
        outputJson.value =
            res.data.jsonContent;

        currentDownloadType = "json";

    } catch (error) {

        console.error(
            "GO TO JSON ERROR:",
            error
        );

        alert(error.message);
    }
}
async function phpToJson() {

    try {

        const json =
            await callReverseApi("php-to-json");

        document.getElementById("output").value =
            json;

    } catch (error) {

        console.error(
            "PHP TO JSON ERROR:",
            error
        );

        alert(error.message);
    }
}

async function cPlusPlusToJson() {

    try {

        const json =
            await callReverseApi("cplusplus-to-json");

        document.getElementById("output").value =
            json;

    } catch (error) {

        console.error(
            "C++ TO JSON ERROR:",
            error
        );

        alert(error.message);
    }
}

async function kotlinToJson() {

    try {

        const json =
            await callReverseApi("kotlin-to-json");

        document.getElementById("output").value =
            json;

    } catch (error) {

        console.error(
            "KOTLIN TO JSON ERROR:",
            error
        );

        alert(error.message);
    }
}
async function callReverseApi(endpoint) {

    const inputElement =
        document.getElementById("input");

    if (!inputElement) {
        throw new Error("Input element not found.");
    }

    const input =
        inputElement.value.trim();

    if (!input) {
        throw new Error("Input content cannot be empty.");
    }

    const payload = {
        content: input
    };

    const url =
        `${API_BASE}/${endpoint}`;

    console.log("REVERSE INPUT:", input);
    console.log("REVERSE PAYLOAD:", payload);
    console.log("REVERSE POST:", url);

    const response = await fetch(url, {
        method: "POST",

        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        },

        body: JSON.stringify(payload)
    });

    const rawResponse =
        await response.text();

    console.log(
        "HTTP STATUS:",
        response.status
    );

    console.log(
        "RAW SERVER RESPONSE:",
        rawResponse
    );

    let result;

    try {
        result =
            JSON.parse(rawResponse);
    } catch (error) {

        throw new Error(
            `Server returned invalid JSON. HTTP ${response.status}`
        );
    }

    console.log(
        "PARSED SERVER RESPONSE:",
        result
    );

    if (!response.ok || result.success !== true) {

        throw new Error(
            result.errors?.join("\n") ||
            result.message ||
            `Conversion failed (${response.status})`
        );
    }

    if (
        !result.data ||
        typeof result.data.jsonContent !== "string"
    ) {
        console.error(
            "INVALID JSON CONTENT:",
            result.data
        );

        throw new Error(
            "Server response does not contain valid jsonContent."
        );
    }

    return result.data.jsonContent;
}
async function callClassApi(endpoint) {

    const inputElement =
        document.getElementById("input");

    if (!inputElement) {
        throw new Error("Input element not found.");
    }

    const input =
        inputElement.value.trim();

    if (!input) {
        throw new Error("Input content cannot be empty.");
    }

    const payload = {
        content: input
    };

    const url =
        `${API_BASE}/${endpoint}`;

    console.log("INPUT TEXT:");
    console.log(input);

    console.log("PAYLOAD:");
    console.log(payload);

    console.log("JSON SENT:");
    console.log(JSON.stringify(payload));

    console.log("POST:", url);

    const response = await fetch(
        url,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },

            body: JSON.stringify(payload)
        }
    );

    const rawResponse =
        await response.text();
         console.log("HTTP STATUS:", response.status);
    console.log("RAW SERVER RESPONSE:",  rawResponse);

    console.log(
        "HTTP STATUS:",
        response.status
    );

    console.log(
        "RAW SERVER RESPONSE:",
        rawResponse
    );

    let result = {};

    try {

        result =
            rawResponse
                ? JSON.parse(rawResponse)
                : {};

    } catch (error) {

        console.error(
            "SERVER RESPONSE IS NOT VALID JSON:",
            rawResponse
        );

        throw new Error(
            `Server returned invalid JSON. HTTP ${response.status}`
        );
    }

    console.log(
        "PARSED SERVER RESPONSE:",
        result
    );
 console.log("PARSED SERVER RESPONSE:");
    console.log(result);
    if (!response.ok) {

        throw new Error(
            result.errors?.join("\n") ||
            result.message ||
            `Server error (${response.status})`
        );
    }

    if (result.success === false) {

        throw new Error(
            result.errors?.join("\n") ||
            result.message ||
            "Conversion failed."
        );
    }

    return result;
}

let currentDownloadContent = "";

async function csvToSql() {

    try {

        const result = await callApi("csv-to-sql");

        output.value =
            result.data.sqlContent;

        text =
            result.data.sqlContent;

        currentDownloadType = "txt";

    } catch (error) {

        console.error("CSV to SQL error:", error);

        output.value =
            error.message;

    }
}

// async function sqlToCsv() {

//     try {

//         const result =
//             await callApi(
//                 "sql-to-csv"
//             );

//         output.value =
//             result.data.csvContent;

//         text =
//             result.data.csvContent;

//         currentDownloadType =
//             "csv";

//         renderCsvTable(
//             result.data.csvContent
//         );

//     } catch (error) {

//         console.error(
//             "SQL to CSV error:",
//             error
//         );

//         output.value =
//             error.message;
//     }
// }

async function sqlToCsv() {

    try {

        hideDownloadModal();

        const result = await callApi("sql-to-csv");

        if (!result.success) {

            alert(
                result.message ||
                "SQL to CSV conversion failed."
            );

            return;
        }

        /*
        ------------------------------------
        Get CSV returned by backend
        ------------------------------------
        */

        const csv =
            result.data.csvContent;

        if (!csv) {

            alert("No CSV data received.");

            return;
        }

        /*
        ------------------------------------
        Store CSV for downloading
        ------------------------------------
        */

        currentDownloadContent = csv;

        currentDownloadType = "csv";

        /*
        ------------------------------------
        Show CSV in textarea
        ------------------------------------
        */

        output.value = csv;

        /*
        ------------------------------------
        Render CSV as table
        ------------------------------------
        */

        renderCsvTable(csv);

        /*
        ------------------------------------
        Show download modal
        ------------------------------------
        */

        showDownloadModal();

    } catch (error) {

        console.error(
            "SQL to CSV error:",
            error
        );

        output.value =
            error.message ||
            "SQL to CSV conversion failed.";

    }
}

function renderCsvTable(csv) {

    const container =
        document.getElementById("csvTableContainer");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    const lines =
        csv.trim().split(/\r?\n/);

    if (!lines.length) {
        return;
    }

    const parseCsvLine = (line) => {

        const result = [];
        let current = "";
        let insideQuotes = false;

        for (let i = 0; i < line.length; i++) {

            const char = line[i];

            if (char === '"') {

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

            } else if (
                char === "," &&
                !insideQuotes
            ) {

                result.push(current);
                current = "";

            } else {

                current += char;
            }
        }

        result.push(current);

        return result;
    };

    const headers =
        parseCsvLine(lines[0]);

    let html =
        "<table class='csv-table'>";

    html += "<thead><tr>";

    headers.forEach(header => {

        html +=
            `<th>${escapeHtml(header)}</th>`;

    });

    html += "</tr></thead>";

    html += "<tbody>";

    for (
        let i = 1;
        i < lines.length;
        i++
    ) {

        if (!lines[i].trim()) {
            continue;
        }

        const columns =
            parseCsvLine(lines[i]);

        html += "<tr>";

        columns.forEach(column => {

            html +=
                `<td>${escapeHtml(column)}</td>`;

        });

        html += "</tr>";
    }

    html += "</tbody></table>";

    container.innerHTML = html;
}


function escapeHtml(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
 
function showDownloadModal() {

    const modal =
        document.getElementById("downloadModal");

    if (!modal) {
        return;
    }

    modal.style.display = "flex";

    /*
     * CSV is the natural output of SQL → CSV.
     */
    currentDownloadType = "csv";

    document
        .querySelectorAll(".download-format")
        .forEach(button => {

            button.classList.remove("active");

            if (
                button.dataset.type === "csv"
            ) {

                button.classList.add("active");
            }

        });
}


function hideDownloadModal() {

    const modal =
        document.getElementById("downloadModal");

    if (!modal) {
        return;
    }

    modal.style.display = "none";
}
document
    .querySelectorAll(".download-format")
    .forEach(button => {

        button.addEventListener(
            "click",
            function () {

                currentDownloadType =
                    this.dataset.type;

                document
                    .querySelectorAll(
                        ".download-format"
                    )
                    .forEach(btn => {

                        btn.classList.remove(
                            "active"
                        );

                    });

                this.classList.add("active");
            }
        );

    });

  
document
    .getElementById("downloadConfirm")
    .addEventListener(
        "click",
        function () {

            if (!currentDownloadContent) {

                alert(
                    "Nothing available to download."
                );

                return;
            }

            let filename =
                document
                    .getElementById(
                        "downloadFileName"
                    )
                    .value
                    .trim();

            if (!filename) {
                filename = "output";
            }

            /*
            ----------------------------------
            CSV
            ----------------------------------
            */

            if (
                currentDownloadType === "csv"
            ) {

                downloadBlob(
                    currentDownloadContent,
                    `${filename}.csv`,
                    "text/csv;charset=utf-8;"
                );

                return;
            }


            /*
            ----------------------------------
            TXT
            ----------------------------------
            */

            if (
                currentDownloadType === "txt"
            ) {

                downloadBlob(
                    currentDownloadContent,
                    `${filename}.txt`,
                    "text/plain;charset=utf-8;"
                );

                return;
            }


            /*
            ----------------------------------
            JSON
            ----------------------------------
            */

            if (
                currentDownloadType === "json"
            ) {

                try {

                    const json =
                        csvToJsonData(
                            currentDownloadContent
                        );

                    const jsonText =
                        JSON.stringify(
                            json,
                            null,
                            4
                        );

                    downloadBlob(
                        jsonText,
                        `${filename}.json`,
                        "application/json;charset=utf-8;"
                    );

                } catch (error) {

                    console.error(
                        "CSV → JSON download error:",
                        error
                    );

                    alert(
                        "Unable to convert CSV to JSON."
                    );
                }

                return;
            }


            /*
            ----------------------------------
            EXCEL
            ----------------------------------
            */

            if (
                currentDownloadType === "xlsx"
            ) {

                downloadCsvAsExcel(
                    currentDownloadContent,
                    filename
                );

                return;
            }


            /*
            ----------------------------------
            PDF
            ----------------------------------
            */

            if (
                currentDownloadType === "pdf"
            ) {

                downloadCsvAsPdf(
                    currentDownloadContent,
                    filename
                );

                return;
            }


            alert(
                `${currentDownloadType.toUpperCase()} download is not implemented yet.`
            );

        }
    );

function csvToJsonData(csv) {

    const lines =
        csv
            .trim()
            .split(/\r?\n/);

    if (lines.length === 0) {
        return [];
    }

    const parseCsvLine = (line) => {

        const result = [];

        let current = "";
        let insideQuotes = false;

        for (
            let i = 0;
            i < line.length;
            i++
        ) {

            const char = line[i];

            if (char === '"') {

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

            } else if (
                char === "," &&
                !insideQuotes
            ) {

                result.push(current);
                current = "";

            } else {

                current += char;
            }
        }

        result.push(current);

        return result;
    };


    const headers =
        parseCsvLine(lines[0]);


    const result = [];


    for (
        let i = 1;
        i < lines.length;
        i++
    ) {

        if (!lines[i].trim()) {
            continue;
        }

        const columns =
            parseCsvLine(lines[i]);

        const item = {};

        headers.forEach(
            (header, index) => {

                item[header] =
                    columns[index] ?? "";

            }
        );

        result.push(item);
    }


    return result;
}

function downloadCsvAsExcel(
    csv,
    filename
) {

    try {

        if (
            typeof XLSX === "undefined"
        ) {

            alert(
                "Excel library is not loaded."
            );

            return;
        }


        const rows =
            csvToArray(csv);


        const worksheet =
            XLSX.utils.aoa_to_sheet(rows);


        /*
        Auto-width columns
        */

        const columnWidths = [];

        rows.forEach(row => {

            row.forEach(
                (cell, index) => {

                    const length =
                        String(
                            cell ?? ""
                        ).length;

                    columnWidths[index] =
                        Math.max(
                            columnWidths[index] || 0,
                            length
                        );

                }
            );

        });


        worksheet["!cols"] =
            columnWidths.map(
                width => ({
                    wch:
                        Math.min(
                            width + 2,
                            40
                        )
                })
            );


        const workbook =
            XLSX.utils.book_new();


        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Data"
        );


        XLSX.writeFile(
            workbook,
            `${filename}.xlsx`
        );

    } catch (error) {

        console.error(
            "CSV → Excel error:",
            error
        );

        alert(
            "Unable to generate Excel file."
        );
    }
}

function csvToArray(csv) {

    const lines =
        csv
            .trim()
            .split(/\r?\n/);

    const rows = [];


    lines.forEach(line => {

        const row = [];

        let current = "";
        let insideQuotes = false;


        for (
            let i = 0;
            i < line.length;
            i++
        ) {

            const char = line[i];


            if (char === '"') {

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


            } else if (
                char === "," &&
                !insideQuotes
            ) {

                row.push(current);
                current = "";


            } else {

                current += char;
            }
        }


        row.push(current);

        rows.push(row);

    });


    return rows;
}

function downloadCsvAsPdf(
    csv,
    filename
) {

    try {

        const {
            jsPDF
        } = window.jspdf;


        const rows =
            csvToArray(csv);


        if (!rows.length) {

            alert(
                "No CSV data available."
            );

            return;
        }


        const headers =
            rows[0];


        const body =
            rows.slice(1);


        const doc =
            new jsPDF({
                orientation:
                    "landscape",
                unit: "mm",
                format: "a4"
            });


        doc.setFontSize(16);

        doc.text(
            filename,
            14,
            15
        );


        doc.autoTable({

            head: [
                headers
            ],

            body: body,

            startY: 22,

            theme: "grid",

            styles: {
                fontSize: 8,
                cellPadding: 2,
                overflow: "linebreak"
            },

            headStyles: {
                fillColor: [
                    37,
                    99,
                    235
                ],

                textColor: 255,

                fontStyle: "bold"
            },

            alternateRowStyles: {
                fillColor: [
                    245,
                    247,
                    250
                ]
            }

        });


        doc.save(
            `${filename}.pdf`
        );

    } catch (error) {

        console.error(
            "CSV → PDF error:",
            error
        );

        alert(
            "Unable to generate PDF."
        );
    }
}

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
        URL.createObjectURL(blob);

    const link =
        document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

document
    .getElementById("downloadCancel")
    .addEventListener(
        "click",
        function () {

            hideDownloadModal();

        }
    );

});

// JSON Converter portal deep links: focus only; never activate controls.
document.addEventListener("DOMContentLoaded", function () {
    const operation =
        new URLSearchParams(window.location.search).get("operation") || "";

    if (!operation) return;

    let target = document.getElementById(operation);

    if (!target) {
        target = Array.from(
            document.querySelectorAll("button[onclick]")
        ).find(button =>
            (button.getAttribute("onclick") || "")
                .includes(operation + "(")
        );
    }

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
