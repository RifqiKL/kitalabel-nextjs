export const waLink = (text: string) =>
    `https://api.whatsapp.com/send/?phone=628118588583&text=${encodeURIComponent(text)}`;

export const PRICE_DATE = "10 Desember 2026";

export type MaterialIcon =
    | "file-check"
    | "layers"
    | "sparkles"
    | "droplet"
    | "shapes"
    | "snowflake"
    | "palette"
    | "tag"
    | "zap"
    | "headset"
    | "package"
    | "truck";

export type DetailGroup = "bahan" | "finishing" | "packing";

export type MaterialSlug =
    | "paper-white"
    | "synthetic-paper"
    | "film-white"
    | "film-silver"
    | "film-transparan"
    | "pearlized"
    | "clear-on-clear";

export type FinishingSlug = "glossy" | "doff";
export type PackingSlug = "roll" | "sheet";

type UseSlug = "label-makanan" | "label-minuman" | "label-kosmetik" | "label-kemasan" | "label-barcode" | "label-obat" | "mesin-labelling" | "cetak-sampel";

type DetailBase = {
    name: string;
    short?: string;
    tag: string;
    buy: UseSlug;
    h1: string;
    lead: string;
    hero: string;
    card?: string;
    contain?: boolean;
    gallery: { src: string; alt: string }[];
    points: { icon: MaterialIcon; title: string; text: string }[];
    uses: { slug: UseSlug; title: string; text: string; image: string }[];
    about: { q: string; a: string[] }[];
};

export type MaterialPage = DetailBase & {
    group: "bahan";
    slug: MaterialSlug;
    swatch: string;
    zoom: number;
    at: string;
    water: boolean;
    api: "paper_white" | "film_white" | "film_silver" | "film_trans" | null;
    size?: { w: number; h: number };
    price?: number;
    note?: { text: string; to: MaterialSlug; cta: string };
};

export type FinishingPage = DetailBase & {
    group: "finishing";
    slug: FinishingSlug;
    short: string;
    icon: MaterialIcon;
    finishing: "gloss" | "matte";
    water: "ikut";
};

export type PackingPage = DetailBase & {
    group: "packing";
    slug: PackingSlug;
    short: string;
    icon: MaterialIcon;
    water: "ikut";
};

export type DetailPage = MaterialPage | FinishingPage | PackingPage;

const uses = {
    makanan: "/material/uses/makanan.webp",
    minuman: "/material/uses/minuman.webp",
    kosmetik: "/material/uses/kosmetik.webp",
    kemasan: "/material/uses/kemasan.webp",
    barcode: "/material/uses/barcode.webp",
    obat: "/material/uses/obat.webp",
    mesin: "/material/uses/mesin.webp",
    sampel: "/material/uses/sampel.webp",
} as const;

const gallery = (folder: string, slug: string, name: string, count: number) =>
    Array.from({ length: count }, (_, index) => ({
        src: `/${folder}/gallery/${slug}-${index + 1}.webp`,
        alt: `Contoh ${name.toLowerCase()} ${index + 1}`,
    }));

