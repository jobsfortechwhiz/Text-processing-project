const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const adapterPath = path.join(root, "json-rest-adapter", "server.js");
const gatewayPath = path.join(root, "graphql-gateway", "server.mjs");
const outputPath = path.join(__dirname, "openapi.json");

const adapter = fs.readFileSync(adapterPath, "utf8");
const gateway = fs.readFileSync(gatewayPath, "utf8");

const match = adapter.match(/const endpoints = \{([\s\S]*?)\n\};/);

if (!match) {
    throw new Error("Could not locate the REST endpoint map.");
}

const endpoints = {};

for (const line of match[1].split(/\r?\n/)) {
    const entry = line.match(/^\s*([A-Z0-9_]+):\s*"([^"]+)"\s*,?\s*$/);

    if (entry) endpoints[entry[1]] = entry[2];
}

if (Object.keys(endpoints).length !== 63) {
    throw new Error(
        `Expected 63 REST operations; found ${Object.keys(endpoints).length}.`
    );
}

const multipartOperations = [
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
];

const diffOperations = [
    "JSON_DIFF",
    "JSON_PATCH",
    "JSON_MERGE_PATCH",
    "JSON_MERGE"
];

const zipOperations = [
    "JSON_TO_CSV",
    "JSON_TO_EXCEL",
    "JSON_TO_HTML",
    "JSON_TO_MARKDOWN",
    "JSON_TO_TSV"
];

function tagFor(operation) {
    if (diffOperations.includes(operation)) {
        return "JSON Diff";
    }

    const formatterOperations = [
        "JSON_FORMAT",
        "JSON_MINIFY",
        "JSON_VALIDATE",
        "JSON_ESCAPE",
        "JSON_UNESCAPE",
        "JSON_SORT_KEYS",
        "JSON_REMOVE_DUPLICATE_KEYS",
        "JSON_FLATTEN",
        "JSON_UNFLATTEN"
    ];

    if (formatterOperations.includes(operation)) {
        return "JSON Formatter";
    }

    return "JSON Converter";
}

const operationContracts = {
    JSON_FORMAT: {
        requestProperties: {
            indent: {
                type: "integer",
                default: 4,
                description: "Number of indentation spaces."
            }
        },
        responseData: {
            formattedContent: { type: "string" }
        }
    },
    JSON_MINIFY: {
        responseData: {
            minifiedContent: { type: "string" }
        }
    },
    JSON_VALIDATE: {
        responseData: {
            isValid: { type: "boolean", const: true }
        }
    },
    JSON_ESCAPE: {
        responseData: {
            escapedContent: { type: "string" }
        }
    },
    JSON_UNESCAPE: {
        responseData: {
            unescapedContent: { type: "string" }
        }
    }
};

const paths = {};

for (const [operation, endpoint] of Object.entries(endpoints)) {
    const isDiff = diffOperations.includes(operation);
    const isMultipart = multipartOperations.includes(operation);
    const isZip = zipOperations.includes(operation);

    let requestSchema;

    if (isDiff) {
        requestSchema = {
            type: "object",
            required: ["leftContent", "rightContent"],
            properties: {
                leftContent: {
                    type: "string",
                    description: "First JSON document."
                },
                rightContent: {
                    type: "string",
                    description: "Second JSON document."
                }
            }
        };
    } else {
        requestSchema = {
            type: "object",
            properties: {
                content: {
                    type: "string",
                    description: "Input content for the selected operation."
                },
                fileBase64: {
                    type: "string",
                    description: "Base64-encoded input file."
                },
                fileName: {
                    type: "string",
                    description: "Original input filename."
                }
            }
        };
    }

    const requestContent = {
        "application/json": {
            schema: requestSchema
        }
    };

    if (isMultipart) {
        requestContent["multipart/form-data"] = {
            schema: {
                type: "object",
                properties: {
                    content: {
                        type: "string",
                        description: "Optional text content."
                    },
                    file: {
                        type: "string",
                        format: "binary",
                        description: "Optional uploaded file."
                    }
                },
                anyOf: [
                    { required: ["content"] },
                    { required: ["file"] }
                ]
            }
        };
    }

    const successContent = isZip
        ? {
            "application/zip": {
                schema: { type: "string", format: "binary" }
            },
            "application/octet-stream": {
                schema: { type: "string", format: "binary" }
            }
        }
        : {
            "application/json": {
                schema: {
                    $ref: "#/components/schemas/ApiSuccess"
                }
            },
            "application/octet-stream": {
                schema: { type: "string", format: "binary" }
            }
        };

    paths[`/api/v1/text/json/${endpoint}`] = {
        servers: [
            {
                url: "http://localhost:8080",
                description: "JSON REST Adapter"
            }
        ],
        post: {
            tags: [tagFor(operation)],
            operationId: operation,
            summary: operation.replace(/_/g, " "),
            description:
                `Executes the ${operation} operation. ` +
                (isDiff
                    ? "Requires leftContent and rightContent."
                    : isMultipart
                        ? "Accepts JSON or multipart input. Multipart accepts a file and/or content."
                        : "Accepts a JSON request body."),
            requestBody: {
                required: true,
                content: requestContent
            },
            responses: {
                "200": {
                    description: "Operation completed. Returns JSON or a binary attachment.",
                    content: successContent
                },
                "400": {
                    description: "Invalid JSON request or required input is missing.",
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/Error" }
                        }
                    }
                },
                "404": {
                    description: "Endpoint not found.",
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/Error" }
                        }
                    }
                },
                "405": {
                    description: "HTTP method not supported.",
                    headers: {
                        Allow: {
                            description: "Supported methods.",
                            schema: { type: "string", example: "POST, OPTIONS" }
                        }
                    }
                },
                "502": {
                    description: "Upstream GraphQL or processing error.",
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/Error" }
                        }
                    }
                }
            }
        }
    };
}

