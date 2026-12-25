import assert from "node:assert/strict";
import { runFileGenerator } from "./modules/file-generator/index.mjs";

const data = [
    { key: "name", type: "string", value: "Alice" },
    { key: "age", type: "int", value: "30" },
    { key: "active", type: "boolean", value: "true" }
];

// HTML through dispatcher
const html = runFileGenerator({
    operation: "GENERATE",
    target: "html",
    data
});

assert.equal(html.success, true);
assert.equal(html.target, "html");
assert.ok(html.output.includes("<!DOCTYPE html>"));
assert.ok(html.output.includes("Alice"));
console.log("PASS: Dispatcher HTML");

// CSS through dispatcher
const css = runFileGenerator({
    operation: "GENERATE",
    target: "css",
    data
});

assert.equal(css.success, true);
assert.equal(css.target, "css");
assert.ok(css.output.includes(".generated-data"));
console.log("PASS: Dispatcher CSS");

// Java through dispatcher
const java = runFileGenerator({
    operation: "GENERATE",
    target: "java",
    data
});

assert.equal(java.success, true);
assert.equal(java.target, "java");
assert.ok(java.output.includes("GeneratedModel"));
assert.ok(java.output.includes("Alice"));
console.log("PASS: Dispatcher Java");

// TypeScript alias through dispatcher
const typescript = runFileGenerator({
    operation: "GENERATE",
    target: "ts",
    data
});

assert.equal(typescript.success, true);
assert.equal(typescript.target, "ts");
assert.ok(typescript.output.includes("GeneratedModel"));
console.log("PASS: Dispatcher TypeScript");

// Existing JSON route
const json = runFileGenerator({
    operation: "GENERATE",
    target: "json",
    data: [
        { id: 1, name: "Alice" },
        { id: 2, name: "Bob" }
    ]
});

assert.equal(json.success, true);
assert.ok(json.output.includes('"Alice"'));
console.log("PASS: Dispatcher JSON");

// Existing SQL route
const sql = runFileGenerator({
    operation: "SQL",
    data: [
        { key: "id", type: "int", values: ["1", "2"] },
        { key: "name", type: "string", values: ["Alice", "Bob"] }
    ],
    tableName: "employees"
});

assert.equal(sql.success, true);
assert.ok(sql.output.includes("CREATE TABLE"));
console.log("PASS: Dispatcher SQL");

console.log("\nAll dispatcher integration tests passed.");
