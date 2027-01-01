const http = require("node:http");

const GRAPHQL_URL =
  process.env.GRAPHQL_URL || "http://graphql-gateway:4000/";

const MAX_BODY_SIZE = 48 * 1024 * 1024;

const endpoints = {
  JSON_FORMAT: "format",
  JSON_MINIFY: "minify",
  JSON_VALIDATE: "validate",
  JSON_ESCAPE: "escape",
  JSON_UNESCAPE: "unescape",
  JSON_SORT_KEYS: "sort-keys",
  JSON_REMOVE_DUPLICATE_KEYS: "remove-duplicate-keys",
  JSON_FLATTEN: "flatten",
  JSON_UNFLATTEN: "unflatten",

  JSON_TO_CSV: "json-to-csv",
  CSV_TO_JSON: "csv-to-json",
  JSON_TO_TSV: "json-to-tsv",
  TSV_TO_JSON: "tsv-to-json",
  JSON_TO_EXCEL: "json-to-excel",
  EXCEL_TO_JSON: "excel-to-json",
  CSV_TO_SQL: "csv-to-sql",
  SQL_TO_CSV: "sql-to-csv",

  JSON_TO_MARKDOWN: "json-to-markdown",
  MARKDOWN_TO_JSON: "markdown-to-json",
  JSON_TO_HTML: "json-to-html",
  HTML_TO_JSON: "html-to-json",
  JSON_TO_XML: "json-to-xml",
  XML_TO_JSON: "xml-to-json",
  JSON_TO_YAML: "json-to-yaml",
  YAML_TO_JSON: "yaml-to-json",
  JSON_TO_INI: "json-to-ini",
  INI_TO_JSON: "ini-to-json",
  JSON_TO_HCL: "json-to-hcl",
  HCL_TO_JSON: "hcl-to-json",
  JSON_TO_PROPERTIES: "json-to-properties",
  PROPERTIES_TO_JSON: "properties-to-json",
  JSON_TO_BSON: "json-to-bson",
  BSON_TO_JSON: "bson-to-json",
  JSON_TO_BASE64: "json-to-base64",
  BASE64_TO_JSON: "base64-to-json",
  JSON_TO_AVRO: "json-to-avro",
  AVRO_TO_JSON: "avro-to-json",

  JSON_TO_GRAPHQL: "json-to-graphql",
  GRAPHQL_TO_JSON: "graphql-to-json",
  JSON_TO_SQL: "json-to-sql",
  SQL_TO_JSON: "sql-to-json",

  JSON_DIFF: "diff",
  JSON_PATCH: "patch",
  JSON_MERGE_PATCH: "merge-patch",
  JSON_MERGE: "merge",

  JSON_TO_JAVA_CLASS: "json-to-java-class",
  JAVA_CLASS_TO_JSON: "java-class-to-json",
  JSON_TO_PYTHON: "json-to-python",
  PYTHON_TO_JSON: "python-to-json",
  JSON_TO_JAVASCRIPT: "json-to-javascript",
  JAVASCRIPT_TO_JSON: "javascript-to-json",
  JSON_TO_TYPESCRIPT: "json-to-typescript",
  TYPESCRIPT_TO_JSON: "typescript-to-json",
  JSON_TO_CSHARP: "json-to-csharp",
  CSHARP_TO_JSON: "csharp-to-json",
  JSON_TO_PHP: "json-to-php",
  PHP_TO_JSON: "php-to-json",
  JSON_TO_CPLUSPLUS: "json-to-cplusplus",
  CPLUSPLUS_TO_JSON: "cplusplus-to-json",
  JSON_TO_GO: "json-to-go",
  GO_TO_JSON: "go-to-json",
  JSON_TO_KOTLIN: "json-to-kotlin",
  KOTLIN_TO_JSON: "kotlin-to-json"
};

const operationByEndpoint = new Map(
  Object.entries(endpoints).map(([operation, endpoint]) => [
    endpoint,
    operation
  ])
);

const multipartOperations = new Set([
  "EXCEL_TO_JSON",
  "BSON_TO_JSON",
  "JSON_TO_BSON",
  "JSON_TO_PYTHON",
  "PYTHON_TO_JSON",
  "JAVASCRIPT_TO_JSON",
  "TYPESCRIPT_TO_JSON",
  "CSHARP_TO_JSON",
  "JSON_TO_JAVASCRIPT",
  "JSON_TO_TYPESCRIPT",
  "JSON_TO_CSHARP"
]);

