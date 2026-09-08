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

/* =========================================================
   GLOBAL SELECTED HTML BUILDER ELEMENT
========================================================= */
window.selectedHtmlElement = null;


window.setSelectedBuilderElement =
function (element) {

    document
        .querySelectorAll(
            ".html-element-selected"
        )
        .forEach(
            function (item) {

                item.classList.remove(
                    "html-element-selected"
                );

            }
        );


    window.selectedHtmlElement =
        element;


    if (element) {

        element.classList.add(
            "html-element-selected"
        );

    }


    console.log(
        "SELECTED HTML ELEMENT:",
        element
    );

};


window.getSelectedBuilderElement =
function () {

    return window.selectedHtmlElement;

};


function getSelectedElementOrWarn() {

    const element =
        window.getSelectedBuilderElement();


    if (!element) {

        alert(
            "Please select an element first."
        );

        return null;

    }


    return element;

}

function getSelectedTextRange() {

    const selection =
        window.getSelection();


    /*
     * Active selection.
     */

    if (
        selection &&
        selection.rangeCount > 0 &&
        !selection.isCollapsed
    ) {

        return selection.getRangeAt(
            0
        );

    }


    /*
     * Saved selection.
     */

    if (
        window.savedHtmlTextRange
    ) {

        return window.savedHtmlTextRange.cloneRange();

    }


    return null;

}
window.savedHtmlTextRange =
    null;

    document.addEventListener(
    "selectionchange",
    function () {

        const selection =
            window.getSelection();


        if (
            !selection ||
            selection.rangeCount === 0 ||
            selection.isCollapsed
        ) {

            return;

        }


        const range =
            selection.getRangeAt(
                0
            );


        const selectedNode =
            range.commonAncestorContainer;


        const element =
            selectedNode.nodeType ===
            Node.ELEMENT_NODE

                ? selectedNode

                : selectedNode.parentElement;


        if (
            !element
        ) {

            return;

        }


        if (
            !element.closest(
                "#htmlDesignCanvas"
            )
        ) {

            return;

        }


        window.savedHtmlTextRange =
            range.cloneRange();


        console.log(
            "Text selection saved:",
            selection.toString()
        );

    }
);
function applyStyleToSelectedText(
    property,
    value
) {

    const range =
        getSelectedTextRange();


    if (!range) {
        return false;
    }


    const selectedText =
        range.toString();


    if (
        !selectedText.trim()
    ) {
        return false;
    }


    const span =
        document.createElement(
            "span"
        );


    span.style.setProperty(
        property,
        value
    );


    try {

        range.surroundContents(
            span
        );

    } catch (error) {

        /*
         * Selection may contain multiple
         * nested elements.
         */

        const fragment =
            range.extractContents();


        span.appendChild(
            fragment
        );


        range.insertNode(
            span
        );

    }


    /*
     * Clear browser selection.
     */

    window
        .getSelection()
        .removeAllRanges();


    console.log(
        "Selected text styled:",
        property,
        value
    );


    return true;

}
/* =========================================================
   APPLY STYLE TO SELECTED BUILDER ELEMENT
========================================================= */

window.applyStyleToSelectedElement =
function (
    property,
    value
) {

    const element =
        window.getActiveHtmlBuilderElement();


    if (!element) {

        console.warn(
            "Cannot apply style. No element selected."
        );

        return false;

    }


    element.style.setProperty(
        property,
        value
    );


    /*
     * Save state if elementData exists.
     */

    const elementId =
        element.dataset.elementId;


    if (
        elementId &&
        window.htmlBuilderElements &&
        window.htmlBuilderElements[elementId]
    ) {

        const data =
            window.htmlBuilderElements[elementId];


        if (!data.styles) {

            data.styles = {};

        }


        data.styles[property] =
            value;

    }


    /*
     * Refresh generated CSS.
     */

    if (
        typeof window.updateGeneratedCss ===
        "function"
    ) {

        window.updateGeneratedCss();

    }


    console.log(
        "Applied style:",
        property,
        value,
        element
    );


    return true;

};

document.addEventListener(
    "click",
    function (event) {

        /*
         * Click inside selected builder element.
         */

        if (
            event.target.closest(
                ".html-design-element"
            )
        ) {

            return;

        }


        /*
         * Click builder toolbar.
         */

        if (
            event.target.closest(
                ".html-builder-toolbar"
            )
        ) {

            return;

        }


        /*
         * Click style panel.
         */

        if (
            event.target.closest(
                "#htmlElementStylePanel"
            )
        ) {

            return;

        }


        /*
         * Click formatting toolbar.
         */

        if (
            event.target.closest(
                ".html-text-format-toolbar"
            )
        ) {

            return;

        }


        /*
         * Click alignment toolbar.
         */

        if (
            event.target.closest(
                ".html-alignment-toolbar"
            )
        ) {

            return;

        }


        /*
         * Click animation controls.
         */

        if (
            event.target.closest(
                ".html-animation-panel"
            )
        ) {

            return;

        }


        /*
         * Click spacing controls.
         */

        if (
            event.target.closest(
                ".html-builder-style-controls"
            )
        ) {

            return;

        }


        /*
         * Click control row.
         */

        if (
            event.target.closest(
                ".html-builder-control-row"
            )
        ) {

            return;

        }


        /*
         * Only here clear selection.
         */

        document
            .querySelectorAll(
                ".html-element-selected"
            )
            .forEach(
                function (element) {

                    element.classList.remove(
                        "html-element-selected"
                    );

                }
            );


        window.selectedHtmlElement =
            null;

    }
);

