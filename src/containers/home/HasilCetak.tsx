"use client";

import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";

type HasilProduct = { label: string, image: string };
type HasilRow = { label: string, dir: 1 | -1, secs: number, start: number, products: HasilProduct[] };

const hasilRows: HasilRow[] = [
    {
        label: 'baris pertama',
        dir: 1,
        secs: 75,
        start: 0,
        products: [
            { label: 'Label sampo anak', image: '/hasil-cetak/row1/label-sampo-anak.webp' },
            { label: 'Label minuman', image: '/hasil-cetak/row1/label-minuman.webp' },
            { label: 'Label makanan', image: '/hasil-cetak/row1/label-makanan.webp' },
            { label: 'Label kosmetik', image: '/hasil-cetak/row1/label-kosmetik.webp' },
            { label: 'Label kaleng', image: '/hasil-cetak/row1/label-kaleng.webp' },
            { label: 'Label roll', image: '/hasil-cetak/row1/label-roll.webp' },
            { label: 'Label otomotif', image: '/hasil-cetak/row1/label-otomotif.webp' },
            { label: 'Label essential oil', image: '/hasil-cetak/row1/label-essential-oil.webp' },
        ],
    },
    {
        label: 'baris kedua',
        dir: -1,
        secs: 85,
        start: 0.35,
        products: [
            { label: 'Label makanan', image: '/hasil-cetak/row2/label-makanan-toples.webp' },
            { label: 'Label minuman', image: '/hasil-cetak/row2/label-minuman-jus.webp' },
            { label: 'Label makanan', image: '/hasil-cetak/row2/label-makanan-madu.webp' },
            { label: 'Label body wash', image: '/hasil-cetak/row2/label-body-wash.webp' },
            { label: 'Label minuman', image: '/hasil-cetak/row2/label-minuman.webp' },
            { label: 'Label kemasan', image: '/hasil-cetak/row2/label-kemasan.webp' },
            { label: 'Label obat', image: '/hasil-cetak/row2/label-obat.webp' },
        ],
    },
];

