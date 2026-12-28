import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MaterialPage } from "@/containers/material/MaterialPage";
import { finishingPages, getFinishing } from "@/containers/material/data";

export const instant = false;

export function generateStaticParams() {
    return finishingPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const page = getFinishing(slug);
    if (!page) return {};
    return {
        title: `${page.name} | KitaLabel`,
        description: page.lead,
    };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const page = getFinishing(slug);
    if (!page) notFound();
    return <MaterialPage page={page} />;
}
