"use client";

import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { fetchBusiness, saveBusiness } from "@/lib/wp-api";
import type { BusinessData, BusinessPayload } from "@/models/dashboard";

export function BusinessPage() {
    const [data, setData] = useState<BusinessPayload | null>(null);
    const [form, setForm] = useState<BusinessData | null>(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState("");

    const apply = (payload: BusinessPayload) => {
        setData(payload);
        setForm(payload.data);
    };

    useEffect(() => {
        void fetchBusiness().then(apply).catch((err: unknown) => setError(err instanceof Error ? err.message : "Profil bisnis gagal dimuat."));
    }, []);

    const save = async (section: string, extra: Record<string, unknown> = {}) => {
        if (!form) return;
        setBusy(section);
        try {
            apply(await saveBusiness({ section, ...form, ...extra }));
            toast("Profil bisnis tersimpan.");
        } catch (err) {
            toast(err instanceof Error ? err.message : "Profil bisnis gagal disimpan.", "error");
        } finally {
            setBusy("");
        }
    };

    if (!data || !form) {
        return error ? <p className="text-sm text-[#B42318]">{error}</p> : <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-[#62666D]"><LoaderCircle className="size-5 animate-spin" /> Memuat profil bisnis…</div>;
    }

    const filled = (key: string) => data.eval.sections[key] ? "Terisi" : "Belum terisi";

    return (
        <div className="grid gap-4">
            <div>
                <h1 className="text-[32px] font-bold tracking-[-0.6px]">Profil Bisnis</h1>
                <p className="mt-1 text-sm text-[#62666D]">Lengkapi data bisnis agar penawaran dan rekomendasi bahan lebih tepat. Semua opsional, tersimpan otomatis.</p>
            </div>
            <section className="rounded-[22px] border border-[#EDEDED] bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="font-semibold">Kelengkapan Profil Bisnis</h2>
                    <span className="text-sm font-semibold">{data.eval.pct}% lengkap</span>
                </div>
                <p className="mt-1 text-sm text-[#62666D]">{data.eval.hint}</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F3F4F6]"><span className="block h-full bg-[#FF8A00]" style={{ width: `${data.eval.pct}%` }} /></div>
            </section>

            <section className="rounded-[22px] border border-[#EDEDED] bg-white p-5">
                <Header title="Perusahaan" status={filled("company")} />
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <label className="grid gap-1.5 text-[13px] font-medium">Nama Perusahaan
                        <input value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} className="h-12 rounded-[14px] border border-[#D9DCE1] px-4 text-sm" />
                    </label>
                    <label className="grid gap-1.5 text-[13px] font-medium">Jenis Industry
                        <select value={form.industry} onChange={(event) => setForm({ ...form, industry: event.target.value })} className="h-12 rounded-[14px] border border-[#D9DCE1] px-3 text-sm">
                            {Object.entries(data.options.industry || {}).map(([value, label]) => <option key={value || "empty"} value={value}>{label}</option>)}
                        </select>
                    </label>
                </div>
                {form.industry === "other" && <input value={form.industryOther} onChange={(event) => setForm({ ...form, industryOther: event.target.value })} placeholder="Sebutkan industri" className="mt-3 h-12 w-full rounded-[14px] border border-[#D9DCE1] px-4 text-sm" />}
                <p className="mt-3 text-xs text-[#62666D]">Simpan setelah mengubah data perusahaan.</p>
                <button type="button" disabled={busy === "company"} onClick={() => void save("company")} className="mt-3 h-10 rounded-full bg-[#FF8A00] px-4 text-sm font-semibold disabled:opacity-50">Simpan</button>
            </section>

            <section className="rounded-[22px] border border-[#EDEDED] bg-white p-5">
                <Header title="Peran & keputusan" status={filled("role")} />
                <p className="mt-3 text-sm font-medium">Peran kamu di bisnis</p>
                <Chips options={data.options.role || {}} value={form.role} onChange={(role) => { setForm({ ...form, role }); void save("role", { role }); }} />
                <p className="mt-2 text-xs text-[#62666D]">Pilihan tersimpan otomatis.</p>
            </section>

            <section className="rounded-[22px] border border-[#EDEDED] bg-white p-5">
                <Header title="Kebutuhan bulanan" status={filled("needs")} />
                <p className="mt-3 text-sm font-medium">Perkiraan kebutuhan label per bulan</p>
                <Chips options={data.options.volume || {}} value={form.volume} onChange={(volume) => setForm({ ...form, volume })} />
                <p className="mt-4 text-sm font-medium">Jumlah varian / SKU</p>
                <Chips options={data.options.sku || {}} value={form.sku} onChange={(sku) => setForm({ ...form, sku })} />
                <button type="button" disabled={busy === "needs"} onClick={() => void save("needs")} className="mt-4 h-10 rounded-full bg-[#FF8A00] px-4 text-sm font-semibold disabled:opacity-50">Simpan kebutuhan</button>
            </section>

            <section className="rounded-[22px] border border-[#EDEDED] bg-white p-5">
                <Header title="Kendala saat ini" status={filled("obstacles")} />
                <p className="mt-2 text-xs text-[#62666D]">Boleh pilih lebih dari satu.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                    {Object.entries(data.options.obstacles || {}).map(([value, label]) => {
                        const on = form.obstacles.includes(value);
                        return <button key={value} type="button" onClick={() => setForm({ ...form, obstacles: on ? form.obstacles.filter((item) => item !== value) : [...form.obstacles, value] })} className={`h-9 rounded-full px-3 text-xs font-semibold ${on ? "bg-[#FF8A00] text-black" : "bg-[#F7F7F7]"}`}>{label}</button>;
                    })}
                </div>
                <button type="button" disabled={busy === "obstacles"} onClick={() => void save("obstacles")} className="mt-4 h-10 rounded-full bg-[#FF8A00] px-4 text-sm font-semibold disabled:opacity-50">Simpan kendala</button>
            </section>

            <section className="rounded-[22px] border border-[#EDEDED] bg-white p-5">
                <Header title="Informasi tambahan (Optional)" status={filled("extra")} />
                <div className="mt-4 grid gap-3">
                    <label className="grid gap-1.5 text-[13px] font-medium">Produk utama yang dijual
                        <input value={form.mainProduct} onChange={(event) => setForm({ ...form, mainProduct: event.target.value })} className="h-12 rounded-[14px] border border-[#D9DCE1] px-4 text-sm" />
                    </label>
                    <Select label="Jenis Produk" value={form.productType} options={data.options.productType || {}} onChange={(productType) => setForm({ ...form, productType })} />
                    <Select label="Jenis Kemasan" value={form.packaging} options={data.options.packaging || {}} onChange={(packaging) => setForm({ ...form, packaging })} />
                    <Select label="Kondisi penyimpanan produk" value={form.storage} options={data.options.storage || {}} onChange={(storage) => setForm({ ...form, storage })} />
                    <Select label="Cara menempel label" value={form.applyMethod} options={data.options.applyMethod || {}} onChange={(applyMethod) => setForm({ ...form, applyMethod })} />
                    <Select label="Status desain label" value={form.designStatus} options={data.options.designStatus || {}} onChange={(designStatus) => setForm({ ...form, designStatus })} />
                    <label className="grid gap-1.5 text-[13px] font-medium">Instagram / Online Toko
                        <input value={form.storeUrl} onChange={(event) => setForm({ ...form, storeUrl: event.target.value })} className="h-12 rounded-[14px] border border-[#D9DCE1] px-4 text-sm" />
                    </label>
                    <Select label="Dari mana tau kitalabel?" value={form.source} options={data.options.source || {}} onChange={(source) => setForm({ ...form, source })} />
                </div>
                <button type="button" disabled={busy === "extra"} onClick={() => void save("extra")} className="mt-4 h-10 rounded-full bg-[#FF8A00] px-4 text-sm font-semibold disabled:opacity-50">Simpan informasi tambahan</button>
            </section>
        </div>
    );
}

function Header({ title, status }: { title: string; status: string }) {
    return <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">{title}</h2><span className="text-xs font-semibold text-[#62666D]">{status}</span></div>;
}

function Chips({ options, value, onChange }: { options: Record<string, string>; value: string; onChange: (value: string) => void }) {
    return (
        <div className="mt-2 flex flex-wrap gap-2">
            {Object.entries(options).map(([key, label]) => (
                <button key={key} type="button" onClick={() => onChange(key)} className={`h-9 rounded-full px-3 text-xs font-semibold ${value === key ? "bg-[#FF8A00] text-black" : "bg-[#F7F7F7]"}`}>{label}</button>
            ))}
        </div>
    );
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: Record<string, string>; onChange: (value: string) => void }) {
    return (
        <label className="grid gap-1.5 text-[13px] font-medium">{label}
            <select value={value} onChange={(event) => onChange(event.target.value)} className="h-12 rounded-[14px] border border-[#D9DCE1] px-3 text-sm">
                <option value="">Pilih</option>
                {Object.entries(options).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
            </select>
        </label>
    );
}
