import type { Metadata } from "next";
import { BusinessPage } from "@/containers/dashboard/BusinessPage";

export const metadata: Metadata = {
    title: "Profil Bisnis | KitaLabel",
    description: "Lengkapi data bisnis agar penawaran dan rekomendasi bahan lebih tepat.",
};

export default function Page() {
    return <BusinessPage />;
}
