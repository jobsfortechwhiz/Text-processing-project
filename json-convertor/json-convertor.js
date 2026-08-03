document.addEventListener("DOMContentLoaded", () => {
let currentDownloadType = "txt";
const inputJson = document.getElementById("input");
const outputJson = document.getElementById("output");

const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");

const csvFile = document.getElementById("csvFile");
//const API_BASE = "http://10.131.97.61:8080/api/v1/text/json";
const API_BASE = "http://127.0.0.1:8080/api/v1/text/json";

clearBtn.addEventListener("click", clearEditor);
copyBtn.addEventListener("click", copyOutput);
//downloadBtn.addEventListener("click", downloadJson);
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

    const res = await callApi(
        "json-to-java-class",
        {
            content: inputJson.value
        }
    );

    outputJson.value =
        res.data.javaCode;

}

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

async function jsonToCsv()
{
    const result =

        await callApi(

            "json-to-csv"

        );

    output.value =
        result.data.csvContent;
        currentDownloadType = "csv";
        lastCsvOutput =  result.data.csvContent;
        renderCsvTable(lastCsvOutput);
       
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
function renderCsvTable(csv)
{
    const rows = csv.trim().split(/\r?\n/);

    if(rows.length===0)return;

    const headers=rows[0].split(",");

    let html="<table class='csv-table'>";

    html+="<thead><tr>";

    headers.forEach(h=>{

        html+=`<th>${h}</th>`;

    });

    html+="</tr></thead>";

    html+="<tbody>";

    for(let i=1;i<rows.length;i++)
    {
        const cols=rows[i].split(",");

        html+="<tr>";

        cols.forEach(c=>{

            html+=`<td>${c}</td>`;

        });

        html+="</tr>";
    }

    html+="</tbody></table>";

    document.getElementById("csvTableContainer").innerHTML=html;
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

function downloadJsonhb() {

    if (!text) {

        alert("Nothing to download.");

        return;

    }

    let filename = "output.txt";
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

});