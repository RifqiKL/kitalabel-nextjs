"use client";

import Image from "next/image";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Story } from "./data";

export function StoryCarousel({ stories }: { stories: Story[] }) {
    const trackRef = useRef<HTMLDivElement>(null);
    const tabsRef = useRef<HTMLDivElement>(null);
    const indexRef = useRef(0);
    const [index, setIndex] = useState(0);
    const many = stories.length > 1;

    const show = (next: number) => {
        const count = stories.length;
        const at = (next + count) % count;
        indexRef.current = at;
        setIndex(at);
        const track = trackRef.current;
        const slides = track?.querySelectorAll<HTMLElement>("[data-slide]");
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (track && slides && slides[at] && slides[0]) {
            track.scrollTo({ left: slides[at].offsetLeft - slides[0].offsetLeft, behavior: reduced ? "auto" : "smooth" });
        }
        const tab = tabsRef.current?.querySelectorAll<HTMLElement>("[data-tab]")[at];
        const bar = tab?.parentElement;
        if (tab && bar) bar.scrollTo({ left: tab.offsetLeft - bar.offsetLeft - 8, behavior: reduced ? "auto" : "smooth" });
    };

    useEffect(() => {
        const track = trackRef.current;
        if (!track || stories.length < 2) return;
        let settle = 0;
        const onScroll = () => {
            window.clearTimeout(settle);
            settle = window.setTimeout(() => {
                const slides = [...track.querySelectorAll<HTMLElement>("[data-slide]")];
                if (slides.length < 2) return;
                const step = slides[1].offsetLeft - slides[0].offsetLeft;
                if (!step) return;
                const at = Math.round(track.scrollLeft / step);
                if (slides[at] && at !== indexRef.current) {
                    indexRef.current = at;
                    setIndex(at);
                }
            }, 120);
        };
        const onResize = () => {
            const slides = [...track.querySelectorAll<HTMLElement>("[data-slide]")];
            const at = indexRef.current;
            if (slides[at] && slides[0]) track.scrollTo({ left: slides[at].offsetLeft - slides[0].offsetLeft, behavior: "auto" });
        };
        track.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize);
        return () => {
            window.clearTimeout(settle);
            track.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onResize);
        };
    }, [stories.length]);

    return (
        <div className="mt-6 max-[900px]:[--h:300px] max-[700px]:[--h:240px] max-[760px]:flex max-[760px]:flex-col">
            <div
                ref={trackRef}
                tabIndex={0}
                aria-label="Studi kasus"
                onKeyDown={(event) => {
                    if (!many) return;
                    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                        event.preventDefault();
                        show(indexRef.current + (event.key === "ArrowRight" ? 1 : -1));
                    }
                }}
                className="flex snap-x snap-mandatory gap-4 overflow-x-auto rounded-[28px] [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black max-[760px]:rounded-[20px] motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden"
            >
                {stories.map((story, storyIndex) => (
                    <article
                        key={story.id}
                        data-slide
                        aria-hidden={many ? storyIndex !== index : undefined}
                        inert={many ? storyIndex !== index : undefined}
                        className="grid w-full shrink-0 snap-start snap-always grid-cols-[var(--h,360px)_minmax(0,1fr)] overflow-hidden rounded-[28px] bg-[#F6F6F6] max-[760px]:rounded-[20px] max-[560px]:grid-cols-1"
                    >
                        <div className="relative aspect-square w-[var(--h,360px)] self-center max-[560px]:w-full max-[560px]:max-w-[420px] max-[560px]:justify-self-center">
                            <Image src={story.photo} alt={`Produk ${story.brand}`} fill sizes="360px" className="object-cover" style={{ objectPosition: `50% ${story.focus}` }} />
                        </div>
                        <div className="flex flex-col justify-center gap-3 px-7 py-5 max-[560px]:justify-start max-[560px]:p-4">
                            <div className="flex items-center gap-3">
                                <Image src={story.avatar} alt="" width={48} height={48} className="size-12 rounded-full object-cover" />
                                <span>
                                    <b className="block text-[15px] leading-5">{story.brand}</b>
                                    <small className="block text-xs leading-[18px] text-[#62666D]">{story.who}</small>
                                </span>
                            </div>
                            <h3 className="text-lg leading-[26px] font-bold tracking-[-0.3px] max-[560px]:text-[17px] max-[560px]:leading-6">{story.title}</h3>
                            <blockquote className="m-0 text-sm leading-[22px] text-[#222]">“{story.quote}”</blockquote>
                            <div className={`grid gap-2.5 ${story.before ? "grid-cols-2 max-[900px]:grid-cols-1" : "grid-cols-1"}`}>
                                {story.before && (
                                    <div className="rounded-2xl bg-white px-3.5 py-3">
                                        <h4 className="mb-1.5 text-xs font-semibold tracking-[0.04em] text-[#62666D] uppercase">Sebelumnya</h4>
                                        <p className="text-[13px] leading-5">{story.before}</p>
                                    </div>
                                )}
                                <div className="rounded-2xl bg-white px-3.5 py-3">
                                    <h4 className="mb-1.5 text-xs font-semibold tracking-[0.04em] text-[#62666D] uppercase">Setelah cetak di KitaLabel</h4>
                                    <ul className="grid gap-1">
                                        {story.after.map((item) => (
                                            <li key={item} className="flex gap-2 text-[13px] leading-5">
                                                <Check aria-hidden="true" strokeWidth={2} className="mt-0.5 size-4 shrink-0 text-[#1B8A47]" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </article>
                ))}
            </div>

            {many && (
                <div className="mt-3.5 flex items-center justify-between gap-3 max-[760px]:order-first max-[760px]:mt-0 max-[760px]:mb-3 max-[760px]:flex-col max-[760px]:items-stretch max-[760px]:gap-2">
                    <div ref={tabsRef} className="flex min-w-0 gap-2 overflow-x-auto p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {stories.map((story, storyIndex) => (
                            <button
                                key={story.id}
                                type="button"
                                data-tab
                                aria-pressed={storyIndex === index}
                                onClick={() => show(storyIndex)}
                                className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-[#EDEDED] bg-white py-0 pr-4 pl-1.5 text-[13px] font-medium hover:border-[#CACBCC] aria-pressed:border-[#FF8A00] aria-pressed:bg-[#FFF4E6] aria-pressed:font-semibold aria-pressed:shadow-[inset_0_0_0_1px_#FF8A00]"
                            >
                                <Image src={story.avatar} alt="" width={32} height={32} className="size-8 rounded-full object-cover" />
                                {story.brand}
                            </button>
                        ))}
                    </div>
                    <div className="flex shrink-0 items-center gap-2 max-[760px]:justify-end">
                        <span className="mr-1 text-[13px] whitespace-nowrap text-[#62666D] max-[760px]:mr-auto">{index + 1} dari {stories.length}</span>
                        <button type="button" aria-label="Cerita sebelumnya" onClick={() => show(index - 1)} className="grid size-11 place-items-center rounded-full border border-[#EDEDED] bg-white hover:border-[#FF8A00] hover:bg-[#FFF4E6]">
                            <ChevronLeft aria-hidden="true" className="size-[18px]" strokeWidth={1.8} />
                        </button>
                        <button type="button" aria-label="Cerita berikutnya" onClick={() => show(index + 1)} className="grid size-11 place-items-center rounded-full border border-[#EDEDED] bg-white hover:border-[#FF8A00] hover:bg-[#FFF4E6]">
                            <ChevronRight aria-hidden="true" className="size-[18px]" strokeWidth={1.8} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
