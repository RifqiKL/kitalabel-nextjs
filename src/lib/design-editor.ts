import { CUSTOM_PROPS, enliven, type CurveData, type FabricCanvas, type FabricLib, type FabricObject, type FabricProps, type SerializedFabric } from "@/lib/fabric";
import { createCurvedText, expandCurvedText } from "@/lib/curved-text";
import { barcodePath } from "@/lib/design-codes";
import { downloadBlob, fetchImageAsDataUrl, imageFileToDataUrl, loadImage, safeFilename } from "@/lib/design-files";
import { ensureFont, ensureObjectFonts } from "@/lib/design-fonts";
import { loadDesignTemplate } from "@/lib/design-templates";
import { templateScale, templateSpec, type TemplateSizeMode, type TemplateSummary } from "@/models/design-template";
import { BLEED_MM, PX_PER_MM, canvasSize, createDocument, createVariant, designDocumentSchema, labelPath, uid, type DesignDocument, type DesignVariant, type LabelSpec } from "@/models/design-studio";

export type ViewOptions = {
    ruler: boolean;
    grid: boolean;
    guides: boolean;
    dimensions: boolean;
    warnings: boolean;
};

export type EditorSnapshot = {
    revision: number;
    doc: DesignDocument;
    active: FabricObject | undefined;
    selected: FabricObject[];
    objects: FabricObject[];
    canUndo: boolean;
    canRedo: boolean;
    busy: boolean;
    zoom: number;
    fit: boolean;
    view: ViewOptions;
    drawing: boolean;
    brushColor: string;
    brushWidth: number;
    message: { text: string; kind: "error" | "info" } | null;
};

const BASE = { originX: "center", originY: "center" };

function isText(o: FabricObject) {
    return o.type === "textbox" || o.type === "text" || o.type === "i-text";
}

export class DesignEditor {
    readonly canvas: FabricCanvas;
    doc: DesignDocument;
    private listeners = new Set<() => void>();
    private history: string[] = [];
    private historyIndex = -1;
    private queue: Promise<void> = Promise.resolve();
    private pending = 0;
    private disposed = false;
    private revision = 0;
    private snapshot!: EditorSnapshot;
    private lastCoalesce = "";
    private lastCommit = 0;
    private clipboard: SerializedFabric[] = [];
    private viewport = { width: 800, height: 600 };
    zoom = 1;
    fitMode = true;
    drawing = false;
    brushColor = "#222222";
    brushWidth = 0.4;
    view: ViewOptions = { ruler: true, grid: true, guides: true, dimensions: true, warnings: true };
    message: EditorSnapshot["message"] = null;
    onChange?: (doc: DesignDocument) => void;

    constructor(readonly fabric: FabricLib, element: HTMLCanvasElement, initial: DesignDocument = createDocument()) {
        this.doc = initial;
        const size = canvasSize(initial.spec);
        this.canvas = new fabric.Canvas(element, {
            ...size,
            preserveObjectStacking: true,
            selection: true,
            stopContextMenu: true,
            fireRightClick: true,
            backgroundColor: "",
        });
        this.canvas.freeDrawingBrush = new fabric.PencilBrush(this.canvas);
        this.canvas.on("selection:created", () => this.emit());
        this.canvas.on("selection:updated", () => this.emit());
        this.canvas.on("selection:cleared", () => this.emit());
        this.canvas.on("object:modified", () => this.commit());
        this.canvas.on("text:editing:exited", () => this.commit());
        this.canvas.on("path:created", ({ path }) => {
            if (!path) return;
            path.set({ id: uid(), name: "Drawing", locked: false });
            this.commit();
        });
        this.canvas.on("object:moving", ({ target }) => {
            if (!target || !this.view.guides) return;
            const { width, height } = canvasSize(this.doc.spec);
            const center = target.getCenterPoint();
            const threshold = 5 / this.canvas.getZoom();
            const x = Math.abs(center.x - width / 2) < threshold ? width / 2 : center.x;
            const y = Math.abs(center.y - height / 2) < threshold ? height / 2 : center.y;
            if (x !== center.x || y !== center.y) this.centerAt(target, x, y);
        });
        this.history = [JSON.stringify(this.doc)];
        this.historyIndex = 0;
        this.emit();
    }

    subscribe = (listener: () => void) => {
        this.listeners.add(listener);
        return () => { this.listeners.delete(listener); };
    };

    getSnapshot = () => this.snapshot;

    private emit() {
        if (this.disposed) return;
        this.snapshot = {
            revision: ++this.revision,
            doc: this.doc,
            active: this.canvas.getActiveObject(),
            selected: this.canvas.getActiveObjects(),
            objects: [...this.canvas.getObjects()],
            canUndo: this.historyIndex > 0,
            canRedo: this.historyIndex < this.history.length - 1,
            busy: this.pending > 0,
            zoom: this.zoom,
            fit: this.fitMode,
            view: this.view,
            drawing: this.drawing,
            brushColor: this.brushColor,
            brushWidth: this.brushWidth,
            message: this.message,
        };
        this.listeners.forEach((listener) => listener());
    }

    notify(text: string, kind: "error" | "info" = "info") {
        this.message = { text, kind };
        this.emit();
    }

    dismissMessage() {
        this.message = null;
        this.emit();
    }

