export const waLink = (text: string) =>
    `https://api.whatsapp.com/send/?phone=628118588583&text=${encodeURIComponent(text)}`;

export const rp = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;

export const MIN_TOTAL = 1_000_000;
export const SPECIAL_TOTAL = 5_000_000;
export const LABEL_TIERS = [1000, 2000, 3000, 5000] as const;
export const POUCH_TIERS = [1000, 1500, 2000, 3000] as const;

export type MaterialId = "paper_white" | "film_white" | "film_silver" | "film_trans";
export type Shape = "Circle" | "Rectangle" | "Square" | "Custom";
export type Finish = "gloss" | "matte" | "none";
export type Packing = "sheet" | "roll";
export type Arah = "arah_1" | "arah_2" | "arah_3" | "arah_4";

export const materials: Record<MaterialId, { name: string; image: string; use: string; tags: string[]; water: boolean }> = {
    paper_white: { name: "Paper White", image: "/produk/materials/paper-white.webp", use: "Kemasan yang selalu kering", tags: ["Tidak tahan air", "Matte"], water: false },
    film_white: { name: "Film White", image: "/produk/materials/film-white.webp", use: "Botol dan jar yang masuk kulkas", tags: ["Tahan air", "Tahan minyak"], water: true },
    film_silver: { name: "Film Silver", image: "/produk/materials/film-silver.webp", use: "Kosmetik yang mau menonjol di rak", tags: ["Tahan air", "Metalik"], water: true },
    film_trans: { name: "Film Transparan", image: "/produk/materials/film-transparan.webp", use: "Saat isi produk harus terlihat", tags: ["Tahan air", "Bening"], water: true },
};

export const materialByName: Record<string, MaterialId> = {
    "Paper White": "paper_white",
    "Film White": "film_white",
    "Film Silver": "film_silver",
    "Film Transparan": "film_trans",
};

export const finishes: { id: Finish; name: string; image: string }[] = [
    { id: "gloss", name: "Gloss", image: "/produk/calc/lam-gloss.webp" },
    { id: "matte", name: "Matte", image: "/produk/calc/lam-matte.webp" },
    { id: "none", name: "Tanpa finishing", image: "/produk/calc/lam-none.svg" },
];

export const shapes: { id: Shape; image: string }[] = [
    { id: "Circle", image: "/produk/calc/shape-circle.webp" },
    { id: "Rectangle", image: "/produk/calc/shape-rectangle.webp" },
    { id: "Square", image: "/produk/calc/shape-square.webp" },
    { id: "Custom", image: "/produk/calc/shape-custom.webp" },
];

export const packings: { id: Packing; name: string; image: string }[] = [
    { id: "sheet", name: "Sheet", image: "/produk/calc/pack-sheet.webp" },
    { id: "roll", name: "Roll", image: "/produk/calc/pack-roll.webp" },
];

export const directions: { id: Arah; name: string; image: string }[] = [
    { id: "arah_1", name: "Arah 1", image: "/produk/calc/arah-1.webp" },
    { id: "arah_2", name: "Arah 2", image: "/produk/calc/arah-2.webp" },
    { id: "arah_3", name: "Arah 3", image: "/produk/calc/arah-3.webp" },
    { id: "arah_4", name: "Arah 4", image: "/produk/calc/arah-4.webp" },
];

export type FaqCopy = { q: string; a: string };

export const labelFaq = (noPaper: boolean): FaqCopy[] => [
    { q: "Berapa minimal order?", a: "Pilih tier mulai 1.000 pcs, atau isi kuantitas kustom minimal 500 pcs. Nilai order minimal Rp1.000.000, jadi order kecil otomatis dihitung Rp1.000.000." },
    { q: "Bahan apa saja yang tersedia?", a: noPaper ? "Di kalkulator: Film White, Film Silver, dan Film Transparan, semuanya tahan air. Untuk Film Pearlized dan Clear on Clear, konsultasikan dengan tim kami." : "Di kalkulator: Paper White, Film White, Film Silver, dan Film Transparan. Untuk Synthetic Paper, Film Pearlized, dan Clear on Clear, konsultasikan dengan tim kami." },
    { q: "Sheet atau roll, apa bedanya?", a: "Sheet untuk ditempel manual. Roll untuk mesin aplikator atau volume besar, dan perlu memilih arah cetak supaya label keluar di posisi yang benar." },
    { q: "Bisa lihat desain sebelum dicetak?", a: "Bisa. Kamu menyetujui proof digital dulu, baru produksi dimulai." },
    { q: "Pesanan besar bagaimana?", a: "Di atas Rp5.000.000, tim sales kami siapkan penawaran khusus. Kalau muncul \"Hubungi sales\", klik Buat penawaran supaya spesifikasimu langsung terkirim." },
    { q: "Bisa kirim ke luar kota?", a: "Bisa, ke seluruh Indonesia dengan nomor resi." },
];