const graphqlSDL = gateway.match(/const typeDefs = `([\s\S]*?)`;/);

if (!graphqlSDL) {
    throw new Error("Could not locate the GraphQL SDL.");
}

const graphqlSchema = graphqlSDL[1];

const graphqlNames = [
    "jsonDiffOperation",
    "jsonConvertor",
    "fileConvertor",
    "fileGenerator",
    "codeDiff",
    "hello",
    "gatewayStatus",
    "jsonDiff",
    "jsonFormat"
];

for (const name of graphqlNames) {
    if (!graphqlSchema.includes(name)) {
        throw new Error(`GraphQL operation missing from SDL: ${name}`);
    }
}

paths["/graphql"] = {
    servers: [
        {
            url: "http://localhost:4000",
            description: "GraphQL Gateway"
        }
    ],
    post: {
        tags: ["File Converter", "File Generator", "Code Diff", "GraphQL Gateway"],
        operationId: "graphqlRequest",
        summary: "Execute a GraphQL query or mutation",
        description:
            "Single GraphQL HTTP endpoint. Supports 5 mutations and 4 queries. " +
            "Use the GraphQL query field and pass arguments through variables. " +
            "GraphQL resolver errors may be returned in the errors array.",
        requestBody: {
            required: true,
            content: {
                "application/json": {
                    schema: {
                        type: "object",
                        required: ["query"],
                        properties: {
                            query: { type: "string" },
                            operationName: { type: "string" },
                            variables: { type: "object", additionalProperties: true },
                            extensions: { type: "object", additionalProperties: true }
                        },
                        examples: {
                            gatewayStatus: {
                                summary: "Gateway status query",
                                value: { query: "{ gatewayStatus }" }
                            },
                            jsonFormat: {
                                summary: "Format JSON",
                                value: {
                                    query: "query Format($content: String!) { jsonFormat(content: $content) }",
                                    variables: { content: "{\"name\":\"TextToolkit\"}" }
                                }
                            },
                            fileGenerator: {
                                summary: "Generate JSON output",
                                value: {
                                    query: "mutation Generate($operation: String!, $target: String, $data: JSON) { fileGenerator(operation: $operation, target: $target, data: $data) }",
                                    variables: {
                                        operation: "GENERATE",
                                        target: "json",
                                        data: [{ key: "name", type: "string" }]
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        responses: {
            "200": {
                description: "GraphQL execution result. May contain data, errors, or both.",
                content: {
                    "application/json": {
                        schema: {
                            type: "object",
                            properties: {
                                data: { type: "object", nullable: true },
                                errors: {
                                    type: "array",
                                    items: { type: "object", additionalProperties: true }
                                }
                            }
                        }
                    }
                }
            },
            "400": { description: "Invalid GraphQL HTTP request." }
        }
    }
};

const document = {
    openapi: "3.1.0",
    info: {
        title: "TextToolkit API",
        version: "1.0.0",
        description:
            "Central API documentation for TextToolkit. " +
            "REST operations are exposed through the JSON REST Adapter. " +
            "GraphQL operations are exposed through the GraphQL Gateway."
    },
    tags: [
        { name: "File Converter" },
        { name: "File Generator" },
        { name: "Code Diff" },
        { name: "JSON Converter" },
        { name: "JSON Diff" },
        { name: "JSON Formatter" },
        { name: "GraphQL Gateway" }
    ],
    paths,
    components: {
        schemas: {
            ApiSuccess: {
                type: "object",
                properties: {
                    success: { type: "boolean", const: true },
                    message: { type: "string" },
                    data: {},
                    errors: {
                        type: "array",
                        items: {}
                    },
                    meta: {
                        type: "array",
                        items: {}
                    }
                },
                required: ["success", "message", "data", "errors", "meta"]
            },
            ApiError: {
                type: "object",
                properties: {
                    success: { type: "boolean", const: false },
                    message: { type: "string" },
                    data: {
                        type: ["object", "array", "string", "number", "boolean", "null"]
                    },
                    errors: {
                        type: "array",
                        items: {}
                    },
                    meta: {
                        type: "array",
                        items: {}
                    }
                },
                required: ["success", "message", "data", "errors", "meta"]
            },
            Error: {
                $ref: "#/components/schemas/ApiError"
            }
        }
    }
};

fs.writeFileSync(outputPath, JSON.stringify(document, null, 2) + "\n");

const restCount = Object.keys(paths).filter(p => p.startsWith("/api/")).length;

console.log("OpenAPI file generated:", outputPath);
console.log("REST operations:", restCount);
console.log("GraphQL HTTP endpoints:", paths["/graphql"] ? 1 : 0);
console.log("GraphQL operations documented:", graphqlNames.length);
console.log("Total HTTP paths:", Object.keys(paths).length);

