"use client";

/* eslint-disable @next/next/no-img-element */
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
    ArrowRight, Box, Check, ChevronLeft, ChevronRight, Copy, Download,
    LoaderCircle, Redo2, SlidersHorizontal, Trash2, Undo2, X,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import { useDesignEditor, useEditorState } from "@/hooks/useDesignEditor";
import type { DesignEditor } from "@/lib/design-editor";
import { useLabelPrices } from "@/hooks/useLabelPrices";
import { GOOGLE_FONTS_URL } from "@/lib/design-fonts";
import type { TemplateSummary } from "@/models/design-template";
import { rp } from "@/containers/produk/data";
import { createDocument, DEFAULT_SPEC, specFromSearch, type DesignDocument, type LabelSpec } from "@/models/design-studio";
import { loadStudioCartDocument, submitStudioProcess } from "@/lib/studio-process";
import { setCart } from "@/hooks/useCart";
import { SpecificationDialog } from "./SpecificationDialog";
import { PANELS, StudioSidebar, type Panel } from "./StudioSidebar";
import { PropertiesPanel } from "./PropertiesPanel";
import { StudioCanvas } from "./StudioCanvas";
import { WebcamDialog } from "./WebcamDialog";
import { IconButton, StudioButton } from "./StudioControls";
import { TemplateDialog } from "./TemplateDialog";

const rootClass = "flex flex-col bg-white font-poppins text-neutral-800 [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-45 [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-1 [&_button:focus-visible]:outline-[#ff8a00]";
const menuClass = "z-60 min-w-55 rounded-lg border border-neutral-200 bg-white p-1 shadow-[0_8px_24px_#00000018]";
const menuItemClass = "flex w-full cursor-pointer items-center justify-between rounded-[5px] px-2.5 py-2 text-left text-xs enabled:hover:bg-[#fff4e6]";
const headerButtonClass = "max-[760px]:min-h-7.5 max-[760px]:px-1.75 max-[760px]:py-1.25";

const PreviewDialog = dynamic(() => import("./PreviewDialog"), {
    ssr: false,
    loading: () => <Modal title="Preview kemasan"><p className="p-6 text-sm">Memuat preview…</p></Modal>,
});

export default function DesignStudio() {
    const { editor, draft, setDraft, error, saveStatus } = useDesignEditor();
    const params = useSearchParams();
    const [startedFor, setStartedFor] = useState<DesignEditor | null>(null);
    const [bootError, setBootError] = useState("");
    const cartKey = params.get("cart") || "";
    const search = params.toString();
    const querySpec = useMemo(() => specFromSearch(new URLSearchParams(search)), [search]);
    const started = !!editor && startedFor === editor;

    if (error) return <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6"><p role="alert">{error}</p><button className="rounded border px-4 py-2" onClick={() => window.location.reload()}>Coba lagi</button></div>;
    if (!editor) return <div role="status" className="flex min-h-dvh items-center justify-center gap-2 text-sm text-neutral-500"><LoaderCircle className="size-5 animate-spin" /> Memuat Design Studio…</div>;

    const start = async (doc: DesignDocument) => {
        await editor.loadDocument(doc, true);
        if (editor.getSnapshot().message?.kind !== "error") {
            setStartedFor(editor);
            setDraft(null);
        }
    };

    return (
        <>
            <link rel="stylesheet" href={GOOGLE_FONTS_URL} precedence="default" />
            <StudioBoot editor={editor} cartKey={cartKey} querySpec={querySpec} started={started} setStartedFor={setStartedFor} setDraft={setDraft} onError={setBootError} />
            <StudioEditor editor={editor} started={started} saveStatus={saveStatus} cartKey={cartKey} />
            {bootError && <p role="alert" className="fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-red-600 px-4 py-2 text-sm text-white">{bootError}</p>}
            {!started && (
                <div className={cn(rootClass, "h-0 overflow-visible")}>
                    <SpecificationDialog
                        initial={querySpec || DEFAULT_SPEC}
                        draft={!!draft && !cartKey && !querySpec}
                        onResume={draft && !cartKey && !querySpec ? () => { void start(draft); } : undefined}
                        onSubmit={(spec) => { void start(createDocument(spec)); }}
                    />
                </div>
            )}
        </>
    );
}

