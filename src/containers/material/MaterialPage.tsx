import Image from "next/image";
import Link from "next/link";
import {
    ArrowRight,
    ChevronDown,
    ChevronRight,
    Droplet,
    FileCheck,
    Headset,
    Layers,
    MessageCircle,
    Package,
    Palette,
    Shapes,
    Snowflake,
    Sparkles,
    Tag,
    Truck,
    Zap,
    type LucideIcon,
} from "lucide-react";
import { Gallery } from "@/containers/bisnis/Gallery";
import { MaterialSwitch } from "./MaterialSwitch";
import {
    calcHref,
    finishingPages,
    galleryColumns,
    groupLabel,
    materialPages,
    packingPages,
    pageHref,
    pageLabel,
    priceNote,
    siblingsOf,
    waLink,
    whyItems,
    type DetailPage,
    type MaterialIcon,
    type MaterialPage as BahanPage,
} from "./data";

const linkClass = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

const icons: Record<MaterialIcon, LucideIcon> = {
    "file-check": FileCheck,
    layers: Layers,
    sparkles: Sparkles,
    droplet: Droplet,
    shapes: Shapes,
    snowflake: Snowflake,
    palette: Palette,
    tag: Tag,
    zap: Zap,
    headset: Headset,
    package: Package,
    truck: Truck,
};

const pointTints = ["bg-[#FFE6CC]", "bg-[#E4E7FF]", "bg-[#FFF1C7]", "bg-[#DDF1E4]"];
const pointIconMobile = ["max-[760px]:bg-[#FFE6CC]", "max-[760px]:bg-[#E4E7FF]", "max-[760px]:bg-[#FFF1C7]", "max-[760px]:bg-[#DDF1E4]"];

const isBahan = (page: DetailPage): page is BahanPage => page.group === "bahan";

