import type { DesignEditor } from "@/lib/design-editor";
import { fetchStudioDesign, processStudio, WpApiError } from "@/lib/wp-api";
import { designDocumentSchema, type DesignDocument } from "@/models/design-studio";
import type { ProcessResult } from "@/models/cart";

function canvasDataUrl(canvas: HTMLCanvasElement) {
    return canvas.toDataURL("image/png");
}

export async function renderStudioPreviews(editor: DesignEditor, doc: DesignDocument) {
    const previews: string[] = [];
    for (let index = 0; index < doc.variants.length; index++) {
        const canvas = await editor.render(doc, index, 120, false, true);
        previews.push(canvasDataUrl(canvas));
    }
    return previews;
}

export function studioHasArtwork(doc: DesignDocument) {
    return doc.variants.every((variant) => variant.objects.length > 0);
}

export async function submitStudioProcess(editor: DesignEditor, options: { cartKey?: string; acceptRevision?: string; revision?: string } = {}): Promise<ProcessResult> {
    editor.finishEditing();
    const document = editor.getDocument();
    if (!studioHasArtwork(document)) {
        throw new Error("Setiap varian perlu artwork sebelum Process.");
    }
    const previews = await renderStudioPreviews(editor, document);
    return processStudio({
        operationId: crypto.randomUUID().replace(/-/g, ""),
        document,
        previews,
        cartKey: options.cartKey,
        revision: options.revision,
        acceptRevision: options.acceptRevision,
    });
}

export async function loadStudioCartDocument(cartKey: string) {
    const payload = await fetchStudioDesign(cartKey);
    const parsed = designDocumentSchema.safeParse(payload.document);
    if (!parsed.success) throw new WpApiError("Desain keranjang tidak valid.", 400);
    return parsed.data;
}
