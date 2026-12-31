"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { refreshCart } from "@/hooks/useCart";
import { fetchProfile, logoutAccount, saveProfile } from "@/lib/wp-api";
import type { ProfilePayload } from "@/models/dashboard";

export function ProfilePage() {
    const router = useRouter();
    const [data, setData] = useState<ProfilePayload | null>(null);
    const [form, setForm] = useState({ phone: "", firstName: "", lastName: "", displayName: "", email: "", password: "", confirmPassword: "" });
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [show, setShow] = useState(false);

    useEffect(() => {
        void fetchProfile()
            .then((payload) => {
                setData(payload);
                setForm({
                    phone: payload.phone,
                    firstName: payload.firstName,
                    lastName: payload.lastName,
                    displayName: payload.displayName,
                    email: payload.email,
                    password: "",
                    confirmPassword: "",
                });
            })
            .catch((err: unknown) => setError(err instanceof Error ? err.message : "Profil gagal dimuat."));
    }, []);

    const submit = async () => {
        setBusy(true);
        try {
            const next = await saveProfile(form);
            setData(next);
            setForm((current) => ({ ...current, password: "", confirmPassword: "" }));
            await refreshCart();
            toast("Perubahan akun tersimpan.");
        } catch (err) {
            toast(err instanceof Error ? err.message : "Profil gagal disimpan.", "error");
        } finally {
            setBusy(false);
        }
    };

    const logout = async () => {
        await logoutAccount();
        await refreshCart();
        router.push("/");
    };

    if (!data) {
        return error ? <p className="text-sm text-[#B42318]">{error}</p> : <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-[#62666D]"><LoaderCircle className="size-5 animate-spin" /> Memuat pengaturan…</div>;
    }

    return (
        <div>
            <h1 className="text-[32px] font-bold tracking-[-0.6px]">Pengaturan Akun</h1>
            <p className="mt-1 text-sm text-[#62666D]">Perbarui informasi profil dan keamanan akun Anda.</p>
            <section className="mt-5 rounded-[22px] border border-[#EDEDED] bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="font-semibold">Kelengkapan Profil</h2>
                    <span className="text-sm font-semibold">{data.pct}% lengkap</span>
                </div>
                <p className="mt-1 text-sm text-[#62666D]">{data.filled} dari {data.total} field profil sudah terisi.</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F3F4F6]"><span className="block h-full bg-[#FF8A00]" style={{ width: `${data.pct}%` }} /></div>
            </section>
            <form className="mt-4 grid gap-3 rounded-[22px] border border-[#EDEDED] bg-white p-5" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
                <Field label="No. WhatsApp" value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
                <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Nama Depan *" value={form.firstName} onChange={(firstName) => setForm({ ...form, firstName })} />
                    <Field label="Nama Belakang *" value={form.lastName} onChange={(lastName) => setForm({ ...form, lastName })} />
                </div>
                <Field label="Nama Tampilan *" value={form.displayName} onChange={(displayName) => setForm({ ...form, displayName })} />
                <Field label="Email *" value={form.email} onChange={(email) => setForm({ ...form, email })} />
                <h3 className="mt-2 text-sm font-semibold">Keamanan</h3>
                <p className="text-xs text-[#62666D]">Isi password baru hanya jika ingin menggantinya.</p>
                <PasswordField label="Password Baru" value={form.password} show={show} onToggle={() => setShow((value) => !value)} onChange={(password) => setForm({ ...form, password })} />
                <PasswordField label="Konfirmasi Password" value={form.confirmPassword} show={show} onToggle={() => setShow((value) => !value)} onChange={(confirmPassword) => setForm({ ...form, confirmPassword })} />
                <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" onClick={() => setForm({ phone: data.phone, firstName: data.firstName, lastName: data.lastName, displayName: data.displayName, email: data.email, password: "", confirmPassword: "" })} className="h-11 rounded-full border border-[#D9DCE1] px-4 text-sm font-semibold">Batal</button>
                    <button type="submit" disabled={busy} className="h-11 rounded-full bg-[#FF8A00] px-4 text-sm font-semibold disabled:opacity-50">{busy ? "Menyimpan…" : "Simpan Perubahan"}</button>
                    <button type="button" onClick={() => void logout()} className="h-11 rounded-full px-4 text-sm font-semibold text-[#B42318]">Keluar dari akun</button>
                </div>
            </form>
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

function PasswordField({ label, value, show, onToggle, onChange }: { label: string; value: string; show: boolean; onToggle: () => void; onChange: (value: string) => void }) {
    return (
        <label className="grid gap-1.5 text-[13px] font-medium">
            {label}
            <span className="relative">
                <input type={show ? "text" : "password"} value={value} onChange={(event) => onChange(event.target.value)} className="h-12 w-full rounded-[14px] border border-[#D9DCE1] px-4 pr-12 text-sm outline-none focus:border-[#FF8A00]" />
                <button type="button" aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} onClick={onToggle} className="absolute top-1 right-1 grid size-10 place-items-center text-[#626675]">
                    {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
            </span>
        </label>
    );
}
