
console.log("Download Manager Loaded");
document
.getElementById("downloadModal")
.addEventListener("click",e=>{

    if(e.target.id==="downloadModal"){

        DownloadManager.close();

    }

});

document.addEventListener("keydown",e=>{

    if(e.key==="Escape"){

        DownloadManager.close();

    }

});

window.DownloadManager = {

    state: null,

    open(options) {

        this.state = options;

document.getElementById("downloadFileName").value =
(options.filename || "output") +
"." +
options.supportedFormats[0];
/*
    btn.addEventListener("click",()=>{

    document.querySelectorAll(".download-format")
        .forEach(b=>b.classList.remove("active"));

    btn.classList.add("active");

    const filename =
        document.getElementById("downloadFileName");

    filename.value =
        filename.value.replace(/\.[^.]+$/,"")
        + "." +
        DownloadManager.getExtension(btn.dataset.type);

});
*/

        const first = document.querySelector(".download-format:not([disabled])");

        if (first) first.classList.add("active");

        document.getElementById("downloadModal").classList.add("show");

    },

    close() {

        document.getElementById("downloadModal").classList.remove("show");

    },

    validateFileName(name){

    name = name.trim();

    if(name === ""){

        return "output";

    }

    return name.replace(/[\\/:*?"<>|]/g,"_");

},
getDateStamp(){

    const d = new Date();

    return d.getFullYear()
    +"-"+
    String(d.getMonth()+1).padStart(2,"0")
    +"-"+
    String(d.getDate()).padStart(2,"0");

},
getExtension(type){

    return{

        json:"json",

        csv:"csv",

        txt:"txt",

        xml:"xml",

        yaml:"yaml",

        pdf:"pdf",

        docx:"docx",

        xlsx:"xlsx"

    }[type];

},
setContent(content){

    this.state.content = content;

},

setFormats(formats){

    this.state.supportedFormats = formats;

},

setFilename(filename){

    this.state.filename = filename;

},
    download(type) {

        const state = this.state;
state.filename =
this.validateFileName(

document
.getElementById("downloadFileName")
.value
.replace(/\.[^.]+$/,"")

);

if(

document
.getElementById("downloadTimestamp")
.checked

){

    state.filename +=

    "_"+this.getDateStamp();

}

        switch(type){

           case "json":

    this.downloadJson(state);

    break;

case "csv":

    this.downloadCsv(state);

    break;

case "txt":

    this.downloadTxt(state);

    break;

case "xml":

    this.downloadXml(state);

    break;

case "yaml":

    this.downloadYaml(state);

    break;

case "pdf":

    this.downloadPdf(state);

    break;

case "docx":

    this.downloadDocx(state);

    break;

case "xlsx":

    this.downloadExcel(state);

    break;

        }

        this.close();

    },

    save(content,name,mime){

        const blob =
            content instanceof Blob
            ? content
            : new Blob(

    [

        mime==="text/csv"

        ?

        "\uFEFF"+content

        :

        content

    ],

    {

        type:mime

    }

);

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");

        a.href = url;

        a.download = name;

        document.body.appendChild(a);

        a.click();

        a.remove();

        URL.revokeObjectURL(url);

    },
downloadJson(state){

   let content = state.content;

try{

    content = JSON.stringify(

        JSON.parse(content),

        null,

        4

    );

}catch(e){}


    this.save(

        content,

        state.filename+".json",

        "application/json"

    );

},

downloadCsv(state){

    const bom="\uFEFF";

    this.save(

        bom+state.content,

        state.filename+".csv",

        "text/csv"

    );

},

downloadTxt(state){

    this.save(

        state.content.replace(/\r?\n/g,"\r\n"),

        state.filename+".txt",

        "text/plain"

    );

},

downloadXml(state){

    this.save(

        state.content,

        state.filename+".xml",

        "application/xml"

    );

},

downloadYaml(state){

    this.save(

        state.content,

        state.filename+".yaml",

        "text/yaml"

    );

},
    downloadPdf(state){

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF();

        const lines = pdf.splitTextToSize(state.content,180);

       let y = 15;

lines.forEach(line=>{

    if(y>280){

        pdf.addPage();

        y=15;

    }

    pdf.text(line,10,y);

    y+=6;

});

        pdf.save(state.filename+".pdf");

    },

    downloadDocx(state){


           const doc = new docx.Document({

    sections:[

        {

            children:

            state.content

            .split(/\r?\n/)

            .map(

                line=>

                new docx.Paragraph({

                    text:line

                })

            )

        }

    ]


        });

        docx.Packer.toBlob(doc).then(blob=>{

            this.save(

                blob,

                state.filename+".docx",

                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

            );

        });

    },

    downloadExcel(state){

        const rows =

    state.content
    .trim()
    .split(/\r?\n/)
    .map(

        row=>{

            return row.match(

                /(".*?"|[^",]+)(?=\s*,|\s*$)/g

            ).map(

                value=>value.replace(/^"|"$/g,"")

            );

        }

    );

        const ws = XLSX.utils.aoa_to_sheet(rows);

        const wb = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(wb,ws,"Output");

        XLSX.writeFile(wb,state.filename+".xlsx");

    }

};

document.addEventListener("DOMContentLoaded",()=>{

    document.getElementById("downloadCancel")
        .addEventListener("click",()=>DownloadManager.close());

    document.getElementById("downloadConfirm")
        .addEventListener("click",()=>{

            const selected =
                document.querySelector(".download-format.active");

            if(!selected){

                alert("Select format");

                return;

            }

            DownloadManager.download(selected.dataset.type);

        });
document.querySelectorAll(".download-format")
.forEach(btn=>{

    btn.addEventListener("click",()=>{

        document.querySelectorAll(".download-format")
        .forEach(b=>b.classList.remove("active"));

        btn.classList.add("active");

        const filename =
        document.getElementById("downloadFileName");

        filename.value =
        filename.value.replace(/\.[^.]+$/,"")
        + "." +
        DownloadManager.getExtension(btn.dataset.type);

    });

});

});

window.openDownloadModal = function(options){

    window.DownloadManager.open(options);

};



console.log(window.DownloadManager);