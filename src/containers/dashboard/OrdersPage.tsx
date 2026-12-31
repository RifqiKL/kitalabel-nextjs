"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { LoaderCircle, X } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { rp } from "@/containers/produk/data";
import { refreshCart, setCart } from "@/hooks/useCart";
import { fetchOrder, fetchOrders, reorderOrder } from "@/lib/wp-api";
import { statusTone, type OrderCard, type OrderDetail, type OrdersPayload } from "@/models/dashboard";

const TABS = [
    { key: "", label: "Semua" },
    { key: "pending", label: "Belum Bayar" },
    { key: "processing", label: "Diproses" },
    { key: "completed", label: "Selesai" },
] as const;

export function OrdersPage() {
    const router = useRouter();
    const [data, setData] = useState<OrdersPayload | null>(null);
    const [tab, setTab] = useState("");
    const [error, setError] = useState("");
    const [detail, setDetail] = useState<OrderDetail | null>(null);
    const [busy, setBusy] = useState(0);

    const load = () => fetchOrders().then(setData).catch((err: unknown) => setError(err instanceof Error ? err.message : "Pesanan gagal dimuat."));

    useEffect(() => { void load(); }, []);

    const items = useMemo(() => (data?.items || []).filter((item) => !tab || item.statusKey === tab), [data, tab]);

    const open = async (id: number) => {
        try {
            setDetail(await fetchOrder(id));
        } catch (err) {
            toast(err instanceof Error ? err.message : "Detail pesanan gagal dimuat.", "error");
        }
    };

    const reorder = async (order: OrderCard) => {
        setBusy(order.id);
        try {
            const cart = await reorderOrder(order.id);
            setCart(cart);
            await refreshCart();
            toast(cart.message || "Pesanan masuk keranjang.");
            router.push("/cart");
        } catch (err) {
            toast(err instanceof Error ? err.message : "Pesan ulang gagal.", "error");
        } finally {
            setBusy(0);
        }
    };

    if (!data && !error) {
        return <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-[#62666D]"><LoaderCircle className="size-5 animate-spin" /> Memuat pesanan…</div>;
    }
    if (!data) return <p className="text-sm text-[#B42318]">{error}</p>;

    return (
        <div>
            <h1 className="text-[32px] font-bold tracking-[-0.6px]">Pesanan</h1>
            <p className="mt-1 text-sm text-[#62666D]">Kelola, lacak, dan pesan ulang seluruh order Anda.</p>
            <div className="mt-5 flex gap-2 overflow-x-auto pb-1 md:flex-wrap">
                {TABS.map((item) => {
                    const count = item.key ? data.counts[item.key] : data.counts.all;
                    const active = tab === item.key;
                    return (
                        <button key={item.label} type="button" onClick={() => setTab(item.key)} className={`h-9 shrink-0 rounded-full px-3.5 text-sm font-semibold ${active ? "bg-[#FF8A00] text-black" : "bg-white text-[#333] ring-1 ring-[#E5E7EB]"}`}>
                            {item.label} {count}
                        </button>
                    );
                })}
            </div>
            <div className="mt-5 grid gap-3">
                {items.length === 0 && <p className="rounded-[22px] border border-[#EDEDED] bg-white p-8 text-center text-sm text-[#62666D]">Tidak ada pesanan di filter ini.</p>}
                {items.map((order) => (
                    <article key={order.id} className="flex flex-wrap items-center gap-4 rounded-[22px] border border-[#EDEDED] bg-white p-4">
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <p className="font-semibold">#{order.number}</p>
                                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone(order.statusKey)}`}>{order.statusLabel}</span>
                            </div>
                            <p className="mt-1 text-sm">{order.product}</p>
                            {order.variant && <p className="text-xs text-[#62666D]">{order.variant}</p>}
                            <p className="mt-1 text-xs text-[#62666D]">{order.quantity.toLocaleString("id-ID")} pcs · {order.date}</p>
                        </div>
                        <p className="text-sm font-semibold">{rp(order.total)}</p>
                        <div className="flex gap-2">
                            {order.canPay && <button type="button" onClick={() => router.push(`/checkout/pembayaran?order=${order.id}`)} className="h-9 rounded-full bg-[#FF8A00] px-3 text-xs font-semibold">Bayar</button>}
                            {order.canTrack && <button type="button" onClick={() => void open(order.id)} className="h-9 rounded-full border border-[#D9DCE1] px-3 text-xs font-semibold">Lacak</button>}
                            {order.canReorder && <button type="button" disabled={busy === order.id} onClick={() => void reorder(order)} className="h-9 rounded-full border border-[#D9DCE1] px-3 text-xs font-semibold disabled:opacity-50">{busy === order.id ? "Memproses…" : "Pesan Ulang"}</button>}
                            <button type="button" onClick={() => void open(order.id)} className="h-9 rounded-full px-3 text-xs font-semibold text-[#BA4C00]">Lihat</button>
                        </div>
                    </article>
                ))}
            </div>
            {detail && <OrderDrawer detail={detail} onClose={() => setDetail(null)} onReorder={reorder} />}
        </div>
    );
}

function OrderDrawer({ detail, onClose, onReorder }: { detail: OrderDetail; onClose: () => void; onReorder: (order: OrderCard) => void }) {
    const order = detail.order;
    return (
        <div className="fixed inset-0 z-[60] flex justify-end bg-black/35" onClick={onClose}>
            <aside className="flex h-full w-full max-w-[420px] flex-col overflow-y-auto bg-white p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold">Detail Pesanan #{order.number}</h2>
                        <p className="mt-1 text-sm text-[#62666D]"><span className={`mr-2 rounded-full px-2 py-0.5 text-xs font-semibold ${statusTone(order.statusKey)}`}>{order.statusLabel}</span>{order.date}</p>
                    </div>
                    <button type="button" aria-label="Tutup detail" onClick={onClose} className="rounded-full p-1 hover:bg-[#F3F4F6]"><X className="size-5" /></button>
                </div>
                <section className="mt-5">
                    <h3 className="text-sm font-semibold">Status Pesanan</h3>
                    <ol className="mt-3 grid gap-2">
                        {detail.timeline.map((step) => (
                            <li key={step.key} className={`rounded-xl px-3 py-2 text-sm ${step.done ? "bg-[#F4FBF6] text-[#157A3A]" : "bg-[#F7F7F7] text-[#62666D]"}`}>
                                {step.label}{step.date ? ` · ${step.date}` : ""}
                            </li>
                        ))}
                    </ol>
                </section>
                {detail.items.map((item) => (
                    <section key={item.name} className="mt-5">
                        <h3 className="text-sm font-semibold">Item & Spesifikasi</h3>
                        <p className="mt-2 text-sm font-medium">{item.name}</p>
                        <p className="text-xs text-[#62666D]">{item.quantity.toLocaleString("id-ID")} pcs{item.size ? ` · ${item.size}` : ""}</p>
                        {item.specs.length > 0 && (
                            <dl className="mt-2 grid gap-1 text-xs text-[#62666D]">
                                {item.specs.slice(0, 8).map((spec) => <div key={spec.label} className="flex justify-between gap-3"><dt>{spec.label}</dt><dd className="text-right text-black">{spec.value}</dd></div>)}
                            </dl>
                        )}
                        {item.files.length > 0 && (
                            <div className="mt-3">
                                <p className="text-sm font-semibold">File Desain</p>
                                <ul className="mt-2 grid gap-1 text-sm">
                                    {item.files.map((file) => <li key={file.name}>{file.url ? <a href={file.url} className="text-[#BA4C00] underline" target="_blank" rel="noreferrer">{file.name}</a> : file.name}</li>)}
                                </ul>
                            </div>
                        )}
                    </section>
                ))}
                <section className="mt-5 rounded-2xl bg-[#F8F8F8] p-4 text-sm">
                    <h3 className="font-semibold">Ringkasan Pembayaran</h3>
                    <div className="mt-2 flex justify-between"><span>Subtotal</span><span>{rp(detail.summary.subtotal)}</span></div>
                    <div className="mt-1 flex justify-between"><span>Ongkos Kirim</span><span>{rp(detail.summary.shipping)}</span></div>
                    <div className="mt-2 flex justify-between font-semibold"><span>Total Tagihan</span><span>{rp(detail.summary.total)}</span></div>
                </section>
                {detail.invoiceUrl && <a href={detail.invoiceUrl} className="mt-4 text-sm font-semibold text-[#BA4C00]" target="_blank" rel="noreferrer">Unduh invoice</a>}
                {order.canReorder && <button type="button" onClick={() => onReorder(order)} className="mt-5 h-11 rounded-full bg-[#FF8A00] text-sm font-semibold">Pesan Ulang</button>}
            </aside>
        </div>
    );
}
