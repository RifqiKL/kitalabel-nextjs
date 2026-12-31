export const PROVINCES = [
    "Aceh", "Sumatera Utara", "Sumatera Barat", "Riau", "Kepulauan Riau", "Jambi", "Sumatera Selatan",
    "Bangka Belitung", "Bengkulu", "Lampung", "DKI Jakarta", "Jawa Barat", "Banten", "Jawa Tengah", "DI Yogyakarta",
    "Jawa Timur", "Bali", "Nusa Tenggara Barat", "Nusa Tenggara Timur", "Kalimantan Barat", "Kalimantan Tengah",
    "Kalimantan Selatan", "Kalimantan Timur", "Kalimantan Utara", "Sulawesi Utara", "Gorontalo", "Sulawesi Tengah",
    "Sulawesi Barat", "Sulawesi Selatan", "Sulawesi Tenggara", "Maluku", "Maluku Utara", "Papua", "Papua Barat",
    "Papua Barat Daya", "Papua Selatan", "Papua Tengah", "Papua Pegunungan",
] as const;

export const COURIERS = [
    { id: "jne", name: "JNE Reguler", eta: "2 sampai 4 hari kerja", price: 24000, pickup: false },
    { id: "sicepat", name: "SiCepat Reguler", eta: "2 sampai 3 hari kerja", price: 22000, pickup: false },
    { id: "jtr", name: "JNE Trucking", eta: "4 sampai 7 hari kerja, untuk paket berat", price: 55000, pickup: false },
    { id: "pickup", name: "Ambil sendiri", eta: "Pengambilan diatur oleh customer", price: 0, pickup: true },
] as const;

export type PaymentMethod = {
    id: string;
    name: string;
    detail: string;
    logos: string[];
};

export const PAYMENT_GROUPS: { label: string; methods: PaymentMethod[] }[] = [
    {
        label: "QRIS",
        methods: [{ id: "qris", name: "QRIS", detail: "Scan dari aplikasi bank atau e-wallet", logos: ["QRIS"] }],
    },
    {
        label: "Virtual account",
        methods: [
            { id: "bca_va", name: "BCA", detail: "", logos: ["BCA"] },
            { id: "bni_va", name: "BNI", detail: "", logos: ["BNI"] },
            { id: "bri_va", name: "BRI", detail: "", logos: ["BRI"] },
            { id: "mandiri_va", name: "Mandiri", detail: "", logos: ["Mandiri"] },
            { id: "permata_va", name: "Permata", detail: "", logos: ["Permata"] },
        ],
    },
    {
        label: "E-wallet",
        methods: [
            { id: "gopay", name: "GoPay", detail: "", logos: ["GoPay"] },
            { id: "shopeepay", name: "ShopeePay", detail: "", logos: ["ShopeePay"] },
        ],
    },
    {
        label: "Kartu",
        methods: [{ id: "credit_card", name: "Kartu kredit", detail: "Data kartu diisi di langkah berikutnya", logos: ["VISA", "Mastercard"] }],
    },
];

export const PROTOTYPE_VOUCHER = { code: "KITLAB2026", value: 150000 };

export const courierById = (id: string) => COURIERS.find((courier) => courier.id === id);
export const paymentById = (id: string) => PAYMENT_GROUPS.flatMap((group) => group.methods).find((method) => method.id === id);

export function addressReady(values: { province: string; city: string; postcode: string }) {
    return Boolean(values.province.trim() && values.city.trim() && /^\d{5}$/.test(values.postcode.trim()));
}
