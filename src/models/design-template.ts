import { z } from "zod";
import { backgroundSchema, createObjectSchema, MIN_LABEL_MM, maxLabelSize, type LabelSpec } from "@/models/design-studio";

export type TemplateSizeMode = "resize" | "fit";

/** Asset paths are relative to the template catalog root and may not escape it. */
const assetPath = (folder: string, extensions: string) =>
    new RegExp(`^${folder}/[a-z0-9_-]+\\.(${extensions})$`, "i");

const imagePath = assetPath("images", "webp|png|jpg");

export function isTemplateImagePath(src: string) {
    return imagePath.test(src);
}

const geometry = {
    id: z.string().regex(/^[a-z0-9_-]+$/i),
    shape: z.enum(["Circle", "Rectangle", "Square"]),
    w: z.number().min(MIN_LABEL_MM).max(1000),
    h: z.number().min(MIN_LABEL_MM).max(1000),
};

const templateSummarySchema = z.object({
    ...geometry,
    name: z.string().min(1).max(100),
    keywords: z.string().max(2000).default(""),
    thumbnail: z.string().regex(assetPath("thumbnails", "webp|png|jpg")),
    src: z.string().regex(assetPath("templates", "json")),
});

export const templateCatalogSchema = z.object({
    version: z.literal(1),
    fonts: z.array(z.object({
        family: z.string().regex(/^[\w -]{1,60}$/),
        src: z.string().regex(assetPath("fonts", "ttf|otf|woff|woff2")),
    })).default([]),
    templates: z.array(templateSummarySchema),
});

/** Objects use editor units (PX_PER_MM) with the origin at the top-left corner of the label. */
export const designTemplateSchema = z.object({
    version: z.literal(1),
    ...geometry,
    background: backgroundSchema,
    objects: z.array(createObjectSchema(isTemplateImagePath)).min(1).max(1000),
});

export type TemplateSummary = z.infer<typeof templateSummarySchema>;
export type TemplateCatalog = z.infer<typeof templateCatalogSchema>;
export type DesignTemplate = z.infer<typeof designTemplateSchema>;
type TemplateGeometry = Pick<TemplateSummary, "shape" | "w" | "h">;

const round = (value: number) => Math.round(value * 100) / 100;

/** Returns `spec` resized to the template, scaled down proportionally when it exceeds the material limit. */
export function templateSpec(spec: LabelSpec, template: TemplateGeometry): LabelSpec {
    const max = maxLabelSize(spec.material);
    const scale = Math.min(1, max / Math.max(template.w, template.h));
    const fit = (value: number) => Math.min(max, Math.max(MIN_LABEL_MM, round(value * scale)));
    const w = fit(template.w);
    const h = template.shape === "Rectangle" ? fit(template.h) : w;
    return { ...spec, shape: template.shape, w, h };
}

export function hasSameGeometry(a: Pick<LabelSpec, "shape" | "w" | "h">, b: Pick<LabelSpec, "shape" | "w" | "h">) {
    return a.shape === b.shape && Math.abs(a.w - b.w) < 0.51 && Math.abs(a.h - b.h) < 0.51;
}

/** Scale applied to template artwork. Fitting into an existing canvas never enlarges it. */
export function templateScale(template: TemplateGeometry, target: Pick<LabelSpec, "w" | "h">, mode: TemplateSizeMode) {
    const scale = Math.min(target.w / template.w, target.h / template.h);
    return mode === "fit" ? Math.min(1, scale) : scale;
}

const normalize = (value: string) => value.toLowerCase().replace(/[,_]+/g, " ").replace(/\s+/g, " ").trim();

export function matchesTemplate(template: TemplateSummary, query: string) {
    const terms = normalize(query).split(" ").filter(Boolean);
    if (!terms.length) return true;
    const haystack = normalize(`${template.name} ${template.keywords}`);
    return terms.every((term) => haystack.includes(term));
}
