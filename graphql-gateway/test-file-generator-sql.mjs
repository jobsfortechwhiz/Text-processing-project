import {
    generateSql,
    generateSqlDatabase
} from "./modules/file-generator/sql-generator.mjs";

const data = [
    {
        key: "id",
        type: "int",
        values: ["1", "2"],
        constraints: {
            primaryKey: true,
            autoIncrement: false
        }
    },
    {
        key: "name",
        type: "varchar",
        values: ["Alice", "O'Reilly"],
        constraints: {
            notNull: true
        }
    },
    {
        key: "active",
        type: "boolean",
        values: ["true", "false"]
    }
];

console.log("--- SINGLE TABLE SQL ---");
console.log(generateSql(data, { tableName: "employees" }));

const db = {
    tables: [
        {
            id: "t1",
            name: "departments",
            columns: [
                {
                    id: "c1",
                    name: "id",
                    type: "int",
                    constraints: { primaryKey: true }
                },
                {
                    id: "c2",
                    name: "title",
                    type: "varchar"
                }
            ],
            records: [
                { c1: 1, c2: "Engineering" }
            ]
        }
    ]
};

console.log("\n--- SQL DATABASE DESIGNER ---");
console.log(generateSqlDatabase(db));
