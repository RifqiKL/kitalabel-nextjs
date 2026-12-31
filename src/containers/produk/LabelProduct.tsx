"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, ChevronDown, MessageCircle, Palette, ShoppingCart } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ProductGallery } from "./ProductGallery";
import {
    LABEL_TIERS,
    directions,
    finishes,
    materialByName,
    materials,
    packings,
    rp,
    shapes,
    waLink,
    type Arah,
    type Finish,
    type LabelProduct as LabelPage,
    type MaterialId,
    type Packing,
    type Shape,
} from "./data";
import { fetchPrices, readQuote, type PriceTable, type Quote } from "./price";
import { studioSearch } from "@/models/design-studio";

const linkClass = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";
const sameSides = (shape: Shape) => shape === "Circle" || shape === "Square";

function limits(out: Packing, arah: Arah) {
    const common = out === "sheet" || arah === "arah_3" || arah === "arah_4";
    return { w: common ? 980 : 330, h: common ? 330 : 980 };
}

function availableMaterials(page: LabelPage) {
    return (Object.keys(materials) as MaterialId[]).filter((id) => !(page.noPaper && id === "paper_white"));
}

function startFromQuery(page: LabelPage, params: URLSearchParams) {
    const available = availableMaterials(page);
    const materialParam = params.get("material");
    const finishParam = params.get("finishing");
    const width = Number(params.get("w"));
    const height = Number(params.get("h"));
    const quantity = Number(params.get("qty"));
    const material = materialParam && available.includes(materialParam as MaterialId) ? materialParam as MaterialId : page.calc.material;
    let lam: Finish = finishParam === "gloss" || finishParam === "matte" || finishParam === "none" ? finishParam : page.calc.lam;
    if (material === "paper_white" && lam === "none") lam = "gloss";
    const tier = (LABEL_TIERS as readonly number[]).includes(quantity);
    return {
        material,
        lam,
        w: width > 0 ? width : page.calc.w,
        h: height > 0 ? height : page.calc.h,
        qty: quantity >= 500 && tier ? quantity : 1000,
        customQty: quantity >= 500 && !tier ? String(quantity) : "",
    };
}