    run(action: () => void | Promise<void>): Promise<void> {
        this.pending++;
        this.emit();
        const task = this.queue.then(async () => {
            if (this.disposed) return;
            try {
                await action();
            } catch (error) {
                this.message = { text: error instanceof Error ? error.message : "Terjadi kesalahan. Coba lagi.", kind: "error" };
            } finally {
                this.pending--;
                if (!this.disposed) {
                    this.canvas.requestRenderAll();
                    this.emit();
                }
            }
        });
        this.queue = task;
        return task;
    }

    get variant() {
        return this.doc.variants[this.doc.active];
    }

    private capture(): DesignDocument {
        this.variant.objects = this.canvas.toObject(CUSTOM_PROPS).objects;
        return this.doc;
    }

    getDocument(): DesignDocument {
        return JSON.parse(JSON.stringify(this.capture())) as DesignDocument;
    }

    private commit(coalesce = "") {
        if (this.disposed) return;
        const json = JSON.stringify(this.capture());
        if (json !== this.history[this.historyIndex]) {
            const now = Date.now();
            const merge = coalesce && coalesce === this.lastCoalesce && now - this.lastCommit < 800 && this.historyIndex > 0 && this.historyIndex === this.history.length - 1;
            this.history = this.history.slice(0, this.historyIndex + 1);
            if (merge) this.history[this.historyIndex] = json;
            else {
                this.history.push(json);
                this.historyIndex++;
            }
            while (this.history.length > 2 && (this.history.length > 50 || this.history.reduce((sum, h) => sum + h.length, 0) > 60_000_000)) {
                this.history.shift();
                this.historyIndex--;
            }
            this.lastCoalesce = coalesce;
            this.lastCommit = now;
            this.onChange?.(this.doc);
        }
        this.canvas.requestRenderAll();
        this.emit();
    }

    private async restore(doc: DesignDocument, selectedIds: string[] = []) {
        const variant = doc.variants[doc.active];
        await ensureObjectFonts(variant.objects);
        const objects = await enliven(this.fabric, variant.objects);
        if (this.disposed) return;
        this.canvas.discardActiveObject();
        this.canvas.remove(...this.canvas.getObjects());
        this.doc = doc;
        objects.forEach((o) => this.applyInteraction(o));
        this.canvas.add(...objects);
        this.updateDimensions();
        const selected = objects.filter((o) => selectedIds.includes(o.id) && o.visible && !o.locked);
        this.selectObjects(selected);
        this.canvas.requestRenderAll();
    }

    private applyInteraction(o: FabricObject) {
        const enabled = !o.locked && o.visible !== false;
        o.set({ selectable: enabled, evented: enabled });
        o.setCoords();
    }

    private centerAt(o: FabricObject, x: number, y: number) {
        o.setPositionByOrigin(new this.fabric.Point(x, y), "center", "center");
        o.setCoords();
    }

    private selectObjects(objects: FabricObject[]) {
        this.canvas.discardActiveObject();
        if (objects.length === 1) this.canvas.setActiveObject(objects[0]);
        else if (objects.length > 1) this.canvas.setActiveObject(new this.fabric.ActiveSelection(objects, { canvas: this.canvas }));
        this.canvas.requestRenderAll();
    }

    private add(o: FabricObject, name: string, select = true) {
        o.set({
            id: o.id || uid(),
            name,
            locked: false,
            cornerColor: "#ff8a00",
            cornerStrokeColor: "#ffffff",
            borderColor: "#ff8a00",
            transparentCorners: false,
            cornerStyle: "circle",
        });
        this.setDrawing(false);
        this.canvas.add(o);
        if (select) this.selectObjects([o]);
        return o;
    }

    private place(o: FabricObject, x?: number, y?: number) {
        const { width, height } = canvasSize(this.doc.spec);
        o.set(BASE);
        this.centerAt(o, x ?? width / 2, y ?? height / 2);
        return o;
    }

    private fitObject(o: FabricObject, maxWidth: number, maxHeight: number, cover = false) {
        const w = Math.max(1, o.width);
        const h = Math.max(1, o.height);
        const scale = cover ? Math.max(maxWidth / w, maxHeight / h) : Math.min(maxWidth / w, maxHeight / h);
        o.set({ scaleX: scale, scaleY: scale });
        o.setCoords();
    }

    setViewport(width: number, height: number) {
        this.viewport = { width, height };
        if (this.fitMode) this.updateDimensions();
    }

    private updateDimensions() {
        const { width, height } = canvasSize(this.doc.spec);
        if (this.fitMode) {
            const availableW = Math.max(100, this.viewport.width - 110);
            const availableH = Math.max(100, this.viewport.height - 110);
            const scale = Math.min(availableW / width, availableH / height);
            this.zoom = scale / ((96 / 25.4) / PX_PER_MM);
        }
        const scale = this.zoom * (96 / 25.4) / PX_PER_MM;
        this.canvas.setDimensions({ width: Math.round(width * scale), height: Math.round(height * scale) });
        this.canvas.setZoom(scale);
        this.canvas.calcOffset();
        this.canvas.requestRenderAll();
        this.emit();
    }

    setZoom(zoom: number | "fit") {
        if (zoom === "fit") this.fitMode = true;
        else {
            this.fitMode = false;
            this.zoom = Math.min(8, Math.max(0.1, zoom));
        }
        this.updateDimensions();
    }

    setView(key: keyof ViewOptions) {
        this.view = { ...this.view, [key]: !this.view[key] };
        this.emit();
    }

