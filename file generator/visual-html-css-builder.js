/* =========================================================
   VISUAL HTML / CSS BUILDER
========================================================= */
const downloadHtmlButton =
    document.createElement("button");

downloadHtmlButton.type =
    "button";

downloadHtmlButton.className =
    "visual-download-css-btn";

downloadHtmlButton.textContent =
    "⬇ Download HTML + CSS";


downloadHtmlButton.addEventListener(
    "click",
    function () {

        window.downloadVisualHtml();

    }
);

function initializeVisualHtmlCssBuilder() {

    const builder =
        document.getElementById(
            "visualHtmlCssBuilder"
        );

    if (!builder) {

        console.warn(
            "visualHtmlCssBuilder not found."
        );

        return;

    }


    const canvas =
        builder.querySelector(
            "#htmlDesignCanvas"
        );

    if (!canvas) {

        console.warn(
            "htmlDesignCanvas not found."
        );

        return;

    }


    /*
     * Initialize CSS side panel.
     */

    initializeHtmlCssBuilderPanel();


    /*
     * Prevent duplicate toolbar listeners.
     */

    if (
        builder.dataset.initialized ===
        "true"
    ) {

        return;

    }


    builder.dataset.initialized =
        "true";


    builder
        .querySelectorAll(
            "[data-html-add]"
        )
        .forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function (event) {

                        event.preventDefault();

                        event.stopPropagation();


                        const type =
                            this.dataset.htmlAdd;

                        if (!type) {

                            return;

                        }


                        createHtmlElement(
                            type,
                            null,
                            null,
                            "bottom"
                        );

                    }
                );

            }
        );


    console.log(
        "HTML Visual Builder initialized."
    );

}

window.initializeVisualHtmlCssBuilder =
    initializeVisualHtmlCssBuilder;
    
// let panel = null;
// document.addEventListener(
//     "DOMContentLoaded",
//     function () {

//         const panel =
//             document.getElementById(
//                 "htmlCssBuilderPanel"
//             );

//    if (!panel) {

//     console.warn(
//         "htmlCssBuilderPanel not found."
//     );

//     return;
// }

// panel.appendChild(
//     downloadHtmlButton
// );

//             return;
//         }

// );

// document.addEventListener(
//     "click",
//     function(event) {

//         const button =
//             event.target.closest(
//                 "[data-html-add]"
//             );


//         if (!button) {
//             return;
//         }


//         const target =
//             getCurrentGeneratorTarget();


//         if (target !== "html") {
//             return;
//         }


//         const type =
//             button.dataset.htmlAdd;


//         if (!type) {
//             return;
//         }


//         addHtmlBuilderElement(
//             type
//         );

