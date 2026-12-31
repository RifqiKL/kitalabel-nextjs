"use client";

import Link from "next/link";
import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { directions, finishes, LABEL_TIERS, materials, packings, rp, shapes } from "@/containers/produk/data";
import { pricePayload, readQuote, type Quote } from "@/containers/produk/price";
import { useLabelPrices } from "@/hooks/useLabelPrices";
import { cn } from "@/lib/utils";
import { BLEED_MM, labelSpecSchema, maxLabelSize, MIN_LABEL_MM, type LabelSpec } from "@/models/design-studio";
import { DimensionInput, QuantityInput, selectedClass, SpecLabel, SpecSelect, SpecTile, surfaceClass, type SpecOption } from "./SpecificationControls";
import { StudioButton, studioButton } from "./StudioControls";

const MATERIAL_OPTIONS: SpecOption<LabelSpec["material"]>[] = (["film_white", "film_silver", "film_trans", "paper_white"] as const)
    .map((value) => ({ value, label: materials[value].name, image: materials[value].image, photo: true }));
const FINISH_OPTIONS = finishes.map((f) => ({ value: f.id, label: f.name, image: f.image }));
const PACKING_OPTIONS = packings.map((p) => ({ value: p.id, label: p.name, image: p.image }));
const VARIANT_OPTIONS = [1, 2, 3, 4, 5].map((value) => ({ value, label: `${value} Desain` }));

const actionClass = "min-h-10.5 rounded-lg px-3.5 text-sm font-normal";
const isTier = (quantity: number) => (LABEL_TIERS as readonly number[]).includes(quantity);
const sameSides = (shape: LabelSpec["shape"]) => shape === "Circle" || shape === "Square";
const inputValue = (value: number) => Number.isNaN(value) ? "" : value;
/** Identifies a price request. All tiers share one request; each custom quantity needs its own. */
const priceKey = (spec: LabelSpec, quantity = spec.quantity) => JSON.stringify(pricePayload({ ...spec, varian: "default" }, quantity));

function Price({ quote, checked, loading }: { quote: Quote | null; checked: boolean; loading: boolean }) {
    if (!checked) return <span className="text-sm font-bold text-gray-900">Cek Harga</span>;
    if (loading) return <span className="text-sm text-gray-500">Menghitung…</span>;
    if (!quote) return <span className="text-sm text-gray-400">—</span>;
    if (quote.masked) return <span className="text-sm font-bold text-gray-900">Hubungi sales</span>;
    return (
        <span className="block leading-tight">
            <span className="block text-sm font-bold text-gray-900">{rp(quote.total)}</span>
            <span className="block text-xs text-[#e67c00]">{rp(quote.perPcs)}/pcs</span>
        </span>
    );
}

