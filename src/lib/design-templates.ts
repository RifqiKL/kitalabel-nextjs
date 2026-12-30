import type { z } from "zod";
import { readFile } from "@/lib/design-files";
import type { SerializedObject } from "@/models/design-studio";
import { designTemplateSchema, templateCatalogSchema, type DesignTemplate, type TemplateCatalog, type TemplateSummary } from "@/models/design-template";

const CATALOG_URL = (process.env.NEXT_PUBLIC_DS_TEMPLATES_URL || "https://kitalabel-bucket.s3.ap-southeast-3.amazonaws.com/ds-templates").replace(/\/+$/, "");
const IMAGE_TYPES: Record<string, string> = { webp: "image/webp", png: "image/png", jpg: "image/jpeg" };
const DOWNLOAD_CONCURRENCY = 6;

export function templateAssetUrl(path: string) {
    return `${CATALOG_URL}/${path}`;
}

async function fetchAsset(path: string, timeout: number) {
    try {
        const response = await fetch(templateAssetUrl(path), { signal: AbortSignal.timeout(timeout) });
        if (response.ok) return response;
    } catch {
        // Network, CORS and timeout failures share the message below.
    }
    throw new Error("Template gagal dimuat. Periksa koneksi lalu coba lagi.");
}

async function fetchJson<T>(path: string, schema: z.ZodType<T>): Promise<T> {
    const response = await fetchAsset(path, 20_000);
    const parsed = schema.safeParse(await response.json().catch(() => null));
    if (!parsed.success) throw new Error("Data template tidak valid.");
    return parsed.data;
}

let catalog: Promise<TemplateCatalog> | null = null;

export function loadTemplateCatalog(): Promise<TemplateCatalog> {
    catalog ??= fetchJson("index.json", templateCatalogSchema).catch((error: unknown) => {
        catalog = null;
        throw error;
    });
    return catalog;
}

function collectImages(objects: SerializedObject[], found: SerializedObject[] = []) {
    for (const o of objects) {
        if (o.type === "image") found.push(o);
        if (Array.isArray(o.objects)) collectImages(o.objects as SerializedObject[], found);
        if (o.clipPath) collectImages([o.clipPath as SerializedObject], found);
    }
    return found;
}

async function embedImage(path: string) {
    const response = await fetchAsset(path, 30_000);
    // Use the extension so embedding does not depend on the Content-Type stored on the host.
    const type = IMAGE_TYPES[path.slice(path.lastIndexOf(".") + 1).toLowerCase()];
    return readFile(new Blob([await response.arrayBuffer()], { type }));
}

/** Downloads a template and embeds its images so the resulting design is self-contained. */
export async function loadDesignTemplate(summary: TemplateSummary): Promise<DesignTemplate> {
    const template = await fetchJson(summary.src, designTemplateSchema);
    const images = collectImages(template.objects);
    const queue = [...new Set(images.map((o) => String(o.src)))];
    const embedded = new Map<string, string>();
    await Promise.all(Array.from({ length: Math.min(DOWNLOAD_CONCURRENCY, queue.length) }, async () => {
        for (let path = queue.shift(); path; path = queue.shift()) {
            embedded.set(path, await embedImage(path));
        }
    }));
    for (const o of images) o.src = embedded.get(String(o.src));
    return template;
}