function Pick({ label, value, open, onToggle, children }: { label: string; value: string; open: boolean; onToggle: () => void; children: ReactNode }) {
    return (
        <div className="relative">
            <span className="mb-1.5 block text-[13px] font-medium text-[#333]">{label}</span>
            <button type="button" aria-expanded={open} aria-label={`${label} ${value}`} onClick={onToggle} className={`flex h-12 w-full items-center justify-between rounded-2xl border border-[#E5E5E5] bg-white px-3 text-left text-sm font-medium ${linkClass}`}>
                <span>{value}</span>
                <ChevronDown className={`size-4 transition ${open ? "rotate-180" : ""}`} />
            </button>
            {open && <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-2xl border border-[#EDEDED] bg-white py-1 shadow-[0_16px_32px_-20px_rgba(0,6,26,0.35)]">{children}</div>}
        </div>
    );
}

export function LabelProduct({ page }: { page: LabelPage }) {
    const params = useSearchParams();
    const available = availableMaterials(page);
    const start = startFromQuery(page, params);
    const [shape, setShape] = useState<Shape>(page.calc.shape);
    const [w, setW] = useState(start.w);
    const [h, setH] = useState(start.h);
    const [material, setMaterial] = useState<MaterialId>(start.material);
    const [lam, setLam] = useState<Finish>(start.lam);
    const [out, setOut] = useState<Packing>(page.calc.out);
    const [arah, setArah] = useState<Arah>(page.calc.arah);
    const [varian, setVarian] = useState(page.calc.varian);
    const [customVarian, setCustomVarian] = useState("6");
    const [qty, setQty] = useState(start.qty);
    const [customQty, setCustomQty] = useState(start.customQty);
    const [open, setOpen] = useState<string | null>(null);
    const [table, setTable] = useState<PriceTable | null>(null);
    const [customTable, setCustomTable] = useState<PriceTable | null>(null);
    const [loading, setLoading] = useState(true);
    const finish: Finish = material === "paper_white" && lam === "none" ? "gloss" : lam;

    const variants = varian === "custom" ? Number(customVarian) : Number(varian);
    const currentQty = customQty ? Number(customQty) : qty;
    const size = limits(out, arah);
    const error = (() => {
        if (!(w > 0) || !(h > 0)) return "Masukkan lebar dan tinggi label.";
        if (w > size.w) return `Lebar maksimal ${size.w} mm untuk arah cetak ini.`;
        if (h > size.h) return `Tinggi maksimal ${size.h} mm untuk arah cetak ini.`;
        if (varian === "custom" && !(variants >= 6)) return "Isi jumlah desain (minimal 6).";
        if (customQty && !(currentQty >= 500)) return "Kuantitas kustom minimal 500 pcs.";
        return "";
    })();

    const spec = useMemo(() => ({ shape, w, h, material, lam: finish, out, arah, varian, variants }), [arah, finish, h, material, out, shape, varian, variants, w]);

    useEffect(() => {
        if (error) return;
        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            setLoading(true);
            try {
                const tiers = await fetchPrices(spec, 1000, controller.signal);
                setTable(tiers);
                if (customQty && currentQty >= 500 && !(LABEL_TIERS as readonly number[]).includes(currentQty)) {
                    setCustomTable(await fetchPrices(spec, currentQty, controller.signal));
                } else {
                    setCustomTable(null);
                }
            } catch (err) {
                if ((err as Error).name !== "AbortError") {
                    setTable(null);
                    setCustomTable(null);
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }, 280);
        return () => {
            controller.abort();
            window.clearTimeout(timer);
        };
    }, [currentQty, customQty, error, spec]);

    const quoteFor = (amount: number): Quote | null => readQuote(customQty && amount === currentQty && !(LABEL_TIERS as readonly number[]).includes(amount) ? customTable : table, amount);
    const current = error ? null : quoteFor(currentQty);
    const bulk = error ? null : readQuote(table, 5000);
    const busy = !error && loading;
    const finishName = finishes.find((item) => item.id === finish)?.name ?? "Gloss";
    const packName = packings.find((item) => item.id === out)?.name ?? "Sheet";
    const materialName = materials[material].name;
    const varianLabel = varian === "custom" ? `${customVarian || "6"} desain` : `${varian} desain`;
    const summary = `${shape} ${w}×${h} mm, ${materialName}, ${finishName}, ${packName}${out === "roll" ? ` (${directions.find((item) => item.id === arah)?.name})` : ""}, ${varianLabel}, ${currentQty.toLocaleString("id-ID")} pcs`;
    const consult = waLink(`Halo tim KitaLabel, saya mau konsultasi ${page.name} dengan bahan ${materialName}.`);
    const priceText = busy ? "Menghitung harga…" : current?.masked ? "Hubungi sales" : current ? rp(current.total) : "—";
    const perText = busy ? "—" : current?.masked ? "Hubungi sales" : current ? `${rp(current.perPcs)}/pcs` : "—";

    const chooseMaterial = (id: MaterialId) => {
        setMaterial(id);
        if (id === "paper_white" && lam === "none") setLam("gloss");
        document.getElementById("calc")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return (
        <>
            <section className="mx-auto w-full max-w-[1280px] mt-6 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-10 max-[980px]:grid-cols-1 max-[980px]:gap-6">
                <ProductGallery shots={page.gallery} />
                <div>
                    <h1 className="text-[clamp(30px,3.2vw,44px)] leading-[1.12] font-bold tracking-[-1.2px]">{page.title}</h1>
                    <p className="mt-3 text-[16px] leading-[25px] text-[#333]">{page.lead}</p>
                    <div className="mt-4" aria-live="polite">
                        {busy || !current ? (
                            <p className="text-sm text-[#62666D]">{busy ? "Menghitung harga…" : "Harga belum tersedia"}</p>
                        ) : current.masked ? (
                            <p className="text-[28px] font-bold">Hubungi sales</p>
                        ) : (
                            <>
                                <p className="flex flex-wrap items-end gap-2">
                                    <span className="text-[32px] leading-none font-bold">{rp(current.perPcs)}</span>
                                    <span className="pb-1 text-sm text-[#62666D]">/pcs</span>
                                    {bulk && !bulk.masked && (
                                        <button type="button" onClick={() => { setCustomQty(""); setQty(5000); }} className="mb-0.5 rounded-full bg-[#E8F7EE] px-2.5 py-1 text-xs font-semibold text-[#0B7A3B]">
                                            {rp(bulk.perPcs)}/pcs di 5.000 pcs
                                        </button>
                                    )}
                                </p>
                                <p className="mt-1 text-[13px] text-[#62666D]">Total {rp(current.total)} untuk {currentQty.toLocaleString("id-ID")} pcs · {w} × {h} mm · {materialName}</p>
                            </>
                        )}
                    </div>
                    <ul className="mt-4 flex flex-wrap gap-2">
                        {["Proof digital sebelum produksi", "Ukuran custom", "Kirim ke seluruh Indonesia"].map((item) => (
                            <li key={item} className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F6F6] px-3 py-1.5 text-[12px] font-medium"><Check className="size-3.5" />{item}</li>
                        ))}
                    </ul>

                    <form id="calc" className="mt-5 scroll-mt-28 rounded-[24px] border border-[#EDEDED] bg-white p-4 shadow-[0_18px_40px_-32px_rgba(0,6,26,0.35)]" onSubmit={(event) => event.preventDefault()}>
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="text-base font-bold">Bentuk & ukuran</h2>
                            {!sameSides(shape) && w > 0 && h > 0 && <span className="rounded-full bg-[#EEF0FF] px-2.5 py-1 text-xs font-medium text-[#0012FF]">{w === h ? "Sama sisi" : h > w ? "Portrait" : "Landscape"}</span>}
                        </div>
                        <div role="radiogroup" aria-label="Bentuk" className="mt-3 grid grid-cols-4 gap-2">
                            {shapes.map((item) => (
                                <button key={item.id} type="button" role="radio" aria-checked={shape === item.id} onClick={() => { setShape(item.id); if (sameSides(item.id)) setH(w); }} className={`rounded-2xl border px-2 py-2 text-center ${shape === item.id ? "border-[#FF8A00] bg-[#FFF6EB]" : "border-[#EDEDED]"}`}>
                                    <Image src={item.image} alt="" width={36} height={36} className="mx-auto size-9 object-contain" />
                                    <span className="mt-1 block text-[12px] font-medium">{item.id}</span>
                                </button>
                            ))}
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-3">
                            <label className="text-[13px] font-medium">Lebar
                                <span className="mt-1.5 flex h-12 items-center rounded-2xl border border-[#E5E5E5] px-3">
                                    <input aria-label="Lebar" type="number" min={1} value={w} onChange={(event) => { const next = Number(event.target.value); setW(next); if (sameSides(shape)) setH(next); }} className="w-full bg-transparent text-sm outline-none" />
                                    <span className="text-xs text-[#62666D]">mm</span>
                                </span>
                            </label>
                            <label className="text-[13px] font-medium">Tinggi
                                <span className="mt-1.5 flex h-12 items-center rounded-2xl border border-[#E5E5E5] px-3">
                                    <input aria-label="Tinggi" type="number" min={1} value={h} disabled={sameSides(shape)} onChange={(event) => setH(Number(event.target.value))} className="w-full bg-transparent text-sm outline-none disabled:text-[#62666D]" />
                                    <span className="text-xs text-[#62666D]">mm</span>
                                </span>
                            </label>
                        </div>
                        <p className="mt-2 text-xs text-[#62666D]">{sameSides(shape) ? "Lingkaran dan persegi selalu sama sisi: isi salah satu, yang lain ikut." : "Ukuran akhir label seperti yang terlihat di desain."}</p>

                        <h2 className="mt-5 text-base font-bold">Spesifikasi label</h2>
                        <div className="mt-3 grid grid-cols-2 gap-3 max-[560px]:grid-cols-1">
                            <Pick label="Bahan" value={materialName} open={open === "bahan"} onToggle={() => setOpen(open === "bahan" ? null : "bahan")}>
                                {available.map((id) => (
                                    <button key={id} type="button" onClick={() => { setMaterial(id); if (id === "paper_white" && lam === "none") setLam("gloss"); setOpen(null); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[#F7F7F7]">
                                        <Image src={materials[id].image} alt="" width={28} height={28} className="size-7 rounded-full object-cover" />
                                        {materials[id].name}
                                    </button>
                                ))}
                            </Pick>
                            <Pick label="Finishing" value={finishName} open={open === "lam"} onToggle={() => setOpen(open === "lam" ? null : "lam")}>
                                {finishes.filter((item) => !(material === "paper_white" && item.id === "none")).map((item) => (
                                    <button key={item.id} type="button" onClick={() => { setLam(item.id); setOpen(null); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[#F7F7F7]">
                                        <Image src={item.image} alt="" width={28} height={28} className="size-7 object-contain" />
                                        {item.name}
                                    </button>
                                ))}
                            </Pick>
                            <Pick label="Varian desain" value={varianLabel} open={open === "varian"} onToggle={() => setOpen(open === "varian" ? null : "varian")}>
                                {["1", "2", "3", "4", "5", "custom"].map((item) => (
                                    <button key={item} type="button" onClick={() => { setVarian(item); setOpen(null); }} className="block w-full px-3 py-2 text-left text-sm hover:bg-[#F7F7F7]">{item === "custom" ? "Lainnya…" : `${item} desain`}</button>
                                ))}
                            </Pick>
                            <Pick label="Packing" value={packName} open={open === "out"} onToggle={() => setOpen(open === "out" ? null : "out")}>
                                {packings.map((item) => (
                                    <button key={item.id} type="button" onClick={() => { setOut(item.id); setOpen(null); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[#F7F7F7]">
                                        <Image src={item.image} alt="" width={28} height={28} className="size-7 object-contain" />
                                        {item.name}
                                    </button>
                                ))}
                            </Pick>
                        </div>
                        {varian === "custom" && (
                            <label className="mt-3 block text-[13px] font-medium">Jumlah desain
                                <input type="number" min={6} value={customVarian} onChange={(event) => setCustomVarian(event.target.value)} className="mt-1.5 h-12 w-full rounded-2xl border border-[#E5E5E5] px-3 text-sm outline-none" />
                            </label>
                        )}
                        {page.noPaper && <p className="mt-3 text-[13px] text-[#62666D]">Paper White tidak tersedia untuk {page.name.toLowerCase()} karena tidak tahan air.</p>}
                        {material === "paper_white" && <p className="mt-3 text-[13px] text-[#8F4C00]">Paper White tidak tahan air. Untuk produk cair atau yang masuk kulkas, pilih bahan film.</p>}
                        {out === "roll" && (
                            <div className="mt-4">
                                <p className="text-[13px] font-medium">Arah cetak (roll)</p>
                                <div role="radiogroup" aria-label="Arah cetak (roll)" className="mt-2 grid grid-cols-4 gap-2">
                                    {directions.map((item) => (
                                        <button key={item.id} type="button" role="radio" aria-checked={arah === item.id} onClick={() => setArah(item.id)} className={`rounded-2xl border px-2 py-2 ${arah === item.id ? "border-[#FF8A00] bg-[#FFF6EB]" : "border-[#EDEDED]"}`}>
                                            <Image src={item.image} alt="" width={40} height={40} className="mx-auto size-10 object-contain" />
                                            <span className="mt-1 block text-[11px] font-medium">{item.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <h2 className="mt-5 text-base font-bold">Kuantitas</h2>
                        <div role="radiogroup" aria-label="Kuantitas" className="mt-3 grid grid-cols-4 gap-2 max-[560px]:grid-cols-2">
                            {LABEL_TIERS.map((tier) => {
                                const quote = readQuote(table, tier);
                                return (
                                    <button key={tier} type="button" role="radio" aria-checked={!customQty && qty === tier} onClick={() => { setCustomQty(""); setQty(tier); }} className={`relative rounded-2xl border px-2 py-2.5 text-left ${!customQty && qty === tier ? "border-[#FF8A00] bg-[#FFF6EB]" : "border-[#EDEDED]"}`}>
                                        {tier === 5000 && quote && !quote.masked && <span className="absolute -top-2 right-2 rounded-full bg-[#0B7A3B] px-1.5 py-0.5 text-[10px] font-semibold text-white">Paling hemat</span>}
                                        <span className="block text-[13px] font-semibold">{tier.toLocaleString("id-ID")} pcs</span>
                                        <span className="block text-[11px] text-[#62666D]">{busy || error ? "—" : quote?.masked ? "Hubungi sales" : quote ? `${rp(quote.perPcs)}/pcs` : "—"}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <label className="mt-3 block text-[13px] font-medium">Kuantitas kustom
                            <span className="mt-1.5 flex h-12 items-center rounded-2xl border border-[#E5E5E5] px-3">
                                <input aria-label="Kuantitas kustom" type="number" min={500} placeholder="Contoh: 10000" value={customQty} onChange={(event) => setCustomQty(event.target.value)} className="w-full bg-transparent text-sm outline-none" />
                                <span className="text-xs text-[#62666D]">pcs</span>
                            </span>
                            <span className="mt-1 block text-xs text-[#62666D]">Minimal 500 pcs</span>
                        </label>
                        {error && <p role="alert" className="mt-3 text-sm text-[#B42318]">{error}</p>}
                        <div className="mt-4 flex items-end justify-between gap-3">
                            <div>
                                <p className="text-xs text-[#62666D]">Estimasi total</p>
                                <p className="text-[26px] leading-none font-bold">{priceText}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-[#62666D]">Harga per pcs</p>
                                <p className="text-sm font-semibold">{perText}</p>
                            </div>
                        </div>
                        <div className="mt-4 flex gap-2">
                            <Link href={error || !current ? "/cart" : studioSearch({ shape, w, h, material, lam: finish, out, arah, variants, quantity: currentQty })} aria-disabled={Boolean(error) || !current} className={`grid size-12 place-items-center rounded-full border border-[#E5E5E5] ${error || !current ? "pointer-events-none opacity-40" : ""}`} aria-label="Lanjut desain">
                                <ShoppingCart className="size-5" />
                            </Link>
                            <Link href={error || !current ? "#" : studioSearch({ shape, w, h, material, lam: finish, out, arah, variants, quantity: currentQty })} aria-disabled={Boolean(error) || !current} className={`inline-flex h-12 flex-1 items-center justify-center rounded-full bg-[#FF8A00] text-sm font-semibold text-black ${error || !current ? "pointer-events-none opacity-40" : "hover:bg-[#E67C00]"}`}>Lanjutkan pesan</Link>
                        </div>
                        <p className="mt-2 text-center text-xs text-[#62666D]">Proof digital dikirim sebelum produksi.</p>
                    </form>

                    <div className="relative isolate mt-4 flex flex-col items-start justify-center overflow-hidden rounded-[24px] border border-[#EDEDED] bg-[#FFF4E6] p-5 max-[640px]:p-4">
                        <Image src="/produk/quote-banner.webp" alt="" fill sizes="(max-width: 980px) 100vw, 620px" className="pointer-events-none -z-10 object-cover object-[48%_center] max-[640px]:object-[58%_center]" />
                        <h2 className="max-w-[55%] text-lg font-bold leading-[1.3] max-[640px]:text-base">Pesanan khusus</h2>
                        <p className="mt-2 mb-4 max-w-[52%] text-sm leading-[1.5] text-[#333] max-[640px]:mb-3 max-[640px]:text-[13px]">Solusi B2B untuk jumlah besar atau spesifikasi khusus.</p>
                        <a href={waLink(`Halo tim KitaLabel, saya mau penawaran ${page.name}. ${summary}.`)} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center rounded-full bg-white px-6 text-sm font-medium max-[640px]:px-3">Buat penawaran</a>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <a href={consult} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full bg-[#FFF4E6] border border-[#E5E5E5] px-4 text-sm font-medium"><MessageCircle className="size-4" /> Konsultasi gratis</a>
                        <Link href="/#desain-label" className="inline-flex h-10 items-center gap-2 rounded-full bg-[#E6E8FF] border border-[#E5E5E5] px-4 text-sm font-medium"><Palette className="size-4" /> Buat desain label</Link>
                    </div>
                </div>
            </section>

            <section className="mx-auto w-full max-w-[1280px] mt-16 grid grid-cols-2 gap-8 max-[860px]:grid-cols-1 px-4 md:px-6">
                <div>
                    <h2 className="text-[28px] font-bold tracking-[-0.6px]">Spesifikasi pesananmu</h2>
                    <dl className="mt-4 overflow-hidden rounded-[20px] border border-[#EDEDED]">
                        {[
                            ["Produk", page.name],
                            ["Bentuk", shape],
                            ["Ukuran", `${w} × ${h} mm`],
                            ["Bahan", materialName],
                            ["Finishing", finishName],
                            ["Packing", packName],
                            ["Varian desain", varianLabel],
                            ["Kuantitas", `${currentQty.toLocaleString("id-ID")} pcs`],
                            ["Proof", "Proof digital sebelum produksi"],
                        ].map(([key, value]) => (
                            <div key={key} className="grid grid-cols-[140px_1fr] border-b border-[#F1F1F1] px-4 py-3 text-sm last:border-b-0">
                                <dt className="text-[#62666D]">{key}</dt>
                                <dd className="font-medium">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
                <div>
                    <h2 className="text-[28px] font-bold tracking-[-0.6px]">Cocok untuk</h2>
                    <ul className="mt-4 grid grid-cols-2 gap-2 max-[560px]:grid-cols-1">
                        {page.uses.map((item, index) => (
                            <li key={item} className={`flex items-center gap-2 rounded-2xl px-3 py-3 text-sm font-medium ${index % 2 ? "bg-[#EAF7EF]" : "bg-[#FFF6EB]"}`}>
                                <Check className="size-4" />{item}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="mx-auto w-full max-w-[1280px] mt-16">
                <p className="text-sm font-medium text-[#62666D]">Bahan</p>
                <h2 className="mt-1 text-[28px] font-bold tracking-[-0.6px]">Bahan yang kami rekomendasikan.</h2>
                <div className="mt-5 flex flex-wrap gap-3 max-[760px]:grid-cols-1">
                    {page.mats.map((name) => {
                        const id = materialByName[name];
                        const item = materials[id];
                        return (
                            <article key={name} className="flex flex-col rounded-[22px] border border-[#EDEDED]">
                                <div className="w-full h-40">
                                    <Image src={item.image} alt="" width={100} height={100} className="rounded-2xl object-cover w-full h-full" />
                                </div>
                                <div className="min-w-0 flex-1 p-4">
                                    <h3 className="font-bold">{item.name}</h3>
                                    <p className="mt-1 text-sm text-[#333]">{item.use}</p>
                                    <div className="mt-2 flex flex-wrap gap-1.5">{item.tags.map((tag) => <span key={tag} className="rounded-full bg-[#F6F6F6] px-2 py-0.5 text-[11px] font-medium">{tag}</span>)}</div>
                                    <button type="button" onClick={() => chooseMaterial(id)} className="mt-3 text-sm font-semibold text-[#0012FF]">Pakai bahan ini</button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#EDEDED] bg-white/95 px-4 py-3 backdrop-blur">
                <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3">
                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{page.name}</p>
                        <p className="truncate text-xs text-[#62666D]">{summary}</p>
                    </div>
                    <div className="hidden text-right sm:block">
                        <p className="text-sm font-bold">{priceText}</p>
                        <p className="text-xs text-[#62666D]">{perText} · {currentQty.toLocaleString("id-ID")} pcs</p>
                    </div>
                    <a href="#calc" className="inline-flex h-10 shrink-0 items-center rounded-full bg-[#FF8A00] px-4 text-sm font-semibold">Atur pesanan</a>
                </div>
            </div>
        </>
    );
}
