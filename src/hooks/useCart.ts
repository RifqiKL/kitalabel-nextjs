"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { emptyCart, type CartPayload, type SessionPayload } from "@/models/cart";
import { fetchCart, fetchSession } from "@/lib/wp-api";

type Store = {
    cart: CartPayload;
    session: SessionPayload | null;
    loading: boolean;
    error: string;
};

let store: Store = { cart: emptyCart(), session: null, loading: true, error: "" };
const listeners = new Set<() => void>();
let inflight: Promise<void> | null = null;

function emit() {
    listeners.forEach((listener) => listener());
}

function setStore(next: Partial<Store>) {
    store = { ...store, ...next };
    emit();
}

export function setCart(cart: CartPayload) {
    setStore({ cart, loading: false, error: "" });
}

export async function refreshCart() {
    if (inflight) return inflight;
    inflight = Promise.all([fetchCart(), fetchSession()])
        .then(([cart, session]) => setStore({ cart, session, loading: false, error: "" }))
        .catch((error: unknown) => setStore({
            loading: false,
            error: error instanceof Error ? error.message : "Keranjang gagal dimuat.",
        }))
        .finally(() => { inflight = null; });
    return inflight;
}

export function useCart() {
    const snapshot = useSyncExternalStore(
        (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        () => store,
        () => store,
    );

    useEffect(() => {
        void refreshCart();
    }, []);

    const reload = useCallback(() => refreshCart(), []);
    return { ...snapshot, reload, setCart };
}
