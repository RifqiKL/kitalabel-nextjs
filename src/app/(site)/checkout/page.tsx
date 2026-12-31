import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutPage } from "@/containers/checkout/CheckoutPage";

export const metadata: Metadata = {
    title: "Checkout | KitaLabel",
    description: "Isi data pemesan, pilih pengiriman, dan metode bayar.",
};

export default function Page() {
    return (
        <Suspense fallback={<p className="px-4 pt-28 text-sm text-[#62666D]">Memuat checkout…</p>}>
            <CheckoutPage />
        </Suspense>
    );
}
