"use strict";

/*=============================================================
 TextToolkit Pro
 Module : storage.js
 Version : 2.0
=============================================================*/

window.TTP = window.TTP || {};

TTP.Storage = (() => {

    //---------------------------------------------------------
    // Storage Keys
    //---------------------------------------------------------

    const KEYS = {

        input: "ttp_input",

        output: "ttp_output",

        reference: "ttp_reference",

        theme: "ttp_theme",

        language: "ttp_language",

        fontSize: "ttp_font",

        recentFiles: "ttp_recent_files"

    };

    //---------------------------------------------------------
    // Save Helpers
    //---------------------------------------------------------

    function save(key, value){

        try{

            localStorage.setItem(

                key,

                JSON.stringify(value)

            );

        }

        catch(ex){

            console.error(ex);

        }

    }

    //---------------------------------------------------------

    function load(key, def=null){

        try{

            const v=localStorage.getItem(key);

            if(v===null){

                return def;

            }

            return JSON.parse(v);

        }

        catch(ex){

            return def;

        }

    }

    //---------------------------------------------------------
    // Auto Save Editors
    //---------------------------------------------------------

    function autoSave(){

        if(!window.TTP || !TTP.Editor){

            return;

        }

        save(

            KEYS.input,

            TTP.Editor.getInput()

        );

        save(

            KEYS.output,

            TTP.Editor.getOutput()

        );

        save(

            KEYS.reference,

            TTP.Editor.getReference()

        );

    }

    //---------------------------------------------------------
    // Restore Editors
    //---------------------------------------------------------

    function restore(){

        if(!window.TTP || !TTP.Editor){

            return;

        }

        TTP.Editor.setInput(

            load(KEYS.input,"")

        );

        TTP.Editor.setOutput(

            load(KEYS.output,"")

        );

        TTP.Editor.setReference(

            load(KEYS.reference,"")

        );

    }

    //---------------------------------------------------------
    // Theme
    //---------------------------------------------------------

    function saveTheme(theme){

        save(KEYS.theme,theme);

    }

    //---------------------------------------------------------

    function loadTheme(){

        return load(

            KEYS.theme,

            "vs-dark"

        );

    }

    //---------------------------------------------------------
    // Language
    //---------------------------------------------------------

    function saveLanguage(lang){

        save(KEYS.language,lang);

    }

    //---------------------------------------------------------

    function loadLanguage(){

        return load(

            KEYS.language,

            "plaintext"

        );

    }

    //---------------------------------------------------------
    // Font
    //---------------------------------------------------------

    function saveFont(size){

        save(

            KEYS.fontSize,

            size

        );

    }

    //---------------------------------------------------------

    function loadFont(){

        return load(

            KEYS.fontSize,

            15

        );

    }

    //---------------------------------------------------------
    // Recent Files
    //---------------------------------------------------------

    function addRecent(file){

        let list=

        load(

            KEYS.recentFiles,

            []

        );

        list=list.filter(

            x=>x!==file

        );

        list.unshift(file);

        if(list.length>10){

            list.length=10;

        }

        save(

            KEYS.recentFiles,

            list

        );

    }

    //---------------------------------------------------------

    function getRecentFiles(){

        return load(

            KEYS.recentFiles,

            []

        );

    }

    //---------------------------------------------------------

    function clearRecent(){

        save(

            KEYS.recentFiles,

            []

        );

    }

    //---------------------------------------------------------
    // Reset Everything
    //---------------------------------------------------------

    function clearAll(){

        Object.values(KEYS)

        .forEach(

            k=>localStorage.removeItem(k)

        );

    }

    //---------------------------------------------------------
    // Export Settings
    //---------------------------------------------------------

    function exportSettings(){

        return{

            theme:loadTheme(),

            language:loadLanguage(),

            fontSize:loadFont(),

            recent:getRecentFiles()

        };

    }

    //---------------------------------------------------------
    // Import Settings
    //---------------------------------------------------------

    function importSettings(obj){

        if(!obj){

            return;

        }

        if(obj.theme){

            saveTheme(obj.theme);

        }

        if(obj.language){

            saveLanguage(obj.language);

        }

        if(obj.fontSize){

            saveFont(obj.fontSize);

        }

        if(obj.recent){

            save(

                KEYS.recentFiles,

                obj.recent

            );

        }

    }

    //---------------------------------------------------------

    return{

        autoSave,

        restore,

        saveTheme,

        loadTheme,

        saveLanguage,

        loadLanguage,

        saveFont,

        loadFont,

        addRecent,

        getRecentFiles,

        clearRecent,

        clearAll,

        exportSettings,

        importSettings

    };

})();