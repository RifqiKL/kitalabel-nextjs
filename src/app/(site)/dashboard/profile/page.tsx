import type { Metadata } from "next";
import { ProfilePage } from "@/containers/dashboard/ProfilePage";

export const metadata: Metadata = {
    title: "Pengaturan Akun | KitaLabel",
    description: "Perbarui informasi profil dan keamanan akun Anda.",
};

export default function Page() {
    return <ProfilePage />;
}
