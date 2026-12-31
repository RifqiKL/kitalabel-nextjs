import type { Metadata } from "next";
import { DashboardHome } from "@/containers/dashboard/DashboardHome";

export const metadata: Metadata = {
    title: "Dashboard | KitaLabel",
    description: "Ringkasan akun, pesanan, dan profil KitaLabel.",
};

export default function Page() {
    return <DashboardHome />;
}
