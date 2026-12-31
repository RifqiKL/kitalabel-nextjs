import { z } from "zod";

export const PX_PER_MM = 10;
export const BLEED_MM = 1.5;

export const MIN_LABEL_MM = 30;

const materialSchema = z.enum(["paper_white", "film_white", "film_silver", "film_trans"]);
type Material = z.infer<typeof materialSchema>;

const MAX_LABEL_MM: Record<Material, number> = {
    paper_white: 307,
    film_white: 277,
    film_silver: 277,
    film_trans: 277,
};

/** Longest side, in millimetres, that can be printed on a material. */
export function maxLabelSize(material: Material) {
    return MAX_LABEL_MM[material];
}

const dimensionSchema = z.number().min(MIN_LABEL_MM).max(Math.max(...Object.values(MAX_LABEL_MM)));

export const labelSpecSchema = z.object({
    shape: z.enum(["Circle", "Rectangle", "Square", "Custom"]),
    w: dimensionSchema,
    h: dimensionSchema,
    material: materialSchema,
    lam: z.enum(["gloss", "matte", "none"]),
    out: z.enum(["sheet", "roll"]),
    arah: z.enum(["arah_1", "arah_2", "arah_3", "arah_4"]),
    variants: z.number().int().min(1).max(5),
    quantity: z.number().int().min(1).max(10_000_000),
}).refine((s) => (s.shape !== "Circle" && s.shape !== "Square") || s.w === s.h, {
    message: "Lebar dan tinggi harus sama untuk bentuk Circle dan Square.",
}).refine((s) => Math.max(s.w, s.h) <= maxLabelSize(s.material), {
    message: "Ukuran melebihi batas untuk bahan yang dipilih.",
});

export type LabelSpec = z.infer<typeof labelSpecSchema>;

export type SerializedObject = { type: string; [key: string]: unknown };

const allowedTypes = new Set(["rect", "circle", "ellipse", "triangle", "line", "polygon", "polyline", "path", "group", "text", "i-text", "textbox", "image"]);

// Detailed vector artwork from production templates can exceed 100,000 values in one group.
const MAX_OBJECT_VALUES = 300_000;

export function createObjectSchema(isAllowedSource: (src: string) => boolean) {
    return z.custom<SerializedObject>((value) => {
        let count = 0;
        const visit = (v: unknown, depth: number): boolean => {
            if (++count > MAX_OBJECT_VALUES || depth > 30) return false;
            if (v === null || typeof v !== "object") return true;
            if (Array.isArray(v)) return v.every((item) => visit(item, depth + 1));
            const obj = v as Record<string, unknown>;
            if (obj.clipTo) return false;
            for (const [key, child] of Object.entries(obj)) {
                if (key === "__proto__" || key === "constructor" || key === "prototype") return false;
                if ((key === "src" || key === "source") && typeof child === "string" && !isAllowedSource(child)) return false;
                if (!visit(child, depth + 1)) return false;
            }
            return true;
        };
        const checkObject = (v: unknown, depth: number): boolean => {
            if (!v || typeof v !== "object" || depth > 15) return false;
            const o = v as Record<string, unknown>;
            if (typeof o.type !== "string" || !allowedTypes.has(o.type)) return false;
            if (o.type === "image" && (typeof o.src !== "string" || !isAllowedSource(o.src))) return false;
            if (o.objects !== undefined && (!Array.isArray(o.objects) || !o.objects.every((c) => checkObject(c, depth + 1)))) return false;
            if (o.clipPath && !checkObject(o.clipPath, depth + 1)) return false;
            return true;
        };
        return checkObject(value, 0) && visit(value, 0);
    }, "Elemen desain tidak valid.");
}

const objectSchema = createObjectSchema(isSafeImageSource);

export function isSafeImageSource(src: string) {
    return /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,[a-z0-9+/=\s]+$/i.test(src)
        || /^\/design-studio\/[a-z0-9/_-]+\.(png|jpg|jpeg|webp|svg)$/i.test(src);
}

