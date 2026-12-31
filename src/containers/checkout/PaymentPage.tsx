"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Check, LoaderCircle } from "lucide-react";
import { CheckoutStepper } from "@/components/ui/checkout-stepper";
import { rp } from "@/containers/produk/data";
import { useCheckoutDraft } from "@/lib/checkout-draft";

const subscribe = () => () => {};

export function PaymentPage() {
    const mounted = useSyncExternalStore(subscribe, () => true, () => false);
    const draft = useCheckoutDraft();
    const orderId = useSearchParams().get("order");

    if (!mounted) {
        return <div className="flex min-h-[60vh] items-center justify-center gap-2 pt-28 text-sm text-[#62666D]"><LoaderCircle className="size-5 animate-spin" /> Memuat pembayaran…</div>;
    }

    if (!draft && orderId) {
        return (
            <main className="mx-auto w-full max-w-[720px] px-4 pt-28 pb-16 md:px-6">
                <div className="rounded-[24px] border border-[#EDEDED] bg-white p-10 text-center">
                    <h1 className="text-2xl font-bold">Simulasi pembayaran pesanan #{orderId}</h1>
                    <p className="mt-2 text-sm text-[#62666D]">Di situs live, tombol Bayar membuka halaman pembayaran WooCommerce. Di prototipe ini tidak ada yang dikirim.</p>
                    <Link href="/dashboard/orders" className="mt-6 inline-flex h-12 items-center rounded-full bg-[#FF8A00] px-6 text-sm font-semibold text-black">Kembali ke pesanan</Link>
                </div>
            </main>
        );
    }

    if (!draft) {
        return (
            <main className="mx-auto w-full max-w-[720px] px-4 pt-28 pb-16 md:px-6">
                <CheckoutStepper current={2} />
                <div className="rounded-[24px] border border-[#EDEDED] bg-white p-10 text-center">
                    <h1 className="text-2xl font-bold">Data checkout belum lengkap.</h1>
                    <p className="mt-2 text-sm text-[#62666D]">Isi data pemesan, kurir, dan metode bayar dulu.</p>
                    <Link href="/checkout" className="mt-6 inline-flex h-12 items-center rounded-full bg-[#FF8A00] px-6 text-sm font-semibold text-black">Kembali ke checkout</Link>
                </div>
            </main>
        );
    }

    return (
        <main className="mx-auto w-full max-w-[720px] px-4 pt-28 pb-16 md:px-6">
            <CheckoutStepper current={2} />
            <section className="rounded-[28px] border border-[#EDEDED] bg-white px-6 py-10 text-center sm:px-10">
                <div className="mx-auto grid size-14 place-items-center rounded-full bg-[#FFF4E6] text-[#BA4C00]">
                    <Check className="size-7" />
                </div>
                <h1 className="mt-5 text-[28px] font-bold tracking-[-0.5px]">Simulasi pesanan selesai.</h1>
                <p className="mx-auto mt-3 max-w-[460px] text-sm leading-6 text-[#62666D]">
                    Di situs live, pesanan dibuat di WooCommerce lalu kamu diarahkan ke halaman pembayaran {draft.paymentName}. Di prototipe ini tidak ada yang dikirim.
                </p>
                <dl className="mx-auto mt-8 max-w-[420px] space-y-3 text-sm">
                    <div className="flex justify-between"><dt>Produk</dt><dd>{draft.itemCount}</dd></div>
                    {draft.voucherAmount > 0 && <div className="flex justify-between"><dt>Voucher {draft.voucherCode}</dt><dd>-{rp(draft.voucherAmount)}</dd></div>}
                    <div className="flex justify-between"><dt>Kurir</dt><dd>{draft.courierName}</dd></div>
                    <div className="flex justify-between"><dt>Pembayaran</dt><dd>{draft.paymentName}</dd></div>
                    <div className="flex justify-between border-t pt-3 text-base font-semibold"><dt>Total</dt><dd>{rp(draft.total)}</dd></div>
                </dl>
                <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-[#FF8A00] px-6 text-sm font-semibold text-black">Kembali ke beranda</Link>
            </section>
        </main>
    );
}
