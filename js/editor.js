let inputEditor;
let referenceEditor;
let outputEditor;

console.log("editor.js loaded");
console.log(document.readyState);
console.log(document.getElementById("inputEditor"));

require.config({
    paths: {
        vs: "../vendor/monaco/vs"
    }
});

document.addEventListener("DOMContentLoaded", function () {
require(["vs/editor/editor.main"],()=>{

window.inputEditor=

monaco.editor.create(

document.getElementById("inputEditor"),

{

value:"",

language:"plaintext",

theme:"vs-dark",

automaticLayout:true,

minimap:{
enabled:true
},

fontSize:15,

wordWrap:"on",

scrollBeyondLastLine:false

}

);

window.referenceEditor=

monaco.editor.create(

document.getElementById("referenceEditor"),

{

value:"",

language:"plaintext",

theme:"vs-dark",

automaticLayout:true,

minimap:{
enabled:false
},

fontSize:15,

wordWrap:"on"

}

);

window.outputEditor=

monaco.editor.create(

document.getElementById("outputEditor"),

{

value:"",

language:"plaintext",

theme:"vs-dark",

automaticLayout:true,

minimap:{
enabled:true
},

fontSize:15,

readOnly:false,

wordWrap:"on"

}

);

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
monaco.editor.setTheme("vs-dark");
monaco.editor.setTheme("vs");
monaco.editor.setTheme("hc-black");

});

});
