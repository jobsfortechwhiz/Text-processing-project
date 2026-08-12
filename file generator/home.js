window.openGeneratorTarget = function (target) {

    const normalizedTarget =
        String(target || "")
            .trim()
            .toLowerCase();

    if (!normalizedTarget) {
        return;
    }

    window.location.href =
        "index.html?type=" +
        encodeURIComponent(
            normalizedTarget
        );
};


function initializeGeneratorHome() {

    const container =
        document.getElementById(
            "generatorHomeCards"
        );

    if (!container) {
        return;
    }


    const generators = [

        {
            target: "json",
            icon: "{}",
            name: "JSON",
            description:
                "Generate structured JSON data."
        },

        {
            target: "yaml",
            icon: "Y",
            name: "YAML",
            description:
                "Generate clean YAML configuration."
        },

        {
            target: "csv",
            icon: "▦",
            name: "CSV",
            description:
                "Generate comma-separated data."
        },

        {
            target: "xml",
            icon: "</>",
            name: "XML",
            description:
                "Generate structured XML documents."
        },

        {
            target: "txt",
            icon: "T",
            name: "TXT",
            description:
                "Generate simple text files."
        },

        {
            target: "php",
            icon: "PHP",
            name: "PHP",
            description:
                "Generate PHP model classes."
        },

        {
            target: "java",
            icon: "☕",
            name: "Java",
            description:
                "Generate Java model classes."
        },

        {
            target: "kotlin",
            icon: "K",
            name: "Kotlin",
            description:
                "Generate Kotlin data classes."
        },

        {
            target: "c",
            icon: "C",
            name: "C",
            description:
                "Generate C structures and values."
        },

        {
            target: "cpp",
            icon: "C++",
            name: "C++",
            description:
                "Generate C++ model structures."
        },

        {
            target: "csharp",
            icon: "C#",
            name: "C#",
            description:
                "Generate C# model classes."
        },

        {
            target: "rust",
            icon: "R",
            name: "Rust",
            description:
                "Generate Rust structs."
        },

        {
            target: "go",
            icon: "Go",
            name: "Go",
            description:
                "Generate Go structures."
        },

        {
            target: "python",
            icon: "Py",
            name: "Python",
            description:
                "Generate Python dataclasses."
        },

        {
            target: "javascript",
            icon: "JS",
            name: "JavaScript",
            description:
                "Generate JavaScript models."
        },

        {
            target: "typescript",
            icon: "TS",
            name: "TypeScript",
            description:
                "Generate TypeScript interfaces."
        },

        {
            target: "html",
            icon: "H",
            name: "HTML",
            description:
                "Generate HTML structure."
        },

        {
            target: "css",
            icon: "#",
            name: "CSS",
            description:
                "Generate CSS variables."
        },

        {
            target: "sql",
            icon: "DB",
            name: "SQL Database",
            description:
                "Design tables, records and relationships."
        }

    ];


    container.innerHTML = "";


    generators.forEach(generator => {

        const card =
            document.createElement(
                "button"
            );

        card.type = "button";

        card.className =
            "generator-home-card";


        card.innerHTML = `
            <div class="generator-home-card-icon">
                ${generator.icon}
            </div>

            <h3>
                ${generator.name}
            </h3>

            <p>
                ${generator.description}
            </p>

            <span class="generator-home-card-arrow">
                →
            </span>
        `;


        card.addEventListener(
            "click",
            function () {

                openGeneratorTarget(
                    generator.target
                );

            }
        );


        container.appendChild(card);

    });

}



document.addEventListener(
    "DOMContentLoaded",
    function () {

        initializeGeneratorHome();

        updateGeneratorLayout();

    }
);

document.addEventListener(
    "DOMContentLoaded",
    function () {

        initializeGeneratorHome();

        const home =
            document.getElementById(
                "generatorHome"
            );

        const generator =
            document.getElementById(
                "fileGenerator"
            );

        /*
         * Initial state:
         * Home visible
         * Generator hidden
         */

        if (home) {

            home.style.display =
                "";

        }

        if (generator) {

            generator.style.display =
                "none";

        }

    }
);