export const HasilCetak = () => {
    const sectionRef = useRef<HTMLElement | null>(null);
    const rowsRef = useRef<HTMLDivElement | null>(null);
    const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
    const [visible, setVisible] = useState(false);

    const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType !== "mouse" || !sectionRef.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        sectionRef.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        sectionRef.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };

    // Rows drift on their own and can also be scrolled by hand (swipe, trackpad, mouse drag, arrow keys).
    // Each row holds three copies of its set, and scrollLeft is kept within the middle copy so it never hits an edge.
    useEffect(() => {
        const box = rowsRef.current;
        if (!box) return;

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const rows = hasilRows.flatMap((row, i) => {
            const el = rowRefs.current[i];
            const track = el?.firstElementChild as HTMLElement | null;
            if (!el || !track) return [];
            return [{ el, track, n: row.products.length, dir: row.dir, secs: row.secs, start: row.start, set: 0, pos: 0, wrote: 0, scrolled: 0 }];
        });
        type Row = (typeof rows)[number];

        let hover = false, focus = false, touching = false, idleAt = 0, seen = false, last = 0, frame = 0;
        let drag: { r: Row, x: number, from: number } | null = null;

        const write = (r: Row, x: number) => {
            r.el.scrollLeft = x;
            r.pos = x;
            r.wrote = r.el.scrollLeft;
        };
        const wrap = (r: Row) => {
            const x = r.el.scrollLeft;
            const to = x < r.set * 0.5 ? x + r.set : x >= r.set * 1.5 ? x - r.set : x;
            if (to === x) return 0;
            write(r, to);
            return to - x;
        };
        const measure = () => rows.forEach((r) => {
            const children = r.track.children as HTMLCollectionOf<HTMLElement>;
            const set = children[r.n].offsetLeft - children[0].offsetLeft;
            if (set && set !== r.set) {
                r.set = set;
                write(r, set * (1 + r.start));
            }
        });
        const held = () => { idleAt = performance.now() + 2500; };

        const tick = (now: number) => {
            const dt = Math.min(now - (last || now), 64) / 1000;
            last = now;
            const run = !reduce && !hover && !focus && !touching && !drag && now > idleAt;
            rows.forEach((r) => {
                if (!r.set) return;
                if (run) {
                    // scrollLeft gets rounded, so the sub-pixel position is tracked separately in r.pos
                    r.pos += r.dir * r.set / r.secs * dt;
                    if (r.pos < r.set * 0.5) r.pos += r.set;
                    else if (r.pos >= r.set * 1.5) r.pos -= r.set;
                    r.el.scrollLeft = r.pos;
                    r.wrote = r.el.scrollLeft;
                } else {
                    if (!touching && !drag && now - r.scrolled > 150) wrap(r);
                    r.pos = r.el.scrollLeft;
                }
            });
            frame = seen ? requestAnimationFrame(tick) : 0;
        };

        const controller = new AbortController();
        const { signal } = controller;

        rows.forEach((r) => {
            r.el.addEventListener("scroll", () => {
                const x = r.el.scrollLeft;
                if (Math.abs(x - r.wrote) <= 2) return;
                r.scrolled = performance.now();
                r.wrote = x;
                held();
                if (x <= 2 || x >= r.el.scrollWidth - r.el.clientWidth - 2) wrap(r);
            }, { passive: true, signal });
            r.el.addEventListener("wheel", held, { passive: true, signal });
            r.el.addEventListener("pointerdown", (e) => {
                if (e.pointerType !== "mouse" || e.button !== 0) return;
                drag = { r, x: e.clientX, from: r.el.scrollLeft };
                r.el.setPointerCapture(e.pointerId);
                r.el.classList.add("cursor-grabbing", "select-none");
                e.preventDefault();
                r.el.focus({ preventScroll: true });
                focus = false;
            }, { signal });
            r.el.addEventListener("pointermove", (e) => {
                if (!drag || drag.r !== r) return;
                write(r, drag.from - (e.clientX - drag.x));
                drag.from += wrap(r);
            }, { signal });
            (["pointerup", "pointercancel", "lostpointercapture"] as const).forEach((type) => r.el.addEventListener(type, () => {
                if (!drag || drag.r !== r) return;
                drag = null;
                r.el.classList.remove("cursor-grabbing", "select-none");
                held();
            }, { signal }));
        });

        box.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; }, { signal });
        box.addEventListener("pointerleave", () => { hover = false; }, { signal });
        box.addEventListener("focusin", (e) => { focus = (e.target as HTMLElement).matches(":focus-visible"); }, { signal });
        box.addEventListener("focusout", () => { focus = false; }, { signal });
        box.addEventListener("keydown", (e) => { focus = true; if (e.key.startsWith("Arrow")) held(); }, { signal });
        box.addEventListener("touchstart", () => { touching = true; }, { passive: true, signal });
        (["touchend", "touchcancel"] as const).forEach((type) => box.addEventListener(type, () => { touching = false; held(); }, { passive: true, signal }));
        window.addEventListener("resize", measure, { signal });

        measure();

        const observer = new IntersectionObserver((entries) => {
            seen = entries[entries.length - 1].isIntersecting;
            if (!seen) return;
            setVisible(true);
            measure();
            if (!frame) {
                last = 0;
                frame = requestAnimationFrame(tick);
            }
        }, { rootMargin: "0px 0px 15% 0px" });
        observer.observe(box);

        return () => {
            controller.abort();
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <section className="mx-6">
            <section
                ref={sectionRef}
                aria-labelledby="hasil-cetak-heading"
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

                <div className="relative z-10 mx-auto max-w-[1280px] px-8">
                    <div className="flex flex-col items-center gap-[22px] text-center">
                        <div className="flex flex-col items-center">
                            <span className="inline-flex h-[30px] items-center gap-[9px] rounded-full border border-[#EDEDED] bg-white px-3.5 text-[13px] font-medium shadow-[0_1px_2px_rgba(0,6,26,0.06)]">
                                <span className="relative flex size-[7px]">
                                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#FF8A00] opacity-75 motion-reduce:animate-none" />
                                    <span className="relative inline-flex size-[7px] rounded-full bg-[#FF8A00]" />
                                </span>
                                Hasil cetak
                            </span>
                            <h2 id="hasil-cetak-heading" className="mt-3.5 text-[clamp(30px,3vw,44px)] font-bold leading-[1.12] tracking-[-1.2px]">
                                Lihat langsung hasil cetaknya.
                            </h2>
                            <p className="mx-auto max-w-[560px] pt-1 text-base leading-6 text-[#333333]">
                                Label buatan KitaLabel di produk nyata brand pelanggan kami.
                            </p>
                        </div>
                        <a
                            href="https://www.kitalabel.com/portofolio/"
                            target="_blank"
                            rel="noopener"
                            className="inline-flex h-8 items-center whitespace-nowrap rounded-full border border-[#CACBCC] bg-white px-3 text-[13px] tracking-[-0.26px] transition-colors duration-250 hover:border-black hover:bg-black hover:text-white"
                        >
                            Lihat portofolio
                        </a>
                    </div>
                </div>

                <div ref={rowsRef} className="relative z-10 mt-9 flex flex-col gap-3 md:mt-14 md:gap-5">
                    {hasilRows.map((row, rowIndex) => (
                        <div
                            key={row.label}
                            ref={(el) => { rowRefs.current[rowIndex] = el; }}
                            tabIndex={0}
                            role="group"
                            aria-label={`Contoh hasil cetak, ${row.label}. Geser untuk melihat lainnya.`}
                            className={`cursor-grab overflow-x-auto overflow-y-hidden overscroll-x-contain py-2.5 [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)] [scrollbar-width:none] transition-opacity duration-450 ease-[cubic-bezier(.2,.7,.2,1)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0012FF] motion-reduce:opacity-100 motion-reduce:[mask-image:none] [&::-webkit-scrollbar]:hidden ${visible ? "opacity-100" : "opacity-0"} ${rowIndex > 0 ? "delay-80" : ""}`}
                        >
                            <div className="flex w-max gap-3 md:gap-5">
                                {[0, 1, 2].map((copy) => row.products.map((product) => (
                                    <figure
                                        key={`${copy}-${product.image}`}
                                        aria-hidden={copy > 0 || undefined}
                                        className="group m-0 w-[172px] shrink-0 rounded-[20px] border border-[#EDEDED] bg-white p-1.5 shadow-[0_22px_36px_-28px_rgba(0,6,26,0.28)] transition-[translate,border-color,box-shadow] duration-350 ease-[cubic-bezier(.2,.7,.2,1)] hover:-translate-y-1.5 hover:border-[rgba(255,138,0,0.7)] hover:shadow-[0_28px_46px_-28px_rgba(255,138,0,0.45)] md:w-[250px] md:rounded-3xl md:p-2"
                                    >
                                        <div className="relative aspect-[5/6] overflow-hidden rounded-[14px] bg-[#EDEDED] md:rounded-2xl">
                                            <Image
                                                src={product.image}
                                                alt={copy === 0 ? `${product.label} hasil cetak KitaLabel` : ""}
                                                fill
                                                sizes="(min-width: 768px) 250px, 172px"
                                                draggable={false}
                                                className="object-cover transition-transform duration-900 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.06]"
                                            />
                                        </div>
                                        <figcaption className="px-1 pt-[9px] pb-[3px] text-[11px] font-medium leading-4 md:px-1.5 md:pt-3 md:pb-1 md:text-[13px] md:leading-5">
                                            {product.label}
                                        </figcaption>
                                    </figure>
                                )))}
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </section>
    )
}