    undo() {
        return this.run(async () => {
            if (this.historyIndex <= 0) return;
            const doc = JSON.parse(this.history[this.historyIndex - 1]) as DesignDocument;
            await this.restore(doc);
            this.historyIndex--;
            this.lastCoalesce = "";
            this.onChange?.(this.doc);
        });
    }

    redo() {
        return this.run(async () => {
            if (this.historyIndex >= this.history.length - 1) return;
            const doc = JSON.parse(this.history[this.historyIndex + 1]) as DesignDocument;
            await this.restore(doc);
            this.historyIndex++;
            this.lastCoalesce = "";
            this.onChange?.(this.doc);
        });
    }

    loadDocument(input: unknown, resetHistory = false) {
        return this.run(async () => {
            const parsed = designDocumentSchema.safeParse(input);
            if (!parsed.success) throw new Error("File desain tidak valid atau tidak didukung.");
            this.setDrawing(false);
            await this.restore(parsed.data);
            this.fitMode = true;
            this.updateDimensions();
            if (resetHistory) {
                this.history = [JSON.stringify(this.capture())];
                this.historyIndex = 0;
                this.lastCoalesce = "";
                this.onChange?.(this.doc);
            } else this.commit();
        });
    }

    newDocument(spec: LabelSpec) {
        return this.loadDocument(createDocument(spec));
    }

    applySpec(input: LabelSpec) {
        return this.run(async () => {
            const next = this.getDocument();
            await this.resizeDocument(next, input);
            if (next.variants.length > input.variants) next.variants = next.variants.slice(0, input.variants);
            while (next.variants.length < input.variants) next.variants.push(createVariant(next.variants.length));
            next.active = Math.min(next.active, next.variants.length - 1);
            await this.restore(next);
            this.fitMode = true;
            this.updateDimensions();
            this.commit();
        });
    }

    /** Applies a new spec to `doc` in place, rescaling the artwork of every variant. */
    private async resizeDocument(doc: DesignDocument, spec: LabelSpec) {
        const old = doc.spec;
        doc.spec = { ...spec };
        if (old.w === spec.w && old.h === spec.h) return;
        const oldSize = canvasSize(old);
        const newSize = canvasSize(spec);
        const sx = spec.w / old.w;
        const sy = spec.h / old.h;
        const scale = Math.min(sx, sy);
        for (const variant of doc.variants) {
            const objects = await enliven(this.fabric, variant.objects);
            variant.objects = objects.map((o) => {
                const c = o.getCenterPoint();
                this.centerAt(o, newSize.width / 2 + (c.x - oldSize.width / 2) * sx, newSize.height / 2 + (c.y - oldSize.height / 2) * sy);
                o.set({ scaleX: o.scaleX * scale, scaleY: o.scaleY * scale });
                o.setCoords();
                return o.toObject(CUSTOM_PROPS);
            });
            variant.guides = variant.guides.map((g) => ({
                ...g,
                position: g.axis === "x"
                    ? BLEED_MM + (g.position - BLEED_MM) * sx
                    : BLEED_MM + (g.position - BLEED_MM) * sy,
            }));
        }
    }

    switchVariant(index: number) {
        return this.run(async () => {
            if (index === this.doc.active || !this.doc.variants[index]) return;
            this.finishEditing();
            const doc = this.getDocument();
            doc.active = index;
            this.setDrawing(false);
            await this.restore(doc);
            // Record navigation so undo restores the variant in which an edit occurred.
            this.commit();
        });
    }

    renameVariant(name: string) {
        return this.run(() => {
            this.variant.name = name.slice(0, 100);
            this.commit("rename");
        });
    }

    duplicateVariant() {
        return this.run(async () => {
            const doc = this.getDocument();
            if (doc.variants.length >= 5) throw new Error("Maksimal 5 varian desain.");
            const copy: DesignVariant = JSON.parse(JSON.stringify(doc.variants[doc.active]));
            copy.id = uid();
            copy.name = `Side ${doc.variants.length + 1}`;
            doc.variants.push(copy);
            doc.active = doc.variants.length - 1;
            doc.spec.variants = doc.variants.length;
            await this.restore(doc);
            this.commit();
        });
    }

    deleteVariant() {
        return this.run(async () => {
            const doc = this.getDocument();
            if (doc.variants.length <= 1) return;
            doc.variants.splice(doc.active, 1);
            doc.active = Math.min(doc.active, doc.variants.length - 1);
            doc.spec.variants = doc.variants.length;
            await this.restore(doc);
            this.commit();
        });
    }

    finishEditing() {
        const active = this.canvas.getActiveObject();
        if (active?.isEditing) active.exitEditing();
    }

    addText(kind: "heading" | "subheading" | "body" | "curved", preset?: { text: string; font: string; size: number; weight: string; color: string }) {
        return this.run(async () => {
            const font = preset?.font ?? "Poppins";
            const weight = preset?.weight ?? (kind === "heading" ? "bold" : "normal");
            await ensureFont(font, weight);
            if (this.disposed) return;
            const unit = Math.min(this.doc.spec.w, this.doc.spec.h) * PX_PER_MM;
            if (kind === "curved") {
                const o = createCurvedText(this.fabric, { text: "CURVED TEXT", fontSize: unit * 0.1, fontFamily: font, fill: "#222222", reverse: false });
                this.add(this.place(o), "Curved text");
                this.commit();
                return;
            }
            const text = preset?.text ?? (kind === "heading" ? "Heading" : kind === "subheading" ? "Subheading" : "Add a little bit of body text");
            const size = unit * (preset?.size ?? (kind === "heading" ? 0.13 : kind === "subheading" ? 0.085 : 0.055));
            const o = new this.fabric.Textbox(text, {
                ...BASE, width: this.doc.spec.w * PX_PER_MM * 0.72,
                fontSize: size, fontFamily: font, fontWeight: weight,
                fill: preset?.color ?? "#222222", textAlign: "center", lineHeight: 1.16,
            });
            this.add(this.place(o), text.split("\n")[0]);
            this.commit();
        });
    }

