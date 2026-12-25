import { generateNonSql } from "./non-sql-generator.mjs";
import { generateHtml } from "./html-generator.mjs";
import { generateCss } from "./css-generator.mjs";
import { generateLanguage } from "./language-generator.mjs";
import {
    generateSql,
    generateSqlDatabase
} from "./sql-generator.mjs";
import {
    validateTabularData,
    validateDatabaseData
} from "./validation.mjs";

export function runFileGenerator(args = {}) {
    const operation = String(args.operation ?? "")
        .trim()
        .toUpperCase();

    const target = String(args.target ?? "")
        .trim()
        .toLowerCase();

    switch (operation) {
        case "GENERATE": {
            if (!args.data) {
                throw new Error("GENERATE requires data.");
            }

            if (!target) {
                throw new Error("GENERATE requires a target format.");
            }

            let output;

            if (target === "html") {
                output = generateHtml(args.data);
            } else if (target === "css") {
                output = generateCss(args.data);
            } else {
                const languageTargets = new Set([
                    "php", "java", "kotlin", "c", "cpp", "c++",
                    "csharp", "c#", "go", "python", "rust",
                    "javascript", "js", "typescript", "ts"
                ]);

                output = languageTargets.has(target)
                    ? generateLanguage(args.data, target)
                    : generateNonSql(args.data, target);
            }

            return {
                success: true,
                operation,
                target,
                output
            };
        }

        case "SQL": {
            if (!args.data) {
                throw new Error("SQL requires data.");
            }

            const output = generateSql(args.data, {
                tableName: args.tableName
            });

            return {
                success: true,
                operation,
                target: "sql",
                output
            };
        }

        case "SQL_DATABASE":
        case "SQL_DATABASE_DESIGNER": {
            if (!args.databaseData) {
                throw new Error("SQL_DATABASE requires databaseData.");
            }

            const output = generateSqlDatabase(args.databaseData);

            return {
                success: true,
                operation: "SQL_DATABASE",
                target: "sql",
                output
            };
        }

        case "VALIDATE": {
            const result = args.databaseData
                ? validateDatabaseData(args.databaseData)
                : validateTabularData(args.data);

            return {
                success: true,
                operation,
                ...result
            };
        }

        default:
            throw new Error(
                `Unsupported File Generator operation: ${operation || "(empty)"}`
            );
    }
}
