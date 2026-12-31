"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, LoaderCircle, Lock, MapPin, Truck, User, Wallet } from "lucide-react";
import { CheckoutStepper } from "@/components/ui/checkout-stepper";
import { toast } from "@/components/ui/toast";
import { rp } from "@/containers/produk/data";
import { addressReady, COURIERS, courierById, PAYMENT_GROUPS, paymentById, PROTOTYPE_VOUCHER, PROVINCES } from "@/containers/checkout/data";
import { useCart } from "@/hooks/useCart";
import { writeCheckoutDraft } from "@/lib/checkout-draft";
import { checkoutSchema, type CheckoutForm } from "@/models/checkout";

const inputClass = "h-12 w-full rounded-[14px] border border-[#D9DCE1] bg-white px-4 text-sm outline-none placeholder:text-[#8A8F99] focus:border-[#FF8A00] focus:shadow-[0_0_0_3px_rgba(255,138,0,0.22)] aria-invalid:border-[#C8102E]";

function FieldError({ message }: { message?: string }) {
    return message ? <p className="text-xs font-medium text-[#A50D26]">{message}</p> : null;
}

export function CheckoutPage() {
    const router = useRouter();
    const { cart, session, loading } = useCart();
    const selected = useMemo(() => cart.items.filter((item) => item.selected), [cart.items]);
    const [courierId, setCourierId] = useState("");
    const [paymentId, setPaymentId] = useState("");
    const [promo, setPromo] = useState("");
    const [voucherAmount, setVoucherAmount] = useState(0);
    const [promoMessage, setPromoMessage] = useState("");
    const [shipError, setShipError] = useState("");
    const [payError, setPayError] = useState("");
    const { register, handleSubmit, control, setValue, formState: { errors, isSubmitting } } = useForm<CheckoutForm>({
        resolver: zodResolver(checkoutSchema),
        defaultValues: { first: "", last: "", phone: "", email: "", address: "", province: "", city: "", postcode: "", notes: "" },
    });

    const province = useWatch({ control, name: "province" });
    const city = useWatch({ control, name: "city" });
    const postcode = useWatch({ control, name: "postcode" });
    const canQuote = addressReady({ province, city, postcode });
    const selectedCourierId = !canQuote && courierId !== "pickup" ? "" : courierId;
    const courier = courierById(selectedCourierId);
    const shippingCost = courier?.price ?? 0;
    const subtotal = selected.reduce((sum, item) => sum + item.lineTotal, 0);
    const tax = cart.tax;
    const total = Math.max(0, subtotal - voucherAmount + shippingCost + tax);

    useEffect(() => {
        const user = session?.user;
        if (!user) return;
        const [first, ...rest] = user.name.trim().split(/\s+/);
        if (first) setValue("first", first);
        if (rest.length) setValue("last", rest.join(" "));
        if (user.email) setValue("email", user.email);
    }, [session?.user, setValue]);

    const applyPromo = () => {
        const code = promo.trim().toUpperCase();
        if (!code) {
            setPromoMessage("Isi kode promo.");
            return;
        }
        if (code !== PROTOTYPE_VOUCHER.code) {
            setVoucherAmount(0);
            setPromoMessage("Kode promo tidak berlaku.");
            return;
        }
        setVoucherAmount(Math.min(PROTOTYPE_VOUCHER.value, subtotal));
        setPromoMessage(`Kode ${PROTOTYPE_VOUCHER.code} dipakai.`);
        toast(`Kode ${PROTOTYPE_VOUCHER.code} dipakai.`);
    };

    const onSubmit = (values: CheckoutForm) => {
        const chosenCourier = courierById(selectedCourierId);
        const chosenPayment = paymentById(paymentId);
        setShipError(chosenCourier ? "" : "Pilih salah satu jasa pengiriman.");
        setPayError(chosenPayment ? "" : "Pilih metode pembayaran.");
        if (!chosenCourier || !chosenPayment) return;
        writeCheckoutDraft({
            customer: values,
            courierId: chosenCourier.id,
            courierName: chosenCourier.name,
            paymentId: chosenPayment.id,
            paymentName: chosenPayment.name,
            voucherCode: voucherAmount ? PROTOTYPE_VOUCHER.code : "",
            voucherAmount,
            shippingCost: chosenCourier.price,
            subtotal,
            tax,
            total: Math.max(0, subtotal - voucherAmount + chosenCourier.price + tax),
            itemCount: selected.length,
            quantity: selected.reduce((sum, item) => sum + item.quantity, 0),
        });
        router.push("/checkout/pembayaran");
    };

    if (loading) {
        return <div className="flex min-h-[60vh] items-center justify-center gap-2 pt-28 text-sm text-[#62666D]"><LoaderCircle className="size-5 animate-spin" /> Memuat checkout…</div>;
    }

    if (!cart.checkoutReady || selected.length === 0) {
        return (
            <main className="mx-auto w-full max-w-[1180px] px-4 pt-28 pb-16 md:px-6">
                <CheckoutStepper current={1} />
                <div className="rounded-[24px] border border-[#EDEDED] bg-white p-10 text-center">
                    <h1 className="text-2xl font-bold">Keranjang perlu dicek dulu.</h1>
                    <p className="mt-2 text-sm text-[#62666D]">{cart.checkoutBlockers[0] || "Pilih produk di keranjang sebelum mengisi data pengiriman."}</p>
                    <Link href="/cart" className="mt-6 inline-flex h-12 items-center rounded-full bg-[#FF8A00] px-6 text-sm font-semibold text-black">Buka keranjang</Link>
                </div>
            </main>
        );
    }

    return (
        <main className="mx-auto w-full max-w-[1180px] px-4 pt-28 pb-16 md:px-6">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <h1 className="text-[32px] font-bold tracking-[-0.6px]">Checkout pesanan.</h1>
                <Link href="/cart" className="text-sm font-semibold text-[#BA4C00] hover:underline">Keranjang</Link>
            </div>
            <CheckoutStepper current={1} />

            {!session?.loggedIn && (
                <p className="mb-4 rounded-2xl bg-[#FFF4E6] px-4 py-3 text-sm">
                    Sudah punya akun? <Link href="/login?next=/checkout" className="font-semibold underline underline-offset-2">Masuk</Link> supaya alamat terisi dan pesanan bisa dilacak.
                </p>
            )}

            <form noValidate onSubmit={handleSubmit(onSubmit, () => {
                setShipError(courierById(selectedCourierId) ? "" : "Pilih salah satu jasa pengiriman.");
                setPayError(paymentById(paymentId) ? "" : "Pilih metode pembayaran.");
            })} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div className="space-y-4">
                    <section className="rounded-[24px] border border-[#EDEDED] bg-white p-5">
                        <div className="mb-4 flex items-start gap-3">
                            <User className="mt-0.5 size-5 text-[#BA4C00]" />
                            <div>
                                <h2 className="text-lg font-semibold">Data pemesan</h2>
                                <p className="text-sm text-[#62666D]">Dipakai untuk invoice, proof digital, dan pengiriman</p>
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <label className="grid gap-1.5 text-[13px] font-medium">Nama depan
                                <input className={inputClass} placeholder="Contoh: Andi" autoComplete="given-name" aria-invalid={Boolean(errors.first)} {...register("first")} />
                                <FieldError message={errors.first?.message} />
                            </label>
                            <label className="grid gap-1.5 text-[13px] font-medium">Nama belakang
                                <input className={inputClass} placeholder="Contoh: Saputra" autoComplete="family-name" aria-invalid={Boolean(errors.last)} {...register("last")} />
                                <FieldError message={errors.last?.message} />
                            </label>
                            <label className="grid gap-1.5 text-[13px] font-medium">No. WhatsApp
                                <input className={inputClass} placeholder="08xxxxxxxxxx atau +62" inputMode="tel" autoComplete="tel" aria-invalid={Boolean(errors.phone)} {...register("phone")} />
                                <FieldError message={errors.phone?.message} />
                            </label>
                            <label className="grid gap-1.5 text-[13px] font-medium">Email
                                <input className={inputClass} placeholder="andi@email.com" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register("email")} />
                                <FieldError message={errors.email?.message} />
                            </label>
                            <label className="grid gap-1.5 text-[13px] font-medium sm:col-span-2">Alamat
                                <input className={inputClass} placeholder="Nama jalan, nomor, RT/RW" autoComplete="street-address" aria-invalid={Boolean(errors.address)} {...register("address")} />
                                <FieldError message={errors.address?.message} />
                            </label>
                            <label className="grid gap-1.5 text-[13px] font-medium">Provinsi
                                <select className={inputClass} autoComplete="address-level1" aria-invalid={Boolean(errors.province)} {...register("province")}>
                                    <option value="">Pilih provinsi</option>
                                    {PROVINCES.map((name) => <option key={name} value={name}>{name}</option>)}
                                </select>
                                <FieldError message={errors.province?.message} />
                            </label>
                            <label className="grid gap-1.5 text-[13px] font-medium">Kota/Kabupaten
                                <input className={inputClass} placeholder="Contoh: Bekasi" autoComplete="address-level2" aria-invalid={Boolean(errors.city)} {...register("city")} />
                                <FieldError message={errors.city?.message} />
                            </label>
                            <label className="grid gap-1.5 text-[13px] font-medium">Kode pos
                                <input className={inputClass} placeholder="Contoh: 17530" inputMode="numeric" maxLength={5} autoComplete="postal-code" aria-invalid={Boolean(errors.postcode)} {...register("postcode")} />
                                <FieldError message={errors.postcode?.message} />
                            </label>
                            <label className="grid gap-1.5 text-[13px] font-medium sm:col-span-2">Catatan pesanan (opsional)
                                <textarea className="min-h-20 w-full rounded-[14px] border border-[#D9DCE1] bg-white px-4 py-3 text-sm outline-none placeholder:text-[#8A8F99] focus:border-[#FF8A00] focus:shadow-[0_0_0_3px_rgba(255,138,0,0.22)]" placeholder="Instruksi khusus, misalnya jam terima paket" {...register("notes")} />
                                <FieldError message={errors.notes?.message} />
                            </label>
                        </div>
                    </section>

                    <section className="rounded-[24px] border border-[#EDEDED] bg-white p-5">
                        <div className="mb-4 flex items-start gap-3">
                            <Truck className="mt-0.5 size-5 text-[#BA4C00]" />
                            <div>
                                <h2 className="text-lg font-semibold">Cara menerima pesanan</h2>
                                <p className="text-sm text-[#62666D]">Dikirim ke alamatmu atau diambil sendiri</p>
                            </div>
                        </div>
                        {!canQuote && (
                            <p className="mb-3 flex items-start gap-2 rounded-2xl bg-[#F4F7FF] px-4 py-3 text-sm text-[#3B4A6B]">
                                <MapPin className="mt-0.5 size-4 shrink-0" />
                                Isi provinsi, kota, dan kode pos untuk melihat pilihan kurir, atau pilih ambil sendiri.
                            </p>
                        )}
                        <div className="space-y-2" role="radiogroup" aria-label="Jasa pengiriman">
                            {COURIERS.filter((option) => option.pickup || canQuote).map((option) => (
                                <label key={option.id} className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 ${selectedCourierId === option.id ? "border-[#FF8A00] bg-[#FFF8F0]" : "border-[#EDEDED]"}`}>
                                    <input type="radio" name="courier" className="accent-[#FF8A00]" checked={selectedCourierId === option.id} onChange={() => { setCourierId(option.id); setShipError(""); }} />
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm font-semibold">{option.name}</span>
                                        <span className="block text-xs text-[#62666D]">{option.eta}</span>
                                    </span>
                                    <span className="text-sm font-semibold">{option.price ? rp(option.price) : "Rp0"}</span>
                                </label>
                            ))}
                        </div>
                        {canQuote && <p className="mt-3 text-xs text-[#62666D]">Tarif contoh untuk prototipe. Di situs live, kurir dan tarif asli datang dari Biteship sesuai alamat.</p>}
                        {shipError && <p className="mt-2 text-xs font-medium text-[#A50D26]">{shipError}</p>}
                    </section>

                    <section className="rounded-[24px] border border-[#EDEDED] bg-white p-5">
                        <div className="mb-4 flex items-start gap-3">
                            <Wallet className="mt-0.5 size-5 text-[#BA4C00]" />
                            <div>
                                <h2 className="text-lg font-semibold">Cara bayar</h2>
                                <p className="text-sm text-[#62666D]">Pilih metode yang paling mudah buatmu</p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            {PAYMENT_GROUPS.map((group) => (
                                <div key={group.label}>
                                    <p className="mb-2 text-xs font-semibold tracking-wide text-[#62666D] uppercase">{group.label}</p>
                                    <div className="space-y-2">
                                        {group.methods.map((method) => (
                                            <label key={method.id} className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 ${paymentId === method.id ? "border-[#FF8A00] bg-[#FFF8F0]" : "border-[#EDEDED]"}`}>
                                                <input type="radio" name="payment" className="accent-[#FF8A00]" checked={paymentId === method.id} onChange={() => { setPaymentId(method.id); setPayError(""); }} />
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-sm font-semibold">{method.name}</span>
                                                    {method.detail && <span className="block text-xs text-[#62666D]">{method.detail}</span>}
                                                </span>
                                                <span className="flex flex-wrap justify-end gap-1">
                                                    {method.logos.map((logo) => <span key={logo} className="rounded-md bg-[#F6F6F6] px-2 py-1 text-[10px] font-semibold text-[#3B3D47]">{logo}</span>)}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        {payError && <p className="mt-2 text-xs font-medium text-[#A50D26]">{payError}</p>}
                    </section>
                </div>

                <aside className="h-fit rounded-[24px] border border-[#EDEDED] bg-white p-5 lg:sticky lg:top-28">
                    <details open className="group">
                        <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-semibold">
                            Pesanan kamu ({selected.length} produk)
                            <ChevronDown className="size-4 transition group-open:rotate-180" />
                        </summary>
                        <ul className="mt-4 space-y-3">
                            {selected.map((item) => (
                                <li key={item.key} className="flex gap-3">
                                    {item.files[0]?.previewUrl ? <img src={item.files[0].previewUrl} alt="" className="size-14 rounded-xl bg-[#F6F6F6] object-contain" /> : <div className="size-14 rounded-xl bg-[#F6F6F6]" />}
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold">{item.name}</p>
                                        <p className="text-xs text-[#62666D]">{item.quantity.toLocaleString("id-ID")} pcs, {item.spec.width} × {item.spec.height} mm, {item.spec.variants} desain</p>
                                    </div>
                                    <p className="text-sm font-semibold">{rp(item.lineTotal)}</p>
                                </li>
                            ))}
                        </ul>
                    </details>

                    <div className="mt-4 flex gap-2">
                        <input value={promo} onChange={(event) => setPromo(event.target.value)} placeholder="KODE PROMO" aria-label="Kode promo" className="h-11 min-w-0 flex-1 rounded-xl border border-[#E5E5E5] px-3 text-sm uppercase" />
                        <button type="button" onClick={applyPromo} className="h-11 px-3 text-sm font-semibold text-[#BA4C00]">Pakai</button>
                    </div>
                    {promoMessage && <p className="mt-2 text-xs text-[#62666D]" role="status">{promoMessage}</p>}

                    <dl className="mt-4 space-y-2 text-sm">
                        <div className="flex justify-between"><dt>Subtotal</dt><dd>{rp(subtotal)}</dd></div>
                        {voucherAmount > 0 && <div className="flex justify-between text-[#0F7B3A]"><dt>Promo {PROTOTYPE_VOUCHER.code}</dt><dd>-{rp(voucherAmount)}</dd></div>}
                        <div className="flex justify-between"><dt>Ongkos kirim</dt><dd>{courier ? (shippingCost ? rp(shippingCost) : "Rp0") : "Pilih kurir"}</dd></div>
                        <div className="flex justify-between"><dt>Pajak</dt><dd>{rp(tax)}</dd></div>
                        <div className="flex justify-between border-t pt-3 text-base font-semibold"><dt>Total</dt><dd>{rp(total)}</dd></div>
                    </dl>

                    <button type="submit" disabled={isSubmitting} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#FF8A00] text-sm font-semibold text-black disabled:opacity-40">
                        <Lock className="size-4" /> Buat pesanan
                    </button>
                    <p className="mt-3 text-xs leading-5 text-[#62666D]">Prototipe: pesanan WooCommerce dan pembayaran sungguhan belum dibuat. Langkah berikutnya hanya simulasi.</p>
                </aside>
            </form>
        </main>
    );
}
