import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const templates = [
    { title: "Selai Kacang", image: "/inspirasi/selai-kacang.jpg", href: "/inspirasi?t=363" },
    { title: "Kunyit Asem", image: "/inspirasi/kunyit-asem.jpg", href: "/inspirasi?t=347" },
    { title: "Serum Glow Revealing", image: "/inspirasi/serum.jpg", href: "/inspirasi?t=331" },
    { title: "Sambal Terasi", image: "/inspirasi/sambal-terasi.jpg", href: "/inspirasi?t=315" },
];

export const InspirasiDesain = () => {
    return (
        <section aria-labelledby="inspirasi-heading" className="mx-auto w-full max-w-[1280px] px-5 mt-24 py-20 sm:px-8 max-[760px]:py-14">
            <div className="flex flex-wrap items-end justify-between gap-5">
                <div>
                    <span className="inline-flex h-6 items-center rounded-full bg-[#FFE8CC] px-3 text-[13px] font-medium text-[#8F4C00]">Inspirasi desain</span>
                    <h2 id="inspirasi-heading" className="mt-3.5 text-[clamp(30px,3vw,44px)] leading-[1.12] font-bold tracking-[-1.2px]">Mulai dari template pilihan.</h2>
                    <p className="mt-2 text-base leading-6 text-[#333]">Pilih desain yang cocok, lalu sesuaikan dengan brandmu.</p>
                </div>
                <Link href="/inspirasi" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#D5D9F5] bg-white px-[18px] text-sm font-semibold text-[#0012FF] transition-colors hover:border-[#0012FF] hover:bg-[#F3F4FF]">
                    Lihat semua template
                    <ArrowRight aria-hidden="true" className="size-[18px]" strokeWidth={1.8} />
                </Link>
            </div>

            <ul className="mt-7 grid list-none grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] grid-rows-3 gap-x-5 gap-y-3 max-[1000px]:mt-5 max-[1000px]:grid-cols-2 max-[1000px]:grid-rows-none max-[1000px]:gap-3">
                {templates.map((template, index) => (
                    <li key={template.title} className={index === 0 ? "row-span-3 min-w-0 max-[1000px]:row-auto" : "min-w-0"}>
                        <Link
                            href={template.href}
                            className={`group flex h-full min-w-0 overflow-hidden rounded-[20px] border border-[#EDEDED] bg-white transition-colors hover:border-[#FF8A00] ${index === 0 ? "flex-col" : "max-[1000px]:flex-col"}`}
                        >
                            <span className={`relative block overflow-hidden bg-[#FFE8CC] ${index === 0 ? "aspect-[3/2] w-full" : "h-full w-[42%] max-[1000px]:aspect-[3/2] max-[1000px]:h-auto max-[1000px]:w-full"}`}>
                                <Image
                                    src={template.image}
                                    alt=""
                                    fill
                                    sizes={index === 0 ? "(max-width: 1000px) 50vw, 560px" : "(max-width: 1000px) 50vw, 220px"}
                                    className="object-cover transition-transform duration-[450ms] group-hover:scale-[1.04] motion-reduce:transition-none"
                                />
                            </span>
                            <span className={`flex min-w-0 flex-1 items-center justify-between gap-3 ${index === 0 ? "px-6 py-5" : "px-5 py-4 max-[1000px]:gap-1.5 max-[1000px]:p-3"}`}>
                                <span className="flex min-w-0 flex-col gap-0.5">
                                    <h3 className={`font-bold text-black ${index === 0 ? "text-xl leading-[27px] max-[1000px]:text-sm max-[1000px]:leading-5" : "text-base leading-[22px] max-[1000px]:text-sm max-[1000px]:leading-5"} max-[360px]:text-[13px] max-[360px]:leading-[18px]`}>{template.title}</h3>
                                    <small className="text-[13px] leading-[18px] text-[#333] max-[1000px]:text-xs max-[1000px]:leading-[17px] max-[360px]:hidden">Lihat template</small>
                                </span>
                                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#D5D9F5] text-[#0012FF] transition-[background-color,color] duration-200 group-hover:bg-[#0012FF] group-hover:text-white max-[1000px]:size-7 motion-reduce:transition-none">
                                    <ArrowRight aria-hidden="true" className="size-[18px] max-[1000px]:size-4" strokeWidth={1.8} />
                                </span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
};
