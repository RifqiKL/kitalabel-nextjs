import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, FileCheckIcon, RulerIcon, TruckIcon, UploadIcon } from "lucide-react";
import { Suspense } from "react";
import { Faq } from "@/containers/home/Faq";
import { Carousel } from "@/components/ui/carousel";
import { LabelProduct } from "./LabelProduct";
import { MesinProduct } from "./MesinProduct";
import { PouchProduct } from "./PouchProduct";
import { relatedProduk, type Produk } from "./data";

const steps = [
    {
        title: "Pilih bahan & ukuran",
        sub: "Atur spesifikasi dan lihat harga langsung di kalkulator.",
        icon: <div className="flex h-fit items-center justify-center text-grey-500 bg-[#FFE6CC] rounded-full p-3">
            <RulerIcon className="size-6 text-grey-500" />
        </div>
    },
    {
        title: "Upload atau buat desain",
        sub: "Pakai file sendiri atau desain langsung di editor online KitaLabel.",
        icon: <div className="flex h-fit items-center justify-center text-grey-500 bg-[#E4E7FF] rounded-full p-3">
            <UploadIcon className="size-6 text-grey-500" />
        </div>
    },
    {
        title: "Cek proof digital",
        sub: "Kami kirim mockup untuk kamu setujui sebelum produksi dimulai.",
        icon: <div className="flex h-fit items-center justify-center text-grey-500 bg-[#FFF1C7] rounded-full p-3">
            <FileCheckIcon className="size-6 text-grey-500" />
        </div>
    },
    {
        title: "Produksi & kirim",
        sub: "Label dicetak dan dikirim ke seluruh Indonesia, lengkap dengan resi.",
        icon: <div className="flex h-fit items-center justify-center text-grey-500 bg-[#DDF1E4] rounded-full p-3">
            <TruckIcon className="size-6 text-grey-500" />
        </div>
    },
];

export function ProdukPage({ page }: { page: Produk }) {
    const related = relatedProduk(page.slug);

    return (
        <main className="pt-24 pb-28 px-4 md:px-6 max-[760px]:pt-[88px]">
            <nav aria-label="Lokasi halaman" className="mx-auto w-full max-w-[1280px] px-6">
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
                <section className="mt-16 bg-[#FFE8CC] rounded-[40px]">
                    <div className="mx-auto w-full max-w-[1280px] py-18 px-6">
                        <p className="text-sm font-medium text-[#62666D] text-center bg-white rounded-full px-3 py-1.5 w-fit mx-auto">Cara pesan</p>
                        <h2 className="mt-1 text-[28px] font-bold tracking-[-0.6px] text-center">Empat langkah sampai label di tanganmu.</h2>
                        <ol className="mt-5 grid grid-cols-4 gap-3 max-[900px]:grid-cols-2 max-[560px]:grid-cols-1">
                            {steps.map(({ title, sub, icon }, index) => (
                                <div key={index} className="flex flex-row min-[560px]:flex-col min-[560px]:items-center justify-center gap-3 min-[560px]:gap-2 rounded-[22px] border border-[#EDEDED] p-4 min-[560px]:p-6 bg-white drop-shadow-xl transition-transform duration-300 ease-in-out hover:translate-y-[-10px]">
                                    {icon}
                                    <div className="flex flex-col gap-2 min-[560px]:gap-3 text-start min-[560px]:text-center">
                                        <h3 className="min-[560px]:mt-3 font-bold">{title}</h3>
                                        <p className="mt-1 text-xs leading-5 text-[#333]">{sub}</p>
                                    </div>
                                </div>
                            ))}
                        </ol>
                    </div>
                </section>
            )}

            <div className="mt-8">
                <Faq items={page.faq} />
            </div>

            <section className="mx-auto mt-16 w-full max-w-[1280px]">
                <h2 className="text-[28px] font-bold tracking-[-0.6px]">Produk lainnya</h2>
                <Carousel label="Produk lainnya" className="mt-5">
                    {related.map((item) => (
                        <Link
                            key={item.slug}
                            href={`/produk/${item.slug}`}
                            draggable={false}
                            className="group relative flex h-full w-[240px] flex-col gap-4 overflow-hidden rounded-[24px] p-5 text-black transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_40px_-24px_rgba(0,6,26,0.55)] min-[761px]:w-[292px] min-[761px]:p-6"
                            style={{ backgroundColor: item.cardColor }}
                        >
                            <span className="relative mx-auto aspect-square w-full max-w-[200px] overflow-hidden rounded-2xl min-[761px]:max-w-[248px]">
                                <Image src={item.cardImage} alt="" fill sizes="(max-width: 760px) 200px, 248px" draggable={false} className="object-contain transition-transform duration-500 group-hover:scale-[1.06] group-hover:-rotate-[1.5deg]" />
                            </span>
                            <b className="mt-auto min-h-10 pr-8 text-[15px] leading-5 font-semibold">{item.name}</b>
                            <span className="absolute top-4 right-4 grid size-8 place-items-center rounded-full bg-white opacity-0 shadow-[0_6px_14px_-8px_rgba(0,0,0,0.35)] transition-[opacity,transform] duration-300 group-hover:translate-x-0 group-hover:opacity-100 max-[760px]:translate-x-0 max-[760px]:opacity-100 -translate-x-2">
                                <ArrowUpRight aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
                            </span>
                        </Link>
                    ))}
                </Carousel>
            </section>
        </main>
    );
}