export type Shot = { src: string; alt: string };

export type LabelCalcDefaults = {
    shape: Shape;
    w: number;
    h: number;
    material: MaterialId;
    lam: Finish;
    out: Packing;
    arah: Arah;
    varian: string;
};

export type LabelProduct = {
    kind: "label";
    slug: string;
    name: string;
    short: string;
    title: string;
    lead: string;
    noPaper: boolean;
    gallery: Shot[];
    menuImage: string;
    uses: string[];
    mats: string[];
    calc: LabelCalcDefaults;
    faq: FaqCopy[];
    cardColor: string;
    cardImage: string;
};

export type MesinModel = {
    name: string;
    sub: string;
    gallery: number;
    feat: string[];
    sale: number;
    regular: number;
};

export type MesinProduct = {
    kind: "mesin";
    slug: "mesin-labelling";
    name: string;
    short: string;
    title: string;
    lead: string;
    gallery: Shot[];
    menuImage: string;
    uses: string[];
    models: MesinModel[];
    note: string;
    faq: FaqCopy[];
    cardColor: string;
    cardImage: string;
};

export type PouchBahan = "ALU" | "VMPET" | "Transparent";
export type PouchUkuran = "Small" | "Medium" | "Large";

export type PouchProduct = {
    kind: "pouch";
    slug: "standing-pouch";
    name: string;
    short: string;
    title: string;
    lead: string;
    gallery: Shot[];
    menuImage: string;
    uses: string[];
    bahan: { id: PouchBahan; image: string }[];
    ukuran: { id: PouchUkuran; sub: string }[];
    prices: Record<`${PouchBahan}|${PouchUkuran}`, number>;
    faq: FaqCopy[];
    cardColor: string;
    cardImage: string;
};

export type Produk = LabelProduct | MesinProduct | PouchProduct;

const shot = (src: string, alt: string): Shot => ({ src, alt });

const label = (page: Omit<LabelProduct, "kind" | "title" | "faq">): LabelProduct => ({
    ...page,
    kind: "label",
    title: `${page.name} Custom`,
    faq: labelFaq(page.noPaper),
});

