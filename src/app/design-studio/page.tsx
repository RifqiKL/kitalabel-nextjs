import type { Metadata } from "next";
import { Suspense } from "react";
import { DesignStudioLoader } from "@/containers/design-studio/DesignStudioLoader";

export const metadata: Metadata = {
    title: "Design Studio | KitaLabel",
    description: "Buat, preview, dan ekspor desain label custom KitaLabel.",
};

export default function DesignStudioPage() {
    return (
        <Suspense fallback={<div className="flex min-h-dvh items-center justify-center text-sm text-neutral-500">Memuat Design Studio…</div>}>
            <DesignStudioLoader />
        </Suspense>
    );
}
