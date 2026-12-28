"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { DesignEditor } from "@/lib/design-editor";
import { loadFabric } from "@/lib/fabric";
import { loadDraft, saveDraft } from "@/lib/design-storage";
import type { DesignDocument } from "@/models/design-studio";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export function useDesignEditor() {
    const [editor, setEditor] = useState<DesignEditor | null>(null);
    const [draft, setDraft] = useState<DesignDocument | null>(null);
    const [error, setError] = useState("");
    const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");

    useEffect(() => {
        let cancelled = false;
        let instance: DesignEditor | null = null;
        let timer: number | undefined;
        let pending: DesignDocument | null = null;

        const flush = () => {
            window.clearTimeout(timer);
            if (!pending) return;
            const doc = pending;
            pending = null;
            saveDraft(doc).then(
                () => { if (!cancelled && !pending) setSaveStatus("saved"); },
                () => { if (!cancelled) setSaveStatus("error"); },
            );
        };

        Promise.all([
            loadFabric(),
            loadDraft().catch(() => null),
        ]).then(([fabric, saved]) => {
            if (cancelled) return;
            instance = new DesignEditor(fabric, document.createElement("canvas"));
            instance.onChange = (doc) => {
                pending = JSON.parse(JSON.stringify(doc)) as DesignDocument;
                setSaveStatus("saving");
                window.clearTimeout(timer);
                timer = window.setTimeout(flush, 500);
            };
            setDraft(saved);
            setEditor(instance);
        }).catch((e: unknown) => {
            if (!cancelled) setError(e instanceof Error ? e.message : "Design Studio gagal dimuat.");
        });

        const onPageHide = () => flush();
        window.addEventListener("pagehide", onPageHide);
        return () => {
            cancelled = true;
            window.removeEventListener("pagehide", onPageHide);
            flush();
            instance?.dispose();
            if (instance) setEditor(null);
        };
    }, []);

    return { editor, draft, setDraft, error, saveStatus };
}

export function useEditorState(editor: DesignEditor) {
    return useSyncExternalStore(editor.subscribe, editor.getSnapshot, editor.getSnapshot);
}
