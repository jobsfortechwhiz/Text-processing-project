const API_BASE = "http://localhost:8080/api/v1/text/json/";

const groups = {
  "FORMAT & PROCESS": [
    ["JSON_FORMAT","format","JSON Format"],["JSON_MINIFY","minify","JSON Minify"],
    ["JSON_VALIDATE","validate","JSON Validate"],["JSON_ESCAPE","escape","JSON Escape"],
    ["JSON_UNESCAPE","unescape","JSON Unescape"],["JSON_SORT_KEYS","sort-keys","Sort Keys"],
    ["JSON_REMOVE_DUPLICATE_KEYS","remove-duplicate-keys","Remove Duplicate Keys"],
    ["JSON_FLATTEN","flatten","JSON Flatten"],["JSON_UNFLATTEN","unflatten","JSON Unflatten"]
  ],
  "TABULAR CONVERSIONS": [
    ["JSON_TO_CSV","json-to-csv","JSON to CSV"],["CSV_TO_JSON","csv-to-json","CSV to JSON"],
    ["JSON_TO_TSV","json-to-tsv","JSON to TSV"],["TSV_TO_JSON","tsv-to-json","TSV to JSON"],
    ["JSON_TO_EXCEL","json-to-excel","JSON to Excel"],["EXCEL_TO_JSON","excel-to-json","Excel to JSON"],
    ["CSV_TO_SQL","csv-to-sql","CSV to SQL"],["SQL_TO_CSV","sql-to-csv","SQL to CSV"]
  ],
  "MARKUP & DATA": [
    ["JSON_TO_MARKDOWN","json-to-markdown","JSON to Markdown"],["MARKDOWN_TO_JSON","markdown-to-json","Markdown to JSON"],
    ["JSON_TO_HTML","json-to-html","JSON to HTML"],["HTML_TO_JSON","html-to-json","HTML to JSON"],
    ["JSON_TO_XML","json-to-xml","JSON to XML"],["XML_TO_JSON","xml-to-json","XML to JSON"],
    ["JSON_TO_YAML","json-to-yaml","JSON to YAML"],["YAML_TO_JSON","yaml-to-json","YAML to JSON"],
    ["JSON_TO_INI","json-to-ini","JSON to INI"],["INI_TO_JSON","ini-to-json","INI to JSON"],
    ["JSON_TO_HCL","json-to-hcl","JSON to HCL"],["HCL_TO_JSON","hcl-to-json","HCL to JSON"],
    ["JSON_TO_PROPERTIES","json-to-properties","JSON to Properties"],["PROPERTIES_TO_JSON","properties-to-json","Properties to JSON"],
    ["JSON_TO_BSON","json-to-bson","JSON to BSON"],["BSON_TO_JSON","bson-to-json","BSON to JSON"],
    ["JSON_TO_BASE64","json-to-base64","JSON to Base64"],["BASE64_TO_JSON","base64-to-json","Base64 to JSON"],
    ["JSON_TO_AVRO","json-to-avro","JSON to Avro"],["AVRO_TO_JSON","avro-to-json","Avro to JSON"]
  ],
  "GRAPHQL & SQL": [
    ["JSON_TO_GRAPHQL","json-to-graphql","JSON to GraphQL"],["GRAPHQL_TO_JSON","graphql-to-json","GraphQL to JSON"],
    ["JSON_TO_SQL","json-to-sql","JSON to SQL"],["SQL_TO_JSON","sql-to-json","SQL to JSON"]
  ],
  "PATCH & MERGE": [
    ["JSON_PATCH","patch","JSON Patch"],["JSON_MERGE_PATCH","merge-patch","JSON Merge Patch"],
    ["JSON_MERGE","merge","JSON Merge"]
  ],
  "PROGRAMMING LANGUAGES": [
    ["JSON_TO_JAVA_CLASS","json-to-java-class","JSON to Java Class"],["JAVA_CLASS_TO_JSON","java-class-to-json","Java Class to JSON"],
    ["JSON_TO_PYTHON","json-to-python","JSON to Python"],["PYTHON_TO_JSON","python-to-json","Python to JSON"],
    ["JSON_TO_JAVASCRIPT","json-to-javascript","JSON to JavaScript"],["JAVASCRIPT_TO_JSON","javascript-to-json","JavaScript to JSON"],
    ["JSON_TO_TYPESCRIPT","json-to-typescript","JSON to TypeScript"],["TYPESCRIPT_TO_JSON","typescript-to-json","TypeScript to JSON"],
    ["JSON_TO_CSHARP","json-to-csharp","JSON to C#"],["CSHARP_TO_JSON","csharp-to-json","C# to JSON"],
    ["JSON_TO_PHP","json-to-php","JSON to PHP"],["PHP_TO_JSON","php-to-json","PHP to JSON"],
    ["JSON_TO_CPLUSPLUS","json-to-cplusplus","JSON to C++"],["CPLUSPLUS_TO_JSON","cplusplus-to-json","C++ to JSON"],
    ["JSON_TO_GO","json-to-go","JSON to Go"],["GO_TO_JSON","go-to-json","Go to JSON"],
    ["JSON_TO_KOTLIN","json-to-kotlin","JSON to Kotlin"],["KOTLIN_TO_JSON","kotlin-to-json","Kotlin to JSON"]
  ]
};

