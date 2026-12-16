'use client';

import { Button } from "@/components/ui/button";
import { useWindowResize } from "@/hooks/useWindowResize";
import { ChevronRightIcon, DownloadIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export const Hero = () => {
    const products: { title: string, image: string }[] = [
        { title: 'kemasan produk', image: '/hero/kemasan-produk.webp' },
        { title: 'botol minuman', image: '/hero/botol-minuman.webp' },
        { title: 'toples makanan', image: '/hero/toples-makanan.webp' },
        { title: 'parfum & skincare', image: '/hero/parfum.webp' },
        { title: 'essential oil', image: '/hero/essential-oil.webp' },
    ]

    const calcFull: { txt: string, price: string }[] = [
        { txt: 'Label minuman mulai dari', price: 'Rp525' },
        { txt: 'Label makanan & snack mulai dari', price: 'Rp581' },
        { txt: 'Label kosmetik & essential oil mulai dari', price: 'Rp453' },
        { txt: 'Label kemasan mulai dari', price: 'Rp628' },
    ]

    const calcSimple: { txt: string, price: string }[] = [
        { txt: 'Label minuman mulai dari', price: 'Rp525' },
        { txt: 'Label makanan mulai dari', price: 'Rp581' },
        { txt: 'Label kosmetik mulai dari', price: 'Rp453' },
        { txt: 'Label kemasan mulai dari', price: 'Rp628' },
    ]

    // insert brand images from public/brands folder
    const brands: { alt: string, image: string }[] = [
        { alt: 'alt', image: '/brands/alt.webp' },
        { alt: 'aroomatic', image: '/brands/aroomatic.webp' },
        { alt: 'atsiri', image: '/brands/atsiri.webp' },
        { alt: 'bigroot', image: '/brands/bigroot.webp' },
        { alt: 'catch', image: '/brands/catch.webp' },
        { alt: 'clenz-glow', image: '/brands/clenz-glow.webp' },
        { alt: 'cocco', image: '/brands/cocco.webp' },
        { alt: 'common-grounds', image: '/brands/common-grounds.webp' },
        { alt: 'esscentials', image: '/brands/esscentials.webp' },
        { alt: 'gococo', image: '/brands/gococo.webp' },
        { alt: 'hanvital', image: '/brands/hanvital.webp' },
        { alt: 'kin-ally', image: '/brands/kin-ally.webp' },
        { alt: 'klinbos', image: '/brands/klinbos.webp' },
        { alt: 'lyvia', image: '/brands/lyvia.webp' },
        { alt: 'maskit', image: '/brands/maskit.webp' },
        { alt: 'melpona', image: '/brands/melpona.webp' },
        { alt: 'mix-mix', image: '/brands/mix-mix.webp' },
        { alt: 'nata', image: '/brands/nata.webp' },
        { alt: 'raid-all', image: '/brands/raid-all.webp' },
        { alt: 'rivya', image: '/brands/rivya.webp' },
        { alt: 'rollover', image: '/brands/rollover.webp' },
        { alt: 'titikkoma', image: '/brands/titikkoma.webp' },
        { alt: 'ultra-sakti', image: '/brands/ultra-sakti.webp' },
        { alt: 'yummy-bites', image: '/brands/yummy-bites.webp' },
    ]

    const [currentProduct, setCurrentProduct] = useState(products[0]);
    const [currentCalc, setCurrentCalc] = useState(calcFull[0]);
    const brandsViewportRef = useRef<HTMLDivElement | null>(null);

    const { width } = useWindowResize();

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentProduct(products[Math.floor(Math.random() * products.length)]);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (width < 768) {
            setCurrentCalc(calcSimple[0]);
        } else {
            setCurrentCalc(calcFull[0]);
        }
    }, [width]);

    useEffect(() => {
        if (width < 768) {
        const interval = setInterval(() => {
                setCurrentCalc(calcSimple[Math.floor(Math.random() * calcSimple.length)]);
            }, 3000);
            return () => clearInterval(interval);
        } else {
            const interval = setInterval(() => {
                setCurrentCalc(calcFull[Math.floor(Math.random() * calcFull.length)]);
            }, 3000);
            return () => clearInterval(interval);
        }
    }, []);

    // Carousel motion
    useEffect(() => {
        const viewport = brandsViewportRef.current;
        if (!viewport || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        let frame = 0;
        let previousTime = 0;
        const move = (time: number) => {
            if (previousTime) {
                viewport.scrollLeft += (time - previousTime) * 0.035;
                const loopWidth = viewport.scrollWidth / 2;
                if (loopWidth > 0 && viewport.scrollLeft >= loopWidth) viewport.scrollLeft -= loopWidth;
            }
            previousTime = time;
            frame = window.requestAnimationFrame(move);
        };
        frame = window.requestAnimationFrame(move);
        return () => window.cancelAnimationFrame(frame);
    }, []);

    return (
        <section className="relative w-full pt-16 sm:pt-32">
            <div className="absolute top-40 left-70 z-10 size-72 bg-[#FF8A00] bg-radial-gradient(circle at center, #FF8A00, transparent 80%) rounded-full blur-3xl opacity-20" />
            <div className="relative z-20 container min-h-screen h-full mx-auto text-center px-4 py-2">
                <h1 className="text-[clamp(1.4rem,5vw,78px)] tracking-tighter leading-[1.1] font-semibold">
                    Bikin label jadi simpel
                    <br />
                    <div className="flex flex-row items-center justify-center gap-2">
                        <span>untuk</span>
                        <div className="sm:w-20 sm:h-20 w-16 h-16 p-1.5 mx-1 rounded-2xl bg-gray-100 border shadow-md overflow-hidden -rotate-10">
                            <Image src={currentProduct.image} alt={currentProduct.title} width={78} height={78} className="object-scale-down" />
                        </div>
                        <span className="transition-all duration-300 text-[#E07000]">{currentProduct.title}</span>
                    </div>
                </h1>

                <p className="text-base pt-4 sm:text-lg sm:pt-10 max-w-2xl mx-auto text-gray-800">Label custom kualitas industrial dari tim dengan pengalaman lebih dari 35 tahun di industri label. Harga langsung kelihatan, dan kami bantu pilih bahan yang pas.</p>

                <div className="pt-8 flex flex-row items-center justify-center gap-4 max-w-fit mx-auto">
                    <Button variant={"unstyled"} className="w-full text-sm font-semibold text-white bg-[#FF8A00] max-w-fit px-6 py-6 rounded-full hover:bg-[#E07000]">
                        Cek Harga
                    </Button>
                    <Button variant={"unstyled"} className="w-full max-w-fit px-6 py-6 rounded-full border border-gray-300">
                        <DownloadIcon className="size-4 mr-1" />
                        <p>Download Katalog</p>
                    </Button>
                </div>

                <div className="flex flex-row items-center justify-center mx-auto  pt-10">
                    <div className="px-4 text-sm group flex flex-row items-center justify-center rounded-full gap-2 bg-gray-100 hover:bg-amber-400/50 transition-all duration-300 cursor-pointer p-2">
                        <div className="bg-green-400 w-2 h-2 rounded-full animate-pulse" />
                        <p>{currentCalc.txt}</p>
                        <p className="font-semibold">{currentCalc.price}/pcs</p>
                        <div className="hidden sm:flex flex-row items-center justify-center gap-1">
                            <p> · </p>
                            <p>Lihat detail</p>
                        </div>
                        <ChevronRightIcon className="size-4 ml-1 group-hover:translate-x-1 transition-all duration-300" />
                    </div>
                </div>

                {/* Trusted by Indonesian brands */}
                <div
                    role="region"
                    aria-label="Dipercaya brand-brand Indonesia"
                    className="relative mt-6 sm:mt-14 flex w-full flex-col items-stretch gap-4 overflow-hidden border-y border-gray-100 bg-[linear-gradient(150deg,transparent_49.8%,#f3f4f6_50%,transparent_50.2%)] bg-[length:100px_100px] px-2 py-4 text-left sm:mt-20 sm:flex-row sm:items-center sm:gap-8 sm:px-5 sm:py-5"
                >
                    <p className="z-10 shrink-0 px-3 text-sm text-center text-gray-500 sm:w-[256px] sm:text-left sm:px-0 whitespace-nowrap">Dipercaya brand-brand Indonesia</p>
                    <div className="relative min-w-0 flex-1">
                        <div
                            ref={brandsViewportRef}
                            tabIndex={0}
                            role="group"
                            aria-label="Logo brand yang mempercayai KitaLabel"
                            className="min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >
                            <div className="flex w-max items-center">
                                {[0, 1].map((copy) => (
                                    <div key={copy} aria-hidden={copy === 1} className="flex w-max items-center gap-6 pr-6 sm:gap-8 sm:pr-8">
                                        {brands.map((brand) => (
                                            <div key={brand.alt} className="flex h-[58px] shrink-0 items-center justify-center">
                                                <Image src={brand.image} alt={copy === 0 ? brand.alt : ''} width={120} height={64} className="max-h-full max-w-full object-contain" />
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white to-transparent" />
                        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent" />
                    </div>
                </div>
            </div>
        </section>
    )
}