export const materialPages: MaterialPage[] = [
    {
        group: "bahan",
        slug: "paper-white",
        name: "Paper White",
        tag: "Matte, hasil cetak tajam",
        swatch: "/material/switch/paper-white.webp",
        zoom: 2,
        at: "5.3% 25%",
        water: false,
        api: "paper_white",
        buy: "label-kemasan",
        size: { w: 80, h: 50 },
        price: 1656,
        h1: "Cetak sticker paper profesional",
        lead: "Label putih bersih dan serbaguna dengan hasil cetak yang tajam dan mudah dibaca.",
        hero: "/material/hero/paper-white.webp",
        gallery: gallery("material", "paper-white", "label paper white", 5),
        points: [
            { icon: "file-check", title: "Putih bersih", text: "Tulisan dan gambar terlihat jelas di atas kertas berkualitas." },
            { icon: "layers", title: "Pilihan tekstur", text: "Kasar, halus, elegan, atau rustic." },
            { icon: "sparkles", title: "Bisa dilaminasi", text: "Glossy atau doff, sesuai kesan yang kamu mau." },
        ],
        uses: [
            { slug: "label-makanan", title: "Makanan kering", text: "Camilan dan bahan makanan yang disimpan kering.", image: uses.makanan },
            { slug: "label-kemasan", title: "Kemasan dan box", text: "Kardus, hampers, dan stiker segel.", image: uses.kemasan },
            { slug: "label-barcode", title: "Barcode dan info", text: "Label kode dan keterangan produk.", image: uses.barcode },
        ],
        note: { text: "Butuh yang lebih kuat dengan harga lebih hemat? Bahan film juga tahan air.", to: "film-white", cta: "Lihat Film White" },
        about: [
            { q: "Apa itu sticker paper?", a: ["Sticker paper putih adalah bahan kertas yang paling umum dipakai untuk label. Tinta menempel tajam dan jelas, dan bisa diberi laminasi matte atau glossy sesuai desain."] },
            { q: "Matte atau glossy?", a: ["Glossy membuat warna terlihat cerah dan menonjol di rak, cocok untuk desain dengan banyak detail dan kontras.", "Matte tidak memantulkan cahaya, lebih mudah dibaca, dan cocok untuk desain bernuansa netral atau banyak teks."] },
        ],
    },
    {
        group: "bahan",
        slug: "synthetic-paper",
        name: "Synthetic Paper",
        tag: "Kuat dan tidak mudah sobek",
        swatch: "/material/switch/synthetic-paper.webp",
        zoom: 1.62,
        at: "9.3% 7.7%",
        water: true,
        api: null,
        buy: "label-kemasan",
        h1: "Halus seperti kertas, kuat di segala kondisi",
        lead: "Synthetic Paper (yupo) dibuat dari bahan yang ramah lingkungan, tahan air, dan tidak mudah sobek.",
        hero: "/material/hero/synthetic-paper.webp",
        gallery: gallery("material", "synthetic-paper", "label synthetic paper", 2),
        points: [
            { icon: "droplet", title: "Tahan air dan minyak", text: "Juga tahan terhadap bahan kimia dan pelarut." },
            { icon: "shapes", title: "Tidak mudah sobek", text: "Lebih kuat dari kertas biasa, dengan perekat yang kuat." },
            { icon: "file-check", title: "Bisa ditulis atau dicoret", text: "Permukaannya halus seperti kertas, jadi mudah diberi catatan tangan." },
            { icon: "sparkles", title: "Matte tanpa laminasi", text: "Tetap tahan sobek dan tahan gesek." },
        ],
        uses: [
            { slug: "label-kosmetik", title: "Parfum dan kosmetik", text: "Botol dan kemasan yang sering disentuh.", image: uses.kosmetik },
            { slug: "label-kemasan", title: "Kemasan produk", text: "Informasi tetap terbaca lebih lama.", image: uses.kemasan },
            { slug: "label-barcode", title: "Barcode dan industri", text: "Label PLN, barcode, dan kebutuhan industri.", image: uses.barcode },
        ],
        about: [
            { q: "Apa bedanya dengan kertas biasa?", a: ["Selain tahan air dan sobekan, permukaannya halus sehingga hasil cetak tajam dan cerah. Harganya bisa sedikit lebih tinggi daripada kertas, tetapi label tidak perlu sering diganti."] },
        ],
    },
    {
        group: "bahan",
        slug: "film-white",
        name: "Film White",
        tag: "Tahan air dan minyak",
        swatch: "/material/switch/film-white.webp",
        zoom: 2,
        at: "5% 24.4%",
        water: true,
        api: "film_white",
        buy: "label-minuman",
        size: { w: 60, h: 90 },
        price: 1143,
        h1: "Label film putih yang tahan suhu ekstrem",
        lead: "Film berkualitas tinggi dengan warna putih bersih, untuk produk yang kena air, minyak, atau masuk freezer.",
        hero: "/material/hero/film-white.webp",
        gallery: gallery("material", "film-white", "label film white", 5),
        points: [
            { icon: "droplet", title: "Tahan air dan minyak", text: "Juga tahan goresan dan alkohol." },
            { icon: "snowflake", title: "Tahan sampai -20°C", text: "Aman untuk freezer dan microwave." },
            { icon: "palette", title: "Warna tajam", text: "Cerah dan menarik perhatian di rak toko." },
            { icon: "shapes", title: "Tidak mudah sobek", text: "Lebih awet dibanding label kertas." },
        ],
        uses: [
            { slug: "label-minuman", title: "Minuman", text: "Botol yang disimpan dingin.", image: uses.minuman },
            { slug: "label-makanan", title: "Makanan", text: "Toples dan kemasan beku.", image: uses.makanan },
            { slug: "label-kosmetik", title: "Kecantikan dan kesehatan", text: "Produk yang dipakai di kamar mandi.", image: uses.kosmetik },
        ],
        about: [
            { q: "Perlu laminasi?", a: ["Bisa dilaminasi glossy atau doff untuk perlindungan tambahan. Pada beberapa mesin cetak, film juga bisa dicetak tanpa laminasi dan tetap tahan lama."] },
            { q: "Apa bedanya dengan label kertas?", a: ["Label kertas cocok untuk kebutuhan yang tidak perlu daya tahan tinggi. Film dipakai saat kemasan sering lembap, basah, atau tergesek."] },
        ],
    },
    {
        group: "bahan",
        slug: "film-silver",
        name: "Film Silver",
        tag: "Efek metalik yang premium",
        swatch: "/material/switch/film-silver.webp",
        zoom: 2,
        at: "6.3% 29.1%",
        water: true,
        api: "film_silver",
        buy: "label-kosmetik",
        size: { w: 60, h: 90 },
        price: 1263,
        h1: "Desain lebih mencolok dengan film silver",
        lead: "Permukaan metalik yang berkilau, tetap tahan di berbagai kondisi.",
        hero: "/material/hero/film-silver.webp",
        gallery: gallery("material", "film-silver", "label film silver", 5),
        points: [
            { icon: "sparkles", title: "Efek metalik", text: "Berkilau dan elegan tanpa tambahan foil." },
            { icon: "droplet", title: "Tahan air dan minyak", text: "Cocok untuk produk yang sering lembap." },
            { icon: "snowflake", title: "Tahan sampai -20°C", text: "Aman untuk produk dingin." },
        ],
        uses: [
            { slug: "label-kosmetik", title: "Kosmetik dan perawatan", text: "Memberi kesan premium di rak.", image: uses.kosmetik },
            { slug: "label-makanan", title: "Makanan", text: "Kemasan yang perlu menonjol.", image: uses.makanan },
            { slug: "label-minuman", title: "Minuman", text: "Botol edisi khusus dan premium.", image: uses.minuman },
        ],
        about: [
            { q: "Silver dari bahan atau dari foil?", a: ["Bahan silver (PP atau vinyl) sudah metalik, jadi tidak perlu finishing khusus dan lebih hemat. Foil ditempel di atas label cetak untuk efek yang lebih dramatis, dengan biaya produksi yang biasanya lebih tinggi."] },
            { q: "Tips desain", a: ["Pakai warna kontras untuk logo dan informasi penting. Permukaannya memantulkan cahaya, jadi hindari warna yang terlalu terang karena bisa sulit dibaca."] },
        ],
    },
    {
        group: "bahan",
        slug: "film-transparan",
        name: "Film Transparan",
        tag: "Isi produk terlihat",
        swatch: "/material/switch/film-transparan.webp",
        zoom: 2,
        at: "5% 26.6%",
        water: true,
        api: "film_trans",
        buy: "label-minuman",
        size: { w: 60, h: 90 },
        price: 1222,
        h1: "Isi produk terlihat dengan stiker transparan",
        lead: "Label menyatu dengan kemasan, memberi kesan bersih dan modern.",
        hero: "/material/hero/film-transparan.webp",
        gallery: gallery("material", "film-transparan", "label film transparan", 6),
        points: [
            { icon: "droplet", title: "Tahan air dan minyak", text: "Kemasan tetap terlihat bersih." },
            { icon: "snowflake", title: "Tahan suhu ekstrem", text: "Untuk produk dingin maupun hangat." },
            { icon: "shapes", title: "Menyatu dengan kemasan", text: "Logo dan teks tampil tanpa latar yang mencolok." },
        ],
        uses: [
            { slug: "label-minuman", title: "Minuman botol", text: "Botol kaca atau plastik yang isinya jadi daya tarik.", image: uses.minuman },
            { slug: "label-kosmetik", title: "Parfum dan serum", text: "Kesan mewah pada botol bening.", image: uses.kosmetik },
            { slug: "label-makanan", title: "Madu dan saus", text: "Isi produk terlihat dari depan.", image: uses.makanan },
        ],
        about: [
            { q: "Kapan memilih transparan?", a: ["Pilih saat warna atau tekstur isi produk ikut menjual, misalnya jus, parfum, atau madu, dan permukaan kemasannya halus."] },
        ],
    },
    {
        group: "bahan",
        slug: "pearlized",
        name: "Film Pearlized",
        tag: "Kilau mutiara yang elegan",
        swatch: "/material/switch/pearlized.webp",
        zoom: 1.62,
        at: "9.3% 14.5%",
        water: true,
        api: null,
        buy: "label-kosmetik",
        h1: "Kilau mutiara yang halus untuk produk premium",
        lead: "Efek kilau lembut yang membuat produkmu terlihat berkelas tanpa desain berlebihan.",
        hero: "/material/hero/pearlized.webp",
        gallery: gallery("material", "pearlized", "label film pearlized", 6),
        points: [
            { icon: "sparkles", title: "Kilau mutiara", text: "Berpendar halus saat kena cahaya." },
            { icon: "droplet", title: "Tahan air dan minyak", text: "Aman untuk produk kamar mandi." },
            { icon: "shapes", title: "Tahan gores", text: "Warna tidak mudah pudar." },
        ],
        uses: [
            { slug: "label-kosmetik", title: "Body care dan skincare", text: "Botol, jar, dan kemasan krim.", image: uses.kosmetik },
            { slug: "label-minuman", title: "Minuman premium", text: "Botol edisi khusus.", image: uses.minuman },
            { slug: "label-kemasan", title: "Hampers dan hadiah", text: "Kotak hadiah yang ingin terasa eksklusif.", image: uses.kemasan },
        ],
        about: [
            { q: "Bahan apa yang dipakai?", a: ["Label pearlized tahan lama dan tahan gores. Tim kami akan menyarankan jenisnya sesuai kemasan dan isi produkmu."] },
        ],
    },
    {
        group: "bahan",
        slug: "clear-on-clear",
        name: "Clear on Clear",
        tag: "Menyatu dengan kemasan bening",
        swatch: "/material/switch/clear-on-clear.webp",
        zoom: 1.62,
        at: "25% 22%",
        water: true,
        api: null,
        buy: "label-kosmetik",
        h1: "Cetak sticker clear, menyatu sempurna dengan kemasan",
        lead: "Label clear on clear dirancang untuk menyatu dengan kemasan, menjaga tampilan produk tetap alami.",
        hero: "/material/hero/clear-on-clear.webp",
        gallery: gallery("material", "clear-on-clear", "label clear on clear", 5),
        points: [
            { icon: "shapes", title: "Tampilan no label look", text: "Label nyaris tak terlihat, hasilnya seperti dicetak langsung di kemasan." },
            { icon: "layers", title: "Menyatu dengan kemasan", text: "Cocok untuk produk berwarna cerah atau bening." },
            { icon: "sparkles", title: "Tampilan lebih elegan", text: "Produk terlihat natural sekaligus tahan lama." },
        ],
        uses: [
            { slug: "label-kosmetik", title: "Kosmetik", text: "Kesan premium tanpa latar label yang mencolok.", image: uses.kosmetik },
            { slug: "label-minuman", title: "Minuman", text: "Botol bening yang isinya tetap terlihat.", image: uses.minuman },
            { slug: "label-kemasan", title: "Kemasan premium", text: "Kemasan yang ingin tampil bersih dan elegan.", image: uses.kemasan },
        ],
        about: [
            { q: "Kapan memilih Clear on Clear?", a: ["Pilih saat label perlu menyatu dengan kemasan dan produk harus tetap terlihat alami, misalnya kosmetik, minuman, dan kemasan premium. Harga dan spesifikasi dihitung tim kami."] },
            { q: "Butuh bahan lebih hemat?", a: ["KitaLabel punya material plastik dengan harga lebih terjangkau. Konsultasikan kebutuhanmu dengan tim kami."] },
        ],
    },
];

