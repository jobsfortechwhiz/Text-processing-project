import { runFileGenerator } from "./modules/file-generator/index.mjs";

const columns = [
    { key: "id", type: "int", values: ["1", "2"] },
    { key: "name", type: "string", values: ["Alice", "Bob"] }
];

const databaseData = {
    tables: [{
        id: "t1",
        name: "employees",
        columns: [
            { id: "c1", name: "id", type: "int", constraints: { primaryKey: true } },
            { id: "c2", name: "name", type: "varchar" }
        ],
        records: [
            { c1: 1, c2: "Alice" },
            { c1: 2, c2: "Bob" }
        ]
    }]
};

console.log("--- GENERATE JSON ---");
console.log(runFileGenerator({
    operation: "GENERATE",
    target: "json",
    data: columns
}));

console.log("\n--- GENERATE SQL ---");
console.log(runFileGenerator({
    operation: "SQL",
    tableName: "employees",
    data: columns
}));

console.log("\n--- GENERATE SQL DATABASE ---");
console.log(runFileGenerator({
    operation: "SQL_DATABASE",
    databaseData
}));

console.log("\n--- VALIDATE TABULAR DATA ---");
console.log(runFileGenerator({
    operation: "VALIDATE",
    data: columns
}));

console.log("\n--- VALIDATE SQL DATABASE ---");
console.log(runFileGenerator({
    operation: "VALIDATE",
    databaseData
}));

console.log("\n--- VALIDATE INVALID DATA ---");
console.log(runFileGenerator({
    operation: "VALIDATE",
    data: [
        { key: "id", type: "int", values: ["abc"] }
    ]
}));
