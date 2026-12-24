"use client";

import Image from "next/image";
import { Check, MessageCircle } from "lucide-react";
import { useState } from "react";
import { ProductGallery } from "./ProductGallery";
import { POUCH_TIERS, pouchBatch, pouchQtyOk, rp, waLink, type PouchBahan, type PouchProduct as PouchPage, type PouchUkuran } from "./data";

export function PouchProduct({ page }: { page: PouchPage }) {
    const [bahan, setBahan] = useState<PouchBahan>("ALU");
    const [ukuran, setUkuran] = useState<PouchUkuran>("Small");
    const [qty, setQty] = useState(1000);
    const [customQty, setCustomQty] = useState("");
    const currentQty = customQty ? Number(customQty) : qty;
    const valid = pouchQtyOk(currentQty);
    const perPcs = page.prices[`${bahan}|${ukuran}`];
    const total = valid ? perPcs * currentQty : 0;
    const dp = Math.round(total * pouchBatch.dp);
    const cap = pouchBatch.cap[ukuran];
    const filled = pouchBatch.filled[`${bahan}|${ukuran}`] ?? 0;
    const mine = valid ? currentQty : 0;
    const left = Math.max(0, cap - filled - mine);
    const filledPct = Math.min(100, (filled / cap) * 100);
    const minePct = Math.min(100 - filledPct, (mine / cap) * 100);
    const ukuranLabel = page.ukuran.find((item) => item.id === ukuran)?.sub ?? "";
    const consult = waLink(`Halo tim KitaLabel, saya mau konsultasi Standing Pouch.`);
    const order = waLink(`Halo tim KitaLabel, saya mau pesan Standing Pouch. Bahan ${bahan}, ukuran ${ukuran} ${ukuranLabel}, ${currentQty.toLocaleString("id-ID")} pcs.`);

    return (
        <>
            <section className="mt-6 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-10 max-[980px]:grid-cols-1 max-[980px]:gap-6">
                <ProductGallery shots={page.gallery} />
                <div>
                    <h1 className="text-[clamp(30px,3.2vw,44px)] leading-[1.12] font-bold tracking-[-1.2px]">{page.title}</h1>
                    <p className="mt-3 text-[16px] leading-[25px] text-[#333]">{page.lead}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                        {["Minimum 1.000 pcs", "Termasuk cetak desain", "Kirim ke seluruh Indonesia", "Konsultasi gratis"].map((item) => (
                            <li key={item} className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F6F6] px-3 py-1.5 text-[12px] font-medium"><Check className="size-3.5" />{item}</li>
                        ))}
                    </ul>

                    <div id="calc" className="mt-5 scroll-mt-28 rounded-[24px] border border-[#EDEDED] p-4">
                        <h2 className="text-base font-bold">Pilih bahan</h2>
                        <div role="radiogroup" aria-label="Pilih bahan" className="mt-3 grid grid-cols-3 gap-2">
                            {page.bahan.map((item) => (
                                <button key={item.id} type="button" role="radio" aria-checked={bahan === item.id} onClick={() => setBahan(item.id)} className={`rounded-2xl border px-2 py-3 ${bahan === item.id ? "border-[#FF8A00] bg-[#FFF6EB]" : "border-[#EDEDED]"}`}>
                                    <Image src={item.image} alt="" width={56} height={72} className="mx-auto h-16 w-auto object-contain" />
                                    <span className="mt-2 block text-sm font-semibold">{item.id}</span>
                                </button>
                            ))}
                        </div>

                        <h2 className="mt-5 text-base font-bold">Pilih ukuran</h2>
                        <div role="radiogroup" aria-label="Pilih ukuran" className="mt-3 grid grid-cols-3 gap-2">
                            {page.ukuran.map((item) => (
                                <button key={item.id} type="button" role="radio" aria-checked={ukuran === item.id} onClick={() => setUkuran(item.id)} className={`rounded-2xl border px-2 py-3 ${ukuran === item.id ? "border-[#FF8A00] bg-[#FFF6EB]" : "border-[#EDEDED]"}`}>
                                    <span className="block text-sm font-semibold">{item.id}</span>
                                    <span className="block text-xs text-[#62666D]">{item.sub}</span>
                                </button>
                            ))}
                        </div>

                        <h2 className="mt-5 text-base font-bold">Jumlah</h2>
                        <div role="radiogroup" aria-label="Jumlah" className="mt-3 grid grid-cols-2 gap-2">
                            {POUCH_TIERS.map((tier) => (
                                <button key={tier} type="button" role="radio" aria-checked={!customQty && qty === tier} onClick={() => { setCustomQty(""); setQty(tier); }} className={`rounded-2xl border px-3 py-2.5 text-left ${!customQty && qty === tier ? "border-[#FF8A00] bg-[#FFF6EB]" : "border-[#EDEDED]"}`}>
                                    <span className="block text-sm font-semibold">{tier.toLocaleString("id-ID")} pcs</span>
                                    <span className="block text-xs text-[#62666D]">{rp(perPcs * tier)}</span>
                                </button>
                            ))}
                        </div>
                        <label className="mt-3 block text-[13px] font-medium">Jumlah lain
                            <span className="mt-1.5 flex h-12 items-center rounded-2xl border border-[#E5E5E5] px-3">
                                <input aria-label="Jumlah lain dalam pcs" type="number" min={1000} step={500} placeholder="Contoh: 4500" value={customQty} onChange={(event) => setCustomQty(event.target.value)} className="w-full bg-transparent text-sm outline-none" />
                                <span className="text-xs text-[#62666D]">pcs</span>
                            </span>
                            <span className="mt-1 block text-xs text-[#62666D]">Min. 1.000, kelipatan 500</span>
                        </label>
                        {customQty && !valid && <p role="alert" className="mt-2 text-sm text-[#B42318]">Jumlah harus minimal 1.000 pcs dan kelipatan 500.</p>}

                        <div className="mt-4 rounded-[20px] bg-[#F7F8FF] p-4">
                            <div className="flex items-center justify-between gap-3 text-sm">
                                <p className="font-semibold">Batch {bahan} {ukuran}</p>
                                <p className="font-medium text-[#0012FF]">Kurang {left.toLocaleString("id-ID")} pcs</p>
                            </div>
                            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#E4E7FF]">
                                <div className="flex h-full">
                                    <span className="bg-[#0012FF]" style={{ width: `${filledPct}%` }} />
                                    <span className="bg-[#FF8A00]" style={{ width: `${minePct}%` }} />
                                </div>
                            </div>
                            <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-[#62666D]">
                                <span>{filled.toLocaleString("id-ID")} terkumpul</span>
                                <span>{mine.toLocaleString("id-ID")} punyamu</span>
                                <span>Target {cap.toLocaleString("id-ID")}</span>
                            </div>
                            <ol className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                                <li><b className="block">Bayar DP</b>50% sekarang</li>
                                <li><b className="block">Batch penuh</b>lunasi sisanya</li>
                                <li><b className="block">Dikirim</b>{pouchBatch.leadDays} hari kerja</li>
                            </ol>
                            <p className="mt-3 text-xs text-[#62666D]">Belum penuh dalam {pouchBatch.waitDays} hari kerja? Tetap tunggu, atau DP kembali penuh.</p>
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
                            <div><p className="text-xs text-[#62666D]">Harga per pcs</p><p className="font-bold">{rp(perPcs)}</p></div>
                            <div><p className="text-xs text-[#62666D]">Total {valid ? currentQty.toLocaleString("id-ID") : "—"} pcs</p><p className="font-bold">{valid ? rp(total) : "—"}</p></div>
                            <div><p className="text-xs text-[#62666D]">DP 50% sekarang</p><p className="font-bold">{valid ? rp(dp) : "—"}</p></div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                            <a href={consult} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-[#E5E5E5] px-5 text-sm font-medium"><MessageCircle className="size-4" /> Tanya tim kami</a>
                            <a href={valid ? order : undefined} className={`inline-flex h-12 flex-1 items-center justify-center rounded-full bg-[#FF8A00] px-5 text-sm font-semibold ${valid ? "" : "pointer-events-none opacity-40"}`}>Lanjut unggah desain</a>
                        </div>
                        <a href={consult} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex text-sm font-medium text-[#0012FF]">Konsultasi gratis</a>
                    </div>
                </div>
            </section>

            <section className="mt-16 grid grid-cols-2 gap-8 max-[860px]:grid-cols-1">
                <div>
                    <h2 className="text-[28px] font-bold tracking-[-0.6px]">Pilihanmu</h2>
                    <dl className="mt-4 overflow-hidden rounded-[20px] border border-[#EDEDED]">
                        {[["Produk", page.name], ["Bahan", bahan], ["Ukuran", `${ukuran} ${ukuranLabel}`], ["Jumlah", valid ? `${currentQty.toLocaleString("id-ID")} pcs` : "—"], ["Total", valid ? rp(total) : "—"]].map(([key, value]) => (
                            <div key={key} className="grid grid-cols-[140px_1fr] border-b border-[#F1F1F1] px-4 py-3 text-sm last:border-b-0">
                                <dt className="text-[#62666D]">{key}</dt>
                                <dd className="font-medium">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
                <div>
                    <h2 className="text-[28px] font-bold tracking-[-0.6px]">Cocok untuk</h2>
                    <ul className="mt-4 grid gap-2">
                        {page.uses.map((item, index) => (
                            <li key={item} className={`flex items-center gap-2 rounded-2xl px-3 py-3 text-sm font-medium ${index % 2 ? "bg-[#EAF7EF]" : "bg-[#FFF6EB]"}`}><Check className="size-4" />{item}</li>
                        ))}
                    </ul>
                </div>
            </section>

            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#EDEDED] bg-white/95 px-4 py-3 backdrop-blur">
                <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3">
                    <div>
                        <p className="text-sm font-semibold">{page.name}</p>
                        <p className="text-xs text-[#62666D]">Bahan {bahan}, Ukuran {ukuran}</p>
                    </div>
                    <p className="text-sm font-bold">{valid ? `${rp(perPcs)}/pcs` : "—"}</p>
                    <a href="#calc" className="inline-flex h-10 items-center rounded-full bg-[#FF8A00] px-4 text-sm font-semibold">Atur pesanan</a>
                </div>
            </div>
        </>
    );
}
