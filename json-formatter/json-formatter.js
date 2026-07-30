const inputJson = document.getElementById("inputJson");
const outputJson = document.getElementById("outputJson");

const formatBtn = document.getElementById("formatBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");


formatBtn.addEventListener("click", formatJson);
clearBtn.addEventListener("click", clearEditor);
copyBtn.addEventListener("click", copyOutput);
downloadBtn.addEventListener("click", downloadJson);

async function formatJson() {

    const text = inputJson.value.trim();

    if (text === "") {

        alert("Please enter JSON.");

        return;

    }

    try {

        const response = await fetch(
            "http://localhost:8080/api/v1/text/json/format",
            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    content: text,

                    indent: 4

                })

            }
        );

        const result = await response.json();

        if (!result.success) {

            alert(result.message);

            return;

        }

        outputJson.value = result.data.formattedContent;

    }

    catch (error) {

        console.error(error);

        alert("Unable to connect to backend.");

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