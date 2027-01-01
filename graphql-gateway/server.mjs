
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { GraphQLScalarType, Kind, valueFromASTUntyped } from 'graphql';
import { runFileGenerator } from "./modules/file-generator/index.mjs";

const JSONScalar = new GraphQLScalarType({
  name: 'JSON',
  description: 'Arbitrary JSON values',
  serialize: (value) => value,
  parseValue: (value) => value,
  parseLiteral: (ast) => valueFromASTUntyped(ast),
});

const endpoints = {
  // JSON formatting and processing
  JSON_FORMAT: "format",
  JSON_MINIFY: "minify",
  JSON_VALIDATE: "validate",
  JSON_ESCAPE: "escape",
  JSON_UNESCAPE: "unescape",
  JSON_SORT_KEYS: "sort-keys",
  JSON_REMOVE_DUPLICATE_KEYS: "remove-duplicate-keys",
  JSON_FLATTEN: "flatten",
  JSON_UNFLATTEN: "unflatten",

  // Tabular formats
  JSON_TO_CSV: "json-to-csv",
  CSV_TO_JSON: "csv-to-json",
  JSON_TO_TSV: "json-to-tsv",
  TSV_TO_JSON: "tsv-to-json",
  JSON_TO_EXCEL: "json-to-excel",
  EXCEL_TO_JSON: "excel-to-json",
  CSV_TO_SQL: "csv-to-sql",
  SQL_TO_CSV: "sql-to-csv",

  // Markup and data formats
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

  // GraphQL and SQL
  JSON_TO_GRAPHQL: "json-to-graphql",
  GRAPHQL_TO_JSON: "graphql-to-json",
  JSON_TO_SQL: "json-to-sql",
  SQL_TO_JSON: "sql-to-json",

  // JSON patching and merging
JSON_PATCH: "patch",
JSON_MERGE_PATCH: "merge-patch",
JSON_MERGE: "merge",

  // Programming-language conversions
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



const typeDefs = `#graphql
scalar JSON

type Mutation {
  jsonDiffOperation(
    operation: String!
    leftContent: String!
    rightContent: String!
  ): JSON!

  jsonConvertor(
    operation: String!
    content: String
    fileBase64: String
    fileName: String
  ): JSON!

  fileConvertor(
    operation: String!
    content: String
    fileBase64: String
    fileName: String
  ): JSON!

  fileGenerator(
    operation: String!
    target: String
    content: String
    data: JSON
    databaseData: JSON
    tableName: String
  ): JSON!


  codeDiff(
  operation: String!
  originalContent: String
  modifiedContent: String
  targetContent: String
  section: String
  replacement: String
  destination: String
  originalFileName: String
  modifiedFileName: String
  outputFileName: String
): JSON!
}

  type Query {
    hello: String!
    gatewayStatus: String!
    jsonDiff(leftContent: String!, rightContent: String!): JSON!
    jsonFormat(content: String!): JSON!
  }
`;



const FILE_CONVERTER_OPERATIONS = {
  WORD_TO_PDF: {
    endpoint: "/api/office-to-pdf.php",
    method: "POST",
    uploadField: "file",
    extensions: ["doc", "docx"],
    outputExtension: "pdf"
  },

  PPT_TO_PDF: {
    endpoint: "/api/office-to-pdf.php",
    method: "POST",
    uploadField: "file",
    extensions: ["ppt", "pptx"],
    outputExtension: "pdf"
  },

  PDF_TO_WORD: {
    endpoint: "/pdfapi/convert.php",
    method: "POST",
    uploadField: "pdf",
    extensions: ["pdf"],
    outputExtension: "docx"
  },

  PDF_TO_PPT: {
    endpoint: "/pdfapi/convert-ppt.php",
    method: "POST",
    uploadField: "pdf",
    extensions: ["pdf"],
    outputExtension: "pptx"
  }
};


function getDownloadFileName(response, fallback) {
  const disposition =
    response.headers.get("content-disposition") || "";

  // Supports both filename="..." and filename*=UTF-8''...
  const encoded = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (encoded) {
    try {
      return decodeURIComponent(encoded[1]);
    } catch {}
  }

  const regular = disposition.match(/filename="?([^";]+)"?/i);
  return regular ? regular[1] : fallback;
}


