"use client";

import { useSyncExternalStore } from "react";
import { X } from "lucide-react";

type ToastKind = "info" | "error";

type ToastItem = {
    id: number;
    text: string;
    kind: ToastKind;
};

let nextId = 1;
let toasts: ToastItem[] = [];
const listeners = new Set<() => void>();

function emit() {
    listeners.forEach((listener) => listener());
}

export function toast(text: string, kind: ToastKind = "info") {
    const id = nextId++;
    toasts = [...toasts, { id, text, kind }];
    emit();
    window.setTimeout(() => dismissToast(id), 4000);
}

export function dismissToast(id: number) {
    const next = toasts.filter((item) => item.id !== id);
    if (next.length === toasts.length) return;
    toasts = next;
    emit();
}

export function Toaster() {
    const items = useSyncExternalStore(
        (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        () => toasts,
        () => toasts,
    );

    if (items.length === 0) return null;

    return (
        <div className="pointer-events-none fixed right-4 bottom-4 z-[120] flex w-[min(100%-2rem,24rem)] flex-col gap-2">
            {items.map((item) => (
                <div
                    key={item.id}
                    role={item.kind === "error" ? "alert" : "status"}
                    className={`pointer-events-auto flex items-start gap-3 rounded-lg px-4 py-3 text-sm shadow-lg ${item.kind === "error" ? "bg-red-600 text-white" : "bg-neutral-900 text-white"}`}
                >
                    <span className="min-w-0 flex-1">{item.text}</span>
                    <button type="button" aria-label="Tutup notifikasi" onClick={() => dismissToast(item.id)}>
                        <X className="size-4" />
                    </button>
                </div>
            ))}
        </div>
    );
}