    addShape(kind: "rect" | "ellipse" | "triangle" | "hexagon" | "line" | "star") {
        return this.run(() => {
            const f = this.fabric;
            const s = Math.min(this.doc.spec.w, this.doc.spec.h) * PX_PER_MM * 0.35;
            const common = { ...BASE, fill: "#ff8a00", strokeWidth: 0 };
            let o: FabricObject;
            if (kind === "rect") o = new f.Rect({ ...common, width: s, height: s * 0.7 });
            else if (kind === "ellipse") o = new f.Ellipse({ ...common, rx: s / 2, ry: s / 2 });
            else if (kind === "triangle") o = new f.Triangle({ ...common, width: s, height: s });
            else if (kind === "line") o = new f.Line([0, 0, s * 1.5, 0], { ...BASE, stroke: "#222222", strokeWidth: 3 });
            else {
                const count = kind === "star" ? 10 : 6;
                const points = Array.from({ length: count }, (_, i) => {
                    const a = -Math.PI / 2 + i * Math.PI * 2 / count;
                    const r = kind === "star" && i % 2 ? s / 4 : s / 2;
                    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
                });
                o = new f.Polygon(points, common);
            }
            const names = { rect: "Rectangle", ellipse: "Ellipse", triangle: "Triangle", hexagon: "Hexagon", line: "Line", star: "Star" };
            this.add(this.place(o), names[kind]);
            this.commit();
        });
    }

    addIcon(icon: { name: string; path: string }, color = "#333333") {
        return this.run(() => {
            const o = new this.fabric.Path(icon.path, { ...BASE, fill: color, fillRule: "evenodd", strokeWidth: 0 });
            const s = Math.min(this.doc.spec.w, this.doc.spec.h) * PX_PER_MM * 0.3;
            this.fitObject(o, s, s);
            this.add(this.place(o), icon.name);
            this.commit();
        });
    }

    addFrame(kind: "circle" | "rect") {
        return this.run(() => {
            const f = this.fabric;
            const w = this.doc.spec.w * PX_PER_MM * 0.75;
            const h = this.doc.spec.h * PX_PER_MM * 0.75;
            const common = { ...BASE, fill: "", stroke: "#333333", strokeWidth: 3 };
            const o = kind === "circle"
                ? new f.Ellipse({ ...common, rx: w / 2, ry: h / 2 })
                : new f.Rect({ ...common, width: w, height: h, rx: 12, ry: 12 });
            this.add(this.place(o), "Frame");
            this.commit();
        });
    }

    setDrawing(enabled: boolean) {
        this.drawing = enabled;
        this.canvas.isDrawingMode = enabled;
        this.canvas.freeDrawingBrush.color = this.brushColor;
        this.canvas.freeDrawingBrush.width = this.brushWidth * PX_PER_MM;
        if (enabled) this.canvas.discardActiveObject();
        this.canvas.requestRenderAll();
        this.emit();
    }

    setBrush(color: string, width: number) {
        this.brushColor = color;
        this.brushWidth = width;
        this.setDrawing(true);
    }

    private async imageObject(src: string) {
        const image = await loadImage(src);
        // SVG images without intrinsic dimensions can report zero size in some browsers.
        if (!image.naturalWidth || !image.naturalHeight) {
            image.width = 300;
            image.height = 300;
        }
        return new this.fabric.Image(image, BASE);
    }

    addImage(src: string, name: string) {
        return this.run(async () => {
            const data = src.startsWith("data:") ? src : await fetchImageAsDataUrl(src);
            const o = await this.imageObject(data);
            if (this.disposed) return;
            const s = canvasSize(this.doc.spec);
            this.fitObject(o, s.width * 0.6, s.height * 0.6);
            this.add(this.place(o), name);
            this.commit();
        });
    }

    uploadFiles(files: File[]) {
        return this.run(async () => {
            for (const file of files) {
                if (this.doc.uploads.length >= 100) throw new Error("Maksimal 100 gambar tersimpan. Hapus gambar lama dari panel Upload.");
                const src = await imageFileToDataUrl(file);
                const o = await this.imageObject(src);
                if (this.disposed) return;
                const size = canvasSize(this.doc.spec);
                this.fitObject(o, size.width * 0.6, size.height * 0.6);
                this.doc.uploads.push({ id: uid(), name: file.name.slice(0, 255), src });
                this.add(this.place(o), file.name);
                this.commit();
            }
        });
    }

    saveUpload(src: string, name: string) {
        return this.run(async () => {
            if (this.doc.uploads.length >= 100) throw new Error("Maksimal 100 gambar tersimpan.");
            const o = await this.imageObject(src);
            if (this.disposed) return;
            const size = canvasSize(this.doc.spec);
            this.fitObject(o, size.width * 0.6, size.height * 0.6);
            this.doc.uploads.push({ id: uid(), name, src });
            this.add(this.place(o), name);
            this.commit();
        });
    }

    removeUpload(id: string) {
        return this.run(() => {
            this.doc.uploads = this.doc.uploads.filter((u) => u.id !== id);
            this.commit();
        });
    }

