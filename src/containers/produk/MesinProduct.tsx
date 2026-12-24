"use client";

import { Check, MessageCircle } from "lucide-react";
import { useState } from "react";
import { ProductGallery } from "./ProductGallery";
import { rp, waLink, type MesinProduct as MesinPage } from "./data";

export function MesinProduct({ page }: { page: MesinPage }) {
    const [modelName, setModelName] = useState(page.models[0].name);
    const [gallery, setGallery] = useState(page.models[0].gallery);
    const model = page.models.find((item) => item.name === modelName) ?? page.models[0];
    const hemat = model.regular - model.sale;
    const consult = waLink(`Halo tim KitaLabel, saya mau konsultasi ${page.name} model ${model.name}.`);

    const choose = (name: string) => {
        const next = page.models.find((item) => item.name === name) ?? page.models[0];
        setModelName(next.name);
        setGallery(next.gallery);
    };

    return (
        <>
            <section className="mt-6 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-10 max-[980px]:grid-cols-1 max-[980px]:gap-6">
                <ProductGallery shots={page.gallery} index={gallery} onIndex={setGallery} />
                <div>
                    <h1 className="text-[clamp(30px,3.2vw,44px)] leading-[1.12] font-bold tracking-[-1.2px]">{page.title}</h1>
                    <p className="mt-3 text-[16px] leading-[25px] text-[#333]">{page.lead}</p>
                    <p className="mt-4 flex flex-wrap items-end gap-2">
                        <span className="text-[32px] leading-none font-bold">{rp(model.sale)}</span>
                        <span className="text-sm text-[#62666D] line-through">{rp(model.regular)}</span>
                        <span className="rounded-full bg-[#E8F7EE] px-2.5 py-1 text-xs font-semibold text-[#0B7A3B]">Hemat {rp(hemat)}</span>
                    </p>
                    <p className="mt-1 text-[13px] text-[#62666D]">Belum termasuk PPN</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                        {["Harga tetap", "Konsultasi gratis", "Kirim ke seluruh Indonesia"].map((item) => (
                            <li key={item} className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F6F6] px-3 py-1.5 text-[12px] font-medium"><Check className="size-3.5" />{item}</li>
                        ))}
                    </ul>

                    <div id="calc" className="mt-5 scroll-mt-28 rounded-[24px] border border-[#EDEDED] p-4">
                        <h2 className="text-base font-bold">Pilih model</h2>
                        <div role="radiogroup" aria-label="Pilih model" className="mt-3 grid gap-2">
                            {page.models.map((item) => (
                                <button key={item.name} type="button" role="radio" aria-checked={model.name === item.name} onClick={() => choose(item.name)} className={`flex items-center justify-between rounded-2xl border px-3 py-3 text-left ${model.name === item.name ? "border-[#FF8A00] bg-[#FFF6EB]" : "border-[#EDEDED]"}`}>
                                    <span>
                                        <span className="block text-sm font-semibold">{item.name}</span>
                                        <span className="block text-xs text-[#62666D]">{item.sub}</span>
                                    </span>
                                    <span className="text-sm font-semibold">{rp(item.sale)}</span>
                                </button>
                            ))}
                        </div>
                        <ul className="mt-4 grid gap-2">
                            {model.feat.map((item) => (
                                <li key={item} className="flex items-center gap-2 text-sm"><Check className="size-4 text-[#0B7A3B]" />{item}</li>
                            ))}
                        </ul>
                        <p className="mt-3 text-[13px] text-[#62666D]">{page.note}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                            <a href={consult} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full border border-[#E5E5E5] px-5 text-sm font-medium"><MessageCircle className="size-4" /> Tanya tim kami</a>
                            <a href={consult} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-[#FF8A00] px-5 text-sm font-semibold">Lanjut ke checkout</a>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mt-16 grid grid-cols-2 gap-8 max-[860px]:grid-cols-1">
                <div>
                    <h2 className="text-[28px] font-bold tracking-[-0.6px]">Pilihanmu</h2>
                    <dl className="mt-4 overflow-hidden rounded-[20px] border border-[#EDEDED]">
                        {[["Produk", page.name], ["Model", model.name], ["Harga", rp(model.sale)]].map(([key, value]) => (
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
                        <p className="text-xs text-[#62666D]">{model.name}</p>
                    </div>
                    <p className="text-sm font-bold">{rp(model.sale)}</p>
                    <a href="#calc" className="inline-flex h-10 items-center rounded-full bg-[#FF8A00] px-4 text-sm font-semibold">Atur pesanan</a>
                </div>
            </div>
        </>
    );
}
