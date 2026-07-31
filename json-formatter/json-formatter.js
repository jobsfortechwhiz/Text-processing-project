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