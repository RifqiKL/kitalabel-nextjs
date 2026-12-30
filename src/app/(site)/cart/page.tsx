import type { Metadata } from "next";
import { Suspense } from "react";
import { CartPage } from "@/containers/cart/CartPage";

export const metadata: Metadata = {
    title: "Keranjang | KitaLabel",
    description: "Periksa desain, spesifikasi, dan jumlah sebelum checkout.",
};

export default function Page() {
    return (
        <Suspense fallback={<p className="px-4 pt-28 text-sm text-[#62666D]">Memuat keranjang…</p>}>
            <CartPage />
        </Suspense>
    );
}
