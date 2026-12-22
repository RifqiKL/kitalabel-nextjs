export const waLink = (text: string) =>
    `https://api.whatsapp.com/send/?phone=628118588583&text=${encodeURIComponent(text)}`;

const materials = {
    "film-white": { name: "Film White", image: "/cek-harga/swatch-film-white.webp", zoom: 2, at: "5% 24.4%" },
    "film-transparan": { name: "Film Transparan", image: "/cek-harga/swatch-film-transparan.webp", zoom: 2, at: "5% 26.6%" },
    "paper-white": { name: "Paper White", image: "/cek-harga/swatch-paper-white.webp", zoom: 2, at: "5.3% 25%" },
    "film-silver": { name: "Film Silver", image: "/cek-harga/swatch-film-silver.webp", zoom: 2, at: "6.3% 29.1%" },
    pearlized: { name: "Pearlized", image: "/cek-harga/swatch-pearlized.webp", zoom: 1.62, at: "9.3% 14.5%" },
    "synthetic-paper": { name: "Synthetic Paper", image: "/cek-harga/swatch-synthetic-paper.webp", zoom: 1.62, at: "9.3% 7.7%" },
} as const;

export type MaterialSlug = keyof typeof materials;

const products = {
    "label-makanan": { name: "Label Makanan & Snack", short: "Buat toples, pouch, sampai box", image: "/bisnis/products/makanan.webp" },
    "label-minuman": { name: "Label Minuman", short: "Aman di kulkas, tahan embun", image: "/bisnis/products/minuman.webp" },
    "label-kosmetik": { name: "Label Kosmetik & Essential Oil", short: "Dari jar krim sampai botol 10 ml", image: "/bisnis/products/kosmetik.webp" },
    "label-obat": { name: "Label Obat & Suplemen", short: "Aturan pakai tetap jelas dibaca", image: "/bisnis/products/obat.webp" },
    "label-bahan-kimia": { name: "Label Kimia & Rumah Tangga", short: "Sabun cuci, pupuk, dan pembersih", image: "/bisnis/products/kimia.webp" },
    "label-kemasan": { name: "Label Kemasan", short: "Untuk box, kaleng, dan segel", image: "/bisnis/products/kemasan.webp" },
    "label-barcode": { name: "Label Barcode", short: "Gampang di-scan di kasir", image: "/bisnis/products/barcode.webp" },
    "mesin-labelling": { name: "Mesin Labelling", short: "Nempel label jadi cepat dan rapi", image: "/bisnis/products/mesin.webp" },
    "cetak-sampel": { name: "Cetak Sampel", short: "Coba dulu sebelum produksi", image: "/bisnis/products/sampel.webp" },
    "paket-label": { name: "Paket Label", short: "Beberapa desain dalam satu order", image: "/bisnis/products/paket.webp" },
} as const;

export type ProductSlug = keyof typeof products;

export type Story = {
    id: string;
    brand: string;
    who: string;
    title: string;
    quote: string;
    before?: string;
    after: string[];
    photo: string;
    avatar: string;
    focus: string;
};

