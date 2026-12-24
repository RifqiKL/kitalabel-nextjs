"use client";

import Image from "next/image";
import Link from "next/link";
import { Download } from "lucide-react";
import { useEffect, useRef } from "react";

const tiles: { src: string, place: string, size: string, rotate: string }[] = [
    {
        src: "/mulai/tile-1.png",
        place: "left-[11%] top-[24%] min-[761px]:max-[1000px]:left-[12%] min-[761px]:max-[1000px]:top-[10%]",
        size: "size-[clamp(72px,7vw,110px)] min-[761px]:max-[1000px]:size-[62px]",
        rotate: "-12deg",
    },
    {
        src: "/mulai/tile-2.png",
        place: "left-[26%] top-[79%] min-[761px]:max-[1000px]:left-[38%] min-[761px]:max-[1000px]:top-[7%]",
        size: "size-[clamp(112px,11vw,168px)] min-[761px]:max-[1000px]:size-[90px]",
        rotate: "8deg",
    },
    {
        src: "/mulai/tile-3.png",
        place: "left-[24%] top-[13%] min-[761px]:max-[1000px]:left-[67%] min-[761px]:max-[1000px]:top-[10%]",
        size: "size-[clamp(90px,9vw,140px)] min-[761px]:max-[1000px]:size-[76px]",
        rotate: "-12deg",
    },
    {
        src: "/mulai/tile-4.png",
        place: "left-[8%] top-[72%] min-[761px]:max-[1000px]:left-[89%] min-[761px]:max-[1000px]:top-[7%]",
        size: "size-[clamp(112px,11vw,168px)] min-[761px]:max-[1000px]:size-[90px]",
        rotate: "8deg",
    },
    {
        src: "/mulai/tile-5.png",
        place: "left-[90%] top-[20%] min-[761px]:max-[1000px]:left-[18%] min-[761px]:max-[1000px]:top-[91%]",
        size: "size-[clamp(90px,9vw,140px)] min-[761px]:max-[1000px]:size-[76px]",
        rotate: "-10deg",
    },
    {
        src: "/mulai/tile-6.png",
        place: "left-[84%] top-[65%] min-[761px]:max-[1000px]:left-[49%] min-[761px]:max-[1000px]:top-[94%]",
        size: "size-[clamp(72px,7vw,110px)] min-[761px]:max-[1000px]:size-[62px]",
        rotate: "8deg",
    },
    {
        src: "/mulai/tile-7.png",
        place: "left-[72%] top-[87%] min-[761px]:max-[1000px]:left-[81%] min-[761px]:max-[1000px]:top-[91%]",
        size: "size-[clamp(90px,9vw,140px)] min-[761px]:max-[1000px]:size-[76px]",
        rotate: "-6deg",
    },
];

