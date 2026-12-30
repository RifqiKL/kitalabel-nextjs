"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import {
    Barcode, Camera, Circle, Eye, EyeOff, Hexagon, Image as ImageIcon, Layers,
    LayoutTemplate, Lock, Minus, Pencil, QrCode, Square, Star, Trash2,
    Triangle, Type, Upload, X, Frame, Group, Ungroup,
} from "lucide-react";
import type { DesignEditor, EditorSnapshot } from "@/lib/design-editor";
import type { TemplateSummary } from "@/models/design-template";
import { ICONS, PHOTOS, TEXT_STYLES } from "./data";
import { ColorInput, Description, EmptyState, Field, IconButton, Input, SearchInput, SectionTitle, StudioButton, TileButton } from "./StudioControls";
import { TemplatePanel } from "./TemplatePanel";

export type Panel = "text" | "photos" | "elements" | "templates" | "upload" | "layers";

export const PANELS = [
    { id: "text", label: "Text", icon: Type },
    { id: "photos", label: "Photos", icon: ImageIcon },
    { id: "elements", label: "Elements", icon: Hexagon },
    { id: "templates", label: "Templates", icon: LayoutTemplate },
    { id: "upload", label: "Upload", icon: Upload },
    { id: "layers", label: "Layers", icon: Layers },
] as const;

