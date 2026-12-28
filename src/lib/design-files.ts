export function downloadBlob(data: BlobPart, type: string, filename: string) {
    const blob = data instanceof Blob ? data : new Blob([data], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function safeFilename(name: string) {
    return name.trim().replace(/[^\p{L}\p{N}_-]+/gu, "-").replace(/^-+|-+$/g, "") || "desain-label";
}

export function readFile(file: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("File tidak dapat dibaca."));
        reader.readAsDataURL(file);
    });
}

export function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("Gambar tidak dapat dibaca."));
        image.src = src;
    });
}

export function svgToDataUrl(svg: string) {
    const bytes = new TextEncoder().encode(svg);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    }
    return `data:image/svg+xml;base64,${btoa(binary)}`;
}

export function sanitizeSvg(source: string): string {
    const doc = new DOMParser().parseFromString(source, "image/svg+xml");
    const root = doc.documentElement;
    if (root.localName !== "svg" || doc.querySelector("parsererror")) {
        throw new Error("File SVG tidak valid.");
    }
    const allowed = new Set([
        "svg", "g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon",
        "text", "tspan", "defs", "linearGradient", "radialGradient", "stop", "clipPath",
        "mask", "use", "title", "desc", "symbol", "image",
    ]);
    for (const element of [root, ...Array.from(root.querySelectorAll("*"))]) {
        if (!allowed.has(element.localName)) {
            element.remove();
            continue;
        }
        for (const attr of Array.from(element.attributes)) {
            const name = attr.name.toLowerCase();
            const value = attr.value.trim();
            if (name.startsWith("on") || name === "style" && /url\s*\(|expression|@import/i.test(value)) {
                element.removeAttribute(attr.name);
            } else if ((name === "href" || name === "xlink:href") && !value.startsWith("#") && !/^data:image\/(png|jpeg|webp);base64,/i.test(value)) {
                element.removeAttribute(attr.name);
            } else if (/url\s*\(/i.test(value) && !/^url\(\s*['"]?#[\w.-]+['"]?\s*\)$/i.test(value)) {
                element.removeAttribute(attr.name);
            }
        }
    }
    root.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    return new XMLSerializer().serializeToString(root);
}

export async function imageFileToDataUrl(file: File): Promise<string> {
    const svg = file.type === "image/svg+xml" || /\.svg$/i.test(file.name);
    const limit = svg ? 60 : 30;
    if (file.size > limit * 1024 * 1024) throw new Error(`Ukuran file melebihi batas ${limit} MB.`);
    if (svg) {
        const src = svgToDataUrl(sanitizeSvg(await file.text()));
        await loadImage(src);
        return src;
    }
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
        throw new Error("Gunakan file PNG, JPG, WebP, atau SVG.");
    }
    const src = await readFile(file);
    await loadImage(src);
    return src;
}

export async function fetchImageAsDataUrl(src: string): Promise<string> {
    let url: URL;
    try {
        url = new URL(src, window.location.origin);
    } catch {
        throw new Error("URL gambar tidak valid.");
    }
    if (url.protocol !== "https:" && url.origin !== window.location.origin) {
        throw new Error("Gunakan URL gambar HTTPS.");
    }
    let response: Response;
    try {
        response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    } catch {
        throw new Error("Gambar tidak dapat diambil. Unduh gambar tersebut lalu gunakan Upload.");
    }
    if (!response.ok) throw new Error("Gambar tidak dapat diambil.");
    const blob = await response.blob();
    const type = blob.type.split(";")[0];
    return imageFileToDataUrl(new File([blob], "image", { type }));
}

export function canvasBlob(canvas: HTMLCanvasElement, type: string, quality = 0.95): Promise<Blob> {
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Ekspor gambar gagal.")), type, quality);
    });
}

/** Builds a PDF with one JPEG image per page, using physical millimeter dimensions. */
export async function createPdf(pages: { canvas: HTMLCanvasElement; widthMm: number; heightMm: number }[]): Promise<Blob> {
    const encoder = new TextEncoder();
    const chunks: Uint8Array[] = [];
    const offsets: number[] = [0];
    let length = 0;
    const push = (chunk: string | Uint8Array) => {
        const bytes = typeof chunk === "string" ? encoder.encode(chunk) : chunk;
        chunks.push(bytes);
        length += bytes.length;
    };
    const object = (id: number, body: string) => {
        offsets[id] = length;
        push(`${id} 0 obj\n${body}\nendobj\n`);
    };
    push("%PDF-1.4\n");
    object(1, "<< /Type /Catalog /Pages 2 0 R >>");
    object(2, `<< /Type /Pages /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] /Count ${pages.length} >>`);
    for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const id = 3 + i * 3;
        const w = (page.widthMm * 72 / 25.4).toFixed(3);
        const h = (page.heightMm * 72 / 25.4).toFixed(3);
        const jpeg = new Uint8Array(await (await canvasBlob(page.canvas, "image/jpeg", 0.96)).arrayBuffer());
        object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R >>`);
        offsets[id + 1] = length;
        push(`${id + 1} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${page.canvas.width} /Height ${page.canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
        push(jpeg);
        push("\nendstream\nendobj\n");
        const content = `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`;
        object(id + 2, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    }
    const xref = length;
    push(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
    for (let i = 1; i < offsets.length; i++) push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
    push(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(chunks.map((c) => new Uint8Array(c)), { type: "application/pdf" });
}