const stories: Record<string, Story> = {
    kissly: {
        id: "kissly",
        brand: "Sambal Roa Chef Kenneth",
        who: "Pak Kissly",
        title: "Labelnya tahan lama dan desainnya eye-catching",
        quote: "Bahan labelnya benar-benar tahan lama, tidak rusak meski terkena air dan minyak. Desainnya eye-catching dan pelayanannya cepat dan responsif.",
        after: ["Bahan tidak rusak kena air dan minyak", "Desain menarik perhatian", "Pelayanan cepat dan responsif"],
        photo: "/bisnis/stories/kissly.webp",
        avatar: "/bisnis/stories/kissly-avatar.webp",
        focus: "62%",
    },
    yana: {
        id: "yana",
        brand: "Sambal Lyvia",
        who: "Bu Yana",
        title: "Branding lebih kuat, konsumen lebih tertarik",
        quote: "Produk saya kini terlihat lebih menarik dan premium. Pelayanan salesnya sangat responsif dan memudahkan proses saya sebagai UMKM.",
        after: ["Produk terlihat lebih menarik dan premium", "Proses mudah untuk UMKM", "Sales responsif"],
        photo: "/bisnis/stories/yana.webp",
        avatar: "/bisnis/stories/yana-avatar.webp",
        focus: "55%",
    },
    hana: {
        id: "hana",
        brand: "Saladin",
        who: "Bu Hana",
        title: "Cetakan konsisten, kualitas memuaskan",
        quote: "Label saya sebelumnya sering mengelupas dan cetakannya tidak konsisten. KitaLabel memberi cetakan stabil, bahan tidak mudah rusak, dan warna yang konsisten.",
        before: "Label sering mengelupas dan cetakannya tidak konsisten.",
        after: ["Cetakan stabil", "Bahan tidak mudah rusak", "Warna konsisten"],
        photo: "/bisnis/stories/hana.webp",
        avatar: "/bisnis/stories/hana-avatar.webp",
        focus: "34%",
    },
    zakira: {
        id: "zakira",
        brand: "CORATA",
        who: "Bu Zakira",
        title: "Tidak mudah luntur, produk terlihat lebih premium",
        quote: "Sebelumnya saya kesulitan dengan tinta label yang mudah luntur. Setelah pakai KitaLabel, kualitas label tidak mudah rusak, desainnya premium, dan salesnya proaktif.",
        before: "Tinta label mudah luntur.",
        after: ["Label tidak mudah rusak", "Desain terlihat premium", "Sales proaktif"],
        photo: "/bisnis/stories/zakira.webp",
        avatar: "/bisnis/stories/zakira-avatar.webp",
        focus: "78%",
    },
    qislyn: {
        id: "qislyn",
        brand: "Bath & Body Luxe Q",
        who: "Bu Qislyn",
        title: "Premium dan pelayanan responsif",
        quote: "Hasil cetakan sesuai ekspektasi, kualitasnya premium, dan tim sales sangat informatif. Branding produk saya kini lebih menonjol dan berbeda dari produk sejenis.",
        after: ["Hasil sesuai ekspektasi", "Branding lebih menonjol", "Sales informatif"],
        photo: "/bisnis/stories/qislyn.webp",
        avatar: "/bisnis/stories/qislyn-avatar.webp",
        focus: "45%",
    },
};

type GalleryShot = { src: string; caption: string };

export type BisnisPage = {
    slug: string;
    name: string;
    menu: string;
    icon: string;
    buy: ProductSlug;
    hero: string;
    h1: string;
    lead: string;
    problem: string;
    materials: { slug: MaterialSlug; why: string }[];
    products: ProductSlug[];
    gallery: GalleryShot[];
    stories: Story[];
};

const shot = (src: string, caption: string): GalleryShot => ({ src, caption });

