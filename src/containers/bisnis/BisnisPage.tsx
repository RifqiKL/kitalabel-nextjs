import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight, MessageCircle, Tag } from "lucide-react";
import { BizSwitch } from "./BizSwitch";
import { Gallery } from "./Gallery";
import { StoryCarousel } from "./StoryCarousel";
import { bisnisPages, materialOf, productOf, waLink, type BisnisPage as Bisnis } from "./data";

const linkClass = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

export function BisnisPage({ page }: { page: Bisnis }) {
    const ask = waLink(`Halo tim KitaLabel, saya mau tanya label untuk bisnis ${page.name}.`);
    const columns = page.gallery.length === 4 ? 4 : 3;

    return (
        <main className="mx-auto block w-full max-w-[1280px] px-8 pt-24 pb-0 max-[760px]:px-4 max-[760px]:pt-[88px]">
            <nav aria-label="Lokasi halaman">
                <ol className="flex flex-wrap items-center gap-2 pt-2 text-[13px] text-[#62666D]">
                    <li><Link href="/" className={`hover:text-black ${linkClass}`}>Beranda</Link></li>
                    <li className="inline-flex items-center gap-2"><ChevronRight aria-hidden="true" className="size-3 text-[#7B8087]" strokeWidth={2} />Jenis bisnis</li>
                    <li aria-current="page" className="inline-flex items-center gap-2 font-medium text-black"><ChevronRight aria-hidden="true" className="size-3 text-[#7B8087]" strokeWidth={2} />{page.name}</li>
                </ol>
            </nav>

            <BizSwitch pages={bisnisPages} current={page.slug} />

            <section className="mt-7 grid grid-cols-2 items-center gap-12 max-[1100px]:gap-7 max-[760px]:mt-4 max-[760px]:grid-cols-1 max-[760px]:gap-5">
                <div>
                    <span className="inline-flex h-6 items-center rounded-full bg-[#FFE8CC] px-3 text-[13px] leading-none font-medium text-[#8F4C00]">Jenis bisnis · {page.name}</span>
                    <h1 className="mt-4 text-[clamp(32px,3.6vw,50px)] leading-[1.1] font-bold tracking-[-1.4px] max-[760px]:mt-2.5 max-[760px]:text-[30px] max-[760px]:tracking-[-0.8px]">{page.h1}</h1>
                    <p className="mt-4 max-w-[520px] text-[17px] leading-[27px] text-[#333] max-[760px]:mt-2.5 max-[760px]:text-[15px] max-[760px]:leading-[23px]">{page.lead}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                        <li className="inline-flex items-center gap-2 rounded-full bg-[#F6F6F6] px-3.5 py-2 text-[13px] font-medium"><Check aria-hidden="true" className="size-4" strokeWidth={2} />Pengalaman lebih dari 33 tahun</li>
                        <li className="inline-flex items-center gap-2 rounded-full bg-[#F6F6F6] px-3.5 py-2 text-[13px] font-medium"><Tag aria-hidden="true" className="size-4" strokeWidth={1.8} />Minimal order Rp1 juta</li>
                    </ul>
                    <div className="mt-6 flex flex-wrap gap-2.5">
                        <Link href={`/produk/${page.buy}#calc`} className={`inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#FF8A00] px-6 text-sm font-medium text-black hover:bg-[#E67C00] hover:shadow-[0_8px_20px_-6px_rgba(255,138,0,0.55)] max-[760px]:flex-1 ${linkClass}`}>
                            Hitung harga <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.8} />
                        </Link>
                        <a href={ask} target="_blank" rel="noopener noreferrer" className={`inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[rgba(0,6,26,0.15)] bg-white px-6 text-sm font-medium hover:border-black hover:shadow-[0_6px_16px_-8px_rgba(0,6,26,0.3)] max-[760px]:flex-1 ${linkClass}`}>
                            <MessageCircle aria-hidden="true" className="size-4" strokeWidth={1.8} /> Konsultasi
                        </a>
                    </div>
                </div>
                <div className="relative aspect-square w-full max-h-[560px] justify-self-end overflow-hidden rounded-[32px] bg-[#F2F3F5] max-[760px]:order-first max-[760px]:aspect-[4/3] max-[760px]:rounded-3xl">
                    <Image src={page.hero} alt={`Contoh label ${page.name.toLowerCase()} cetakan KitaLabel`} fill priority sizes="(max-width: 760px) 100vw, 560px" className="object-cover" />
                </div>
            </section>

            <section className="mt-20 grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-8 max-[1100px]:grid-cols-1 max-[1100px]:gap-4 max-[760px]:mt-12">
                <div>
                    <h2 className="text-[clamp(24px,2.4vw,32px)] leading-[1.2] font-bold tracking-[-0.8px]">Masalah yang sering muncul</h2>
                    <p className="mt-3 text-base leading-[26px] text-[#333]">{page.problem}</p>
                    <p className="mt-3 text-base leading-[26px] text-[#333]">Bahan yang tepat tergantung kemasan, isi, dan tempat penyimpanannya.</p>
                </div>
                <ul aria-label="Bahan yang disarankan" className="grid gap-3">
                    {page.materials.map((item) => {
                        const material = materialOf(item.slug);
                        return (
                            <li key={item.slug}>
                                <Link href={`/material/${item.slug}`} className={`flex items-center gap-3.5 rounded-[20px] border border-[#EDEDED] py-3 pr-4 pl-3 transition-colors hover:border-[#FF8A00] ${linkClass}`}>
                                    <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-[#FFE8CC]">
                                        <Image src={material.image} alt="" width={56} height={56} className="size-full object-cover" style={{ transform: `scale(${material.zoom})`, transformOrigin: material.at }} />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <b className="block text-[15px] leading-5">{material.name}</b>
                                        <small className="block text-[13px] leading-[19px] text-[#333]">{item.why}</small>
                                    </span>
                                    <ChevronRight aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </section>

            {page.stories.length > 0 && (
                <section id="cerita" className="mt-20 max-[760px]:mt-12">
                    <div>
                        <h2 className="text-[clamp(24px,2.4vw,32px)] leading-[1.2] font-bold tracking-[-0.8px]">Studi kasus {page.name.toLowerCase()}</h2>
                        <p className="mt-2 text-[15px] leading-[23px] text-[#333]">Cerita pelanggan, dengan kata-kata mereka sendiri.</p>
                    </div>
                    <StoryCarousel key={page.slug} stories={page.stories} />
                </section>
            )}

            <section className="mt-20 max-[760px]:mt-12">
                <h2 className="text-[clamp(24px,2.4vw,32px)] leading-[1.2] font-bold tracking-[-0.8px]">Brand {page.name.toLowerCase()} yang sudah cetak</h2>
                <Gallery key={page.slug} shots={page.gallery} columns={columns} />
            </section>

            <section className="mt-20 max-[760px]:mt-12">
                <h2 className="text-[clamp(24px,2.4vw,32px)] leading-[1.2] font-bold tracking-[-0.8px]">Pilih jenis labelmu</h2>
                <div className="mt-6 grid grid-cols-3 gap-3 max-[1100px]:grid-cols-1">
                    {page.products.map((slug) => {
                        const product = productOf(slug);
                        return (
                            <Link key={slug} href={`/produk/${slug}`} className={`flex items-center gap-3.5 rounded-[20px] border border-[#EDEDED] p-3 transition-[border-color,box-shadow] duration-200 hover:border-[#FF8A00] hover:shadow-[0_18px_30px_-26px_rgba(0,6,26,0.4)] ${linkClass}`}>
                                <span className="grid size-[72px] shrink-0 place-items-center rounded-[14px] bg-[#F6F6F6]">
                                    <Image src={product.image} alt="" width={72} height={72} className="size-[72px] object-contain p-1.5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <b className="block text-[15px] leading-5">{product.name}</b>
                                    <small className="mt-0.5 block text-xs leading-[18px] text-[#333]">{product.short}</small>
                                </span>
                                <ChevronRight aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
                            </Link>
                        );
                    })}
                </div>
            </section>

            <section className="mt-20 mb-16 flex flex-wrap items-center justify-between gap-5 rounded-[28px] bg-[#0012FF] px-8 py-8 text-white max-[760px]:mt-12 max-[760px]:mb-10 max-[760px]:px-4 max-[760px]:py-6">
                <div>
                    <h2 className="text-[clamp(22px,2.2vw,30px)] leading-[1.25] font-bold tracking-[-0.6px]">Punya kemasan {page.name.toLowerCase()} yang mau dilabeli?</h2>
                    <p className="mt-1.5 text-sm leading-[21px] text-white/85">Ceritakan produknya, tim kami bantu pilih bahan dan ukuran.</p>
                </div>
                <a href={ask} target="_blank" rel="noopener noreferrer" className={`inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#FF8A00] px-6 text-sm font-medium text-black hover:bg-[#E67C00] max-[760px]:w-full ${linkClass}`}>
                    <MessageCircle aria-hidden="true" className="size-4" strokeWidth={1.8} /> Konsultasi lewat WhatsApp
                </a>
            </section>
        </main>
    );
}
