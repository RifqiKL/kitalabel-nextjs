import type { Metadata } from "next";
import { DesignStudioLoader } from "@/containers/design-studio/DesignStudioLoader";

export const metadata: Metadata = {
    title: "Design Studio | KitaLabel",
    description: "Buat, preview, dan ekspor desain label custom KitaLabel.",
};

export default function DesignStudioPage() {
    return <DesignStudioLoader />;
}