export const produkPages: Produk[] = [
    label({
        slug: "label-makanan",
        name: "Label Makanan & Snack",
        short: "Buat toples, pouch, sampai box",
        lead: "Label untuk makanan dan camilan dalam toples, pouch, atau box. Bahan film tahan air dan minyak, ukuran mengikuti kemasanmu.",
        noPaper: false,
        gallery: [
            shot("/produk/makanan/kue-kering.webp", "Label makanan pada toples kue kering"),
            shot("/produk/makanan/bawang-depan.webp", "Label snack bawang goreng tampak depan"),
            shot("/produk/makanan/bawang-samping.webp", "Label snack bawang goreng tampak samping"),
            shot("/produk/makanan/lyvia.webp", "Label sambal pada botol"),
            shot("/produk/makanan/casa-merah.webp", "Label merah pada toples camilan"),
            shot("/produk/makanan/casa-kuning.webp", "Label kuning pada toples camilan"),
        ],
        menuImage: "/produk/menu/makanan.webp",
        uses: ["Kue kering dan camilan", "Sambal, selai, dan madu", "Keripik dan snack kiloan", "Frozen food dan katering"],
        mats: ["Film White", "Paper White"],
        calc: { shape: "Rectangle", w: 70, h: 90, material: "film_white", lam: "gloss", out: "sheet", arah: "arah_3", varian: "1" },
        cardColor: "#FFE6CC",
        cardImage: "/produk-lain/makanan.webp",
    }),
    label({
        slug: "label-minuman",
        name: "Label Minuman",
        short: "Aman di kulkas, tahan embun",
        lead: "Label untuk botol minuman yang disimpan dingin. Bahan film tahan air dan embun, jadi label tetap rapi saat botol keluar-masuk kulkas.",
        noPaper: true,
        gallery: [
            shot("/produk/minuman/juice-green.webp", "Label jus hijau pada botol"),
            shot("/produk/minuman/juice-beet.webp", "Label jus bit pada botol"),
            shot("/produk/minuman/cokelatin.webp", "Label minuman cokelat pada botol"),
            shot("/produk/minuman/botol.webp", "Botol minuman dengan label custom"),
        ],
        menuImage: "/produk/menu/minuman.webp",
        uses: ["Jus dan cold-pressed", "Kopi susu botolan", "Minuman herbal"],
        mats: ["Film White", "Film Transparan"],
        calc: { shape: "Rectangle", w: 60, h: 90, material: "film_white", lam: "gloss", out: "sheet", arah: "arah_3", varian: "1" },
        cardColor: "#E4E7FF",
        cardImage: "/produk-lain/minuman.webp",
    }),
    label({
        slug: "label-kosmetik",
        name: "Label Kosmetik & Essential Oil",
        short: "Dari jar krim sampai botol 10 ml",
        lead: "Label untuk skincare, essential oil, dan parfum, dari jar besar sampai botol 10 ml. Bahan film dengan finishing glossy atau matte.",
        noPaper: true,
        gallery: [
            shot("/produk/kosmetik/botanical.webp", "Label botanical pada kemasan skincare"),
            shot("/produk/kosmetik/soul-coklat.webp", "Label cokelat pada botol kosmetik"),
            shot("/produk/kosmetik/jar.webp", "Label pada jar kosmetik"),
            shot("/produk/kosmetik/organica-orange.webp", "Botol essential oil oranye"),
            shot("/produk/kosmetik/organica-purple.webp", "Botol essential oil ungu"),
            shot("/produk/kosmetik/organica-orange-label.webp", "Label essential oil oranye"),
        ],
        menuImage: "/produk/menu/kosmetik.webp",
        uses: ["Krim dan body butter", "Serum dan toner", "Sabun dan body scrub", "Essential oil dan parfum"],
        mats: ["Film White", "Film Silver"],
        calc: { shape: "Rectangle", w: 80, h: 50, material: "film_white", lam: "matte", out: "sheet", arah: "arah_3", varian: "1" },
        cardColor: "#FFF1C7",
        cardImage: "/produk-lain/kosmetik.webp",
    }),
    label({
        slug: "label-obat",
        name: "Label Obat & Suplemen",
        short: "Aturan pakai tetap jelas dibaca",
        lead: "Label untuk botol suplemen, herbal, dan obat. Ruang informasi yang rapi supaya dosis, komposisi, dan aturan pakai mudah dibaca.",
        noPaper: false,
        gallery: [
            shot("/produk/obat/botol.webp", "Label pada botol suplemen"),
            shot("/produk/shared/organic.webp", "Label produk organik"),
            shot("/produk/obat/organica-biru.webp", "Label biru pada botol kesehatan"),
            shot("/produk/obat/suplemen.webp", "Kemasan suplemen dengan label custom"),
        ],
        menuImage: "/produk/menu/obat.webp",
        uses: ["Suplemen dan vitamin", "Jamu dan herbal", "Produk kesehatan"],
        mats: ["Paper White", "Film White"],
        calc: { shape: "Rectangle", w: 90, h: 50, material: "paper_white", lam: "matte", out: "sheet", arah: "arah_3", varian: "1" },
        cardColor: "#DDF1E4",
        cardImage: "/produk-lain/obat.webp",
    }),
    label({
        slug: "label-bahan-kimia",
        name: "Label Kimia & Rumah Tangga",
        short: "Sabun cuci, pupuk, dan pembersih",
        lead: "Label untuk produk pembersih, pupuk, dan bahan kimia rumah tangga. Bahan film tahan air menjaga informasi tetap terbaca.",
        noPaper: true,
        gallery: [
            shot("/produk/kimia/kompos.webp", "Label pada kemasan kompos"),
            shot("/produk/shared/organic.webp", "Label produk perawatan rumah"),
        ],
        menuImage: "/produk/menu/kimia.webp",
        uses: ["Pupuk dan kompos", "Cairan pembersih", "Produk perawatan rumah"],
        mats: ["Film White", "Film Transparan"],
        calc: { shape: "Rectangle", w: 80, h: 100, material: "film_white", lam: "gloss", out: "sheet", arah: "arah_3", varian: "1" },
        cardColor: "#FFE1E7",
        cardImage: "/produk-lain/kimia.webp",
    }),
    label({
        slug: "label-kemasan",
        name: "Label Kemasan",
        short: "Untuk box, kaleng, dan segel",
        lead: "Label untuk berbagai kemasan: kaleng, jar, box, dan botol. Bentuk bulat, kotak, sampai custom mengikuti desain kemasanmu.",
        noPaper: false,
        gallery: [
            shot("/produk/kemasan/soul-pink.webp", "Label pink pada kemasan"),
            shot("/produk/kemasan/soul-biru.webp", "Label biru pada kemasan"),
            shot("/produk/kemasan/soul-opened.webp", "Kemasan terbuka dengan label"),
            shot("/produk/kemasan/kaleng.webp", "Label pada tutup kaleng"),
        ],
        menuImage: "/produk/menu/kemasan.webp",
        uses: ["Tutup kaleng dan jar", "Segel box", "Kemasan hadiah"],
        mats: ["Film White", "Film Silver", "Paper White"],
        calc: { shape: "Circle", w: 80, h: 80, material: "film_white", lam: "gloss", out: "sheet", arah: "arah_3", varian: "1" },
        cardColor: "#DCEEFB",
        cardImage: "/produk-lain/kemasan.webp",
    }),
    label({
        slug: "label-barcode",
        name: "Label Barcode",
        short: "Gampang di-scan di kasir",
        lead: "Label berisi barcode, QR, dan informasi produk yang siap masuk retail. Cetak tajam supaya mudah dipindai di kasir.",
        noPaper: false,
        gallery: [
            shot("/produk/barcode/madre.webp", "Produk dengan label barcode"),
            shot("/produk/barcode/madre-label.webp", "Detail label barcode"),
        ],
        menuImage: "/produk/menu/barcode.webp",
        uses: ["Barcode retail", "QR ke website atau katalog", "Label info dan komposisi"],
        mats: ["Paper White", "Film White"],
        calc: { shape: "Rectangle", w: 50, h: 30, material: "paper_white", lam: "matte", out: "roll", arah: "arah_3", varian: "1" },
        cardColor: "#FFE6CC",
        cardImage: "/produk-lain/barcode.webp",
    }),
    {
        kind: "mesin",
        slug: "mesin-labelling",
        name: "Mesin Labelling",
        short: "Nempel label jadi cepat dan rapi",
        title: "Mesin Labelling",
        lead: "Mesin labelling manual dan semi-otomatis untuk botol bulat, dengan pilihan Date Coder dan sensor label transparan. Harga tetap, tanpa hitung-hitungan.",
        gallery: [
            shot("/produk/mesin/semi-auto.webp", "Mesin labelling semi-otomatis"),
            shot("/produk/mesin/sensor-transparan.webp", "Mesin labelling dengan sensor label transparan"),
            shot("/produk/mesin/date-coder.webp", "Mesin labelling dengan date coder"),
            shot("/produk/mesin/full-addons.webp", "Mesin labelling dengan date coder dan sensor"),
            shot("/produk/mesin/manual.webp", "Mesin labelling manual"),
        ],
        menuImage: "/produk/menu/mesin.webp",
        uses: ["Botol bulat dan tabung", "Produksi harian UMKM", "Label dengan date coder"],
        models: [
            { name: "Manual ZS-50P", sub: "Tanpa listrik", gallery: 4, feat: ["Tidak perlu listrik", "Mudah dioperasikan", "Bobot ringan", "Pemasangan mudah"], sale: 3_125_000, regular: 3_500_000 },
            { name: "Semi-Auto ZS-TB50", sub: "Standar", gallery: 0, feat: ["Semi otomatis", "Daya lebih hemat", "Setup mesin mudah", "Hemat waktu"], sale: 10_885_000, regular: 11_440_000 },
            { name: "Semi-Auto + Date Coder", sub: "Cetak tanggal produksi", gallery: 2, feat: ["Semi otomatis", "Date coder", "Setup mesin mudah", "Hemat waktu"], sale: 16_200_000, regular: 17_000_000 },
            { name: "Semi-Auto + Sensor Transparan", sub: "Label bening", gallery: 1, feat: ["Semi otomatis", "Sensor label transparan", "Setup mesin mudah", "Hemat waktu"], sale: 20_000_000, regular: 21_000_000 },
            { name: "Semi-Auto Full Add-ons", sub: "Date coder + sensor", gallery: 3, feat: ["Semi otomatis", "Date coder", "Sensor label transparan", "Hemat waktu"], sale: 25_000_000, regular: 26_200_000 },
        ],
        note: "Harga tetap per unit. Konsultasikan dulu pilihan model dengan tim kami.",
        faq: [
            { q: "Apa bedanya manual dan semi-auto?", a: "Mesin manual tidak memerlukan listrik dan paling terjangkau. Semi-auto lebih hemat waktu untuk produksi harian. Kedua tipe dipakai untuk botol bulat." },
            { q: "Untuk apa Date Coder dan sensor transparan?", a: "Date Coder mencetak tanggal pada label. Sensor label transparan membantu mesin membaca label bening." },
            { q: "Apakah bisa konsultasi sebelum beli?", a: "Bisa. Kirim pesan lewat tombol di atas dan tim kami bantu memilih model yang sesuai produkmu." },
        ],
        cardColor: "#DDF1E4",
        cardImage: "/produk-lain/mesin-labelling.webp",
    },
    {
        kind: "pouch",
        slug: "standing-pouch",
        name: "Standing Pouch",
        short: "Sudah termasuk cetak desainmu",
        title: "Standing Pouch",
        lead: "Kemasan berdiri untuk camilan, granola, dan suplemen.",
        gallery: [
            shot("/produk/standing-pouch/granola.webp", "Standing pouch granola"),
            shot("/produk/standing-pouch/kebun.webp", "Standing pouch camilan"),
            shot("/produk/standing-pouch/tas.webp", "Standing pouch dengan desain custom"),
            shot("/produk/standing-pouch/alu.webp", "Standing pouch bahan ALU"),
            shot("/produk/standing-pouch/vmpet.webp", "Standing pouch bahan VMPET"),
            shot("/produk/standing-pouch/transparan.webp", "Standing pouch transparan"),
        ],
        menuImage: "/produk/menu/standing-pouch.webp",
        uses: ["Granola dan camilan", "Suplemen dan whey protein", "Keripik buah"],
        bahan: [
            { id: "ALU", image: "/produk/standing-pouch/alu.webp" },
            { id: "VMPET", image: "/produk/standing-pouch/vmpet.webp" },
            { id: "Transparent", image: "/produk/standing-pouch/transparan.webp" },
        ],
        ukuran: [
            { id: "Small", sub: "130 × 210" },
            { id: "Medium", sub: "160 × 250" },
            { id: "Large", sub: "180 × 290" },
        ],
        prices: {
            "ALU|Small": 3650, "ALU|Medium": 4410, "ALU|Large": 5395,
            "VMPET|Small": 3345, "VMPET|Medium": 4195, "VMPET|Large": 5125,
            "Transparent|Small": 3355, "Transparent|Medium": 3940, "Transparent|Large": 5140,
        },
        faq: [
            { q: "Berapa minimum pesanannya?", a: "Minimum 1.000 pcs untuk satu desain, lalu kelipatan 500 pcs. Total harga adalah harga per pcs dikali jumlah." },
            { q: "Kenapa ada batch gabungan?", a: "Pouch dicetak sekaligus dalam jumlah besar. Pesanan bahan dan ukuran yang sama dikumpulkan sampai batch penuh, jadi kamu tidak perlu membeli sebanyak satu batch." },
            { q: "Kapan pouch dikirim?", a: "21 hari kerja setelah batch penuh dan desainmu disetujui." },
            { q: "Bagaimana pembayarannya?", a: "DP 50% saat checkout, sisanya saat batch penuh. Kalau 14 hari kerja sejak DP dibayar batch belum penuh, kamu bisa tetap menunggu atau minta DP kembali penuh." },
            { q: "Bahan mana yang cocok?", a: "ALU dan VMPET melindungi isi dari cahaya, Transparent memperlihatkan isi produk. Tim kami bisa bantu memilih sesuai produkmu." },
            { q: "Perlu label terpisah?", a: "Tidak perlu: desainmu dicetak langsung di pouch." },
        ],
        cardColor: "#FFE1E7",
        cardImage: "/produk-lain/standing-pouch.webp",
    },
];

export const pouchBatch = {
    min: 1000,
    step: 500,
    dp: 0.5,
    waitDays: 14,
    leadDays: 21,
    cap: { Small: 7000, Medium: 6000, Large: 5000 } as Record<PouchUkuran, number>,
    filled: {
        "ALU|Small": 4500, "ALU|Medium": 2000, "ALU|Large": 1500,
        "VMPET|Small": 3000, "VMPET|Medium": 3500, "VMPET|Large": 500,
        "Transparent|Small": 5500, "Transparent|Medium": 2500, "Transparent|Large": 3000,
    } as Record<`${PouchBahan}|${PouchUkuran}`, number>,
};

export const getProduk = (slug: string) => produkPages.find((page) => page.slug === slug);

export const relatedProduk = (slug: string) => produkPages.filter((page) => page.slug !== slug);

export const pouchQtyOk = (qty: number) => Number.isInteger(qty) && qty >= pouchBatch.min && qty % pouchBatch.step === 0;
