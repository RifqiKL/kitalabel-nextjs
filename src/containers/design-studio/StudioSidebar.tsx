"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import {
    Barcode, Camera, Circle, Eye, EyeOff, Hexagon, Image as ImageIcon, Layers,
    LayoutTemplate, Lock, Minus, Pencil, QrCode, Search, Square, Star, Trash2,
    Triangle, Type, Upload, X, Frame, Group, Ungroup,
} from "lucide-react";
import type { DesignEditor, EditorSnapshot } from "@/lib/design-editor";
import { ICONS, PHOTOS, TEMPLATES, TEXT_STYLES } from "./data";

export type Panel = "text" | "photos" | "elements" | "templates" | "upload" | "layers";

export const PANELS = [
    { id: "text", label: "Text", icon: Type },
    { id: "photos", label: "Photos", icon: ImageIcon },
    { id: "elements", label: "Elements", icon: Hexagon },
    { id: "templates", label: "Templates", icon: LayoutTemplate },
    { id: "upload", label: "Upload", icon: Upload },
    { id: "layers", label: "Layers", icon: Layers },
] as const;

export function StudioSidebar({ panel, editor, state, onClose, onWebcam, onConfirm }: {
    panel: Panel;
    editor: DesignEditor;
    state: EditorSnapshot;
    onClose: () => void;
    onWebcam: () => void;
    onConfirm: (title: string, action: () => void) => void;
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
            <button type="button" className="ds-button ds-primary w-full" onClick={() => input.current?.click()}>Pilih file desain</button>
            <p className="mt-3 text-xs leading-5 text-neutral-500">PNG, JPG, WebP maks. 30 MB<br />SVG maks. 60 MB</p>
            <input ref={input} type="file" multiple accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" aria-label="Upload gambar" onChange={(e) => {
                if (e.target.files?.length) void editor.uploadFiles(Array.from(e.target.files));
                e.target.value = "";
            }} />
        </div>
    );

    return (
        <aside className="ds-sidebar" aria-label={`${title} panel`}>
            <div className="flex items-center justify-between px-4 pt-4 pb-3">
                <h2 className="text-base font-semibold">{title}</h2>
                <button type="button" className="ds-icon" aria-label="Close design panel" onClick={onClose}><X /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5">
                {panel === "text" && (
                    <div className="space-y-3">
                        <p className="ds-description">Add your own text or choose a ready-made style.</p>
                        <button type="button" className="ds-text-add text-3xl font-bold" onClick={() => editor.addText("heading")}>Add heading</button>
                        <button type="button" className="ds-text-add text-xl font-medium" onClick={() => editor.addText("subheading")}>Add subheading</button>
                        <button type="button" className="ds-text-add text-sm" onClick={() => editor.addText("body")}>Add a little bit of body text</button>
                        <button type="button" className="ds-text-add text-base" onClick={() => editor.addText("curved")}>Add curved text</button>
                        <h3 className="ds-section">Ready-made styles</h3>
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
                            <button type="button" className="ds-button" onClick={() => input.current?.click()}><Upload className="size-4" /> Upload</button>
                            <button type="button" className="ds-button" onClick={onWebcam}><Camera className="size-4" /> Webcam</button>
                        </div>
                        <input ref={input} type="file" multiple accept=".png,.jpg,.jpeg,.webp,.svg" className="hidden" aria-label="Upload foto" onChange={(e) => {
                            if (e.target.files?.length) void editor.uploadFiles(Array.from(e.target.files));
                            e.target.value = "";
                        }} />
                        <form className="space-y-2" onSubmit={(e) => {
                            e.preventDefault();
                            if (url.trim()) void editor.addImage(url.trim(), "Image");
                        }}>
                            <label className="ds-field">Image URL
                                <input type="url" required placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
                            </label>
                            <button type="submit" className="ds-button w-full">Tambahkan dari URL</button>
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
                        {!PHOTOS.some((p) => p.name.toLowerCase().includes(query)) && <p className="ds-empty">Foto tidak ditemukan.</p>}
                    </div>
                )}

                {panel === "elements" && (
                    <div className="space-y-5">
                        <section>
                            <h3 className="ds-section">Shapes</h3>
                            <div className="grid grid-cols-3 gap-2">
                                {([
                                    ["rect", "Rectangle", Square], ["ellipse", "Ellipse", Circle],
                                    ["triangle", "Triangle", Triangle], ["hexagon", "Hexagon", Hexagon],
                                    ["line", "Line", Minus], ["star", "Star", Star],
                                ] as const).map(([kind, name, Icon]) => (
                                    <button type="button" key={kind} className="ds-element" onClick={() => editor.addShape(kind)}><Icon className="size-6" /><span>{name}</span></button>
                                ))}
                            </div>
                        </section>
                        <section>
                            <h3 className="ds-section">Draw</h3>
                            <button type="button" aria-pressed={state.drawing} className={`ds-button w-full ${state.drawing ? "ds-primary" : ""}`} onClick={() => editor.setDrawing(!state.drawing)}>
                                <Pencil className="size-4" />{state.drawing ? "Selesai menggambar" : "Free Draw"}
                            </button>
                            <div className="mt-2 grid grid-cols-[40px_1fr] items-center gap-3">
                                <input aria-label="Warna kuas" type="color" value={state.brushColor} onChange={(e) => editor.setBrush(e.target.value, state.brushWidth)} className="ds-color" />
                                <label className="ds-field">Tebal {state.brushWidth.toFixed(1)} mm
                                    <input aria-label="Tebal kuas" type="range" min={0.1} max={3} step={0.1} value={state.brushWidth} onChange={(e) => editor.setBrush(state.brushColor, Number(e.target.value))} />
                                </label>
                            </div>
                        </section>
                        <section>
                            <div className="flex items-center justify-between">
                                <h3 className="ds-section">Icons</h3>
                                <input aria-label="Warna ikon" type="color" className="ds-color" value={iconColor} onChange={(e) => setIconColor(e.target.value)} />
                            </div>
                            <div className="mt-2 grid grid-cols-3 gap-2">
                                {ICONS.map((icon) => (
                                    <button type="button" key={icon.name} className="ds-element" onClick={() => editor.addIcon(icon, iconColor)}>
                                        <svg viewBox="0 0 100 100" className="size-7" aria-hidden="true"><path d={icon.path} fill={iconColor} fillRule="evenodd" /></svg>
                                        <span>{icon.name}</span>
                                    </button>
                                ))}
                            </div>
                        </section>
                        <section>
                            <h3 className="ds-section">Frames</h3>
                            <div className="grid grid-cols-2 gap-2">
                                <button type="button" className="ds-element" onClick={() => editor.addFrame("circle")}><Circle className="size-6" /><span>Circle frame</span></button>
                                <button type="button" className="ds-element" onClick={() => editor.addFrame("rect")}><Frame className="size-6" /><span>Rectangle frame</span></button>
                            </div>
                        </section>
                        <section className="space-y-2">
                            <h3 className="ds-section">QR Code</h3>
                            <input className="ds-input" aria-label="Konten QR code" maxLength={500} value={code} onChange={(e) => setCode(e.target.value)} />
                            <button type="button" className="ds-button w-full" onClick={() => editor.addCode("qr", code)}><QrCode className="size-4" /> Create QR Code</button>
                        </section>
                        <section className="space-y-2">
                            <h3 className="ds-section">Barcode</h3>
                            <input className="ds-input" aria-label="Konten barcode" maxLength={40} value={barcode} onChange={(e) => setBarcode(e.target.value)} />
                            <button type="button" className="ds-button w-full" onClick={() => editor.addCode("barcode", barcode)}><Barcode className="size-4" /> Create Barcode</button>
                        </section>
                    </div>
                )}

                {panel === "templates" && (
                    <div className="space-y-4">
                        <SearchInput value={search} onChange={setSearch} placeholder="Cari makanan, minuman, kosmetik…" />
                        <p className="ds-description">{TEMPLATES.filter((t) => `${t.name} ${t.category}`.toLowerCase().includes(query)).length} template tersedia</p>
                        <div className="grid grid-cols-2 gap-2">
                            {TEMPLATES.filter((t) => `${t.name} ${t.category}`.toLowerCase().includes(query)).map((t) => {
                                const icon = ICONS.find((i) => i.name === t.icon)!;
                                return (
                                    <button type="button" key={t.id} aria-label={`Gunakan template ${t.name}`} className="overflow-hidden rounded-lg border text-left hover:border-orange-400" onClick={() => {
                                        const apply = () => { void editor.applyTemplate(t, icon.path); };
                                        if (state.objects.length) onConfirm("Ganti desain pada varian ini dengan template?", apply);
                                        else apply();
                                    }}>
                                        <div className="flex aspect-square flex-col items-center justify-center p-2 text-center" style={{ background: t.background, color: t.foreground }}>
                                            <svg viewBox="0 0 100 100" className="mb-1 size-5" aria-hidden="true"><path d={icon.path} fill={t.accent} fillRule="evenodd" /></svg>
                                            <span className="text-[7px] tracking-wider">{t.eyebrow}</span>
                                            <span className="my-1 whitespace-pre-line text-lg leading-none font-bold" style={{ fontFamily: t.font }}>{t.title}</span>
                                            <span className="text-[6px]">{t.subtitle}</span>
                                        </div>
                                        <span className="block p-2 text-xs font-medium">{t.name}</span>
                                    </button>
                                );
                            })}
                        </div>
                        {!TEMPLATES.some((t) => `${t.name} ${t.category}`.toLowerCase().includes(query)) && <p className="ds-empty">Template tidak ditemukan.</p>}
                    </div>
                )}

                {panel === "upload" && (
                    <div className="space-y-4">
                        {uploadArea}
                        <h3 className="ds-section">File desain</h3>
                        {!state.doc.uploads.length && <p className="ds-empty">Belum ada file desain.</p>}
                        <div className="grid grid-cols-2 gap-2">
                            {state.doc.uploads.map((u) => (
                                <div key={u.id} className="relative overflow-hidden rounded-lg border">
                                    <button type="button" className="block w-full" aria-label={`Tambah ${u.name}`} onClick={() => editor.addImage(u.src, u.name)}>
                                        <img src={u.src} alt="" className="ds-checker aspect-square w-full object-contain" />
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
                            <button type="button" className="ds-button flex-1" disabled={state.selected.length < 2} onClick={() => editor.group()}><Group className="size-4" /> Group</button>
                            <button type="button" className="ds-button flex-1" disabled={state.active?.type !== "group"} onClick={() => editor.ungroup()}><Ungroup className="size-4" /> Ungroup</button>
                        </div>
                        {!state.objects.length && <p className="ds-empty">Belum ada layer. Tambahkan teks, gambar, atau elemen.</p>}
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
                                        <input autoFocus className="ds-input min-w-0 flex-1" aria-label="Nama layer" maxLength={100}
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
                                    <button type="button" className="ds-icon ds-icon-sm" aria-label={`${o.visible ? "Hide" : "Show"} ${o.name || "layer"}`} onClick={() => editor.updateLayer(o.id, "visible")}>{o.visible ? <Eye /> : <EyeOff />}</button>
                                    <button type="button" className="ds-icon ds-icon-sm" aria-label={`${o.locked ? "Unlock" : "Lock"} ${o.name || "layer"}`} onClick={() => editor.updateLayer(o.id, "locked")}>{o.locked ? <Lock /> : <UnlockIcon />}</button>
                                    <button type="button" className="ds-icon ds-icon-sm" disabled={o.locked} aria-label={`Delete ${o.name || "layer"}`} onClick={() => editor.updateLayer(o.id, "delete")}><Trash2 /></button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {panel !== "layers" && (
                    <section className="mt-6 border-t pt-4">
                        <h3 className="ds-section">Background</h3>
                        <div className="mt-2 flex items-center gap-2">
                            <input type="color" aria-label="Warna background" className="ds-color" value={state.doc.variants[state.doc.active].background === "transparent" ? "#ffffff" : state.doc.variants[state.doc.active].background} onChange={(e) => editor.setBackground(e.target.value)} />
                            <button type="button" className="ds-button flex-1" onClick={() => editor.setBackground("transparent")}>Transparan</button>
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

function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
    return (
        <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
            <input className="ds-input pl-9" aria-label={placeholder} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
        </div>
    );
}
