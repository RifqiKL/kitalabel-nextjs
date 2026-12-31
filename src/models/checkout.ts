import { z } from "zod";

export const checkoutSchema = z.object({
    first: z.string().trim().min(1, "Isi nama depan."),
    last: z.string().trim().min(1, "Isi nama belakang."),
    phone: z.string().trim().refine((value) => /^(\+?62|0)\d{8,13}$/.test(value.replace(/[\s()-]/g, "")), "Isi nomor WhatsApp aktif, contoh 081234567890."),
    email: z.string().trim().regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Format email belum benar, contoh nama@email.com."),
    address: z.string().trim().min(8, "Tulis alamat lengkap dengan nama jalan dan nomor."),
    province: z.string().trim().min(1, "Pilih provinsi."),
    city: z.string().trim().min(1, "Isi kota atau kabupaten."),
    postcode: z.string().trim().regex(/^\d{5}$/, "Kode pos berisi 5 angka."),
    notes: z.string().trim().max(300, "Catatan maksimal 300 karakter."),
});

export type CheckoutForm = z.infer<typeof checkoutSchema>;

export type CheckoutDraft = {
    customer: CheckoutForm;
    courierId: string;
    courierName: string;
    paymentId: string;
    paymentName: string;
    voucherCode: string;
    voucherAmount: number;
    shippingCost: number;
    subtotal: number;
    tax: number;
    total: number;
    itemCount: number;
    quantity: number;
};