const zipFileNames = {
  JSON_TO_CSV: "output_csv.zip",
  JSON_TO_EXCEL: "output_excel.zip",
  JSON_TO_HTML: "output_html.zip",
  JSON_TO_MARKDOWN: "output_md.zip",
  JSON_TO_TSV: "output_tsv.zip"
};

const allowedOrigins = new Set([
  "http://localhost:8083",
  "http://localhost:8084",
  "http://localhost:8085",
  "http://localhost:8086",
  "http://localhost:8087",
  "http://localhost:8088",
  "http://127.0.0.1:8083",
  "http://127.0.0.1:8084",
  "http://127.0.0.1:8085",
  "http://127.0.0.1:8086",
  "http://127.0.0.1:8087",
  "http://127.0.0.1:8088"
]);

function sendJson(res, status, data) {
  const body = JSON.stringify(data);

  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });

  res.end(body);
}

function collectBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    req.on("data", chunk => {
      size += chunk.length;

      if (size > MAX_BODY_SIZE) {
        reject(new Error("Request body exceeds the adapter limit."));
        req.destroy();
        return;
      }

      chunks.push(chunk);
    });

    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function parseMultipart(buffer, contentType) {
  const match = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);

  if (!match) {
    throw new Error("Multipart boundary is missing.");
  }

  const boundary = match[1] || match[2];
  const input = buffer.toString("latin1");
  const parts = input.split(`--${boundary}`);

  const result = {
    content: undefined,
    fileBase64: undefined,
    fileName: undefined
  };

  for (const part of parts) {
    const cleaned = part.replace(/^\r\n/, "").replace(/\r\n$/, "");

    if (!cleaned || cleaned === "--") continue;

    const separator = cleaned.indexOf("\r\n\r\n");
    if (separator < 0) continue;

    const headers = cleaned.slice(0, separator);
    let data = cleaned.slice(separator + 4);

    data = data.replace(/\r\n$/, "");

    const disposition = headers.match(
      /content-disposition:[^\r\n]*name="([^"]+)"(?:;\s*filename="([^"]*)")?/i
    );

    if (!disposition) continue;

    const fieldName = disposition[1];
    const fileName = disposition[2];

    if (fileName !== undefined) {
      const fileBuffer = Buffer.from(data, "latin1");

      result.fileBase64 = fileBuffer.toString("base64");
      result.fileName = fileName || "upload.bin";
    } else if (fieldName === "content") {
      result.content = Buffer.from(data, "latin1").toString("utf8");
    }
  }

  return result;
}

function safeFileName(name) {
  const value = String(name || "output.bin").replace(/\\/g, "/");
  return value.split("/").pop().replace(/[\r\n"]/g, "_") || "output.bin";
}

const jsonDiffOperations = new Set([
  "JSON_DIFF",
  "JSON_PATCH",
  "JSON_MERGE",
  "JSON_MERGE_PATCH"
]);

async function executeJsonDiffGraphQL(operation, input) {
  const query = `
    mutation(
      $operation: String!
      $leftContent: String!
      $rightContent: String!
    ) {
      jsonDiffOperation(
        operation: $operation
        leftContent: $leftContent
        rightContent: $rightContent
      )
    }
  `;

  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify({
      query,
      variables: {
        operation: operation.replace(/^JSON_/, ""),
        leftContent: input.leftContent ?? "",
        rightContent: input.rightContent ?? ""
      }
    })
  });

  const responseText = await response.text();
  let payload;

  try {
    payload = JSON.parse(responseText);
  } catch {
    throw new Error(
      `GraphQL gateway returned invalid JSON (HTTP ${response.status}).`
    );
  }

  if (!response.ok || payload.errors?.length) {
    const message = payload.errors
      ? payload.errors.map(error => error.message).join("\n")
      : `GraphQL HTTP ${response.status}`;

    throw new Error(message);
  }

  if (!payload.data || payload.data.jsonDiffOperation === undefined) {
    throw new Error(
      "GraphQL response did not contain jsonDiffOperation data."
    );
  }

  return payload.data.jsonDiffOperation;
}
async function executeGraphQL(operation, input) {
  if (jsonDiffOperations.has(operation)) {
    return executeJsonDiffGraphQL(operation, input);
  }
  const query = `
    mutation(
      $operation: String!
      $content: String
      $fileBase64: String
      $fileName: String
    ) {
      jsonConvertor(
        operation: $operation
        content: $content
        fileBase64: $fileBase64
        fileName: $fileName
      )
    }
  `;

  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify({
      query,
      variables: {
        operation,
        content: input.content ?? null,
        fileBase64: input.fileBase64 ?? null,
        fileName: input.fileName ?? null
      }
    })
  });

  const responseText = await response.text();

  let payload;

  try {
    payload = JSON.parse(responseText);
  } catch {
    throw new Error(
      `GraphQL gateway returned invalid JSON (HTTP ${response.status}).`
    );
  }

  if (!response.ok || payload.errors?.length) {
    const message = payload.errors
      ? payload.errors.map(error => error.message).join("\n")
      : `GraphQL HTTP ${response.status}`;

    throw new Error(message);
  }

  if (!payload.data || payload.data.jsonConvertor === undefined) {
    throw new Error("GraphQL response did not contain jsonConvertor data.");
  }

  return payload.data.jsonConvertor;
}

