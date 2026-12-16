"use client";

import { ArrowRight, Check, ChevronDown, ChevronRight, Droplet, Info, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";

type PackId = 'botolkecil' | 'botol' | 'botolbesar' | 'jar' | 'toples' | 'tube' | 'box' | 'pouch';
type MaterialApi = 'paper_white' | 'film_white' | 'film_silver' | 'film_trans';
type Qty = 1000 | 2000 | 3000 | 5000;

const WHATSAPP = 'https://api.whatsapp.com/send/?phone=628118588583&text=';
const QTYS: Qty[] = [1000, 2000, 3000, 5000];

// The choice is the packaging; the label size is our suggestion for it.
const packs: { id: PackId, name: string, short: string, use: string, w: number, h: number, slug: string }[] = [
    { id: 'botolkecil', name: 'Botol kecil', short: 'botol kecil', use: 'Roll-on, dropper, essential oil', w: 40, h: 60, slug: 'label-minuman' },
    { id: 'botol', name: 'Botol sedang', short: 'botol sedang', use: 'Minuman, sirup, skincare', w: 60, h: 90, slug: 'label-minuman' },
    { id: 'botolbesar', name: 'Botol besar', short: 'botol besar', use: 'Sabun cair, minyak goreng, jerigen kecil', w: 80, h: 120, slug: 'label-minuman' },
    { id: 'jar', name: 'Jar kecil', short: 'jar kecil', use: 'Balm, lilin, scrub', w: 50, h: 50, slug: 'label-kosmetik' },
    { id: 'toples', name: 'Toples', short: 'toples', use: 'Snack, kue kering, madu', w: 80, h: 50, slug: 'label-makanan' },
    { id: 'tube', name: 'Tube', short: 'tube', use: 'Salep, krim, pasta', w: 40, h: 100, slug: 'label-kosmetik' },
    { id: 'box', name: 'Box atau dus', short: 'box atau dus', use: 'Dus produk dan hampers', w: 100, h: 60, slug: 'label-kemasan' },
    { id: 'pouch', name: 'Pouch', short: 'pouch', use: 'Standing pouch dan sachet besar', w: 80, h: 100, slug: 'label-kemasan' },
];

// Real totals (IDR) from the kitalabel.com calculator, captured 2026-12-10: sheet, 1 design, films with glossy lamination.
// A missing quantity means the calculator asks the customer to contact sales.
const prices: Record<PackId, Record<MaterialApi, Partial<Record<Qty, number>>>> = {
    botolkecil: { paper_white: { 1000: 1545000, 2000: 1732000, 3000: 1902000, 5000: 2255000 }, film_white: { 1000: 1000000, 2000: 1188000, 3000: 1398000, 5000: 1810000 }, film_silver: { 1000: 1058000, 2000: 1304000, 3000: 1560000, 5000: 2060000 }, film_trans: { 1000: 1027000, 2000: 1262000, 3000: 1506000, 5000: 1985000 } },
    botol: { paper_white: { 1000: 1729000, 2000: 2106000, 3000: 2481000, 5000: 3250000 }, film_white: { 1000: 1143000, 2000: 1520000, 3000: 1884000, 5000: 2625000 }, film_silver: { 1000: 1263000, 2000: 1736000, 3000: 2196000, 5000: 3125000 }, film_trans: { 1000: 1222000, 2000: 1674000, 3000: 2112000, 5000: 3000000 } },
    botolbesar: { paper_white: { 1000: 2080000, 2000: 2812000, 3000: 3555000 }, film_white: { 1000: 1387000, 2000: 2010000, 3000: 2634000, 5000: 3875000 }, film_silver: { 1000: 1586000, 2000: 2382000, 3000: 3177000, 5000: 4765000 }, film_trans: { 1000: 1524000, 2000: 2278000, 3000: 3033000, 5000: 4540000 } },
    jar: { paper_white: { 1000: 1552000, 2000: 1750000, 3000: 1947000, 5000: 2345000 }, film_white: { 1000: 1000000, 2000: 1144000, 3000: 1335000, 5000: 1715000 }, film_silver: { 1000: 1039000, 2000: 1262000, 3000: 1497000, 5000: 1975000 }, film_trans: { 1000: 1008000, 2000: 1220000, 3000: 1446000, 5000: 1900000 } },
    toples: { paper_white: { 1000: 1656000, 2000: 1956000, 3000: 2262000, 5000: 2865000 }, film_white: { 1000: 1065000, 2000: 1352000, 3000: 1641000, 5000: 2205000 }, film_silver: { 1000: 1163000, 2000: 1524000, 3000: 1884000, 5000: 2595000 }, film_trans: { 1000: 1126000, 2000: 1470000, 3000: 1815000, 5000: 2490000 } },
    tube: { paper_white: { 1000: 1642000, 2000: 1920000, 3000: 2193000, 5000: 2740000 }, film_white: { 1000: 1068000, 2000: 1362000, 3000: 1653000, 5000: 2235000 }, film_silver: { 1000: 1167000, 2000: 1534000, 3000: 1899000, 5000: 2630000 }, film_trans: { 1000: 1130000, 2000: 1480000, 3000: 1827000, 5000: 2525000 } },
    box: { paper_white: { 1000: 1765000, 2000: 2154000, 3000: 2544000, 5000: 3335000 }, film_white: { 1000: 1213000, 2000: 1648000, 3000: 2085000, 5000: 2970000 }, film_silver: { 1000: 1347000, 2000: 1892000, 3000: 2436000, 5000: 3545000 }, film_trans: { 1000: 1301000, 2000: 1820000, 3000: 2340000, 5000: 3390000 } },
    pouch: { paper_white: { 1000: 1886000, 2000: 2396000, 3000: 2904000, 5000: 3935000 }, film_white: { 1000: 1358000, 2000: 1938000, 3000: 2532000, 5000: 3690000 }, film_silver: { 1000: 1528000, 2000: 2254000, 3000: 2991000, 5000: 4440000 }, film_trans: { 1000: 1473000, 2000: 2164000, 3000: 2868000, 5000: 4245000 } },
};

// Water resistance as confirmed by the team: films yes, Paper White no.
// swatchAt/swatchZoom frame the material texture inside the small round swatch.
const materials: { name: string, slug: string, api: MaterialApi, photo: string, photoPos: string, swatch: string, swatchAt: string, swatchZoom: number, water: boolean, use: string, tags: string[] }[] = [
    { name: 'Film White', slug: 'film-white', api: 'film_white', photo: '/hasil-cetak/row2/label-minuman.webp', photoPos: '50% 42%', swatch: '/cek-harga/swatch-film-white.webp', swatchAt: '5% 24.4%', swatchZoom: 2, water: true, use: 'Botol dan jar yang masuk kulkas', tags: ['Tahan air', 'Tahan minyak'] },
    { name: 'Film Transparan', slug: 'film-transparan', api: 'film_trans', photo: '/cek-harga/film-transparan.webp', photoPos: '50% 50%', swatch: '/cek-harga/swatch-film-transparan.webp', swatchAt: '5% 26.6%', swatchZoom: 2, water: true, use: 'Saat isi produk harus terlihat', tags: ['Tahan air', 'Bening'] },
    { name: 'Film Silver', slug: 'film-silver', api: 'film_silver', photo: '/hasil-cetak/row1/label-kaleng.webp', photoPos: '50% 30%', swatch: '/cek-harga/swatch-film-silver.webp', swatchAt: '6.3% 29.1%', swatchZoom: 2, water: true, use: 'Kosmetik yang mau menonjol di rak', tags: ['Tahan air', 'Metalik'] },
    { name: 'Paper White', slug: 'paper-white', api: 'paper_white', photo: '/cek-harga/paper-white.webp', photoPos: '50% 50%', swatch: '/cek-harga/swatch-paper-white.webp', swatchAt: '5.3% 25%', swatchZoom: 2, water: false, use: 'Kemasan yang selalu kering', tags: ['Tidak tahan air', 'Matte'] },
];

const specialMaterials = [
    { name: 'Synthetic Paper', slug: 'synthetic-paper', image: '/cek-harga/swatch-synthetic-paper.webp', use: 'Anti sobek untuk kemasan yang sering dipegang' },
    { name: 'Pearlized', slug: 'pearlized', image: '/cek-harga/swatch-pearlized.webp', use: 'Kilau mutiara halus untuk edisi premium' },
];

const otherProducts = [
    { label: 'Standing Pouch', href: '/produk/standing-pouch' },
    { label: 'Mesin labelling', href: '/produk/mesin-labelling' },
    { label: 'Coba cetak sampel', href: '/produk/cetak-sampel' },
    { label: 'Produkmu lebih dari 1 varian? Lihat paket label', href: '/produk/paket-label' },
];

// One drawing per packaging: f = body, w = cap/lid, l = label lines.
const packIcons: Record<PackId, { kind: 'f' | 'w' | 'l', d: string }[]> = {
    botolkecil: [{ kind: 'f', d: 'M10 6h4v2.5l1.5 2V20a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-9.500l1.500-2z' }, { kind: 'w', d: 'M10.500 3h3v3h-3z' }],
    botol: [{ kind: 'f', d: 'M10 5h4v3c0 1.200 3 2.200 3 5.500V20a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-6.500C7 10.200 10 9.200 10 8z' }, { kind: 'w', d: 'M9.500 2h5v3h-5z' }, { kind: 'l', d: 'M7 15h10' }],
    botolbesar: [{ kind: 'f', d: 'M9 5h6v2.500c0 1 4 2 4 5.500v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7c0-3.500 4-4.500 4-5.500z' }, { kind: 'w', d: 'M8.500 2h7v3h-7z' }, { kind: 'l', d: 'M5 14h14M5 18h14' }],
    jar: [{ kind: 'f', d: 'M6 9h12v9a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z' }, { kind: 'w', d: 'M5 5h14v4H5z' }],
    toples: [{ kind: 'f', d: 'M6 6.500h12V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z' }, { kind: 'w', d: 'M7 3h10v3.500H7z' }, { kind: 'l', d: 'M6 12h12' }],
    tube: [{ kind: 'f', d: 'M7 7h10l-1 12H8z' }, { kind: 'w', d: 'M9 3h6v4H9z' }, { kind: 'w', d: 'M8 19h8v2.500H8z' }],
    box: [{ kind: 'f', d: 'm12 3 8 4v10l-8 4-8-4V7z' }, { kind: 'l', d: 'm4 7 8 4 8-4M12 11v10' }],
    pouch: [{ kind: 'f', d: 'M6 3h12l1 16.500a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z' }, { kind: 'l', d: 'M5.500 7h13M5 17.500c4 2 10 2 14 0' }],
};
const packPathClass = { f: 'fill-[#FFA133]', w: 'fill-[#FFE8CC] stroke-[#FFA133]', l: 'stroke-white [stroke-width:1.75]' };

// Seeded so server and client render the same water drops.
const drops = (k: number) => Array.from({ length: 44 }, (_, i) => {
    const r = (m: number) => { const v = Math.sin((i + 1 + k * 50) * m) * 43758.5453; return v - Math.floor(v); };
    const w = 3 + r(3.1) * r(5.7) * 15;
    return { left: `${(r(12.9) * 96).toFixed(1)}%`, top: `${(r(78.2) * 94).toFixed(1)}%`, width: `${w.toFixed(1)}px`, height: `${(w * 1.18).toFixed(1)}px` };
});
const materialDrops = materials.map((_, k) => drops(k));

const dropStyle: React.CSSProperties = {
    borderRadius: '50% / 42% 42% 58% 58%',
    background: 'radial-gradient(circle at 35% 28%, #fff 0, #fff 12%, rgba(255,255,255,.4) 30%, rgba(255,255,255,.1) 62%, rgba(0,0,0,.16))',
    boxShadow: '0 2px 3px rgba(0,0,0,.2), inset 0 -1px 2px rgba(255,255,255,.7)',
};
const soakStyle: React.CSSProperties = {
    background: 'radial-gradient(40% 30% at 30% 78%, rgba(112,90,52,.5), transparent 72%), radial-gradient(48% 34% at 74% 90%, rgba(112,90,52,.55), transparent 72%), repeating-linear-gradient(97deg, transparent 0, transparent 22px, rgba(80,60,30,.14) 25px, rgba(255,255,255,.4) 29px, transparent 33px, transparent 52px)',
};
const rulerStyle: React.CSSProperties = {
    background: 'repeating-linear-gradient(90deg, #CACBCC 0 1px, transparent 1px 8px) bottom / 100% 6px no-repeat, repeating-linear-gradient(90deg, #62666D 0 1px, transparent 1px 40px) bottom / 100% 12px no-repeat',
    maskImage: 'linear-gradient(90deg, #000 55%, transparent)',
};

const formatNumber = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const idr = (n: number) => `Rp${formatNumber(n)}`;

const PackIcon = ({ id, small, active }: { id: PackId, small?: boolean, active?: boolean }) => (
    <i aria-hidden="true" className={`grid shrink-0 place-items-center rounded-lg text-[#FFA133] ${small ? "size-7" : "size-8"} ${active ? "bg-white" : "bg-[#F6F6F6]"}`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={small ? "size-5" : "size-[22px]"}>
            {packIcons[id].map((path, i) => <path key={i} d={path.d} className={packPathClass[path.kind]} />)}
        </svg>
    </i>
);

export const CekHarga = () => {
    const [packId, setPackId] = useState<PackId>('botol');
    const [qty, setQty] = useState<Qty>(1000);
    const [ddOpen, setDdOpen] = useState(false);
    const [ddUp, setDdUp] = useState(false);
    const [wet, setWet] = useState<boolean[]>(() => materials.map(() => false));
    const [railNav, setRailNav] = useState({ prev: false, next: false });

    const ddRef = useRef<HTMLDivElement | null>(null);
    const ddBtnRef = useRef<HTMLButtonElement | null>(null);
    const ddOptRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const railRef = useRef<HTMLDivElement | null>(null);

    const pack = packs.find((p) => p.id === packId)!;
    const totals = materials.map((m) => prices[packId][m.api][qty] ?? 0);
    const lowest = Math.min(...totals.filter(Boolean));

    const openDropdown = (open: boolean) => {
        if (open && ddBtnRef.current) {
            const rect = ddBtnRef.current.getBoundingClientRect();
            setDdUp(rect.bottom + 440 > window.innerHeight && rect.top > 440);
        }
        setDdOpen(open);
        if (open) requestAnimationFrame(() => ddOptRefs.current[packs.findIndex((p) => p.id === packId)]?.focus());
    };

    const pickPack = (id: PackId) => {
        setPackId(id);
        setDdOpen(false);
        ddBtnRef.current?.focus();
    };

    const handleListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        const opts = ddOptRefs.current;
        const current = opts.indexOf(document.activeElement as HTMLButtonElement);
        const go = (i: number) => { e.preventDefault(); opts[(i + opts.length) % opts.length]?.focus(); };
        if (e.key === 'ArrowDown') go(current + 1);
        else if (e.key === 'ArrowUp') go(current - 1);
        else if (e.key === 'Home') go(0);
        else if (e.key === 'End') go(opts.length - 1);
        else if (e.key === 'Escape') { e.preventDefault(); setDdOpen(false); ddBtnRef.current?.focus(); }
        else if (e.key === 'Tab') setDdOpen(false);
    };

    useEffect(() => {
        if (!ddOpen) return;
        const close = (e: MouseEvent) => { if (!ddRef.current?.contains(e.target as Node)) setDdOpen(false); };
        document.addEventListener('click', close);
        return () => document.removeEventListener('click', close);
    }, [ddOpen]);

    // Desktop rail: prev/next buttons and mouse drag to scroll
    useEffect(() => {
        const vp = railRef.current;
        if (!vp) return;

        const update = () => {
            const max = vp.scrollWidth - vp.clientWidth - 2;
            setRailNav({ prev: vp.scrollLeft > 2, next: vp.scrollLeft < max });
        };

        const controller = new AbortController();
        const { signal } = controller;
        let down = false, startX = 0, startLeft = 0, moved = false;

        vp.addEventListener('scroll', update, { passive: true, signal });
        window.addEventListener('resize', update, { signal });
        vp.addEventListener('pointerdown', (e) => {
            if (e.pointerType !== 'mouse' || vp.scrollWidth <= vp.clientWidth) return;
            down = true; moved = false; startX = e.clientX; startLeft = vp.scrollLeft;
        }, { signal });
        window.addEventListener('pointermove', (e) => {
            if (!down) return;
            const dx = e.clientX - startX;
            if (Math.abs(dx) > 4) { moved = true; vp.classList.add('cursor-grabbing', 'snap-none'); }
            vp.scrollLeft = startLeft - dx;
        }, { signal });
        window.addEventListener('pointerup', () => {
            if (!down) return;
            down = false;
            vp.classList.remove('cursor-grabbing', 'snap-none');
            update();
        }, { signal });
        vp.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, { capture: true, signal });

        update();
        return () => controller.abort();
    }, []);

    const scrollRail = (dir: 1 | -1) => {
        const vp = railRef.current;
        if (vp) vp.scrollBy({ left: dir * Math.max(300, vp.clientWidth * 0.8), behavior: 'smooth' });
    };

    const railBtnClass = (visible: boolean) => `absolute top-[calc(12.5cqw-24.5px)] z-[3] hidden size-10 place-items-center rounded-full bg-white/92 shadow-[0_2px_10px_rgba(10,10,10,0.15)] transition-[opacity,transform,box-shadow] duration-250 hover:scale-[1.08] hover:shadow-[0_6px_18px_rgba(10,10,10,0.2)] active:scale-[0.94] min-[1101px]:grid ${visible ? "" : "pointer-events-none scale-80 opacity-0"}`;

    return (
        <section id="cek-harga" className="mx-auto w-full max-w-[1280px] scroll-mt-4 px-5 pt-16 pb-24 sm:scroll-mt-0 sm:px-8 sm:pt-24">
            {/* Header */}
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                <div>
                    <span className="inline-flex h-6 items-center rounded-full bg-[#FFE8CC] px-3 text-[13px] font-medium text-[#8F4C00]">Cek harga</span>
                    <h2 className="mt-3.5 text-[clamp(30px,3vw,44px)] font-bold leading-[1.12] tracking-[-1.2px] text-black">Cek harga label untuk kemasanmu.</h2>
                    <p className="max-w-[560px] pt-1 text-base leading-6 text-[#62666D]">Pilih kemasan dan jumlah, lalu bandingkan bahannya: tampilan, ketahanan, dan harga.</p>
                </div>
                <a
                    href={`${WHATSAPP}${encodeURIComponent('Halo tim KitaLabel, saya mau tanya soal pilihan bahan label.')}`}
                    target="_blank"
                    rel="noopener"
                    className="mb-1 inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full border border-[#CACBCC] px-3 text-[13px] tracking-[-0.26px] transition-colors hover:border-[#FF8A00] hover:bg-[#FFE8CC]"
                >
                    Tanya tim soal bahan
                </a>
            </div>

            {/* Filter */}
            <div className="mt-6 flex flex-col items-stretch gap-2.5 rounded-[20px] border border-[#EDEDED] bg-[#F9F9FB] p-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 sm:gap-y-3 sm:p-4">
                <div role="group" aria-label="Kemasan" className="flex min-w-0 items-center gap-3">
                    <span id="cek-harga-pack-label" className="w-16 shrink-0 text-[13px] font-semibold text-[#62666D] sm:w-auto">Kemasan</span>
                    <div ref={ddRef} className="relative max-w-full flex-1 sm:w-[260px] sm:flex-none">
                        <button
                            ref={ddBtnRef}
                            type="button"
                            aria-haspopup="true"
                            aria-expanded={ddOpen}
                            aria-controls="cek-harga-pack-list"
                            aria-labelledby="cek-harga-pack-label cek-harga-pack-value"
                            onClick={() => openDropdown(!ddOpen)}
                            onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openDropdown(true); } }}
                            className={`flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-1.5 text-left text-[13px] font-medium text-[#333333] transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black ${ddOpen ? "border-[#E07000] shadow-[0_0_0_3px_rgba(255,138,0,0.22)]" : "border-[#EDEDED] hover:border-[#CACBCC]"}`}
                        >
                            <span id="cek-harga-pack-value" className="flex min-w-0 flex-1 items-center gap-2.5">
                                <PackIcon id={packId} small />
                                <span className="truncate">{pack.name}</span>
                            </span>
                            <ChevronDown aria-hidden="true" className={`size-[18px] shrink-0 transition-transform duration-200 motion-reduce:transition-none ${ddOpen ? "rotate-180" : ""}`} />
                        </button>
                        <div
                            id="cek-harga-pack-list"
                            role="radiogroup"
                            aria-labelledby="cek-harga-pack-label"
                            hidden={!ddOpen}
                            onKeyDown={handleListKeyDown}
                            className={`absolute right-0 z-30 max-h-[min(420px,70vh)] w-[min(300px,calc(100vw-48px))] space-y-0.5 overflow-y-auto rounded-[14px] border border-[#EDEDED] bg-white p-1.5 shadow-[0_22px_40px_-18px_rgba(0,6,26,0.32)] sm:right-auto sm:left-0 sm:w-[max(100%,300px)] ${ddUp ? "bottom-[calc(100%+6px)]" : "top-[calc(100%+6px)]"}`}
                        >
                            {packs.map((p, i) => {
                                const checked = p.id === packId;
                                return (
                                    <button
                                        key={p.id}
                                        ref={(el) => { ddOptRefs.current[i] = el; }}
                                        type="button"
                                        role="radio"
                                        tabIndex={-1}
                                        aria-checked={checked}
                                        onClick={() => pickPack(p.id)}
                                        className={`flex min-h-11 w-full items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left text-[13px] leading-[18px] text-black hover:bg-[#F6F6F6] focus-visible:bg-[#F6F6F6] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#BA4C00] ${checked ? "bg-[#FFF4E6] shadow-[inset_0_0_0_1px_#FF8A00]" : ""}`}
                                    >
                                        <PackIcon id={p.id} active={checked} />
                                        <span className="flex min-w-0 flex-1 flex-col">
                                            <b className="font-semibold">{p.name}</b>
                                            <small className="text-xs leading-4 text-[#62666D]">{p.use}</small>
                                        </span>
                                        <Check aria-hidden="true" strokeWidth={2.5} className={`size-4 shrink-0 text-[#8F4C00] ${checked ? "visible" : "invisible"}`} />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div role="group" aria-label="Jumlah cetak" className="flex min-w-0 items-center gap-3">
                    <span className="w-16 shrink-0 text-[13px] font-semibold text-[#62666D] sm:w-auto">Jumlah</span>
                    <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {QTYS.map((q) => (
                            <button
                                key={q}
                                type="button"
                                aria-pressed={q === qty}
                                onClick={() => setQty(q)}
                                className={`min-h-11 shrink-0 rounded-full border px-4 text-[13px] font-medium transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black ${q === qty ? "border-[#FF8A00] bg-[#FFF4E6] text-black shadow-[inset_0_0_0_1.5px_#FF8A00]" : "border-[#EDEDED] bg-white text-[#333333] hover:border-[#CACBCC]"}`}
                            >
                                {formatNumber(q)} pcs
                            </button>
                        ))}
                    </div>
                </div>

                {/* Suggested label size */}
                <div className="relative mt-1 flex flex-wrap sm:basis-full items-center gap-x-5 gap-y-3.5 border-t border-[#EDEDED] pt-4 pb-[26px]">
                    <div className="min-w-[240px] flex-1">
                        <p className="text-lg font-semibold leading-7 text-black md:text-xl md:leading-[30px]">
                            Untuk <b>{pack.short}</b>, mulai dari label <mark className="whitespace-nowrap rounded-lg bg-[#FFE8CC] px-2 text-black">{pack.w} × {pack.h} mm</mark>
                        </p>
                        <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] leading-[19px] text-[#333333]">
                            <span className="inline-flex min-h-6 items-center gap-1.5 rounded-full bg-[#FFF1C7] px-2.5 text-xs font-semibold leading-4 text-black">
                                <Info aria-hidden="true" className="size-3.5 shrink-0 text-[#8F4C00]" />
                                Perkiraan awal
                            </span>
                            <span>Ukur dulu kemasanmu sebelum memesan. Harga di bawah dihitung dengan ukuran ini.</span>
                        </p>
                    </div>
                    <Link
                        href={`/produk/${pack.slug}#calc`}
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#CACBCC] bg-white px-[18px] text-sm font-semibold text-black transition-colors hover:border-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0012FF] md:ml-auto md:w-auto"
                    >
                        <span>Atur ukuran sendiri</span>
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                    <i aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-3" style={rulerStyle} />
                </div>
            </div>

            {/* Material cards */}
            <div className="@container relative mt-4">
                <div
                    ref={railRef}
                    className="grid auto-rows-fr grid-cols-2 gap-3 min-[1101px]:-my-1 min-[1101px]:flex min-[1101px]:cursor-grab min-[1101px]:snap-x min-[1101px]:snap-mandatory min-[1101px]:overflow-x-auto min-[1101px]:py-1 min-[1101px]:[scrollbar-width:none] min-[1101px]:[&::-webkit-scrollbar]:hidden"
                >
                    {materials.map((m, k) => {
                        const total = totals[k];
                        const isWet = wet[k];
                        const slug = !m.water && packId.startsWith('botol') ? 'label-kemasan' : pack.slug;
                        const href = total
                            ? `/produk/${slug}?material=${m.api}&finishing=gloss&w=${pack.w}&h=${pack.h}&qty=${qty}#calc`
                            : `${WHATSAPP}${encodeURIComponent(`Halo tim KitaLabel, saya mau tanya harga label ${m.name}, ukuran ${pack.w} x ${pack.h} mm, ${formatNumber(qty)} pcs.`)}`;
                        return (
                            <article
                                key={m.api}
                                className="group flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-[#EDEDED] bg-white transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(.2,.7,.2,1)] hover:-translate-y-[3px] hover:border-[#CACBCC] hover:shadow-[0_20px_30px_-24px_rgba(0,6,26,0.28)] motion-reduce:transition-none min-[1101px]:shrink-0 min-[1101px]:grow-0 min-[1101px]:basis-[calc(25%-9px)] min-[1101px]:snap-start"
                            >
                                <div className="relative isolate aspect-square overflow-hidden bg-[#F2F3F5]">
                                    <Image
                                        src={m.photo}
                                        alt="Contoh produk berlabel"
                                        fill
                                        sizes="(min-width: 1101px) 300px, 50vw"
                                        draggable={false}
                                        style={{ objectPosition: m.photoPos }}
                                        className="object-cover transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-105 motion-reduce:transition-none"
                                    />
                                    <span
                                        className={`absolute z-[1] overflow-hidden bg-white transition-all duration-450 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none ${isWet ? "bottom-0 left-0 size-full rounded-none border-0" : "bottom-2 left-2 size-11 rounded-full border-2 border-white shadow-[0_8px_18px_-8px_rgba(0,6,26,0.55)] sm:size-[52px]"}`}
                                    >
                                        <Image
                                            src={m.swatch}
                                            alt={`Tekstur bahan ${m.name}`}
                                            fill
                                            sizes="(min-width: 1101px) 300px, 50vw"
                                            draggable={false}
                                            style={{ transformOrigin: m.swatchAt, transform: isWet ? 'none' : `scale(${m.swatchZoom})` }}
                                            className="object-cover transition-transform duration-450 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none"
                                        />
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        style={m.water ? undefined : soakStyle}
                                        className={`pointer-events-none absolute inset-0 z-[2] transition-opacity duration-450 motion-reduce:transition-none ${isWet ? "opacity-100" : "opacity-0"}`}
                                    >
                                        {materialDrops[k].map((drop, i) => <i key={i} className="absolute scale-75" style={{ ...dropStyle, ...drop }} />)}
                                    </span>
                                    {total > 0 && total === lowest && !isWet && (
                                        <span className="absolute top-2 right-2 z-[3] rounded-full bg-[#0F6E3A] px-2.5 py-[3px] text-[11px] font-semibold leading-4 text-white">Termurah</span>
                                    )}
                                    {isWet && (
                                        <span className={`absolute top-2 left-2 z-[3] flex items-center gap-[5px] rounded-full px-2 py-[3px] text-[11px] font-semibold leading-4 ${m.water ? "bg-[#DDF1E4] text-[#0F4D24]" : "bg-[#FFE1E7] text-[#7A1228]"}`}>
                                            {m.water ? <Check aria-hidden="true" className="size-3" /> : <X aria-hidden="true" className="size-3" />}
                                            {m.water ? 'Tahan air' : 'Menyerap air'}
                                        </span>
                                    )}
                                    <button
                                        type="button"
                                        aria-pressed={isWet}
                                        onClick={() => setWet((prev) => prev.map((v, i) => (i === k ? !v : v)))}
                                        className={`absolute right-2 bottom-2 z-[3] flex size-9 items-center justify-center rounded-full text-[#0012FF] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black motion-reduce:transition-none ${isWet ? "bg-[#FFF4E6] shadow-[inset_0_0_0_1.5px_#FF8A00]" : "bg-white shadow-[0_8px_18px_-10px_rgba(0,6,26,0.45)]"}`}
                                    >
                                        <Droplet aria-hidden="true" className="size-[18px] fill-[#CCCFFF]" />
                                        <span className="sr-only">Lihat saat basah</span>
                                    </button>
                                </div>

                                <div className="flex flex-1 flex-col p-3">
                                    <h3 className="text-[15px] font-bold leading-5 tracking-[-0.2px]">
                                        <Link href={`/material/${m.slug}`} className="underline decoration-[#CACBCC] underline-offset-3 hover:decoration-[#FF8A00]">{m.name}</Link>
                                    </h3>
                                    <p className="mt-0.5 text-xs leading-[18px] text-[#333333]">{m.use}</p>
                                    <ul className="mt-2 flex flex-wrap gap-1">
                                        {m.tags.map((tag, i) => (
                                            <li key={tag} className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-4 ${!m.water && i === 0 ? "bg-[#FFE1E7] text-[#7A1228]" : "bg-[#F2F3F5] text-[#333333]"}`}>
                                                {i === 0 && (m.water ? <Droplet aria-hidden="true" className="size-[11px]" /> : <X aria-hidden="true" className="size-[11px]" />)}
                                                {tag}
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="mt-auto min-h-[54px] pt-2.5">
                                        {total ? (
                                            <>
                                                <b className="block h-7 text-lg font-bold leading-7 tracking-[-0.4px] text-black tabular-nums">
                                                    {idr(total / qty)} <span className="text-xs font-medium tracking-normal text-[#62666D]">/pcs</span>
                                                </b>
                                                <small className="block text-xs leading-4 text-[#62666D] tabular-nums max-[360px]:whitespace-nowrap max-[360px]:text-[11px] max-[360px]:tracking-[-0.2px]">Total {idr(total)}</small>
                                            </>
                                        ) : (
                                            <>
                                                <b className="block h-7 text-sm font-bold leading-7 text-black">Harga lewat tim</b>
                                                <small className="block text-xs leading-4 text-[#62666D]">Belum ada di kalkulator</small>
                                            </>
                                        )}
                                    </div>
                                    <a
                                        href={href}
                                        {...(total ? {} : { target: "_blank", rel: "noopener" })}
                                        aria-label={`${total ? 'Pilih bahan' : 'Tanya harga bahan'} ${m.name}`}
                                        className={`mt-2 inline-flex h-11 items-center justify-center self-stretch whitespace-nowrap rounded-full px-2 text-xs font-semibold text-black transition-[transform,box-shadow,background-color] duration-200 ease-[cubic-bezier(.2,.7,.2,1)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] ${total ? "bg-[#FF8A00] hover:bg-[#E67C00] hover:shadow-[0_8px_20px_-6px_rgba(255,138,0,0.55)]" : "bg-white shadow-[inset_0_0_0_1px_#CACBCC] hover:shadow-[inset_0_0_0_1px_#000]"}`}
                                    >
                                        {total ? 'Pilih bahan ini' : 'Tanya harga'}
                                    </a>
                                </div>
                            </article>
                        );
                    })}
                </div>
                <button type="button" aria-label="Bahan sebelumnya" onClick={() => scrollRail(-1)} className={`-left-4 ${railBtnClass(railNav.prev)}`}>
                    <ChevronRight aria-hidden="true" className="size-5 rotate-180" />
                </button>
                <button type="button" aria-label="Bahan berikutnya" onClick={() => scrollRail(1)} className={`-right-4 ${railBtnClass(railNav.next)}`}>
                    <ChevronRight aria-hidden="true" className="size-5" />
                </button>
            </div>

            {/* Special materials */}
            <div className="mt-4 flex flex-col items-stretch gap-x-6 gap-y-2 rounded-[20px] border border-[#EDEDED] bg-[#F9F9FB] px-3 py-3.5 sm:px-5 sm:py-4 min-[901px]:flex-row min-[901px]:items-center">
                <p className="flex shrink-0 flex-row items-baseline gap-2 text-sm leading-5 min-[901px]:flex-col min-[901px]:items-start min-[901px]:gap-0">
                    <b className="font-semibold text-black">Butuh bahan khusus?</b>
                    <span className="text-xs leading-[18px] text-[#62666D]">Harga lewat tim</span>
                </p>
                <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                    {specialMaterials.map((m) => (
                        <Link
                            key={m.slug}
                            href={`/material/${m.slug}`}
                            className="flex min-h-14 items-center gap-3 rounded-2xl border border-[#EDEDED] bg-white py-2 pr-3 pl-2 transition-[border-color,transform] duration-200 ease-[cubic-bezier(.2,.7,.2,1)] hover:-translate-y-0.5 hover:border-[#CACBCC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0012FF] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                        >
                            <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-[#F6F6F6]">
                                <Image src={m.image} alt="" fill sizes="40px" className="object-cover" />
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col text-sm leading-5">
                                <b className="font-semibold text-black">{m.name}</b>
                                <small className="text-xs leading-[18px] text-[#62666D]">{m.use}</small>
                            </span>
                            <ArrowRight aria-hidden="true" className="size-[18px] shrink-0 text-[#333333]" />
                        </Link>
                    ))}
                </div>
            </div>

            {/* Other products */}
            <p className="mt-6 flex flex-wrap items-center justify-center gap-2.5 px-4">
                <span className="text-[13px] font-semibold text-[#62666D]">Butuh yang lain?</span>
                {otherProducts.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className="inline-flex min-h-8 items-center rounded-full border border-[#CACBCC] px-3 py-1.5 text-center text-[13px] leading-[18px] tracking-[-0.26px] transition-colors hover:border-[#FF8A00] hover:bg-[#FFE8CC]"
                    >
                        {item.label}
                    </Link>
                ))}
            </p>

            <p className="sr-only" aria-live="polite">
                Harga diperbarui untuk perkiraan label {pack.w} × {pack.h} mm, {formatNumber(qty)} pcs.
            </p>
        </section>
    )
}
