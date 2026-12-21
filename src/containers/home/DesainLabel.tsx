"use client";

import Image from "next/image";
import Link from "next/link";
import { Box, LayoutTemplate, Type, Upload, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Feature = { icon: LucideIcon, label: string, x: number, y: number, call: string };

const features: Feature[] = [
    { icon: LayoutTemplate, label: "Template siap pakai", x: 13, y: 47, call: "Mulai dari template siap pakai" },
    { icon: Upload, label: "Upload logo", x: 2.7, y: 43.5, call: "Upload logo & foto produk" },
    { icon: Type, label: "Edit di canvas", x: 61, y: 46, call: "Klik teks untuk ubah isi & warna" },
    { icon: Box, label: "Preview 3D", x: 87, y: 4.8, call: "Cek label di kemasan 3D" },
];

const drawRoom = (band: HTMLElement, stage: HTMLElement, room: SVGSVGElement) => {
    const bounds = band.getBoundingClientRect();
    const wall = stage.getBoundingClientRect();
    if (!wall.width) return;

    const left = wall.left - bounds.left;
    const top = wall.top - bounds.top;
    const right = left + wall.width;
    const bottom = top + wall.height;
    const point = (x: number, y: number, depth = 1) => {
        const originX = (left + right) / 2;
        const originY = (top + bottom) / 2;
        return `${(originX + (x - originX) * depth).toFixed(1)} ${(originY + (y - originY) * depth).toFixed(1)}`;
    };
    const face = (x1: number, y1: number, x2: number, y2: number) =>
        `M${point(x1, y1)}L${point(x2, y2)}L${point(x2, y2, 40)}L${point(x1, y1, 40)}Z`;

    const columns = Math.max(6, Math.round(wall.width / 100));
    const rows = Math.max(3, Math.round(wall.height / (wall.width / columns)));
    const columnWidth = wall.width / columns;
    const rowHeight = wall.height / rows;
    const edges: [number, number][] = [];
    for (let column = 0; column <= columns; column += 1) edges.push([left + column * columnWidth, top], [left + column * columnWidth, bottom]);
    for (let row = 1; row < rows; row += 1) edges.push([left, top + row * rowHeight], [right, top + row * rowHeight]);

    const rays = edges.map(([x, y]) => `M${point(x, y)}L${point(x, y, 40)}`).join("");
    const frames = [1.07, 1.17, 1.31, 1.5, 1.76, 2.1, 2.6]
        .map((depth) => `M${point(left, top, depth)}L${point(right, top, depth)}L${point(right, bottom, depth)}L${point(left, bottom, depth)}Z`)
        .join("");

    room.setAttribute("viewBox", `0 0 ${bounds.width} ${bounds.height}`);
    const set = (selector: string, attrs: Record<string, string | number>) => {
        room.querySelectorAll(selector).forEach((element) => {
            Object.entries(attrs).forEach(([name, value]) => element.setAttribute(name, String(value)));
        });
    };
    set(".r-top", { d: face(left, top, right, top) });
    set(".r-floor", { d: face(left, bottom, right, bottom) });
    set(".r-left", { d: face(left, top, left, bottom) });
    set(".r-right", { d: face(right, top, right, bottom) });
    set(".r-wall", { x: left, y: top, width: wall.width, height: wall.height });
    set(".r-lines", { d: rays + frames });
    set("#desainBackGrid", { x: left, y: top, width: columnWidth, height: rowHeight });
    set("#desainBackGrid path", { d: `M${columnWidth} 0H0V${rowHeight}` });
    set("#desainTopShade", { x1: 0, y1: 0, x2: 0, y2: top });
    set("#desainFloorShade", { x1: 0, y1: bottom, x2: 0, y2: bounds.height });
    set("#desainLeftShade", { x1: 0, y1: 0, x2: left, y2: 0 });
    set("#desainRightShade", { x1: right, y1: 0, x2: bounds.width, y2: 0 });
};

const placeCallout = (feature: Feature, win: HTMLElement, stage: HTMLElement, callout: HTMLElement) => {
    const width = callout.offsetWidth;
    const narrow = window.matchMedia("(max-width: 760px)").matches;
    const gap = narrow ? 24 : 34;
    const x = (feature.x / 100) * win.clientWidth;
    const min = 4 - win.offsetLeft;
    const max = stage.clientWidth - win.offsetLeft - width - 4;
    const options = feature.x > 70 ? [x - gap - width, x + gap] : [x + gap, x - gap - width];
    const beside = feature.y < 15 ? undefined : options.find((left) => left >= min && left <= max);
    callout.dataset.under = beside === undefined ? "true" : "false";
    callout.style.left = `${Math.min(max, Math.max(min, beside ?? x - width / 2))}px`;
    callout.style.top = `${feature.y}%`;
};

export const DesainLabel = () => {
    const bandRef = useRef<HTMLElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const roomRef = useRef<SVGSVGElement>(null);
    const winRef = useRef<HTMLDivElement>(null);
    const calloutRef = useRef<HTMLSpanElement>(null);
    const rowRef = useRef<HTMLDivElement>(null);
    const indexRef = useRef(-1);
    const reducedRef = useRef(false);
    const [index, setIndex] = useState(-1);
    const [cursor, setCursor] = useState({ x: 50, y: 70 });
    const [hot, setHot] = useState(false);
    const [calloutOn, setCalloutOn] = useState(false);
    const [press, setPress] = useState(false);
    const [seen, setSeen] = useState(false);
    const [paused, setPaused] = useState(false);
    const holds = useRef(0);

    const hold = (delta: number) => {
        holds.current = Math.max(0, holds.current + delta);
        setPaused(holds.current > 0);
    };

    useEffect(() => {
        const band = bandRef.current;
        const stage = stageRef.current;
        const room = roomRef.current;
        if (!band || !stage || !room) return;
        const draw = () => drawRoom(band, stage, room);
        const observer = new ResizeObserver(draw);
        observer.observe(band);
        observer.observe(stage);
        draw();
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const win = winRef.current;
        const stage = stageRef.current;
        if (!win || !stage) return;
        reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reducedRef.current) {
            win.style.setProperty("--rx", "0deg");
            win.style.setProperty("--sc", "1");
            return;
        }

        const tilt = () => {
            const rect = stage.getBoundingClientRect();
            const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight * 0.7)));
            win.style.setProperty("--rx", `${((1 - progress) * 14).toFixed(2)}deg`);
            win.style.setProperty("--sc", (0.92 + progress * 0.08).toFixed(3));
        };
        tilt();
        window.addEventListener("scroll", tilt, { passive: true });
        window.addEventListener("resize", tilt);
        return () => {
            window.removeEventListener("scroll", tilt);
            window.removeEventListener("resize", tilt);
        };
    }, []);

    useEffect(() => {
        const stage = stageRef.current;
        if (!stage) return;
        const observer = new IntersectionObserver((entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            setSeen(true);
            setIndex((current) => (current < 0 ? 0 : current));
            observer.disconnect();
        }, { threshold: 0.45 });
        observer.observe(stage);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        indexRef.current = index;
        if (index < 0) return;
        const feature = features[index];
        const frame = window.requestAnimationFrame(() => {
            setCursor({ x: feature.x, y: feature.y });
            setHot(false);
            setCalloutOn(false);
            setPress(false);
        });
        const row = rowRef.current;
        const button = row?.children[index] as HTMLElement | undefined;
        if (row && button && row.scrollWidth > row.clientWidth) {
            row.scrollTo({ left: button.offsetLeft - 16, behavior: reducedRef.current ? "auto" : "smooth" });
        }
        let release = 0;
        const wait = window.setTimeout(() => {
            setPress(true);
            setHot(true);
            setCalloutOn(true);
            const win = winRef.current;
            const stage = stageRef.current;
            const callout = calloutRef.current;
            if (win && stage && callout) placeCallout(feature, win, stage, callout);
            release = window.setTimeout(() => setPress(false), 180);
        }, reducedRef.current ? 0 : 750);
        return () => {
            window.cancelAnimationFrame(frame);
            window.clearTimeout(wait);
            window.clearTimeout(release);
        };
    }, [index]);

    useEffect(() => {
        const win = winRef.current;
        if (!win) return;
        const observer = new ResizeObserver(() => {
            const current = indexRef.current;
            const stage = stageRef.current;
            const callout = calloutRef.current;
            if (current < 0 || !stage || !callout || callout.dataset.on !== "true") return;
            placeCallout(features[current], win, stage, callout);
        });
        observer.observe(win);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!seen || paused || reducedRef.current) return;
        const timer = window.setInterval(() => {
            setIndex((current) => (current + 1) % features.length);
        }, 3800);
        return () => window.clearInterval(timer);
    }, [seen, paused, index]);

    const moveGlow = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.pointerType !== "mouse" || !stageRef.current) return;
        const rect = stageRef.current.getBoundingClientRect();
        stageRef.current.style.setProperty("--mx", `${((event.clientX - rect.left) / rect.width) * 100}%`);
        stageRef.current.style.setProperty("--my", `${((event.clientY - rect.top) / rect.height) * 100}%`);
    };

    return (
        <section
            ref={bandRef}
            id="desain-label"
            aria-labelledby="desain-label-heading"
            className="relative rounded-[40px] mx-4 mt-24 overflow-hidden py-16 text-white max-[760px]:py-12 bg-[radial-gradient(70%_90%_at_0%_0%,#4B57FF_0%,rgba(75,87,255,0)_60%),radial-gradient(60%_80%_at_100%_100%,#000A8F_0%,rgba(0,10,143,0)_65%),linear-gradient(160deg,#1A2BFF_0%,#0012FF_45%,#000FD6_100%)]"
        >
            <div aria-hidden="true" className="pointer-events-none absolute top-[-30%] left-1/2 h-[700px] w-[1100px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(255,255,255,0.16),transparent)]" />
            <svg ref={roomRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-70 max-[760px]:opacity-55">
                <defs>
                    <pattern id="desainBackGrid" patternUnits="userSpaceOnUse" width="100" height="100">
                        <path fill="none" stroke="white" strokeOpacity="0.15" d="M100 0H0V100" />
                    </pattern>
                    <radialGradient id="desainBackLight">
                        <stop stopColor="#8995ff" stopOpacity="0.62" />
                        <stop offset="1" stopColor="#6677ff" stopOpacity="0.22" />
                    </radialGradient>
                    <linearGradient id="desainTopShade" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#000661" stopOpacity="0.5" />
                        <stop offset="1" stopColor="#000661" stopOpacity="0.1" />
                    </linearGradient>
                    <linearGradient id="desainFloorShade" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#000661" stopOpacity="0.1" />
                        <stop offset="1" stopColor="#000661" stopOpacity="0.65" />
                    </linearGradient>
                    <linearGradient id="desainLeftShade" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#000661" stopOpacity="0.65" />
                        <stop offset="1" stopColor="#000661" stopOpacity="0.14" />
                    </linearGradient>
                    <linearGradient id="desainRightShade" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#000661" stopOpacity="0.14" />
                        <stop offset="1" stopColor="#000661" stopOpacity="0.65" />
                    </linearGradient>
                </defs>
                <path className="r-top" fill="url(#desainTopShade)" d="M0 0" />
                <path className="r-floor" fill="url(#desainFloorShade)" d="M0 0" />
                <path className="r-left" fill="url(#desainLeftShade)" d="M0 0" />
                <path className="r-right" fill="url(#desainRightShade)" d="M0 0" />
                <rect className="r-wall" fill="url(#desainBackLight)" x="0" y="0" width="0" height="0" />
                <rect className="r-wall" fill="url(#desainBackGrid)" stroke="white" strokeOpacity="0.34" x="0" y="0" width="0" height="0" />
                <path className="r-lines" fill="none" stroke="white" strokeOpacity="0.17" d="M0 0" />
            </svg>

            <div className="relative z-10 mx-auto w-full max-w-[1280px] px-8 max-[760px]:px-4">
                <div className="flex items-end justify-between gap-8 max-[1100px]:flex-col max-[1100px]:items-start max-[1100px]:gap-5">
                    <div className="flex max-w-[800px] flex-col gap-2.5">
                        <h2 id="desain-label-heading" className="text-[clamp(30px,3vw,44px)] leading-[1.12] font-bold tracking-[-1.2px]">Desain label sendiri, tanpa software.</h2>
                        <p className="text-[17px] leading-[26px] text-white/82">Upload logo, atur warna, lihat preview 3D. Langsung di browser.</p>
                    </div>
                    <Link href="/design-studio" className="inline-flex h-12 shrink-0 items-center rounded-full bg-[#FF8A00] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#E67C00]">Buat Desain Label</Link>
                </div>

                <div
                    ref={rowRef}
                    role="group"
                    aria-label="Fitur editor"
                    className="mt-7 flex flex-wrap gap-2 max-[760px]:-mx-4 max-[760px]:mt-5 max-[760px]:flex-nowrap max-[760px]:overflow-x-auto max-[760px]:px-4 max-[760px]:[scrollbar-width:none]"
                    onMouseEnter={() => hold(1)}
                    onMouseLeave={() => hold(-1)}
                    onFocus={() => hold(1)}
                    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) hold(-1); }}
                >
                    {features.map((feature, featureIndex) => {
                        const Icon = feature.icon;
                        const selected = featureIndex === index;
                        return (
                            <button
                                key={feature.label}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => { if (featureIndex !== index) setIndex(featureIndex); }}
                                className="inline-flex h-12 shrink-0 items-center gap-2.5 rounded-full bg-white/10 pr-[18px] pl-1.5 text-sm font-medium text-white transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] hover:bg-white/18 active:scale-[0.96] aria-pressed:bg-white aria-pressed:text-black max-[760px]:h-11 max-[760px]:text-[13px]"
                            >
                                <span className={`grid size-9 place-items-center rounded-full p-[9px] transition-[background-color,color] duration-300 max-[760px]:size-8 max-[760px]:p-2 ${selected ? "bg-[#FF8A00] text-black" : "bg-white/14 text-white"}`}>
                                    <Icon aria-hidden="true" strokeWidth={1.8} className="size-full" />
                                </span>
                                {feature.label}
                            </button>
                        );
                    })}
                </div>

                <div
                    ref={stageRef}
                    className="group relative mt-5 flex justify-center px-5 max-[760px]:mt-4 max-[760px]:px-2.5"
                    onPointerMove={moveGlow}
                    onMouseEnter={() => hold(1)}
                    onMouseLeave={() => hold(-1)}
                >
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_circle_at_var(--mx,50%)_var(--my,50%),rgba(255,255,255,0.14),transparent_60%)] opacity-0 transition-opacity duration-[400ms] group-hover:opacity-100" />
                    <div
                        ref={winRef}
                        className="relative w-[min(100%,1126px,max(720px,calc(-882px+210vh)))] min-w-0 aspect-[1126/550] rounded-xl bg-white p-3 shadow-[0_40px_80px_-30px_rgba(0,0,40,0.6)] transition-transform duration-200 ease-linear [transform-style:preserve-3d] max-[760px]:rounded-[10px] max-[760px]:p-1.5"
                        style={{ transform: "rotateX(var(--rx, 14deg)) scale(var(--sc, 0.92))" }}
                    >
                        <Image
                            src="/desain/editor.webp"
                            alt="Editor desain label KitaLabel"
                            width={1126}
                            height={550}
                            className="absolute inset-3 h-[calc(100%-24px)] w-[calc(100%-24px)] rounded object-cover object-left-top max-[760px]:inset-1.5 max-[760px]:h-[calc(100%-12px)] max-[760px]:w-[calc(100%-12px)]"
                        />
                        <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute z-[3] size-11 -mt-[22px] -ml-[22px] rounded-full border-2 border-[#FF8A00] bg-[rgba(255,138,0,0.16)] transition-[opacity,transform] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] after:absolute after:inset-[-2px] after:rounded-full after:border-2 after:border-[#FF8A00] after:opacity-0 max-[760px]:size-[30px] max-[760px]:-mt-[15px] max-[760px]:-ml-[15px] motion-reduce:after:animate-none ${hot ? "scale-100 opacity-100 after:animate-ping after:opacity-100" : "scale-[0.4] opacity-0"}`}
                            style={{ left: `${features[Math.max(index, 0)].x}%`, top: `${features[Math.max(index, 0)].y}%` }}
                        />
                        <span
                            ref={calloutRef}
                            data-on={calloutOn ? "true" : "false"}
                            aria-live="polite"
                            className={`pointer-events-none absolute z-[5] -mt-[18px] rounded-full bg-black px-3.5 py-2 text-[13px] leading-5 font-semibold whitespace-nowrap text-white shadow-[0_12px_24px_-12px_rgba(0,0,0,0.5)] transition-[opacity,transform] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] data-[under=true]:mt-[30px] max-[760px]:-mt-3.5 max-[760px]:px-2.5 max-[760px]:py-[5px] max-[760px]:text-[11px] max-[760px]:leading-4 max-[760px]:data-[under=true]:mt-[22px] motion-reduce:transition-none ${calloutOn ? "translate-x-0 opacity-100" : "-translate-x-1.5 opacity-0"}`}
                        >
                            {index >= 0 ? features[index].call : ""}
                        </span>
                        <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute z-[4] size-[26px] -mt-[3px] -ml-[3px] drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)] transition-[left,top,transform] duration-[750ms] ease-[cubic-bezier(0.6,0.05,0.25,1)] max-[760px]:size-5 motion-reduce:transition-none ${press ? "scale-80" : ""}`}
                            style={{ left: `${cursor.x}%`, top: `${cursor.y}%` }}
                        >
                            <svg viewBox="0 0 24 24" className="size-full fill-black stroke-white stroke-[1.6] [stroke-linejoin:round]">
                                <path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z" />
                            </svg>
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
};
