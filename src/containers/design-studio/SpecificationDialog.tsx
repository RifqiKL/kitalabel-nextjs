"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { directions, finishes, LABEL_TIERS, materials, packings, rp, shapes } from "@/containers/produk/data";
import { fetchPrices, readQuote, type PriceTable } from "@/containers/produk/price";
import { labelSpecSchema, type LabelSpec } from "@/models/design-studio";

export function SpecificationDialog({ initial, onSubmit, onClose, editing = false, draft, onResume }: {
    initial: LabelSpec;
    onSubmit: (spec: LabelSpec) => void;
    onClose?: () => void;
    editing?: boolean;
    draft?: boolean;
    onResume?: () => void;
}) {
    const [spec, setSpec] = useState<LabelSpec>(initial);
    const [custom, setCustom] = useState(!(LABEL_TIERS as readonly number[]).includes(initial.quantity));
    const [prices, setPrices] = useState<{ key: string; table: PriceTable | null } | null>(null);
    const [retry, setRetry] = useState(0);
    const validation = useMemo(() => labelSpecSchema.safeParse(spec), [spec]);
    const key = JSON.stringify(spec);

    useEffect(() => {
        if (!validation.success) return;
        const controller = new AbortController();
        const timer = window.setTimeout(() => {
            fetchPrices({ ...validation.data, varian: "default" }, validation.data.quantity, controller.signal)
                .then((table) => {
                    if (!controller.signal.aborted) setPrices({ key, table });
                })
                .catch(() => {
                    if (!controller.signal.aborted) setPrices({ key, table: null });
                });
        }, 350);
        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [key, validation, retry]);

    const table = prices?.key === key ? prices.table : null;
    const loading = validation.success && prices?.key !== key;
    const quote = readQuote(table, spec.quantity);

    function update<K extends keyof LabelSpec>(field: K, value: LabelSpec[K]) {
        setSpec((current) => ({ ...current, [field]: value }));
    }

    function setShape(shape: LabelSpec["shape"]) {
        setSpec((s) => ({ ...s, shape, h: shape === "Circle" || shape === "Square" ? s.w : s.h }));
    }

    function setDimension(axis: "w" | "h", value: number) {
        setSpec((s) => ({
            ...s,
            [axis]: value,
            ...(s.shape === "Circle" || s.shape === "Square" ? { w: value, h: value } : {}),
        }));
    }

    return (
        <Modal
            title="Atur Spesifikasi Label"
            description="Isi spesifikasi, cek harga, lalu mulai desain."
            onClose={onClose}
            className="max-w-4xl"
        >
            <form className="flex min-h-0 flex-col" onSubmit={(e) => {
                e.preventDefault();
                if (validation.success) onSubmit(validation.data);
            }}>
                <div className="overflow-y-auto px-6 pb-5">
                    {draft && onResume && (
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm">
                            <span>Ada desain yang tersimpan di browser ini.</span>
                            <button type="button" className="ds-button ds-primary" onClick={onResume}>Lanjutkan desain</button>
                        </div>
                    )}
                    <div className="grid gap-7 md:grid-cols-2">
                        <div className="space-y-5">
                            <fieldset>
                                <legend className="ds-label">Bentuk</legend>
                                <div className="grid grid-cols-4 gap-2">
                                    {shapes.map((shape) => (
                                        <button type="button" key={shape.id} aria-pressed={spec.shape === shape.id} onClick={() => setShape(shape.id)} className="ds-choice">
                                            <img src={shape.image} alt="" className="h-10 w-12 object-contain" />
                                            <span>{shape.id}</span>
                                        </button>
                                    ))}
                                </div>
                                {spec.shape === "Custom" && <p className="mt-2 text-xs text-neutral-500">Custom menggunakan garis potong bergelombang.</p>}
                            </fieldset>
                            <fieldset>
                                <legend className="ds-label">Ukuran (mm)</legend>
                                <div className="grid grid-cols-2 gap-3">
                                    <label className="ds-field">Lebar Desain
                                        <input aria-label="Lebar Desain" type="number" min={30} max={277} step="any" required value={Number.isNaN(spec.w) ? "" : spec.w} onChange={(e) => setDimension("w", e.target.valueAsNumber)} />
                                    </label>
                                    <label className="ds-field">Tinggi Desain
                                        <input aria-label="Tinggi Desain" type="number" min={30} max={277} step="any" required value={Number.isNaN(spec.h) ? "" : spec.h} onChange={(e) => setDimension("h", e.target.valueAsNumber)} />
                                    </label>
                                </div>
                                <p className="mt-1 text-xs text-neutral-500">Ukuran akhir 30–277 mm. Bleed 1,5 mm ditambahkan di setiap sisi.</p>
                            </fieldset>
                            <div className="grid grid-cols-2 gap-3">
                                <label className="ds-field">Bahan
                                    <select value={spec.material} onChange={(e) => update("material", e.target.value as LabelSpec["material"])}>
                                        {(["film_white", "film_silver", "film_trans", "paper_white"] as const).map((id) => <option key={id} value={id}>{materials[id].name}</option>)}
                                    </select>
                                </label>
                                <label className="ds-field">Finishing
                                    <select value={spec.lam} onChange={(e) => update("lam", e.target.value as LabelSpec["lam"])}>
                                        {finishes.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                                    </select>
                                </label>
                                <label className="ds-field">Varian
                                    <select value={spec.variants} onChange={(e) => update("variants", Number(e.target.value))}>
                                        {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} Desain</option>)}
                                    </select>
                                </label>
                                <label className="ds-field">Sheet / Roll
                                    <select value={spec.out} onChange={(e) => update("out", e.target.value as LabelSpec["out"])}>
                                        {packings.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                </label>
                            </div>
                            <p className="-mt-3 text-xs text-neutral-500">{materials[spec.material].name}: {materials[spec.material].use}.</p>
                            <fieldset disabled={spec.out === "sheet"} className="disabled:opacity-50">
                                <legend className="ds-label">Arah Roll</legend>
                                <div className="grid grid-cols-4 gap-2">
                                    {directions.map((d) => (
                                        <button type="button" key={d.id} aria-pressed={spec.arah === d.id} onClick={() => update("arah", d.id)} className="ds-choice">
                                            <img src={d.image} alt="" className="h-9 w-10 object-contain" />
                                            <span>{d.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </fieldset>
                        </div>
                        <fieldset className="space-y-2">
                            <legend className="ds-label">Kuantitas</legend>
                            {LABEL_TIERS.map((quantity) => {
                                const q = readQuote(table, quantity);
                                return (
                                    <button type="button" key={quantity} aria-pressed={!custom && spec.quantity === quantity}
                                        className="ds-quantity"
                                        onClick={() => { setCustom(false); update("quantity", quantity); }}>
                                        <span className="font-semibold">{quantity.toLocaleString("id-ID")} <span className="font-normal text-neutral-500">pcs</span></span>
                                        <span className="text-right text-sm">
                                            {loading ? <LoaderCircle className="size-4 animate-spin" /> : q ? (q.masked ? "Hubungi sales" : <><span className="block font-semibold">{rp(q.total)}</span><span className="text-xs text-orange-600">{rp(q.perPcs)}/pcs</span></>) : "—"}
                                        </span>
                                    </button>
                                );
                            })}
                            <button type="button" aria-pressed={custom} className="ds-quantity" onClick={() => {
                                setCustom(true);
                                if ((LABEL_TIERS as readonly number[]).includes(spec.quantity)) update("quantity", 10000);
                            }}>
                                <span className="font-semibold">Kuantitas Kustom</span>
                                {custom && quote && <span>{quote.masked ? "Hubungi sales" : rp(quote.total)}</span>}
                            </button>
                            {custom && (
                                <label className="ds-field">Jumlah (pcs)
                                    <input type="number" min={1} max={10_000_000} step={1} required value={Number.isNaN(spec.quantity) ? "" : spec.quantity} onChange={(e) => update("quantity", e.target.valueAsNumber)} />
                                </label>
                            )}
                            {!loading && validation.success && !table && (
                                <div role="status" className="rounded-lg bg-neutral-100 p-3 text-xs text-neutral-600">
                                    Harga belum dapat dimuat. Kamu tetap bisa mulai mendesain.{" "}
                                    <button type="button" className="font-semibold underline" onClick={() => { setPrices(null); setRetry((r) => r + 1); }}>Coba lagi</button>
                                </div>
                            )}
                        </fieldset>
                    </div>
                    {!validation.success && <p role="alert" className="mt-4 text-sm text-red-600">Periksa ukuran (30–277 mm) dan kuantitas (bilangan bulat minimal 1).</p>}
                </div>
                <footer className="flex shrink-0 justify-end gap-2 border-t px-6 py-4">
                    {onClose ? <button type="button" className="ds-button" onClick={onClose}>Batal</button> : <Link href="/" className="ds-button">Batal / Kembali</Link>}
                    <button type="submit" disabled={!validation.success} className="ds-button ds-primary">{editing ? "Simpan Spesifikasi" : "Mulai Desain"}</button>
                </footer>
            </form>
        </Modal>
    );
}