async function runFileConvertor({
  operation,
  fileBase64,
  fileName
}) {
  const op = String(operation || "").trim().toUpperCase();

  // Find operation configuration.
  const config = FILE_CONVERTER_OPERATIONS[op];

  if (!config) {
    throw new Error(
      `Unsupported File Converter operation: ${op}`
    );
  }

  // Validate required inputs.
  if (!fileBase64 || !fileName) {
    throw new Error(
      "Both fileBase64 and fileName are required."
    );
  }

  // Validate input extension.
  const extension = String(fileName)
    .split(".")
    .pop()
    .toLowerCase();

  if (!config.extensions.includes(extension)) {
    throw new Error(
      `${op} does not support the .${extension} file extension.`
    );
  }

  // Normalize Base64.
  const rawBase64 = String(fileBase64);

  const normalizedBase64 = rawBase64
    .replace(/^data:[^,]*;base64,/i, "")
    .replace(/\s/g, "");

  // Validate Base64 without applying regular expressions to the
  // complete input string. This avoids regex stack overflow on large files.

  const invalidCharacters = [];

  let invalidCharacterCount = 0;
  let paddingStart = normalizedBase64.length;

  while (
    paddingStart > 0 &&
    normalizedBase64.charCodeAt(paddingStart - 1) === 61
  ) {
    paddingStart--;
  }

  const paddingCount =
    normalizedBase64.length - paddingStart;

  for (let i = 0; i < normalizedBase64.length; i++) {

    const code = normalizedBase64.charCodeAt(i);

    const isBase64Character =
      (code >= 65 && code <= 90) ||
      (code >= 97 && code <= 122) ||
      (code >= 48 && code <= 57) ||
      code === 43 ||
      code === 47;

    const isValidPadding =
      i >= paddingStart && code === 61;

    if (!isBase64Character && !isValidPadding) {

      invalidCharacterCount++;

      if (invalidCharacters.length < 5) {
        invalidCharacters.push({
          character: normalizedBase64[i],
          position: i
        });
      }
    }
  }

  const validPadding =
    paddingCount === 0 ||
    (paddingCount === 1 && paddingStart % 4 === 3) ||
    (paddingCount === 2 && paddingStart % 4 === 2);

  const base64Valid =
    normalizedBase64.length > 0 &&
    normalizedBase64.length % 4 === 0 &&
    paddingCount <= 2 &&
    validPadding &&
    invalidCharacterCount === 0;

  const base64Diagnostics = {
    receivedType: typeof fileBase64,
    receivedLength: rawBase64.length,
    normalizedLength: normalizedBase64.length,
    lengthModulo4: normalizedBase64.length % 4,
    first20: normalizedBase64.substring(0, 20),
    last10: normalizedBase64.slice(-10),
    invalidCharacterCount,
    invalidCharacters,
    regexValid: base64Valid
  };

  console.log("PPT/FILE BASE64 VALIDATION:", base64Diagnostics);

  if (!base64Valid) {
    throw new Error(
      "Invalid Base64: " +
      JSON.stringify(base64Diagnostics)
    );
  }
  // Decode and verify Base64.
  const fileBuffer = Buffer.from(
    normalizedBase64,
    "base64"
  );

  if (
    !fileBuffer.length ||
    fileBuffer.toString("base64") !== normalizedBase64
  ) {
    throw new Error("Base64 decoding verification failed.");
  }

  // Resolve PHP backend URL.
  const baseUrl = (
    process.env.FILE_CONVERTER_BASE_URL ||
    "http://fileconverter-php"
  ).replace(/\/+$/, "");

  // Prepare multipart request.
  const formData = new FormData();

  formData.append(
    config.uploadField,
    new Blob([fileBuffer]),
    fileName
  );

  // Call PHP endpoint.
  const response = await fetch(
    `${baseUrl}${config.endpoint}`,
    {
      method: config.method || "POST",
      body: formData
    }
  );

  let responseBuffer = Buffer.from(
    await response.arrayBuffer()
  );

  const responseContentType =
    response.headers.get("content-type") ||
    "application/octet-stream";

  // Handle HTTP errors and JSON error responses.
  if (
    !response.ok ||
    responseContentType.toLowerCase().includes("application/json")
  ) {
    const responseText = responseBuffer.toString("utf8");

    let message = responseText;

    try {
      const errorData = JSON.parse(responseText);

      message =
        errorData.error ||
        errorData.message ||
        responseText;
    } catch {}

    throw new Error(
      `File Converter ${op} failed (HTTP ${response.status}): ${message}`
    );
  }

  if (!responseBuffer.length) {
    throw new Error(`${op} returned an empty file.`);
  }

  // Validate PDF output using its actual file signature.
  let contentType = responseContentType;

  if (config.outputExtension.toLowerCase() === "pdf") {
    const pdfSignature = Buffer.from("%PDF-");
    const pdfHeaderIndex = responseBuffer.indexOf(pdfSignature);

    const hasOnlyWhitespaceBeforeHeader =
      pdfHeaderIndex >= 0 &&
      pdfHeaderIndex <= 1024 &&
      responseBuffer
        .subarray(0, pdfHeaderIndex)
        .every(byte => [9, 10, 13, 32].includes(byte));

    if (!hasOnlyWhitespaceBeforeHeader) {
      const preview = responseBuffer
        .subarray(0, 300)
        .toString("utf8");

      throw new Error(
        `${op} did not return a valid PDF file. ` +
        `Received Content-Type: ${responseContentType}. ` +
        `Response preview: ${preview}`
      );
    }

    // Remove harmless leading whitespace before the PDF signature.
    if (pdfHeaderIndex > 0) {
      responseBuffer = responseBuffer.subarray(pdfHeaderIndex);
    }

    // Trust the verified file signature, not the PHP header.
    contentType = "application/pdf";
  }

  // Determine output filename.
  const fallbackName =
    `${fileName.replace(/\.[^.]+$/, "")}.${config.outputExtension}`;

  return {
    success: true,
    operation: op,
    fileName: getDownloadFileName(response, fallbackName),
    contentType,
    size: responseBuffer.length,
    base64: responseBuffer.toString("base64")
  };
}