export function SpecificationDialog({ initial, onSubmit, onClose, editing = false, draft, onResume }: {
    initial: LabelSpec;
    onSubmit: (spec: LabelSpec) => void;
    onClose?: () => void;
    editing?: boolean;
    draft?: boolean;
    onResume?: () => void;
}) {
    const id = useId();
    const [spec, setSpec] = useState<LabelSpec>(initial);
    const [custom, setCustom] = useState(!isTier(initial.quantity));
    const [customQty, setCustomQty] = useState(isTier(initial.quantity) ? "" : String(initial.quantity));
    // An existing design already has a price, so load it without another click.
    const [checked, setChecked] = useState<LabelSpec | null>(editing ? initial : null);

    const validation = useMemo(() => labelSpecSchema.safeParse(spec), [spec]);
    const maxSize = maxLabelSize(spec.material);
    const validSize = (value: number) => value >= MIN_LABEL_MM && value <= maxSize;
    const sizeValid = validSize(spec.w) && validSize(spec.h);
    const sizeHint = `Ukuran akhir ${MIN_LABEL_MM}–${maxSize} mm untuk ${materials[spec.material].name}.`;
    const quantityError = custom && customQty !== "" && sizeValid && !validation.success;

    const tiersChecked = !!checked && priceKey(checked, LABEL_TIERS[0]) === priceKey(spec, LABEL_TIERS[0]);
    const priceChecked = tiersChecked && !!checked && (isTier(spec.quantity) || priceKey(checked) === priceKey(spec));
    const { table, loading, retry } = useLabelPrices(tiersChecked ? checked : null);
    const failed = tiersChecked && !loading && !table;
    const canCheck = validation.success && (!priceChecked || failed);
    const canSubmit = validation.success && priceChecked && !loading;

    function update<K extends keyof LabelSpec>(field: K, value: LabelSpec[K]) {
        setSpec((current) => ({ ...current, [field]: value }));
    }

    function setShape(shape: LabelSpec["shape"]) {
        setSpec((s) => ({ ...s, shape, h: sameSides(shape) ? s.w : s.h }));
    }

    function setDimension(axis: "w" | "h", value: number) {
        setSpec((s) => sameSides(s.shape) ? { ...s, w: value, h: value } : { ...s, [axis]: value });
    }

    function setCustomQuantity(value: string) {
        setCustom(true);
        setCustomQty(value);
        update("quantity", value === "" ? NaN : Number(value));
    }

    function checkPrice() {
        if (!canCheck || !validation.success) return;
        if (priceChecked) retry();
        else setChecked(validation.data);
    }

    // Browsers skip implicit submission while the submit button is disabled.
    function onKeyDown(e: KeyboardEvent<HTMLFormElement>) {
        if (e.key === "Enter" && e.target instanceof HTMLInputElement && canCheck) {
            e.preventDefault();
            checkPrice();
        }
    }

    return (
        <Modal
            title="Atur Spesifikasi Label"
            description="Isi spesifikasi, cek harga, lalu mulai desain."
            onClose={onClose}
            className="max-w-[1120px] text-gray-900 backdrop:bg-gray-900/70 [&_h2]:text-[22px] [&_header_p]:text-gray-600 max-sm:[&_header]:px-4"
        >
            <form noValidate className="flex min-h-0 flex-col" onKeyDown={onKeyDown} onSubmit={(e) => {
                e.preventDefault();
                if (canSubmit && validation.success) onSubmit(validation.data);
            }}>
                <div className="min-h-0 overflow-y-auto px-4 pt-2 pb-3 sm:px-6 lg:px-10">
                    {draft && onResume && (
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-orange-200 bg-orange-50 p-3 text-sm">
                            <span>Ada desain yang tersimpan di browser ini.</span>
                            <StudioButton variant="primary" onClick={onResume}>Lanjutkan desain</StudioButton>
                        </div>
                    )}
                    <div className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-[minmax(0,9fr)_minmax(0,12fr)] lg:gap-9">
                        <div className="space-y-4 md:py-5 lg:pl-4">
                            <div role="group" aria-labelledby={`${id}-shape`}>
                                <SpecLabel id={`${id}-shape`}>Bentuk</SpecLabel>
                                <div className="grid grid-cols-4 gap-2 lg:gap-3">
                                    {shapes.map((shape) => (
                                        <SpecTile key={shape.id} image={shape.image} label={shape.id} className="h-21"
                                            aria-pressed={spec.shape === shape.id} onClick={() => setShape(shape.id)} />
                                    ))}
                                </div>
                                {spec.shape === "Custom" && <p className="mt-2 text-xs text-gray-500">Custom menggunakan garis potong bergelombang.</p>}
                            </div>

                            <div role="group" aria-labelledby={`${id}-size`}>
                                <SpecLabel id={`${id}-size`} required suffix="(mm)" info={`${sizeHint} Bleed ${BLEED_MM.toLocaleString("id-ID")} mm ditambahkan di setiap sisi.`}>
                                    Ukuran
                                </SpecLabel>
                                <div className="grid grid-cols-2 gap-3 lg:gap-6">
                                    {([["w", "Lebar Desain"], ["h", "Tinggi Desain"]] as const).map(([axis, label]) => (
                                        <DimensionInput key={axis} label={label} min={MIN_LABEL_MM} max={maxSize} step="any" required
                                            aria-invalid={!validSize(spec[axis])}
                                            value={inputValue(spec[axis])} onChange={(e) => setDimension(axis, e.target.valueAsNumber)} />
                                    ))}
                                </div>
                                {!sizeValid && <p role="alert" className="mt-2 text-xs text-red-600">{sizeHint}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-x-3 gap-y-4 lg:gap-x-6">
                                <div className="min-w-0">
                                    <SpecLabel id={`${id}-material`} required info={MATERIAL_OPTIONS.map((o) => (
                                        <span key={o.value} className="block"><strong>{o.label}:</strong> {materials[o.value].use}.</span>
                                    ))}>Bahan</SpecLabel>
                                    <SpecSelect labelledBy={`${id}-material`} value={spec.material} options={MATERIAL_OPTIONS} onChange={(v) => update("material", v)} />
                                </div>
                                <div className="min-w-0">
                                    <SpecLabel id={`${id}-finish`}>Finishing</SpecLabel>
                                    <SpecSelect labelledBy={`${id}-finish`} value={spec.lam} options={FINISH_OPTIONS} onChange={(v) => update("lam", v)} />
                                </div>
                                <div className="min-w-0">
                                    <SpecLabel id={`${id}-variants`}>Varian</SpecLabel>
                                    <SpecSelect labelledBy={`${id}-variants`} value={spec.variants} options={VARIANT_OPTIONS} onChange={(v) => update("variants", v)} />
                                </div>
                                <div className="min-w-0">
                                    <SpecLabel id={`${id}-packing`}>Sheet / Roll</SpecLabel>
                                    <SpecSelect labelledBy={`${id}-packing`} value={spec.out} options={PACKING_OPTIONS} onChange={(v) => update("out", v)} />
                                </div>
                            </div>

                            <div role="group" aria-labelledby={`${id}-direction`}>
                                <SpecLabel id={`${id}-direction`} infoAbove info="Arah label saat keluar dari roll. Pilih Roll pada Sheet / Roll untuk mengubahnya.">Arah Roll</SpecLabel>
                                <div className="grid grid-cols-4 gap-2 lg:gap-3" title={spec.out === "sheet" ? "Pilih Roll untuk mengubah arah" : undefined}>
                                    {directions.map((d) => (
                                        <SpecTile key={d.id} image={d.image} label={d.name} disabled={spec.out === "sheet"} className="h-20 gap-1.5 aria-pressed:text-gray-800"
                                            aria-pressed={spec.arah === d.id} onClick={() => update("arah", d.id)} />
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div role="group" aria-labelledby={`${id}-quantity`} className="rounded-2xl bg-gray-50 p-4 lg:p-5 md:pb-12">
                            <SpecLabel id={`${id}-quantity`} required>Kuantitas</SpecLabel>
                            <div className="space-y-2.5">
                                {LABEL_TIERS.map((quantity) => {
                                    const selected = !custom && spec.quantity === quantity;
                                    return (
                                        <button key={quantity} type="button" aria-pressed={selected}
                                            onClick={() => { setCustom(false); update("quantity", quantity); }}
                                            className={cn(surfaceClass, "grid h-14 w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-2 rounded-xl px-4 text-right transition-colors lg:px-6 lg:grid-cols-[1fr_auto_1fr] lg:text-center",
                                                selected ? selectedClass : "hover:border-[#ff8a00]/60")}>
                                            <span className="text-left text-sm font-bold whitespace-nowrap text-gray-600">
                                                {quantity.toLocaleString("id-ID")} <span className="ml-1 text-xs font-normal text-gray-500">pcs</span>
                                            </span>
                                            <Price quote={readQuote(table, quantity)} checked={tiersChecked} loading={loading} />
                                        </button>
                                    );
                                })}
                            </div>

                            <SpecLabel htmlFor={`${id}-custom`} className="mt-6 mb-4">Kuantitas Kustom</SpecLabel>
                            <label htmlFor={`${id}-custom`} className={cn(surfaceClass, "flex min-h-17 cursor-pointer items-center gap-3 rounded-xl px-4 py-3 transition-colors", custom && selectedClass)}>
                                <QuantityInput id={`${id}-custom`} min={1} max={10_000_000} step={1} placeholder="E.g 10000"
                                    aria-invalid={quantityError} value={customQty}
                                    onClick={() => { if (!custom) setCustomQuantity(customQty); }}
                                    onChange={(e) => setCustomQuantity(e.target.value)} />
                                {custom && validation.success && (
                                    <span className="flex-1 text-right whitespace-nowrap lg:text-center"><Price quote={readQuote(table, spec.quantity)} checked={priceChecked} loading={loading} /></span>
                                )}
                            </label>
                            {quantityError && <p role="alert" className="mt-2 text-xs text-red-600">Isi kuantitas dengan bilangan bulat 1–10.000.000.</p>}

                            {failed && <p role="status" className="mt-4 rounded-lg bg-gray-100 p-3 text-xs text-gray-600">Harga belum dapat dimuat. Kamu tetap bisa lanjut mendesain, atau cek harga lagi.</p>}

                            <button type="button" disabled={!canCheck} onClick={checkPrice}
                                className="mt-8 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-[1.5px] border-[#ff8a00] text-sm font-bold tracking-wide text-[#ff8a00] uppercase transition-colors enabled:hover:bg-orange-50 md:mt-11">
                                {priceChecked && loading && <LoaderCircle className="size-4 animate-spin" />}
                                Cek Harga
                            </button>
                        </div>
                    </div>
                </div>
                <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-gray-200 px-4 pt-3 pb-4 sm:px-6">
                    {onClose
                        ? <StudioButton className={cn(actionClass, "border-gray-300")} onClick={onClose}>Batal</StudioButton>
                        : <Link href="/" className={cn(studioButton(), actionClass, "border-gray-300")}>Batal / Kembali</Link>}
                    <StudioButton type="submit" disabled={!canSubmit} variant="primary" className={actionClass}>{editing ? "Simpan Spesifikasi" : "Mulai Desain"}</StudioButton>
                </footer>
            </form>
        </Modal>
    );
}
