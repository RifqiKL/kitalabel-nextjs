import type { Metadata } from "next";
import { OrdersPage } from "@/containers/dashboard/OrdersPage";

export const metadata: Metadata = {
    title: "Pesanan | KitaLabel",
    description: "Kelola, lacak, dan pesan ulang seluruh order Anda.",
};

export default function Page() {
    return <OrdersPage />;
}