export const whyItems: { icon: MaterialIcon; title: string; text: string }[] = [
    { icon: "tag", title: "Mulai dari 1 jutaan", text: "Pas untuk bisnis kecil, test market, atau varian musiman." },
    { icon: "palette", title: "Warna konsisten", text: "Detail tajam dan stabil di setiap batch, tinta tidak mudah pudar." },
    { icon: "zap", title: "Produksi mulai 5 hari kerja", text: "Dihitung setelah desain disetujui, jika pisau potong sudah tersedia." },
    { icon: "headset", title: "Satu tempat", text: "Konsultasi, desain, harga instan, sampai cetak." },
];

export const finishingPages: FinishingPage[] = [
    {
        group: "finishing",
        slug: "glossy",
        name: "Laminasi Glossy",
        short: "Glossy",
        tag: "Warna cerah dan berkilau",
        icon: "sparkles",
        finishing: "gloss",
        buy: "label-minuman",
        water: "ikut",
        h1: "Warna lebih hidup dengan laminasi glossy",
        lead: "Lapisan berkilau yang membuat warna terlihat cerah dan kemasan terkesan mewah.",
        hero: "/finishing/hero/glossy.webp",
        card: "/finishing/card/glossy.webp",
        gallery: gallery("finishing", "glossy", "laminasi glossy", 5),
        points: [
            { icon: "sparkles", title: "Berkilau", text: "Memantulkan cahaya dan menarik perhatian." },
            { icon: "palette", title: "Warna mencolok", text: "Detail dan kontras desain lebih keluar." },
            { icon: "shapes", title: "Melindungi dari gores", text: "Permukaan cetak lebih awet." },
        ],
        uses: [
            { slug: "label-kosmetik", title: "Kosmetik", text: "Kemasan yang ingin tampil eksklusif.", image: uses.kosmetik },
            { slug: "label-makanan", title: "Camilan", text: "Warna makanan terlihat menggugah.", image: uses.makanan },
            { slug: "label-minuman", title: "Minuman", text: "Label cerah di lemari pendingin.", image: uses.minuman },
        ],
        about: [
            { q: "Tahan air atau tidak?", a: ["Laminasi menambah perlindungan permukaan, tetapi ketahanan air label mengikuti bahannya. Untuk produk basah, pilih bahan film."] },
        ],
    },
    {
        group: "finishing",
        slug: "doff",
        name: "Laminasi Doff",
        short: "Doff",
        tag: "Tidak silau, lembut disentuh",
        icon: "layers",
        finishing: "matte",
        buy: "label-kosmetik",
        water: "ikut",
        h1: "Tampilan tenang dan elegan dengan laminasi doff",
        lead: "Lapisan tanpa kilap yang tidak silau dan terasa lembut saat disentuh.",
        hero: "/finishing/hero/doff.webp",
        gallery: gallery("finishing", "doff", "laminasi doff", 3),
        points: [
            { icon: "layers", title: "Tidak memantulkan cahaya", text: "Tetap mudah dibaca di bawah lampu terang." },
            { icon: "sparkles", title: "Kesan premium", text: "Lembut saat dipegang." },
            { icon: "shapes", title: "Tahan gores", text: "Label tetap rapi walau sering tergesek." },
        ],
        uses: [
            { slug: "label-kosmetik", title: "Kosmetik dan skincare", text: "Kesan lembut dan elegan.", image: uses.kosmetik },
            { slug: "label-makanan", title: "Makanan premium", text: "Tampilan natural dan rapi.", image: uses.makanan },
            { slug: "label-obat", title: "Obat dan suplemen", text: "Informasi mudah dibaca.", image: uses.obat },
        ],
        about: [
            { q: "Tahan air atau tidak?", a: ["Ketahanan air label mengikuti bahannya. Untuk produk yang lembap, pilih doff di atas bahan film."] },
        ],
    },
];