export const bisnisPages: BisnisPage[] = [
    {
        slug: "makanan",
        name: "Makanan & Snack",
        menu: "Label food-grade untuk toples, pouch, dan box",
        icon: "/bisnis/switch/makanan.webp",
        buy: "label-makanan",
        hero: "/bisnis/photos/sal.webp",
        h1: "Label makanan yang awet sampai ke pembeli",
        lead: "Untuk toples, box, pouch, dan sleeve makanan, dengan warna yang tetap tajam.",
        problem: "Label yang gampang robek, luntur, atau mengelupas membuat produk terlihat kurang terawat.",
        materials: [
            { slug: "film-white", why: "Kena air, minyak, atau masuk freezer." },
            { slug: "film-transparan", why: "Isi toples ikut jadi daya tarik." },
            { slug: "paper-white", why: "Kemasan yang selalu kering." },
        ],
        products: ["label-makanan", "label-kemasan", "label-barcode"],
        gallery: [
            shot("/bisnis/photos/sal.webp", "sal"),
            shot("/bisnis/photos/segar.webp", "Segar"),
            shot("/bisnis/stories/yana.webp", "Sambal Lyvia"),
            shot("/bisnis/photos/selai.webp", "Label selai"),
            shot("/bisnis/photos/bento.webp", "Sleeve bento"),
            shot("/bisnis/photos/box-makanan.webp", "Label box makanan"),
        ],
        stories: [stories.kissly, stories.yana, stories.hana],
    },
    {
        slug: "minuman",
        name: "Minuman",
        menu: "Tahan embun untuk botol dingin",
        icon: "/bisnis/switch/minuman.webp",
        buy: "label-minuman",
        hero: "/bisnis/photos/probiotik.webp",
        h1: "Label minuman yang tetap rapi saat dingin",
        lead: "Untuk botol dan kaleng yang disimpan di kulkas, dari jus sampai kopi susu.",
        problem: "Embun, air, dan perubahan suhu membuat label robek atau rusak.",
        materials: [
            { slug: "film-white", why: "Tahan embun dan suhu dingin." },
            { slug: "film-transparan", why: "Warna minuman terlihat dari depan." },
            { slug: "film-silver", why: "Edisi premium yang menonjol di rak." },
        ],
        products: ["label-minuman", "label-kemasan", "cetak-sampel"],
        gallery: [
            shot("/bisnis/photos/healthy-juice.webp", "Healthy Juice"),
            shot("/bisnis/photos/good-life.webp", "Good Life Kombucha"),
            shot("/bisnis/photos/common-grounds.webp", "Common Grounds"),
            shot("/bisnis/photos/mambucha.webp", "Mambucha"),
            shot("/bisnis/photos/daily-boost.webp", "Daily Boost Ginger"),
            shot("/bisnis/photos/probiotik.webp", "Probiotic Herbal"),
        ],
        stories: [],
    },
    {
        slug: "kosmetik",
        name: "Kosmetik & Skincare",
        menu: "Finishing yang menaikkan kesan premium",
        icon: "/bisnis/switch/kosmetik.webp",
        buy: "label-kosmetik",
        hero: "/bisnis/photos/nav-set.webp",
        h1: "Label kosmetik yang menaikkan kesan produk",
        lead: "Untuk jar, botol, tube, dan serum yang setiap hari dipegang pelanggan.",
        problem: "Label cepat luntur atau sobek karena sering bersentuhan dengan produk dan air.",
        materials: [
            { slug: "pearlized", why: "Kilau mutiara untuk produk premium." },
            { slug: "film-transparan", why: "Kesan bersih pada botol bening." },
            { slug: "film-silver", why: "Aksen metalik yang mewah." },
        ],
        products: ["label-kosmetik", "label-kemasan", "cetak-sampel"],
        gallery: [
            shot("/bisnis/photos/terra.webp", "Terra"),
            shot("/bisnis/photos/the-soul.webp", "The Soul"),
            shot("/bisnis/photos/foria.webp", "Foria"),
            shot("/bisnis/photos/nav.webp", "NAV"),
            shot("/bisnis/photos/nav-set.webp", "NAV"),
            shot("/bisnis/photos/serum.webp", "Serum wajah"),
        ],
        stories: [stories.zakira, stories.qislyn],
    },
    {
        slug: "rumah-tangga",
        name: "Rumah Tangga",
        menu: "Label kuat untuk produk harian",
        icon: "/bisnis/switch/rumah-tangga.webp",
        buy: "label-kemasan",
        hero: "/bisnis/photos/madre.webp",
        h1: "Label kemasan untuk produk sehari-hari",
        lead: "Untuk sabun, deterjen, bumbu, minyak, cat, dan kemasan lain di rumah.",
        problem: "Label kemasan cepat pudar dan sobek saat dipakai berulang.",
        materials: [
            { slug: "film-white", why: "Produk yang basah atau berminyak." },
            { slug: "film-transparan", why: "Tampilan bersih menyatu dengan botol." },
            { slug: "film-silver", why: "Merek yang ingin menonjol." },
        ],
        products: ["label-kemasan", "label-bahan-kimia", "paket-label"],
        gallery: [
            shot("/bisnis/photos/madre.webp", "Madre"),
            shot("/bisnis/photos/minyakita.webp", "Minyakita"),
            shot("/bisnis/photos/mix-mix.webp", "Mix Mix"),
            shot("/bisnis/photos/joybumin.webp", "TJ Joybumin"),
            shot("/bisnis/photos/moscow.webp", "Moscow Supplies"),
            shot("/bisnis/photos/moscow-dye.webp", "Moscow Supplies"),
        ],
        stories: [],
    },
    {
        slug: "farmasi",
        name: "Farmasi & Herbal",
        menu: "Aturan pakai tetap jelas dibaca",
        icon: "/bisnis/switch/farmasi.webp",
        buy: "label-obat",
        hero: "/bisnis/photos/health.webp",
        h1: "Label obat dan suplemen yang jelas dibaca",
        lead: "Informasi produk tetap terbaca, melekat erat, dan tidak mudah luntur.",
        problem: "Label yang rusak membuat aturan pakai dan komposisi sulit dibaca.",
        materials: [
            { slug: "synthetic-paper", why: "Tidak mudah sobek dan tahan air." },
            { slug: "film-white", why: "Botol yang sering dipegang." },
            { slug: "film-silver", why: "Lini premium." },
        ],
        products: ["label-obat", "label-barcode", "label-kemasan"],
        gallery: [
            shot("/bisnis/photos/health.webp", "health+"),
            shot("/bisnis/photos/genius.webp", "health+"),
            shot("/bisnis/photos/suplemen.webp", "Label suplemen"),
            shot("/bisnis/photos/health-botol.webp", "health+"),
        ],
        stories: [],
    },
    {
        slug: "essential-oil",
        name: "Essential Oil & Aromaterapi",
        menu: "Warna tajam untuk botol kecil",
        icon: "/bisnis/switch/essential-oil.webp",
        buy: "label-kosmetik",
        hero: "/bisnis/photos/organica-2.webp",
        h1: "Label essential oil untuk botol kecil",
        lead: "Warna tetap tajam dan konsisten di botol 10 ml sampai ukuran lebih besar.",
        problem: "Label yang cepat rusak membuat produk kurang menarik di mata pembeli.",
        materials: [
            { slug: "film-transparan", why: "Menonjolkan botol dan isinya." },
            { slug: "film-white", why: "Warna label tetap solid." },
            { slug: "pearlized", why: "Kesan eksklusif untuk seri khusus." },
        ],
        products: ["label-kosmetik", "cetak-sampel", "label-kemasan"],
        gallery: [
            shot("/bisnis/photos/organica-1.webp", "Organica"),
            shot("/bisnis/photos/organica-2.webp", "Organica"),
            shot("/bisnis/photos/organica-3.webp", "Organica"),
            shot("/bisnis/photos/organica-4.webp", "Organica"),
        ],
        stories: [],
    },
    {
        slug: "kimia",
        name: "Kimia & Produk Cleaning",
        menu: "Tahan cairan dan tetap terbaca",
        icon: "/bisnis/switch/kimia.webp",
        buy: "label-bahan-kimia",
        hero: "/bisnis/photos/laundry.webp",
        h1: "Label produk kimia yang tetap terbaca",
        lead: "Untuk pembersih, deterjen, dan cairan perawatan yang butuh informasi aman dan jelas.",
        problem: "Label cepat pudar dan rusak saat menghadapi cairan dan pemakaian berat.",
        materials: [
            { slug: "film-white", why: "Tahan air dan berbagai kondisi." },
            { slug: "synthetic-paper", why: "Juga tahan bahan kimia dan pelarut." },
        ],
        products: ["label-bahan-kimia", "label-barcode", "mesin-labelling"],
        gallery: [
            shot("/bisnis/photos/laundry.webp", "Deterjen cair"),
            shot("/bisnis/photos/perawatan-bayi.webp", "Perawatan bayi"),
            shot("/bisnis/photos/wiselie.webp", "Wiselie"),
            shot("/bisnis/photos/wiselie-2.webp", "Wiselie"),
            shot("/bisnis/photos/interior.webp", "Interior Cleaner"),
            shot("/bisnis/photos/interior-2.webp", "Interior Cleaner"),
        ],
        stories: [],
    },
];

export const getBisnis = (slug: string) => bisnisPages.find((page) => page.slug === slug);

export const materialOf = (slug: MaterialSlug) => materials[slug];

export const productOf = (slug: ProductSlug) => products[slug];
