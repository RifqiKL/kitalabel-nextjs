import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BisnisPage } from "@/containers/bisnis/BisnisPage";
import { bisnisPages, getBisnis } from "@/containers/bisnis/data";

export const instant = false;

export function generateStaticParams() {
  return bisnisPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getBisnis(slug);
  if (!page) return {};
  return {
    title: `Label ${page.name} | KitaLabel`,
    description: page.lead,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getBisnis(slug);
  if (!page) notFound();
  return <BisnisPage page={page} />;
}