export const packingPages: PackingPage[] = [
    {
        group: "packing",
        slug: "roll",
        name: "Label Roll",
        short: "Roll",
        tag: "Untuk mesin aplikator",
        icon: "layers",
        buy: "label-minuman",
        water: "ikut",
        contain: true,
        h1: "Label roll untuk penempelan cepat dan massal",
        lead: "Label dalam gulungan yang bisa dipasang dengan mesin aplikator saat produksimu bertambah.",
        hero: "/packing/hero/roll.webp",
        gallery: gallery("packing", "roll", "label roll", 2),
        points: [
            { icon: "package", title: "Untuk jumlah besar", text: "Mendukung kebutuhan produksi massal." },
            { icon: "zap", title: "Penempelan otomatis", text: "Cocok dengan mesin labelling." },
            { icon: "truck", title: "Hemat waktu dan tenaga", text: "Lebih cepat daripada menempel satu per satu." },
        ],
        uses: [
            { slug: "label-minuman", title: "Minuman", text: "Ribuan botol per hari.", image: uses.minuman },
            { slug: "label-makanan", title: "Makanan", text: "Toples dan pouch dalam jumlah besar.", image: uses.makanan },
            { slug: "mesin-labelling", title: "Mesin labelling", text: "Pasangan label roll untuk lini produksi.", image: uses.mesin },
        ],
        about: [
            { q: "Kapan sebaiknya pakai roll?", a: ["Saat penempelan manual mulai memperlambat produksi. Label roll bisa langsung dipakai mesin pelabelan otomatis dan membuat hasil tempel lebih seragam."] },
            { q: "Bahannya apa saja?", a: ["Roll tersedia untuk bahan kertas maupun film. Arah gulungan dipilih saat menghitung harga, sesuaikan dengan mesinmu."] },
        ],
    },
    {
        group: "packing",
        slug: "sheet",
        name: "Label Sheet",
        short: "Sheet",
        tag: "Untuk ditempel manual",
        icon: "file-check",
        buy: "label-kemasan",
        water: "ikut",
        contain: true,
        h1: "Label sheet A3 untuk ditempel manual",
        lead: "Label dalam lembaran, praktis disimpan dan fleksibel untuk jumlah kecil.",
        hero: "/packing/hero/sheet.webp",
        gallery: gallery("packing", "sheet", "label sheet", 2),
        points: [
            { icon: "package", title: "Praktis disimpan", text: "Hemat ruang dan mudah diambil." },
            { icon: "palette", title: "Desain fleksibel", text: "Cocok untuk beberapa desain sekaligus." },
            { icon: "file-check", title: "Cetakan tajam", text: "Hasil rapi dan profesional." },
        ],
        uses: [
            { slug: "label-kemasan", title: "Bisnis yang baru mulai", text: "Jumlah kecil dengan biaya terjangkau.", image: uses.kemasan },
            { slug: "label-makanan", title: "Produk musiman", text: "Tidak ada sisa stok label setelah musim lewat.", image: uses.makanan },
            { slug: "cetak-sampel", title: "Uji coba desain", text: "Coba beberapa desain sebelum cetak banyak.", image: uses.sampel },
        ],
        about: [
            { q: "Bahan apa yang cocok?", a: ["Paper White untuk produk dalam ruangan yang kering. Film White untuk yang kena air atau minyak. Film Silver untuk kesan mewah. Film Transparan untuk menampilkan isi produk."] },
        ],
    },
];

