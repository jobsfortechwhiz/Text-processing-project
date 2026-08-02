document.addEventListener("DOMContentLoaded", () => {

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
//const sortKeysBtn = document.getElementById("sortKeysBtn");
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
//sortKeysBtn.addEventListener("click", sortKeysJson);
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
    const result =
        await callApi(
            "flatten"
        );

    output.value =
        result.data.flattenedContent;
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
    const result =
        await callApi(
            "unflatten"
        );

    output.value =
        result.data.unflattenedContent;
}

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
        renderCsvTable(result.data.csvContent);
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
async function removeDuplicateKeys()
{
    const result = await callApi(

        "remove-duplicate-keys"
    );

    output.value =
        result.data.cleanedContent;
}
async function flattenJson()
{
    const result =
        await callApi("flatten");

    output.value =
        result.data.flattenedContent;
}

async function sortKeysJson() {

    const result = await callApi("sort-keys");

    document.getElementById("output").value =
        result.data.sortedContent;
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

    try{

        const result = await callApi("format");

        document
            .getElementById("output")
            .value = result.data.formattedContent;

    }catch(e){

        alert(e.message);

    }

}

async function minifyJson(){

    try{

        const result = await callApi("minify");

        document
            .getElementById("output")
            .value = result.data.minifiedContent;

    }catch(e){

        alert(e.message);

    }

}

async function escapeJson(){

    const result = await callApi("escape");

    if(result.success){

        output.value=result.data.escapedContent;

    }else{

        alert(result.message);

    }

}

async function unescapeJson(){

    const result = await callApi("unescape");

    if(result.success){

        output.value=result.data.unescapedContent;

    }else{

        alert(result.message);

    }

}

async function validateJson(){

     const result = await callApi("validate");
    if(result.success){

        alert("✅ JSON is valid.");

    }else{

        alert(result.errors.join("\n"));

    }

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


function downloadJson() {

    if (outputJson.value === "") {

        alert("Nothing to download.");

        return;

    }

    const blob = new Blob(

        [outputJson.value],

        {

            type: "application/json"

        }

    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = "formatted.json";

    a.click();

    URL.revokeObjectURL(url);

}

/*
const diffBtn =
document.getElementById("diffBtn");

diffBtn.addEventListener(
    "click",
    diffJson
);

async function diffJson()
{
    const payload = {

        leftContent:

            input1.value,

        rightContent:

            input2.value

    };

    const result =
        await callApi(
            "diff",
            payload
        );

    output2.value = JSON.stringify(

        result.data.differences,

        null,

        4

    );
}

*/
});