import { generateLanguage } from "./modules/file-generator/language-generator.mjs";

const testCases = [
    {
        name: "NULL VALUES",
        data: [
            { key: "age", type: "int", value: "" },
            { key: "salary", type: "decimal", value: "" },
            { key: "active", type: "boolean", value: "" },
            { key: "name", type: "string", value: "" }
        ]
    },
    {
        name: "NON-NULL VALUES",
        data: [
            { key: "age", type: "int", value: "25" },
            { key: "salary", type: "decimal", value: "42500.75" },
            { key: "active", type: "boolean", value: "true" },
            { key: "name", type: "string", value: "Hello World" }
        ]
    }
];

const targets = [
    "java", "kotlin", "csharp",
    "typescript", "go", "rust"
];

for (const testCase of testCases) {
    console.log(`\n========== ${testCase.name} ==========`);

    for (const target of targets) {
        console.log(`\n---------- ${target.toUpperCase()} ----------`);
        console.log(generateLanguage(testCase.data, target));
    }
}
