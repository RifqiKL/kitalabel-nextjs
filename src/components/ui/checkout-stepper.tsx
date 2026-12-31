import Link from "next/link";
import { Check, ShoppingCart, Truck, Wallet } from "lucide-react";

const STEPS = [
    { href: "/cart", label: "Keranjang", icon: ShoppingCart },
    { href: "/checkout", label: "Data & Pengiriman", icon: Truck },
    { href: "/checkout/pembayaran", label: "Pembayaran", icon: Wallet },
] as const;

export function CheckoutStepper({ current }: { current: 0 | 1 | 2 }) {
    return (
        <ol className="mb-6 flex flex-wrap items-center gap-2 text-sm" aria-label="Langkah pemesanan">
            {STEPS.map((step, index) => {
                const done = index < current;
                const active = index === current;
                const Icon = done ? Check : step.icon;
                const content = (
                    <>
                        <span className={`grid size-7 place-items-center rounded-full ${active ? "bg-[#FF8A00] text-black" : done ? "bg-[#FFF4E6] text-[#BA4C00]" : "bg-[#F2F2F2] text-[#8A8F99]"}`}>
                            <Icon className="size-3.5" aria-hidden="true" />
                        </span>
                        <span className={active ? "font-semibold text-black" : "text-[#62666D]"}>{step.label}</span>
                    </>
                );
                return (
                    <li key={step.href} className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
                        {done ? <Link href={step.href} className="flex items-center gap-2 hover:opacity-80">{content}</Link> : <span className="flex items-center gap-2">{content}</span>}
                        {index < STEPS.length - 1 && <span className="mx-1 hidden h-px w-8 bg-[#E5E5E5] sm:block" aria-hidden="true" />}
                    </li>
                );
            })}
        </ol>
    );
}
