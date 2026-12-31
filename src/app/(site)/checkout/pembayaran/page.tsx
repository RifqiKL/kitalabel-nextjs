import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentPage } from "@/containers/checkout/PaymentPage";

export const metadata: Metadata = {
    title: "Pembayaran | KitaLabel",
    description: "Simulasi pembayaran pesanan KitaLabel.",
};

export default function Page() {
    return (
        <Suspense fallback={<p className="px-4 pt-28 text-sm text-[#62666D]">Memuat pembayaran…</p>}>
            <PaymentPage />
        </Suspense>
    );
}
