"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchPrices, readQuote, type PriceTable } from "@/containers/produk/price";
import type { LabelSpec } from "@/models/design-studio";

/** Fetches the price table for a label spec. Pass `null` to skip fetching. */
export function useLabelPrices(spec: LabelSpec | null, delay = 0) {
    const key = spec ? JSON.stringify(spec) : null;
    const [result, setResult] = useState<{ key: string; table: PriceTable | null } | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!key) return;
        const current = JSON.parse(key) as LabelSpec;
        const controller = new AbortController();
        const settle = (table: PriceTable | null) => {
            if (!controller.signal.aborted) setResult({ key, table });
        };
        const timer = window.setTimeout(() => {
            fetchPrices({ ...current, varian: "default" }, current.quantity, controller.signal).then(settle, () => settle(null));
        }, delay);
        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [key, delay, attempt]);

    const retry = useCallback(() => {
        setResult(null);
        setAttempt((n) => n + 1);
    }, []);

    const settled = key !== null && result?.key === key;
    const table = settled ? result.table : null;
    return {
        table,
        quote: spec ? readQuote(table, spec.quantity) : null,
        loading: key !== null && !settled,
        retry,
    };
}
