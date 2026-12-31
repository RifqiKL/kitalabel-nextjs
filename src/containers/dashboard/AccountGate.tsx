"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { useCart } from "@/hooks/useCart";

export function AccountGate({ children }: { children: ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const { session, loading, error } = useCart();

    useEffect(() => {
        if (!loading && (!session || !session.loggedIn)) {
            router.replace(`/login?next=${encodeURIComponent(pathname)}`);
        }
    }, [loading, pathname, router, session]);

    const ready = !loading && Boolean(session?.loggedIn);

    return (
        <>
            {!ready && (
                <div className="flex min-h-[60vh] items-center justify-center gap-2 pt-28 text-sm text-[#62666D]">
                    {error && !session ? error : loading ? <><LoaderCircle className="size-5 animate-spin" /> Memuat akun…</> : "Mengarahkan ke halaman masuk…"}
                </div>
            )}
            <div hidden={!ready}>{children}</div>
        </>
    );
}
