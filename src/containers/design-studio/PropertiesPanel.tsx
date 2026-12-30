"use client";

import { useState } from "react";
import {
    AlignCenter, AlignHorizontalJustifyCenter, AlignHorizontalJustifyEnd, AlignHorizontalJustifyStart,
    AlignJustify, AlignLeft, AlignRight, AlignVerticalJustifyCenter, AlignVerticalJustifyEnd,
    AlignVerticalJustifyStart, Bold, Copy, FlipHorizontal2, FlipVertical2, Group,
    Italic, Maximize, Strikethrough, Trash2, Underline, Ungroup, X,
} from "lucide-react";
import type { DesignEditor, EditorSnapshot } from "@/lib/design-editor";
import type { FabricObject } from "@/lib/fabric";
import { BLEED_MM, PX_PER_MM } from "@/models/design-studio";
import { FONTS } from "@/lib/design-fonts";
import { ColorInput, Field, IconButton, Input, SectionTitle, Select, StudioButton, Textarea } from "./StudioControls";

function hex(value: unknown, fallback = "#000000"): string {
    const stops = (value as { colorStops?: { color: string }[] } | null)?.colorStops;
    if (stops?.length) return hex(stops[0].color, fallback);
    if (typeof value !== "string") return fallback;
    if (/^#[0-9a-f]{6}$/i.test(value)) return value;
    if (/^#[0-9a-f]{3}$/i.test(value)) return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
    const rgb = value.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (rgb) return `#${rgb.slice(1, 4).map((v) => Number(v).toString(16).padStart(2, "0")).join("")}`;
    return fallback;
}

function firstPaint(o: FabricObject): unknown {
    if (o.type === "group") {
        for (const child of o.getObjects()) {
            const value = firstPaint(child);
            if (value) return value;
        }
    }
    return o.type === "line" ? o.stroke : o.fill;
}

export function NumberField({ label, value, onCommit, min, max, step = 0.1 }: {
    label: string; value: number; onCommit: (value: number) => void; min?: number; max?: number; step?: number;
}) {
    const rounded = Number(value.toFixed(2));
    const [draft, setDraft] = useState<string | null>(null);
    const commit = () => {
        if (draft === null) return;
        const n = Number(draft);
        setDraft(null);
        if (draft.trim() === "" || !Number.isFinite(n)) return;
        if ((min !== undefined && n < min) || (max !== undefined && n > max)) return;
        if (n !== rounded) onCommit(n);
    };
    return (
        <Field>
            {label}
            <Input type="number" aria-label={label} value={draft ?? rounded} min={min} max={max} step={step}
                onChange={(e) => setDraft(e.target.value)} onBlur={commit}
                onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur();
                    if (e.key === "Escape") { setDraft(null); e.currentTarget.blur(); }
                }} />
        </Field>
    );
}

