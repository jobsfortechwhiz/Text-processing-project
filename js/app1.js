/*=========================================
 Text Toolkit Pro
 app.js
 Version : 1.0
=========================================*/

"use strict";

/*-----------------------------------------
 Shortcuts
-----------------------------------------*/

const $ = id => document.getElementById(id);

//const input = $("inputText");
//const reference = $("referenceText");
//const output = $("outputText");



const words = $("words");
const chars = $("chars");
const lines = $("lines");
const paras = $("paras");
const cursor = $("cursor");
const blob=new Blob(

[outputEditor.getValue()],

{

type:"text/plain"

}

);

/*-----------------------------------------
 Application
-----------------------------------------*/

const App = {

    init() {

        this.restore();
this.shortcuts();
      //  this.bindEditor(input);
        //this.bindEditor(reference);
        //this.bindEditor(output);

        this.bindToolbar();
          this.restore();
        this.bindTheme();
this.dragDrop(); this.autoSave();
        this.updateStatistics();
        this.toast("Text Toolkit Pro Started");

        console.log("Text Toolkit Pro Started");

    },

   updateStatistics(){

const text=inputEditor.getValue();
//const text = EditorManager.getInput();

//EditorManager.setOutput(result);

chars.textContent=text.length;

const word=text.trim()===""

?[]

:text.trim().split(/\s+/);

words.textContent=word.length;

lines.textContent=

text===""?0:

text.split("\n").length;

paras.textContent=

text===""?0:

text.split(/\n\s*\n/).length;

},

    updateCursor(editor){

        const pos = editor.selectionStart;

        const before = editor.value.substring(0,pos);

        const line = before.split("\n").length;

        const col = before.length-before.lastIndexOf("\n");

        cursor.textContent =
            "Ln "+line+
            " Col "+col;

    },

    autoSave(){

        localStorage.setItem(
            "ttp_input",
            inputEditor.getValue()
        );

        localStorage.setItem(
            "ttp_reference",
            referenceEditor.getValue()
        );

        localStorage.setItem(
            "ttp_output",
            output.value
        );

    },

 restore(){

    inputEditor.setValue(

        localStorage.getItem("ttp_input") || ""

    );

    referenceEditor.setValue(

        localStorage.getItem("ttp_reference") || ""

    );

    outputEditor.setValue(

        localStorage.getItem("ttp_output") || ""

    );

},

    bindTheme(){

        const btn = $("themeBtn");

        let dark = true;

        btn.onclick=()=>{

            dark=!dark;

            if(dark){

                document.body.classList.remove("light");

                btn.innerHTML=
                '<i class="fa-solid fa-moon"></i>';

            }
            else{

                document.body.classList.add("light");

                btn.innerHTML=
                '<i class="fa-solid fa-sun"></i>';

            }

        };

    },

    bindToolbar(){

    // ---------- OPEN ----------

    const openBtn=document.getElementById("openBtn");
    const fileInput=document.getElementById("fileInput");

    openBtn.onclick=()=>fileInput.click();

    fileInput.onchange=(e)=>{

        const file=e.target.files[0];

        if(!file) return;

         this.openFile(file);

        const reader=new FileReader();

        reader.onload=()=>{

           inputEditor.setValue(reader.result);   //drag and drop
            this.updateStatistics();

            this.autoSave();

            this.toast("Opened : "+file.name);

        };

        reader.readAsText(file);

    };


    // ---------- COPY ----------

    document.getElementById("copyBtn").onclick=()=>{

        navigator.clipboard.writeText(inputEditor.getValue());

        this.toast("Copied");

    };


    // ---------- CUT ----------

    document.getElementById("cutBtn").onclick=()=>{

        navigator.clipboard.writeText(inputEditor.getValue());

        inputEditor.getValue()="";

        this.updateStatistics();

        this.toast("Cut");

    };


    // ---------- PASTE ----------

    document.getElementById("pasteBtn").onclick=async()=>{

        const txt=await navigator.clipboard.readText();

        const txt = await navigator.clipboard.readText();

inputEditor.executeEdits("", [
    {
        range: inputEditor.getSelection(),
        text: txt
    }
]);

        this.updateStatistics();

        this.toast("Pasted");

    };


    // ---------- DOWNLOAD ----------

    document.getElementById("downloadBtn").onclick=()=>{

        const blob=new Blob(

           [outputEditor.getValue()],

            {type:"text/plain"}

        );

        const a=document.createElement("a");

        a.href=URL.createObjectURL(blob);

        a.download="output.txt";

        a.click();

        URL.revokeObjectURL(a.href);

        this.toast("Downloaded");

    };


    // ---------- SAVE ----------

    document.getElementById("saveBtn").onclick=()=>{

        localStorage.setItem("ttp_input",inputEditor.getValue());

        localStorage.setItem("ttp_reference",referenceEditor.getValue());

        localStorage.setItem("ttp_output",output.value);

        this.toast("Saved");

    };

},toast(message){

    let t=document.getElementById("toast");

    if(!t){

        t=document.createElement("div");

        t.id="toast";

        document.body.appendChild(t);

    }

    t.textContent=message;

    t.classList.add("show");

    setTimeout(()=>{

        t.classList.remove("show");

    },2200);

},
dragDrop(){

document.addEventListener("dragover",(e)=>{

e.preventDefault();

});

document.addEventListener("drop",(e)=>{

e.preventDefault();

const file=e.dataTransfer.files[0];

if(!file) return;

const reader=new FileReader();

reader.onload=()=>{

inputEditor.setValue(reader.result);

this.updateStatistics();

this.toast(file.name+" loaded");

};

reader.readAsText(file);

});

},
shortcuts(){

document.addEventListener("keydown",(e)=>{

if(e.ctrlKey && e.key==="s"){

e.preventDefault();

document.getElementById("saveBtn").click();

}

if(e.ctrlKey && e.key==="o"){

e.preventDefault();

document.getElementById("openBtn").click();

}

if(e.ctrlKey && e.key==="d"){

e.preventDefault();

document.getElementById("downloadBtn").click();

}

});

}


};
/*
window.onload=()=>{

    App.init();

};
*/

function setLanguage(filename){

const ext=

filename.split(".").pop().toLowerCase();

const map={

js:"javascript",

java:"java",

php:"php",

json:"json",

sql:"sql",

xml:"xml",

html:"html",

css:"css",

py:"python",

cpp:"cpp",

c:"c",

cs:"csharp",

txt:"plaintext"

};

const lang=

map[ext]||

"plaintext";

monaco.editor.setModelLanguage(

inputEditor.getModel(),

lang

);

}