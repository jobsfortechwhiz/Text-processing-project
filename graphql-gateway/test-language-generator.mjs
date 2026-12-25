import assert from "node:assert/strict";
import { generateLanguage } from "./modules/file-generator/language-generator.mjs";

const data = [
    { key: "name", type: "string", value: "O'Reilly" },
    { key: "age", type: "int", value: "30" },
    { key: "salary", type: "decimal", value: "42500.75" },
    { key: "active", type: "boolean", value: "true" },
    { key: "description", type: "string", value: 'Hello "World"' },
    { key: "emptyValue", type: "string", value: "" }
];

const targets = [
    "php", "java", "kotlin", "c", "cpp", "c++",
    "csharp", "c#", "go", "python", "rust",
    "javascript", "js", "typescript", "ts"
];

for (const target of targets) {
    const output = generateLanguage(data, target);

    assert.equal(typeof output, "string");
    assert.ok(output.length > 0, `${target} generated empty output`);
    assert.ok(output.includes("GeneratedModel"), `${target} missing model`);

    console.log(`PASS: ${target} (${output.length} characters)`);
}

const jsOutput = generateLanguage(data, "js");
assert.ok(jsOutput.includes('"name": "O\'Reilly"'));

const phpOutput = generateLanguage(data, "php");
assert.ok(phpOutput.includes("array_key_exists"));

const tsOutput = generateLanguage(data, "ts");
assert.ok(tsOutput.includes("string | null"));

assert.throws(
    () => generateLanguage([], "java"),
    /non-empty data array/
);

assert.throws(
    () => generateLanguage([
        { key: "user-name", type: "string", value: "A" },
        { key: "user name", type: "string", value: "B" }
    ], "java"),
    /Duplicate generated property/
);

assert.throws(
    () => generateLanguage([
        { key: "active", type: "boolean", value: "maybe" }
    ], "java"),
    /invalid Boolean/
);

assert.throws(
    () => generateLanguage([
        { key: "age", type: "int", value: "abc" }
    ], "java"),
    /invalid numeric/
);

console.log("\nAll language-generator tests passed.");
