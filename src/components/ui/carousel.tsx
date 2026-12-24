"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "cn";

type CarouselProps = {
    children: ReactNode;
    label: string;
    className?: string;
    trackClassName?: string;
};

const buttonClass = "absolute top-1/2 z-[3] grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/92 text-black shadow-[0_2px_10px_rgba(10,10,10,0.15)] transition-[opacity,transform,box-shadow] duration-200 hover:scale-[1.08] hover:shadow-[0_6px_18px_rgba(10,10,10,0.2)] active:scale-95 disabled:pointer-events-none disabled:scale-80 disabled:opacity-0";

export function Carousel({ children, label, className, trackClassName }: CarouselProps) {
    const viewportRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef({ down: false, startX: 0, startLeft: 0, moved: false });
    const [canPrev, setCanPrev] = useState(false);
    const [canNext, setCanNext] = useState(true);

    const sync = () => {
        const viewport = viewportRef.current;
        if (!viewport) return;
        const max = viewport.scrollWidth - viewport.clientWidth - 2;
        const nextPrev = viewport.scrollLeft > 2;
        const nextNext = max > 0 && viewport.scrollLeft < max;
        setCanPrev((current) => current === nextPrev ? current : nextPrev);
        setCanNext((current) => current === nextNext ? current : nextNext);
    };

    const scrollByStep = (direction: -1 | 1) => {
        const viewport = viewportRef.current;
        if (!viewport) return;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const step = Math.max(300, viewport.clientWidth * 0.8);
        viewport.scrollBy({ left: direction * step, behavior: reduce ? "auto" : "smooth" });
    };

    useEffect(() => {
        const viewport = viewportRef.current;
        if (!viewport) return;
        const frame = window.requestAnimationFrame(sync);
        viewport.addEventListener("scroll", sync, { passive: true });
        const observer = new ResizeObserver(sync);
        observer.observe(viewport);
        return () => {
            window.cancelAnimationFrame(frame);
            viewport.removeEventListener("scroll", sync);
            observer.disconnect();
        };
    }, [children]);

    return (
        <div className={cn("relative", className)} role="region" aria-roledescription="carousel" aria-label={label}>
            <div
                ref={viewportRef}
                tabIndex={0}
                className="cursor-grab overflow-x-auto overflow-y-hidden rounded-2xl py-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black [&::-webkit-scrollbar]:hidden data-[dragging=true]:cursor-grabbing data-[dragging=true]:scroll-auto data-[dragging=true]:[&_*]:pointer-events-none"
                onKeyDown={(event) => {
                    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                        event.preventDefault();
                        scrollByStep(event.key === "ArrowRight" ? 1 : -1);
                    }
                }}
                onPointerDown={(event) => {
                    if (event.pointerType !== "mouse" || event.button !== 0) return;
                    const viewport = viewportRef.current;
                    if (!viewport) return;
                    dragRef.current = { down: true, startX: event.clientX, startLeft: viewport.scrollLeft, moved: false };
                }}
                onPointerMove={(event) => {
                    const drag = dragRef.current;
                    const viewport = viewportRef.current;
                    if (!drag.down || !viewport) return;
                    const dx = event.clientX - drag.startX;
                    if (Math.abs(dx) > 4) {
                        drag.moved = true;
                        viewport.dataset.dragging = "true";
                        viewport.setPointerCapture(event.pointerId);
                    }
                    if (drag.moved) viewport.scrollLeft = drag.startLeft - dx;
                }}
                onPointerUp={(event) => {
                    const viewport = viewportRef.current;
                    dragRef.current.down = false;
                    if (viewport) {
                        viewport.dataset.dragging = "false";
                        if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
                    }
                    sync();
                }}
                onPointerCancel={() => {
                    const viewport = viewportRef.current;
                    dragRef.current.down = false;
                    if (viewport) viewport.dataset.dragging = "false";
                    sync();
                }}
                onClickCapture={(event) => {
                    if (!dragRef.current.moved) return;
                    event.preventDefault();
                    event.stopPropagation();
                    dragRef.current.moved = false;
                }}
            >
                <div className={cn("flex w-max items-stretch gap-4", trackClassName)}>
                    {Children.map(children, (child, index) => (
                        <div role="group" aria-roledescription="slide" aria-label={`${index + 1} dari ${Children.count(children)}`} className="flex shrink-0">
                            {child}
                        </div>
                    ))}
                </div>
            </div>

            <div aria-hidden="true" className={cn("pointer-events-none absolute inset-y-0 -right-2 z-[2] w-[140px] bg-[linear-gradient(270deg,#fff,rgba(255,255,255,0))] transition-opacity duration-300", canNext ? "opacity-100" : "opacity-0")} />

            <button type="button" aria-label="Sebelumnya" disabled={!canPrev} className={cn(buttonClass, "left-4")} onClick={() => scrollByStep(-1)}>
                <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={1.8} />
            </button>
            <button type="button" aria-label="Berikutnya" disabled={!canNext} className={cn(buttonClass, "right-4")} onClick={() => scrollByStep(1)}>
                <ChevronRight aria-hidden="true" className="size-5" strokeWidth={1.8} />
            </button>
        </div>
    );
}
