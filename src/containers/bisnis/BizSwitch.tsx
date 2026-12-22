"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

export function BizSwitch({ pages, current }: { pages: { slug: string; name: string; icon: string }[]; current: string }) {
    const barRef = useRef<HTMLElement>(null);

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
        <nav ref={barRef} aria-label="Jenis bisnis lainnya" className="mt-4 flex gap-2 overflow-x-auto p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {pages.map((page) => {
                const selected = page.slug === current;
                return (
                    <Link
                        key={page.slug}
                        href={`/bisnis/${page.slug}`}
                        aria-current={selected ? "page" : undefined}
                        className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full border bg-white py-0 pr-4 pl-1.5 text-[13px] font-medium whitespace-nowrap hover:border-[#CACBCC] ${selected ? "border-[#FF8A00] bg-[#FFF4E6] font-semibold shadow-[inset_0_0_0_1px_#FF8A00]" : "border-[#EDEDED]"}`}
                    >
                        <Image src={page.icon} alt="" width={32} height={32} className="size-8 rounded-full bg-[#FFE8CC] object-cover" />
                        {page.name}
                    </Link>
                );
            })}
        </nav>
    );
}
