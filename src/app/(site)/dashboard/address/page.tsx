import type { Metadata } from "next";
import { AddressPage } from "@/containers/dashboard/AddressPage";

export const metadata: Metadata = {
    title: "Alamat | KitaLabel",
    description: "Simpan alamat dan pilih alamat utama untuk checkout.",
};

export default function Page() {
    return <AddressPage />;
}
