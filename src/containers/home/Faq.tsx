"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "cn";
import { FileCheck, Headset, Layers, Ruler, Truck, Wallet, type LucideIcon } from "lucide-react";
import React, { useRef } from "react";

const faqItems: { q: string, a: string, icon: LucideIcon }[] = [
    {
        q: "Berapa minimal order?",
        a: "Minimal nilai pesanan Rp1.000.000, sekitar 1.000 pcs untuk kebanyakan ukuran.",
        icon: Wallet,
    },
    {
        q: "Bahan apa saja yang tersedia?",
        a: "Paper, Synthetic, Film White, Film Silver, Film Transparan, dan Pearlized.",
        icon: Layers,
    },
    {
        q: "Sheet atau roll, apa bedanya?",
        a: "Sheet untuk tempel manual. Roll untuk mesin aplikator atau volume besar.",
        icon: Ruler,
    },
    {
        q: "Bisa lihat desain sebelum dicetak?",
        a: "Bisa. Kamu menyetujui proof digital dulu, baru produksi dimulai.",
        icon: FileCheck,
    },
    {
        q: "Pesanan besar bagaimana?",
        a: "Di atas Rp5.000.000, tim sales kami siapkan penawaran khusus.",
        icon: Headset,
    },
    {
        q: "Bisa kirim ke luar kota?",
        a: "Bisa, ke seluruh Indonesia dengan nomor resi.",
        icon: Truck,
    },
]

const iconTints = ['bg-[#FFE6CC]', 'bg-[#E4E7FF]', 'bg-[#FFF1C7]', 'bg-[#DDF1E4]', 'bg-[#FFE1E7]', 'bg-[#DCEEFB]'];
const fallbackIcons = [Wallet, Layers, Ruler, FileCheck, Headset, Truck];

export type FaqItem = { q: string; a: string; icon?: LucideIcon };

export const Faq = ({
    items = faqItems,
    className = ""
}: { items?: FaqItem[], className?: string }) => {
    const sectionRef = useRef<HTMLElement | null>(null);

    const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType !== "mouse" || !sectionRef.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        sectionRef.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        sectionRef.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };


    return (
        <section className={cn("mt-24", className)}>
            <section
                ref={sectionRef}
                aria-labelledby="faq-heading"
                onPointerMove={handlePointerMove}
                className="relative overflow-hidden rounded-[40px] bg-[#F9F9FB] py-24 text-black"
            >
                {/* Cursor glow */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(520px_circle_at_var(--mx,50%)_var(--my,28%),rgba(0,18,255,0.085),transparent_62%)]"
                />
                {/* Grid */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(0,6,26,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(0,6,26,0.055)_1px,transparent_1px)] bg-size-[36px_36px] [mask-image:radial-gradient(80%_70%_at_50%_35%,#000_15%,transparent_78%)] md:bg-size-[48px_48px]"
                />

                <div className="container relative z-10 mx-auto max-w-[1280px] px-8">
                    <div className="flex flex-col items-center gap-7 text-center">
                        <div className="flex flex-col items-center">
                            <span className="inline-flex h-[30px] items-center gap-[9px] rounded-full border border-[#EDEDED] bg-white px-3.5 text-[13px] font-medium shadow-[0_1px_2px_rgba(0,6,26,0.06)]">
                                <span className="relative flex size-[7px]">
                                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#FF8A00] opacity-75 motion-reduce:animate-none" />
                                    <span className="relative inline-flex size-[7px] rounded-full bg-[#FF8A00]" />
                                </span>
                                FAQ
                            </span>
                            <h2 id="faq-heading" className="mt-3.5 text-[clamp(30px,3vw,44px)] font-bold leading-[1.12] tracking-[-1.2px]">
                                Pertanyaan yang sering ditanyakan.
                            </h2>
                        </div>

                        <Accordion className="w-full max-w-[884px] gap-3">
                            {items.map((item, i) => {
                                const Icon = item.icon ?? fallbackIcons[i % fallbackIcons.length];
                                return (
                                    <AccordionItem
                                        key={item.q}
                                        value={item.q}
                                        className="rounded-[20px] border border-[#EDEDED] bg-white shadow-[0_18px_30px_-26px_rgba(0,6,26,0.22)] transition-[border-color,box-shadow,transform] duration-300 ease-[cubic-bezier(.2,.7,.2,1)] not-last:border-b hover:-translate-y-0.5 hover:border-[#CACBCC] data-open:border-[rgba(255,138,0,0.75)] data-open:hover:border-[rgba(255,138,0,0.75)] data-open:shadow-[0_22px_38px_-26px_rgba(255,138,0,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                                    >
                                        <AccordionTrigger className="items-center gap-3 rounded-[20px] py-3.5 pr-3.5 pl-3 text-[15px] font-semibold leading-[22px] text-black hover:no-underline md:gap-3.5 md:py-4 md:pr-5 md:pl-4 md:text-base **:data-[slot=accordion-trigger-icon]:size-5 **:data-[slot=accordion-trigger-icon]:text-black">
                                            <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-xl p-[9px] md:size-10 md:p-2.5 ${iconTints[i % iconTints.length]}`}>
                                                <Icon strokeWidth={1.8} className="size-full text-black" />
                                            </span>
                                            <span className="flex-1 text-start">{item.q}</span>
                                        </AccordionTrigger>
                                        <AccordionContent className="pr-4 pb-4 pl-[60px] text-start text-[15px] leading-6 text-[#333333] md:pr-5 md:pb-5 md:pl-[70px]">{item.a}</AccordionContent>
                                    </AccordionItem>
                                );
                            })}
                        </Accordion>
                    </div>
                </div>
            </section>
        </section>
    )
}
