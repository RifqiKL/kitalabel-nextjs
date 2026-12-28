"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { Shot } from "./data";

export function ProductGallery({ shots, index, onIndex }: { shots: Shot[]; index?: number; onIndex?: (index: number) => void }) {
    const [inner, setInner] = useState(0);
    const current = index ?? inner;
    const setCurrent = (next: number) => {
        const wrapped = (next + shots.length) % shots.length;
        onIndex?.(wrapped);
        if (index === undefined) setInner(wrapped);
    };
    const shot = shots[current] ?? shots[0];

    return (
        <div className="min-[980px]:sticky min-[980px]:top-28">
            <div className="relative overflow-hidden rounded-[28px] bg-[#F6F1EA]" aria-label="Foto produk">
                <div className="relative aspect-square">
                    <Image src={shot.src} alt={shot.alt} fill priority sizes="(max-width: 900px) 100vw, 560px" className="object-cover" />
                </div>
                <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-black">{current + 1} / {shots.length}</span>
                {shots.length > 1 && (
                    <>
                        <button type="button" aria-label="Foto sebelumnya" onClick={() => setCurrent(current - 1)} className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white shadow-[0_8px_20px_-12px_rgba(0,6,26,0.45)]">
                            <ChevronLeft className="size-5" />
                        </button>
                        <button type="button" aria-label="Foto berikutnya" onClick={() => setCurrent(current + 1)} className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white shadow-[0_8px_20px_-12px_rgba(0,6,26,0.45)]">
                            <ChevronRight className="size-5" />
                        </button>
                    </>
                )}
            </div>
            {shots.length > 1 && (
                <div role="tablist" aria-label="Pilih foto" className="mt-3 flex gap-2 overflow-x-auto pb-1">
                    {shots.map((item, i) => (
                        <button
                            key={item.src}
                            type="button"
                            role="tab"
                            aria-label={`Foto ${i + 1}`}
                            aria-selected={i === current}
                            onClick={() => setCurrent(i)}
                            className={`relative size-16 shrink-0 overflow-hidden rounded-xl border ${i === current ? "border-[#FF8A00]" : "border-transparent"}`}
                        >
                            <Image src={item.src} alt="" fill sizes="64px" className="object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
