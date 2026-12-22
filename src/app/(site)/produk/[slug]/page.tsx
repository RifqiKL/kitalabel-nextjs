import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProdukPage } from "@/containers/produk/ProdukPage";
import { getProduk, produkPages } from "@/containers/produk/data";

export const instant = false;

export function generateStaticParams() {
    return produkPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const page = getProduk(slug);
    if (!page) return {};
    return {
        title: `${page.title} | KitaLabel`,
        description: page.lead,
    };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const page = getProduk(slug);
    if (!page) notFound();
    return <ProdukPage page={page} />;
}