window.getVisualBuilderHtml =
function () {

const canvas =
    document.querySelector(
        "#htmlDesignCanvas"
    );


if (!canvas) {

    console.warn(
        "htmlDesignCanvas not found."
    );

    return "";

}


/*
 * Clone the design.
 * Never modify the real builder canvas.
 */

let clone =
    canvas.cloneNode(true);


/*
 * ---------------------------------------------------------
 * CLEAN VISUAL BUILDER EXPORT
 * ---------------------------------------------------------
 */

if (
    typeof cleanVisualBuilderExport ===
    "function"
) {

    const cleanedResult =
        cleanVisualBuilderExport(
            clone
        );


    /*
     * Support both possibilities:
     *
     * 1. Function modifies clone directly
     * 2. Function returns a new cleaned clone
     */

    if (cleanedResult) {

        clone =
            cleanedResult;

    }

}


/*
 * ---------------------------------------------------------
 * CLEAN HTML FOR EXPORT
 * ---------------------------------------------------------
 */

if (
    typeof cleanHtmlForExport ===
    "function"
) {

    const cleanedResult =
        cleanHtmlForExport(
            clone
        );


    if (cleanedResult) {

        clone =
            cleanedResult;

    }

}


/*
 * ---------------------------------------------------------
 * REMOVE EDITOR CONTROLS
 * ---------------------------------------------------------
 */

clone
    .querySelectorAll(
        [

            ".html-element-dragging",

            ".html-element-selected",

            ".html-element-resize-handle",

            ".html-element-controls",

            ".visual-element-selected",

            ".html-builder-editor-only",

            ".html-builder-add-dialog",

            ".html-editor-control",

            ".html-add-position-btn",

            ".html-option-controls",

            ".html-builder-only",

            ".html-add-element-dialog",

            ".html-add-element-backdrop",

            ".html-position-menu",

            ".html-position-controls",

            ".html-clone-btn",

            ".html-delete-btn",

            ".html-resize-handle",

            ".html-element-toolbar"

        ].join(",")
    )
    .forEach(
        function (element) {

            element.remove();

        }
    );


/*
 * ---------------------------------------------------------
 * REMOVE EMPTY EDITOR INPUTS
 *
 * These are editor-only controls for:
 * image URL
 * video URL
 * link URL
 * media upload
 * etc.
 * ---------------------------------------------------------
 */

clone
    .querySelectorAll(
        [

            ".html-image-url-input",

            ".html-video-url-input",

            ".html-link-url-input",

            ".html-media-file-input",

            ".html-editor-input",

            ".html-editor-text-input",

            ".html-option-add-controls"

        ].join(",")
    )
    .forEach(
        function (element) {

            element.remove();

        }
    );


/*
 * ---------------------------------------------------------
 * FIX LINKS
 * ---------------------------------------------------------
 */

clone
    .querySelectorAll("a")
    .forEach(
        function (link) {

            const href =
                link.getAttribute(
                    "href"
                );


            if (
                !href ||
                href === ""
            ) {

                link.setAttribute(
                    "href",
                    "#"
                );

            }


            /*
             * Remove editor-only attributes.
             */

            link.removeAttribute(
                "contenteditable"
            );

        }
    );


/*
 * ---------------------------------------------------------
 * FIX IMAGES
 * ---------------------------------------------------------
 */

clone
    .querySelectorAll("img")
    .forEach(
        function (image) {

            const exportSrc =
                image.dataset.exportSrc;


            if (
                exportSrc
            ) {

                image.src =
                    exportSrc;

            }


            /*
             * Remove editor-only dataset.
             */

            image.removeAttribute(
                "data-export-src"
            );

        }
    );


/*
 * ---------------------------------------------------------
 * FIX VIDEOS
 * ---------------------------------------------------------
 */

clone
    .querySelectorAll("video")
    .forEach(
        function (video) {

            const exportSrc =
                video.dataset.exportSrc;


            if (
                exportSrc
            ) {

                video.src =
                    exportSrc;

            }


            video.removeAttribute(
                "data-export-src"
            );


            /*
             * Add controls to exported video.
             */

            video.setAttribute(
                "controls",
                ""
            );

        }
    );


/*
 * ---------------------------------------------------------
 * REMOVE EDITOR ATTRIBUTES
 * ---------------------------------------------------------
 */

clone
    .querySelectorAll("*")
    .forEach(
        function (element) {

            element.removeAttribute(
                "contenteditable"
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


            element.removeAttribute(
                "data-node-id"
            );


            element.removeAttribute(
                "data-export-src"
            );


            element.removeAttribute(
                "data-builder-type"
            );


            element.removeAttribute(
                "data-builder-id"
            );

        }
    );


/*
 * ---------------------------------------------------------
 * REMOVE EDITOR WRAPPER CLASSES
 *
 * Keep actual HTML/CSS classes.
 * ---------------------------------------------------------
 */

clone
    .querySelectorAll(
        ".html-design-element"
    )
    .forEach(
        function (element) {

            element.classList.remove(
                "html-design-element"
            );

        }
    );


/*
 * Remove selected state classes.
 */

clone
    .querySelectorAll(
        ".selected"
    )
    .forEach(
        function (element) {

            element.classList.remove(
                "selected"
            );

        }
    );


/*
 * ---------------------------------------------------------
 * REMOVE EMPTY EDITOR PLACEHOLDER ELEMENTS
 * ---------------------------------------------------------
 */

clone
    .querySelectorAll(
        "[data-editor-only='true']"
    )
    .forEach(
        function (element) {

            element.remove();

        }
    );


/*
 * ---------------------------------------------------------
 * RETURN FINAL HTML
 * ---------------------------------------------------------
 */

return clone.innerHTML;


};


function initializeVisualHtmlCssBuilder() {

    injectVisualHtmlBuilderStyles();
    injectVisualHtmlBuilderAnimationStyles();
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

    function getVisualElementContentTarget(
    element
) {

    if (!element) {
        return null;
    }

 /*
     * If the selected element itself
     * is directly editable.
     */

    if (
        element.matches(
            ".html-editable-content"
        )
    ) {

        return  element;

    }

    /*
     * Paragraph, text, heading etc.
     */

    const editableContent =
        element.querySelector(
            ".html-editable-content"
        );


    if (editableContent) {

        return editableContent;

    }
    /*
     * Prefer actual editable content.
     */

    const editable =
        element.querySelector(
            "[contenteditable='true']"
        );


    if (editable) {

        return editable;

    }


    /*
     * Common text elements.
     */

    const textElement =
        element.querySelector(
            "h1, h2, h3, h4, h5, h6, p, span, blockquote, a, button, label, li"
        );


    if (textElement) {

        return textElement;

    }
   /*
     * Image.
     */

    const image =
        element.querySelector(
            "img"
        );


    if (image) {

        return image;

    }


    /*
     * Video.
     */
 const video =
        element.querySelector(
            "video"
        );


    if (video) {

        return video;

    }


    /*
     * Audio.
     */
     const audio =
        element.querySelector(
            "audio"
        );


    if (audio) {

        return audio;

    }


    /*
     * Button.
     */

    const button =
        element.querySelector(
            "button"
        );

          if (button) {

        return button;

    }


    /*
     * Link.
     */

    const link =
        element.querySelector(
            "a"
        );


    if (link) {

        return link;

    }


    /*
     * Fallback.
     */

    return element;

}

function restartVisualAnimation(
    target,
    animation
) {

    if (
        !target ||
        !animation
    ) {

        return;

    }


    injectVisualHtmlBuilderAnimationStyles();


    let animationValue =
        "";


    switch (animation) {

        case "fade-in":

            animationValue =
                "htmlFadeIn 2s ease-in-out infinite";

            break;


        case "slide-left":

            animationValue =
                "htmlSlideLeft 2s ease-in-out infinite";

            break;


        case "slide-right":

            animationValue =
                "htmlSlideRight 2s ease-in-out infinite";

            break;


        case "slide-up":

            animationValue =
                "htmlSlideUp 2s ease-in-out infinite";

            break;


        case "slide-down":

            animationValue =
                "htmlSlideDown 2s ease-in-out infinite";

            break;


        case "zoom-in":

            animationValue =
                "htmlZoomIn 2s ease-in-out infinite";

            break;


        case "pulse":

            animationValue =
                "htmlPulse 2s ease-in-out infinite";

            break;


        case "bounce":

            animationValue =
                "htmlBounce 2s ease-in-out infinite";

            break;


        default:

            return;

    }


    /*
     * Completely stop old animation.
     */

    target.style.animation =
        "none";


    /*
     * Force browser layout recalculation.
     */

    void target.offsetHeight;


    /*
     * Start from initial visual state.
     */

    if (
        animation === "fade-in"
    ) {

        target.style.opacity =
            "0";

    }


    if (
        animation === "zoom-in"
    ) {

        target.style.opacity =
            "0";

        target.style.transform =
            "scale(0.2)";

    }


    if (
        animation === "slide-left"
    ) {

        target.style.opacity =
            "0";

        target.style.transform =
            "translateX(-100px)";

    }


    if (
        animation === "slide-right"
    ) {

        target.style.opacity =
            "0";

        target.style.transform =
            "translateX(100px)";

    }


    if (
        animation === "slide-up"
    ) {

        target.style.opacity =
            "0";

        target.style.transform =
            "translateY(80px)";

    }


    if (
        animation === "slide-down"
    ) {

        target.style.opacity =
            "0";

        target.style.transform =
            "translateY(-80px)";

    }


    /*
     * Force layout again.
     */

    void target.offsetHeight;


    /*
     * Apply animation.
     */

    target.style.animation =
        animationValue;


    console.log(
        "Animation started:",
        animation
    );


    console.log(
        "Animation value:",
        animationValue
    );


    console.log(
        "Computed animation name:",
        window.getComputedStyle(
            target
        ).animationName
    );


    target.addEventListener(
        "animationend",
        function handleAnimationEnd() {

            target.style.opacity =
                "";

            target.style.transform =
                "";

            target.removeEventListener(
                "animationend",
                handleAnimationEnd
            );

        }
    );

}

 
// function restartVisualAnimation(
//     target,
//     animation
// ) {

//     if (
//         !target ||
//         !animation
//     ) {

//         return;

//     }


//     /*
//      * Stop any existing animation.
//      */

//     target.style.animation =
//         "none";


//     /*
//      * Remove animation class temporarily.
//      */

//     target.classList.remove(

//         "fade-in",
//         "slide-left",
//         "slide-right",
//         "slide-up",
//         "slide-down",
//         "zoom-in",
//         "pulse",
//         "bounce"

//     );


//     /*
//      * Force browser reflow.
//      */

//     void target.offsetWidth;


//     /*
//      * Add class again.
//      */

//     target.classList.add(
//         animation
//     );


//     /*
//      * Reset animation property.
//      */

//     target.style.animation =
//         "none";

//         const originalParentOverflow =
//     target.parentElement
//         ? target.parentElement.style.overflow
//         : "";


//     if (
//     target.parentElement
// ) {

//     target.parentElement.style.overflow =
//         "visible";

// }

//     /*
//      * Give browser one rendering cycle.
//      */

//     requestAnimationFrame(
//         function () {

//             requestAnimationFrame(
//                 function () {

//                     let animationValue =
//                         "";


//                     switch (animation) {

//                         case "fade-in":

//                             animationValue =
//                                 "htmlFadeIn 1.5s ease forwards";

//                             break;


//                         case "slide-left":

//                             animationValue =
//                                 "htmlSlideLeft 1.2s ease forwards";

//                             break;


//                         case "slide-right":

//                             animationValue =
//                                 "htmlSlideRight 1.2s ease forwards";

//                             break;


//                         case "slide-up":

//                             animationValue =
//                                 "htmlSlideUp 1.2s ease forwards";

//                             break;


//                         case "slide-down":

//                             animationValue =
//                                 "htmlSlideDown 1.2s ease forwards";

//                             break;


//                         case "zoom-in":

//                             animationValue =
//                                 "htmlZoomIn 1.2s ease forwards";

//                             break;


//                         case "pulse":

//                             animationValue =
//                                 "htmlPulse 1.5s ease-in-out";

//                             break;


//                         case "bounce":

//                             animationValue =
//                                 "htmlBounce 1.5s ease";

//                             break;

//                     }


//                     target.style.animation =
//                         animationValue;


//                     console.log(
//                         "Animation started:",
//                         animation,
//                         target.style.animation
//                     );

//                 }
//             );

//         }
//     );

//     setTimeout(
//     function () {

//         if (
//             target.parentElement
//         ) {

//             target.parentElement.style.overflow =
//                 originalParentOverflow;

//         }

//     },
//     1600
// );
// }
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

 const ANIMATION_OPTIONS = {

    fadeIn: "Fade In",

    slideUp: "Slide Up",

    slideLeft: "Slide Left",

    slideRight: "Slide Right",

    zoomIn: "Zoom In",

    bounce: "Bounce"

};
    /* =====================================================
       CSS PROPERTY OPTIONS
    ===================================================== */

    const CSS_OPTIONS = {
        "Text Formatting": {

    fontFamily: [

        ["Arial, sans-serif", "Arial"],

        ["Georgia, serif", "Georgia"],

        ["Verdana, sans-serif", "Verdana"],

        ["Tahoma, sans-serif", "Tahoma"],

        ["Times New Roman, serif", "Times New Roman"],

        ["Courier New, monospace", "Courier New"]

    ],

    fontStyle: [

        ["normal", "Normal"],

        ["italic", "Italic"]

    ],

    textDecoration: [

        ["none", "None"],

        ["underline", "Underline"],

        ["line-through", "Strike Through"]

    ],

    lineHeight: [

        ["1", "Compact"],

        ["1.2", "Normal"],

        ["1.5", "Comfortable"],

        ["1.8", "Large"]

    ]

},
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
        ["auto", "Auto"],
        ["25%", "25%"],
        ["33.33%", "33%"],
        ["50%", "50%"],
        ["66.66%", "66%"],
        ["75%", "75%"],
        ["100%", "100%"],
        ["150px", "150px"],
        ["250px", "250px"],
        ["400px", "400px"],
        ["600px", "600px"]
    ],

    height: [
        ["auto", "Auto"],
        ["50px", "50px"],
        ["100px", "100px"],
        ["150px", "150px"],
        ["250px", "250px"],
        ["400px", "400px"],
        ["600px", "600px"]
    ],

    minWidth: [
        ["auto", "Auto"],
        ["100px", "100px"],
        ["200px", "200px"],
        ["300px", "300px"]
    ],

    maxWidth: [
        ["none", "None"],
        ["300px", "300px"],
        ["500px", "500px"],
        ["800px", "800px"],
        ["100%", "100%"]
    ]

},


     "Typography": {

    fontFamily: [
        ["Arial, sans-serif", "Arial"],
        ["Helvetica, sans-serif", "Helvetica"],
        ["Georgia, serif", "Georgia"],
        ["Times New Roman, serif", "Times New Roman"],
        ["Courier New, monospace", "Courier New"],
        ["Verdana, sans-serif", "Verdana"],
        ["Trebuchet MS, sans-serif", "Trebuchet MS"]
    ],

    fontSize: [
        ["10px", "10px"],
        ["12px", "12px"],
        ["14px", "14px"],
        ["16px", "16px"],
        ["18px", "18px"],
        ["20px", "20px"],
        ["24px", "24px"],
        ["28px", "28px"],
        ["32px", "32px"],
        ["40px", "40px"],
        ["48px", "48px"]
    ],

    fontWeight: [
        ["300", "Light"],
        ["400", "Normal"],
        ["500", "Medium"],
        ["600", "Semi Bold"],
        ["700", "Bold"],
        ["800", "Extra Bold"]
    ],

    fontStyle: [
        ["normal", "Normal"],
        ["italic", "Italic"],
        ["oblique", "Oblique"]
    ],

    textDecoration: [
        ["none", "None"],
        ["underline", "Underline"],
        ["line-through", "Strike Through"]
    ],

    textAlign: [
        ["left", "Left"],
        ["center", "Center"],
        ["right", "Right"],
        ["justify", "Justify"]
    ],

    lineHeight: [
        ["1", "Compact"],
        ["1.2", "Normal"],
        ["1.5", "Comfortable"],
        ["1.8", "Large"]
    ],

    letterSpacing: [
        ["normal", "Normal"],
        ["1px", "1px"],
        ["2px", "2px"],
        ["3px", "3px"]
    ]

},


      "Colors": {

    color: [
        ["#000000", "Black"],
        ["#ffffff", "White"],
        ["#111827", "Dark"],
        ["#334155", "Slate"],
        ["#2563eb", "Blue"],
        ["#16a34a", "Green"],
        ["#dc2626", "Red"],
        ["#f59e0b", "Orange"],
        ["#9333ea", "Purple"],
        ["#ec4899", "Pink"]
    ],

    backgroundColor: [
        ["transparent", "Transparent"],
        ["#ffffff", "White"],
        ["#f8fafc", "Light Gray"],
        ["#111827", "Dark"],
        ["#2563eb", "Blue"],
        ["#16a34a", "Green"],
        ["#dc2626", "Red"],
        ["#f59e0b", "Orange"],
        ["#9333ea", "Purple"]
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
        },

        "Animation": {

    transition: [

        ["none", "None"],

        [
            "all 0.2s ease",
            "Fast Smooth"
        ],

        [
            "all 0.4s ease",
            "Smooth"
        ],

        [
            "all 0.6s ease",
            "Slow"
        ]

    ],

    transform: [

        ["none", "Normal"],

        [
            "scale(1.05)",
            "Slight Zoom"
        ],

        [
            "scale(0.95)",
            "Slight Shrink"
        ],

        [
            "rotate(2deg)",
            "Rotate Right"
        ],

        [
            "rotate(-2deg)",
            "Rotate Left"
        ]

    ]

}
    };

function openHtmlAddElementDialog(

    targetElement = null,

    position = "bottom"

) {

    /*
     * Remove old dialog if already open.
     */

    const existingBackdrop =
        document.querySelector(
            ".html-add-element-backdrop"
        );

    if (existingBackdrop) {

        existingBackdrop.remove();

    }


    /*
     * BACKDROP
     */

    const backdrop =
        document.createElement(
            "div"
        );


    backdrop.className =
        "html-add-element-backdrop";


    /*
     * DIALOG
     */

    const dialog =
        document.createElement(
            "div"
        );


    dialog.className =
        "html-add-element-dialog";


    /*
     * HEADER
     */

    const header =
        document.createElement(
            "div"
        );


    header.className =
        "html-add-element-dialog-header";


    const title =
        document.createElement(
            "h3"
        );


    title.textContent =
        "Add HTML Element";


    const closeButton =
        document.createElement(
            "button"
        );


    closeButton.type =
        "button";


    closeButton.className =
      "html-add-dialog-close";


    closeButton.textContent =
        "✕";


    header.appendChild(
        title
    );


    header.appendChild(
        closeButton
    );


    dialog.appendChild(
        header
    );


    /*
     * ELEMENT LIST
     */

    const elementList =
        document.createElement(
            "div"
        );


    elementList.className =
        "html-add-element-list";


    const elements = [

        {
            type: "section",
            label: "Section"
        },

        {
            type: "div",
            label: "Container"
        },

        {
            type: "header",
            label: "Header"
        },

        {
            type: "footer",
            label: "Footer"
        },

        {
            type: "main",
            label: "Main"
        },

        {
            type: "article",
            label: "Article"
        },

        {
            type: "aside",
            label: "Aside"
        },

        {
            type: "nav",
            label: "Navigation"
        },


        {
            type: "h1",
            label: "Heading 1"
        },

        {
            type: "h2",
            label: "Heading 2"
        },

        {
            type: "h3",
            label: "Heading 3"
        },

        {
            type: "h4",
            label: "Heading 4"
        },

        {
            type: "paragraph",
            label: "Paragraph"
        },

        {
            type: "text",
            label: "Text"
        },


        {
            type: "link",
            label: "Link"
        },

        {
            type: "button",
            label: "Button"
        },


        {
            type: "unordered-list",
            label: "Bullet List"
        },

        {
            type: "ordered-list",
            label: "Number List"
        },


        {
            type: "image",
            label: "Image"
        },

        {
            type: "audio",
            label: "Audio"
        },

        {
            type: "video",
            label: "Video"
        },


        {
            type: "form",
            label: "Form"
        },

        {
            type: "input",
            label: "Input"
        },

        {
            type: "textarea",
            label: "Text Area"
        },

        {
            type: "select",
            label: "Dropdown"
        },

        {
            type: "checkbox",
            label: "Checkbox"
        },

        {
            type: "radio",
            label: "Radio Button"
        },


        {
            type: "table",
            label: "Table"
        }

    ];


    elements.forEach(
        function (item) {

            const button =
                document.createElement(
                    "button"
                );


            button.type =
                "button";


            button.className =
                "html-add-element-option";


            button.textContent =
                item.label;


            button.dataset.htmlAdd =
                item.type;


            button.addEventListener(
                "click",
                function () {

                    const newElement =
                        createHtmlElement(

                            item.type,

                            null,

                            null,

                            "bottom"

                        );


                    if (newElement) {

                        selectHtmlElement(
                            newElement
                        );
                        
                         window.populateSelectedElementStyleControls(
    newElement
);
                    }


                    backdrop.remove();

                }
            );


            elementList.appendChild(
                button
            );

        }
    );


    dialog.appendChild(
        elementList
    );


    backdrop.appendChild(
        dialog
    );


    document.body.appendChild(
        backdrop
    );


    /*
     * CLOSE BUTTON
     */

    closeButton.addEventListener(
        "click",
        function () {

            backdrop.remove();

        }
    );


    /*
     * CLICK OUTSIDE DIALOG
     */

    backdrop.addEventListener(
        "click",
        function (event) {

            if (
                event.target === backdrop
            ) {

                backdrop.remove();

            }

        }
    );

}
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
window.updateGeneratedCss =
    updateGeneratedCss;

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

// window.getVisualBuilderHtml =
// function () {

// const canvas =
//     document.querySelector(
//         "#htmlDesignCanvas"
//     );


// if (!canvas) {

//     console.warn(
//         "htmlDesignCanvas not found."
//     );

//     return "";

// }


// /*
//  * Clone the design.
//  * Never modify the real builder canvas.
//  */

// let clone =
//     canvas.cloneNode(true);


// /*
//  * ---------------------------------------------------------
//  * CLEAN VISUAL BUILDER EXPORT
//  * ---------------------------------------------------------
//  */

// if (
//     typeof cleanVisualBuilderExport ===
//     "function"
// ) {

//     const cleanedResult =
//         cleanVisualBuilderExport(
//             clone
//         );


//     /*
//      * Support both possibilities:
//      *
//      * 1. Function modifies clone directly
//      * 2. Function returns a new cleaned clone
//      */

//     if (cleanedResult) {

//         clone =
//             cleanedResult;

//     }

// }


// /*
//  * ---------------------------------------------------------
//  * CLEAN HTML FOR EXPORT
//  * ---------------------------------------------------------
//  */

// if (
//     typeof cleanHtmlForExport ===
//     "function"
// ) {

//     const cleanedResult =
//         cleanHtmlForExport(
//             clone
//         );


//     if (cleanedResult) {

//         clone =
//             cleanedResult;

//     }

// }


// /*
//  * ---------------------------------------------------------
//  * REMOVE EDITOR CONTROLS
//  * ---------------------------------------------------------
//  */

// clone
//     .querySelectorAll(
//         [

//             ".html-element-dragging",

//             ".html-element-selected",

//             ".html-element-resize-handle",

//             ".html-element-controls",

//             ".visual-element-selected",

//             ".html-builder-editor-only",

//             ".html-builder-add-dialog",

//             ".html-editor-control",

//             ".html-add-position-btn",

//             ".html-option-controls",

//             ".html-builder-only",

//             ".html-add-element-dialog",

//             ".html-add-element-backdrop",

//             ".html-position-menu",

//             ".html-position-controls",

//             ".html-clone-btn",

//             ".html-delete-btn",

//             ".html-resize-handle",

//             ".html-element-toolbar"

//         ].join(",")
//     )
//     .forEach(
//         function (element) {

//             element.remove();

//         }
//     );


// /*
//  * ---------------------------------------------------------
//  * REMOVE EMPTY EDITOR INPUTS
//  *
//  * These are editor-only controls for:
//  * image URL
//  * video URL
//  * link URL
//  * media upload
//  * etc.
//  * ---------------------------------------------------------
//  */

// clone
//     .querySelectorAll(
//         [

//             ".html-image-url-input",

//             ".html-video-url-input",

//             ".html-link-url-input",

//             ".html-media-file-input",

//             ".html-editor-input",

//             ".html-editor-text-input",

//             ".html-option-add-controls"

//         ].join(",")
//     )
//     .forEach(
//         function (element) {

//             element.remove();

//         }
//     );


// /*
//  * ---------------------------------------------------------
//  * FIX LINKS
//  * ---------------------------------------------------------
//  */

// clone
//     .querySelectorAll("a")
//     .forEach(
//         function (link) {

//             const href =
//                 link.getAttribute(
//                     "href"
//                 );


//             if (
//                 !href ||
//                 href === ""
//             ) {

//                 link.setAttribute(
//                     "href",
//                     "#"
//                 );

//             }


//             /*
//              * Remove editor-only attributes.
//              */

//             link.removeAttribute(
//                 "contenteditable"
//             );

//         }
//     );


// /*
//  * ---------------------------------------------------------
//  * FIX IMAGES
//  * ---------------------------------------------------------
//  */

// clone
//     .querySelectorAll("img")
//     .forEach(
//         function (image) {

//             const exportSrc =
//                 image.dataset.exportSrc;


//             if (
//                 exportSrc
//             ) {

//                 image.src =
//                     exportSrc;

//             }


//             /*
//              * Remove editor-only dataset.
//              */

//             image.removeAttribute(
//                 "data-export-src"
//             );

//         }
//     );


// /*
//  * ---------------------------------------------------------
//  * FIX VIDEOS
//  * ---------------------------------------------------------
//  */

// clone
//     .querySelectorAll("video")
//     .forEach(
//         function (video) {

//             const exportSrc =
//                 video.dataset.exportSrc;


//             if (
//                 exportSrc
//             ) {

//                 video.src =
//                     exportSrc;

//             }


//             video.removeAttribute(
//                 "data-export-src"
//             );


//             /*
//              * Add controls to exported video.
//              */

//             video.setAttribute(
//                 "controls",
//                 ""
//             );

//         }
//     );


// /*
//  * ---------------------------------------------------------
//  * REMOVE EDITOR ATTRIBUTES
//  * ---------------------------------------------------------
//  */

// clone
//     .querySelectorAll("*")
//     .forEach(
//         function (element) {

//             element.removeAttribute(
//                 "contenteditable"
//             );


//             element.removeAttribute(
//                 "draggable"
//             );


//             element.removeAttribute(
//                 "data-element-id"
//             );


//             element.removeAttribute(
//                 "data-html-type"
//             );


//             element.removeAttribute(
//                 "data-node-id"
//             );


//             element.removeAttribute(
//                 "data-export-src"
//             );


//             element.removeAttribute(
//                 "data-builder-type"
//             );


//             element.removeAttribute(
//                 "data-builder-id"
//             );

//         }
//     );


// /*
//  * ---------------------------------------------------------
//  * REMOVE EDITOR WRAPPER CLASSES
//  *
//  * Keep actual HTML/CSS classes.
//  * ---------------------------------------------------------
//  */

// clone
//     .querySelectorAll(
//         ".html-design-element"
//     )
//     .forEach(
//         function (element) {

//             element.classList.remove(
//                 "html-design-element"
//             );

//         }
//     );


// /*
//  * Remove selected state classes.
//  */

// clone
//     .querySelectorAll(
//         ".selected"
//     )
//     .forEach(
//         function (element) {

//             element.classList.remove(
//                 "selected"
//             );

//         }
//     );


// /*
//  * ---------------------------------------------------------
//  * REMOVE EMPTY EDITOR PLACEHOLDER ELEMENTS
//  * ---------------------------------------------------------
//  */

// clone
//     .querySelectorAll(
//         "[data-editor-only='true']"
//     )
//     .forEach(
//         function (element) {

//             element.remove();

//         }
//     );


// /*
//  * ---------------------------------------------------------
//  * RETURN FINAL HTML
//  * ---------------------------------------------------------
//  */

// return clone.innerHTML;


// };


window.previewVisualHtml =
function () {

    const html =
        window.getVisualBuilderHtml
            ? window.getVisualBuilderHtml()
            : "";


    if (!html.trim()) {

        alert(
            "Create an HTML design first."
        );

        return;

    }


    const css =
        document.querySelector(
            "#visualCssOutput"
        )?.value || "";


    const previewWindow =
        window.open(
            "",
            "_blank"
        );


    if (!previewWindow) {

        alert(
            "Popup blocked. Please allow popups."
        );

        return;

    }


    previewWindow.document.open();


    previewWindow.document.write(

        "<!DOCTYPE html>" +

        "<html>" +

        "<head>" +

        "<meta charset='UTF-8'>" +

        "<meta name='viewport' " +
        "content='width=device-width, initial-scale=1.0'>" +

        "<title>Preview</title>" +

        "<style>" +

        "html,body{" +
        "margin:0;" +
        "padding:0;" +
        "}" +

        "*{" +
        "box-sizing:border-box;" +
        "}" +

        "table{" +
        "border-collapse:collapse;" +
        "width:100%;" +
        "}" +

        "th,td{" +
        "border:1px solid #cbd5e1;" +
        "padding:8px;" +
        "}" +

        css +

        "</style>" +

        "</head>" +

        "<body>" +

        html +

        "</body>" +

        "</html>"

    );


    previewWindow.document.close();

};
    /* =====================================================
       DOWNLOAD COMPLETE HTML
    ===================================================== */

window.downloadVisualHtml =
function () {

    const html =
        window.getVisualBuilderHtml
            ? window.getVisualBuilderHtml()
            : "";


    if (!html.trim()) {

        alert(
            "Create an HTML design first."
        );

        return;

    }


    const css =
        window.getVisualBuilderCss
            ? window.getVisualBuilderCss()
            : document
                .querySelector(
                    "#visualCssOutput"
                )
                ?.value || "";


    const completeHtml =

        "<!DOCTYPE html>\n" +

        "<html lang=\"en\">\n" +

        "<head>\n" +

        "<meta charset=\"UTF-8\">\n" +

        "<meta name=\"viewport\" " +
        "content=\"width=device-width, initial-scale=1.0\">\n" +

        "<title>Generated Website</title>\n" +

        "<style>\n" +

        "html, body {\n" +
        "    margin: 0;\n" +
        "    padding: 0;\n" +
        "}\n\n" +

        "* {\n" +
        "    box-sizing: border-box;\n" +
        "}\n\n" +

        "table {\n" +
        "    border-collapse: collapse;\n" +
        "    width: 100%;\n" +
        "}\n\n" +

        "th, td {\n" +
        "    border: 1px solid #cbd5e1;\n" +
        "    padding: 8px;\n" +
        "}\n\n" +

        css +

        "\n</style>\n" +

        "</head>\n" +

        "<body>\n" +

        html +

        "\n</body>\n" +

        "</html>";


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

                minWidth:
    "Minimum Width",

maxWidth:
    "Maximum Width",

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
                "Transparency",

            fontFamily:
    "Font Family",

fontSize:
    "Font Size",

fontWeight:
    "Font Weight",

fontStyle:
    "Font Style",

textDecoration:
    "Text Decoration",

lineHeight:
    "Line Height",

letterSpacing:
    "Letter Spacing",

    transition:
    "Transition",

transform:
    "Transform",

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

document
    .getElementById(
        "htmlLayoutDirection"
    )
    ?.addEventListener(
        "change",
        function () {

            const selectedElement =
                window.getSelectedBuilderElement();


            if (!selectedElement) {

                return;

            }


            const value =
                this.value;


            if (
                value === "column"
            ) {

                selectedElement.style.display =
                    "flex";

                selectedElement.style.flexDirection =
                    "column";

            }


            if (
                value === "row"
            ) {

                selectedElement.style.display =
                    "flex";

                selectedElement.style.flexDirection =
                    "row";

                selectedElement.style.flexWrap =
                    "nowrap";

            }


            if (
                value === "row-wrap"
            ) {

                selectedElement.style.display =
                    "flex";

                selectedElement.style.flexDirection =
                    "row";

                selectedElement.style.flexWrap =
                    "wrap";

            }


            if (
                value === "grid"
            ) {

                selectedElement.style.display =
                    "grid";

                selectedElement.style.gridTemplateColumns =
                    "repeat(2, minmax(0, 1fr))";

            }


            window.refreshGeneratedHtmlCss();

        }
    );
/* =========================================================
   APPLY HTML BUILDER ANIMATION
========================================================= */

// document
//     .getElementById(
//         "htmlElementAnimation"
//     )
//     ?.addEventListener(
//         "change",
//         function () {

//             console.log(
//                 "Animation control changed"
//             );


//             const selectedElement =
//                 getSelectedElementOrWarn();


//             if (!selectedElement) {

//                 return;

//             }


//             const target =
//                 getVisualElementContentTarget(
//                     selectedElement
//                 );


//             if (!target) {

//                 console.warn(
//                     "Animation target not found"
//                 );

//                 return;

//             }


//             console.log(
//                 "Current selected element:",
//                 selectedElement
//             );


//             const animation =
//                 this.value;


//             const animationClasses =
//                 [

//                     "fade-in",
//                     "slide-left",
//                     "slide-right",
//                     "slide-up",
//                     "slide-down",
//                     "zoom-in",
//                     "pulse",
//                     "bounce"

//                 ];


//             /*
//              * Remove previous animation.
//              */

//             animationClasses.forEach(
//                 function (className) {

//                     target.classList.remove(
//                         className
//                     );

//                 }
//             );


//             target.style.animation =
//                 "";


//             target.dataset.animation =
//                 "";


//             /*
//              * No animation selected.
//              */

//             if (!animation) {

//                 if (
//                     typeof window.updateGeneratedCss ===
//                     "function"
//                 ) {

//                     window.updateGeneratedCss();

//                 }


//                 if (
//                     typeof window.refreshGeneratedHtmlCss ===
//                     "function"
//                 ) {

//                     window.refreshGeneratedHtmlCss();

//                 }


//                 return;

//             }


//             /*
//              * Add selected animation class.
//              */

//             target.classList.add(
//                 animation
//             );


//             target.dataset.animation =
//                 animation;


//             /*
//              * Force animation replay.
//              */
// injectVisualHtmlBuilderAnimationStyles();
//             restartVisualAnimation(
//                 target,
//                 animation
//             );

// console.log(
//     "Computed animation:",
//     window.getComputedStyle(
//         target
//     ).animationName
// );
//             console.log(
//                 "Animation applied:",
//                 animation,
//                 target
//             );


//             if (
//                 typeof window.updateGeneratedCss ===
//                 "function"
//             ) {

//                 window.updateGeneratedCss();

//             }


//             if (
//                 typeof window.refreshGeneratedHtmlCss ===
//                 "function"
//             ) {

//                 window.refreshGeneratedHtmlCss();

//             }

//         }
//     );


document
    .getElementById(
        "htmlElementAnimation"
    )
    ?.addEventListener(
        "change",
        function () {

            console.log(
                "Animation control changed"
            );


            const selectedElement =
                getSelectedElementOrWarn();


            if (!selectedElement) {

                return;

            }


            const target =
                getVisualElementContentTarget(
                    selectedElement
                );


            if (!target) {

                console.warn(
                    "Animation target not found"
                );

                return;

            }


            console.log(
                "Current selected element:",
                selectedElement
            );


            const animation =
                this.value;


            const animationClasses =
                [

                    "fade-in",
                    "slide-left",
                    "slide-right",
                    "slide-up",
                    "slide-down",
                    "zoom-in",
                    "pulse",
                    "bounce"

                ];


            /*
             * Remove old classes.
             */

            animationClasses.forEach(
                function (className) {

                    target.classList.remove(
                        className
                    );

                }
            );


            /*
             * Stop previous animation.
             */

            target.style.animation =
                "";


            target.style.opacity =
                "";


            target.style.transform =
                "";


            /*
             * No animation.
             */

            if (!animation) {

                target.dataset.animation =
                    "";


                if (
                    typeof window.updateGeneratedCss ===
                    "function"
                ) {

                    window.updateGeneratedCss();

                }


                if (
                    typeof window.refreshGeneratedHtmlCss ===
                    "function"
                ) {

                    window.refreshGeneratedHtmlCss();

                }


                return;

            }


            /*
             * Store animation.
             */

            target.dataset.animation =
                animation;


            /*
             * Make sure animation CSS exists.
             */

            injectVisualHtmlBuilderAnimationStyles();


            /*
             * Start animation.
             */

            restartVisualAnimation(
                target,
                animation
            );


            console.log(
                "Animation applied:",
                animation,
                target
            );


            if (
                typeof window.updateGeneratedCss ===
                "function"
            ) {

                window.updateGeneratedCss();

            }


            if (
                typeof window.refreshGeneratedHtmlCss ===
                "function"
            ) {

                window.refreshGeneratedHtmlCss();

            }

        }
    );

    function restartHtmlElementAnimation(
    element,
    animation
) {

    if (!element) {
        return;
    }


    const animationClasses =
        [
            "fade-in",
            "slide-left",
            "slide-right",
            "slide-up",
            "slide-down",
            "zoom-in",
            "pulse",
            "bounce"
        ];


    animationClasses.forEach(
        function (className) {

            element.classList.remove(
                className
            );

        }
    );


    /*
     * Force browser reflow.
     */

    void element.offsetWidth;


    if (animation) {

        element.classList.add(
            animation
        );

        element.dataset.animation =
            animation;

    }

}

function applySpacingAndBorderStyle() {

    const selectedElement =
        window.getSelectedBuilderElement();


    if (!selectedElement) {

        return;

    }


    const marginTop =
        document.getElementById(
            "htmlMarginTop"
        );


    const marginRight =
        document.getElementById(
            "htmlMarginRight"
        );


    const marginBottom =
        document.getElementById(
            "htmlMarginBottom"
        );


    const marginLeft =
        document.getElementById(
            "htmlMarginLeft"
        );


    const paddingTop =
        document.getElementById(
            "htmlPaddingTop"
        );


    const paddingRight =
        document.getElementById(
            "htmlPaddingRight"
        );


    const paddingBottom =
        document.getElementById(
            "htmlPaddingBottom"
        );


    const paddingLeft =
        document.getElementById(
            "htmlPaddingLeft"
        );


    const borderWidth =
        document.getElementById(
            "htmlBorderWidth"
        );


    const borderStyle =
        document.getElementById(
            "htmlBorderStyle"
        );


    const borderColor =
        document.getElementById(
            "htmlBorderColor"
        );


    const borderRadius =
        document.getElementById(
            "htmlBorderRadius"
        );


    const elementGap =
        document.getElementById(
            "htmlElementGap"
        );


    if (marginTop) {

        selectedElement.style.marginTop =
            `${marginTop.value || 0}px`;

    }


    if (marginRight) {

        selectedElement.style.marginRight =
            `${marginRight.value || 0}px`;

    }


    if (marginBottom) {

        selectedElement.style.marginBottom =
            `${marginBottom.value || 0}px`;

    }


    if (marginLeft) {

        selectedElement.style.marginLeft =
            `${marginLeft.value || 0}px`;

    }


    if (paddingTop) {

        selectedElement.style.paddingTop =
            `${paddingTop.value || 0}px`;

    }


    if (paddingRight) {

        selectedElement.style.paddingRight =
            `${paddingRight.value || 0}px`;

    }


    if (paddingBottom) {

        selectedElement.style.paddingBottom =
            `${paddingBottom.value || 0}px`;

    }


    if (paddingLeft) {

        selectedElement.style.paddingLeft =
            `${paddingLeft.value || 0}px`;

    }


    if (borderWidth) {

        selectedElement.style.borderWidth =
            `${borderWidth.value || 0}px`;

    }


    if (borderStyle) {

        selectedElement.style.borderStyle =
            borderStyle.value;

    }


    if (borderColor) {

        selectedElement.style.borderColor =
            borderColor.value;

    }


    if (borderRadius) {

        selectedElement.style.borderRadius =
            `${borderRadius.value || 0}px`;

    }


    /*
     * Gap works only for flex/grid containers.
     */

    if (
        elementGap &&
        (
            selectedElement.style.display === "flex" ||
            selectedElement.style.display === "grid"
        )
    ) {

        selectedElement.style.gap =
            `${elementGap.value || 0}px`;

    }


    window.refreshGeneratedHtmlCss();

}

[
    "htmlMarginTop",
    "htmlMarginRight",
    "htmlMarginBottom",
    "htmlMarginLeft",

    "htmlPaddingTop",
    "htmlPaddingRight",
    "htmlPaddingBottom",
    "htmlPaddingLeft",

    "htmlBorderWidth",
    "htmlBorderStyle",
    "htmlBorderColor",
    "htmlBorderRadius",

    "htmlElementGap"
]
.forEach(
    function (controlId) {

        const control =
            document.getElementById(
                controlId
            );


        if (!control) {

            return;

        }


        control.addEventListener(
            "input",
            applySpacingAndBorderStyle
        );


        control.addEventListener(
            "change",
            applySpacingAndBorderStyle
        );

    }
);

document
    .getElementById(
        "htmlBorderStyle"
    )
    ?.addEventListener(
        "change",
        applySelectedElementBorder
    );


document
    .getElementById(
        "htmlBorderWidth"
    )
    ?.addEventListener(
        "input",
        applySelectedElementBorder
    );


document
    .getElementById(
        "htmlBorderColor"
    )
    ?.addEventListener(
        "input",
        applySelectedElementBorder
    );
function applySelectedElementSpacing() {

    const element =
        window.selectedHtmlElement;


    if (!element) {

        return;

    }


    const marginTop =
        document.getElementById(
            "htmlMarginTop"
        )?.value || 0;


    const marginRight =
        document.getElementById(
            "htmlMarginRight"
        )?.value || 0;


    const marginBottom =
        document.getElementById(
            "htmlMarginBottom"
        )?.value || 0;


    const marginLeft =
        document.getElementById(
            "htmlMarginLeft"
        )?.value || 0;


    element.style.marginTop =
        marginTop + "px";


    element.style.marginRight =
        marginRight + "px";


    element.style.marginBottom =
        marginBottom + "px";


    element.style.marginLeft =
        marginLeft + "px";


    if (
        typeof window.updateGeneratedCss ===
        "function"
    ) {

        window.updateGeneratedCss();

    }

}

[
    "htmlMarginTop",
    "htmlMarginRight",
    "htmlMarginBottom",
    "htmlMarginLeft"
]
.forEach(
    function (id) {

        document
            .getElementById(id)
            ?.addEventListener(
                "input",
                applySelectedElementSpacing
            );

    }
);

function applySelectedElementPadding() {

    const element =
        getSelectedElementOrWarn();

        const target =
    getVisualElementContentTarget(
       element
    );

    if (!element) {

        return;

    }


    const top =
        document.getElementById(
            "htmlPaddingTop"
        )?.value;


    const right =
        document.getElementById(
            "htmlPaddingRight"
        )?.value;


    const bottom =
        document.getElementById(
            "htmlPaddingBottom"
        )?.value;


    const left =
        document.getElementById(
            "htmlPaddingLeft"
        )?.value;


    if (top !== "") {

        element.style.paddingTop =
            top + "px";

    }


    if (right !== "") {

        element.style.paddingRight =
            right + "px";

    }


    if (bottom !== "") {

        element.style.paddingBottom =
            bottom + "px";

    }


    if (left !== "") {

        element.style.paddingLeft =
            left + "px";

    }


    window.updateGeneratedCss();

}

[
    "htmlPaddingTop",
    "htmlPaddingRight",
    "htmlPaddingBottom",
    "htmlPaddingLeft"
]
.forEach(
    function (id) {

        document
            .getElementById(id)
            ?.addEventListener(
                "input",
                applySelectedElementPadding
            );

    }
);

function applySelectedElementCommonMargin() {

    const value =
        document.getElementById(
            "htmlCommonMargin"
        )?.value;


    if (
        value === undefined ||
        value === null ||
        value === ""
    ) {

        return;

    }


    window.applyStyleToSelectedElement(
        "margin",
        value + "px"
    );

}


function applySelectedElementBorder() {

    const element =
        getSelectedElementOrWarn();

    const target =
    getVisualElementContentTarget(
        element
    );
    if (!element) {
        return;
    }


    const style =
        document.getElementById(
            "htmlBorderStyle"
        )?.value || "solid";


    const width =
        document.getElementById(
            "htmlBorderWidth"
        )?.value || "0";


    const color =
        document.getElementById(
            "htmlBorderColor"
        )?.value || "#000000";


    if (
        width === "0" ||
        style === "none"
    ) {

        element.style.border =
            "none";

    } else {

        element.style.border =
            width +
            "px " +
            style +
            " " +
            color;

    }


    if (
        typeof window.updateGeneratedCss ===
        "function"
    ) {

        window.updateGeneratedCss();

    }

}

[
    "htmlBorderWidth",
    "htmlBorderRadius",
    "htmlBorderStyle",
    "htmlBorderColor"
]
.forEach(
    function (id) {

        const control =
            document.getElementById(id);


        if (!control) {

            return;

        }


        control.addEventListener(
            "input",
            applySelectedElementBorder
        );


        control.addEventListener(
            "change",
            applySelectedElementBorder
        );

    }
);

document
    .getElementById(
        "htmlBorderRadius"
    )
    ?.addEventListener(
        "input",
        function () {

            window.applyStyleToSelectedElement(
                "border-radius",
                this.value + "px"
            );

        }
    );

    
    document
    .getElementById(
        "htmlElementGap"
    )
    ?.addEventListener(
        "input",
        function () {

            const element =
                window.getSelectedBuilderElement();


            if (!element) {

                return;

            }


            const computedDisplay =
                window.getComputedStyle(
                    element
                ).display;


            if (
                computedDisplay !== "flex" &&
                computedDisplay !== "grid"
            ) {

                /*
                 * Automatically make it flex
                 * if it is a layout container.
                 */

                if (
                    [
                        "section",
                        "container",
                        "div",
                        "header",
                        "footer"
                    ].includes(
                        element.dataset.htmlType
                    )
                ) {

                    element.style.display =
                        "flex";


                    element.style.flexWrap =
                        "wrap";

                } else {

                    console.warn(
                        "Gap works on flex/grid containers."
                    );

                    return;

                }

            }


            element.style.gap =
                this.value + "px";


            if (
                typeof window.updateGeneratedCss ===
                "function"
            ) {

                window.updateGeneratedCss();

            }

        }
    );

//     document.addEventListener(
//     "change",
//     function (event) {

//         if (
//             event.target.id !==
//             "htmlElementAnimation"
//         ) {

//             return;

//         }


//         const selectedElement =
//             window.selectedHtmlElement;


//         if (!selectedElement) {

//             return;

//         }


//         const animation =
//             event.target.value;


//         /*
//          * Remove previous animation classes.
//          */

//         selectedElement.classList.remove(

//             "html-animation-fade",
//             "html-animation-slide-up",
//             "html-animation-slide-left",
//             "html-animation-slide-right",
//             "html-animation-zoom",
//             "html-animation-pulse",
//             "html-animation-bounce",
//             "html-animation-shake"

//         );


//         if (animation) {

//             selectedElement.classList.add(

//                 "html-animation-" +
//                 animation

//             );

//         }


//         updateGeneratedCss();

//     }
// );


window.populateSelectedElementStyleControls =
function (element) {

    if (!element) {

        return;

    }


    window.selectedHtmlElement =
        element;


    const computedStyle =
        window.getComputedStyle(
            element
        );


    const setValue =
        function (
            id,
            value
        ) {

            const control =
                document.getElementById(
                    id
                );


            if (control) {

                control.value =
                    value;

            }

        };


    setValue(
        "htmlMarginTop",
        parseInt(computedStyle.marginTop) || 0
    );


    setValue(
        "htmlMarginRight",
        parseInt(computedStyle.marginRight) || 0
    );


    setValue(
        "htmlMarginBottom",
        parseInt(computedStyle.marginBottom) || 0
    );


    setValue(
        "htmlMarginLeft",
        parseInt(computedStyle.marginLeft) || 0
    );


    setValue(
        "htmlPaddingTop",
        parseInt(computedStyle.paddingTop) || 0
    );


    setValue(
        "htmlPaddingRight",
        parseInt(computedStyle.paddingRight) || 0
    );


    setValue(
        "htmlPaddingBottom",
        parseInt(computedStyle.paddingBottom) || 0
    );


    setValue(
        "htmlPaddingLeft",
        parseInt(computedStyle.paddingLeft) || 0
    );


    setValue(
        "htmlBorderWidth",
        parseInt(computedStyle.borderTopWidth) || 0
    );


    setValue(
        "htmlBorderStyle",
        computedStyle.borderStyle || "solid"
    );


    setValue(
        "htmlBorderColor",
        element.style.borderColor ||
        "#000000"
    );


    setValue(
        "htmlBorderRadius",
        parseInt(computedStyle.borderRadius) || 0
    );


    const animationSelect =
        document.getElementById(
            "htmlElementAnimation"
        );


    if (animationSelect) {

        animationSelect.value =
            element.dataset.animation || "";

    }

};

window.refreshGeneratedHtmlCss =
function () {

    if (
        typeof window.updateGeneratedCss ===
        "function"
    ) {

        window.updateGeneratedCss();

    }

};

// function getCurrentSelectedHtmlElement() {

//     return (
//         window.selectedHtmlElement ||
//         null
//     );

// }


function refreshGeneratedCss() {

    if (
        typeof window.updateGeneratedCss ===
        "function"
    ) {

        window.updateGeneratedCss();

        return;

    }


    if (
        typeof updateGeneratedCss ===
        "function"
    ) {

        updateGeneratedCss();

    }

}


function applySelectedElementCommonPadding() {

    const element =
        getSelectedElementOrWarn();

     const target =
    getVisualElementContentTarget(
      element
    );
    if (!element) {
        return;
    }


    const input =
        document.getElementById(
            "htmlElementPadding"
        );


    if (!input) {
        return;
    }


    const value =
        parseInt(
            input.value,
            10
        );


    if (
        Number.isNaN(value)
    ) {
        return;
    }


    element.style.padding =
        value + "px";


    if (
        typeof window.updateGeneratedCss ===
        "function"
    ) {

        window.updateGeneratedCss();

    }

}

document
    .getElementById(
        "htmlElementPadding"
    )
    ?.addEventListener(
        "input",
       applySelectedElementCommonPadding
    );

    function applySelectedElementMargin() {

    const element =
        getSelectedElementOrWarn();

    const target =
    getVisualElementContentTarget(
        element
    );
    if (!element) {
        return;
    }


    const top =
        Number(
            document.getElementById(
                "htmlMarginTop"
            )?.value || 0
        );


    const right =
        Number(
            document.getElementById(
                "htmlMarginRight"
            )?.value || 0
        );


    const bottom =
        Number(
            document.getElementById(
                "htmlMarginBottom"
            )?.value || 0
        );


    const left =
        Number(
            document.getElementById(
                "htmlMarginLeft"
            )?.value || 0
        );


    element.style.marginTop =
        top + "px";


    element.style.marginRight =
        right + "px";


    element.style.marginBottom =
        bottom + "px";


    element.style.marginLeft =
        left + "px";


   refreshGeneratedCss();
      window.updateGeneratedCss();
}

[
    "htmlMarginTop",
    "htmlMarginRight",
    "htmlMarginBottom",
    "htmlMarginLeft"
]
.forEach(
    function (id) {

        const input =
            document.getElementById(
                id
            );


        if (!input) {
            return;
        }


        input.addEventListener(
            "input",
            applySelectedElementMargin
        );

    }
);


document.addEventListener(
    "input",
    function (event) {

        const controlId =
            event.target.id;


        if (
            controlId !== "htmlTextColor" &&
            controlId !== "htmlBackgroundColor"
        ) {

            return;

        }


        const value =
            event.target.value;


        let styleProperty;


        if (
            controlId === "htmlTextColor"
        ) {

            styleProperty =
                "color";

        } else {

            styleProperty =
                "backgroundColor";

        }


        /*
         * FIRST:
         * Apply to selected text.
         */

        const selectedTextStyled =
            applyStyleToSelectedText(
                styleProperty,
                value
            );


        if (
            selectedTextStyled
        ) {

            console.log(
                "Selected text style applied:",
                styleProperty,
                value
            );


            if (
                typeof window.updateGeneratedCss ===
                "function"
            ) {

                window.updateGeneratedCss();

            }


            if (
                typeof window.refreshGeneratedHtmlCss ===
                "function"
            ) {

                window.refreshGeneratedHtmlCss();

            }


            return;

        }


        /*
         * SECOND:
         * Apply to complete selected element.
         */

        const selectedElement =
            window.getSelectedBuilderElement();


        if (!selectedElement) {

            console.warn(
                "No selected element."
            );

            return;

        }


        const target =
            getVisualElementContentTarget(
                selectedElement
            );


        if (!target) {

            console.warn(
                "No content target."
            );

            return;

        }


        /*
         * Apply text color.
         */

        if (
            controlId === "htmlTextColor"
        ) {

            target.style.color =
                value;


            target.dataset.textColor =
                value;

        }


        /*
         * Apply background color.
         */

        if (
            controlId === "htmlBackgroundColor"
        ) {

            target.style.backgroundColor =
                value;


            target.dataset.backgroundColor =
                value;

        }


        if (
            typeof window.updateGeneratedCss ===
            "function"
        ) {

            window.updateGeneratedCss();

        }


        if (
            typeof window.refreshGeneratedHtmlCss ===
            "function"
        ) {

            window.refreshGeneratedHtmlCss();

        }

    }
);

document.addEventListener(
    "change",
    function (event) {

        const controlId =
            event.target.id;


        if (
            controlId !== "htmlFontSize" &&
            controlId !== "htmlFontFamily"
        ) {

            return;

        }

 
        const fontSize =
               event.target.value;

            if (
                !fontSize
            ) {

                return;

            }


            /*
             * Selected text first.
             */

            if (
                applyStyleToSelectedText(
                    "font-size",
                    fontSize
                )
            ) {

                if (
                    typeof window.updateGeneratedCss ===
                    "function"
                ) {

                    window.updateGeneratedCss();

                }


                return;

            }

             const fontFamily =
               event.target.value;

            if (
                !fontFamily
            ) {

                return;

            }


            /*
             * Selected text.
             */

            if (
                applyStyleToSelectedText(
                    "font-family",
                    fontFamily
                )
            ) {

                if (
                    typeof window.updateGeneratedCss ===
                    "function"
                ) {

                    window.updateGeneratedCss();

                }


                return;

            }


            /*
             * Whole element.
             */

            /*
             * Whole element fallback.
             */

        const selectedElement =
            window.getSelectedBuilderElement();


        if (!selectedElement) {

            console.warn(
                "No selected element."
            );

            return;

        }


        const target =
            getVisualElementContentTarget(
                selectedElement
            );


        if (!target) {

            return;

        }


        /*
         * FONT SIZE
         */

        if (
            controlId === "htmlFontSize"
        ) {

            if (
                event.target.value
            ) {

                target.style.fontSize =
                    event.target.value;

            } else {

                target.style.removeProperty(
                    "font-size"
                );

            }


            target.dataset.fontSize =
                event.target.value;


            console.log(
                "Font size applied:",
                event.target.value,
                target
            );

        }


        /*
         * FONT FAMILY
         */

        if (
            controlId === "htmlFontFamily"
        ) {

            if (
                event.target.value
            ) {

                target.style.fontFamily =
                    event.target.value;

            } else {

                target.style.removeProperty(
                    "font-family"
                );

            }


            target.dataset.fontFamily =
                event.target.value;


            console.log(
                "Font family applied:",
                event.target.value,
                target
            );

        }


        if (
            typeof window.updateGeneratedCss ===
            "function"
        ) {

            window.updateGeneratedCss();

        }


        if (
            typeof window.refreshGeneratedHtmlCss ===
            "function"
        ) {

            window.refreshGeneratedHtmlCss();

        }

    }
);
    /* =========================================================
   GET CURRENT ELEMENT SAFELY
========================================================= */

window.getActiveHtmlBuilderElement =
function () {

    const element =
        window.selectedHtmlElement;


    if (
        !element ||
        !document.body.contains(element)
    ) {

        console.warn(
            "No active builder element found."
        );

        return null;

    }


    return element;

};

const selectedElement =
    window.getActiveHtmlBuilderElement();
function injectVisualHtmlBuilderStyles() {

    if (
        document.getElementById(
            "visual-html-builder-layout-styles"
        )
    ) {
        return;
    }


    const style =
        document.createElement(
            "style"
        );


    style.id =
        "visual-html-builder-layout-styles";


    style.textContent = `

/* ==========================================
   VISUAL HTML BUILDER LAYOUT
========================================== */


/* MAIN BUILDER */

#visualHtmlCssBuilder {
    width: 100% !important;
    max-width: 100% !important;

    margin: 0 !important;
    padding: 0 !important;

    box-sizing: border-box !important;
}


/* SELECT ELEMENT PANEL */

#htmlElementStylePanel {
    width: calc(100% - 20px) !important;
    max-width: none !important;

    min-height: 0 !important;
    height: auto !important;

    max-height: 120px !important;

    margin: 10px !important;

    padding: 12px 16px !important;

    box-sizing: border-box !important;

    overflow: hidden !important;

    background: #ffffff !important;

    border: 1px solid #d8e0ea !important;

    border-radius: 10px !important;

    box-shadow:
        0 2px 8px rgba(0,0,0,0.05) !important;
}


/* SELECT ELEMENT CONTENT */

#htmlStylePanelContent {
    min-height: 0 !important;

    height: auto !important;

    max-height: 70px !important;

    padding: 0 !important;

    margin: 0 !important;
}


#htmlStylePanelContent h3 {
    margin: 0 0 5px 0 !important;

    font-size: 16px !important;

    line-height: 1.3 !important;

    color: #1e293b !important;
}


#htmlStylePanelContent p {
    margin: 0 !important;

    font-size: 13px !important;

    color: #64748b !important;

    line-height: 1.4 !important;
}


/* BUTTON ACTION PANEL */

.html-button-action-panel {

    display: flex !important;

    align-items: center !important;

    gap: 10px !important;

    flex-wrap: wrap !important;

    margin-top: 8px !important;

    padding-top: 8px !important;

    border-top:
        1px solid #e2e8f0 !important;
}


.html-button-action-panel label {

    font-size: 13px !important;

    font-weight: 600 !important;

    color: #334155 !important;
}


#htmlButtonActionType {

    height: 36px !important;

    min-width: 160px !important;

    padding: 0 10px !important;

    border:
        1px solid #cbd5e1 !important;

    border-radius: 6px !important;
}


#htmlButtonActionValue {

    height: 36px !important;

    min-width: 240px !important;

    flex: 1 !important;

    padding: 0 12px !important;

    border:
        1px solid #cbd5e1 !important;

    border-radius: 6px !important;
}


/* DESIGN PANEL HEADING */

.html-design-panel-heading {

    width: 100% !important;

    max-width: none !important;

    margin: 18px 0 12px 0 !important;

    padding: 14px 18px !important;

    box-sizing: border-box !important;

    border:
        1px solid #dbeafe !important;

    border-radius: 10px !important;

    background:
        linear-gradient(
            135deg,
            #f8fbff,
            #eef6ff
        ) !important;
}


.html-design-panel-heading h2 {

    margin: 0 !important;

    font-size: 21px !important;

    color: #1e293b !important;
}


.html-design-panel-heading p {

    margin: 5px 0 0 0 !important;

    font-size: 13px !important;

    color: #64748b !important;
}


/* WORKSPACE */

.html-builder-workspace {

    display: block !important;

    width: 100% !important;

    max-width: 100% !important;

    margin: 0 !important;

    padding: 0 !important;

    box-sizing: border-box !important;

    grid-template-columns: none !important;
}


/* CANVAS WRAPPER */

.html-builder-canvas-wrapper {

    width: 100% !important;

    max-width: 100% !important;

    margin: 0 !important;

    padding: 0 !important;

    box-sizing: border-box !important;
}


/* ACTUAL DESIGN PANEL */

#htmlDesignCanvas {

    display: block !important;

    width: 100% !important;

    max-width: 100% !important;

    min-width: 100% !important;

    min-height: 500px !important;

    height: auto !important;

    margin: 0 !important;

    padding: 25px !important;

    box-sizing: border-box !important;

    background: #ffffff !important;

    border:
        1px dashed #b8c6d8 !important;

    border-radius: 12px !important;

    overflow: visible !important;
}


/* BOTTOM ACTION PANEL */

.html-builder-bottom-actions {

    display: flex !important;

    align-items: center !important;

    justify-content: flex-end !important;

    gap: 15px !important;

    width: 100% !important;

    margin: 18px 0 20px 0 !important;

    padding: 15px 20px !important;

    box-sizing: border-box !important;

    background: #f8fafc !important;

    border:
        1px solid #dbe2ea !important;

    border-radius: 12px !important;
}


/* PREVIEW BUTTON */

#previewHtmlDesignBtn {

    min-width: 180px !important;

    min-height: 48px !important;

    padding: 12px 25px !important;

    border: none !important;

    border-radius: 9px !important;

    background:
        linear-gradient(
            135deg,
            #475569,
            #334155
        ) !important;

    color: white !important;

    font-size: 15px !important;

    font-weight: 600 !important;

    cursor: pointer !important;

    box-shadow:
        0 5px 12px rgba(51,65,85,0.22) !important;
}


/* DOWNLOAD BUTTON */

#downloadVisualHtmlBtn {

    min-width: 240px !important;

    min-height: 48px !important;

    padding: 12px 28px !important;

    border: none !important;

    border-radius: 9px !important;

    background:
        linear-gradient(
            135deg,
            #2563eb,
            #1d4ed8
        ) !important;

    color: white !important;

    font-size: 15px !important;

    font-weight: 600 !important;

    cursor: pointer !important;

    box-shadow:
        0 5px 14px rgba(37,99,235,0.25) !important;
}


/* HOVER */

#previewHtmlDesignBtn:hover,
#downloadVisualHtmlBtn:hover {

    transform:
        translateY(-2px) !important;

    filter:
        brightness(1.05) !important;
}


/* MOBILE */

@media (max-width: 768px) {

    .html-builder-bottom-actions {

        flex-direction: column !important;

    }


    #previewHtmlDesignBtn,
    #downloadVisualHtmlBtn {

        width: 100% !important;

    }

}

/* =========================================
   HTML VISUAL BUILDER - COMMON PAGE ALIGNMENT
========================================= */

#htmlVisualBuilder,
.visual-html-css-builder,
.html-visual-builder,
#visualHtmlCssBuilder,
[data-generator="html"] {

    margin-left: 25px !important;
    margin-right: 25px !important;

    width: auto !important;

    box-sizing: border-box !important;

}


/* =========================================
   HTML BUILDER INTERNAL SECTIONS
========================================= */

#htmlElementStylePanel,
.html-design-panel-heading,
.html-builder-workspace,
.html-builder-bottom-actions {

    width: 100% !important;

    box-sizing: border-box !important;

}


/* =========================================
   DESIGN PANEL
========================================= */

.html-design-panel-heading {

    margin-top: 18px !important;
    margin-bottom: 12px !important;

    padding: 0 !important;

}


/* =========================================
   CANVAS WRAPPER
========================================= */

.html-builder-workspace {

    margin: 0 !important;

    padding: 0 !important;

}


/* =========================================
   DESIGN CANVAS
========================================= */

.html-builder-canvas-wrapper {

    width: 100% !important;

    box-sizing: border-box !important;

}


.html-design-canvas {

    width: 100% !important;

    box-sizing: border-box !important;

}


/* =========================================
   BOTTOM ACTION SECTION
========================================= */

.html-builder-bottom-actions {

    margin-top: 18px !important;

    margin-bottom: 24px !important;

    padding: 0 !important;

}

/* =====================================
   SELECT PANEL + ACTION BUTTONS ROW
===================================== */

#visualHtmlCssBuilder
.html-builder-control-row {

    width: 100%;

    display: flex;

    align-items: stretch;

    gap: 20px;

    margin: 20px 0 24px;

}


/* =====================================
   LEFT SELECT ELEMENT PANEL
===================================== */

#visualHtmlCssBuilder
.html-element-style-panel {

    flex: 1 1 65%;

    min-width: 0;

    min-height: 180px;

    padding: 18px 20px;

    border: 1px solid #dbe3ef;

    border-radius: 14px;

    background: #ffffff;

    box-sizing: border-box;

    box-shadow:
        0 6px 20px
        rgba(15, 23, 42, 0.06);

}


#visualHtmlCssBuilder
.html-style-panel-empty {

    min-height: 110px;

    display: flex;

    flex-direction: column;

    justify-content: center;

}


#visualHtmlCssBuilder
.html-style-panel-empty h3 {

    margin: 0 0 8px;

    font-size: 18px;

    color: #1e293b;

}


#visualHtmlCssBuilder
.html-style-panel-empty p {

    margin: 0;

    color: #64748b;

    line-height: 1.5;

}


/* =====================================
   BUTTON ACTION PANEL
===================================== */

#visualHtmlCssBuilder
.html-button-action-panel {

    margin-top: 12px;

    display: flex;

    gap: 10px;

    align-items: center;

    flex-wrap: wrap;

}


#visualHtmlCssBuilder
.html-button-action-panel label {

    font-size: 13px;

    font-weight: 600;

    color: #334155;

}


#visualHtmlCssBuilder
.html-button-action-panel select,

#visualHtmlCssBuilder
.html-button-action-panel input {

    min-height: 38px;

    padding: 8px 12px;

    border: 1px solid #cbd5e1;

    border-radius: 8px;

    box-sizing: border-box;

}


/* =====================================
   RIGHT PREVIEW / DOWNLOAD
===================================== */

#visualHtmlCssBuilder
.html-builder-bottom-actions {

    flex: 0 0 280px;

    display: flex;

    flex-direction: column;

    justify-content: center;

    gap: 14px;

    padding: 18px;

    border-radius: 14px;

    background:
        linear-gradient(
            135deg,
            #f8fafc,
            #eef4ff
        );

    border: 1px solid #dbeafe;

    box-sizing: border-box;

}


#visualHtmlCssBuilder
.html-builder-bottom-actions button {

    width: 100%;

    min-height: 55px;

    border: none;

    border-radius: 12px;

    font-size: 15px;

    font-weight: 600;

    cursor: pointer;

    transition:
        transform 0.2s ease,
        box-shadow 0.2s ease;

}


#visualHtmlCssBuilder
#previewHtmlDesignBtn {

    background:
        linear-gradient(
            135deg,
            #2563eb,
            #1d4ed8
        );

    color: white;

}


#visualHtmlCssBuilder
#downloadVisualHtmlBtn {

    background:
        linear-gradient(
            135deg,
            #16a34a,
            #15803d
        );

    color: white;

}


#visualHtmlCssBuilder
.html-builder-bottom-actions button:hover {

    transform:
        translateY(-2px);

    box-shadow:
        0 8px 20px
        rgba(15, 23, 42, 0.15);

}


/* =====================================
   MOBILE
===================================== */

@media (
    max-width: 850px
) {

    #visualHtmlCssBuilder
    .html-builder-control-row {

        flex-direction: column;

    }


    #visualHtmlCssBuilder
    .html-builder-bottom-actions {

        flex: auto;

        flex-direction: row;

    }


    #visualHtmlCssBuilder
    .html-builder-bottom-actions button {

        flex: 1;

    }

}

#htmlElementStylePanel {

    min-height:
        240px !important;

    height:
        auto !important;

    max-height:
        none !important;

    overflow:
        visible !important;

}


#htmlStylePanelContent {

    min-height:
        150px !important;

    height:
        auto !important;

    max-height:
        none !important;

    overflow-y:
        auto !important;

    padding:
        16px !important;

}

#htmlElementStylePanel {

    max-height:
        420px !important;

    overflow-y:
        auto !important;

}

#htmlElementStylePanel {

    min-height:
        260px !important;

    max-height:
        500px !important;

    overflow-y:
        auto !important;

}

/* =========================================
   SELECTED ELEMENT PANEL
========================================= */

#htmlElementStylePanel.html-element-style-panel {
    width: 100% !important;
    min-height: 220px !important;
    max-height: 420px !important;

    height: auto !important;

    overflow-y: auto !important;
    overflow-x: hidden !important;

    box-sizing: border-box !important;

    padding: 18px 20px !important;

    border: 1px solid #d5ddea !important;

    border-radius: 12px !important;

    background: #ffffff !important;

    box-shadow:
        0 4px 16px rgba(0,0,0,0.06) !important;
}


/* Dynamic selected element content */

#htmlStylePanelContent {
    width: 100% !important;

    min-height: 120px !important;

    height: auto !important;

    max-height: none !important;

    overflow: visible !important;

    box-sizing: border-box !important;
}


/* Empty state */

#htmlStylePanelContent.html-style-panel-empty {
    min-height: 140px !important;

    display: flex !important;

    flex-direction: column !important;

    justify-content: center !important;
}


/* Heading */

#htmlStylePanelContent h3 {
    margin: 0 0 10px 0 !important;

    font-size: 18px !important;

    font-weight: 700 !important;
}


/* Paragraph */

#htmlStylePanelContent p {
    margin: 0 !important;

    line-height: 1.6 !important;

    color: #5f6b7a !important;
}

/* =========================================
   SELECTED ELEMENT AREA
========================================= */

.html-builder-control-row {

    width: 100% !important;

    display: flex !important;

    align-items: stretch !important;

    gap: 15px !important;

    margin-top: 14px !important;

    box-sizing: border-box !important;

}

#htmlElementStylePanel {

    width: 100% !important;

    min-height: 180px !important;

    height: 260px !important;

    max-height: 340px !important;

    overflow-y: auto !important;

    overflow-x: hidden !important;

    padding: 16px !important;

    box-sizing: border-box !important;

    border: 1px solid #d7dee8 !important;

    border-radius: 10px !important;

    background: #ffffff !important;

}

#htmlStylePanelContent {

    width: 100% !important;

    min-height: 100px !important;

    height: auto !important;

    overflow: visible !important;

    padding-bottom: 20px !important;

}

/* =========================================
   COMPACT VISUAL HTML BUILDER TOOLBAR
========================================= */

.html-builder-toolbar {

    width: 100% !important;

    display: flex !important;

    flex-wrap: wrap !important;

    align-items: stretch !important;

    justify-content: flex-start !important;

    gap: 0 !important;

    padding: 10px !important;

    margin: 0 !important;

    box-sizing: border-box !important;

    background:
        linear-gradient(
            180deg,
            #ffffff,
            #f7f9fc
        ) !important;

    border: 1px solid #d7dee8 !important;

    border-radius: 10px !important;

}

.html-builder-toolbar
.html-toolbar-category {

    position: relative !important;

    display: flex !important;

    flex-wrap: wrap !important;

    align-content: flex-start !important;

    align-items: center !important;

    gap: 5px !important;

    padding: 8px 12px !important;

    margin: 0 !important;

    min-width: auto !important;

    flex: 0 0 auto !important;

    box-sizing: border-box !important;

    border-right:
        1px solid #cfd8e3 !important;

}
        .html-builder-toolbar
.html-toolbar-category:last-child {

    border-right: none !important;

}

.html-builder-toolbar
.html-toolbar-category h4 {

    width: 100% !important;

    margin: 0 0 5px 0 !important;

    padding: 0 !important;

    font-size: 11px !important;

    font-weight: 700 !important;

    color: #334155 !important;

    letter-spacing: 0.4px !important;

    text-transform: uppercase !important;

}

.html-builder-toolbar
.html-toolbar-category button {

    height: 28px !important;

    padding: 4px 9px !important;

    margin: 0 !important;

    border: 1px solid #cbd5e1 !important;

    border-radius: 6px !important;

    background: #ffffff !important;

    color: #334155 !important;

    font-size: 11px !important;

    line-height: 1 !important;

    white-space: nowrap !important;

    cursor: pointer !important;

    transition:
        0.2s ease !important;

}


.html-builder-toolbar
.html-toolbar-category button:hover {

    background: #2563eb !important;

    color: #ffffff !important;

    border-color: #2563eb !important;

}
    .html-builder-toolbar
.html-animation-panel select {

    width: 115px !important;

    height: 29px !important;

    padding: 3px 6px !important;

    border: 1px solid #cbd5e1 !important;

    border-radius: 6px !important;

    background: #ffffff !important;

    color: #334155 !important;

    font-size: 11px !important;

}
`;


    document.head.appendChild(
        style
    );

}

function injectVisualHtmlBuilderAnimationStyles() {

    let style =
        document.getElementById(
            "visual-html-builder-animation-styles"
        );


    if (!style) {

        style =
            document.createElement(
                "style"
            );


        style.id =
            "visual-html-builder-animation-styles";


        document.head.appendChild(
            style
        );

    }


    style.textContent = `

        @keyframes htmlFadeIn {

            0% {
                opacity: 0;
            }

            100% {
                opacity: 1;
            }

        }


        @keyframes htmlSlideLeft {

            0% {
                opacity: 0;
                transform: translateX(-100px);
            }

            100% {
                opacity: 1;
                transform: translateX(0);
            }

        }


        @keyframes htmlSlideRight {

            0% {
                opacity: 0;
                transform: translateX(100px);
            }

            100% {
                opacity: 1;
                transform: translateX(0);
            }

        }


        @keyframes htmlSlideUp {

            0% {
                opacity: 0;
                transform: translateY(80px);
            }

            100% {
                opacity: 1;
                transform: translateY(0);
            }

        }


        @keyframes htmlSlideDown {

            0% {
                opacity: 0;
                transform: translateY(-80px);
            }

            100% {
                opacity: 1;
                transform: translateY(0);
            }

        }


        @keyframes htmlZoomIn {

            0% {
                opacity: 0;
                transform: scale(0.2);
            }

            60% {
                opacity: 1;
                transform: scale(1.15);
            }

            100% {
                opacity: 1;
                transform: scale(1);
            }

        }


        @keyframes htmlPulse {

            0% {
                transform: scale(1);
            }

            50% {
                transform: scale(1.12);
            }

            100% {
                transform: scale(1);
            }

        }


        @keyframes htmlBounce {

            0% {
                transform: translateY(0);
            }

            20% {
                transform: translateY(-40px);
            }

            40% {
                transform: translateY(0);
            }

            60% {
                transform: translateY(-20px);
            }

            80% {
                transform: translateY(0);
            }

            100% {
                transform: translateY(0);
            }

        }

    `;


    console.log(
        "Animation stylesheet injected:",
        style
    );


    console.log(
        "Animation CSS content:",
        style.textContent
    );

}

// function injectVisualHtmlBuilderAnimationStyles() {

//     let style =
//         document.getElementById(
//             "visual-html-builder-animation-styles"
//         );


//     if (style) {

//         return;

//     }


//     style =
//         document.createElement(
//             "style"
//         );


//     style.id =
//         "visual-html-builder-animation-styles";


//     style.textContent = `

//         @keyframes htmlFadeIn {

//             0% {

//                 opacity: 0;

//             }

//             100% {

//                 opacity: 1;

//             }

//         }


//         @keyframes htmlSlideLeft {

//             0% {

//                 opacity: 0;

//                 transform:
//                     translateX(-100px);

//             }

//             100% {

//                 opacity: 1;

//                 transform:
//                     translateX(0);

//             }

//         }


//         @keyframes htmlSlideRight {

//             0% {

//                 opacity: 0;

//                 transform:
//                     translateX(100px);

//             }

//             100% {

//                 opacity: 1;

//                 transform:
//                     translateX(0);

//             }

//         }


//         @keyframes htmlSlideUp {

//             0% {

//                 opacity: 0;

//                 transform:
//                     translateY(80px);

//             }

//             100% {

//                 opacity: 1;

//                 transform:
//                     translateY(0);

//             }

//         }


//         @keyframes htmlSlideDown {

//             0% {

//                 opacity: 0;

//                 transform:
//                     translateY(-80px);

//             }

//             100% {

//                 opacity: 1;

//                 transform:
//                     translateY(0);

//             }

//         }


//         @keyframes htmlZoomIn {

//             0% {

//                 opacity: 0;

//                 transform:
//                     scale(0.3);

//             }

//             70% {

//                 opacity: 1;

//                 transform:
//                     scale(1.08);

//             }

//             100% {

//                 opacity: 1;

//                 transform:
//                     scale(1);

//             }

//         }


//         @keyframes htmlPulse {

//             0% {

//                 transform:
//                     scale(1);

//             }

//             50% {

//                 transform:
//                     scale(1.12);

//             }

//             100% {

//                 transform:
//                     scale(1);

//             }

//         }


//         @keyframes htmlBounce {

//             0% {

//                 transform:
//                     translateY(0);

//             }

//             20% {

//                 transform:
//                     translateY(-35px);

//             }

//             40% {

//                 transform:
//                     translateY(0);

//             }

//             60% {

//                 transform:
//                     translateY(-18px);

//             }

//             80% {

//                 transform:
//                     translateY(0);

//             }

//             100% {

//                 transform:
//                     translateY(0);

//             }

//         }


//         .fade-in {

//             animation:
//                 htmlFadeIn
//                 1.5s
//                 ease
//                 forwards;

//         }


//         .slide-left {

//             animation:
//                 htmlSlideLeft
//                 1.2s
//                 ease
//                 forwards;

//         }


//         .slide-right {

//             animation:
//                 htmlSlideRight
//                 1.2s
//                 ease
//                 forwards;

//         }


//         .slide-up {

//             animation:
//                 htmlSlideUp
//                 1.2s
//                 ease
//                 forwards;

//         }


//         .slide-down {

//             animation:
//                 htmlSlideDown
//                 1.2s
//                 ease
//                 forwards;

//         }


//         .zoom-in {

//             animation:
//                 htmlZoomIn
//                 1.2s
//                 ease
//                 forwards;

//         }


//         .pulse {

//             animation:
//                 htmlPulse
//                 1.5s
//                 ease-in-out;

//         }


//         .bounce {

//             animation:
//                 htmlBounce
//                 1.5s
//                 ease;

//         }

//     `;


//     document.head.appendChild(
//         style
//     );

// }
// function injectVisualHtmlBuilderAnimationStyles() {

//     // if (
//     //     document.getElementById(
//     //         "htmlBuilderAnimationStyles"
//     //     )
//     // ) {

//     //     return;

//     // }

//   if (
//         document.getElementById(
//             "htmlElementAnimation"
//         )
//     ) {

//         return;

//     }
//     const style =
//         document.createElement(
//             "style"
//         );


//     // style.id =
//     //     "htmlBuilderAnimationStyles";

//          style.id =
//         "htmlElementAnimation";

//     style.textContent = `


//         /* =====================================
//            FADE IN
//         ===================================== */

//         .fade-in {

//             animation:
//                 htmlFadeIn
//                 0.8s
//                 ease
//                 forwards;

//         }


//         @keyframes htmlFadeIn {

//             from {

//                 opacity: 0;

//             }

//             to {

//                 opacity: 1;

//             }

//         }



//         /* =====================================
//            SLIDE LEFT
//         ===================================== */

//         .slide-left {

//             animation:
//                 htmlSlideLeft
//                 0.6s
//                 ease
//                 forwards;

//         }


//         @keyframes htmlSlideLeft {

//             from {

//                 opacity: 0;

//                 transform:
//                     translateX(-60px);

//             }

//             to {

//                 opacity: 1;

//                 transform:
//                     translateX(0);

//             }

//         }



//         /* =====================================
//            SLIDE RIGHT
//         ===================================== */

//         .slide-right {

//             animation:
//                 htmlSlideRight
//                 0.6s
//                 ease
//                 forwards;

//         }


//         @keyframes htmlSlideRight {

//             from {

//                 opacity: 0;

//                 transform:
//                     translateX(60px);

//             }

//             to {

//                 opacity: 1;

//                 transform:
//                     translateX(0);

//             }

//         }



//         /* =====================================
//            SLIDE UP
//         ===================================== */

//         .slide-up {

//             animation:
//                 htmlSlideUp
//                 0.6s
//                 ease
//                 forwards;

//         }


//         @keyframes htmlSlideUp {

//             from {

//                 opacity: 0;

//                 transform:
//                     translateY(50px);

//             }

//             to {

//                 opacity: 1;

//                 transform:
//                     translateY(0);

//             }

//         }



//         /* =====================================
//            SLIDE DOWN
//         ===================================== */

//         .slide-down {

//             animation:
//                 htmlSlideDown
//                 0.6s
//                 ease
//                 forwards;

//         }


//         @keyframes htmlSlideDown {

//             from {

//                 opacity: 0;

//                 transform:
//                     translateY(-50px);

//             }

//             to {

//                 opacity: 1;

//                 transform:
//                     translateY(0);

//             }

//         }



//         /* =====================================
//            ZOOM IN
//         ===================================== */

//         .zoom-in {

//             animation:
//                 htmlZoomIn
//                 0.5s
//                 ease
//                 forwards;

//         }


//         @keyframes htmlZoomIn {

//             from {

//                 opacity: 0;

//                 transform:
//                     scale(0.6);

//             }

//             to {

//                 opacity: 1;

//                 transform:
//                     scale(1);

//             }

//         }



//         /* =====================================
//            PULSE
//         ===================================== */

//         .pulse {

//             animation:
//                 htmlPulse
//                 1.2s
//                 ease-in-out
//                 infinite;

//         }


//         @keyframes htmlPulse {

//             0% {

//                 transform:
//                     scale(1);

//             }

//             50% {

//                 transform:
//                     scale(1.05);

//             }

//             100% {

//                 transform:
//                     scale(1);

//             }

//         }



//         /* =====================================
//            BOUNCE
//         ===================================== */

//         .bounce {

//             animation:
//                 htmlBounce
//                 1s
//                 ease
//                 infinite;

//         }


//         @keyframes htmlBounce {

//             0%,
//             100% {

//                 transform:
//                     translateY(0);

//             }

//             50% {

//                 transform:
//                     translateY(-15px);

//             }

//         }


//     `;


//     document.head.appendChild(
//         style
//     );

// }

// document.addEventListener(
//     "change",
//     function (event) {

//         if (
//             event.target.id ===
//             "htmlElementAnimation"
//         ) {

//             console.log(
//                 "Animation control changed"
//             );


//             console.log(
//                 "Current selected element:",
//                 window.selectedHtmlElement
//             );

//         }

//     }
// );