function StudioBoot({ editor, cartKey, querySpec, started, setStartedFor, setDraft, onError }: {
    editor: DesignEditor;
    cartKey: string;
    querySpec: LabelSpec | null;
    started: boolean;
    setStartedFor: (editor: DesignEditor | null) => void;
    setDraft: (draft: DesignDocument | null) => void;
    onError: (message: string) => void;
}) {
    useEffect(() => {
        if (started) return;
        let cancelled = false;
        const start = async (doc: DesignDocument) => {
            await editor.loadDocument(doc, true);
            if (!cancelled && editor.getSnapshot().message?.kind !== "error") {
                setStartedFor(editor);
                setDraft(null);
            }
        };
        const boot = async () => {
            try {
                if (cartKey) {
                    const doc = await loadStudioCartDocument(cartKey);
                    if (!cancelled) await start(doc);
                    return;
                }
                if (querySpec && !cancelled) await start(createDocument(querySpec));
            } catch (err) {
                if (!cancelled) onError(err instanceof Error ? err.message : "Desain gagal dimuat.");
            }
        };
        void boot();
        return () => { cancelled = true; };
    }, [cartKey, editor, onError, querySpec, setDraft, setStartedFor, started]);
    return null;
}

type Menu = "File" | "Edit" | "View" | null;

type MenuItemOptions = { disabled?: boolean; checked?: boolean; shortcut?: string };

function MenuItem({ label, action, onClose, disabled, checked, shortcut }: MenuItemOptions & {
    label: string;
    action: () => void;
    onClose: () => void;
}) {
    return (
        <button type="button" role={checked === undefined ? "menuitem" : "menuitemcheckbox"} aria-checked={checked}
            disabled={disabled} className={menuItemClass} onClick={() => { onClose(); action(); }}>
            <span className="flex items-center gap-2">{checked !== undefined && <Check className={`size-3.5 ${checked ? "" : "invisible"}`} />}{label}</span>
            {shortcut && <span className="ml-4 text-[10px] text-neutral-400">{shortcut}</span>}
        </button>
    );
}

