"use client";

import Image from "next/image";
import { ArrowRight, Check, FileCheck, FlaskConical, Ruler, Truck, Upload, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const steps: { icon: LucideIcon, label: string, title: string, text: string, delay: string, lineDelay: string }[] = [
    { icon: Ruler, label: "Langkah 1", title: "Pilih bahan & ukuran", text: "Harga langsung terlihat.", delay: "delay-0", lineDelay: "after:delay-0" },
    { icon: Upload, label: "Langkah 2", title: "Upload desain", text: "Atau buat di editor online.", delay: "delay-[0.25s]", lineDelay: "after:delay-[0.25s]" },
    { icon: FileCheck, label: "Langkah 3", title: "Setujui proof digital", text: "Dicek tim kami sebelum cetak.", delay: "delay-[0.5s]", lineDelay: "after:delay-[0.5s]" },
    { icon: Truck, label: "Langkah 4", title: "Produksi & kirim", text: "Ke seluruh Indonesia, dengan resi.", delay: "delay-[0.75s]", lineDelay: "after:delay-[0.75s]" },
];

const Shot = ({ index }: { index: number }) => {
    if (index === 0) return (
        <div className="mt-4 flex min-h-28 flex-col justify-center gap-2.5 rounded-2xl bg-[#F6F6F6] p-3 max-[760px]:hidden">
            <div className="flex flex-wrap gap-1.5">
                {["60 × 90 mm", "Film White", "1.000 pcs"].map((chip) => (
                    <span key={chip} className={`rounded-full px-2.5 py-[5px] text-xs font-medium text-black ${chip === "Film White" ? "bg-[#FFF4E6] shadow-[inset_0_0_0_1.5px_#FF8A00]" : "bg-white"}`}>{chip}</span>
                ))}
            </div>
            <div>
                <small className="block text-[11px] text-[#62666D]">Estimasi total</small>
                <b className="block text-xl leading-[1.2] font-bold tracking-[-0.4px] tabular-nums">Rp1.143.000</b>
            </div>
        </div>
    );

    if (index === 1) return (
        <div className="mt-4 flex min-h-28 flex-col justify-center gap-2.5 rounded-2xl bg-[#F6F6F6] p-3 max-[760px]:hidden">
            <div className="flex items-center gap-2 rounded-xl border-[1.5px] border-dashed border-[#CACBCC] bg-white px-3 py-2.5 text-xs text-[#333333]">
                <Upload aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
                <span>Tarik file ke sini</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold">
                <span className="grid size-[18px] shrink-0 place-items-center rounded-full bg-[#FF8A00] p-0.5 text-black">
                    <Check aria-hidden="true" className="size-full" strokeWidth={2.5} />
                </span>
                <span>logo-brand.png</span>
            </div>
        </div>
    );

    if (index === 2) return (
        <div className="mt-4 flex min-h-28 flex-row items-center gap-2.5 rounded-2xl bg-[#F6F6F6] p-3 max-[760px]:hidden">
            <span className="relative h-[76px] w-16 shrink-0 overflow-hidden rounded-xl bg-white">
                <Image src="/cara-pesan/proof.webp" alt="" fill sizes="64px" className="object-contain p-1.5" />
            </span>
            <div>
                <small className="block text-[11px] text-[#62666D]">Proof digital</small>
                <span className="mt-1.5 inline-flex items-center gap-[5px] rounded-full bg-black py-[5px] pr-2.5 pl-1.5 text-xs font-semibold text-white">
                    <span className="grid size-4 place-items-center rounded-full bg-[#FF8A00] p-[3px] text-black">
                        <Check aria-hidden="true" className="size-full" strokeWidth={2.5} />
                    </span>
                    Disetujui
                </span>
            </div>
        </div>
    );

    return (
        <div className="mt-4 flex min-h-28 flex-col justify-center gap-2.5 rounded-2xl bg-[#F6F6F6] p-3 max-[760px]:hidden">
            <div className="relative flex justify-between before:absolute before:top-1/2 before:right-[7px] before:left-[7px] before:h-0.5 before:-translate-y-1/2 before:bg-[#CACBCC] before:content-[''] after:absolute after:top-1/2 after:left-[7px] after:h-0.5 after:w-[calc(50%-7px)] after:-translate-y-1/2 after:bg-[#FF8A00] after:content-['']">
                {["Cetak", "Dikirim", "Tiba"].map((label, i) => (
                    <span key={label} className={`z-[1] size-3.5 rounded-full border-2 ${i < 2 ? "border-[#FF8A00] bg-[#FF8A00]" : "border-[#CACBCC] bg-white"}`} />
                ))}
            </div>
            <div className="flex justify-between text-[11px] font-semibold text-[#333333]">
                <span>Cetak</span><span>Dikirim</span><span>Tiba</span>
            </div>
        </div>
    );
};

export const CaraPesan = () => {
    const listRef = useRef<HTMLOListElement | null>(null);
    const [started, setStarted] = useState(false);

    useEffect(() => {
        const list = listRef.current;
        if (!list) return;

        const start = () => setStarted(true);
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const frame = requestAnimationFrame(start);
            return () => cancelAnimationFrame(frame);
        }

        const observer = new IntersectionObserver((entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            start();
            observer.disconnect();
        }, { threshold: 0.2 });
        observer.observe(list);
        return () => observer.disconnect();
    }, []);

    return (
        <section id="cara-pesan" aria-labelledby="cara-pesan-heading" className="mx-4 mt-24 rounded-[40px] bg-[#FFE8CC] px-5 py-16 sm:mx-6 sm:px-8 sm:py-24">
            <div className="mx-auto flex max-w-[1280px] flex-col items-center text-center">
                <span className="inline-flex h-6 items-center rounded-full bg-white px-3 text-[13px] font-medium text-[#8F4C00]">Cara pesan</span>
                <h2 id="cara-pesan-heading" className="mt-3.5 text-[clamp(30px,3vw,44px)] leading-[1.12] font-bold tracking-[-1.2px]">Dari ide sampai label di tanganmu.</h2>
            </div>

            <ol
                ref={listRef}
                data-go={started || undefined}
                className="group/journey mx-auto mt-14 grid max-w-[1280px] list-none grid-cols-4 gap-4 max-[1100px]:grid-cols-2 max-[1100px]:gap-y-9 min-[761px]:max-[1100px]:mt-10 min-[761px]:max-[1100px]:gap-y-4 max-[760px]:mt-6 max-[760px]:grid-cols-1 max-[760px]:gap-0 max-[760px]:rounded-[20px] max-[760px]:bg-white max-[760px]:px-4 max-[760px]:py-[18px]"
            >
                {steps.map((step, index) => {
                    const Icon = step.icon;
                    return (
                        <li
                            key={step.title}
                            className={`relative flex flex-col items-center max-[760px]:grid max-[760px]:grid-cols-[40px_minmax(0,1fr)] max-[760px]:items-start max-[760px]:gap-x-3.5 max-[760px]:not-last:pb-[18px] min-[761px]:max-[1100px]:items-stretch not-last:before:absolute not-last:before:content-[''] not-last:before:top-[26px] not-last:before:left-[calc(50%+28px)] not-last:before:z-[1] not-last:before:h-1 not-last:before:w-[calc(100%-40px)] not-last:before:rounded-full not-last:before:bg-[rgba(255,138,0,0.28)] not-last:after:absolute not-last:after:content-[''] not-last:after:top-[26px] not-last:after:left-[calc(50%+28px)] not-last:after:z-[1] not-last:after:h-1 not-last:after:w-[calc(100%-40px)] not-last:after:origin-left not-last:after:scale-x-0 not-last:after:rounded-full not-last:after:bg-[#FF8A00] not-last:after:transition-transform not-last:after:duration-300 not-last:after:ease-[cubic-bezier(0.5,0,0.2,1)] group-data-[go=true]/journey:not-last:after:scale-x-100 min-[761px]:max-[1100px]:before:hidden min-[761px]:max-[1100px]:after:hidden max-[760px]:not-last:before:top-10 max-[760px]:not-last:before:left-[19px] max-[760px]:not-last:before:h-[calc(100%-40px)] max-[760px]:not-last:before:w-0.5 max-[760px]:not-last:after:block max-[760px]:not-last:after:top-10 max-[760px]:not-last:after:left-[19px] max-[760px]:not-last:after:h-[calc(100%-40px)] max-[760px]:not-last:after:w-0.5 max-[760px]:not-last:after:origin-top max-[760px]:not-last:after:scale-x-100 max-[760px]:not-last:after:scale-y-0 group-data-[go=true]/journey:max-[760px]:not-last:after:scale-y-100 motion-reduce:after:scale-x-100 motion-reduce:after:scale-y-100 motion-reduce:after:transition-none ${step.lineDelay}`}
                        >
                            <span className={`relative z-[2] grid size-14 place-items-center rounded-full border-[3px] border-[#FFD099] bg-white p-[15px] text-black transition-[background-color,border-color,transform] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] group-data-[go=true]/journey:scale-100 group-data-[go=true]/journey:border-[#FF8A00] group-data-[go=true]/journey:bg-[#FF8A00] motion-reduce:scale-100 motion-reduce:border-[#FF8A00] motion-reduce:bg-[#FF8A00] motion-reduce:transition-none max-[760px]:size-10 max-[760px]:border-0 max-[760px]:p-2.5 min-[761px]:max-[1100px]:absolute min-[761px]:max-[1100px]:top-6 min-[761px]:max-[1100px]:left-6 min-[761px]:max-[1100px]:size-11 min-[761px]:max-[1100px]:p-[11px] ${started ? "scale-100" : "scale-[0.85]"} ${step.delay}`}>
                                <Icon aria-hidden="true" strokeWidth={1.8} className="size-full" />
                            </span>
                            <div className={`mt-6 w-full flex-1 rounded-3xl bg-white p-6 text-left transition-shadow duration-300 hover:shadow-[0_24px_40px_-28px_rgba(143,76,0,0.5)] max-[760px]:col-start-2 max-[760px]:m-0 max-[760px]:self-center max-[760px]:rounded-none max-[760px]:bg-transparent max-[760px]:p-0 max-[760px]:shadow-none max-[760px]:hover:shadow-none min-[761px]:max-[1100px]:mt-0 min-[761px]:max-[1100px]:py-6 min-[761px]:max-[1100px]:pr-6 min-[761px]:max-[1100px]:pl-[84px]`}>
                                <small className="block text-xs font-semibold text-[#8F4C00] max-[760px]:hidden">{step.label}</small>
                                <h3 className="mt-1 text-lg leading-[1.3] font-bold max-[760px]:mt-0 max-[760px]:text-[15px] max-[760px]:leading-[21px]">{step.title}</h3>
                                <p className="mt-1 text-sm leading-[21px] text-[#333333] max-[760px]:mt-0 max-[760px]:text-[13px] max-[760px]:leading-[19px]">{step.text}</p>
                                <Shot index={index} />
                            </div>
                        </li>
                    );
                })}
            </ol>

            <Link
                href="/produk/cetak-sampel"
                className="group mx-auto mt-7 flex max-w-[560px] items-center gap-3.5 rounded-full bg-white py-2.5 pr-3.5 pl-2.5 text-[15px] text-black transition-shadow duration-200 hover:shadow-[0_14px_28px_-20px_rgba(143,76,0,0.6)] max-[760px]:rounded-[20px] max-[760px]:text-sm"
            >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-black p-2.5 text-[#FF8A00]">
                    <FlaskConical aria-hidden="true" strokeWidth={1.8} className="size-full" />
                </span>
                <span className="flex-1 text-left"><b>Belum yakin?</b> Pesan Cetak Sampel dulu.</span>
                <ArrowRight aria-hidden="true" strokeWidth={1.8} className="size-5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:translate-x-[3px] motion-reduce:transition-none" />
            </Link>
        </section>
    )
}
