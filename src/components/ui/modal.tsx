"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Modal({ title, description, children, onClose, className, hideClose = false }: {
    title: string;
    description?: string;
    children: ReactNode;
    onClose?: () => void;
    className?: string;
    hideClose?: boolean;
}) {
    const ref = useRef<HTMLDialogElement>(null);
    const id = useId();
    useEffect(() => {
        const dialog = ref.current;
        if (dialog && !dialog.open) dialog.showModal();
        return () => { if (dialog?.open) dialog.close(); };
    }, []);

    return (
        <dialog
            ref={ref}
            aria-labelledby={id}
            onCancel={(event) => {
                event.preventDefault();
                onClose?.();
            }}
            className={cn("m-auto max-h-[92dvh] w-[calc(100%-24px)] max-w-lg overflow-hidden rounded-2xl border-0 bg-white p-0 text-neutral-900 shadow-2xl backdrop:bg-black/55", className)}
        >
            <div className="flex max-h-[92dvh] flex-col">
                <header className="flex shrink-0 items-start justify-between gap-4 px-6 pt-5 pb-4">
                    <div>
                        <h2 id={id} className="text-lg font-semibold">{title}</h2>
                        {description && <p className="mt-1 text-sm text-neutral-500">{description}</p>}
                    </div>
                    {!hideClose && onClose && (
                        <button type="button" onClick={onClose} aria-label="Tutup dialog" className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-orange-500">
                            <X className="size-5" />
                        </button>
                    )}
                </header>
                {children}
            </div>
        </dialog>
    );
}
