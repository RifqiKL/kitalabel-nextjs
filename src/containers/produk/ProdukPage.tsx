import Image from "next/image";
import Link from "next/link";
import { ChevronRight, MessageCircle } from "lucide-react";
import { Suspense } from "react";
import { Faq } from "@/containers/home/Faq";
import { LabelProduct } from "./LabelProduct";
import { MesinProduct } from "./MesinProduct";
import { PouchProduct } from "./PouchProduct";
import { relatedProduk, waLink, type Produk } from "./data";

const steps = [
    ["Pilih bahan & ukuran", "Atur spesifikasi dan lihat harga langsung di kalkulator."],
    ["Upload atau buat desain", "Pakai file sendiri atau desain langsung di editor online KitaLabel."],
    ["Cek proof digital", "Kami kirim mockup untuk kamu setujui sebelum produksi dimulai."],
    ["Produksi & kirim", "Label dicetak dan dikirim ke seluruh Indonesia, lengkap dengan resi."],
];

export function ProdukPage({ page }: { page: Produk }) {
    const related = relatedProduk(page.slug);
    const ask = waLink(`Halo tim KitaLabel, saya mau tanya soal ${page.name}.`);

    return (
        <main className="mx-auto w-full max-w-[1280px] px-8 pt-24 pb-28 max-[760px]:px-4 max-[760px]:pt-[88px]">
            <nav aria-label="Lokasi halaman">
                <ol className="flex flex-wrap items-center gap-2 pt-2 text-[13px] text-[#62666D]">
                    <li><Link href="/" className="hover:text-black">Beranda</Link></li>
                    <li className="inline-flex items-center gap-2"><ChevronRight aria-hidden="true" className="size-3 text-[#7B8087]" />Produk</li>
                    <li aria-current="page" className="inline-flex items-center gap-2 font-medium text-black"><ChevronRight aria-hidden="true" className="size-3 text-[#7B8087]" />{page.name}</li>
                </ol>
            </nav>

            {page.kind === "label" && (
                <Suspense fallback={<p className="mt-8 text-sm text-[#62666D]">Menyiapkan kalkulator…</p>}>
                    <LabelProduct page={page} />
                </Suspense>
            )}
            {page.kind === "mesin" && <MesinProduct page={page} />}
            {page.kind === "pouch" && <PouchProduct page={page} />}

            {page.kind === "label" && (
                <section className="mt-16">
                    <p className="text-sm font-medium text-[#62666D]">Cara pesan</p>
                    <h2 className="mt-1 text-[28px] font-bold tracking-[-0.6px]">Empat langkah sampai label di tanganmu.</h2>
                    <ol className="mt-5 grid grid-cols-4 gap-3 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
                        {steps.map(([title, body], index) => (
                            <li key={title} className="rounded-[22px] border border-[#EDEDED] p-4">
                                <span className="grid size-8 place-items-center rounded-full bg-[#FF8A00] text-sm font-bold">{index + 1}</span>
                                <h3 className="mt-3 font-bold">{title}</h3>
                                <p className="mt-1 text-sm leading-5 text-[#333]">{body}</p>
                            </li>
                        ))}
                    </ol>
                </section>
            )}

            <div className="mt-8">
                <Faq items={page.faq} />
            </div>

            <section className="mt-16">
                <h2 className="text-[28px] font-bold tracking-[-0.6px]">Produk lainnya</h2>
                <div className="mt-5 grid grid-cols-4 gap-3 max-[980px]:grid-cols-2 max-[560px]:grid-cols-1">
                    {related.map((item) => (
                        <Link key={item.slug} href={`/produk/${item.slug}`} className="flex items-center gap-3 rounded-[20px] border border-[#EDEDED] p-3 hover:border-[#FF8A00]">
                            <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-[14px] bg-[#F6F6F6]">
                                <Image src={item.menuImage} alt="" width={56} height={56} className="size-14 object-contain p-1" />
                            </span>
                            <span className="min-w-0">
                                <b className="block text-sm leading-5">{item.name}</b>
                                <small className="block text-xs text-[#62666D]">{item.short}</small>
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="mt-16 flex flex-wrap items-center justify-between gap-5 rounded-[28px] bg-[#0012FF] px-8 py-8 text-white max-[760px]:px-4">
                <div>
                    <h2 className="text-[clamp(22px,2.2vw,30px)] font-bold">Minta penawaran</h2>
                    <p className="mt-1.5 text-sm text-white/85">Tim kami bantu pilih bahan, ukuran, dan jumlah yang pas.</p>
                </div>
                <a href={ask} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-[#FF8A00] px-6 text-sm font-medium text-black">
                    <MessageCircle className="size-4" /> Konsultasi lewat WhatsApp
                </a>
            </section>
        </main>
    );
}
