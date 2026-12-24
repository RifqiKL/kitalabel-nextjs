import { LABEL_TIERS, MIN_TOTAL, SPECIAL_TOTAL, type Arah, type Finish, type MaterialId, type Packing, type Shape } from "./data";

export type PriceSpec = {
    shape: Shape;
    w: number;
    h: number;
    material: MaterialId;
    lam: Finish;
    out: Packing;
    arah: Arah;
    varian: string;
    variants: number;
};

export type PriceRow = { price: number; price_per_pcs: number; status_price?: number | string };
export type PriceTable = Record<string, PriceRow>;

export type Quote = { masked: boolean; total: number; perPcs: number };

export function pricePayload(spec: PriceSpec, qty: number) {
    const paper = spec.material === "paper_white";
    const arah = spec.out === "sheet" ? "arah_3" : spec.arah;
    const tier = (LABEL_TIERS as readonly number[]).includes(qty);
    const payload: Record<string, string | null> = {
        material_id: spec.material,
        size_across: String(spec.w),
        size_around: String(spec.h),
        winding: arah,
        arah_cetak: arah,
        output: spec.out,
        packing: spec.out,
        markup: "",
        custom_qty: tier ? null : String(qty),
        shape: spec.shape,
        varian_mode: spec.varian === "custom" ? "custom" : "default",
        varian_desain: String(spec.variants),
    };
    if (!paper) {
        payload.finishing = spec.lam === "gloss" ? "glossy" : spec.lam;
        payload.response_mode = "tiers";
    }
    return { engine: paper ? "paper" : "film", payload };
}

export function readQuote(table: PriceTable | null, qty: number): Quote | null {
    if (!table) return null;
    const tier = (LABEL_TIERS as readonly number[]).includes(qty);
    const row = table[tier ? `final_cost_${qty}` : "final_cost_custom"];
    if (!row) return null;
    let total = Number(row.price) || (Number(row.price_per_pcs) || 0) * qty;
    if (String(row.status_price || "0") === "1" && (!total || total >= SPECIAL_TOTAL)) return { masked: true, total: 0, perPcs: 0 };
    if (!total) return null;
    total = Math.max(total, MIN_TOTAL);
    return { masked: false, total, perPcs: total / qty };
}

export async function fetchPrices(spec: PriceSpec, qty: number, signal?: AbortSignal): Promise<PriceTable | null> {
    const body = pricePayload(spec, qty);
    const response = await fetch("/api/harga", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal,
    });
    if (!response.ok) return null;
    const data = await response.json() as PriceTable & { error?: unknown };
    if (!data || data.error) return null;
    return data;
}
