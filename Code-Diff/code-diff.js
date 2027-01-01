
document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const $ = id => document.getElementById(id);

    const CDN_BASE =
        "https://cdn.jsdelivr.net/npm/monaco-editor@0.56.0/min/vs";

    let diffEditor;
    let originalEditor;
    let modifiedEditor;
    let originalModel;
    let modifiedModel;
    let editorReady = false;
    let syncingScroll = false;
    let pendingPatch = null;

    let fileNames = {
        original: "original.txt",
        modified: "modified.txt"
    };

    const language = $("language");
    const status = $("status");
    const report = $("changeReport");
    const output = $("outputCode");
    const operationReport = $("operationReport");
    const requestedOperation =
        new URLSearchParams(window.location.search).get("operation");

    const patchOperations = [
        "append", "prepend", "replace",
        "insert-before", "insert-after", "delete"
    ];

    if (requestedOperation === "compare") {
        $("compareBtn").focus();
        $("compareBtn").scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (patchOperations.includes(requestedOperation)) {
        $("patchMode").value = requestedOperation;
        $("patchMode").focus();
        $("patchMode").scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function setStatus(message) {
        status.textContent = message;
    }

    function setOperationReport(message) {
        operationReport.value = message;
    }

    function getOriginal() {
        return originalEditor ? originalEditor.getValue() : "";
    }

    function getModified() {
        return modifiedEditor ? modifiedEditor.getValue() : "";
    }

    function getTarget() {
        const target = $("patchTarget").value;

        if (target === "original") {
            return {
                type: "editor",
                editor: originalEditor,
                name: fileNames.original
            };
        }

        if (target === "modified") {
            return {
                type: "editor",
                editor: modifiedEditor,
                name: fileNames.modified
            };
        }

        return {
            type: "output",
            name: $("outputFilename").value.trim() || "output.txt"
        };
    }

    function lineCount(start, end) {
        if (!start || !end || end < start) return 0;
        return end - start + 1;
    }

    function getSection(model, start, end) {
        if (!model || !start || !end || end < start) return "";

        return model.getValueInRange({
            startLineNumber: start,
            startColumn: 1,
            endLineNumber: end,
            endColumn: model.getLineMaxColumn(end)
        });
    }

    function createElement(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    function addCodeBlock(parent, label, code, className) {
        parent.appendChild(createElement("h4", "", label));
        parent.appendChild(createElement("pre", className, code || "(no lines)"));
    }

    function refreshReport() {
        if (!editorReady) return;

        const changes = diffEditor.getLineChanges() || [];
        let added = 0;
        let deleted = 0;

        report.replaceChildren();

        if (!changes.length) {
            report.appendChild(
                createElement("p", "", "No differences found.")
            );
        }

        changes.forEach((change, index) => {
            const oldCount = lineCount(
                change.originalStartLineNumber,
                change.originalEndLineNumber
            );

            const newCount = lineCount(
                change.modifiedStartLineNumber,
                change.modifiedEndLineNumber
            );

            deleted += oldCount;
            added += newCount;

            const removed = getSection(
                originalModel,
                change.originalStartLineNumber,
                change.originalEndLineNumber
            );

            const inserted = getSection(
                modifiedModel,
                change.modifiedStartLineNumber,
                change.modifiedEndLineNumber
            );

            const card = createElement("section", "change-card");
            card.appendChild(createElement("h3", "",
                `Change ${index + 1}: ${
                    oldCount && newCount ? "Modified" :
                    newCount ? "Insertion" : "Deletion"
                }`
            ));

            card.appendChild(createElement("p", "",
                `Original: ${fileNames.original}, lines ${
                    oldCount
                        ? `${change.originalStartLineNumber}-${change.originalEndLineNumber}`
                        : "no lines"
                }`
            ));

            card.appendChild(createElement("p", "",
                `Modified: ${fileNames.modified}, lines ${
                    newCount
                        ? `${change.modifiedStartLineNumber}-${change.modifiedEndLineNumber}`
                        : "no lines"
                }`
            ));

            if (oldCount) {
                addCodeBlock(card, "Deleted / previous code", removed, "removed");
            }

            if (newCount) {
                addCodeBlock(card, "Added / current code", inserted, "added");
            }

            report.appendChild(card);
        });

        $("totalChanges").textContent = changes.length;
        $("addedLines").textContent = added;
        $("deletedLines").textContent = deleted;
    }

    function syncVerticalScroll(source, target) {
        source.onDidScrollChange(event => {
            if (syncingScroll || !event.scrollTopChanged) return;

            syncingScroll = true;
            target.setScrollTop(event.scrollTop);
            syncingScroll = false;
        });
    }

    function initialiseEditor() {
        if (typeof require !== "function") {
            setStatus("Monaco loader unavailable. Check your internet connection.");
            return;
        }

        require.config({ paths: { vs: CDN_BASE } });

        require(["vs/editor/editor.main"], () => {
            const common = {
                theme: "vs-dark",
                automaticLayout: true,
                minimap: { enabled: true },
                scrollBeyondLastLine: false,
                wordWrap: "off",
                fontSize: 13
            };

            diffEditor = monaco.editor.createDiffEditor($("diffEditor"), {
                ...common,
                renderSideBySide: true,
                originalEditable: true,
                readOnly: false,
                enableSplitViewResizing: true,
                renderIndicators: true,
                diffAlgorithm: "advanced",
                ignoreTrimWhitespace: false
            });

            originalModel = monaco.editor.createModel("", language.value);
            modifiedModel = monaco.editor.createModel("", language.value);

            diffEditor.setModel({
                original: originalModel,
                modified: modifiedModel
            });

            originalEditor = diffEditor.getOriginalEditor();
            modifiedEditor = diffEditor.getModifiedEditor();

            syncVerticalScroll(originalEditor, modifiedEditor);
            syncVerticalScroll(modifiedEditor, originalEditor);

            originalEditor.onDidChangeModelContent(() => {
                pendingPatch = null;
                updatePatchButtons();
                refreshReport();
            });

            modifiedEditor.onDidChangeModelContent(() => {
                pendingPatch = null;
                updatePatchButtons();
                refreshReport();
            });

            diffEditor.onDidUpdateDiff(refreshReport);

            editorReady = true;
            setStatus("Ready. Paste code into either pane or open two files.");
            refreshReport();
        }, error => {
            console.error(error);
            setStatus("Monaco failed to initialise. Check the CDN connection.");
        });
    }

    function updatePatchButtons() {
        $("confirmPatchBtn").disabled = !pendingPatch;
        $("cancelPatchBtn").disabled = !pendingPatch;
    }

    function cancelPendingPatch() {
        pendingPatch = null;
        updatePatchButtons();
    }

    async function loadFile(file, editor, side) {
        if (!file || !editorReady) return;

        try {
            const content = await file.text();

            editor.setValue(content);

            if (side === "original") {
                fileNames.original = file.name;
            } else {
                fileNames.modified = file.name;
            }

            $("outputFilename").value = side === "modified"
                ? `merged-${file.name}`
                : `merged-${file.name}`;

            cancelPendingPatch();
            refreshReport();
            setStatus(`Loaded ${file.name}`);
        } catch (error) {
            setStatus(`Unable to read file: ${error.message}`);
        }
    }

    $("fileA").addEventListener("change", event => {
        loadFile(event.target.files[0], originalEditor, "original");
    });

    $("fileB").addEventListener("change", event => {
        loadFile(event.target.files[0], modifiedEditor, "modified");
    });

    language.addEventListener("change", () => {
        if (!editorReady) return;

        monaco.editor.setModelLanguage(originalModel, language.value);
        monaco.editor.setModelLanguage(modifiedModel, language.value);

        refreshReport();
        setStatus(`Syntax highlighting set to ${language.value}.`);
    });

    $("compareBtn").addEventListener("click", () => {
        if (!editorReady) return;
        refreshReport();
        setStatus("Comparison refreshed.");
    });

    $("swapBtn").addEventListener("click", () => {
        if (!editorReady) return;

        const left = getOriginal();
        const right = getModified();

        originalEditor.setValue(right);
        modifiedEditor.setValue(left);

        [fileNames.original, fileNames.modified] =
            [fileNames.modified, fileNames.original];

        cancelPendingPatch();
        refreshReport();
        setStatus("Comparison sides swapped.");
    });

    $("useOriginalBtn").addEventListener("click", () => {
        if (!editorReady) return;

        output.value = getOriginal();
        setOperationReport(
            `Output copied from original file: ${fileNames.original}`
        );
        setStatus("Original code copied into output.");
    });

    $("useModifiedBtn").addEventListener("click", () => {
        if (!editorReady) return;

        output.value = getModified();
        setOperationReport(
            `Output copied from modified file: ${fileNames.modified}`
        );
        setStatus("Modified code copied into output.");
    });

    // $("applyPatchBtn").addEventListener("click", () => {
    //     const target = getTarget();
    //     const section = $("patchSection").value;
    //     const replacement = $("patchReplacement").value;
    //     const mode = $("patchMode").value;

    //     cancelPendingPatch();

    //     if (!section) {
    //         setStatus("Enter the exact target section first.");
    //         return;
    //     }

    //     let current;

    //     if (target.type === "output") {
    //         current = output.value;
    //     } else {
    //         current = target.editor.getValue();
    //     }

    //     const index = current.indexOf(section);

    //     if (index === -1) {
    //         setStatus("Patch rejected: exact target section not found.");
    //         setOperationReport(
    //             `Patch failed.\nDestination: ${target.name}\n` +
    //             "The exact target text was not found. No content was changed."
    //         );
    //         return;
    //     }

    //     if (current.indexOf(section, index + section.length) !== -1) {
    //         setStatus("Patch rejected: target section is ambiguous.");
    //         setOperationReport(
    //             `Patch failed.\nDestination: ${target.name}\n` +
    //             "The target section occurs more than once. Add surrounding lines to make it unique."
    //         );
    //         return;
    //     }

    //     let proposed;

    //     switch (mode) {
    //         case "replace":
    //             proposed = current.slice(0, index) + replacement +
    //                 current.slice(index + section.length);
    //             break;

    //         case "delete":
    //             proposed = current.slice(0, index) +
    //                 current.slice(index + section.length);
    //             break;

    //         case "insert-before":
    //             proposed = current.slice(0, index) + replacement +
    //                 current.slice(index);
    //             break;

    //         case "insert-after":
    //             proposed = current.slice(0, index + section.length) +
    //                 replacement +
    //                 current.slice(index + section.length);
    //             break;

    //         default:
    //             setStatus("Unknown patch operation.");
    //             return;
    //     }

    //     pendingPatch = {
    //         targetType: target.type,
    //         targetName: target.name,
    //         targetEditor: target.editor || null,
    //         before: current,
    //         after: proposed,
    //         mode,
    //         section,
    //         replacement
    //     };

    //     output.value = proposed;

    //     setOperationReport(
    //         `PATCH PREVIEW â€” NOT YET APPLIED\n` +
    //         `Destination: ${target.name}\n` +
    //         `Operation: ${mode}\n` +
    //         `Target characters: ${section.length}\n` +
    //         `Replacement characters: ${replacement.length}\n\n` +
    //         `Review the proposed output above. Click "Confirm and apply" to commit it.`
    //     );

    //     updatePatchButtons();
    //     setStatus("Patch preview ready. Confirm or cancel before applying.");
    // });

    
$("applyPatchBtn").addEventListener("click", () => {
    const target = getTarget();
    const section = $("patchSection").value;
    const replacement = $("patchReplacement").value;
    const mode = $("patchMode").value;

    cancelPendingPatch();

    if (!editorReady && target.type === "editor") {
        setStatus("The editor is not ready yet.");
        return;
    }

    const current = target.type === "output"
        ? output.value
        : target.editor.getValue();

    let proposed;

    // These operations do not need an existing code section.
    if (mode === "append") {
        if (!replacement.trim()) {
            setStatus("Enter the code you want to append.");
            return;
        }

        proposed = current
            ? current.replace(/\s*$/, "") + "\n\n" + replacement + "\n"
            : replacement;
    } else if (mode === "prepend") {
        if (!replacement.trim()) {
            setStatus("Enter the code you want to prepend.");
            return;
        }

        proposed = current
            ? replacement + "\n\n" + current.replace(/^\s*/, "")
            : replacement;
    } else {
        // These operations require an exact, unique anchor section.
        if (!section.trim()) {
            setStatus(
                "Enter the existing code section to locate. " +
                "For adding at the file end, select 'Add at end of file'."
            );
            return;
        }

        const first = current.indexOf(section);

        if (first === -1) {
            setStatus(
                "Patch rejected: the exact target section was not found."
            );
            return;
        }

        if (current.indexOf(section, first + section.length) !== -1) {
            setStatus(
                "Patch rejected: the target occurs more than once. " +
                "Include more surrounding code to identify it uniquely."
            );
            return;
        }

        switch (mode) {
            case "replace":
                proposed = current.slice(0, first) +
                    replacement +
                    current.slice(first + section.length);
                break;

            case "insert-before":
                proposed = current.slice(0, first) +
                    replacement +
                    current.slice(first);
                break;

            case "insert-after":
                proposed = current.slice(0, first + section.length) +
                    replacement +
                    current.slice(first + section.length);
                break;

            case "delete":
                proposed = current.slice(0, first) +
                    current.slice(first + section.length);
                break;

            default:
                setStatus("Unknown patch operation.");
                return;
        }
    }

    pendingPatch = {
        targetType: target.type,
        targetName: target.name,
        targetEditor: target.editor || null,
        before: current,
        after: proposed,
        mode,
        section,
        replacement
    };

    output.value = proposed;

    setOperationReport(
        "PATCH PREVIEW â€” NOT YET APPLIED\n" +
        `Destination: ${target.name}\n` +
        `Operation: ${mode}\n` +
        `Original length: ${current.length} characters\n` +
        `Proposed length: ${proposed.length} characters\n\n` +
        "Review the output, then click Confirm and apply."
    );

    updatePatchButtons();
    setStatus("Patch preview ready. Confirm to apply or cancel.");
});

    $("confirmPatchBtn").addEventListener("click", () => {
        if (!pendingPatch) return;

        const patch = pendingPatch;

        const current = patch.targetType === "output"
            ? output.value
            : patch.targetEditor.getValue();

        if (current !== patch.after && current !== patch.before) {
            cancelPendingPatch();
            setStatus("Patch cancelled because the target changed after preview.");
            return;
        }

        if (patch.targetType === "editor") {
            if (current !== patch.before) {
                cancelPendingPatch();
                setStatus("Patch cancelled because the target has changed.");
                return;
            }

            patch.targetEditor.setValue(patch.after);
        }

        output.value = patch.after;

        setOperationReport(
            `PATCH APPLIED\nDestination: ${patch.targetName}\n` +
            `Operation: ${patch.mode}\n` +
            `Before: ${patch.before.length} characters\n` +
            `After: ${patch.after.length} characters\n\n` +
            "Review the comparison and download the output when ready."
        );

        cancelPendingPatch();
        refreshReport();
        setStatus("Patch applied. The change is visible in the editor.");
    });

    $("cancelPatchBtn").addEventListener("click", () => {
        cancelPendingPatch();
        setStatus("Patch preview cancelled.");
        setOperationReport("Pending patch cancelled. No editor content was changed.");
    });

    $("clearPatchBtn").addEventListener("click", () => {
        $("patchSection").value = "";
        $("patchReplacement").value = "";
        cancelPendingPatch();
        setStatus("Patch fields cleared.");
    });

    $("copyOutputBtn").addEventListener("click", async () => {
        if (!output.value) {
            setStatus("Output is empty.");
            return;
        }

        try {
            await navigator.clipboard.writeText(output.value);
            setStatus("Output copied to clipboard.");
        } catch {
            output.focus();
            output.select();
            setStatus("Automatic clipboard access failed. Use Ctrl+C to copy.");
        }
    });

    function downloadFile(content, filename, type) {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    $("downloadOutputBtn").addEventListener("click", () => {
        if (!output.value) {
            setStatus("Output is empty.");
            return;
        }

        const filename = $("outputFilename").value.trim() || "output.txt";

        downloadFile(
            output.value,
            filename,
            "text/plain;charset=utf-8"
        );

        setStatus(`Output download started: ${filename}`);
    });

    $("downloadPatchBtn").addEventListener("click", () => {
        if (!editorReady) return;

        const changes = diffEditor.getLineChanges() || [];
        const patch = [
            `--- a/${fileNames.original}`,
            `+++ b/${fileNames.modified}`
        ];

        changes.forEach(change => {
            const oldCount = lineCount(
                change.originalStartLineNumber,
                change.originalEndLineNumber
            );
            const newCount = lineCount(
                change.modifiedStartLineNumber,
                change.modifiedEndLineNumber
            );

            const oldText = getSection(
                originalModel,
                change.originalStartLineNumber,
                change.originalEndLineNumber
            );

            const newText = getSection(
                modifiedModel,
                change.modifiedStartLineNumber,
                change.modifiedEndLineNumber
            );

            patch.push(
                `@@ -${change.originalStartLineNumber},${oldCount} ` +
                `+${change.modifiedStartLineNumber},${newCount} @@`
            );

            if (oldCount) {
                oldText.split("\n").forEach(line => patch.push("-" + line));
            }

            if (newCount) {
                newText.split("\n").forEach(line => patch.push("+" + line));
            }
        });

        downloadFile(
            patch.join("\n") + "\n",
            "changes-review.patch",
            "text/x-diff;charset=utf-8"
        );

        setOperationReport(
            "Patch review file exported.\n" +
            "It records the detected changed sections. Review it before applying it with a patch utility."
        );

        setStatus("Patch review file exported.");
    });

    $("clearBtn").addEventListener("click", () => {
        if (editorReady) {
            originalEditor.setValue("");
            modifiedEditor.setValue("");
        }

        output.value = "";
        report.replaceChildren();
        operationReport.value = "";
        $("totalChanges").textContent = "0";
        $("addedLines").textContent = "0";
        $("deletedLines").textContent = "0";

        $("fileA").value = "";
        $("fileB").value = "";
        $("patchSection").value = "";
        $("patchReplacement").value = "";

        fileNames = {
            original: "original.txt",
            modified: "modified.txt"
        };

        cancelPendingPatch();
        setStatus("Editors and output cleared.");
    });

    initialiseEditor();
});

