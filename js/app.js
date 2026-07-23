const App = {

    init(){

        EditorManager.init();

        FileManager.init();

        Toolbar.init();

        Storage.restore();

        Statistics.update();

    }

};

window.onload=()=>App.init();