    addCode(kind: "qr" | "barcode", value: string) {
        return this.run(async () => {
            const f = this.fabric;
            let o: FabricObject;
            if (kind === "qr") {
                if (!value.trim()) throw new Error("Isi konten QR code terlebih dahulu.");
                const QRCode = (await import("qrcode")).default;
                const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
                const n = qr.modules.size;
                const parts: string[] = [];
                for (let y = 0; y < n; y++) {
                    for (let x = 0; x < n; x++) {
                        if (qr.modules.get(y, x)) parts.push(`M${x + 4} ${y + 4}h1v1h-1Z`);
                    }
                }
                const bg = new f.Rect({ left: 0, top: 0, width: n + 8, height: n + 8, fill: "#ffffff", strokeWidth: 0 });
                const path = new f.Path(parts.join(""), { fill: "#000000", strokeWidth: 0 });
                // Fabric paths normalize their position to the path's bounding box.
                this.alignPathToOrigin(path);
                o = new f.Group([bg, path], BASE);
            } else {
                const code = barcodePath(value);
                const bg = new f.Rect({ left: 0, top: 0, width: code.width, height: 78, fill: "#ffffff", strokeWidth: 0 });
                const path = new f.Path(code.path, { fill: "#000000", strokeWidth: 0 });
                this.alignPathToOrigin(path);
                const label = new f.Text(code.value, { ...BASE, left: code.width / 2, top: 69, fontSize: 10, fontFamily: "Courier New", fill: "#000000" });
                o = new f.Group([bg, path, label], BASE);
            }
            if (this.disposed) return;
            const size = canvasSize(this.doc.spec);
            this.fitObject(o, size.width * (kind === "qr" ? 0.4 : 0.65), size.height * 0.4);
            this.add(this.place(o), kind === "qr" ? "QR Code" : "Barcode");
            this.commit();
        });
    }

    private alignPathToOrigin(path: FabricObject) {
        const internal = path as FabricObject & { pathOffset?: { x: number; y: number } };
        if (internal.pathOffset) {
            path.set({ left: internal.pathOffset.x, top: internal.pathOffset.y, originX: "center", originY: "center" });
        }
        path.setCoords();
    }

    /** Replaces the active variant's artwork. Resolves to whether the template was applied. */
    async applyTemplate(summary: TemplateSummary, mode: TemplateSizeMode) {
        let applied = false;
        await this.run(async () => {
            this.finishEditing();
            const template = await loadDesignTemplate(summary);
            await ensureObjectFonts(template.objects);
            if (this.disposed) return;
            expandCurvedText(this.fabric, template.objects);

            const next = this.getDocument();
            const variant = next.variants[next.active];
            variant.objects = [];
            if (mode === "resize") await this.resizeDocument(next, templateSpec(next.spec, template));

            const scale = templateScale(template, next.spec, mode);
            const { width, height } = canvasSize(next.spec);
            const left = (width - template.w * PX_PER_MM * scale) / 2;
            const top = (height - template.h * PX_PER_MM * scale) / 2;
            variant.background = template.background;
            variant.objects = template.objects.map((o) => ({
                ...o,
                id: uid(),
                name: typeof o.name === "string" && o.name ? o.name : "Element",
                locked: o.locked === true,
                left: left + Number(o.left ?? 0) * scale,
                top: top + Number(o.top ?? 0) * scale,
                scaleX: Number(o.scaleX ?? 1) * scale,
                scaleY: Number(o.scaleY ?? 1) * scale,
            }));

            this.setDrawing(false);
            await this.restore(next);
            if (this.disposed) return;
            if (mode === "resize") {
                this.fitMode = true;
                this.updateDimensions();
            }
            this.commit();
            applied = true;
        });
        return applied;
    }

    setBackground(color: string) {
        return this.run(() => {
            this.variant.background = color;
            this.commit("background");
        });
    }

    selectLayer(id: string, additive = false) {
        const o = this.canvas.getObjects().find((item) => item.id === id);
        if (!o) return;
        if (o.locked || !o.visible) {
            this.notify(o.locked ? "Buka kunci layer untuk mengeditnya." : "Tampilkan layer untuk memilihnya.");
            return;
        }
        this.setDrawing(false);
        const current = this.canvas.getActiveObjects();
        this.selectObjects(additive ? (current.includes(o) ? current.filter((c) => c !== o) : [...current, o]) : [o]);
        this.emit();
    }

    selectAll() {
        this.selectObjects(this.canvas.getActiveObjects().length || this.canvas.getObjects().length
            ? this.canvas.getObjects().filter((o) => o.visible && !o.locked)
            : []);
        this.emit();
    }

    updateLayer(id: string, action: "visible" | "locked" | "delete" | "rename", value?: string) {
        return this.run(() => {
            const o = this.canvas.getObjects().find((item) => item.id === id);
            if (!o) return;
            if (action === "rename") o.set({ name: (value ?? "").slice(0, 100) || "Layer" });
            else if (action === "delete") {
                if (o.locked) return;
                this.canvas.discardActiveObject();
                this.canvas.remove(o);
            } else {
                this.canvas.discardActiveObject();
                if (action === "visible") o.set({ visible: !o.visible });
                if (action === "locked") o.set({ locked: !o.locked });
                this.applyInteraction(o);
            }
            this.commit();
        });
    }