export function MaterialPage({ page }: { page: DetailPage }) {
    const bahan = isBahan(page);
    const ask = waLink(bahan ? `Halo tim KitaLabel, saya mau tanya soal label ${page.name}.` : `Halo tim KitaLabel, saya mau tanya soal ${page.name}.`);
    const otherBahan = materialPages.filter((item) => item.slug !== page.slug);
    const otherFinishing = finishingPages.filter((item) => item.slug !== page.slug);
    const otherPacking = packingPages.filter((item) => item.slug !== page.slug);
    const WaterIcon = icons.droplet;
    const PriceIcon = bahan && page.api ? icons.zap : icons.headset;
    const subject = bahan ? `label ${page.name}` : page.name;
    const crumb = page.group === "bahan" ? page.name : pageLabel(page);

    return (
        <main className="mx-auto block w-full max-w-[1280px] px-8 pt-24 pb-0 max-[760px]:px-4 max-[760px]:pt-[88px]">
            <nav aria-label="Lokasi halaman">
                <ol className="flex flex-wrap items-center gap-2 pt-2 text-[13px] text-[#62666D]">
                    <li><Link href="/" className={`hover:text-black ${linkClass}`}>Beranda</Link></li>
                    <li className="inline-flex items-center gap-2"><ChevronRight aria-hidden="true" className="size-3 text-[#7B8087]" strokeWidth={2} /><Link href="/#cek-harga" className={`hover:text-black ${linkClass}`}>{groupLabel[page.group]}</Link></li>
                    <li aria-current="page" className="inline-flex items-center gap-2 font-medium text-black"><ChevronRight aria-hidden="true" className="size-3 text-[#7B8087]" strokeWidth={2} />{page.name}</li>
                </ol>
            </nav>

            <MaterialSwitch pages={siblingsOf(page)} current={page.slug} />

            <section className="mt-7 grid grid-cols-2 items-center gap-12 max-[1100px]:gap-7 max-[760px]:mt-4 max-[760px]:grid-cols-1 max-[760px]:gap-5">
                <div>
                    <span className="inline-flex h-6 items-center rounded-full bg-[#FFE8CC] px-3 text-[13px] leading-none font-medium text-[#8F4C00]">{groupLabel[page.group]} · {crumb}</span>
                    <h1 className="mt-4 text-[clamp(32px,3.6vw,50px)] leading-[1.1] font-bold tracking-[-1.4px] max-[760px]:mt-2.5 max-[760px]:text-[30px] max-[760px]:tracking-[-0.8px]">{page.h1}</h1>
                    <p className="mt-4 max-w-[520px] text-[17px] leading-[27px] text-[#333] max-[760px]:mt-2.5 max-[760px]:text-[15px] max-[760px]:leading-[23px]">{page.lead}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                        <li className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-medium ${bahan ? (page.water ? "bg-[#DDF1E4] text-[#0F4D24]" : "bg-[#FFE1E7] text-[#7A1228]") : "bg-[#F6F6F6]"}`}>
                            <WaterIcon aria-hidden="true" className="size-4" strokeWidth={1.8} />
                            {bahan ? (page.water ? "Tahan air" : "Tidak tahan air") : "Ketahanan air ikut bahan"}
                        </li>
                        {bahan && (
                            <li className="inline-flex items-center gap-2 rounded-full bg-[#F6F6F6] px-3.5 py-2 text-[13px] font-medium">
                                <PriceIcon aria-hidden="true" className="size-4" strokeWidth={1.8} />
                                {page.api ? "Harga bisa dihitung online" : "Harga lewat tim kami"}
                            </li>
                        )}
                        <li className="inline-flex items-center gap-2 rounded-full bg-[#F6F6F6] px-3.5 py-2 text-[13px] font-medium">
                            <Tag aria-hidden="true" className="size-4" strokeWidth={1.8} />
                            Minimal order Rp1 juta
                        </li>
                    </ul>
                    {bahan && page.price && (
                        <div className="mt-6">
                            <b className="text-[30px] leading-9 font-bold tracking-[-0.8px]">Rp{page.price.toLocaleString("id-ID")} <span className="text-sm font-medium tracking-normal text-[#86868B]">/pcs</span></b>
                            <small className="mt-0.5 block text-[13px] leading-[19px] text-[#86868B]">{priceNote(page)}</small>
                        </div>
                    )}
                    <div className="mt-6 flex flex-wrap gap-2.5">
                        {bahan && !page.api ? (
                            <>
                                <a href={ask} target="_blank" rel="noopener noreferrer" className={`inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#FF8A00] px-6 text-sm font-medium text-black hover:bg-[#E67C00] hover:shadow-[0_8px_20px_-6px_rgba(255,138,0,0.55)] max-[760px]:flex-1 ${linkClass}`}>
                                    Tanya harga <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.8} />
                                </a>
                                <Link href="/produk/cetak-sampel" className={`inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[rgba(0,6,26,0.15)] bg-white px-6 text-sm font-medium hover:border-black hover:shadow-[0_6px_16px_-8px_rgba(0,6,26,0.3)] max-[760px]:flex-1 ${linkClass}`}>
                                    Cetak sampel dulu
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link href={calcHref(page)} className={`inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#FF8A00] px-6 text-sm font-medium text-black hover:bg-[#E67C00] hover:shadow-[0_8px_20px_-6px_rgba(255,138,0,0.55)] max-[760px]:flex-1 ${linkClass}`}>
                                    Hitung harga <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.8} />
                                </Link>
                                <a href={ask} target="_blank" rel="noopener noreferrer" className={`inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[rgba(0,6,26,0.15)] bg-white px-6 text-sm font-medium hover:border-black hover:shadow-[0_6px_16px_-8px_rgba(0,6,26,0.3)] max-[760px]:flex-1 ${linkClass}`}>
                                    <MessageCircle aria-hidden="true" className="size-4" strokeWidth={1.8} /> Konsultasi
                                </a>
                            </>
                        )}
                    </div>
                </div>
                <div className={`relative aspect-square w-full max-h-[560px] justify-self-end overflow-hidden rounded-[32px] max-[760px]:order-first max-[760px]:aspect-[4/3] max-[760px]:rounded-3xl ${page.contain ? "bg-[#FFE8CC]" : "bg-[#F2F3F5]"}`}>
                    <Image src={page.hero} alt={`Contoh ${subject.toLowerCase()} cetakan KitaLabel`} fill priority sizes="(max-width: 760px) 100vw, 560px" className={page.contain ? "object-contain p-6" : "object-cover"} />
                    {bahan && (
                        <span className="absolute bottom-5 left-5 flex items-center gap-3 rounded-full bg-white py-2 pr-[18px] pl-2 text-[13px] font-semibold shadow-[0_16px_30px_-18px_rgba(0,6,26,0.5)] max-[760px]:bottom-3 max-[760px]:left-3 max-[760px]:pr-3.5">
                            <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-[#FFE8CC] max-[760px]:size-11">
                                <Image src={page.swatch} alt="" width={56} height={56} className="size-full object-cover" style={{ transform: `scale(${page.zoom})`, transformOrigin: page.at }} />
                            </span>
                            <span>
                                <small className="block text-[11px] font-normal text-[#86868B]">Tampilan bahan</small>
                                {page.name}
                            </span>
                        </span>
                    )}
                </div>
            </section>

            <section className="mt-20 max-[760px]:mt-12">
                <h2 className="text-[clamp(24px,2.4vw,32px)] leading-[1.2] font-bold tracking-[-0.8px]">Kelebihan {page.name}</h2>
                <div className={`mt-6 grid gap-4 max-[1100px]:grid-cols-2 max-[760px]:mt-3 max-[760px]:grid-cols-1 max-[760px]:gap-0 ${page.points.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}>
                    {page.points.map((point, index) => {
                        const Icon = icons[point.icon];
                        return (
                            <div key={point.title} className={`flex flex-col gap-1.5 rounded-3xl p-6 max-[760px]:grid max-[760px]:grid-cols-[40px_minmax(0,1fr)] max-[760px]:gap-x-3.5 max-[760px]:rounded-none max-[760px]:border-b max-[760px]:border-[#EEE] max-[760px]:bg-transparent max-[760px]:px-0 max-[760px]:py-3 ${pointTints[index]}`}>
                                <span className={`mb-3.5 grid size-11 place-items-center rounded-[14px] bg-white max-[760px]:row-span-2 max-[760px]:mb-0 max-[760px]:size-10 max-[760px]:self-center max-[760px]:rounded-xl ${pointIconMobile[index]}`}>
                                    <Icon aria-hidden="true" className="size-[22px]" strokeWidth={1.8} />
                                </span>
                                <b className="text-base leading-[22px] max-[760px]:self-end max-[760px]:text-sm max-[760px]:leading-5">{point.title}</b>
                                <p className="text-[13px] leading-5 text-[#333] max-[760px]:self-start max-[760px]:text-xs max-[760px]:leading-[18px]">{point.text}</p>
                            </div>
                        );
                    })}
                </div>
            </section>

            <section className="mt-20 max-[760px]:mt-12">
                <h2 className="text-[clamp(24px,2.4vw,32px)] leading-[1.2] font-bold tracking-[-0.8px]">Cocok untuk</h2>
                <div className="mt-6 grid grid-cols-3 gap-3 max-[1100px]:grid-cols-1">
                    {page.uses.map((item) => (
                        <Link key={`${item.slug}-${item.title}`} href={`/produk/${item.slug}`} className={`flex items-center gap-3.5 rounded-[20px] border border-[#EDEDED] p-3 transition-[border-color,box-shadow] duration-200 hover:border-[#FF8A00] hover:shadow-[0_18px_30px_-26px_rgba(0,6,26,0.4)] ${linkClass}`}>
                            <span className="grid size-[72px] shrink-0 place-items-center rounded-[14px] bg-[#F6F6F6]">
                                <Image src={item.image} alt="" width={72} height={72} className="size-[72px] object-contain p-1.5" />
                            </span>
                            <span className="min-w-0 flex-1">
                                <b className="block text-[15px] leading-5">{item.title}</b>
                                <small className="mt-0.5 block text-xs leading-[18px] text-[#333]">{item.text}</small>
                            </span>
                            <ChevronRight aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
                        </Link>
                    ))}
                </div>
                {bahan && page.note && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-[20px] bg-[#FFE8CC] px-5 py-4 text-sm leading-[21px]">
                        <span>{page.note.text}</span>
                        <Link href={`/material/${page.note.to}`} className={`inline-flex h-10 items-center rounded-full bg-white px-[18px] text-[13px] font-medium ${linkClass}`}>{page.note.cta}</Link>
                    </div>
                )}
            </section>

            <section className="mt-20 max-[760px]:mt-12">
                <h2 className="text-[clamp(24px,2.4vw,32px)] leading-[1.2] font-bold tracking-[-0.8px]">Contoh yang pernah kami cetak</h2>
                <Gallery key={page.slug} shots={page.gallery} columns={galleryColumns(page.gallery.length)} contain={page.contain} />
            </section>

            <section className="mt-20 max-[760px]:mt-12">
                <h2 className="text-[clamp(24px,2.4vw,32px)] leading-[1.2] font-bold tracking-[-0.8px]">Kenapa cetak di KitaLabel</h2>
                <ul className="mt-6 grid grid-cols-4 gap-6 rounded-[28px] bg-[#FFE8CC] p-7 max-[1100px]:grid-cols-2 max-[760px]:grid-cols-1 max-[760px]:gap-4 max-[760px]:rounded-[20px] max-[760px]:p-4">
                    {whyItems.map((item) => {
                        const Icon = icons[item.icon];
                        return (
                            <li key={item.title} className="flex flex-col gap-1 max-[760px]:grid max-[760px]:grid-cols-[40px_minmax(0,1fr)] max-[760px]:gap-x-3.5">
                                <span className="mb-2.5 grid size-11 place-items-center rounded-full bg-white max-[760px]:row-span-2 max-[760px]:mb-0 max-[760px]:size-10">
                                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
                                </span>
                                <b className="text-[15px] leading-[21px]">{item.title}</b>
                                <small className="text-[13px] leading-[19px] text-[#333]">{item.text}</small>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <section className="mt-20 grid grid-cols-[minmax(0,4fr)_minmax(0,8fr)] items-start gap-8 max-[760px]:mt-12 max-[760px]:grid-cols-1 max-[760px]:gap-4">
                <h2 className="text-[clamp(24px,2.4vw,32px)] leading-[1.2] font-bold tracking-[-0.8px]">Tentang {page.name}</h2>
                <div className="grid gap-3">
                    {page.about.map((item, index) => (
                        <details key={item.q} open={index === 0} className="rounded-[20px] border border-[#EDEDED] bg-white open:border-[rgba(255,138,0,0.75)]">
                            <summary className={`group flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-[18px] text-[15px] font-semibold [&::-webkit-details-marker]:hidden ${linkClass}`}>
                                {item.q}
                                <ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform group-open:rotate-180" strokeWidth={1.8} />
                            </summary>
                            {item.a.map((paragraph) => (
                                <p key={paragraph} className="px-5 pb-3.5 text-sm leading-[23px] text-[#333] last:pb-5">{paragraph}</p>
                            ))}
                        </details>
                    ))}
                </div>
            </section>

            <section className="mt-20 max-[760px]:mt-12">
                <h2 className="text-[clamp(24px,2.4vw,32px)] leading-[1.2] font-bold tracking-[-0.8px]">Pilihan lain</h2>
                <div className="mt-6 flex flex-wrap gap-x-3 gap-y-7">
                    {otherBahan.length > 0 && (
                        <div className="min-w-0 basis-full">
                            <h3 className="mb-2.5 text-xs font-semibold tracking-[0.06em] text-[#86868B] uppercase">Bahan label</h3>
                            <ul className={`grid gap-3 max-[1100px]:-mx-8 max-[1100px]:flex max-[1100px]:gap-2.5 max-[1100px]:overflow-x-auto max-[1100px]:px-8 max-[1100px]:pb-2 max-[1100px]:[scrollbar-width:none] max-[760px]:-mx-4 max-[760px]:px-4 ${otherBahan.length === 7 ? "grid-cols-7" : "grid-cols-6"}`}>
                                {otherBahan.map((item) => (
                                    <li key={item.slug} className="min-w-0 max-[1100px]:w-44 max-[1100px]:shrink-0">
                                        <Link href={pageHref(item)} className={`flex h-full flex-col overflow-hidden rounded-[20px] border border-[#EDEDED] bg-white transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-[3px] hover:border-[#FF8A00] hover:shadow-[0_20px_30px_-24px_rgba(0,6,26,0.35)] ${linkClass}`}>
                                            <span className="relative block aspect-[4/3] overflow-hidden bg-[#F2F3F5]">
                                                <Image src={item.hero} alt="" fill sizes="200px" className="object-cover" />
                                                <span className="absolute bottom-2 left-2 grid size-10 place-items-center overflow-hidden rounded-full border-2 border-white bg-[#FFE8CC] shadow-[0_8px_16px_-8px_rgba(0,6,26,0.5)]">
                                                    <Image src={item.swatch} alt="" width={40} height={40} className="size-full object-cover" style={{ transform: `scale(${item.zoom})`, transformOrigin: item.at }} />
                                                </span>
                                            </span>
                                            <span className="block min-w-0 p-3">
                                                <b className="block text-sm leading-[19px]">{item.name}</b>
                                                <small className="mt-0.5 block text-xs leading-[17px] text-[#333]">{item.tag}</small>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {otherFinishing.length > 0 && (
                        <div className={`min-w-0 max-[1100px]:flex-[1_1_100%] ${otherFinishing.length === 1 ? "flex-[1_1_0]" : "flex-[2_1_0]"}`}>
                            <h3 className="mb-2.5 text-xs font-semibold tracking-[0.06em] text-[#86868B] uppercase">Finishing</h3>
                            <ul className={`grid gap-3 max-[760px]:grid-cols-1 ${otherFinishing.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
                                {otherFinishing.map((item) => (
                                    <li key={item.slug}>
                                        <Link href={pageHref(item)} className={`flex items-center gap-3.5 rounded-[20px] border border-[#EDEDED] bg-white p-2.5 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-[3px] hover:border-[#FF8A00] hover:shadow-[0_20px_30px_-24px_rgba(0,6,26,0.35)] ${linkClass}`}>
                                            <span className={`relative block size-[84px] shrink-0 overflow-hidden rounded-xl max-[760px]:size-16 ${item.contain ? "bg-[#FFE8CC]" : "bg-[#F2F3F5]"}`}>
                                                <Image src={item.card || item.hero} alt="" fill sizes="84px" className={item.contain ? "object-contain p-1.5" : "object-cover"} />
                                            </span>
                                            <span className="min-w-0 flex-1 pr-1">
                                                <b className="block text-sm leading-[19px]">{pageLabel(item)}</b>
                                                <small className="mt-0.5 block text-xs leading-[17px] text-[#333]">{item.tag}</small>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {otherPacking.length > 0 && (
                        <div className={`min-w-0 max-[1100px]:flex-[1_1_100%] ${otherPacking.length === 1 ? "flex-[1_1_0]" : "flex-[2_1_0]"}`}>
                            <h3 className="mb-2.5 text-xs font-semibold tracking-[0.06em] text-[#86868B] uppercase">Packing</h3>
                            <ul className={`grid gap-3 max-[760px]:grid-cols-1 ${otherPacking.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
                                {otherPacking.map((item) => (
                                    <li key={item.slug}>
                                        <Link href={pageHref(item)} className={`flex items-center gap-3.5 rounded-[20px] border border-[#EDEDED] bg-white p-2.5 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-[3px] hover:border-[#FF8A00] hover:shadow-[0_20px_30px_-24px_rgba(0,6,26,0.35)] ${linkClass}`}>
                                            <span className={`relative block size-[84px] shrink-0 overflow-hidden rounded-xl max-[760px]:size-16 ${item.contain ? "bg-[#FFE8CC]" : "bg-[#F2F3F5]"}`}>
                                                <Image src={item.card || item.hero} alt="" fill sizes="84px" className={item.contain ? "object-contain p-1.5" : "object-cover"} />
                                            </span>
                                            <span className="min-w-0 flex-1 pr-1">
                                                <b className="block text-sm leading-[19px]">{pageLabel(item)}</b>
                                                <small className="mt-0.5 block text-xs leading-[17px] text-[#333]">{item.tag}</small>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </section>

            <section className="mt-20 mb-16 flex flex-wrap items-center justify-between gap-5 rounded-[28px] bg-[#0012FF] px-8 py-8 text-white max-[760px]:mt-12 max-[760px]:mb-10 max-[760px]:px-4 max-[760px]:py-6">
                <div>
                    <h2 className="text-[clamp(22px,2.2vw,30px)] leading-[1.25] font-bold tracking-[-0.6px]">Belum yakin {page.name} pas untuk produkmu?</h2>
                    <p className="mt-1.5 text-sm leading-[21px] text-white/85">Ceritakan kemasan dan isinya, tim kami bantu pilih bahan dan ukuran.</p>
                </div>
                <a href={ask} target="_blank" rel="noopener noreferrer" className={`inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#FF8A00] px-6 text-sm font-medium text-black hover:bg-[#E67C00] max-[760px]:w-full ${linkClass}`}>
                    <MessageCircle aria-hidden="true" className="size-4" strokeWidth={1.8} /> Konsultasi lewat WhatsApp
                </a>
            </section>
        </main>
    );
}
