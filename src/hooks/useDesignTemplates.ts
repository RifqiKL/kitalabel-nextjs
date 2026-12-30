"use client";

import { useCallback, useEffect, useState } from "react";
import { loadTemplateCatalog } from "@/lib/design-templates";
import type { TemplateSummary } from "@/models/design-template";

type TemplatesState =
    | { status: "loading" }
    | { status: "error"; error: string }
    | { status: "ready"; templates: TemplateSummary[] };

export function useDesignTemplates() {
    const [state, setState] = useState<TemplatesState>({ status: "loading" });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;
        loadTemplateCatalog().then(
            ({ templates }) => { if (!cancelled) setState({ status: "ready", templates }); },
            (error: unknown) => {
                if (!cancelled) setState({ status: "error", error: error instanceof Error ? error.message : "Template gagal dimuat." });
            },
        );
        return () => { cancelled = true; };
    }, [attempt]);

    const retry = useCallback(() => {
        setState({ status: "loading" });
        setAttempt((n) => n + 1);
    }, []);

    return { state, retry };
}