    updateSelected(props: FabricProps, coalesce = "") {
        return this.run(async () => {
            const active = this.canvas.getActiveObject();
            if (!active || active.locked) return;
            if (typeof props.fontFamily === "string" && !active.curve) await ensureFont(props.fontFamily, active.fontWeight, active.fontStyle);
            if (props.fontWeight !== undefined && active.fontFamily) await ensureFont(active.fontFamily, props.fontWeight as string | number, active.fontStyle);
            if (this.disposed) return;
            if (active.curve) {
                const data: CurveData = { ...active.curve };
                if (typeof props.text === "string") data.text = props.text;
                if (typeof props.fontFamily === "string") data.fontFamily = props.fontFamily;
                if (typeof props.fontSize === "number") data.fontSize = props.fontSize;
                if (typeof props.fill === "string") data.fill = props.fill;
                if (typeof props.reverse === "boolean") data.reverse = props.reverse;
                if (props.fontWeight !== undefined) data.fontWeight = props.fontWeight as string | number;
                if ("stroke" in props) data.stroke = typeof props.stroke === "string" ? props.stroke : null;
                if (typeof props.strokeWidth === "number") data.strokeWidth = props.strokeWidth;
                if (["text", "fontFamily", "fontSize", "fontWeight", "fill", "stroke", "strokeWidth", "reverse"].some((key) => key in props)) {
                    await ensureFont(data.fontFamily, data.fontWeight);
                    if (this.disposed) return;
                    const replacement = createCurvedText(this.fabric, data);
                    const c = active.getCenterPoint();
                    replacement.set({
                        id: active.id, name: active.name, scaleX: active.scaleX, scaleY: active.scaleY,
                        angle: active.angle, flipX: active.flipX, flipY: active.flipY,
                        opacity: active.opacity, shadow: active.shadow, locked: false,
                    });
                    this.centerAt(replacement, c.x, c.y);
                    const index = this.canvas.getObjects().indexOf(active);
                    this.canvas.discardActiveObject();
                    this.canvas.remove(active);
                    this.canvas.add(replacement);
                    this.canvas.moveTo(replacement, index);
                    this.canvas.setActiveObject(replacement);
                    this.commit(coalesce);
                    return;
                }
            }
            const targets = active.type === "activeSelection" ? active.getObjects() : [active];
            for (const target of targets) {
                if ("fill" in props || "stroke" in props || "strokeWidth" in props) {
                    this.paint(target, props);
                }
                const rest = { ...props };
                delete rest.fill;
                delete rest.stroke;
                delete rest.strokeWidth;
                delete rest.reverse;
                target.set(rest);
                if (isText(target)) target.initDimensions();
                target.set({ dirty: true });
                target.setCoords();
            }
            active.set({ dirty: true });
            active.setCoords();
            this.commit(coalesce);
        });
    }

    private paint(o: FabricObject, props: FabricProps) {
        const paint: FabricProps = {};
        for (const key of ["fill", "stroke", "strokeWidth"]) if (key in props) paint[key] = props[key];
        if (o.type === "group") o.getObjects().forEach((child) => this.paint(child, paint));
        else if (o.type !== "image") {
            if (o.type === "line" && "fill" in paint) {
                paint.stroke = paint.fill;
                delete paint.fill;
            }
            o.set({ ...paint, dirty: true });
        }
    }

    setShadow(enabled: boolean) {
        return this.updateSelected({
            shadow: enabled ? new this.fabric.Shadow({ color: "rgba(0,0,0,0.35)", blur: 8, offsetX: 4, offsetY: 4 }) : null,
        });
    }

    transform(action: "left" | "center" | "right" | "top" | "middle" | "bottom" | "flipX" | "flipY" | "front" | "forward" | "backward" | "back" | "fit" | "fill") {
        return this.run(() => {
            const o = this.canvas.getActiveObject();
            if (!o || o.locked) return;
            const objects = this.canvas.getObjects();
            const b = BLEED_MM * PX_PER_MM;
            const w = this.doc.spec.w * PX_PER_MM;
            const h = this.doc.spec.h * PX_PER_MM;
            if (["front", "forward", "backward", "back"].includes(action)) {
                const selected = this.canvas.getActiveObjects();
                const remaining = objects.filter((item) => !selected.includes(item));
                let next = [...objects];
                if (action === "front") next = [...remaining, ...selected];
                if (action === "back") next = [...selected, ...remaining];
                if (action === "forward") {
                    for (let i = next.length - 2; i >= 0; i--) {
                        if (selected.includes(next[i]) && !selected.includes(next[i + 1])) [next[i], next[i + 1]] = [next[i + 1], next[i]];
                    }
                }
                if (action === "backward") {
                    for (let i = 1; i < next.length; i++) {
                        if (selected.includes(next[i]) && !selected.includes(next[i - 1])) [next[i], next[i - 1]] = [next[i - 1], next[i]];
                    }
                }
                next.forEach((item, i) => this.canvas.moveTo(item, i));
            } else if (action === "flipX" || action === "flipY") {
                o.set({ [action]: !o[action] });
            } else if (action === "fit" || action === "fill") {
                const bounds = o.getBoundingRect(true, true);
                const targetW = action === "fill" ? w + 2 * b : w - 2 * b;
                const targetH = action === "fill" ? h + 2 * b : h - 2 * b;
                const scale = action === "fill"
                    ? Math.max(targetW / bounds.width, targetH / bounds.height)
                    : Math.min(targetW / bounds.width, targetH / bounds.height);
                o.set({ scaleX: o.scaleX * scale, scaleY: o.scaleY * scale });
                this.centerAt(o, b + w / 2, b + h / 2);
            } else {
                const bounds = o.getBoundingRect(true, true);
                const c = o.getCenterPoint();
                let x = c.x;
                let y = c.y;
                if (action === "left") x += b - bounds.left;
                if (action === "right") x += b + w - bounds.left - bounds.width;
                if (action === "center") x = b + w / 2;
                if (action === "top") y += b - bounds.top;
                if (action === "bottom") y += b + h - bounds.top - bounds.height;
                if (action === "middle") y = b + h / 2;
                this.centerAt(o, x, y);
            }
            o.setCoords();
            this.commit();
        });
    }

