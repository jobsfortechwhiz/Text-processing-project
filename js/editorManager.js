"use strict";

/*=============================================================
 TextToolkit Pro
 Module : editorManager.js
 Version : 2.0
=============================================================*/

window.TTP = window.TTP || {};

TTP.Editor = (() => {

    let inputEditor = null;
    let outputEditor = null;
    let referenceEditor = null;

    const config = {

        theme: "vs-dark",

        language: "plaintext",

        fontSize: 15,

        wordWrap: "on",

        automaticLayout: true,

        minimap: {

            enabled: true

        },

        roundedSelection: true,

        smoothScrolling: true,

        scrollBeyondLastLine: false,

        mouseWheelZoom: true,

        cursorBlinking: "smooth",

        cursorSmoothCaretAnimation: "on",

        tabSize: 4,

        insertSpaces: true,

        renderWhitespace: "selection",

        renderControlCharacters: false

    };

    //-------------------------------------------------------

    function createEditor(container) {

        return monaco.editor.create(

            container,

            {

                value: "",

                language: config.language,

                theme: config.theme,

                fontSize: config.fontSize,

                wordWrap: config.wordWrap,

                automaticLayout: config.automaticLayout,

                minimap: config.minimap,

                roundedSelection: config.roundedSelection,

                smoothScrolling: config.smoothScrolling,

                scrollBeyondLastLine: config.scrollBeyondLastLine,

                mouseWheelZoom: config.mouseWheelZoom,

                cursorBlinking: config.cursorBlinking,

                cursorSmoothCaretAnimation:
                    config.cursorSmoothCaretAnimation,

                tabSize: config.tabSize,

                insertSpaces: config.insertSpaces,

                renderWhitespace:
                    config.renderWhitespace,

                renderControlCharacters:
                    config.renderControlCharacters

            }

        );

    }

    //-------------------------------------------------------

    function init() {

        inputEditor = createEditor(

            document.getElementById("inputEditor")

        );

        outputEditor = createEditor(

            document.getElementById("outputEditor")

        );

        const ref = document.getElementById("referenceEditor");

        if (ref) {

            referenceEditor = createEditor(ref);

        }

        registerEvents();

    }

    //-------------------------------------------------------

    function registerEvents() {

        inputEditor.onDidChangeModelContent(() => {

            if (TTP.Storage) {

                TTP.Storage.autoSave();

            }

            if (TTP.Statistics) {

                TTP.Statistics.update();

            }

        });

    }

    //-------------------------------------------------------

    function getInput() {

        return inputEditor.getValue();

    }

    //-------------------------------------------------------

    function setInput(text) {

        inputEditor.setValue(text || "");

    }

    //-------------------------------------------------------

    function getOutput() {

        return outputEditor.getValue();

    }

    //-------------------------------------------------------

    function setOutput(text) {

        outputEditor.setValue(text || "");

    }
    //-------------------------------------------------------
    // Reference Editor
    //-------------------------------------------------------

    function getReference() {

        if (!referenceEditor) return "";

        return referenceEditor.getValue();

    }

    //-------------------------------------------------------

    function setReference(text) {

        if (!referenceEditor) return;

        referenceEditor.setValue(text || "");

    }

    //-------------------------------------------------------
    // Append Output
    //-------------------------------------------------------

    function appendOutput(text) {

        outputEditor.setValue(

            outputEditor.getValue() + text

        );

    }

    //-------------------------------------------------------
    // Clear Editors
    //-------------------------------------------------------

    function clearInput() {

        inputEditor.setValue("");

    }

    //-------------------------------------------------------

    function clearOutput() {

        outputEditor.setValue("");

    }

    //-------------------------------------------------------

    function clearReference() {

        if(referenceEditor){

            referenceEditor.setValue("");

        }

    }

    //-------------------------------------------------------

    function clearAll() {

        clearInput();

        clearOutput();

        clearReference();

    }

    //-------------------------------------------------------
    // Copy
    //-------------------------------------------------------

    function copyInputToOutput() {

        setOutput(

            getInput()

        );

    }

    //-------------------------------------------------------

    function copyOutputToInput() {

        setInput(

            getOutput()

        );

    }

    //-------------------------------------------------------

    function swapEditors() {

        const temp = getInput();

        setInput(

            getOutput()

        );

        setOutput(temp);

    }

    //-------------------------------------------------------
    // Focus
    //-------------------------------------------------------

    function focusInput() {

        inputEditor.focus();

    }

    //-------------------------------------------------------

    function focusOutput() {

        outputEditor.focus();

    }

    //-------------------------------------------------------

    function focusReference() {

        if(referenceEditor){

            referenceEditor.focus();

        }

    }

    //-------------------------------------------------------
    // Undo / Redo
    //-------------------------------------------------------

    function undoInput() {

        inputEditor.trigger(

            "keyboard",

            "undo",

            null

        );

    }

    //-------------------------------------------------------

    function redoInput() {

        inputEditor.trigger(

            "keyboard",

            "redo",

            null

        );

    }

    //-------------------------------------------------------
    // Themes
    //-------------------------------------------------------

    function setTheme(theme) {

        config.theme = theme;

        monaco.editor.setTheme(theme);

    }

    //-------------------------------------------------------

    function getTheme() {

        return config.theme;

    }

    //-------------------------------------------------------
    // Language
    //-------------------------------------------------------

    function setLanguage(language) {

        config.language = language;

        monaco.editor.setModelLanguage(

            inputEditor.getModel(),

            language

        );

        monaco.editor.setModelLanguage(

            outputEditor.getModel(),

            language

        );

        if(referenceEditor){

            monaco.editor.setModelLanguage(

                referenceEditor.getModel(),

                language

            );

        }

    }

    //-------------------------------------------------------

    function getLanguage() {

        return config.language;

    }

    //-------------------------------------------------------
    // Font Size
    //-------------------------------------------------------

    function increaseFont() {

        config.fontSize++;

        updateOptions();

    }

    //-------------------------------------------------------

    function decreaseFont() {

        if(config.fontSize>8){

            config.fontSize--;

        }

        updateOptions();

    }

    //-------------------------------------------------------

    function updateOptions() {

        inputEditor.updateOptions({

            fontSize:config.fontSize

        });

        outputEditor.updateOptions({

            fontSize:config.fontSize

        });

        if(referenceEditor){

            referenceEditor.updateOptions({

                fontSize:config.fontSize

            });

        }

    }

        //-------------------------------------------------------
    // Layout
    //-------------------------------------------------------

    function layout() {

        if (inputEditor) {

            inputEditor.layout();

        }

        if (outputEditor) {

            outputEditor.layout();

        }

        if (referenceEditor) {

            referenceEditor.layout();

        }

    }

    //-------------------------------------------------------
    // Refresh
    //-------------------------------------------------------

    function refresh() {

        layout();

    }

    //-------------------------------------------------------
    // Fullscreen
    //-------------------------------------------------------

    function toggleFullscreen() {

        const elem = document.documentElement;

        if (!document.fullscreenElement) {

            elem.requestFullscreen();

        } else {

            document.exitFullscreen();

        }

    }

    //-------------------------------------------------------
    // Get Editors
    //-------------------------------------------------------

    function getInputEditor() {

        return inputEditor;

    }

    //-------------------------------------------------------

    function getOutputEditor() {

        return outputEditor;

    }

    //-------------------------------------------------------

    function getReferenceEditor() {

        return referenceEditor;

    }

    //-------------------------------------------------------
    // Dispose
    //-------------------------------------------------------

    function dispose() {

        if (inputEditor) {

            inputEditor.dispose();

        }

        if (outputEditor) {

            outputEditor.dispose();

        }

        if (referenceEditor) {

            referenceEditor.dispose();

        }

    }

    //-------------------------------------------------------
    // Window Resize
    //-------------------------------------------------------

    window.addEventListener("resize", () => {

        layout();

    });

    //-------------------------------------------------------
    // Public API
    //-------------------------------------------------------

    return {

        init,

        refresh,

        layout,

        dispose,

        toggleFullscreen,

        getInput,

        setInput,

        getOutput,

        setOutput,

        getReference,

        setReference,

        appendOutput,

        clearInput,

        clearOutput,

        clearReference,

        clearAll,

        copyInputToOutput,

        copyOutputToInput,

        swapEditors,

        focusInput,

        focusOutput,

        focusReference,

        undoInput,

        redoInput,

        increaseFont,

        decreaseFont,

        updateOptions,

        setTheme,

        getTheme,

        setLanguage,

        getLanguage,

        getInputEditor,

        getOutputEditor,

        getReferenceEditor

    };

})();
