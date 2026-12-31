import type { Metadata } from "next";
import { QuotesPage } from "@/containers/dashboard/QuotesPage";

export const metadata: Metadata = {
    title: "Penawaran | KitaLabel",
    description: "Kelola penawaran baru dan harga khusus untuk pesanan ulang Anda.",
};

export default function Page() {
    return <QuotesPage />;
}
