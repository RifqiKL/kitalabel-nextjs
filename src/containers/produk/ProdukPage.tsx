import Image from "next/image";
import Link from "next/link";
import { ChevronRight, FileCheckIcon, RulerIcon, TruckIcon, UploadIcon } from "lucide-react";
import { Suspense } from "react";
import { Faq } from "@/containers/home/Faq";
import { LabelProduct } from "./LabelProduct";
import { MesinProduct } from "./MesinProduct";
import { PouchProduct } from "./PouchProduct";
import { relatedProduk, type Produk } from "./data";

const steps = [
    {
        title: "Pilih bahan & ukuran",
        sub: "Atur spesifikasi dan lihat harga langsung di kalkulator.",
        icon: <div className="flex items-center justify-center text-grey-500 bg-[#FFE6CC] rounded-full p-3">
            <RulerIcon className="size-6 text-grey-500" />
        </div>
    },
    {
        title: "Upload atau buat desain",
        sub: "Pakai file sendiri atau desain langsung di editor online KitaLabel.",
        icon: <div className="flex items-center justify-center text-grey-500 bg-[#E4E7FF] rounded-full p-3">
            <UploadIcon className="size-6 text-grey-500" />
        </div>
    },
    {
        title: "Cek proof digital",
        sub: "Kami kirim mockup untuk kamu setujui sebelum produksi dimulai.",
        icon: <div className="flex items-center justify-center text-grey-500 bg-[#FFF1C7] rounded-full p-3">
            <FileCheckIcon className="size-6 text-grey-500" />
        </div>
    },
    {
        title: "Produksi & kirim",
        sub: "Label dicetak dan dikirim ke seluruh Indonesia, lengkap dengan resi.",
        icon: <div className="flex items-center justify-center text-grey-500 bg-[#DDF1E4] rounded-full p-3">
            <TruckIcon className="size-6 text-grey-500" />
        </div>
    },
];

export function ProdukPage({ page }: { page: Produk }) {
    const related = relatedProduk(page.slug);

    return (
        <main className=" pt-24 pb-28 max-[760px]:px-4 max-[760px]:pt-[88px]">
            <nav aria-label="Lokasi halaman" className="mx-auto w-full max-w-[1280px]">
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
                <section className="mt-16 mx-6 bg-[#FFE8CC] rounded-[40px]">
                    <div className="mx-auto w-full max-w-[1280px] py-18">
                        <p className="text-sm font-medium text-[#62666D] text-center bg-white rounded-full px-3 py-1.5 w-fit mx-auto">Cara pesan</p>
                        <h2 className="mt-1 text-[28px] font-bold tracking-[-0.6px] text-center">Empat langkah sampai label di tanganmu.</h2>
                        <ol className="mt-5 grid grid-cols-4 gap-3 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
                            {steps.map(({ title, sub, icon }, index) => (
                                <li key={index} className="flex flex-col items-center justify-center gap-2 rounded-[22px] border border-[#EDEDED] p-6 bg-white drop-shadow-xl transition-transform duration-300 ease-in-out hover:translate-y-[-10px]">
                                    {icon}
                                    <h3 className="mt-3 font-bold">{title}</h3>
                                    <p className="mt-1 text-sm leading-5 text-[#333] text-center">{sub}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>
            )}

            <div className="mt-8">
                <Faq items={page.faq} />
            </div>

            <section className="mx-auto w-full max-w-[1280px] mt-16">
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
        </main>
    );
}
