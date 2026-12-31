"use client";

import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { PROVINCES } from "@/containers/checkout/data";
import { defaultAddress, deleteAddress, fetchAddresses, saveAddress } from "@/lib/wp-api";
import type { AddressInput, AddressItem, AddressesPayload } from "@/models/dashboard";

const emptyForm = (): AddressInput => ({
    firstName: "",
    lastName: "",
    company: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    postcode: "",
    phone: "",
    isDefault: false,
});

export function AddressPage() {
    const [data, setData] = useState<AddressesPayload | null>(null);
    const [error, setError] = useState("");
    const [editing, setEditing] = useState<AddressItem | "new" | null>(null);
    const [form, setForm] = useState<AddressInput>(emptyForm());
    const [busy, setBusy] = useState(false);

    const load = () => fetchAddresses().then(setData).catch((err: unknown) => setError(err instanceof Error ? err.message : "Alamat gagal dimuat."));
    useEffect(() => { void load(); }, []);

    const start = (item?: AddressItem) => {
        setEditing(item || "new");
        setForm(item ? {
            firstName: item.firstName,
            lastName: item.lastName,
            company: item.company,
            address1: item.address1,
            address2: item.address2,
            city: item.city,
            state: item.state,
            postcode: item.postcode,
            phone: item.phone,
            isDefault: item.isDefault,
        } : emptyForm());
    };

    const submit = async () => {
        setBusy(true);
        try {
            const next = await saveAddress(form, editing && editing !== "new" ? editing.id : undefined);
            setData(next);
            setEditing(null);
            toast("Alamat tersimpan.");
        } catch (err) {
            toast(err instanceof Error ? err.message : "Alamat gagal disimpan.", "error");
        } finally {
            setBusy(false);
        }
    };

    if (!data && !error) {
        return <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-[#62666D]"><LoaderCircle className="size-5 animate-spin" /> Memuat alamat…</div>;
    }
    if (!data) return <p className="text-sm text-[#B42318]">{error}</p>;

    return (
        <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-[32px] font-bold tracking-[-0.6px]">Alamat</h1>
                    <p className="mt-1 max-w-xl text-sm text-[#62666D]">Simpan alamat dan pilih alamat utama. Alamat utama terisi otomatis di checkout dan tetap bisa diubah.</p>
                </div>
                {data.items.length < data.max && <button type="button" onClick={() => start()} className="h-10 rounded-full bg-[#111] px-4 text-sm font-semibold text-white">Add new</button>}
            </div>

            {editing && (
                <form className="mt-5 grid gap-3 rounded-[22px] border border-[#EDEDED] bg-white p-5" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
                    <h2 className="text-lg font-semibold">{editing === "new" ? "Tambah alamat" : "Ubah alamat"}</h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <Field label="Nama depan" value={form.firstName} onChange={(value) => setForm({ ...form, firstName: value })} />
                        <Field label="Nama belakang" value={form.lastName} onChange={(value) => setForm({ ...form, lastName: value })} />
                    </div>
                    <Field label="Perusahaan" value={form.company} onChange={(value) => setForm({ ...form, company: value })} />
                    <Field label="Alamat" value={form.address1} onChange={(value) => setForm({ ...form, address1: value })} />
                    <Field label="Detail alamat" value={form.address2} onChange={(value) => setForm({ ...form, address2: value })} />
                    <div className="grid gap-3 sm:grid-cols-3">
                        <Field label="Kota" value={form.city} onChange={(value) => setForm({ ...form, city: value })} />
                        <label className="grid gap-1.5 text-[13px] font-medium">Provinsi
                            <select value={form.state} onChange={(event) => setForm({ ...form, state: event.target.value })} className="h-12 rounded-[14px] border border-[#D9DCE1] px-3 text-sm">
                                <option value="">Pilih provinsi</option>
                                {PROVINCES.map((item) => <option key={item} value={item}>{item}</option>)}
                            </select>
                        </label>
                        <Field label="Kode pos" value={form.postcode} onChange={(value) => setForm({ ...form, postcode: value })} />
                    </div>
                    <Field label="Telepon" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isDefault} onChange={(event) => setForm({ ...form, isDefault: event.target.checked })} /> Jadikan alamat utama</label>
                    <div className="flex gap-2">
                        <button type="button" onClick={() => setEditing(null)} className="h-11 rounded-full border border-[#D9DCE1] px-4 text-sm font-semibold">Batal</button>
                        <button type="submit" disabled={busy} className="h-11 rounded-full bg-[#FF8A00] px-4 text-sm font-semibold disabled:opacity-50">{busy ? "Menyimpan…" : "Simpan Alamat"}</button>
                    </div>
                </form>
            )}

            <div className="mt-5 grid gap-3">
                {data.items.length === 0 && <p className="rounded-[22px] border border-[#EDEDED] bg-white p-8 text-center text-sm text-[#62666D]">Belum ada alamat. Tambah alamat baru, lalu pilih alamat utama untuk checkout.</p>}
                {data.items.map((item) => (
                    <article key={item.id} className={`rounded-[22px] border bg-white p-5 ${item.isDefault ? "border-[#F5C48A]" : "border-[#EDEDED]"}`}>
                        {item.isDefault && <span className="rounded-full bg-[#FFF4E6] px-2.5 py-1 text-[11px] font-semibold text-[#BA4C00]">Alamat utama</span>}
                        <h2 className="mt-2 text-lg font-semibold">{item.name}</h2>
                        <p className="mt-2 text-sm leading-6 text-[#333]">{item.address1}{item.address2 ? `, ${item.address2}` : ""}<br />{item.city}<br />{item.state}<br />{item.postcode}<br />{item.phone}</p>
                        <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
                            {!item.isDefault && <button type="button" onClick={() => void defaultAddress(item.id).then(setData).catch((err: unknown) => toast(err instanceof Error ? err.message : "Gagal memilih alamat utama.", "error"))}>Jadikan alamat utama</button>}
                            <button type="button" onClick={() => start(item)}>Edit</button>
                            <button type="button" className="text-[#B42318]" onClick={() => void deleteAddress(item.id).then(setData).catch((err: unknown) => toast(err instanceof Error ? err.message : "Alamat gagal dihapus.", "error"))}>Hapus</button>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
    return (
        <label className="grid gap-1.5 text-[13px] font-medium">
            {label}
            <input value={value} onChange={(event) => onChange(event.target.value)} className="h-12 rounded-[14px] border border-[#D9DCE1] px-4 text-sm outline-none focus:border-[#FF8A00]" />
        </label>
    );
}