    setPosition(axis: "x" | "y", mm: number) {
        return this.run(() => {
            const o = this.canvas.getActiveObject();
            if (!o || o.locked) return;
            const c = o.getCenterPoint();
            this.centerAt(o, axis === "x" ? (mm + BLEED_MM) * PX_PER_MM : c.x, axis === "y" ? (mm + BLEED_MM) * PX_PER_MM : c.y);
            this.commit(`position-${axis}`);
        });
    }

    setSize(axis: "width" | "height", mm: number, keepRatio = true) {
        return this.run(() => {
            const o = this.canvas.getActiveObject();
            if (!o || o.locked || mm <= 0) return;
            const bounds = o.getBoundingRect(true, true);
            const ratio = mm * PX_PER_MM / Math.max(0.01, bounds[axis]);
            const c = o.getCenterPoint();
            if (keepRatio) o.set({ scaleX: o.scaleX * ratio, scaleY: o.scaleY * ratio });
            else if (axis === "width") o.set({ scaleX: o.scaleX * ratio });
            else o.set({ scaleY: o.scaleY * ratio });
            this.centerAt(o, c.x, c.y);
            this.commit(`size-${axis}`);
        });
    }

    nudge(dx: number, dy: number) {
        return this.run(() => {
            const o = this.canvas.getActiveObject();
            if (!o || o.locked) return;
            o.set({ left: o.left + dx * PX_PER_MM, top: o.top + dy * PX_PER_MM });
            o.setCoords();
            this.commit("nudge");
        });
    }

    maskImage(shape: "circle" | "rect" | "none") {
        return this.run(() => {
            const o = this.canvas.getActiveObject();
            if (!o || o.type !== "image" || o.locked) return;
            const f = this.fabric;
            const clip = shape === "none" ? null : shape === "circle"
                ? new f.Ellipse({ ...BASE, left: 0, top: 0, rx: o.width / 2, ry: o.height / 2 })
                : new f.Rect({ ...BASE, left: 0, top: 0, width: o.width, height: o.height, rx: o.width * 0.1, ry: o.height * 0.1 });
            o.set({ clipPath: clip, dirty: true });
            this.commit();
        });
    }

    cropImage(left: number, top: number, right: number, bottom: number) {
        return this.run(async () => {
            const o = this.canvas.getActiveObject();
            if (!o || o.type !== "image" || o.locked) return;
            const serialized = o.toObject(CUSTOM_PROPS);
            const image = await loadImage(String(serialized.src));
            if (this.disposed) return;
            // Crop relative to the original image so repeated adjustments remain predictable.
            const iw = image.naturalWidth || image.width;
            const ih = image.naturalHeight || image.height;
            const x = iw * left / 100;
            const y = ih * top / 100;
            const w = iw * (100 - left - right) / 100;
            const h = ih * (100 - top - bottom) / 100;
            if (w < 1 || h < 1) throw new Error("Area crop terlalu kecil.");
            const c = o.getCenterPoint();
            o.set({ cropX: x, cropY: y, width: w, height: h, clipPath: null, dirty: true });
            this.centerAt(o, c.x, c.y);
            this.commit();
        });
    }

    group() {
        return this.run(() => {
            const selected = this.canvas.getActiveObjects();
            if (selected.length < 2) return;
            const ordered = this.canvas.getObjects().filter((o) => selected.includes(o));
            this.canvas.discardActiveObject();
            const index = this.canvas.getObjects().indexOf(ordered[ordered.length - 1]);
            this.canvas.remove(...ordered);
            const group = new this.fabric.Group(ordered, { ...BASE, id: uid(), name: "Group", locked: false });
            this.canvas.add(group);
            this.canvas.moveTo(group, Math.max(0, index - ordered.length + 1));
            this.canvas.setActiveObject(group);
            this.commit();
        });
    }

    ungroup() {
        return this.run(() => {
            const group = this.canvas.getActiveObject();
            if (!group || group.type !== "group" || group.locked) return;
            const index = this.canvas.getObjects().indexOf(group);
            this.canvas.discardActiveObject();
            this.canvas.remove(group);
            const children = [...group.getObjects()];
            group.destroy();
            children.forEach((child, i) => {
                child.set({ id: uid(), name: child.name || child.text || "Element", group: undefined });
                this.canvas.add(child);
                this.canvas.moveTo(child, index + i);
                this.applyInteraction(child);
            });
            this.selectObjects(children.filter((c) => c.visible && !c.locked));
            this.commit();
        });
    }

    reorderLayer(id: string, targetId: string) {
        return this.run(() => {
            const objects = this.canvas.getObjects();
            const o = objects.find((item) => item.id === id);
            const target = objects.findIndex((item) => item.id === targetId);
            if (!o || o.locked || target < 0) return;
            this.canvas.moveTo(o, target);
            this.commit();
        });
    }

