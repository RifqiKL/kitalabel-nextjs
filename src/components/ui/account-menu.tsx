"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Building2, FileText, LayoutGrid, LogOut, MapPin, Settings, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/toast";
import { refreshCart } from "@/hooks/useCart";
import { logoutAccount } from "@/lib/wp-api";
import type { SessionUser } from "@/models/cart";

const MENU = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
    { href: "/dashboard/orders", label: "Pesanan", icon: ShoppingBag },
    { href: "/dashboard/penawaran", label: "Penawaran", icon: FileText },
    { href: "/dashboard/address", label: "Alamat", icon: MapPin },
    { href: "/dashboard/bisnis", label: "Profil Bisnis", icon: Building2 },
    { href: "/dashboard/profile", label: "Pengaturan Akun", icon: Settings },
] as const;

function initials(name: string) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "AK";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function firstName(name: string) {
    return name.trim().split(/\s+/)[0] || name;
}

function isActive(pathname: string, href: string) {
    return href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
}

export function AccountMenu({ user }: { user: SessionUser }) {
    const pathname = usePathname();
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const closeTimer = useRef<number>(0);
    const rootRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        function handlePointerDown(event: PointerEvent) {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
        }
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") setOpen(false);
        }
        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
            window.clearTimeout(closeTimer.current);
        };
    }, []);

    const show = () => {
        window.clearTimeout(closeTimer.current);
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) setOpen(true);
    };
    const hide = () => {
        window.clearTimeout(closeTimer.current);
        closeTimer.current = window.setTimeout(() => setOpen(false), 180);
    };

    const logout = async () => {
        setBusy(true);
        try {
            await logoutAccount();
            await refreshCart();
            setOpen(false);
            router.push("/");
        } catch (err) {
            toast(err instanceof Error ? err.message : "Keluar gagal. Coba lagi.", "error");
        } finally {
            setBusy(false);
        }
    };

    return (
        <div ref={rootRef} className="relative" onMouseEnter={show} onMouseLeave={hide}>
            <Link
                href="/dashboard"
                aria-haspopup="menu"
                aria-expanded={open}
                className="flex items-center gap-2 pl-2 text-sm font-medium"
            >
                <span className="flex size-7 items-center justify-center rounded-full bg-orange-500 text-[11px] font-bold text-black">{initials(user.name)}</span>
                <span className="hidden xl:inline">{firstName(user.name)}</span>
            </Link>
            {open && (
                <div
                    role="menu"
                    aria-label="Menu akun"
                    className="absolute right-0 top-[calc(100%+10px)] z-50 w-[264px] rounded-[22px] border border-[#E7E7E7] bg-white p-2 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.3)]"
                >
                    <div className="mb-1.5 border-b border-[#EEE] px-3 pt-2.5 pb-3">
                        <p className="truncate text-sm font-bold leading-5">{user.name}</p>
                        <p className="truncate text-xs leading-[18px] text-[#62666D]">{user.email}</p>
                    </div>
                    <nav aria-label="Menu akun" className="flex flex-col gap-0.5">
                        {MENU.map((item) => {
                            const Icon = item.icon;
                            const active = isActive(pathname, item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    role="menuitem"
                                    aria-current={active ? "page" : undefined}
                                    onClick={() => setOpen(false)}
                                    className={`flex h-10 items-center gap-3 rounded-xl px-3 text-[13px] ${active ? "bg-[#FFF4E6] font-semibold text-black" : "font-medium text-black hover:bg-[#F6F6F6]"}`}
                                >
                                    <Icon className="size-[18px]" strokeWidth={1.8} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                    <button
                        type="button"
                        role="menuitem"
                        disabled={busy}
                        onClick={() => void logout()}
                        className="mt-1.5 flex h-[46px] w-full items-center gap-3 border-t border-[#EEE] px-3 text-left text-[13px] font-medium text-[#B42318] hover:bg-[#F6F6F6] disabled:opacity-50"
                    >
                        <LogOut className="size-[18px]" strokeWidth={1.8} />
                        {busy ? "Keluar…" : "Keluar"}
                    </button>
                </div>
            )}
        </div>
    );
}

export function AccountMenuLinks({ user, onNavigate }: { user: SessionUser; onNavigate: () => void }) {
    const pathname = usePathname();
    const router = useRouter();
    const [busy, setBusy] = useState(false);

    const logout = async () => {
        setBusy(true);
        try {
            await logoutAccount();
            await refreshCart();
            onNavigate();
            router.push("/");
        } catch (err) {
            toast(err instanceof Error ? err.message : "Keluar gagal. Coba lagi.", "error");
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="mt-2 border-t border-[#EEE] pt-2">
            <p className="px-3 py-1 text-sm font-semibold">{user.name}</p>
            <p className="px-3 pb-2 text-xs text-[#62666D]">{user.email}</p>
            {MENU.map((item) => {
                const Icon = item.icon;
                const active = isActive(pathname, item.href);
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm ${active ? "bg-[#FFF4E6] font-semibold" : "font-medium hover:bg-gray-50"}`}
                    >
                        <Icon className="size-4" strokeWidth={1.8} />
                        {item.label}
                    </Link>
                );
            })}
            <button
                type="button"
                disabled={busy}
                onClick={() => void logout()}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium text-[#B42318] hover:bg-gray-50 disabled:opacity-50"
            >
                <LogOut className="size-4" strokeWidth={1.8} />
                {busy ? "Keluar…" : "Keluar"}
            </button>
        </div>
    );
}
