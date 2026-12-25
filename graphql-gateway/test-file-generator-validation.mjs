import {
    validateTabularData,
    validateDatabaseData
} from "./modules/file-generator/validation.mjs";

const validData = [
    { key: "id", type: "int", values: ["1", "2"] },
    { key: "name", type: "varchar", values: ["Alice", "Bob"] }
];

const invalidData = [
    { key: "id", type: "int", values: ["abc"] },
    { key: "id", type: "unknown", values: ["2"] }
];

const validDatabase = {
    tables: [{
        id: "t1",
        name: "departments",
        columns: [
            { id: "c1", name: "id", type: "int", constraints: { primaryKey: true } },
            { id: "c2", name: "title", type: "varchar" }
        ],
        records: [{ c1: 1, c2: "Engineering" }]
    }]
};

const invalidDatabase = {
    tables: [{
        id: "t2",
        name: "validation_test",
        columns: [
            { id: "c1", name: "id", type: "int" },
            { id: "c2", name: "amount", type: "decimal" },
            { id: "c3", name: "active", type: "boolean" }
        ],
        records: [{
            c1: "abc",
            c2: "12.3.4",
            c3: "yes"
        }]
    }]
};

console.log("--- VALID TABULAR DATA ---");
console.log(validateTabularData(validData));

console.log("\n--- INVALID TABULAR DATA ---");
console.log(validateTabularData(invalidData));

console.log("\n--- VALID SQL DATABASE ---");
console.log(validateDatabaseData(validDatabase));

console.log("\n--- INVALID SQL DATABASE RECORD VALUES ---");
console.log(validateDatabaseData(invalidDatabase));
