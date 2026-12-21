import Image from "next/image";
import { ArrowRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

// The icon files only carry class names (f, w, k, l, s). Loaded through next/image they
// are a separate document, so those classes never get a fill and the drawing stays invisible.
const f: CSSProperties = { fill: "#FFA133", stroke: "#FFA133" };
const w: CSSProperties = { fill: "#FFE8CC", stroke: "#FFA133" };
const s: CSSProperties = { fill: "none", stroke: "#FFA133", strokeWidth: 2.2 };
const k: CSSProperties = { fill: "#FFFFFF", stroke: "none" };
const l: CSSProperties = { fill: "none", stroke: "#FFFFFF", strokeWidth: 1.75 };

const Glyph = ({ children }: { children: ReactNode }) => (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="block size-full">
        {children}
    </svg>
);

const icons: (() => ReactNode)[] = [
    () => <Glyph><path style={w} d="M3 12.5l9 5 9-5v3.5l-9 5-9-5z" /><path style={f} d="m12 3 9 5-9 5-9-5z" /></Glyph>,
    () => <Glyph><path style={w} d="M5 4h11.5v3.5H5z" /><rect style={f} x="3" y="6.5" width="18" height="14" rx="3" /><circle style={k} cx="16.5" cy="13.5" r="1.6" /></Glyph>,
    () => <Glyph><path style={f} d="M3 12V4a1 1 0 0 1 1-1h8l9 9a1.5 1.5 0 0 1 0 2.1l-6.9 6.9a1.5 1.5 0 0 1-2.1 0z" /><circle style={k} cx="7.5" cy="7.5" r="1.6" /></Glyph>,
    () => <Glyph><path style={f} d="M9 3h6v5.5l5 9.5a2 2 0 0 1-1.8 3H5.8A2 2 0 0 1 4 18l5-9.5z" /><path style={w} d="M8 2h8v2.2H8z" /><path style={l} d="M7.5 15.5h9" /></Glyph>,
    () => <Glyph><path style={f} d="M8.5 3 13 10.5H4z" /><rect style={w} x="3.5" y="14" width="7" height="7" rx="1" /><circle style={f} cx="17.5" cy="17.5" r="4" /></Glyph>,
    () => <Glyph><path style={f} d="M13 2 4 14h7l-1 8 9-12h-7z" /></Glyph>,
    () => <Glyph><path style={s} d="M4 14v-2a8 8 0 0 1 16 0v2M20 18.5a3 3 0 0 1-3 3h-3" /><path style={f} d="M3.5 13.5H7v6H5.5a2 2 0 0 1-2-2zM20.5 13.5H17v6h1.5a2 2 0 0 0 2-2z" /></Glyph>,
];

const cardTints = [
    { card: "bg-[#FFE6CC]", icon: "max-[760px]:bg-[#FFE6CC]" },
    { card: "bg-[#E4E7FF]", icon: "max-[760px]:bg-[#E4E7FF]" },
    { card: "bg-[#FFF1C7]", icon: "max-[760px]:bg-[#FFF1C7]" },
    { card: "bg-[#DDF1E4]", icon: "max-[760px]:bg-[#DDF1E4]" },
    { card: "bg-[#FFE1E7]", icon: "max-[760px]:bg-[#FFE1E7]" },
    { card: "bg-[#DCEAFB]", icon: "max-[760px]:bg-[#DCEAFB]" },
];

const groups = [
    { title: "Order volume besar", description: "Cetak ribuan label sekaligus." },
    { title: "Pembayaran fleksibel", description: "Opsi pembayaran menyesuaikan kebutuhan." },
    { title: "Biaya optimal", description: "Harga terlihat langsung, tanpa kejutan." },
    { title: "Cetak sampel", description: "Coba bahan dan warna sebelum order penuh." },
    { title: "Proyek label kompleks", description: "Bentuk custom dan banyak varian desain." },
    { title: "Penawaran custom cepat", description: "Minta penawaran langsung lewat WhatsApp." },
    { title: "Pendamping dari tim ahli", description: "35 tahun lebih di industri label, siap bantu pilih bahan." },
];

const avatars = ["/skala/av-1.webp", "/skala/av-2.webp", "/skala/av-3.webp"];

const cardClass = "group relative flex min-h-44 flex-col gap-1.5 rounded-3xl p-6 text-black transition-[transform,box-shadow] duration-350 ease-[cubic-bezier(.2,.7,.2,1)] hover:-translate-y-[5px] hover:shadow-[0_24px_36px_-26px_rgba(0,6,26,0.4)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 max-[760px]:grid max-[760px]:min-h-0 max-[760px]:grid-cols-[40px_minmax(0,1fr)] max-[760px]:content-center max-[760px]:gap-x-3.5 max-[760px]:gap-y-0 max-[760px]:rounded-none max-[760px]:border-b max-[760px]:border-[#EEEEEE] max-[760px]:bg-transparent max-[760px]:px-0 max-[760px]:py-3 max-[760px]:shadow-none max-[760px]:hover:translate-y-0 max-[760px]:hover:shadow-none";

export const Skala = () => {
    return (
        <section aria-labelledby="skala-heading" className="my-16 sm:my-24">
            <div className="mx-auto w-full max-w-[1280px] px-5 sm:px-8">
                <div className="mx-auto flex max-w-[1080px] flex-col items-center text-center">
                    <span className="inline-flex h-6 items-center rounded-full bg-[#E6E8FF] px-3 text-[13px] font-medium text-[#0012FF]">
                        Untuk setiap skala
                    </span>
                    <h2 id="skala-heading" className="mt-4 max-w-[760px] text-[clamp(30px,3.2vw,46px)] font-bold leading-[1.1] tracking-[-1.3px]">
                        Satu partner untuk semua kebutuhan label brand kamu.
                    </h2>
                </div>

                <div className="mx-auto mt-6 grid max-w-[1080px] grid-cols-1 min-[761px]:mt-9 min-[761px]:grid-cols-2 min-[761px]:gap-4 min-[1101px]:grid-cols-4">
                    {groups.map((group, i) => (
                        <div key={group.title} className={`${cardClass} ${cardTints[i % cardTints.length].card}`}>
                            <span className={`mb-auto grid size-11 place-items-center rounded-[14px] bg-white p-[11px] text-black transition-transform duration-400 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:scale-[1.06] group-hover:-rotate-8 motion-reduce:transition-none motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:scale-100 max-[760px]:row-span-2 max-[760px]:m-0 max-[760px]:size-10 max-[760px]:self-center max-[760px]:rounded-xl max-[760px]:p-2.5 max-[760px]:group-hover:rotate-0 max-[760px]:group-hover:scale-100 ${cardTints[i % cardTints.length].icon}`}>
                                {icons[i]()}
                            </span>
                            <b className="mt-4 text-base leading-[22px] font-bold max-[760px]:mt-0 max-[760px]:self-end max-[760px]:text-sm max-[760px]:leading-5">{group.title}</b>
                            <p className="text-[13px] leading-[19px] text-[#333333] max-[760px]:self-start max-[760px]:text-xs max-[760px]:leading-[18px] max-[760px]:text-[#555555]">{group.description}</p>
                        </div>
                    ))}

                    <a
                        href={`https://api.whatsapp.com/send/?phone=628118588583&text=${encodeURIComponent("Halo tim KitaLabel, saya ingin konsultasi kebutuhan label untuk bisnis saya.")}`}
                        target="_blank"
                        rel="noopener"
                        className="group relative flex min-h-44 flex-col gap-1.5 rounded-3xl bg-[#0012FF] p-6 text-white transition-[transform,box-shadow] duration-350 ease-[cubic-bezier(.2,.7,.2,1)] hover:-translate-y-[5px] hover:shadow-[0_24px_36px_-22px_rgba(0,18,255,0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none motion-reduce:hover:translate-y-0 max-[760px]:mt-3.5 max-[760px]:grid max-[760px]:min-h-0 max-[760px]:grid-cols-[auto_minmax(0,1fr)_auto] max-[760px]:items-center max-[760px]:gap-x-2.5 max-[760px]:gap-y-0 max-[760px]:rounded-2xl max-[760px]:p-3"
                    >
                        <span className="mb-auto flex items-center justify-between gap-3 max-[760px]:contents">
                            <span className="flex max-[760px]:col-start-1 max-[760px]:row-span-2">
                                {avatars.map((src, i) => (
                                    <span key={src} className={`relative size-11 overflow-hidden rounded-full border-2 border-[#0012FF] bg-white ${i ? "-ml-2.5" : ""} max-[760px]:size-7`}>
                                        <Image src={src} alt="" fill sizes="44px" className="object-cover" />
                                    </span>
                                ))}
                            </span>
                            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#FF8A00] p-3 text-black transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:translate-x-1 motion-reduce:transition-none max-[760px]:col-start-3 max-[760px]:row-span-2 max-[760px]:size-8 max-[760px]:p-2">
                                <ArrowRight aria-hidden="true" className="size-full" />
                            </span>
                        </span>
                        <b className="mt-4 text-base leading-[22px] font-bold max-[760px]:col-start-2 max-[760px]:row-start-1 max-[760px]:mt-0 max-[760px]:self-end max-[760px]:text-[13px] max-[760px]:leading-[18px] max-[760px]:tracking-[-0.1px]">Konsultasi dengan tim kami</b>
                        <p className="text-[13px] leading-[19px] text-white/85 max-[760px]:col-start-2 max-[760px]:row-start-2 max-[760px]:text-xs max-[760px]:leading-[17px]">Chat langsung lewat WhatsApp.</p>
                    </a>
                </div>
            </div>
        </section>
    )
}