async function handleRequest(req, res) {
  const origin = req.headers.origin;

  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET, POST, OPTIONS"
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Accept, Authorization, X-Requested-With"
    );
  }

  if (req.method === "OPTIONS") {
    if (origin && !allowedOrigins.has(origin)) {
      res.writeHead(403);
      res.end();
      return;
    }

    res.writeHead(204);
    res.end();
    return;
  }

  const pathname = new URL(
    req.url,
    "http://localhost"
  ).pathname;

  if (pathname === "/health" && req.method === "GET") {
    return sendJson(res, 200, {
      success: true,
      service: "JSON REST Adapter",
      graphqlUrl: GRAPHQL_URL,
      operationCount: operationByEndpoint.size
    });
  }

  const prefix = "/api/v1/text/json/";

  if (!pathname.startsWith(prefix)) {
    return sendJson(res, 404, {
      success: false,
      message: "REST endpoint not found."
    });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return sendJson(res, 405, {
      success: false,
      message: "Only POST is supported."
    });
  }

  const endpoint = pathname.slice(prefix.length).replace(/\/+$/, "");
  const operation = operationByEndpoint.get(endpoint);

  if (!operation) {
    return sendJson(res, 404, {
      success: false,
      message: `Unknown JSON Converter endpoint: ${endpoint}`
    });
  }

  try {
    const buffer = await collectBody(req);
    const contentType = req.headers["content-type"] || "";

    let input = {};

    if (contentType.toLowerCase().includes("multipart/form-data")) {
      input = parseMultipart(buffer, contentType);
    } else {
      try {
        input = buffer.length ? JSON.parse(buffer.toString("utf8")) : {};
      } catch {
        return sendJson(res, 400, {
          success: false,
          message: "Invalid JSON request body."
        });
      }
    }

    if (
      multipartOperations.has(operation) &&
      !input.fileBase64 &&
      input.content === undefined
    ) {
      return sendJson(res, 400, {
        success: false,
        message: `Operation ${operation} requires a file or content.`
      });
    }

    const result = await executeGraphQL(operation, input);

    if (
      result &&
      typeof result === "object" &&
      typeof result.base64 === "string"
    ) {
      const binary = Buffer.from(result.base64, "base64");

      const outputName = safeFileName(
        zipFileNames[operation] || result.fileName
      );

      res.writeHead(200, {
        "Content-Type": result.contentType ||
          "application/octet-stream",
        "Content-Disposition":
          `attachment; filename="${outputName}"`,
        "Content-Length": binary.length
      });

      return res.end(binary);
    }

    return sendJson(res, 200, result);

  } catch (error) {
    console.error("JSON REST adapter error:", error.message);

    if (!res.headersSent) {
      sendJson(res, 502, {
        success: false,
        message: error.message || "JSON Converter request failed."
      });
    }
  }
}

const server = http.createServer(handleRequest);

server.requestTimeout = 120000;
server.headersTimeout = 30000;

server.listen(8080, "0.0.0.0", () => {
  console.log("JSON REST adapter listening on port 8080");
  console.log(`GraphQL gateway: ${GRAPHQL_URL}`);
  console.log(`Mapped operations: ${operationByEndpoint.size}`);
});



