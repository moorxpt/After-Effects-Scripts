(function (thisObj) {

function WordPop_SAFE(thisObj) {

    // ---------- WINDOW ----------
    var win = (thisObj instanceof Panel)
        ? thisObj
        : new Window("palette", "Word Pop SAFE", undefined, { resizeable: true });

    win.orientation = "column";
    win.alignChildren = ["fill", "top"];
    win.spacing = 8;
    win.margins = 10;

    // ---------- TITLE ----------
    var title = win.add("statictext", undefined, "WORD POP – SAFE MODE");
    title.alignment = "center";

    // ---------- SETTINGS ----------
    var settings = win.add("panel", undefined, "Settings");
    settings.orientation = "row";
    settings.alignChildren = ["left", "center"];
    settings.spacing = 6;

    settings.add("statictext", undefined, "Duration:");
    var durInput = settings.add("edittext", undefined, "0.4");
    durInput.characters = 4;

    // ---------- BUTTONS ----------
    var buttons = win.add("panel", undefined, "Animations");
    buttons.orientation = "column";
    buttons.alignChildren = ["fill", "top"];
    buttons.spacing = 6;

    function addButton(label, opt) {
        var b = buttons.add("button", undefined, label);
        b.onClick = function () { run(opt); };
    }

    // ---------- UTILS ----------
    function getLayer() {
        var comp = app.project.activeItem;
        if (!(comp instanceof CompItem)) {
            alert("Open a composition");
            return null;
        }
        if (comp.selectedLayers.length !== 1) {
            alert("Select ONE text layer");
            return null;
        }
        return comp.selectedLayers[0];
    }

    function animate(prop, v1, v2, t, d) {
        prop.setValueAtTime(t, v1);
        prop.setValueAtTime(t + d, v2);
    }

    function blurProp(layer) {
        var fx = layer.property("ADBE Effect Parade");
        var blur = fx.property("Gaussian Blur");
        if (!blur) {
            blur = fx.addProperty("ADBE Gaussian Blur 2");
            blur.property("Blurriness").setValue(0);
        }
        return blur.property("Blurriness");
    }

    // ---------- CORE ----------
    function run(opt) {
        var layer = getLayer();
        if (!layer) return;

        app.beginUndoGroup(opt.name);

        var t = layer.inPoint;
        var d = parseFloat(durInput.text) || 0.4;

        if (opt.pos) {
            animate(
                layer.transform.position,
                layer.transform.position.value + opt.pos,
                layer.transform.position.value,
                t, d
            );
        }

        if (opt.scale) {
            animate(layer.transform.scale, opt.scale, [100, 100], t, d);
        }

        if (opt.opacity !== undefined) {
            animate(layer.transform.opacity, opt.opacity, 100, t, d);
        }

        if (opt.rotation !== undefined) {
            animate(layer.transform.rotation, opt.rotation, 0, t, d);
        }

        if (opt.blur !== undefined) {
            animate(blurProp(layer), opt.blur, 0, t, d);
        }

        app.endUndoGroup();
    }

    // ---------- BUTTON SET ----------
    addButton("Up", { name: "Up", pos: [0, 50] });
    addButton("Up + Fade", { name: "UpFade", pos: [0, 50], opacity: 0 });
    addButton("Down", { name: "Down", pos: [0, -50] });
    addButton("Down + Fade", { name: "DownFade", pos: [0, -50], opacity: 0 });
    addButton("Scale", { name: "Scale", scale: [0, 0] });
    addButton("Scale + Fade", { name: "ScaleFade", scale: [0, 0], opacity: 0 });
    addButton("Blur", { name: "Blur", blur: 40 });
    addButton("Blur + Fade", { name: "BlurFade", blur: 40, opacity: 0 });
    addButton("Rotation", { name: "Rotation", rotation: 90 });
    addButton("Rot + Scale + Blur", {
        name: "RSB",
        rotation: -90,
        scale: [0, 0],
        blur: 30
    });

    // ---------- RESET ----------
    var reset = win.add("button", undefined, "RESET KEYS");
    reset.onClick = function () {
        var l = getLayer();
        if (!l) return;

        app.beginUndoGroup("Reset");
        var props = [
            l.transform.position,
            l.transform.scale,l.transform.opacity,
            l.transform.rotation
        ];
        for (var i = 0; i < props.length; i++) {
            while (props[i].numKeys > 0) props[i].removeKey(1);
        }
        app.endUndoGroup();
    };

    // ---------- FORCE LAYOUT ----------
    win.layout.layout(true);
    win.layout.resize();
    win.onResizing = win.onResize = function () {
        this.layout.resize();
    };

    if (win instanceof Window) {
        win.center();
        win.show();
    }
}

WordPop_SAFE(thisObj);

})(this);