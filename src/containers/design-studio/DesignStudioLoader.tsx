"use client";

import dynamic from "next/dynamic";

const DesignStudio = dynamic(() => import("./DesignStudio"), {
    ssr: false,
    loading: () => <div className="flex min-h-dvh items-center justify-center text-sm text-neutral-500">Memuat Design Studio…</div>,
});

export function DesignStudioLoader() {
    return <DesignStudio />;
}