export const MulaiLabel = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const photosRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const section = sectionRef.current;
        const photos = photosRef.current;
        if (!section || !photos) return;
        const nodes = [...photos.children] as HTMLElement[];
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            nodes.forEach((node) => {
                node.style.opacity = "1";
                node.style.setProperty("--px", "0px");
                node.style.setProperty("--py", "0px");
            });
            return;
        }

        let queued = false;
        let frame = 0;
        let current: number | null = null;
        let target = 0;
        const scatter = () => {
            queued = false;
            const rect = section.getBoundingClientRect();
            const view = window.innerHeight;
            if (rect.top > view || rect.bottom < 0) return;
            const distance = Math.max(0, Math.min(1, (view * 0.85 - rect.top) / (view * 0.35 + rect.height * 0.5)));
            const finishTop = view * 0.85 - (view * 0.35 + rect.height * 0.5);
            const remaining = document.documentElement.scrollHeight - view - window.scrollY;
            const raw = rect.top - remaining <= finishTop ? distance : 1;
            target = 1 - (1 - raw) ** 2;
            current = current === null ? target : current + (target - current) * 0.07;
            if (Math.abs(target - current) < 0.001) current = target;
            const progress = current;
            nodes.forEach((node) => {
                node.style.setProperty("--px", `${(rect.width / 2 - node.offsetLeft) * (1 - progress)}px`);
                node.style.setProperty("--py", `${(rect.height / 2 - node.offsetTop) * (1 - progress)}px`);
                node.style.opacity = String(Math.min(1, progress * 1.5));
            });
            if (current !== target) queue();
        };
        const queue = () => {
            if (queued) return;
            queued = true;
            frame = window.requestAnimationFrame(scatter);
        };
        const observer = new ResizeObserver(queue);
        observer.observe(section);
        queue();
        window.addEventListener("scroll", queue, { passive: true });
        window.addEventListener("resize", queue);
        return () => {
            window.cancelAnimationFrame(frame);
            observer.disconnect();
            window.removeEventListener("scroll", queue);
            window.removeEventListener("resize", queue);
        };
    }, []);

    return (
        <section
            ref={sectionRef}
            id="mulai-label"
            aria-labelledby="mulai-label-heading"
            className="relative mx-4 mb-4 mt-24 overflow-hidden rounded-[40px] px-8 py-32 text-center text-black sm:mx-6 max-[760px]:px-4 max-[760px]:py-24 bg-[radial-gradient(520px_at_50%_45%,rgba(255,255,255,0.26),transparent_62%),radial-gradient(720px_440px_at_12%_0%,rgb(255,180,77),transparent_70%),radial-gradient(680px_420px_at_94%_100%,rgb(227,108,0),transparent_70%),linear-gradient(160deg,rgb(255,154,31)_0%,rgb(255,138,0)_50%,rgb(242,122,0)_100%)]"
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.22)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.22)_1px,transparent_1px)] bg-size-[48px_48px] [mask-image:radial-gradient(62%_70%_at_50%_48%,transparent_22%,#000_92%)]"
            />
            <div ref={photosRef} aria-hidden="true" className="pointer-events-none max-[760px]:hidden">
                {tiles.map((tile) => (
                    <div
                        key={tile.src}
                        className={`absolute opacity-0 motion-reduce:opacity-100 ${tile.place} ${tile.size}`}
                        style={{ transform: "translate(calc(-50% + var(--px, 0px)), calc(-50% + var(--py, 0px)))" }}
                    >
                        <Image src={tile.src} loading="lazy" alt="" width={168} height={168} className="size-full object-contain" style={{ transform: `rotate(${tile.rotate})` }} />
                    </div>
                ))}
            </div>

            <div className="relative z-[2]">
                <span className="inline-flex h-8 items-center rounded-full bg-white px-3.5 text-[13px] font-semibold tracking-[0.02em] text-black">
                    Bikin <b className="mx-1">LABEL</b> Jadi <b className="ml-1">SIMPEL</b>
                </span>
                <h2 id="mulai-label-heading" className="mt-[18px] text-[clamp(38px,4.77vw,72px)] leading-[1.04] font-bold tracking-[-0.06em]">
                    Mulai label{" "}
                    <span className="mx-[0.06em] inline-block h-[0.89em] w-[0.89em] -rotate-[8deg] overflow-hidden rounded-lg bg-[#EDEDED] align-[-0.12em]">
                        <Image src="/mulai/chip.png" alt="" width={150} height={150} className="size-full object-contain" />
                    </span>
                    <br />
                    pertamamu hari ini.
                </h2>
                <p className="mx-auto mt-6 max-w-[512px] text-[17px] leading-[22.44px] tracking-[-0.34px] text-black/78 max-[760px]:text-[15px]">
                    Untuk botol, jar, pouch, dan kemasan lainnya. Dibuat presisi, siap saat kamu butuhkan.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-10">
                    <Link href="/#cek-harga" className="inline-flex h-12 items-center rounded-full bg-white px-6 text-sm font-semibold text-[#1013A8] transition-[background-color,box-shadow] hover:bg-[#F0F0FF] hover:shadow-[0_10px_22px_-10px_rgba(16,19,168,0.3)]">Cek Harga</Link>
                    <a href="https://staging.kitalabel.id/katalog-kitalabel.pdf" download="Katalog-Produk-KitaLabel.pdf" className="inline-flex h-12 items-center gap-2 rounded-full border border-white bg-[#A34800] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#853A00]">
                        <Download aria-hidden="true" className="size-[18px]" strokeWidth={1.8} />
                        Download Katalog
                    </a>
                </div>
            </div>
        </section>
    );
};
