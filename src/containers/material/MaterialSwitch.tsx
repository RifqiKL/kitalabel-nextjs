"use client";

import Image from "next/image";
import Link from "next/link";
import { FileCheck, Layers, Sparkles, type LucideIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { groupLabel, pageHref, pageLabel, type DetailPage, type MaterialIcon } from "./data";

const icons: Partial<Record<MaterialIcon, LucideIcon>> = {
    "file-check": FileCheck,
    layers: Layers,
    sparkles: Sparkles,
};

export function MaterialSwitch({ pages, current }: { pages: DetailPage[]; current: string }) {
    const barRef = useRef<HTMLElement>(null);
    const group = pages[0]?.group ?? "bahan";

    useEffect(() => {
        const reveal = () => {
            const bar = barRef.current;
            const active = bar?.querySelector<HTMLElement>("[aria-current='page']");
            if (!bar || !active) return;
            const barBox = bar.getBoundingClientRect();
            const itemBox = active.getBoundingClientRect();
            if (itemBox.left < barBox.left || itemBox.right > barBox.right) {
                bar.scrollLeft += itemBox.left - barBox.left - 8;
            }
        };
        reveal();
        window.addEventListener("resize", reveal);
        return () => window.removeEventListener("resize", reveal);
    }, [current]);

    return (
        <nav ref={barRef} aria-label={`${groupLabel[group]} lainnya`} className="mt-4 flex gap-2 overflow-x-auto p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {pages.map((page) => {
                const selected = page.slug === current;
                const Icon = page.group === "bahan" ? null : icons[page.icon];
                return (
                    <Link
                        key={page.slug}
                        href={pageHref(page)}
                        aria-current={selected ? "page" : undefined}
                        className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full border bg-white py-0 pr-4 pl-1.5 text-[13px] font-medium whitespace-nowrap hover:border-[#CACBCC] ${selected ? "border-[#FF8A00] bg-[#FFF4E6] font-semibold shadow-[inset_0_0_0_1px_#FF8A00]" : "border-[#EDEDED]"}`}
                    >
                        <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-[#FFE8CC]">
                            {page.group === "bahan" ? (
                                <Image src={page.swatch} alt="" width={32} height={32} className="size-full object-cover" style={{ transform: `scale(${page.zoom})`, transformOrigin: page.at }} />
                            ) : Icon ? (
                                <Icon aria-hidden="true" className="size-4" strokeWidth={1.8} />
                            ) : null}
                        </span>
                        {pageLabel(page)}
                    </Link>
                );
            })}
        </nav>
    );
}
