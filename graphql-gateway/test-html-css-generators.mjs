import assert from "node:assert/strict";
import { generateHtml } from "./modules/file-generator/html-generator.mjs";
import { generateCss } from "./modules/file-generator/css-generator.mjs";

const fields = [
    { key: "Page Title", type: "heading", value: "Hello <World>" },
    { key: "Description", type: "paragraph", value: "Test content" },
    { key: "Website", type: "link", value: "https://example.com" },
    { key: "Options", type: "list", values: ["First", "Second"] },
    { key: "Email", type: "email", value: "test@example.com" },
    { key: "Video", type: "video", value: "demo.mp4" }
];

const html = generateHtml(fields);

assert.ok(html.includes("<!DOCTYPE html>"));
assert.ok(html.includes("<h1"));
assert.ok(html.includes("Hello &lt;World&gt;"));
assert.ok(html.includes("<li>First</li>"));
assert.ok(html.includes("<li>Second</li>"));
assert.ok(html.includes('type="email"'));
assert.ok(html.includes("<video"));
assert.ok(html.includes(" controls>"));
assert.ok(!html.includes("controlsdata-node-id"));

console.log("HTML generator tests: PASSED");

const css = generateCss([
    { key: "Primary Color", value: "#123456" },
    { key: "Font Size", value: "16px" },
    { key: "", value: "ignored" }
]);

assert.ok(css.includes("--primary-color: #123456;"));
assert.ok(css.includes("--font-size: 16px;"));
assert.ok(css.includes(".generated-data"));
assert.ok(css.includes(".data-field strong"));
assert.ok(!css.includes("ignored"));

console.log("CSS generator tests: PASSED");

console.log("\nAll HTML/CSS tests passed.");