export const backgroundSchema = z.string().regex(/^(#[0-9a-fA-F]{6}|transparent)$/);

export const designDocumentSchema = z.object({
    format: z.literal("kitalabel-design"),
    version: z.literal(1),
    spec: labelSpecSchema,
    active: z.number().int().min(0).max(4),
    variants: z.array(z.object({
        id: z.string().min(1).max(100),
        name: z.string().max(100),
        background: backgroundSchema,
        objects: z.array(objectSchema).max(1000),
        guides: z.array(z.object({
            id: z.string(),
            axis: z.enum(["x", "y"]),
            position: z.number(),
        })).max(100),
    })).min(1).max(5),
    uploads: z.array(z.object({
        id: z.string(),
        name: z.string().max(255),
        src: z.string().refine(isSafeImageSource),
    })).max(100),
}).refine((d) => d.active < d.variants.length && d.variants.length === d.spec.variants, {
    message: "Jumlah varian desain tidak sesuai.",
});

export type DesignDocument = z.infer<typeof designDocumentSchema>;
export type DesignVariant = DesignDocument["variants"][number];

export const DEFAULT_SPEC: LabelSpec = {
    shape: "Circle",
    w: 30,
    h: 30,
    material: "film_white",
    lam: "matte",
    out: "sheet",
    arah: "arah_3",
    variants: 1,
    quantity: 2000,
};

export function specFromSearch(params: URLSearchParams): LabelSpec | null {
    if (![...params.keys()].some((key) => ["shape", "w", "h", "material", "quantity"].includes(key))) return null;
    const shape = params.get("shape");
    const material = params.get("material");
    const lam = params.get("lam");
    const out = params.get("out");
    const arah = params.get("arah");
    const variants = Math.min(5, Math.max(1, Number(params.get("variants") || 1)));
    const parsed = labelSpecSchema.safeParse({
        shape: shape === "Circle" || shape === "Rectangle" || shape === "Square" || shape === "Custom" ? shape : DEFAULT_SPEC.shape,
        w: Number(params.get("w") || DEFAULT_SPEC.w),
        h: Number(params.get("h") || DEFAULT_SPEC.h),
        material: material === "paper_white" || material === "film_white" || material === "film_silver" || material === "film_trans" ? material : DEFAULT_SPEC.material,
        lam: lam === "gloss" || lam === "matte" || lam === "none" ? lam : DEFAULT_SPEC.lam,
        out: out === "sheet" || out === "roll" ? out : DEFAULT_SPEC.out,
        arah: arah === "arah_1" || arah === "arah_2" || arah === "arah_3" || arah === "arah_4" ? arah : DEFAULT_SPEC.arah,
        variants: Number.isFinite(variants) ? variants : 1,
        quantity: Math.max(1, Number(params.get("quantity") || DEFAULT_SPEC.quantity)),
    });
    return parsed.success ? parsed.data : null;
}

export function studioSearch(spec: {
    shape: string;
    w: number;
    h: number;
    material: string;
    lam: string;
    out: string;
    arah: string;
    variants: number;
    quantity: number;
}) {
    const params = new URLSearchParams({
        shape: spec.shape,
        w: String(spec.w),
        h: String(spec.h),
        material: spec.material,
        lam: spec.lam,
        out: spec.out,
        arah: spec.arah,
        variants: String(Math.min(5, Math.max(1, spec.variants))),
        quantity: String(spec.quantity),
    });
    return `/design-studio?${params.toString()}`;
}

export function uid() {
    const https = typeof window === "undefined" || window.location.protocol === "https:";
    if (https && typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    const bytes = new Uint8Array(16);
    if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
        crypto.getRandomValues(bytes);
    } else {
        for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function createVariant(index: number): DesignVariant {
    return { id: uid(), name: `Side ${index + 1}`, background: "#ffffff", objects: [], guides: [] };
}

export function createDocument(spec: LabelSpec = DEFAULT_SPEC): DesignDocument {
    return {
        format: "kitalabel-design",
        version: 1,
        spec: { ...spec },
        active: 0,
        variants: Array.from({ length: spec.variants }, (_, i) => createVariant(i)),
        uploads: [],
    };
}

export function canvasSize(spec: Pick<LabelSpec, "w" | "h">) {
    return {
        width: (spec.w + BLEED_MM * 2) * PX_PER_MM,
        height: (spec.h + BLEED_MM * 2) * PX_PER_MM,
    };
}

/** Returns the label outline in canvas coordinates. Positive offsets expand it. */
export function labelPath(spec: Pick<LabelSpec, "shape" | "w" | "h">, offset = 0) {
    const { width, height } = canvasSize(spec);
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(1, (spec.w / 2 + offset) * PX_PER_MM);
    const ry = Math.max(1, (spec.h / 2 + offset) * PX_PER_MM);
    if (spec.shape === "Circle") {
        return `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;
    }
    if (spec.shape === "Custom") {
        const points = Array.from({ length: 240 }, (_, i) => {
            const a = (i / 240) * Math.PI * 2;
            const r = 0.95 + 0.05 * Math.cos(a * 12);
            return `${i === 0 ? "M" : "L"} ${(cx + Math.cos(a) * rx * r).toFixed(2)} ${(cy + Math.sin(a) * ry * r).toFixed(2)}`;
        });
        return `${points.join(" ")} Z`;
    }
    return `M ${cx - rx} ${cy - ry} H ${cx + rx} V ${cy + ry} H ${cx - rx} Z`;
}