function StudioEditor({ editor, started, saveStatus, cartKey }: { editor: DesignEditor; started: boolean; saveStatus: string; cartKey: string }) {
    const state = useEditorState(editor);
    const router = useRouter();
    const [panel, setPanel] = useState<Panel | null>("text");
    const [properties, setProperties] = useState(true);
    const [menu, setMenu] = useState<Menu>(null);
    const [dialog, setDialog] = useState<"spec" | "preview" | "webcam" | "help" | "print" | null>(null);
    const [processing, setProcessing] = useState(false);
    const [confirmation, setConfirmation] = useState<{ title: string; action: () => void } | null>(null);
    const [context, setContext] = useState<{ x: number; y: number } | null>(null);
    const [template, setTemplate] = useState<TemplateSummary | null>(null);
    const importInput = useRef<HTMLInputElement>(null);
    const spec = state.doc.spec;
    const variant = state.doc.variants[state.doc.active];
    const { quote, loading: priceLoading } = useLabelPrices(started ? spec : null);
    const price = priceLoading ? "…" : quote ? (quote.masked ? "Hubungi sales" : rp(quote.total)) : "Harga belum tersedia";

    const confirm = (title: string, action: () => void) => setConfirmation({ title, action });

    const process = async (acceptRevision?: string) => {
        setProcessing(true);
        try {
            const result = await submitStudioProcess(editor, { cartKey: cartKey || undefined, acceptRevision });
            if (result.needsQuote) {
                editor.notify(result.message || "Konfigurasi ini dilanjutkan lewat penawaran.", "error");
                return;
            }
            if (result.needsConfirm && result.quote) {
                confirm(`${result.message || "Harga berubah."} ${result.quote.displayTotal}`, () => { void process(result.quote?.revision); });
                return;
            }
            if (result.items) setCart(result);
            router.push("/cart?added=1");
        } catch (err) {
            const message = err instanceof Error ? err.message : "Process gagal.";
            if (message.toLowerCase().includes("login")) router.push("/login?next=/design-studio");
            else editor.notify(message, "error");
        } finally {
            setProcessing(false);
        }
    };

    useEffect(() => {
        if (!started) return;
        const onKey = (e: KeyboardEvent) => {
            const target = e.target instanceof Element ? e.target : null;
            if (dialog || confirmation || document.querySelector("dialog[open]")) return;
            if (target?.closest("input, textarea, select, [contenteditable='true']") || editor.canvas.getActiveObject()?.isEditing) return;
            const mod = e.ctrlKey || e.metaKey;
            const key = e.key.toLowerCase();
            let handled = true;
            if (mod && key === "z") {
                if (e.shiftKey) void editor.redo(); else void editor.undo();
            } else if (mod && key === "y") void editor.redo();
            else if (mod && key === "c") editor.copy();
            else if (mod && key === "x") void editor.cut();
            else if (mod && key === "v") {
                // Allow the paste event to handle files from the system clipboard.
                handled = false;
            } else if (mod && key === "d") void editor.duplicate();
            else if (mod && key === "a") editor.selectAll();
            else if (mod && key === "g") {
                if (e.shiftKey) void editor.ungroup(); else void editor.group();
            } else if (mod && key === "s") void editor.saveFile();
            else if (key === "delete" || key === "backspace") void editor.deleteSelected();
            else if (key.startsWith("arrow") && editor.canvas.getActiveObject()) {
                const step = e.shiftKey ? 1 : 0.1;
                void editor.nudge(key === "arrowleft" ? -step : key === "arrowright" ? step : 0, key === "arrowup" ? -step : key === "arrowdown" ? step : 0);
            } else if (key === "escape") {
                editor.setDrawing(false);
                editor.canvas.discardActiveObject();
                editor.canvas.requestRenderAll();
                setContext(null);
                setMenu(null);
            } else handled = false;
            if (handled) e.preventDefault();
        };
        const onPaste = (e: ClipboardEvent) => {
            const target = e.target instanceof Element ? e.target : null;
            if (dialog || confirmation || document.querySelector("dialog[open]") || target?.closest("input, textarea, select, [contenteditable='true']") || editor.canvas.getActiveObject()?.isEditing) return;
            const files = Array.from(e.clipboardData?.files ?? []);
            e.preventDefault();
            if (files.length) void editor.uploadFiles(files);
            else void editor.paste();
        };
        window.addEventListener("keydown", onKey);
        window.addEventListener("paste", onPaste);
        return () => {
            window.removeEventListener("keydown", onKey);
            window.removeEventListener("paste", onPaste);
        };
    }, [editor, started, dialog, confirmation]);

    useEffect(() => {
        const close = (e: PointerEvent) => {
            const target = e.target as HTMLElement;
            if (!target.closest("[data-studio-menu]")) setMenu(null);
            if (!target.closest("[data-context-menu]")) setContext(null);
        };
        window.addEventListener("pointerdown", close);
        return () => window.removeEventListener("pointerdown", close);
    }, []);

    useEffect(() => {
        if (!state.message || state.message.kind === "error") return;
        const timer = window.setTimeout(() => editor.dismissMessage(), 3500);
        return () => window.clearTimeout(timer);
    }, [state.message, editor]);

    const closeMenus = () => { setMenu(null); setContext(null); };
    const item = (label: string, action: () => void, options: MenuItemOptions = {}) => (
        <MenuItem key={label} label={label} action={action} onClose={closeMenus} {...options} />
    );

    const applySpec = (next: LabelSpec) => {
        const apply = () => { void editor.applySpec(next); setDialog(null); };
        if (next.variants < spec.variants) {
            confirm("Varian yang dihapus tidak akan ditampilkan lagi. Lanjutkan?", apply);
        } else apply();
    };

    return (
        <div className={cn(rootClass, "h-dvh overflow-hidden")}>
            <header className="z-30 flex min-h-13 shrink-0 items-center justify-between gap-3 border-b border-neutral-200 bg-white px-3 py-2 max-[760px]:flex-wrap max-[760px]:gap-1.5 max-[760px]:px-2 max-[760px]:py-1.5">
                <div className="flex items-center gap-3 max-[760px]:gap-1">
                    <Link href="/" aria-label="KitaLabel beranda" className="shrink-0"><img src="/logo.webp" alt="KitaLabel" className="h-6 w-auto" /></Link>
                    <nav className="flex items-center" aria-label="Editor menu" data-studio-menu>
                        {(["File", "Edit", "View"] as const).map((name) => (
                            <div key={name} className="relative">
                                <button type="button" className="rounded px-2 py-1.5 text-xs hover:bg-neutral-100" aria-expanded={menu === name} aria-haspopup="menu" onClick={() => setMenu(menu === name ? null : name)}>{name}</button>
                                {menu === name && (
                                    <div role="menu" className={cn(menuClass, "absolute top-full left-0")}>
                                        {name === "File" && <>
                                            {item("New design", () => confirm("Buat desain baru? Desain saat ini akan diganti.", () => { void editor.newDocument(DEFAULT_SPEC); }))}
                                            <button type="button" role="menuitem" className={menuItemClass} onClick={() => { closeMenus(); importInput.current?.click(); }}>Import Design</button>
                                            {item("Export Design", () => { void editor.saveFile(); }, { shortcut: "Ctrl+S" })}
                                        </>}
                                        {name === "Edit" && <>
                                            {item("Undo", () => { void editor.undo(); }, { disabled: !state.canUndo, shortcut: "Ctrl+Z" })}
                                            {item("Redo", () => { void editor.redo(); }, { disabled: !state.canRedo, shortcut: "Ctrl+Y" })}
                                            {item("Copy", () => editor.copy(), { disabled: !state.active, shortcut: "Ctrl+C" })}
                                            {item("Paste", () => { void editor.paste(); }, { shortcut: "Ctrl+V" })}
                                            {item("Duplicate", () => { void editor.duplicate(); }, { disabled: !state.active, shortcut: "Ctrl+D" })}
                                            {item("Select all", () => editor.selectAll(), { shortcut: "Ctrl+A" })}
                                            {item("Group", () => { void editor.group(); }, { disabled: state.selected.length < 2 })}
                                            {item("Ungroup", () => { void editor.ungroup(); }, { disabled: state.active?.type !== "group" })}
                                            {item("Clear all design", () => confirm("Hapus semua elemen pada varian ini?", () => { void editor.clear(); }), { disabled: !state.objects.length })}
                                        </>}
                                        {name === "View" && <>
                                            {item("Ruler", () => editor.setView("ruler"), { checked: state.view.ruler })}
                                            {item("Show grid", () => editor.setView("grid"), { checked: state.view.grid })}
                                            {item("Show print guides", () => editor.setView("guides"), { checked: state.view.guides })}
                                            {item("Show dimensions", () => editor.setView("dimensions"), { checked: state.view.dimensions })}
                                            {item("Show warnings", () => editor.setView("warnings"), { checked: state.view.warnings })}
                                            {item("Clear guides", () => { void editor.clearGuides(); }, { disabled: !variant.guides.length })}
                                            {item("Fit canvas", () => editor.setZoom("fit"))}
                                            {item("Print size", () => editor.setZoom(1))}
                                            {item("Fullscreen", () => {
                                                if (document.fullscreenElement) void document.exitFullscreen();
                                                else void document.documentElement.requestFullscreen().catch(() => editor.notify("Fullscreen tidak tersedia.", "error"));
                                            })}
                                        </>}
                                    </div>
                                )}
                            </div>
                        ))}
                        <button type="button" className="rounded px-2 py-1.5 text-xs hover:bg-neutral-100" aria-label="Help" onClick={() => setDialog("help")}>?</button>
                    </nav>
                    <div className="hidden items-center sm:flex">
                        <IconButton aria-label="Undo" title="Undo" disabled={!state.canUndo} onClick={() => editor.undo()}><Undo2 /></IconButton>
                        <IconButton aria-label="Redo" title="Redo" disabled={!state.canRedo} onClick={() => editor.redo()}><Redo2 /></IconButton>
                    </div>
                </div>

                <button type="button" className="flex items-center gap-2.5 rounded-full border border-neutral-200 px-3 py-1.5 text-[11px] whitespace-nowrap hover:border-[#ff8a00] max-[760px]:order-3 max-[760px]:w-full max-[760px]:justify-center max-[760px]:px-2 max-[760px]:py-1" onClick={() => setDialog("spec")} title="Edit Specifications">
                    <span>{spec.shape} · {spec.w} × {spec.h} mm</span>
                    <span className="hidden xl:inline">{spec.quantity.toLocaleString("id-ID")} pcs</span>
                    <span className="hidden xl:inline">{price}</span>
                    <SlidersHorizontal className="size-3.5" />
                </button>

                <div className="flex items-center gap-2 max-[760px]:ml-auto max-[760px]:gap-1">
                    <input key={`${variant.id}-${variant.name}`} aria-label="Title" defaultValue={variant.name} maxLength={100}
                        className="hidden h-8 w-24 rounded-md border px-2 text-xs lg:block"
                        onBlur={(e) => { if (e.target.value !== variant.name) void editor.renameVariant(e.target.value.trim() || `Side ${state.doc.active + 1}`); }}
                        onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
                    <StudioButton className={headerButtonClass} onClick={() => setDialog("preview")}><Box className="size-4" /><span className="hidden sm:inline">3D Preview</span></StudioButton>
                    <StudioButton variant="primary" className={headerButtonClass} onClick={() => { void editor.saveFile(); }}><Download className="size-4" /><span>Export</span></StudioButton>
                    <StudioButton className={headerButtonClass} disabled={!started || processing} onClick={() => { void process(); }}>{processing ? "Memproses…" : "Process"} <ArrowRight className="size-3.5" /></StudioButton>
                </div>
            </header>

            <div className="relative flex min-h-0 flex-1">
                <nav className="z-22 flex w-17 shrink-0 flex-col border-r border-neutral-200 bg-white max-[760px]:absolute max-[760px]:bottom-0 max-[760px]:order-3 max-[760px]:w-full max-[760px]:flex-row max-[760px]:border-t" aria-label="Design tools">
                    {PANELS.map(({ id, label, icon: Icon }) => (
                        <button type="button" key={id} aria-pressed={panel === id} className="flex min-h-16.5 flex-col items-center justify-center gap-1.25 border-l-2 border-transparent text-[10px] text-[#666] hover:bg-neutral-50 aria-pressed:border-[#ff8a00] aria-pressed:bg-[#fff4e6] aria-pressed:text-[#d96f00] max-[760px]:min-h-12.5 max-[760px]:flex-1 max-[760px]:border-t-2 max-[760px]:border-l-0" onClick={() => setPanel(panel === id ? null : id)}>
                            <Icon className="size-5" /><span>{label}</span>
                        </button>
                    ))}
                </nav>
                {panel && <StudioSidebar key={panel} panel={panel} editor={editor} state={state} onClose={() => setPanel(null)} onWebcam={() => setDialog("webcam")} onSelectTemplate={setTemplate} />}
                <main className={cn("flex min-h-0 min-w-0 flex-1 flex-col", panel ? "max-[760px]:pb-[calc(48%+50px)]" : "max-[760px]:pb-12.5")}>
                    <StudioCanvas editor={editor} state={state}
                        onContextMenu={(x, y) => setContext({ x: Math.min(x, window.innerWidth - 220), y: Math.min(y, window.innerHeight - 320) })}
                        onPrintGuide={() => setDialog("print")} />
                    <footer className="flex min-h-11 items-center justify-between gap-2 border-t border-neutral-200 bg-white px-3 py-1">
                        <div className="flex items-center gap-1">
                            <IconButton aria-label="Varian sebelumnya" disabled={state.doc.active === 0} onClick={() => editor.switchVariant(state.doc.active - 1)}><ChevronLeft /></IconButton>
                            <div className="flex max-w-[55vw] gap-1 overflow-x-auto">
                                {state.doc.variants.map((v, i) => (
                                    <button type="button" key={v.id} aria-pressed={i === state.doc.active} onClick={() => editor.switchVariant(i)}
                                        className={`max-w-32 shrink-0 truncate rounded-md px-3 py-1.5 text-xs ${i === state.doc.active ? "bg-orange-100 font-semibold text-orange-700" : "hover:bg-neutral-100"}`}>{v.name}</button>
                                ))}
                            </div>
                            <IconButton aria-label="Varian berikutnya" disabled={state.doc.active >= state.doc.variants.length - 1} onClick={() => editor.switchVariant(state.doc.active + 1)}><ChevronRight /></IconButton>
                            <IconButton aria-label="Duplicate variant" title="Duplicate variant" disabled={state.doc.variants.length >= 5} onClick={() => editor.duplicateVariant()}><Copy /></IconButton>
                            <IconButton aria-label="Delete variant" title="Delete variant" disabled={state.doc.variants.length <= 1} onClick={() => confirm("Hapus varian ini?", () => { void editor.deleteVariant(); })}><Trash2 /></IconButton>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-neutral-500">
                            {state.busy && <LoaderCircle className="size-3.5 animate-spin" />}
                            <span>{saveStatus === "saving" ? "Menyimpan…" : saveStatus === "saved" ? "Tersimpan di browser" : saveStatus === "error" ? "Gagal menyimpan draf" : "Draf lokal"}</span>
                            {saveStatus === "error" && <button type="button" className="underline" onClick={() => { void editor.saveFile(); }}>Download backup</button>}
                            {state.active && !properties && <StudioButton onClick={() => setProperties(true)}>Properties</StudioButton>}
                        </div>
                    </footer>
                </main>
                {properties && state.active && <PropertiesPanel editor={editor} state={state} onClose={() => setProperties(false)} />}
            </div>

            <input ref={importInput} type="file" accept=".json,application/json" className="hidden" aria-label="Import design file" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void editor.importFile(file);
                e.target.value = "";
            }} />

            {context && (
                <div data-context-menu role="menu" className={cn(menuClass, "fixed")} style={{ left: Math.max(8, context.x), top: Math.max(8, context.y) }}>
                    {item("Copy", () => editor.copy(), { disabled: !state.active })}
                    {item("Cut", () => { void editor.cut(); }, { disabled: !state.active })}
                    {item("Paste", () => { void editor.paste(); })}
                    {item("Duplicate", () => { void editor.duplicate(); }, { disabled: !state.active })}
                    {item("Bring to Front", () => { void editor.transform("front"); }, { disabled: !state.active })}
                    {item("Send to Back", () => { void editor.transform("back"); }, { disabled: !state.active })}
                    {item("Center horizontal", () => { void editor.transform("center"); }, { disabled: !state.active })}
                    {item("Center vertical", () => { void editor.transform("middle"); }, { disabled: !state.active })}
                    {item("Group", () => { void editor.group(); }, { disabled: state.selected.length < 2 })}
                    {item("Ungroup", () => { void editor.ungroup(); }, { disabled: state.active?.type !== "group" })}
                    {item("Delete", () => { void editor.deleteSelected(); }, { disabled: !state.active })}
                </div>
            )}

            {state.message && (
                <div role={state.message.kind === "error" ? "alert" : "status"} className={`fixed right-4 bottom-16 z-[100] flex max-w-sm items-start gap-3 rounded-lg px-4 py-3 text-sm shadow-lg ${state.message.kind === "error" ? "bg-red-600 text-white" : "bg-neutral-900 text-white"}`}>
                    <span>{state.message.text}</span>
                    <button type="button" aria-label="Tutup notifikasi" onClick={() => editor.dismissMessage()}><X className="size-4" /></button>
                </div>
            )}

            {template && <TemplateDialog template={template} spec={spec} editor={editor} onClose={() => setTemplate(null)} />}
            {dialog === "spec" && <SpecificationDialog initial={spec} editing onClose={() => setDialog(null)} onSubmit={applySpec} />}
            {dialog === "preview" && <PreviewDialog editor={editor} onClose={() => setDialog(null)} />}
            {dialog === "webcam" && <WebcamDialog onClose={() => setDialog(null)} onCapture={(src) => { void editor.saveUpload(src, "Webcam"); }} />}
            {dialog === "print" && (
                <Modal title="Panduan area cetak" description="Jaga teks dan gambar penting di dalam area aman." onClose={() => setDialog(null)}>
                    <div className="space-y-4 px-6 pb-6 text-sm">
                        <p className="flex gap-3"><span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-neutral-600" /><span><strong>Bleed</strong><br />Lebihkan latar hingga garis luar, 1,5 mm dari garis potong.</span></p>
                        <p className="flex gap-3"><span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-[#ec00c8]" /><span><strong>Garis potong</strong><br />Label dipotong mengikuti garis ini.</span></p>
                        <p className="flex gap-3"><span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-[#00c8d7]" /><span><strong>Area aman</strong><br />Letakkan teks dan logo minimal 1,5 mm di dalam garis potong.</span></p>
                        <p className="text-neutral-500">Seret dari penggaris untuk menambahkan garis panduan.</p>
                    </div>
                </Modal>
            )}
            {dialog === "help" && (
                <Modal title="Bantuan Design Studio" onClose={() => setDialog(null)}>
                    <div className="space-y-3 px-6 pb-6 text-sm leading-6">
                        <p>Double click teks untuk mengedit. Klik kanan pada canvas untuk membuka menu konteks.</p>
                        <p>Gunakan Shift untuk memilih beberapa elemen. Seret layer untuk mengubah urutannya.</p>
                        <p>Ctrl/Cmd + Z: Undo · Ctrl/Cmd + Shift + Z: Redo<br />Ctrl/Cmd + C / V: Copy / Paste · Ctrl/Cmd + D: Duplicate<br />Ctrl/Cmd + G: Group · Delete: Hapus elemen<br />Arrow keys: Geser 0,1 mm · Shift + Arrow keys: Geser 1 mm</p>
                        <p>Desain tersimpan otomatis di browser ini. Simpan file desain melalui tombol Export atau File → Export Design untuk membukanya di perangkat lain.</p>
                    </div>
                </Modal>
            )}
            {confirmation && (
                <Modal title="Konfirmasi" onClose={() => setConfirmation(null)}>
                    <p className="px-6 pb-5 text-sm">{confirmation.title}</p>
                    <div className="flex justify-end gap-2 border-t px-6 py-4">
                        <StudioButton onClick={() => setConfirmation(null)}>Batal</StudioButton>
                        <StudioButton variant="primary" onClick={() => {
                            const action = confirmation.action;
                            setConfirmation(null);
                            action();
                        }}>Lanjutkan</StudioButton>
                    </div>
                </Modal>
            )}
        </div>
    );
}
