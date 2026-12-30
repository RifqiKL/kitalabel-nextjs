"use client";

/* eslint-disable @next/next/no-img-element */
import { useDeferredValue, useMemo, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useDesignTemplates } from "@/hooks/useDesignTemplates";
import { templateAssetUrl } from "@/lib/design-templates";
import { matchesTemplate, type TemplateSummary } from "@/models/design-template";
import { Description, EmptyState, SearchInput, StudioButton } from "./StudioControls";

const PAGE_SIZE = 24;

export function TemplatePanel({ onSelect }: { onSelect: (template: TemplateSummary) => void }) {
    const { state, retry } = useDesignTemplates();
    const [search, setSearch] = useState("");
    const [limit, setLimit] = useState(PAGE_SIZE);
    const query = useDeferredValue(search);
    const results = useMemo(
        () => state.status === "ready" ? state.templates.filter((t) => matchesTemplate(t, query)) : [],
        [state, query],
    );

    if (state.status === "loading") {
        return <p role="status" className="flex items-center justify-center gap-2 py-6 text-xs text-neutral-500"><LoaderCircle className="size-4 animate-spin" /> Memuat template…</p>;
    }
    if (state.status === "error") {
        return (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
                <p role="alert" className="text-xs text-neutral-600">{state.error}</p>
                <StudioButton onClick={retry}>Coba lagi</StudioButton>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <SearchInput value={search} placeholder="Cari makanan, minuman, kosmetik…" onChange={(value) => {
                setSearch(value);
                setLimit(PAGE_SIZE);
            }} />
            <Description aria-live="polite">{results.length} template tersedia</Description>
            <div className="grid grid-cols-2 gap-2 max-[760px]:grid-cols-3">
                {results.slice(0, limit).map((t) => (
                    <button type="button" key={t.id} title={t.name} aria-label={`Gunakan template ${t.name}`}
                        className="group cursor-pointer overflow-hidden rounded-lg border bg-white text-left hover:border-orange-400"
                        onClick={() => onSelect(t)}>
                        <span className="block aspect-square bg-neutral-100 p-1.5">
                            <img src={templateAssetUrl(t.thumbnail)} alt="" loading="lazy" decoding="async" className="size-full object-contain transition-transform group-hover:scale-105" />
                        </span>
                        <span className="block truncate px-2 py-1.5 text-xs font-medium">{t.name}</span>
                    </button>
                ))}
            </div>
            {!results.length && <EmptyState>Template tidak ditemukan. Coba kata lain.</EmptyState>}
            {results.length > limit && <StudioButton className="w-full" onClick={() => setLimit((n) => n + PAGE_SIZE)}>Muat lagi</StudioButton>}
        </div>
    );
}
