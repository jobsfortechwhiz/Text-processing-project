const inputJson = document.getElementById("inputJson");
const outputJson = document.getElementById("outputJson");

const formatBtn = document.getElementById("formatBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");

const API_BASE = "http://10.131.97.61:8080/api/v1/text/json";
formatBtn.addEventListener("click", formatJson);


document
    .getElementById("minifyBtn")
    .addEventListener(
        "click",
        minifyJson
    );
clearBtn.addEventListener("click", clearEditor);
copyBtn.addEventListener("click", copyOutput);
downloadBtn.addEventListener("click", downloadJson);

async function callApi(endpoint){

    const input = document
        .getElementById("input")
        .value;

    const response = await fetch(

        `${API_BASE}/${endpoint}`,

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

    if(!response.ok){

        throw new Error("Cannot connect to backend.");

    }

    return await response.json();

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