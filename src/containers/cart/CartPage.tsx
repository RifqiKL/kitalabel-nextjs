"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";
import { materials, rp } from "@/containers/produk/data";
import { refreshCart, setCart, useCart } from "@/hooks/useCart";
import { removeCartItem, updateCartItem } from "@/lib/wp-api";
import { toast } from "@/components/ui/toast";
import type { CartItem } from "@/models/cart";

const materialName = (slug: string) => materials[slug as keyof typeof materials]?.name || slug.replace(/_/g, " ");

function specLine(item: CartItem) {
    const spec = item.spec;
    return [
        spec.shape,
        spec.width && spec.height ? `${spec.width} × ${spec.height} mm` : "",
        materialName(spec.material),
        spec.laminasi,
        spec.output,
        spec.variants > 1 ? `${spec.variants} desain` : "",
    ].filter(Boolean).join(" · ");
}

export function CartPage() {
    const router = useRouter();
    const params = useSearchParams();
    const { cart, session, loading, error } = useCart();
    const [busyKey, setBusyKey] = useState("");
    const [notice, setNotice] = useState(params.get("added") ? "Desain masuk keranjang." : "");
    const selected = useMemo(() => cart.items.filter((item) => item.selected), [cart.items]);

    const run = async (key: string, action: () => Promise<typeof cart>, success?: string | ((next: typeof cart) => string)) => {
        setBusyKey(key);
        try {
            const next = await action();
            setCart(next);
            if (success) toast(typeof success === "function" ? success(next) : success);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Keranjang gagal diperbarui.";
            setNotice(message);
            toast(message, "error");
        } finally {
            setBusyKey("");
        }
    };

    const checkout = () => {
        if (!cart.checkoutReady) return;
        if (!cart.loggedIn) {
            router.push("/login?next=/cart");
            return;
        }
        if (!session?.checkoutUrl) {
            toast("Checkout belum tersedia. Coba lagi.", "error");
            return;
        }
        window.location.href = session.checkoutUrl;
    };

    if (loading) {
        return <div className="flex min-h-[60vh] items-center justify-center gap-2 pt-28 text-sm text-[#62666D]"><LoaderCircle className="size-5 animate-spin" /> Memuat keranjang…</div>;
    }

    return (
        <main className="mx-auto w-full max-w-[1180px] px-4 pt-28 pb-16 md:px-6">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-[32px] font-bold tracking-[-0.6px]">Keranjang</h1>
                    <p className="mt-1 text-sm text-[#62666D]">{cart.count} item · {cart.selectedQuantity.toLocaleString("id-ID")} pcs dipilih</p>
                </div>
                <Link href="/design-studio" className="text-sm font-semibold text-[#BA4C00] hover:underline">Buat desain baru</Link>
            </div>

            {(notice || error) && <p role="status" className="mb-4 rounded-2xl bg-[#FFF4E6] px-4 py-3 text-sm">{notice || error}</p>}

            {cart.items.length === 0 ? (
                <div className="rounded-[24px] border border-[#EDEDED] bg-white p-10 text-center">
                    <p className="text-lg font-semibold">Keranjang masih kosong.</p>
                    <p className="mt-2 text-sm text-[#62666D]">Pilih spesifikasi, desain label, lalu Process untuk menyimpan pesanan.</p>
                    <Link href="/produk/label-makanan" className="mt-6 inline-flex h-12 items-center rounded-full bg-[#FF8A00] px-6 text-sm font-semibold text-black">Lihat produk</Link>
                </div>
            ) : (
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                    <section className="space-y-4">
                        {cart.items.map((item) => (
                            <article key={item.key} className="rounded-[24px] border border-[#EDEDED] bg-white p-4 sm:p-5">
                                <div className="flex flex-wrap items-start gap-4">
                                    <label className="mt-1 flex items-center gap-2 text-sm">
                                        <input type="checkbox" className="size-4 accent-[#FF8A00]" checked={item.selected} onChange={(event) => { void run(item.key, () => updateCartItem(item.key, { selected: event.target.checked })); }} />
                                        Pilih
                                    </label>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <h2 className="text-base font-semibold">{item.name}</h2>
                                                <p className="mt-1 text-sm text-[#62666D]">{specLine(item)}</p>
                                            </div>
                                            <button type="button" aria-label="Hapus item" className="rounded-full p-2 text-[#62666D] hover:bg-[#F6F6F6]" onClick={() => { void run(item.key, () => removeCartItem(item.key), "Item dihapus dari keranjang."); }}>
                                                <Trash2 className="size-4" />
                                            </button>
                                        </div>

                                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                            {item.files.map((file) => (
                                                <div key={file.index} className="flex items-center gap-3 rounded-2xl border border-[#EDEDED] p-2">
                                                    {file.previewUrl ? <img src={file.previewUrl} alt="" className="size-16 rounded-xl bg-[#F6F6F6] object-contain" /> : <div className="grid size-16 place-items-center rounded-xl bg-[#F6F6F6] text-[11px] text-[#62666D]">Belum ada</div>}
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-medium">{file.name}</p>
                                                        <p className="truncate text-xs text-[#62666D]">{file.fileName || "File desain belum diunggah"}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="mt-4 flex flex-wrap items-center gap-3">
                                            <label className="text-sm">
                                                Jumlah
                                                <input key={`${item.key}-${item.quantity}`} aria-label={`Jumlah ${item.name}`} type="number" min={1} defaultValue={item.quantity} className="ml-2 h-10 w-28 rounded-xl border border-[#E5E5E5] px-3" onBlur={(event) => {
                                                    const quantity = Number(event.target.value);
                                                    if (!Number.isFinite(quantity) || quantity < 1) {
                                                        event.target.value = String(item.quantity);
                                                        toast("Jumlah tidak valid.", "error");
                                                        return;
                                                    }
                                                    if (quantity !== item.quantity) void run(item.key, () => updateCartItem(item.key, { quantity }), (next) => {
                                                        const updated = next.items.find((row) => row.key === item.key);
                                                        return `Jumlah diperbarui menjadi ${(updated?.quantity ?? quantity).toLocaleString("id-ID")} pcs.`;
                                                    });
                                                }} />
                                            </label>
                                            <p className="text-sm text-[#62666D]">{rp(item.unitPrice)}/pcs</p>
                                            <p className="ml-auto text-base font-semibold">{rp(item.lineTotal)}</p>
                                        </div>

                                        <label className="mt-3 block text-sm">
                                            Catatan
                                            <input defaultValue={item.note} maxLength={200} className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E5E5] px-3" onBlur={(event) => {
                                                if (event.target.value !== item.note) void run(item.key, () => updateCartItem(item.key, { note: event.target.value }));
                                            }} />
                                        </label>

                                        {item.editUrl && <Link href={item.editUrl} className="mt-3 inline-flex text-sm font-semibold text-[#BA4C00] hover:underline">Edit desain</Link>}
                                        {busyKey === item.key && <p className="mt-2 text-xs text-[#62666D]">Menyimpan…</p>}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </section>

                    <aside className="h-fit rounded-[24px] border border-[#EDEDED] bg-white p-5">
                        <h2 className="text-lg font-semibold">Ringkasan</h2>
                        <dl className="mt-4 space-y-2 text-sm">
                            <div className="flex justify-between"><dt>Item dipilih</dt><dd>{selected.length}</dd></div>
                            <div className="flex justify-between"><dt>Subtotal</dt><dd>{rp(cart.subtotal)}</dd></div>
                            <div className="flex justify-between"><dt>Pengiriman</dt><dd>{cart.shippingLabel}</dd></div>
                            <div className="flex justify-between border-t pt-3 text-base font-semibold"><dt>Total</dt><dd>{rp(cart.total)}</dd></div>
                        </dl>
                        {cart.checkoutBlockers.length > 0 && (
                            <ul className="mt-4 space-y-1 text-xs text-[#B42318]">
                                {cart.checkoutBlockers.map((blocker) => <li key={blocker}>{blocker}</li>)}
                            </ul>
                        )}
                        <button type="button" disabled={!cart.checkoutReady} onClick={checkout} className="mt-5 h-12 w-full rounded-full bg-[#FF8A00] text-sm font-semibold text-black disabled:opacity-40">
                            {cart.loggedIn ? "Lanjut checkout" : "Masuk untuk checkout"}
                        </button>
                        <button type="button" className="mt-2 h-10 w-full text-sm text-[#62666D]" onClick={() => { void refreshCart(); }}>Muat ulang</button>
                    </aside>
                </div>
            )}
        </main>
    );
}
