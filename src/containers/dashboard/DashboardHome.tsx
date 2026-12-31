"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { compactRp, statusTone, type DashboardPayload } from "@/models/dashboard";
import { fetchDashboard } from "@/lib/wp-api";
import { rp } from "@/containers/produk/data";

export function DashboardHome() {
    const [data, setData] = useState<DashboardPayload | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        void fetchDashboard()
            .then(setData)
            .catch((err: unknown) => setError(err instanceof Error ? err.message : "Dashboard gagal dimuat."));
    }, []);

    if (!data && !error) {
        return <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-[#62666D]"><LoaderCircle className="size-5 animate-spin" /> Memuat dashboard…</div>;
    }
    if (!data) return <p className="text-sm text-[#B42318]">{error}</p>;

    return (
        <div className="grid gap-5">
            <div>
                <h1 className="text-[24px] font-bold tracking-[-0.6px] md:text-[32px]">Halo, {data.firstName}</h1>
                <p className="mt-1 text-sm text-[#62666D]">Berikut ringkasan aktivitas akun Anda per {data.today}.</p>
            </div>

            {data.profilePct < 100 && (
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[#EDEDED] bg-white p-5">
                    <div className="min-w-0 flex-1 basis-full sm:basis-auto">
                        <p className="font-semibold">Lengkapi profil Anda</p>
                        <p className="mt-1 text-sm text-[#62666D]">Dapatkan pengalaman checkout lebih cepat, pengiriman yang akurat, dan akses yang lebih mudah.</p>
                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F3F4F6]"><span className="block h-full bg-[#FF8A00]" style={{ width: `${data.profilePct}%` }} /></div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold">{data.profilePct}%</span>
                        <Link href="/dashboard/bisnis" className="inline-flex h-10 items-center rounded-full border border-[#D9DCE1] px-4 text-sm font-semibold">Lengkapi profil</Link>
                    </div>
                </div>
            )}

            {data.unpaid.count > 0 && (
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[#F5D0A9] bg-[#FFF8F0] p-5">
                    <div className="min-w-0 flex-1 basis-full sm:basis-auto">
                        <p className="font-semibold">{data.unpaid.count} pesanan menunggu pembayaran</p>
                        <p className="mt-1 text-sm text-[#62666D]">Total {rp(data.unpaid.total)} – selesaikan pembayaran agar produksi bisa segera dimulai.</p>
                    </div>
                    <Link href="/dashboard/orders" className="inline-flex h-10 items-center rounded-full bg-[#FF8A00] px-4 text-sm font-semibold text-black">Bayar Sekarang</Link>
                </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Stat label="Total Belanja" value={compactRp(data.metrics.paidTotal)} sub={`${data.metrics.paidCount} order dibayar${data.metrics.deltaPct !== null ? ` · ${data.metrics.deltaPct >= 0 ? "+" : ""}${data.metrics.deltaPct}% 90 hari` : data.metrics.paid90Count ? ` · 90 hari: ${data.metrics.paid90Count}` : ""}`} />
                <Stat label="Order Selesai" value={String(data.metrics.paidCount)} sub="Dibayar + diproduksi" />
                <Stat label="Rata-rata / Order" value={data.metrics.paidCount ? compactRp(data.metrics.average) : "—"} sub="Nilai rata-rata belanja" />
                <Stat label="Order Terakhir" value={data.metrics.lastOrder ? `#${data.metrics.lastOrder.number}` : "—"} sub={data.metrics.lastOrder ? `${data.metrics.lastOrder.date} · ${data.metrics.lastOrder.statusLabel}` : "Belum ada order"} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <Link href="/design-studio" className="rounded-[22px] border border-[#EDEDED] bg-white p-5 hover:border-[#FF8A00]">
                    <p className="font-semibold">Minta Penawaran</p>
                    <p className="mt-1 text-sm text-[#62666D]">Mulai order custom baru</p>
                </Link>
                <Link href="/dashboard/orders" className="rounded-[22px] border border-[#EDEDED] bg-white p-5 hover:border-[#FF8A00]">
                    <p className="font-semibold">Pesan Ulang</p>
                    <p className="mt-1 text-sm text-[#62666D]">Ulangi pesanan sebelumnya</p>
                </Link>
            </div>

            <div className="min-w-0 rounded-[22px] border border-[#EDEDED] bg-white p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold">Pesanan Terbaru</h2>
                    <Link href="/dashboard/orders" className="text-sm font-semibold text-[#BA4C00]">Lihat semua →</Link>
                </div>
                {data.recent.length === 0 ? (
                    <p className="text-sm text-[#62666D]">Belum ada pesanan.</p>
                ) : (
                    <>
                        <div className="grid gap-3 md:hidden">
                            {data.recent.map((row) => (
                                <article key={`${row.kind}-${row.id}`} className="rounded-2xl border border-[#F0F0F0] p-3 text-sm">
                                    <div className="flex items-center justify-between gap-3">
                                        <p className="font-semibold">#{row.number}</p>
                                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone(row.statusKey)}`}>{row.statusLabel}</span>
                                    </div>
                                    <p className="mt-2">{row.product}</p>
                                    {row.variant && <p className="text-xs text-[#62666D]">{row.variant}</p>}
                                    <div className="mt-2 flex items-center justify-between gap-3 text-[#62666D]">
                                        <span>{row.date}</span>
                                        <span className="font-semibold text-black">{row.totalPending ? "Menyusul" : rp(row.total)}</span>
                                    </div>
                                </article>
                            ))}
                        </div>
                        <div className="hidden min-w-0 overflow-x-auto md:block">
                            <table className="w-full min-w-[640px] text-left text-sm">
                                <thead className="text-xs tracking-[0.06em] text-[#8A8F99] uppercase">
                                    <tr>
                                        <th className="pb-3 font-semibold">Order</th>
                                        <th className="pb-3 font-semibold">Produk</th>
                                        <th className="pb-3 font-semibold">Tanggal</th>
                                        <th className="pb-3 font-semibold">Status</th>
                                        <th className="pb-3 text-right font-semibold">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.recent.map((row) => (
                                        <tr key={`${row.kind}-${row.id}`} className="border-t border-[#F0F0F0]">
                                            <td className="py-3 font-semibold">#{row.number}</td>
                                            <td className="py-3">
                                                <p>{row.product}</p>
                                                {row.variant && <p className="text-xs text-[#62666D]">{row.variant}</p>}
                                            </td>
                                            <td className="py-3 text-[#62666D]">{row.date}</td>
                                            <td className="py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone(row.statusKey)}`}>{row.statusLabel}</span></td>
                                            <td className="py-3 text-right font-semibold">{row.totalPending ? "Menyusul" : rp(row.total)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
    return (
        <div className="rounded-[22px] border border-[#EDEDED] bg-white p-4">
            <p className="text-[11px] font-semibold tracking-[0.08em] text-[#8A8F99] uppercase">{label}</p>
            <p className="mt-2 text-2xl font-bold tracking-[-0.4px]">{value}</p>
            <p className="mt-1 text-xs text-[#62666D]">{sub}</p>
        </div>
    );
}