export const groupLabel: Record<DetailGroup, string> = {
    bahan: "Bahan label",
    finishing: "Finishing",
    packing: "Packing",
};

export const getMaterial = (slug: string) => materialPages.find((page) => page.slug === slug);
export const getFinishing = (slug: string) => finishingPages.find((page) => page.slug === slug);
export const getPacking = (slug: string) => packingPages.find((page) => page.slug === slug);

export const pageHref = (page: DetailPage) =>
    page.group === "bahan" ? `/material/${page.slug}` : `/${page.group}/${page.slug}`;

export const pageLabel = (page: DetailPage) => page.short || page.name;

export const siblingsOf = (page: DetailPage): DetailPage[] => {
    if (page.group === "bahan") return materialPages;
    if (page.group === "finishing") return finishingPages;
    return packingPages;
};

export const calcHref = (page: DetailPage) => {
    if (page.group === "bahan" && page.api && page.size) {
        return `/produk/${page.buy}?material=${page.api}&finishing=gloss&w=${page.size.w}&h=${page.size.h}#calc`;
    }
    if (page.group === "finishing") return `/produk/${page.buy}?finishing=${page.finishing}#calc`;
    return `/produk/${page.buy}#calc`;
};

export const priceNote = (page: MaterialPage) => {
    if (!page.size) return "";
    const laminate = page.api === "paper_white" ? "" : ", laminasi glossy";
    return `1.000 pcs, label ${page.size.w} × ${page.size.h} mm, sheet, 1 desain${laminate}. Harga kalkulator per ${PRICE_DATE}.`;
};

export const galleryColumns = (count: number): 2 | 3 | 4 | 5 | 6 => {
    if (count < 3) return 2;
    if (count === 4) return 4;
    if (count === 5) return 5;
    if (count === 6) return 3;
    return 3;
};