//     }
// );

  
(function () {

    "use strict";


    let selectedElement = null;

    let nodeCounter = 0;


    /* =====================================================
       HTML ELEMENT CATALOG
    ===================================================== */

    const HTML_ELEMENTS = {

        "Layout": [
            ["section", "Section"],
            ["div", "Container"],
            ["header", "Header"],
            ["footer", "Footer"],
            ["main", "Main"],
            ["article", "Article"],
            ["aside", "Aside"],
            ["nav", "Navigation"]
        ],


        "Text": [
            ["h1", "Heading 1"],
            ["h2", "Heading 2"],
            ["h3", "Heading 3"],
            ["h4", "Heading 4"],
            ["p", "Paragraph"],
            ["span", "Text"],
            ["strong", "Bold Text"],
            ["em", "Italic Text"],
            ["small", "Small Text"],
            ["blockquote", "Quote"]
        ],


        "Links": [
            ["a", "Link"],
            ["button", "Button"]
        ],


        "Lists": [
            ["ul", "Bullet List"],
            ["ol", "Number List"],
            ["li", "List Item"]
        ],


        "Media": [
            ["img", "Image"],
            ["video", "Video"],
            ["audio", "Audio"],
            ["figure", "Figure"],
            ["figcaption", "Caption"]
        ],


        "Forms": [
            ["form", "Form"],
            ["label", "Label"],
            ["input", "Input"],
            ["textarea", "Text Area"],
            ["select", "Dropdown"],
            ["option", "Option"]
        ],


        "Tables": [
            ["table", "Table"],
            ["thead", "Table Header"],
            ["tbody", "Table Body"],
            ["tr", "Table Row"],
            ["th", "Table Heading"],
            ["td", "Table Cell"]
        ]
    };


    /* =====================================================
       CSS PROPERTY OPTIONS
    ===================================================== */

    const CSS_OPTIONS = {

        "Layout": {

            display: [
                ["block", "Block"],
                ["inline", "Inline"],
                ["inline-block", "Inline Block"],
                ["flex", "Flex"],
                ["grid", "Grid"],
                ["none", "Hidden"]
            ],

            position: [
                ["static", "Normal"],
                ["relative", "Relative"],
                ["absolute", "Absolute"],
                ["fixed", "Fixed"],
                ["sticky", "Sticky"]
            ],

            flexDirection: [
                ["row", "Horizontal"],
                ["column", "Vertical"]
            ],

            justifyContent: [
                ["flex-start", "Start"],
                ["center", "Center"],
                ["flex-end", "End"],
                ["space-between", "Space Between"],
                ["space-around", "Space Around"]
            ],

            alignItems: [
                ["flex-start", "Top"],
                ["center", "Center"],
                ["flex-end", "Bottom"],
                ["stretch", "Stretch"]
            ]
        },


        "Spacing": {

            margin: [
                ["0", "0"],
                ["4px", "4px"],
                ["8px", "8px"],
                ["12px", "12px"],
                ["16px", "16px"],
                ["24px", "24px"],
                ["32px", "32px"],
                ["48px", "48px"]
            ],

            padding: [
                ["0", "0"],
                ["4px", "4px"],
                ["8px", "8px"],
                ["12px", "12px"],
                ["16px", "16px"],
                ["24px", "24px"],
                ["32px", "32px"],
                ["48px", "48px"]
            ],

            gap: [
                ["0", "0"],
                ["4px", "4px"],
                ["8px", "8px"],
                ["12px", "12px"],
                ["16px", "16px"],
                ["24px", "24px"],
                ["32px", "32px"]
            ]
        },


        "Size": {

            width: [
                ["auto", "Automatic"],
                ["100%", "Full Width"],
                ["50%", "Half Width"],
                ["75%", "75%"],
                ["300px", "300px"],
                ["500px", "500px"]
            ],

            height: [
                ["auto", "Automatic"],
                ["100px", "100px"],
                ["200px", "200px"],
                ["300px", "300px"],
                ["400px", "400px"]
            ]
        },


        "Typography": {

            fontSize: [
                ["12px", "Small"],
                ["14px", "Normal"],
                ["16px", "Medium"],
                ["18px", "Large"],
                ["22px", "Heading"],
                ["28px", "Large Heading"],
                ["36px", "Hero"]
            ],

            fontWeight: [
                ["400", "Normal"],
                ["500", "Medium"],
                ["600", "Semi Bold"],
                ["700", "Bold"],
                ["800", "Extra Bold"]
            ],

            textAlign: [
                ["left", "Left"],
                ["center", "Center"],
                ["right", "Right"]
            ]
        },


        "Colors": {

            color: [
                ["#111827", "Dark"],
                ["#334155", "Slate"],
                ["#2563eb", "Blue"],
                ["#16a34a", "Green"],
                ["#dc2626", "Red"],
                ["#9333ea", "Purple"],
                ["#ffffff", "White"]
            ],

            backgroundColor: [
                ["transparent", "Transparent"],
                ["#ffffff", "White"],
                ["#f8fafc", "Light"],
                ["#eff6ff", "Light Blue"],
                ["#dbeafe", "Blue"],
                ["#dcfce7", "Green"],
                ["#fee2e2", "Red"],
                ["#fef3c7", "Yellow"]
            ]
        },


        "Borders": {

            borderRadius: [
                ["0", "Square"],
                ["4px", "Small"],
                ["8px", "Rounded"],
                ["12px", "Large Rounded"],
                ["20px", "Very Rounded"],
                ["999px", "Pill"]
            ],

            border: [
                ["none", "None"],
                ["1px solid #cbd5e1", "Light"],
                ["1px solid #94a3b8", "Medium"],
                ["2px solid #2563eb", "Blue"]
            ]
        },


        "Effects": {

            boxShadow: [
                ["none", "None"],
                [
                    "0 2px 6px rgba(0,0,0,.08)",
                    "Soft"
                ],
                [
                    "0 6px 18px rgba(0,0,0,.12)",
                    "Medium"
                ],
                [
                    "0 12px 30px rgba(0,0,0,.16)",
                    "Strong"
                ]
            ],

            opacity: [
                ["1", "100%"],
                ["0.9", "90%"],
                ["0.75", "75%"],
                ["0.5", "50%"]
            ]
        }
    };


    /* =====================================================
       INIT
    ===================================================== */

    // function initVisualBuilder() {

    //     const builder =
    //         document.querySelector(
    //             "#visualHtmlCssBuilder"
    //         );


    //     if (!builder) {
    //         return;
    //     }


    //     // buildBuilderUI(
    //     //     builder
    //     // );

    // }


    /* =====================================================
       BUILD UI
    ===================================================== */

    // function buildBuilderUI(builder) {

    //     builder.innerHTML = "";


    //     const layout =
    //         document.createElement("div");

    //     layout.className =
    //         "visual-builder-layout";


    //     const htmlPanel =
    //         document.createElement("section");

    //     htmlPanel.className =
    //         "visual-builder-panel visual-html-panel";


    //     const previewPanel =
    //         document.createElement("section");

    //     previewPanel.className =
    //         "visual-builder-panel visual-preview-panel";


    //     const cssPanel =
    //         document.createElement("section");

    //     cssPanel.className =
    //         "visual-builder-panel visual-css-panel";


    //     buildHtmlPalette(
    //         htmlPanel
    //     );


    //     buildPreview(
    //         previewPanel
    //     );


    //     buildCssPalette(
    //         cssPanel
    //     );


    //     layout.appendChild(
    //         htmlPanel
    //     );

    //     layout.appendChild(
    //         previewPanel
    //     );

    //     layout.appendChild(
    //         cssPanel
    //     );


    //     builder.appendChild(
    //         layout
    //     );


    //     createDefaultHtmlDesign();

    // }


    /* =====================================================
       HTML PALETTE
    ===================================================== */

    // function buildHtmlPalette(panel) {

    //     const title =
    //         document.createElement("h3");

    //     title.textContent =
    //         "HTML Elements";


    //     const description =
    //         document.createElement("p");

    //     description.textContent =
    //         "Choose an element to add it visually.";


    //     panel.appendChild(
    //         title
    //     );

    //     panel.appendChild(
    //         description
    //     );


    //     Object.entries(
    //         HTML_ELEMENTS
    //     ).forEach(
    //         function ([category, elements]) {

    //             const categoryTitle =
    //                 document.createElement("h4");

    //             categoryTitle.textContent =
    //                 category;


    //             panel.appendChild(
    //                 categoryTitle
    //             );


    //             const group =
    //                 document.createElement("div");

    //             group.className =
    //                 "visual-html-element-grid";


    //             elements.forEach(
    //                 function ([tag, label]) {

    //                     const button =
    //                         document.createElement("button");

    //                     button.type =
    //                         "button";

    //                     button.className =
    //                         "visual-html-element-btn";


    //                     button.innerHTML =
    //                         "<strong>" +
    //                         tag +
    //                         "</strong>" +
    //                         "<span>" +
    //                         label +
    //                         "</span>";


    //                     button.addEventListener(
    //                         "click",
    //                         function () {

    //                             addHtmlElement(
    //                                 tag
    //                             );

    //                         }
    //                     );


    //                     group.appendChild(
    //                         button
    //                     );

    //                 }
    //             );


    //             panel.appendChild(
    //                 group
    //             );

    //         }
    //     );

    // }


    /* =====================================================
       PREVIEW
    ===================================================== */

    // function buildPreview(panel) {

    //     const title =
    //         document.createElement("h3");

    //     title.textContent =
    //         "Visual HTML Design";


    //     const description =
    //         document.createElement("p");

    //     description.textContent =
    //         "Click any element to style it.";


    //     const preview =
    //         document.createElement("div");

    //     preview.id =
    //         "visualHtmlPreview";

    //     preview.className =
    //         "visual-html-preview";


    //     panel.appendChild(
    //         title
    //     );

    //     panel.appendChild(
    //         description
    //     );

    //     panel.appendChild(
    //         preview
    //     );

    // }


    /* =====================================================
       CSS PALETTE
    ===================================================== */

    // function buildCssPalette(panel) {

    //     const title =
    //         document.createElement("h3");

    //     title.textContent =
    //         "Visual Styling";


    //     const description =
    //         document.createElement("p");

    //     description.textContent =
    //         "Select an HTML element and choose styling options.";


    //     const selected =
    //         document.createElement("div");

    //     selected.id =
    //         "visualSelectedElement";

    //     selected.className =
    //         "visual-selected-element";

    //     selected.textContent =
    //         "No element selected";


    //     panel.appendChild(
    //         title
    //     );

    //     panel.appendChild(
    //         description
    //     );

    //     panel.appendChild(
    //         selected
    //     );


    //     Object.entries(
    //         CSS_OPTIONS
    //     ).forEach(
    //         function ([category, properties]) {

    //             const section =
    //                 document.createElement("div");

    //             section.className =
    //                 "visual-css-category";


    //             const heading =
    //                 document.createElement("h4");

    //             heading.textContent =
    //                 category;


    //             section.appendChild(
    //                 heading
    //             );


    //             Object.entries(
    //                 properties
    //             ).forEach(
    //                 function ([property, values]) {

    //                     const field =
    //                         document.createElement("label");

    //                     field.className =
    //                         "visual-css-field";


    //                     const label =
    //                         document.createElement("span");

    //                     label.textContent =
    //                         cssLabel(property);


    //                     const select =
    //                         document.createElement("select");

    //                     select.dataset.property =
    //                         property;


    //                     const defaultOption =
    //                         document.createElement("option");

    //                     defaultOption.value =
    //                         "";

    //                     defaultOption.textContent =
    //                         "Choose";


    //                     select.appendChild(
    //                         defaultOption
    //                     );


    //                     values.forEach(
    //                         function ([value, text]) {

    //                             const option =
    //                                 document.createElement(
    //                                     "option"
    //                                 );

    //                             option.value =
    //                                 value;

    //                             option.textContent =
    //                                 text;


    //                             select.appendChild(
    //                                 option
    //                             );

    //                         }
    //                     );


    //                     select.addEventListener(
    //                         "change",
    //                         function () {

    //                             applyCssProperty(
    //                                 property,
    //                                 this.value
    //                             );

    //                         }
    //                     );


    //                     field.appendChild(
    //                         label
    //                     );

    //                     field.appendChild(
    //                         select
    //                     );


    //                     section.appendChild(
    //                         field
    //                     );

    //                 }
    //             );


    //             panel.appendChild(
    //                 section
    //             );

    //         }
    //     );


    //     const cssOutput =
    //         document.createElement("textarea");

    //     cssOutput.id =
    //         "visualCssOutput";

    //     cssOutput.className =
    //         "visual-css-output";

    //     cssOutput.readOnly =
    //         true;

    //     cssOutput.placeholder =
    //         "Generated CSS will appear here...";


    //     panel.appendChild(
    //         cssOutput
    //     );


    //     const downloadButton =
    //         document.createElement("button");

    //     downloadButton.type =
    //         "button";

    //     downloadButton.className =
    //         "visual-download-css-btn";

    //     downloadButton.textContent =
    //         "⬇ Download CSS";


    //     downloadButton.addEventListener(
    //         "click",
    //         downloadGeneratedCss
    //     );


    //     panel.appendChild(
    //         downloadButton
    //     );

    // }


    /* =====================================================
       DEFAULT DESIGN
    ===================================================== */

    // function createDefaultHtmlDesign() {

    //     const preview =
    //         document.querySelector(
    //             "#visualHtmlPreview"
    //         );


    //     if (!preview) {
    //         return;
    //     }


    //     const card =
    //         document.createElement("section");

    //     card.className =
    //         "visual-generated-element";

    //     card.dataset.nodeId =
    //         createNodeId();

    //     card.innerHTML =

    //         "<h2 class='visual-generated-element'>" +
    //             "My Website" +
    //         "</h2>" +

    //         "<p class='visual-generated-element'>" +
    //             "Welcome to my website." +
    //         "</p>" +

    //         "<button class='visual-generated-element'>" +
    //             "Get Started" +
    //         "</button>";


    //     preview.appendChild(
    //         card
    //     );


    //     attachElementSelection(
    //         card
    //     );

    // }


    /* =====================================================
       ADD HTML ELEMENT
    ===================================================== */

    // function addHtmlElement(tag) {

    //     const preview =
    //         document.querySelector(
    //             "#visualHtmlPreview"
    //         );


    //     if (!preview) {
    //         return;
    //     }


    //     const element =
    //         document.createElement(
    //             tag
    //         );


    //     element.dataset.nodeId =
    //         createNodeId();


    //     element.className =
    //         "visual-generated-element";


    //     switch (tag) {

    //         case "h1":
    //         case "h2":
    //         case "h3":
    //         case "h4":

    //             element.textContent =
    //                 "Your Heading";

    //             break;


    //         case "p":

    //             element.textContent =
    //                 "Your paragraph text goes here.";

    //             break;


    //         case "button":

    //             element.textContent =
    //                 "Button";

    //             break;


    //         case "a":

    //             element.href =
    //                 "#";

    //             element.textContent =
    //                 "Link";

    //             break;


    //         case "img":

    //             element.alt =
    //                 "Image";

    //             element.src =
    //                 "https://via.placeholder.com/300";

    //             break;


    //         case "ul":

    //             element.innerHTML =
    //                 "<li>Item 1</li>" +
    //                 "<li>Item 2</li>" +
    //                 "<li>Item 3</li>";

    //             break;


    //         case "ol":

    //             element.innerHTML =
    //                 "<li>Item 1</li>" +
    //                 "<li>Item 2</li>" +
    //                 "<li>Item 3</li>";

    //             break;


    //         case "input":

    //             element.placeholder =
    //                 "Enter value";

    //             break;


    //         case "textarea":

    //             element.placeholder =
    //                 "Enter text";

    //             break;


    //         case "select":

    //             element.innerHTML =
    //                 "<option>Option 1</option>" +
    //                 "<option>Option 2</option>";

    //             break;


    //         case "table":

    //             element.innerHTML =
    //                 "<tr>" +
    //                 "<th>Column 1</th>" +
    //                 "<th>Column 2</th>" +
    //                 "</tr>" +
    //                 "<tr>" +
    //                 "<td>Value</td>" +
    //                 "<td>Value</td>" +
    //                 "</tr>";

    //             break;


    //         default:

    //             element.textContent =
    //                 "New " + tag + " element";

    //     }


    //     preview.appendChild(
    //         element
    //     );


    //     attachElementSelection(
    //         element
    //     );


    //     selectElement(
    //         element
    //     );

    // }


    /* =====================================================
       ELEMENT SELECTION
    ===================================================== */

    // function attachElementSelection(element) {

    //     element.addEventListener(
    //         "click",
    //         function (event) {

    //             event.preventDefault();

    //             event.stopPropagation();


    //             selectElement(
    //                 element
    //             );

    //         }
    //     );


    //     Array.from(
    //         element.children
    //     ).forEach(
    //         attachElementSelection
    //     );

    // }


    // function selectElement(element) {

    //     if (
    //         selectedElement
    //     ) {

    //         selectedElement.classList.remove(
    //             "visual-element-selected"
    //         );

    //     }


    //     selectedElement =
    //         element;


    //     element.classList.add(
    //         "visual-element-selected"
    //     );


    //     const selectedLabel =
    //         document.querySelector(
    //             "#visualSelectedElement"
    //         );


    //     if (selectedLabel) {

    //         selectedLabel.textContent =
    //             "<" +
    //             element.tagName.toLowerCase() +
    //             "> selected";

    //     }


    //     refreshCssControls();

    // }

    /* ============================================================
 * GET REAL CSS SELECTOR FOR VISUAL HTML ELEMENT
 * ============================================================ */

function getRealCssSelector(element) {

    if (!element) {
        return "";
    }

    /*
     * 1. Prefer ID
     */
    if (element.id) {

        return "#" +
            CSS.escape(element.id);
    }


    /*
     * 2. Use meaningful classes
     *
     * Ignore editor/helper classes.
     */
    const classes =
        Array.from(
            element.classList || []
        ).filter(
            function (className) {

                return (
                    className !== "selected" &&
                    className !== "dragging" &&
                    className !== "editor-selected"
                );

            }
        );


    if (classes.length > 0) {

        return (
            element.tagName.toLowerCase() +
            "." +
            classes
                .map(
                    function (className) {
                        return CSS.escape(
                            className
                        );
                    }
                )
                .join(".")
        );

    }


    /*
     * 3. If no ID/class exists,
     * generate a real structural selector.
     *
     * Example:
     *
     * p:nth-of-type(2)
     */
    const tag =
        element.tagName.toLowerCase();


    let sameTagCount = 0;

    let elementIndex = 0;


    const parent =
        element.parentElement;


    if (!parent) {
        return tag;
    }


    Array.from(
        parent.children
    ).forEach(
        function (child) {

            if (
                child.tagName.toLowerCase() ===
                tag
            ) {

                sameTagCount++;

            }

            if (child === element) {

                elementIndex =
                    sameTagCount;

            }

        }
    );


    if (elementIndex > 0) {

        return (
            tag +
            ":nth-of-type(" +
            elementIndex +
            ")"
        );

    }


    return tag;
}

    /* =====================================================
       APPLY CSS
    ===================================================== */

    function applyCssProperty(
        property,
        value
    ) {

        if (
            !selectedElement ||
            !value
        ) {

            return;

        }


        selectedElement.style[
            property
        ] = value;


        updateGeneratedCss();

    }


    /* =====================================================
       REFRESH CONTROLS
    ===================================================== */

    function refreshCssControls() {

        if (!selectedElement) {
            return;
        }


        document
            .querySelectorAll(
                ".visual-css-field select"
            )
            .forEach(
                function (select) {

                    const property =
                        select.dataset.property;


                    select.value =
                        selectedElement.style[
                            property
                        ] || "";

                }
            );


        updateGeneratedCss();

    }


    /* =====================================================
       GENERATED CSS
    ===================================================== */

    function updateGeneratedCss() {

        const output =
            document.querySelector(
                "#visualCssOutput"
            );


        if (!output) {
            return;
        }


        const elements =
            document.querySelectorAll(
                "#visualHtmlPreview [data-node-id]"
            );


        const css = [];


        elements.forEach(
            function (element) {

                const styles = [];


                for (
                    let index = 0;
                    index < element.style.length;
                    index++
                ) {

                    const property =
                        element.style[index];


                    const value =
                        element.style.getPropertyValue(
                            property
                        );


                    styles.push(
                        "    " +
                        property +
                        ": " +
                        value +
                        ";"
                    );

                }


                if (!styles.length) {
                    return;
                }


                const nodeId =
                    element.dataset.nodeId;


               const selector =
  getRealCssSelector(element);

if (!selector) {
    return;
}

css.push(
    selector +
    " {\n" +
    styles.join("\n") +
    "\n}"
);

            }
        );


        output.value =
            css.join("\n\n");

    }


    /* =====================================================
       DOWNLOAD CSS
    ===================================================== */

    function downloadGeneratedCss() {

        const output =
            document.querySelector(
                "#visualCssOutput"
            );


        if (!output || !output.value.trim()) {

            alert(
                "Add some styling first."
            );

            return;
        }


        const blob =
            new Blob(
                [output.value],
                {
                    type:
                        "text/css;charset=utf-8"
                }
            );


        const url =
            URL.createObjectURL(
                blob
            );


        const link =
            document.createElement("a");


        link.href =
            url;

        link.download =
            "generated-style.css";


        document.body.appendChild(
            link
        );

        link.click();

        link.remove();


        URL.revokeObjectURL(
            url
        );

    }


    /* =====================================================
       EXPORT HTML
    ===================================================== */

 window.getVisualBuilderHtml =
    function() {

        const canvas =
            document.getElementById(
                "htmlDesignCanvas"
            );


        if (!canvas) {

            return "";

        }


        const clone =
            canvas.cloneNode(
                true
            );


        /*
         * Remove editor controls.
         */

        clone
            .querySelectorAll(
                ".html-add-position-btn"
            )
            .forEach(
                function(button) {

                    button.remove();

                }
            );


        /*
         * Remove editor classes and attributes.
         */

        clone
            .querySelectorAll(
                ".html-design-element"
            )
            .forEach(
                function(element) {

                    element.classList.remove(
                        "html-design-element",
                        "html-element-dragging",
                        "html-element-selected"
                    );


                    element.removeAttribute(
                        "draggable"
                    );


                    element.removeAttribute(
                        "data-element-id"
                    );


                    element.removeAttribute(
                        "data-html-type"
                    );

                }
            );


        return clone.innerHTML.trim();

    };


    /* =====================================================
       DOWNLOAD COMPLETE HTML
    ===================================================== */

   window.downloadVisualHtml =
    function() {

        const html =
            window.getVisualBuilderHtml();


        if (!html) {

            alert(
                "Create an HTML design first."
            );

            return;

        }


        let css = "";


        const cssOutput =
            document.getElementById(
                "htmlCssOutput"
            );


        if (cssOutput) {

            css =
                cssOutput.value || "";

        }


        const completeHtml =
`<!DOCTYPE html>
<html lang="en">

<head>

<meta charset="UTF-8">

<meta
name="viewport"
content="width=device-width, initial-scale=1.0"
>

<title>Generated Website</title>

<style>

${css}

</style>

</head>

<body>

${html}

</body>

</html>`;


        const blob =
            new Blob(
                [completeHtml],
                {
                    type:
                        "text/html;charset=utf-8"
                }
            );


        const url =
            URL.createObjectURL(
                blob
            );


        const link =
            document.createElement(
                "a"
            );


        link.href =
            url;


        link.download =
            "generated-page.html";


        document.body.appendChild(
            link
        );


        link.click();


        link.remove();


        URL.revokeObjectURL(
            url
        );

    };


    /* =====================================================
       HELPERS
    ===================================================== */

    function createNodeId() {

        nodeCounter++;

        return (
            "node-" +
            Date.now() +
            "-" +
            nodeCounter
        );

    }


    function cssLabel(property) {

        const labels = {

            display:
                "Layout",

            position:
                "Position",

            flexDirection:
                "Direction",

            justifyContent:
                "Horizontal Alignment",

            alignItems:
                "Vertical Alignment",

            margin:
                "Outer Spacing",

            padding:
                "Inner Spacing",

            gap:
                "Element Gap",

            width:
                "Width",

            height:
                "Height",

            fontSize:
                "Text Size",

            fontWeight:
                "Text Weight",

            textAlign:
                "Text Alignment",

            color:
                "Text Color",

            backgroundColor:
                "Background",

            borderRadius:
                "Corner Shape",

            border:
                "Border",

            boxShadow:
                "Shadow",

            opacity:
                "Transparency"

        };


        return (
            labels[property] ||
            property
        );

    }


    /* =====================================================
       PUBLIC INIT
    ===================================================== */




})();

document.addEventListener(
    "DOMContentLoaded",
    function () {

        /*
         * DO NOT directly access panel/canvas here.
         *
         * Just call the initializer.
         */

        initializeVisualHtmlCssBuilder();

    }
);