const multipart = new Set([
  "EXCEL_TO_JSON","BSON_TO_JSON","JSON_TO_BSON","JSON_TO_PYTHON",
  "PYTHON_TO_JSON","JAVASCRIPT_TO_JSON","TYPESCRIPT_TO_JSON",
  "CSHARP_TO_JSON","JSON_TO_JAVASCRIPT","JSON_TO_TYPESCRIPT","JSON_TO_CSHARP"
]);

let selected = groups["FORMAT & PROCESS"][0];
let lastBlob = null;
let lastFileName = "output.txt";

const list = document.getElementById("operationList");
const input = document.getElementById("input");
const output = document.getElementById("output");
const fileInput = document.getElementById("fileInput");
const message = document.getElementById("message");

function renderList(filter = "") {
  list.innerHTML = "";
  const term = filter.toLowerCase();
  for (const [group, operations] of Object.entries(groups)) {
    const matches = operations.filter(op => op[2].toLowerCase().includes(term));
    if (!matches.length) continue;
    const heading = document.createElement("div");
    heading.className = "category-title";
    heading.textContent = group;
    list.appendChild(heading);
    for (const op of matches) {
      const button = document.createElement("button");
      button.className = "operation" + (op[0] === selected[0] ? " active" : "");
      button.textContent = op[2];
      button.addEventListener("click", () => selectOperation(op, group));
      list.appendChild(button);
    }
  }
}

function selectOperation(op, group) {
  selected = op;
  document.getElementById("categoryName").textContent = group;
  document.getElementById("operationName").textContent = op[2];
  document.getElementById("operationDescription").textContent =
    "Run " + op[2] + " using the TextToolkit REST API.";
  document.getElementById("uploadArea").style.display =
    multipart.has(op[0]) ? "flex" : "none";
  fileInput.value = "";
  document.getElementById("fileName").textContent =
    "or select a file for this operation";
  output.value = "";
  lastBlob = null;
  document.getElementById("downloadButton").disabled = true;
  message.textContent = "";
  renderList(document.getElementById("search").value);
}

document.getElementById("search").addEventListener("input", e => renderList(e.target.value));
document.getElementById("clearInput").addEventListener("click", () => {
  input.value = ""; fileInput.value = "";
  document.getElementById("fileName").textContent = "or select a file";
});
fileInput.addEventListener("change", () => {
  document.getElementById("fileName").textContent =
    fileInput.files[0]?.name || "No file selected";
});

document.getElementById("copyOutput").addEventListener("click", async () => {
  if (!output.value) return;
  await navigator.clipboard.writeText(output.value);
  message.textContent = "Output copied.";
});

document.getElementById("downloadButton").addEventListener("click", () => {
  if (!lastBlob) return;
  const url = URL.createObjectURL(lastBlob);
  const a = document.createElement("a");
  a.href = url; a.download = lastFileName; a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("runButton").addEventListener("click", async () => {
  const button = document.getElementById("runButton");
  button.disabled = true;
  message.textContent = "Processing...";
  output.value = "";
  lastBlob = null;
  document.getElementById("downloadButton").disabled = true;

  try {
    let response;
    const file = fileInput.files[0];

    if (multipart.has(selected[0]) && file) {
      const form = new FormData();
      form.append("file", file);
      response = await fetch(API_BASE + selected[1], { method: "POST", body: form });
    } else {
      response = await fetch(API_BASE + selected[1], {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: input.value })
      });
    }

    const contentType = response.headers.get("content-type") || "";
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `HTTP ${response.status}`);
    }

    if (contentType.includes("application/json")) {
      const result = await response.json();
      if (result.success === false) throw new Error(result.message || "Operation failed");
      const value = result.data?.formattedContent ?? result.data?.content ??
                    result.formattedContent ?? result.data ?? result;
      output.value = typeof value === "string" ? value : JSON.stringify(value, null, 2);
      lastBlob = new Blob([output.value], { type: "text/plain;charset=utf-8" });
      lastFileName = "output.txt";
    } else {
      lastBlob = await response.blob();
      const disposition = response.headers.get("content-disposition") || "";
      const match = disposition.match(/filename="?([^";]+)"?/i);
      lastFileName = match ? match[1] : "output.bin";
      output.value = `Binary output received: ${lastFileName}\nSize: ${lastBlob.size.toLocaleString()} bytes`;
    }

    document.getElementById("downloadButton").disabled = false;
    document.getElementById("outputInfo").textContent = "Operation completed";
    message.textContent = "Success.";
  } catch (error) {
    output.value = "";
    message.textContent = "Error: " + error.message;
    document.getElementById("outputInfo").textContent = "Operation failed";
  } finally {
    button.disabled = false;
  }
});

renderList();
selectOperation(selected, "FORMAT & PROCESS");
