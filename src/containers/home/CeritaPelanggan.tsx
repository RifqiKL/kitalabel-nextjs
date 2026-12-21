import Image from "next/image";

type Story = { image: string, title: string, quote: string, name: string, brand: string };

const stories: Story[] = [
    {
        image: "/cerita/kissly.webp",
        title: "Labelnya tahan lama dan desainnya eye-catching",
        quote: "Bahan labelnya benar-benar tahan lama, tidak rusak meski terkena air dan minyak. Desainnya eye-catching dan pelayanannya cepat dan responsif.",
        name: "Pak Kissly",
        brand: "Sambal Roa Chef Kenneth",
    },
    {
        image: "/cerita/zakira.webp",
        title: "Tidak mudah luntur, produk terlihat lebih premium",
        quote: "Sebelumnya saya kesulitan dengan tinta label yang mudah luntur. Setelah pakai KitaLabel, kualitas label tidak mudah rusak, desainnya premium, dan salesnya proaktif.",
        name: "Bu Zakira",
        brand: "CORATA",
    },
    {
        image: "/cerita/yana.webp",
        title: "Branding lebih kuat, konsumen lebih tertarik",
        quote: "Produk saya kini terlihat lebih menarik dan premium. Pelayanan salesnya sangat responsif dan memudahkan proses saya sebagai UMKM.",
        name: "Bu Yana",
        brand: "Sambal Lyvia",
    },
    {
        image: "/cerita/hana.webp",
        title: "Cetakan konsisten, kualitas memuaskan",
        quote: "Label saya sebelumnya sering mengelupas dan cetakannya tidak konsisten. KitaLabel memberi cetakan stabil, bahan tidak mudah rusak, dan warna yang konsisten.",
        name: "Bu Hana",
        brand: "Saladin",
    },
    {
        image: "/cerita/qislyn.webp",
        title: "Premium dan pelayanan responsif",
        quote: "Hasil cetakan sesuai ekspektasi, kualitasnya premium, dan tim sales sangat informatif. Branding produk saya kini lebih menonjol dan berbeda dari produk sejenis.",
        name: "Bu Qislyn",
        brand: "Bath & Body Luxe Q",
    },
];

// Each desktop column pairs two stories and is rendered twice so the slide can loop.
const columns: { stories: number[], motion: string }[] = [
    { stories: [0, 3], motion: "animate-[review-rise_46s_linear_infinite]" },
    { stories: [1, 4], motion: "animate-[review-fall_50s_linear_infinite]" },
    { stories: [2, 0], motion: "animate-[review-rise_54s_linear_infinite]" },
];

const ReviewCard = ({ story }: { story: Story }) => (
    <article className="flex h-full flex-col rounded-[20px] border border-[#E9E9ED] bg-white p-6 shadow-[0_8px_24px_rgba(45,48,85,0.04)] max-[760px]:rounded-2xl max-[760px]:p-5">
        <h3 className="mb-2.5 text-base leading-[1.35] font-semibold text-[#1B2340] max-[760px]:text-[15px]">{story.title}</h3>
        <p className="text-sm leading-[1.55] text-[#4A5061]">{story.quote}</p>
        <div className="mt-5 flex items-center gap-2.5 max-[1000px]:mt-auto max-[1000px]:pt-5">
            <Image src={story.image} alt="" width={36} height={36} className="size-9 rounded-full object-cover" />
            <div>
                <b className="block text-xs leading-[1.4] text-[#202438]">{story.name}</b>
                <span className="block text-xs leading-[1.4] text-[#646879]">{story.brand}</span>
            </div>
        </div>
    </article>
);

export const CeritaPelanggan = () => {
    return (
        <section aria-labelledby="cerita-pelanggan-heading" className="group mx-auto w-full max-w-[1280px] px-5 mt-24 pt-4 pb-6 sm:px-8">
            <div className="mb-[22px]">
                <span className="inline-flex h-6 items-center rounded-full bg-[#E6E8FF] px-3 text-[13px] font-medium text-[#0012FF]">Cerita pelanggan</span>
                <h2 id="cerita-pelanggan-heading" className="mt-3 text-[clamp(28px,3vw,40px)] leading-[1.1] font-bold tracking-[-0.035em] max-[760px]:text-[28px]">Apa kata mereka.</h2>
            </div>

            <div className="hidden h-[440px] overflow-hidden [mask-image:linear-gradient(transparent,#000_9%,#000_90%,transparent)] motion-reduce:h-auto motion-reduce:overflow-visible motion-reduce:[mask-image:none] min-[1001px]:block">
                <div className="grid h-full grid-cols-3 gap-4">
                    {columns.map((column) => (
                        <div key={column.motion} className="min-w-0 overflow-hidden" aria-hidden="true">
                            <div className={`will-change-transform group-hover:[animation-play-state:paused] motion-reduce:animate-none ${column.motion}`}>
                                {[0, 1].map((copy) => (
                                    <div key={copy} className={`grid min-h-[440px] gap-4 pb-4 ${copy === 1 ? "motion-reduce:hidden" : ""}`}>
                                        {column.stories.map((index) => <ReviewCard key={`${copy}-${stories[index].name}`} story={stories[index]} />)}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <p id="cerita-pelanggan-hint" className="mb-3 hidden text-[13px] text-[#626675] max-[1000px]:block">Geser untuk melihat cerita lainnya</p>
            <div
                role="region"
                aria-label="Cerita pelanggan"
                aria-describedby="cerita-pelanggan-hint"
                tabIndex={0}
                className="hidden snap-x snap-mandatory grid-flow-col gap-3 overflow-x-auto overscroll-x-contain pb-3 [scrollbar-width:thin] max-[1000px]:grid max-[1000px]:auto-cols-[100%] min-[761px]:max-[1000px]:auto-cols-[calc(50%-8px)] min-[761px]:max-[1000px]:gap-4"
            >
                {stories.map((story) => (
                    <div key={story.name} className="snap-start">
                        <ReviewCard story={story} />
                    </div>
                ))}
            </div>

            <div className="sr-only max-[1000px]:hidden">
                {stories.map((story) => (
                    <article key={story.name}>
                        <h3>{story.title}</h3>
                        <p>{story.quote}</p>
                        <p>{story.name} · {story.brand}</p>
                    </article>
                ))}
            </div>
        </section>
    )
}
