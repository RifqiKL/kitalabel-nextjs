"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Maximize, Minus, Plus } from "lucide-react";
import type { DesignEditor, EditorSnapshot } from "@/lib/design-editor";
import { BLEED_MM, PX_PER_MM, canvasSize, labelPath } from "@/models/design-studio";
import { IconButton, StudioButton } from "./StudioControls";

export function StudioCanvas({ editor, state, onContextMenu, onPrintGuide }: {
    editor: DesignEditor;
    state: EditorSnapshot;
    onContextMenu: (x: number, y: number) => void;
    onPrintGuide: () => void;
}) {
    const viewport = useRef<HTMLDivElement>(null);
    const host = useRef<HTMLDivElement>(null);
    const [draftGuide, setDraftGuide] = useState<{ axis: "x" | "y"; position: number } | null>(null);
    const spec = state.doc.spec;
    const variant = state.doc.variants[state.doc.active];
    const size = canvasSize(spec);
    const scale = state.zoom * (96 / 25.4) / PX_PER_MM;
    const displayW = Math.round(size.width * scale);
    const displayH = Math.round(size.height * scale);

    useEffect(() => {
        const element = viewport.current;
        const container = host.current;
        if (!element || !container || !editor.canvas.wrapperEl) return;
        container.appendChild(editor.canvas.wrapperEl);
        const observer = new ResizeObserver(() => {
            editor.setViewport(element.clientWidth, element.clientHeight);
        });
        observer.observe(element);
        editor.setViewport(element.clientWidth, element.clientHeight);
        const wheel = (e: WheelEvent) => {
            if (!e.ctrlKey && !e.metaKey) return;
            e.preventDefault();
            editor.setZoom(editor.zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
        };
        element.addEventListener("wheel", wheel, { passive: false });
        return () => {
            observer.disconnect();
            element.removeEventListener("wheel", wheel);
            editor.canvas.wrapperEl?.remove();
        };
    }, [editor]);

    const warnings: string[] = [];
    if (state.view.warnings) {
        for (const o of state.objects) {
            if (!o.visible) continue;
            // Backgrounds and decorative artwork intentionally extend past the bleed, so only text is checked.
            if (o.curve || o.type === "text" || o.type === "i-text" || o.type === "textbox") {
                const b = o.getBoundingRect(true, true);
                if ((b.left < -1 || b.top < -1 || b.left + b.width > size.width + 1 || b.top + b.height > size.height + 1)
                    && !warnings.includes("Ada teks di luar area cetak.")) warnings.push("Ada teks di luar area cetak.");
            }
            if (o.type === "image") {
                const src = o.getSrc?.() ?? "";
                const widthMm = o.width * Math.abs(o.scaleX) / PX_PER_MM;
                if (!src.startsWith("data:image/svg") && widthMm > 0 && o.width / widthMm * 25.4 < 150) {
                    if (!warnings.includes("Ada gambar dengan resolusi rendah (<150 DPI).")) warnings.push("Ada gambar dengan resolusi rendah (<150 DPI).");
                }
            }
        }
    }

    function startGuide(axis: "x" | "y", e: React.PointerEvent) {
        e.preventDefault();
        const rect = host.current?.getBoundingClientRect();
        if (!rect) return;
        const getPosition = (event: PointerEvent) => axis === "x"
            ? (event.clientX - rect.left) / rect.width * size.width / PX_PER_MM
            : (event.clientY - rect.top) / rect.height * size.height / PX_PER_MM;
        const move = (event: PointerEvent) => setDraftGuide({ axis, position: getPosition(event) });
        const up = (event: PointerEvent) => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            window.removeEventListener("pointercancel", cancel);
            setDraftGuide(null);
            const position = getPosition(event);
            const max = (axis === "x" ? size.width : size.height) / PX_PER_MM;
            if (position >= 0 && position <= max) void editor.addGuide(axis, position);
        };
        const cancel = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            window.removeEventListener("pointercancel", cancel);
            setDraftGuide(null);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", cancel);
    }

    const tickStep = (length: number, display: number) => {
        const pxPerMm = display / length;
        return [1, 2, 5, 10, 20, 50, 100].find((step) => step * pxPerMm >= 28) ?? 100;
    };
    const xStep = tickStep(spec.w, displayW);
    const yStep = tickStep(spec.h, displayH);
    const xTicks = Array.from({ length: Math.floor(spec.w / xStep) + 1 }, (_, i) => i * xStep);
    const yTicks = Array.from({ length: Math.floor(spec.h / yStep) + 1 }, (_, i) => i * yStep);
    const materialBackground = spec.material === "film_silver" ? "#d5d7da" : spec.material === "paper_white" ? "#fffdf7" : "#ffffff";

    return (
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
            {warnings.length > 0 && (
                <div role="status" className="flex shrink-0 flex-wrap gap-x-4 gap-y-1 border-b border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    {warnings.map((w) => <div key={w} className="flex items-center gap-2"><AlertTriangle className="size-3.5 shrink-0" />{w}</div>)}
                </div>
            )}
            <div ref={viewport} className="relative flex min-h-0 flex-1 overflow-auto bg-[#f7f7f6] py-12 before:shrink-0 before:basis-12 before:content-[''] after:shrink-0 after:basis-12 after:content-[''] max-[760px]:before:basis-6 max-[760px]:after:basis-6"
                onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) e.preventDefault(); }}
                onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files.length) void editor.uploadFiles(Array.from(e.dataTransfer.files));
                }}>
                <div className="relative m-auto shrink-0" style={{ width: displayW, height: displayH }}>
                    {state.view.ruler && (
                        <>
                            <div className="absolute z-5 touch-none text-[9px] text-[#777] select-none inset-x-0 -top-5.75 h-5.75 cursor-row-resize border-b border-[#ddd]" title="Seret untuk menambahkan garis panduan" onPointerDown={(e) => startGuide("y", e)}>
                                {xTicks.map((t) => <span key={t} className="absolute top-0.75 -translate-x-1/2" style={{ left: (t + BLEED_MM) * PX_PER_MM * scale }}>{t}</span>)}
                            </div>
                            <div className="absolute z-5 touch-none text-[9px] text-[#777] select-none inset-y-0 -left-6.75 w-6.75 cursor-col-resize border-r border-[#ddd]" title="Seret untuk menambahkan garis panduan" onPointerDown={(e) => startGuide("x", e)}>
                                {yTicks.map((t) => <span key={t} className="absolute right-1 -translate-y-1/2" style={{ top: (t + BLEED_MM) * PX_PER_MM * scale }}>{t}</span>)}
                            </div>
                        </>
                    )}
                    {state.view.dimensions && (
                        <>
                            <div className="absolute -top-10.75 w-full text-center text-[10px] text-[#666]">{spec.w} mm</div>
                            <div className="absolute top-1/2 left-full ml-2 -translate-y-1/2 text-[10px] text-[#666] [writing-mode:vertical-rl]">{spec.h} mm</div>
                        </>
                    )}
                    <svg className="pointer-events-none absolute inset-0 size-full" viewBox={`0 0 ${size.width} ${size.height}`} preserveAspectRatio="none" aria-hidden="true">
                        <defs>
                            <pattern id="ds-checker" width="16" height="16" patternUnits="userSpaceOnUse">
                                <rect width="16" height="16" fill="#fff" />
                                <path d="M0 0H8V8H0ZM8 8H16V16H8Z" fill="#e5e5e5" />
                            </pattern>
                        </defs>
                        <path d={labelPath(spec, BLEED_MM)} fill={variant.background === "transparent" ? (spec.material === "film_trans" ? "url(#ds-checker)" : materialBackground) : variant.background} />
                    </svg>
                    <div ref={host} className="absolute inset-0" onContextMenu={(e) => {
                        e.preventDefault();
                        onContextMenu(e.clientX, e.clientY);
                    }} />
                    <svg className="pointer-events-none absolute inset-0 size-full overflow-visible" viewBox={`0 0 ${size.width} ${size.height}`} preserveAspectRatio="none" aria-hidden="true">
                        <defs>
                            <pattern id="ds-grid" width={PX_PER_MM * (spec.w > 100 ? 5 : 1)} height={PX_PER_MM * (spec.w > 100 ? 5 : 1)} patternUnits="userSpaceOnUse" x={BLEED_MM * PX_PER_MM} y={BLEED_MM * PX_PER_MM}>
                                <path d={`M ${PX_PER_MM * (spec.w > 100 ? 5 : 1)} 0 H 0 V ${PX_PER_MM * (spec.w > 100 ? 5 : 1)}`} fill="none" stroke="#777" strokeOpacity=".22" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                            </pattern>
                            <clipPath id="ds-grid-clip"><path d={labelPath(spec, BLEED_MM)} /></clipPath>
                        </defs>
                        {(spec.shape === "Circle" || spec.shape === "Custom") && (
                            <path d={`M 0 0 H ${size.width} V ${size.height} H 0 Z ${labelPath(spec, BLEED_MM)}`} fill="#f7f7f6" fillOpacity=".85" fillRule="evenodd" />
                        )}
                        {state.view.grid && <rect width={size.width} height={size.height} fill="url(#ds-grid)" clipPath="url(#ds-grid-clip)" />}
                        {state.view.guides && (
                            <>
                                <path d={labelPath(spec, BLEED_MM)} fill="none" stroke="#555" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                                <path d={labelPath(spec)} fill="none" stroke="#ec00c8" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                                <path d={labelPath(spec, -BLEED_MM)} fill="none" stroke="#00c8d7" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                                {variant.guides.map((g) => (
                                    <line key={g.id}
                                        x1={g.axis === "x" ? g.position * PX_PER_MM : 0}
                                        x2={g.axis === "x" ? g.position * PX_PER_MM : size.width}
                                        y1={g.axis === "y" ? g.position * PX_PER_MM : 0}
                                        y2={g.axis === "y" ? g.position * PX_PER_MM : size.height}
                                        stroke="#3b82f6" strokeDasharray="5 3" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                                ))}
                                {draftGuide && (
                                    <line x1={draftGuide.axis === "x" ? draftGuide.position * PX_PER_MM : 0}
                                        x2={draftGuide.axis === "x" ? draftGuide.position * PX_PER_MM : size.width}
                                        y1={draftGuide.axis === "y" ? draftGuide.position * PX_PER_MM : 0}
                                        y2={draftGuide.axis === "y" ? draftGuide.position * PX_PER_MM : size.height}
                                        stroke="#3b82f6" vectorEffect="non-scaling-stroke" />
                                )}
                            </>
                        )}
                    </svg>
                </div>
            </div>
            <div className="flex items-center justify-between gap-2 bg-[#f7f7f6] px-3 py-2">
                <StudioButton onClick={onPrintGuide}>Panduan cetak</StudioButton>
                <div className="flex items-center rounded-lg border bg-white shadow-sm">
                    <IconButton aria-label="Fit canvas" title="Fit canvas" onClick={() => editor.setZoom("fit")}><Maximize /></IconButton>
                    <IconButton aria-label="Zoom out" onClick={() => editor.setZoom(state.zoom / 1.2)}><Minus /></IconButton>
                    <select aria-label="Zoom" className="h-8 bg-transparent px-1 text-xs outline-none" value={state.fit ? "fit" : String(state.zoom)} onChange={(e) => editor.setZoom(e.target.value === "fit" ? "fit" : Number(e.target.value))}>
                        <option value="fit">{state.fit ? `Fit (${Math.round(state.zoom * 100)}%)` : "Fit"}</option>
                        {!state.fit && ![0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4].includes(state.zoom) && <option value={String(state.zoom)}>{Math.round(state.zoom * 100)}%</option>}
                        {[0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4].map((z) => <option key={z} value={z}>{z * 100}%</option>)}
                    </select>
                    <IconButton aria-label="Zoom in" onClick={() => editor.setZoom(state.zoom * 1.2)}><Plus /></IconButton>
                </div>
            </div>
        </div>
    );
}