    deleteSelected() {
        return this.run(() => {
            const selected = this.canvas.getActiveObjects().filter((o) => !o.locked);
            this.canvas.discardActiveObject();
            this.canvas.remove(...selected);
            this.commit();
        });
    }

    clear() {
        return this.run(() => {
            this.canvas.discardActiveObject();
            const remaining = this.canvas.getObjects().filter((o) => o.locked);
            this.canvas.remove(...this.canvas.getObjects().filter((o) => !o.locked));
            this.commit();
            if (remaining.length) this.notify("Layer yang terkunci tetap dipertahankan.");
        });
    }

    copy() {
        const selected = this.canvas.getActiveObjects();
        if (!selected.length) return;
        const all = this.canvas.toObject(CUSTOM_PROPS).objects;
        const ids = new Set(selected.map((o) => o.id));
        this.clipboard = all.filter((o) => ids.has(String(o.id)));
    }

    cut() {
        this.copy();
        return this.deleteSelected();
    }

    paste(source?: SerializedFabric[]) {
        const data = source ?? this.clipboard;
        if (!data.length) return Promise.resolve();
        return this.run(async () => {
            const objects = await enliven(this.fabric, data);
            if (this.disposed) return;
            const renew = (o: FabricObject) => {
                o.set({ id: uid() });
                if (o.type === "group") o.getObjects().forEach(renew);
            };
            objects.forEach((o) => {
                renew(o);
                o.set({ left: o.left + PX_PER_MM, top: o.top + PX_PER_MM });
                this.applyInteraction(o);
            });
            this.canvas.discardActiveObject();
            this.canvas.add(...objects);
            this.selectObjects(objects.filter((o) => !o.locked && o.visible));
            this.commit();
        });
    }

    duplicate() {
        const selected = new Set(this.canvas.getActiveObjects().map((o) => o.id));
        return this.paste(this.canvas.toObject(CUSTOM_PROPS).objects.filter((o) => selected.has(String(o.id))));
    }

    addGuide(axis: "x" | "y", position: number) {
        return this.run(() => {
            if (this.variant.guides.length >= 100) return;
            this.variant.guides.push({ id: uid(), axis, position });
            this.commit();
        });
    }

    removeGuide(id: string) {
        return this.run(() => {
            this.variant.guides = this.variant.guides.filter((g) => g.id !== id);
            this.commit();
        });
    }

    clearGuides() {
        return this.run(() => {
            this.variant.guides = [];
            this.commit();
        });
    }

    async render(doc: DesignDocument, index: number, dpi = 150, bleed = false, white = false): Promise<HTMLCanvasElement> {
        const variant = doc.variants[index];
        const spec = doc.spec;
        const size = canvasSize(spec);
        let multiplier = dpi / 25.4 / PX_PER_MM;
        multiplier = Math.min(multiplier, 8192 / Math.max(size.width, size.height), Math.sqrt(32_000_000 / (size.width * size.height)));
        const element = document.createElement("canvas");
        const canvas = new this.fabric.StaticCanvas(element, { ...size, enableRetinaScaling: false, renderOnAddRemove: false });
        try {
            await ensureObjectFonts(variant.objects);
            const objects = await enliven(this.fabric, variant.objects);
            canvas.add(...objects);
            const rendered = canvas.toCanvasElement(multiplier);
            const inset = bleed ? 0 : BLEED_MM * PX_PER_MM;
            const out = document.createElement("canvas");
            out.width = Math.max(1, Math.round((size.width - inset * 2) * multiplier));
            out.height = Math.max(1, Math.round((size.height - inset * 2) * multiplier));
            const ctx = out.getContext("2d");
            if (!ctx) throw new Error("Canvas tidak tersedia.");
            if (white) {
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, out.width, out.height);
            }
            ctx.save();
            ctx.scale(out.width / (size.width - inset * 2), out.height / (size.height - inset * 2));
            ctx.translate(-inset, -inset);
            ctx.clip(new Path2D(labelPath(spec, bleed ? BLEED_MM : 0)));
            if (variant.background !== "transparent") {
                ctx.fillStyle = variant.background;
                ctx.fillRect(0, 0, size.width, size.height);
            }
            ctx.drawImage(rendered, 0, 0, size.width, size.height);
            ctx.restore();
            return out;
        } finally {
            canvas.dispose();
        }
    }

    async preview(dpi = 120) {
        this.finishEditing();
        await this.queue;
        return this.render(this.getDocument(), this.doc.active, dpi, false);
    }

    saveFile() {
        return this.run(() => {
            this.finishEditing();
            downloadBlob(JSON.stringify(this.getDocument()), "application/json", `${safeFilename(this.variant.name)}.kitalabel.json`);
        });
    }

    importFile(file: File) {
        return this.run(async () => {
            if (file.size > 100 * 1024 * 1024) throw new Error("File desain terlalu besar.");
            let input: unknown;
            try {
                input = JSON.parse(await file.text());
            } catch {
                throw new Error("File desain bukan JSON yang valid.");
            }
            const parsed = designDocumentSchema.safeParse(input);
            if (!parsed.success) throw new Error("File desain tidak valid atau tidak didukung.");
            this.setDrawing(false);
            await this.restore(parsed.data);
            this.commit();
            this.notify("Desain berhasil diimpor.");
        });
    }

    dispose() {
        this.disposed = true;
        this.listeners.clear();
        this.canvas.dispose();
    }
}
