import type { LabelTemplate } from "@/models/design-studio";

export const FONTS = [
    "Poppins", "Roboto", "Arial", "Georgia", "Times New Roman", "Courier New",
    "Verdana", "Trebuchet MS", "Impact", "Abhaya Libre", "Acme", "Alfa Slab One",
    "Allura", "Caveat Brush", "Courgette", "Londrina Solid", "Mr Dafoe", "Oswald",
];

export const GOOGLE_FONTS_URL = "https://fonts.googleapis.com/css?family=Roboto:400,400i,700,700i|Poppins:400,400i,700,700i|Abhaya+Libre:400,400i,700,700i|Acme|Alfa+Slab+One|Allura|Caveat+Brush|Courgette|Londrina+Solid|Mr+Dafoe|Oswald:400,700&display=swap";

export const PHOTOS = [
    ["photos/organic-coffee-jar.webp", "Kopi organik"],
    ["photos/botanical-amber-jar.webp", "Jar botanical"],
    ["photos/curry-paste-jar.webp", "Bumbu kari"],
    ["photos/kraft-pouch.webp", "Pouch kraft"],
    ["photos/cookie-pouch.webp", "Pouch kue"],
    ["photos/chili-oil-jar.webp", "Chili oil"],
    ["photos/fried-shallot-jar.webp", "Bawang goreng"],
    ["photos/lemon-drink-bottle.webp", "Minuman lemon"],
    ["photos/orange-essential-oil.webp", "Essential oil oranye"],
    ["photos/organic-supplement-bottle.webp", "Botol suplemen"],
    ["photos/madre-pump-bottle.webp", "Madre pump bottle"],
    ["photos/madre-amber-pump.webp", "Madre amber pump"],
    ["photos/madre-product-collection.webp", "Koleksi Madre"],
    ["photos/essential-oil-collection.webp", "Koleksi essential oil"],
    ["photos/madre-skincare-collection.webp", "Koleksi skincare"],
    ["photos/skincare-bottles.webp", "Botol skincare"],
    ["photos/floral-round-tin.webp", "Kaleng floral"],
    ["photos/lyvia-purple-can.webp", "Lyvia ungu"],
    ["photos/lyvia-can.webp", "Lyvia"],
    ["photos/assorted-label-rolls.webp", "Koleksi roll label"],
    ["photos/white-label-roll.webp", "Roll label putih"],
    ["photos/yellow-label-roll.webp", "Roll label kuning"],
    ["photos/blue-label-roll.webp", "Roll label biru"],
    ["logos/dh-honey.webp", "Logo DH Honey"],
    ["patterns/geometric-triangles.svg", "Pola segitiga"],
].map(([path, name]) => ({ src: `/design-studio/${path}`, name }));

export const ICONS = [
    { name: "Daun", path: "M50 8C12 12 8 52 24 76C48 94 88 70 90 10C76 10 62 8 50 8ZM24 88L72 30L30 90Z" },
    { name: "Bintang", path: "M50 5L63 35L96 38L71 60L79 93L50 76L21 93L29 60L4 38L37 35Z" },
    { name: "Hati", path: "M50 88C40 78 8 55 8 32C8 8 36 4 50 24C64 4 92 8 92 32C92 55 60 78 50 88Z" },
    { name: "Tetesan", path: "M50 5C40 25 18 43 18 62A32 32 0 0 0 82 62C82 43 60 25 50 5Z" },
    { name: "Mahkota", path: "M10 28L30 48L50 15L70 48L90 28L80 78H20ZM20 85H80V94H20Z" },
    { name: "Kopi", path: "M12 28H72V70Q72 88 52 88H32Q12 88 12 70ZM78 35H84Q98 35 98 51Q98 68 78 68ZM78 44V59H83Q89 59 89 51Q89 44 83 44ZM35 5H43V22H35ZM53 5H61V22H53Z" },
    { name: "Bunga", path: "M50 5C65 5 65 24 62 30C78 17 94 30 84 43C80 48 74 50 70 51C94 55 94 76 76 78C68 78 64 73 61 70C68 94 43 101 39 82C38 77 39 73 39 70C22 88 5 72 15 59C19 54 25 52 30 50C5 43 10 20 27 22C34 23 38 28 40 31C37 17 40 5 50 5Z" },
    { name: "Petir", path: "M57 4L15 55H43L35 96L86 40H56Z" },
    { name: "Centang", path: "M50 4A46 46 0 1 0 50 96A46 46 0 1 0 50 4ZM43 70L23 50L31 42L43 54L70 27L78 35Z" },
];

export const TEMPLATES: LabelTemplate[] = [
    { id: "coffee", name: "Kopi Nusantara", category: "Minuman", eyebrow: "ROASTED WITH LOVE", title: "Kopi\nNusantara", subtitle: "100% ARABICA · 250 G", background: "#3d2b22", foreground: "#fff4dc", accent: "#d9a066", font: "Georgia", icon: "Kopi" },
    { id: "honey", name: "Madu Alami", category: "Makanan", eyebrow: "PURE & NATURAL", title: "Madu Alami", subtitle: "DARI LEBAH PILIHAN", background: "#fff3cf", foreground: "#70430e", accent: "#e5a52b", font: "Abhaya Libre", icon: "Bunga" },
    { id: "botanical", name: "Botanical Serum", category: "Kosmetik", eyebrow: "DAILY CARE", title: "Botanical", subtitle: "NATURAL FACE SERUM", background: "#e5ecdf", foreground: "#284b38", accent: "#6f9471", font: "Georgia", icon: "Daun" },
    { id: "chili", name: "Sambal Pedas", category: "Makanan", eyebrow: "RESEP RUMAHAN", title: "SAMBAL", subtitle: "PEDAS NIKMAT · 150 G", background: "#b83b28", foreground: "#fff5e6", accent: "#f4b860", font: "Oswald", icon: "Petir" },
    { id: "lemon", name: "Lemon Fresh", category: "Minuman", eyebrow: "FRESHLY MADE", title: "Lemon Fresh", subtitle: "100% NATURAL JUICE", background: "#fff8b8", foreground: "#315b32", accent: "#e5bd24", font: "Courgette", icon: "Tetesan" },
    { id: "handmade", name: "Handmade", category: "Umum", eyebrow: "MADE FOR YOU", title: "Handmade", subtitle: "WITH LOVE & CARE", background: "#f7e5e5", foreground: "#793e49", accent: "#c77d86", font: "Allura", icon: "Hati" },
    { id: "premium", name: "Premium Collection", category: "Umum", eyebrow: "EST. 2026", title: "PREMIUM", subtitle: "SPECIAL COLLECTION", background: "#1d2430", foreground: "#f5dfb0", accent: "#c6a568", font: "Georgia", icon: "Mahkota" },
    { id: "herbal", name: "Jamu Herbal", category: "Minuman", eyebrow: "WARISAN ALAM", title: "Jamu Herbal", subtitle: "BAHAN ALAMI PILIHAN", background: "#e9f0d2", foreground: "#4b5725", accent: "#9ca94e", font: "Abhaya Libre", icon: "Daun" },
];

export const TEXT_STYLES = [
    { name: "Classic", text: "Classic", font: "Georgia", size: 0.13, weight: "bold", color: "#333333" },
    { name: "Handwritten", text: "With love", font: "Allura", size: 0.16, weight: "normal", color: "#a34d35" },
    { name: "Bold", text: "FRESH", font: "Oswald", size: 0.16, weight: "bold", color: "#ff8a00" },
    { name: "Minimal", text: "SIMPLE", font: "Poppins", size: 0.09, weight: "normal", color: "#315b48" },
];
