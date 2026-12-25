import fs from "node:fs";
import { generateLanguage } from "./modules/file-generator/language-generator.mjs";

const data = [
    { key: "name", type: "string", value: "O'Reilly" },
    { key: "age", type: "int", value: "30" },
    { key: "salary", type: "decimal", value: "42500.75" },
    { key: "active", type: "boolean", value: "true" },
    { key: "description", type: "string", value: 'Hello "World"' },
    { key: "emptyValue", type: "string", value: "" }
];

fs.mkdirSync("./generated-language-tests", { recursive: true });

const files = {
    "GeneratedModel.php": "php",
    "GeneratedModel.java": "java",
    "GeneratedModel.kt": "kotlin",
    "GeneratedModel.c": "c",
    "GeneratedModel.cpp": "cpp",
    "GeneratedModel.cs": "csharp",
    "main.go": "go",
    "generated_model.py": "python",
    "main.rs": "rust",
    "generated-model.js": "javascript",
    "generated-model.ts": "typescript"
};

for (const [file, target] of Object.entries(files)) {
    fs.writeFileSync(
        `./generated-language-tests/${file}`,
        generateLanguage(data, target),
        "utf8"
    );

    console.log(`Created: ${file}`);
}
