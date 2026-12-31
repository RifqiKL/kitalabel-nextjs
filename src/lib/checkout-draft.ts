"use client";

import { useSyncExternalStore } from "react";
import type { CheckoutDraft } from "@/models/checkout";

const KEY = "kl_checkout_draft";
const listeners = new Set<() => void>();
let cachedRaw = "";
let cachedDraft: CheckoutDraft | null = null;

function parseDraft(raw: string): CheckoutDraft | null {
    if (!raw) return null;
    try {
        const draft = JSON.parse(raw) as CheckoutDraft;
        return draft?.customer && draft.courierId && draft.paymentId ? draft : null;
    } catch {
        return null;
    }
}

function emit() {
    listeners.forEach((listener) => listener());
}

export function readCheckoutDraft(): CheckoutDraft | null {
    if (typeof window === "undefined") return null;
    const raw = sessionStorage.getItem(KEY) || "";
    if (raw !== cachedRaw) {
        cachedRaw = raw;
        cachedDraft = parseDraft(raw);
    }
    return cachedDraft;
}

export function writeCheckoutDraft(draft: CheckoutDraft) {
    const raw = JSON.stringify(draft);
    sessionStorage.setItem(KEY, raw);
    cachedRaw = raw;
    cachedDraft = draft;
    emit();
}

export function clearCheckoutDraft() {
    sessionStorage.removeItem(KEY);
    cachedRaw = "";
    cachedDraft = null;
    emit();
}

export function useCheckoutDraft() {
    return useSyncExternalStore(
        (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        readCheckoutDraft,
        () => null,
    );
}