const resolvers = {
  JSON: JSONScalar,

  Query: {
    hello: () => 'Hello from TextToolkit GraphQL!',

    gatewayStatus: () => 'GraphQL gateway is running',

    jsonDiff: async (_, { leftContent, rightContent }) => {
      const baseUrl = (
        process.env.UPP_BASE_URL || 'http://upp-backend'
      ).replace(/\/+$/, '');

      const response = await fetch(
        `${baseUrl}/api/v1/text/json/diff`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            leftContent,
            rightContent,
          }),
        }
      );

      const responseText = await response.text();

      let result;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(
          `UPP returned a non-JSON response (HTTP ${response.status})`
        );
      }

      if (!response.ok) {
        throw new Error(
          `UPP JSON Diff failed (HTTP ${response.status}): ${
            result.message || responseText
          }`
        );
      }

      return result;
    },
    jsonFormat: async (_, { content }) => {
  const baseUrl = (
    process.env.UPP_BASE_URL || 'http://upp-backend'
  ).replace(/\/+$/, '');

  const response = await fetch(
    `${baseUrl}/api/v1/text/json/format`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ content }),
    }
  );

  const responseText = await response.text();

  let result;
  try {
    result = JSON.parse(responseText);
  } catch {
    throw new Error(
      `UPP returned a non-JSON response (HTTP ${response.status})`
    );
  }

  if (!response.ok) {
    throw new Error(
      `UPP JSON Formatter failed (HTTP ${response.status}): ${
        result.message || responseText
      }`
    );
  }

  return result;
},
  },

  Mutation: {

    jsonDiffOperation: async (_, { operation, leftContent, rightContent }) => {
      const operationMap = {
        DIFF: "diff",
        PATCH: "patch",
        MERGE: "merge",
        MERGE_PATCH: "merge-patch"
      };

      const endpoint = operationMap[String(operation).trim().toUpperCase()];

      if (!endpoint) {
        throw new Error(`Unsupported JSON Diff operation: ${operation}`);
      }

      const baseUrl = (
        process.env.UPP_BASE_URL || "http://upp-backend"
      ).replace(/\/+$/, "");

      const response = await fetch(
        `${baseUrl}/api/v1/text/json/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({ leftContent, rightContent })
        }
      );

      const responseText = await response.text();

      let result;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(
          `UPP returned a non-JSON response (HTTP ${response.status})`
        );
      }

      if (!response.ok) {
        throw new Error(
          `UPP JSON ${operation} failed (HTTP ${response.status}): ${
            result.message || responseText
          }`
        );
      }

      return result;
    },

    fileGenerator: async (_, args) => {
      console.log("FILE GENERATOR RESOLVER CALLED");
      console.log("Operation:", args.operation);
      console.log("Target:", args.target);

      try {
        return runFileGenerator(args);
      } catch (error) {
        console.error("FILE GENERATOR ERROR:", error);

        return {
          success: false,
          error: error.message
        };
      }
    },
fileConvertor: async (_, args) => {
  console.log("FILE CONVERTER RESOLVER CALLED");
  console.log("Operation:", args.operation);
  console.log("File name:", args.fileName);

  try {
    const result = await runFileConvertor(args);

    console.log("FILE CONVERTER RESULT:", {
      success: result.success,
      message: result.message,
      fileName: result.fileName
    });

    return result;
  } catch (error) {
    console.error("FILE CONVERTER ERROR:", error);

    return {
      success: false,
      error: error.message
    };
  }
},

    // fileConvertor: async (_, args) => {
    //   console.log("FILE CONVERTER RESOLVER CALLED");
    //   console.log("Operation:", args.operation);

    //   const result = await runFileConvertor(args);

    //   console.log("FILE CONVERTER RESULT:", result);

    //   return result;
    // },
jsonConvertor: async (_, { operation, content, fileBase64, fileName }) => {
  const operationName = String(operation || "").trim().toUpperCase();
  const endpoint = endpoints[operationName];

  if (!endpoint) {
    throw new Error(
      `Unsupported JSON Converter operation: ${operation}`
    );
  }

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

  const baseUrl = (
    process.env.UPP_BASE_URL || "http://upp-backend"
  ).replace(/\/+$/, "");

  let requestBody;
  const headers = { Accept: "*/*" };

  if (multipartOperations.has(operationName)) {
    const formData = new FormData();

    if (fileBase64 !== undefined && fileBase64 !== null &&
        String(fileBase64).trim() !== "") {

      const normalizedBase64 = String(fileBase64)
        .replace(/^data:[^,]*;base64,/i, "")
        .replace(/\s/g, "");

      if (
        normalizedBase64.length === 0 ||
        normalizedBase64.length % 4 !== 0 ||
        !/^[A-Za-z0-9+/]*={0,2}$/.test(normalizedBase64) ||
        /=/.test(normalizedBase64.slice(0, -2))
      ) {
        throw new Error("Invalid Base64 file data.");
      }

      const fileBuffer = Buffer.from(normalizedBase64, "base64");

      if (
        fileBuffer.length === 0 ||
        fileBuffer.toString("base64") !== normalizedBase64
      ) {
        throw new Error("Base64 file data failed validation.");
      }

      formData.append(
        "file",
        new Blob([fileBuffer]),
        fileName || "upload.bin"
      );

    } else if (content !== undefined && content !== null) {
      formData.append("content", String(content));

    } else {
      throw new Error(
        `Operation ${operationName} requires fileBase64 or content.`
      );
    }

    requestBody = formData;

  } else {
    headers["Content-Type"] = "application/json";
    requestBody = JSON.stringify({ content });
  }

  const response = await fetch(
    `${baseUrl}/api/v1/text/json/${endpoint}`,
    {
      method: "POST",
      headers,
      body: requestBody
    }
  );

  const buffer = Buffer.from(await response.arrayBuffer());
  const responseText = buffer.toString("utf8");

  if (!response.ok) {
    let message = responseText;

    try {
      const errorData = JSON.parse(responseText);

      if (Array.isArray(errorData.errors)) {
        message = errorData.errors.join("\n");
      } else {
        message =
          errorData.message ||
          errorData.error ||
          responseText;
      }
    } catch {
      // Keep the original response body.
    }

    throw new Error(
      `UPP operation ${operationName} failed (HTTP ${response.status}): ${message}`
    );
  }

  const contentType =
    response.headers.get("content-type") ||
    "application/octet-stream";

  if (contentType.toLowerCase().includes("application/json")) {
    try {
      return JSON.parse(responseText);
    } catch {
      throw new Error(
        `UPP returned invalid JSON for ${operationName}`
      );
    }
  }

  return {
    fileName:
      fileName ||
      (endpoint === "json-to-excel"
        ? "output_excel.zip"
        : `output.${endpoint.split("-to-").pop() || "bin"}`),
    contentType,
    base64: buffer.toString("base64")
  };
},
  codeDiff: async (_, args) => {
  const {
    operation,
    originalContent = "",
    modifiedContent = "",
    targetContent,
    section = "",
    replacement = "",
    destination = "output",
    originalFileName = "original.txt",
    modifiedFileName = "modified.txt",
    outputFileName = "output.txt"
  } = args;

  const op = operation.trim().toUpperCase();
  const dest = destination.trim().toLowerCase();

  const failure = (message) => ({
    success: false,
    message,
    content: null
  });

  if (!["original", "modified", "output"].includes(dest)) {
    return failure("Invalid destination.");
  }

  if (op === "USE_ORIGINAL") {
    return {
      success: true,
      operation: op,
      destination: "output",
      fileName: outputFileName,
      content: originalContent,
      previewOnly: true
    };
  }

  if (op === "USE_MODIFIED") {
    return {
      success: true,
      operation: op,
      destination: "output",
      fileName: outputFileName,
      content: modifiedContent,
      previewOnly: true
    };
  }

  if (op === "SWAP") {
    return {
      success: true,
      operation: op,
      originalContent: modifiedContent,
      modifiedContent: originalContent,
      originalFileName: modifiedFileName,
      modifiedFileName: originalFileName,
      previewOnly: true
    };
  }

  if (op === "COMPARE") {
    return {
      success: true,
      operation: op,
      identical: originalContent === modifiedContent,
      originalCharacters: originalContent.length,
      modifiedCharacters: modifiedContent.length,
      originalLines: originalContent
        ? originalContent.split("\n").length : 0,
      modifiedLines: modifiedContent
        ? modifiedContent.split("\n").length : 0
    };
  }

  const patchModes = [
    "REPLACE",
    "DELETE",
    "INSERT_BEFORE",
    "INSERT_AFTER",
    "APPEND",
    "PREPEND"
  ];

  if (!patchModes.includes(op)) {
    return failure(
      "Unsupported operation. Use REPLACE, DELETE, INSERT_BEFORE, INSERT_AFTER, APPEND, PREPEND, USE_ORIGINAL, USE_MODIFIED, SWAP, or COMPARE."
    );
  }

  let current;

  if (typeof targetContent === "string") {
    current = targetContent;
  } else if (dest === "original") {
    current = originalContent;
  } else if (dest === "modified") {
    current = modifiedContent;
  } else {
    current = "";
  }

  let proposed;

  if (op === "APPEND") {
    if (!replacement.trim()) {
      return failure("Enter the code you want to append.");
    }

    proposed = current
      ? current.replace(/\s*$/, "") + "\n\n" + replacement + "\n"
      : replacement;
  } else if (op === "PREPEND") {
    if (!replacement.trim()) {
      return failure("Enter the code you want to prepend.");
    }

    proposed = current
      ? replacement + "\n\n" + current.replace(/^\s*/, "")
      : replacement;
  } else {
    if (!section.trim()) {
      return failure("Enter the exact target section.");
    }

    const first = current.indexOf(section);

    if (first === -1) {
      return failure("The exact target section was not found.");
    }

    if (current.indexOf(section, first + section.length) !== -1) {
      return failure(
        "The target section occurs more than once. Include more surrounding code."
      );
    }

    switch (op) {
      case "REPLACE":
        proposed =
          current.slice(0, first) +
          replacement +
          current.slice(first + section.length);
        break;

      case "DELETE":
        proposed =
          current.slice(0, first) +
          current.slice(first + section.length);
        break;

      case "INSERT_BEFORE":
        proposed =
          current.slice(0, first) +
          replacement +
          current.slice(first);
        break;

      case "INSERT_AFTER":
        proposed =
          current.slice(0, first + section.length) +
          replacement +
          current.slice(first + section.length);
        break;
    }
  }

  return {
    success: true,
    operation: op,
    destination: dest,
    fileName:
      dest === "original" ? originalFileName :
      dest === "modified" ? modifiedFileName :
      outputFileName,
    beforeCharacters: current.length,
    afterCharacters: proposed.length,
    content: proposed,
    previewOnly: true,
    message: "Patch preview generated. No editor content was changed."
  };
},
},

};

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

const { url } = await startStandaloneServer(server, {
  listen: {
    port: 4000,
    host: '0.0.0.0',
  },
});

console.log(`GraphQL gateway ready at ${url}`);