export function PropertiesPanel({ editor, state, onClose }: { editor: DesignEditor; state: EditorSnapshot; onClose: () => void }) {
    const o = state.active;
    const [keepRatio, setKeepRatio] = useState(true);
    if (!o) return null;
    const text = ["text", "textbox", "i-text"].includes(o.type);
    const curve = o.curve;
    const center = o.getCenterPoint();
    const bounds = o.getBoundingRect(true, true);
    const weight = curve ? curve.fontWeight : o.fontWeight;
    const bold = weight === "bold" || Number(weight) >= 600;
    // Template artwork is often scaled, so show sizes as they appear on the label.
    const scale = Math.abs(o.scaleY) || 1;
    const ptPerUnit = scale / PX_PER_MM * 72 / 25.4;
    const stroke = curve ? curve.stroke ?? null : o.stroke;
    const strokeWidth = (curve ? curve.strokeWidth : o.strokeWidth) || 0;

    return (
        <aside className="z-20 flex min-h-0 w-64 shrink-0 flex-col border-l border-neutral-200 bg-white max-[1100px]:absolute max-[1100px]:inset-y-0 max-[1100px]:right-0 max-[1100px]:shadow-[-8px_0_24px_#00000010] max-[760px]:bottom-12.5 max-[760px]:z-23 max-[760px]:w-[min(290px,90%)]" aria-label="Properties panel">
            <div className="flex items-center justify-between border-b px-4 py-3">
                <h2 className="text-sm font-semibold">{state.selected.length > 1 ? `${state.selected.length} objects selected` : "Properties"}</h2>
                <IconButton aria-label="Close properties" onClick={onClose}><X /></IconButton>
            </div>
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
                {o.type !== "activeSelection" && (
                    <Field>Nama layer
                        <Input key={`${o.id}-${o.name}`} defaultValue={o.name || ""} maxLength={100} onBlur={(e) => {
                            if (e.target.value !== o.name) void editor.updateLayer(o.id, "rename", e.target.value);
                        }} />
                    </Field>
                )}

                {(text || curve) && (
                    <section className="space-y-3">
                        <Field>Text
                            <Textarea key={`${o.id}-${curve?.text ?? o.text}`} rows={3} defaultValue={curve?.text ?? o.text ?? ""} onBlur={(e) => {
                                const value = e.target.value;
                                if (value !== (curve?.text ?? o.text)) void editor.updateSelected({ text: value });
                            }} />
                        </Field>
                        <Field>Font
                            <Select aria-label="Font" value={curve?.fontFamily ?? o.fontFamily} onChange={(e) => editor.updateSelected({ fontFamily: e.target.value })}>
                                {!FONTS.includes(curve?.fontFamily ?? o.fontFamily) && <option>{curve?.fontFamily ?? o.fontFamily}</option>}
                                {FONTS.map((font) => <option key={font} value={font} style={{ fontFamily: font }}>{font}</option>)}
                            </Select>
                        </Field>
                        <div className="grid grid-cols-2 gap-2">
                            <NumberField label="Font size (pt)" value={(curve?.fontSize ?? o.fontSize) * ptPerUnit} min={1} max={1000} onCommit={(v) => editor.updateSelected({ fontSize: v / ptPerUnit })} />
                            {curve ? (
                                <label className="flex items-center gap-2 self-end pb-2 text-xs">
                                    <input type="checkbox" checked={curve.reverse} onChange={(e) => editor.updateSelected({ reverse: e.target.checked })} /> Reverse curve
                                </label>
                            ) : (
                                <NumberField label="Line height" value={o.lineHeight} min={0.5} max={5} onCommit={(v) => editor.updateSelected({ lineHeight: v })} />
                            )}
                        </div>
                        {text && (
                            <>
                                <div className="flex flex-wrap gap-1">
                                    <IconButton aria-label="Bold" aria-pressed={bold} onClick={() => editor.updateSelected({ fontWeight: bold ? "normal" : "bold" })}><Bold /></IconButton>
                                    <IconButton aria-label="Italic" aria-pressed={o.fontStyle === "italic"} onClick={() => editor.updateSelected({ fontStyle: o.fontStyle === "italic" ? "normal" : "italic" })}><Italic /></IconButton>
                                    <IconButton aria-label="Underline" aria-pressed={o.underline} onClick={() => editor.updateSelected({ underline: !o.underline })}><Underline /></IconButton>
                                    <IconButton aria-label="Strikethrough" aria-pressed={o.linethrough} onClick={() => editor.updateSelected({ linethrough: !o.linethrough })}><Strikethrough /></IconButton>
                                    <IconButton aria-label="Uppercase" onClick={() => editor.updateSelected({ text: (o.text ?? "").toUpperCase() })}>AA</IconButton>
                                </div>
                                <div className="flex gap-1">
                                    {([
                                        ["left", AlignLeft], ["center", AlignCenter], ["right", AlignRight], ["justify", AlignJustify],
                                    ] as const).map(([align, Icon]) => (
                                        <IconButton key={align} aria-label={`Text align ${align}`} aria-pressed={o.textAlign === align} onClick={() => editor.updateSelected({ textAlign: align })}><Icon /></IconButton>
                                    ))}
                                </div>
                                <NumberField label="Letter spacing" value={o.charSpacing || 0} min={-200} max={2000} step={10} onCommit={(v) => editor.updateSelected({ charSpacing: v })} />
                            </>
                        )}
                    </section>
                )}

                {o.type === "image" && <ImageControls key={o.id} editor={editor} object={o} />}

                <section className="space-y-3">
                    <SectionTitle>Appearance</SectionTitle>
                    {o.type !== "image" && (
                        <div className="grid grid-cols-2 gap-2">
                            <Field>Fill
                                <ColorInput aria-label="Fill" className="w-full" value={hex(firstPaint(o))} onChange={(e) => editor.updateSelected({ fill: e.target.value }, `fill-${o.id}`)} />
                            </Field>
                            <Field>Stroke
                                <ColorInput aria-label="Stroke" className="w-full" value={hex(stroke)} onChange={(e) => editor.updateSelected({ stroke: e.target.value, strokeWidth: (stroke && strokeWidth) || 2 / scale }, `stroke-${o.id}`)} />
                            </Field>
                        </div>
                    )}
                    {o.type !== "image" && <NumberField label="Stroke width (mm)" value={stroke ? strokeWidth * scale / PX_PER_MM : 0} min={0} max={20} onCommit={(v) => editor.updateSelected({ strokeWidth: v * PX_PER_MM / scale, stroke: v > 0 ? (stroke || "#000000") : null })} />}
                    <Field>Opacity · {Math.round(o.opacity * 100)}%
                        <input aria-label="Opacity" type="range" min={0} max={100} value={Math.round(o.opacity * 100)} onChange={(e) => editor.updateSelected({ opacity: Number(e.target.value) / 100 }, `opacity-${o.id}`)} />
                    </Field>
                    <label className="flex items-center gap-2 text-xs">
                        <input type="checkbox" checked={!!o.shadow} onChange={(e) => editor.setShadow(e.target.checked)} /> Shadow
                    </label>
                </section>

                <section className="space-y-3">
                    <SectionTitle>Position & size</SectionTitle>
                    <div className="grid grid-cols-2 gap-2">
                        <NumberField label="X (mm)" value={center.x / PX_PER_MM - BLEED_MM} onCommit={(v) => editor.setPosition("x", v)} />
                        <NumberField label="Y (mm)" value={center.y / PX_PER_MM - BLEED_MM} onCommit={(v) => editor.setPosition("y", v)} />
                        <NumberField label="Width (mm)" value={bounds.width / PX_PER_MM} min={0.1} max={1000} onCommit={(v) => editor.setSize("width", v, keepRatio)} />
                        <NumberField label="Height (mm)" value={bounds.height / PX_PER_MM} min={0.1} max={1000} onCommit={(v) => editor.setSize("height", v, keepRatio)} />
                        <NumberField label="Rotation (°)" value={o.angle || 0} min={-360} max={360} step={1} onCommit={(v) => editor.updateSelected({ angle: v })} />
                        <label className="flex items-center gap-2 self-end pb-2 text-xs"><input type="checkbox" checked={keepRatio} onChange={(e) => setKeepRatio(e.target.checked)} /> Keep ratio</label>
                    </div>
                    <div className="grid grid-cols-6 gap-1">
                        {([
                            ["left", "Align left", AlignHorizontalJustifyStart],
                            ["center", "Align horizontal center", AlignHorizontalJustifyCenter],
                            ["right", "Align right", AlignHorizontalJustifyEnd],
                            ["top", "Align top", AlignVerticalJustifyStart],
                            ["middle", "Align vertical center", AlignVerticalJustifyCenter],
                            ["bottom", "Align bottom", AlignVerticalJustifyEnd],
                        ] as const).map(([action, label, Icon]) => (
                            <IconButton key={action} title={label} aria-label={label} onClick={() => editor.transform(action)}><Icon /></IconButton>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <StudioButton className="flex-1" onClick={() => editor.transform("flipX")}><FlipHorizontal2 className="size-4" /> Flip H</StudioButton>
                        <StudioButton className="flex-1" onClick={() => editor.transform("flipY")}><FlipVertical2 className="size-4" /> Flip V</StudioButton>
                    </div>
                    <div className="flex gap-2">
                        <StudioButton className="flex-1" onClick={() => editor.transform("fit")}><Maximize className="size-4" /> Fit to label</StudioButton>
                        <StudioButton className="flex-1" onClick={() => editor.transform("fill")}>Fill label</StudioButton>
                    </div>
                    <Field>Arrange
                        <Select aria-label="Arrange" value="" onChange={(e) => {
                            if (e.target.value) void editor.transform(e.target.value as "front" | "forward" | "backward" | "back");
                        }}>
                            <option value="">Choose order…</option>
                            <option value="front">Bring to Front</option>
                            <option value="forward">Bring Forward</option>
                            <option value="backward">Send Backward</option>
                            <option value="back">Send to Back</option>
                        </Select>
                    </Field>
                </section>

                <section className="grid grid-cols-2 gap-2 border-t pt-4">
                    {state.selected.length > 1 && <StudioButton onClick={() => editor.group()}><Group className="size-4" /> Group</StudioButton>}
                    {o.type === "group" && <StudioButton onClick={() => editor.ungroup()}><Ungroup className="size-4" /> Ungroup</StudioButton>}
                    <StudioButton onClick={() => editor.duplicate()}><Copy className="size-4" /> Duplicate</StudioButton>
                    <StudioButton className="text-red-600" onClick={() => editor.deleteSelected()}><Trash2 className="size-4" /> Delete</StudioButton>
                </section>
            </div>
        </aside>
    );
}

function ImageControls({ editor, object }: { editor: DesignEditor; object: FabricObject }) {
    const svg = object.getSrc?.().startsWith("data:image/svg") ?? false;
    const image = object as FabricObject & { getElement?: () => HTMLImageElement };
    const element = image.getElement?.();
    const iw = element?.naturalWidth || object.width;
    const ih = element?.naturalHeight || object.height;
    const initial = [
        (object.cropX || 0) / iw * 100,
        (object.cropY || 0) / ih * 100,
        Math.max(0, (iw - (object.cropX || 0) - object.width) / iw * 100),
        Math.max(0, (ih - (object.cropY || 0) - object.height) / ih * 100),
    ].map((n) => Math.round(n));
    const [crop, setCrop] = useState(initial);
    const dpi = Math.round(object.width / (object.width * Math.abs(object.scaleX) / PX_PER_MM) * 25.4);

    return (
        <section className="space-y-3">
            <SectionTitle>Image</SectionTitle>
            <p className={`text-xs ${dpi < 150 && !svg ? "text-amber-700" : "text-neutral-500"}`}>Resolusi cetak: {Math.round(dpi)} DPI</p>
            <div className="grid grid-cols-3 gap-1">
                <StudioButton onClick={() => editor.maskImage("circle")}>Circle mask</StudioButton>
                <StudioButton onClick={() => editor.maskImage("rect")}>Round mask</StudioButton>
                <StudioButton onClick={() => editor.maskImage("none")}>No mask</StudioButton>
            </div>
            <details>
                <summary className="cursor-pointer text-xs font-medium">Crop image</summary>
                <div className="mt-2 space-y-2">
                    {["Left", "Top", "Right", "Bottom"].map((name, i) => (
                        <Field key={name}>{name} · {crop[i]}%
                            <input type="range" min={0} max={45} value={crop[i]} onChange={(e) => setCrop((c) => c.map((v, j) => j === i ? Number(e.target.value) : v))} />
                        </Field>
                    ))}
                    <div className="flex gap-2">
                        <StudioButton className="flex-1" onClick={() => editor.cropImage(crop[0], crop[1], crop[2], crop[3])}>Apply crop</StudioButton>
                        <StudioButton onClick={() => { setCrop([0, 0, 0, 0]); void editor.cropImage(0, 0, 0, 0); }}>Reset</StudioButton>
                    </div>
                </div>
            </details>
        </section>
    );
}