export function StudioSidebar({ panel, editor, state, onClose, onWebcam, onSelectTemplate }: {
    panel: Panel;
    editor: DesignEditor;
    state: EditorSnapshot;
    onClose: () => void;
    onWebcam: () => void;
    onSelectTemplate: (template: TemplateSummary) => void;
}) {
    const [search, setSearch] = useState("");
    const [url, setUrl] = useState("");
    const [code, setCode] = useState("https://kitalabel.com");
    const [barcode, setBarcode] = useState("KITALABEL");
    const [iconColor, setIconColor] = useState("#333333");
    const [dragging, setDragging] = useState(false);
    const [renaming, setRenaming] = useState<string | null>(null);
    const finishRename = (id: string, value: string) => {
        const name = value.trim();
        const layer = state.objects.find((o) => o.id === id);
        if (name && layer && name !== layer.name) void editor.updateLayer(id, "rename", name);
        setRenaming(null);
    };
    const input = useRef<HTMLInputElement>(null);
    const dragLayer = useRef<string | null>(null);
    const query = search.trim().toLowerCase();
    const title = PANELS.find((p) => p.id === panel)?.label;

    const uploadArea = (
        <div
            className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${dragging ? "border-orange-500 bg-orange-50" : "border-neutral-300 bg-neutral-50"}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDragging(false);
                if (e.dataTransfer.files.length) void editor.uploadFiles(Array.from(e.dataTransfer.files));
            }}
        >
            <Upload className="mx-auto mb-3 size-8 text-orange-500" />
            <p className="mb-3 text-sm font-medium">Seret file desain ke sini</p>
            <StudioButton variant="primary" className="w-full" onClick={() => input.current?.click()}>Pilih file desain</StudioButton>
            <p className="mt-3 text-xs leading-5 text-neutral-500">PNG, JPG, WebP maks. 30 MB<br />SVG maks. 60 MB</p>
            <input ref={input} type="file" multiple accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" aria-label="Upload gambar" onChange={(e) => {
                if (e.target.files?.length) void editor.uploadFiles(Array.from(e.target.files));
                e.target.value = "";
            }} />
        </div>
    );

    return (
        <aside className="z-21 flex min-h-0 w-70 shrink-0 flex-col border-r border-neutral-200 bg-white max-[760px]:absolute max-[760px]:inset-x-0 max-[760px]:bottom-12.5 max-[760px]:h-[48%] max-[760px]:w-full max-[760px]:border-t max-[760px]:shadow-[0_-8px_24px_#00000012]" aria-label={`${title} panel`}>
            <div className="flex items-center justify-between px-4 pt-4 pb-3">
                <h2 className="text-base font-semibold">{title}</h2>
                <IconButton aria-label="Close design panel" onClick={onClose}><X /></IconButton>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5">
                {panel === "text" && (
                    <div className="space-y-3">
                        <Description>Add your own text or choose a ready-made style.</Description>
                        <TileButton layout="row" className="text-3xl font-bold" onClick={() => editor.addText("heading")}>Add heading</TileButton>
                        <TileButton layout="row" className="text-xl font-medium" onClick={() => editor.addText("subheading")}>Add subheading</TileButton>
                        <TileButton layout="row" className="text-sm" onClick={() => editor.addText("body")}>Add a little bit of body text</TileButton>
                        <TileButton layout="row" className="text-base" onClick={() => editor.addText("curved")}>Add curved text</TileButton>
                        <SectionTitle>Ready-made styles</SectionTitle>
                        <div className="grid grid-cols-2 gap-2">
                            {TEXT_STYLES.map((style) => (
                                <button type="button" key={style.name} className="flex h-24 items-center justify-center rounded-lg border bg-neutral-50 p-2 text-2xl hover:border-orange-400"
                                    style={{ fontFamily: style.font, fontWeight: style.weight, color: style.color }}
                                    onClick={() => editor.addText("heading", style)}>{style.text}</button>
                            ))}
                        </div>
                    </div>
                )}

                {panel === "photos" && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-2">
                            <StudioButton onClick={() => input.current?.click()}><Upload className="size-4" /> Upload</StudioButton>
                            <StudioButton onClick={onWebcam}><Camera className="size-4" /> Webcam</StudioButton>
                        </div>
                        <input ref={input} type="file" multiple accept=".png,.jpg,.jpeg,.webp,.svg" className="hidden" aria-label="Upload foto" onChange={(e) => {
                            if (e.target.files?.length) void editor.uploadFiles(Array.from(e.target.files));
                            e.target.value = "";
                        }} />
                        <form className="space-y-2" onSubmit={(e) => {
                            e.preventDefault();
                            if (url.trim()) void editor.addImage(url.trim(), "Image");
                        }}>
                            <Field>Image URL
                                <Input type="url" required placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
                            </Field>
                            <StudioButton type="submit" className="w-full">Tambahkan dari URL</StudioButton>
                        </form>
                        <SearchInput value={search} onChange={setSearch} placeholder="Cari foto" />
                        <div className="grid grid-cols-2 gap-2">
                            {PHOTOS.filter((p) => p.name.toLowerCase().includes(query)).map((photo) => (
                                <button type="button" key={photo.src} title={photo.name} aria-label={`Tambah ${photo.name}`} className="group overflow-hidden rounded-lg border bg-white text-left hover:border-orange-400" onClick={() => editor.addImage(photo.src, photo.name)}>
                                    <img src={photo.src} alt="" loading="lazy" className="aspect-square w-full object-contain p-1 transition-transform group-hover:scale-105" />
                                    <span className="block truncate px-2 py-1.5 text-xs text-neutral-600">{photo.name}</span>
                                </button>
                            ))}
                        </div>
                        {!PHOTOS.some((p) => p.name.toLowerCase().includes(query)) && <EmptyState>Foto tidak ditemukan.</EmptyState>}
                    </div>
                )}

                {panel === "elements" && (
                    <div className="space-y-5">
                        <section>
                            <SectionTitle>Shapes</SectionTitle>
                            <div className="grid grid-cols-3 gap-2">
                                {([
                                    ["rect", "Rectangle", Square], ["ellipse", "Ellipse", Circle],
                                    ["triangle", "Triangle", Triangle], ["hexagon", "Hexagon", Hexagon],
                                    ["line", "Line", Minus], ["star", "Star", Star],
                                ] as const).map(([kind, name, Icon]) => (
                                    <TileButton key={kind} onClick={() => editor.addShape(kind)}><Icon className="size-6" /><span>{name}</span></TileButton>
                                ))}
                            </div>
                        </section>
                        <section>
                            <SectionTitle>Draw</SectionTitle>
                            <StudioButton aria-pressed={state.drawing} className="w-full" variant={state.drawing ? "primary" : "default"} onClick={() => editor.setDrawing(!state.drawing)}>
                                <Pencil className="size-4" />{state.drawing ? "Selesai menggambar" : "Free Draw"}
                            </StudioButton>
                            <div className="mt-2 grid grid-cols-[40px_1fr] items-center gap-3">
                                <ColorInput aria-label="Warna kuas" value={state.brushColor} onChange={(e) => editor.setBrush(e.target.value, state.brushWidth)} />
                                <Field>Tebal {state.brushWidth.toFixed(1)} mm
                                    <input aria-label="Tebal kuas" type="range" min={0.1} max={3} step={0.1} value={state.brushWidth} onChange={(e) => editor.setBrush(state.brushColor, Number(e.target.value))} />
                                </Field>
                            </div>
                        </section>
                        <section>
                            <div className="flex items-center justify-between">
                                <SectionTitle>Icons</SectionTitle>
                                <ColorInput aria-label="Warna ikon" value={iconColor} onChange={(e) => setIconColor(e.target.value)} />
                            </div>
                            <div className="mt-2 grid grid-cols-3 gap-2">
                                {ICONS.map((icon) => (
                                    <TileButton key={icon.name} onClick={() => editor.addIcon(icon, iconColor)}>
                                        <svg viewBox="0 0 100 100" className="size-7" aria-hidden="true"><path d={icon.path} fill={iconColor} fillRule="evenodd" /></svg>
                                        <span>{icon.name}</span>
                                    </TileButton>
                                ))}
                            </div>
                        </section>
                        <section>
                            <SectionTitle>Frames</SectionTitle>
                            <div className="grid grid-cols-2 gap-2">
                                <TileButton onClick={() => editor.addFrame("circle")}><Circle className="size-6" /><span>Circle frame</span></TileButton>
                                <TileButton onClick={() => editor.addFrame("rect")}><Frame className="size-6" /><span>Rectangle frame</span></TileButton>
                            </div>
                        </section>
                        <section className="space-y-2">
                            <SectionTitle>QR Code</SectionTitle>
                            <Input aria-label="Konten QR code" maxLength={500} value={code} onChange={(e) => setCode(e.target.value)} />
                            <StudioButton className="w-full" onClick={() => editor.addCode("qr", code)}><QrCode className="size-4" /> Create QR Code</StudioButton>
                        </section>
                        <section className="space-y-2">
                            <SectionTitle>Barcode</SectionTitle>
                            <Input aria-label="Konten barcode" maxLength={40} value={barcode} onChange={(e) => setBarcode(e.target.value)} />
                            <StudioButton className="w-full" onClick={() => editor.addCode("barcode", barcode)}><Barcode className="size-4" /> Create Barcode</StudioButton>
                        </section>
                    </div>
                )}

                {panel === "templates" && <TemplatePanel onSelect={onSelectTemplate} />}

                {panel === "upload" && (
                    <div className="space-y-4">
                        {uploadArea}
                        <SectionTitle>File desain</SectionTitle>
                        {!state.doc.uploads.length && <EmptyState>Belum ada file desain.</EmptyState>}
                        <div className="grid grid-cols-2 gap-2">
                            {state.doc.uploads.map((u) => (
                                <div key={u.id} className="relative overflow-hidden rounded-lg border">
                                    <button type="button" className="block w-full" aria-label={`Tambah ${u.name}`} onClick={() => editor.addImage(u.src, u.name)}>
                                        <img src={u.src} alt="" className="bg-checkerboard aspect-square w-full object-contain" />
                                        <span className="block truncate p-2 text-left text-xs">{u.name}</span>
                                    </button>
                                    <button type="button" aria-label={`Hapus upload ${u.name}`} className="absolute top-1 right-1 rounded bg-white/90 p-1 text-neutral-600 shadow hover:text-red-600" onClick={() => editor.removeUpload(u.id)}><Trash2 className="size-3.5" /></button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {panel === "layers" && (
                    <div className="space-y-3">
                        <div className="flex gap-2">
                            <StudioButton className="flex-1" disabled={state.selected.length < 2} onClick={() => editor.group()}><Group className="size-4" /> Group</StudioButton>
                            <StudioButton className="flex-1" disabled={state.active?.type !== "group"} onClick={() => editor.ungroup()}><Ungroup className="size-4" /> Ungroup</StudioButton>
                        </div>
                        {!state.objects.length && <EmptyState>Belum ada layer. Tambahkan teks, gambar, atau elemen.</EmptyState>}
                        <div className="space-y-1">
                            {[...state.objects].reverse().map((o) => (
                                <div key={o.id} draggable={!o.locked && renaming !== o.id}
                                    onDragStart={() => { dragLayer.current = o.id; }}
                                    onDragOver={(e) => { if (dragLayer.current) e.preventDefault(); }}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        if (dragLayer.current && dragLayer.current !== o.id) void editor.reorderLayer(dragLayer.current, o.id);
                                        dragLayer.current = null;
                                    }}
                                    className={`flex items-center gap-1 rounded-lg border p-1 ${state.selected.includes(o) ? "border-orange-400 bg-orange-50" : "border-transparent hover:bg-neutral-50"}`}>
                                    {renaming === o.id ? (
                                        <Input autoFocus className="min-w-0 flex-1" aria-label="Nama layer" maxLength={100}
                                            defaultValue={o.name || ""}
                                            onFocus={(e) => e.currentTarget.select()}
                                            onBlur={(e) => finishRename(o.id, e.currentTarget.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") e.currentTarget.blur();
                                                if (e.key === "Escape") {
                                                    e.stopPropagation();
                                                    setRenaming(null);
                                                }
                                            }} />
                                    ) : (
                                        <button type="button" title="Klik dua kali untuk mengubah nama" className="flex min-w-0 flex-1 items-center gap-2 p-1 text-left text-xs" onClick={(e) => editor.selectLayer(o.id, e.shiftKey)}
                                            onDoubleClick={() => setRenaming(o.id)}>
                                            <Layers className="size-4 shrink-0 text-neutral-400" />
                                            <span className={`truncate ${o.visible ? "" : "text-neutral-400"}`}>{o.name || o.text || o.type}</span>
                                        </button>
                                    )}
                                    <IconButton size="sm" aria-label={`${o.visible ? "Hide" : "Show"} ${o.name || "layer"}`} onClick={() => editor.updateLayer(o.id, "visible")}>{o.visible ? <Eye /> : <EyeOff />}</IconButton>
                                    <IconButton size="sm" aria-label={`${o.locked ? "Unlock" : "Lock"} ${o.name || "layer"}`} onClick={() => editor.updateLayer(o.id, "locked")}>{o.locked ? <Lock /> : <UnlockIcon />}</IconButton>
                                    <IconButton size="sm" disabled={o.locked} aria-label={`Delete ${o.name || "layer"}`} onClick={() => editor.updateLayer(o.id, "delete")}><Trash2 /></IconButton>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {panel !== "layers" && (
                    <section className="mt-6 border-t pt-4">
                        <SectionTitle>Background</SectionTitle>
                        <div className="mt-2 flex items-center gap-2">
                            <ColorInput aria-label="Warna background" value={state.doc.variants[state.doc.active].background === "transparent" ? "#ffffff" : state.doc.variants[state.doc.active].background} onChange={(e) => editor.setBackground(e.target.value)} />
                            <StudioButton className="flex-1" onClick={() => editor.setBackground("transparent")}>Transparan</StudioButton>
                        </div>
                    </section>
                )}
            </div>
        </aside>
    );
}

function UnlockIcon() {
    return <Lock className="opacity-30" />;
}
