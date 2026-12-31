"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, FileText, LayoutGrid, MapPin, Settings, ShoppingBag } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { fetchDashboard } from "@/lib/wp-api";
import { useCart } from "@/hooks/useCart";
import { AccountGate } from "@/containers/dashboard/AccountGate";

const NAV = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
    { href: "/dashboard/orders", label: "Pesanan", icon: ShoppingBag, badge: "orders" as const },
    { href: "/dashboard/penawaran", label: "Penawaran", icon: FileText, badge: "quotes" as const },
    { href: "/dashboard/address", label: "Alamat", icon: MapPin },
    { href: "/dashboard/bisnis", label: "Profil Bisnis", icon: Building2 },
    { href: "/dashboard/profile", label: "Pengaturan Akun", icon: Settings },
];

export function DashboardShell({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const { session } = useCart();
    const [counts, setCounts] = useState({ orders: 0, quotes: 0 });
    const name = session?.user?.name || "Akun";
    const email = session?.user?.email || "";

    useEffect(() => {
        void fetchDashboard()
            .then((data) => setCounts(data.counts))
            .catch(() => undefined);
    }, [pathname]);

    return (
        <AccountGate>
            <main className="mx-auto grid w-full max-w-[1180px] min-w-0 grid-cols-1 gap-4 overflow-x-clip px-4 pt-28 pb-16 md:grid-cols-[240px_minmax(0,1fr)] md:gap-6 md:px-6">
                <aside className="contents md:flex md:flex-col md:gap-4">
                    <div className="order-1 rounded-[22px] border border-[#EDEDED] bg-white p-4">
                        <p className="text-[11px] font-semibold tracking-[0.08em] text-[#8A8F99] uppercase">Akun saya</p>
                        <div className="mt-3 flex items-center gap-3">
                            <span className="grid size-10 place-items-center rounded-full bg-[#111] text-sm font-bold text-white">{name.slice(0, 1).toUpperCase()}</span>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold">{name}</p>
                                <p className="truncate text-xs text-[#62666D]">{email}</p>
                            </div>
                        </div>
                    </div>
                    <nav aria-label="Menu akun" className="order-2 min-w-0 max-w-full rounded-[22px] border border-[#EDEDED] bg-white p-2">
                        <p className="hidden px-3 pt-2 pb-1 text-[11px] font-semibold tracking-[0.08em] text-[#8A8F99] uppercase md:block">Menu</p>
                        <div className="flex gap-1 overflow-x-auto md:block">
                            {NAV.map((item) => {
                                const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
                                const badge = item.badge ? counts[item.badge] : 0;
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`flex min-h-11 shrink-0 items-center gap-2.5 rounded-2xl px-3 text-sm font-medium md:shrink ${active ? "bg-[#FFF4E6] text-[#BA4C00]" : "text-[#333] hover:bg-[#F7F7F7]"}`}
                                    >
                                        <Icon className="size-4" strokeWidth={1.8} />
                                        <span className="md:flex-1">{item.label}</span>
                                        {badge > 0 && <span className="rounded-full bg-[#FF8A00] px-1.5 text-[10px] font-bold text-black">{badge}</span>}
                                    </Link>
                                );
                            })}
                        </div>
                    </nav>
                    <div className="order-4 rounded-[22px] border border-[#EDEDED] bg-white p-4">
                        <p className="text-sm font-semibold">Butuh bantuan?</p>
                        <p className="mt-1 text-xs leading-5 text-[#62666D]">Tim CS kami siap membantu pesanan & desain label Anda.</p>
                        <a href="https://wa.me/628118588583" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex h-10 items-center rounded-full bg-[#25D366] px-4 text-xs font-semibold text-white">Chat WhatsApp</a>
                    </div>
                </aside>
                <section className="order-3 min-w-0">{children}</section>
            </main>
        </AccountGate>
    );
}
