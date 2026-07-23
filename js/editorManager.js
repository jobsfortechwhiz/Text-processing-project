"use strict";

let inputEditor;
let referenceEditor;
let outputEditor;
const EditorManager = {

    getInput() {
        return inputEditor.getValue();
    },

    getReference() {
        return referenceEditor.getValue();
    },

    getOutput() {
        return outputEditor.getValue();
    },

    setInput(text) {
        inputEditor.setValue(text);
    },

    setReference(text) {
        referenceEditor.setValue(text);
    },

    setOutput(text) {
        outputEditor.setValue(text);
    }

};

function inputText(){

    return inputEditor.getValue();

}

function referenceText(){

    return referenceEditor.getValue();

}

function outputText(){

    return outputEditor.getValue();

}
const EditorManager = {

    init() {

        require(["vs/editor/editor.main"], () => {

            inputEditor = this.createEditor(
                "inputEditor",
                "Input Text"
            );

            referenceEditor = this.createEditor(
                "referenceEditor",
                "Reference Text"
            );

            outputEditor = this.createEditor(
                "outputEditor",
                ""
            );

            this.bindEvents();

            App.init();

        });

    },

    createEditor(id,value){

        return monaco.editor.create(

            document.getElementById(id),

            {

                value:value,

                language:"plaintext",

                theme:"vs-dark",

                automaticLayout:true,

                fontSize:15,

                wordWrap:"on",

                roundedSelection:true,

                scrollBeyondLastLine:false,

                minimap:{
                    enabled:true
                }

            }

        );

    },

    bindEvents(){

        inputEditor.onDidChangeModelContent(()=>{

            App.updateStatistics();

            App.autoSave();

        });

    }

};

window.addEventListener(

"load",

()=>EditorManager.init()

);