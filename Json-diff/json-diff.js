document.addEventListener("DOMContentLoaded", () => {

    

const input1 = document.getElementById("input1");
const input2 = document.getElementById("input2");
const output2 = document.getElementById("outputJson");

const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");
const summaryOutput =
document.getElementById("summaryOutput");


//const API_BASE = "http://10.131.97.61:8080/api/v1/text/json";
const API_BASE = "http://127.0.0.1:8080/api/v1/text/json";

clearBtn.addEventListener("click", clearEditor);
copyBtn.addEventListener("click", copyOutput);
downloadBtn.addEventListener("click", downloadJson);


async function callApi(endpoint, payload = null)
{
    if (!payload) {

        payload = {

            content: input1.value

        };

    }

    const response = await fetch(
        `${API_BASE}/${endpoint}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        }
    );

    const result = await response.json();

    if (!response.ok) {

        throw result;

    }

    return result;
}

function clearEditor() {

    input1.value = ""; input2.value = "";

    output2.value = "";

    input1.focus(); input2.focus();

}


async function copyOutput() {

    if (output2.value === "") {

        alert("Nothing to copy.");

        return;

    }

    await navigator.clipboard.writeText(outputJson.value);

    alert("Copied.");

}


function downloadJson() {

    if (output2.value === "") {

        alert("Nothing to download.");

        return;

    }

    const blob = new Blob(

        [output2.value],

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

    summaryOutput.value =
result.data.summary.join("\n\n");

output2.value =
JSON.stringify(
result.data.differences,
null,
4
);
}

const patchBtn =
document.getElementById("patchBtn");

patchBtn.addEventListener(
    "click",
    patchJson
);
async function patchJson()
{
    const result = await callApi(
        "patch",
        {
            leftContent: input1.value,
            rightContent: input2.value
        }
    );

    summaryOutput.value =
result.data.summary.join("\n\n");

output2.value =
JSON.stringify(
result.data.patch,
null,
4
);
}
const mergeBtn =
document.getElementById(
"mergeBtn"
);

mergeBtn.addEventListener(
"click",
mergeJson
);

async function mergeJson()
{

    const payload = {

        leftContent:

            input1.value,

        rightContent:

            input2.value

    };

    const result =

        await callApi(

            "merge",

            payload

        );

    summaryOutput.value =
result.data.summary.join("\n\n");

output2.value =
JSON.stringify(
    JSON.parse(result.data.mergedContent),
    null,
    4
);

}

const mergePatchBtn =
document.getElementById(
"mergePatchBtn"
);

mergePatchBtn.addEventListener(
"click",
mergePatchJson
);

async function mergePatchJson()
{

    const payload = {

        leftContent:

            input1.value,

        rightContent:

            input2.value

    };

    const result =

        await callApi(

            "merge-patch",

            payload

        );

    summaryOutput.value =
result.data.summary.join("\n\n");

output2.value =
JSON.stringify(
result.data.patch,
null,
4
);

}

// EVERYTHING

});

// JSON Diff portal deep links: focus only; never activate controls.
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
