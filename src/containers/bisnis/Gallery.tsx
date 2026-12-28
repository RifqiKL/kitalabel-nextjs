"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Shot = { src: string; caption?: string; alt?: string };

const columnClass = {
    2: "grid-cols-2",
    3: "grid-cols-2 min-[761px]:grid-cols-3",
    4: "grid-cols-2 min-[761px]:grid-cols-3 min-[1101px]:grid-cols-4",
    5: "grid-cols-2 min-[761px]:grid-cols-3 min-[1101px]:grid-cols-5",
    6: "grid-cols-2 min-[761px]:grid-cols-3",
} as const;

export function Gallery({ shots, columns, contain = false }: { shots: Shot[]; columns: 2 | 3 | 4 | 5 | 6; contain?: boolean }) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [open, setOpen] = useState<Shot | null>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <>
            <div className={`mt-6 grid gap-3 ${columnClass[columns]}`}>
                {shots.map((shot, index) => {
                    const span = index === shots.length - 1 && shots.length % 2 === 1;
                    const label = shot.caption || shot.alt || `contoh ${index + 1}`;
                    return (
                        <figure key={`${shot.src}-${label}-${index}`} className={`m-0 min-w-0 ${span ? "max-[760px]:col-span-2" : ""}`}>
                            <button
                                type="button"
                                aria-label={`Perbesar foto ${label}`}
                                onClick={() => setOpen(shot)}
                                className={`relative block w-full cursor-zoom-in overflow-hidden rounded-[20px] bg-[#F2F3F5] p-0 ${span ? "aspect-square max-[760px]:aspect-[2/1]" : "aspect-square"}`}
                            >
                                <Image src={shot.src} alt={shot.alt || shot.caption || ""} fill sizes="(max-width: 760px) 50vw, 360px" className={`${contain ? "object-contain p-3" : "object-cover"} transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] hover:scale-[1.04] motion-reduce:transition-none`} />
                            </button>
                            {shot.caption && <figcaption className="mt-2 text-[13px] leading-[18px] font-semibold">{shot.caption}</figcaption>}
                        </figure>
                    );
                })}
            </div>

            <dialog
                ref={dialogRef}
                onClose={() => setOpen(null)}
                onClick={(event) => {
                    if (event.target === dialogRef.current) setOpen(null);
                }}
                className="w-[min(520px,calc(100%-24px))] rounded-3xl border-0 bg-white p-0 backdrop:bg-[rgba(0,6,26,0.7)]"
            >
                {open && (
                    <>
                        <Image src={open.src} alt={open.alt || open.caption || ""} width={1040} height={1040} className="block max-h-[calc(100dvh-96px)] w-full object-contain" />
                        <div className="flex items-center justify-between py-2 pr-2 pl-4 text-[13px]">
                            <span>{open.caption || open.alt}</span>
                            <button type="button" aria-label="Tutup foto" onClick={() => setOpen(null)} className="grid size-10 place-items-center rounded-full border border-[#EDEDED]">
                                <X aria-hidden="true" className="size-4" strokeWidth={1.8} />
                            </button>
                        </div>
                    </>
                )}
            </dialog>
        </>
    );
}
