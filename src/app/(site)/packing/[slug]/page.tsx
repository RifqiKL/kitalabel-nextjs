import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MaterialPage } from "@/containers/material/MaterialPage";
import { getPacking, packingPages } from "@/containers/material/data";

export const instant = false;

export function generateStaticParams() {
    return packingPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const page = getPacking(slug);
    if (!page) return {};
    return {
        title: `${page.name} | KitaLabel`,
        description: page.lead,
    };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const page = getPacking(slug);
    if (!page) notFound();
    return <MaterialPage page={page} />;
}
