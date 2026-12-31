"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { Check, ChevronDown, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export const selectedClass = "border-[#ff8a00] bg-[#fffaf5] shadow-[inset_0_0_6px_#ff8a0040]";
export const surfaceClass = "rounded-[10px] border border-gray-200 bg-white";
const fieldClass = cn(surfaceClass, "text-sm text-gray-800 transition-colors focus-within:border-[#ff8a00] focus-within:ring-2 focus-within:ring-[#ff8a00]/15 has-aria-invalid:border-red-400");
const bareInput = "min-w-0 bg-transparent outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

function InfoTip({ label, above, children }: { label: string; above?: boolean; children: ReactNode }) {
    const id = useId();
    const [open, setOpen] = useState(false);
    return (
        <span className="group/tip ml-2 inline-flex">
            <button type="button" aria-label={`Info ${label}`} aria-describedby={id} aria-expanded={open}
                onClick={() => setOpen((v) => !v)} onBlur={() => setOpen(false)}
                onKeyDown={(e) => {
                    if (e.key === "Escape" && open) {
                        e.preventDefault();
                        setOpen(false);
                    }
                }}
                className="grid size-6 cursor-help place-items-center rounded-full border border-blue-200 bg-blue-50 text-blue-600">
                <Info className="size-3.5" />
            </button>
            <span id={id} role="tooltip" className={cn(
                "absolute left-0 z-30 w-64 rounded-lg bg-gray-900 px-3 py-2 text-xs/relaxed font-normal text-white shadow-lg",
                above ? "bottom-full mb-2" : "top-full mt-2",
                open ? "block" : "hidden group-hover/tip:block group-has-focus-visible/tip:block",
            )}>{children}</span>
        </span>
    );
}

export function SpecLabel({ id, htmlFor, required, suffix, info, infoAbove, children, className }: {
    id?: string; htmlFor?: string; required?: boolean; suffix?: string; info?: ReactNode; infoAbove?: boolean; children: string; className?: string;
}) {
    const Tag = htmlFor ? "label" : "span";
    return (
        <div className={cn("relative mb-2.5 flex min-h-6 items-center gap-1.5 text-sm font-semibold text-gray-600", className)}>
            <span className="flex items-center gap-1.5">
                <Tag id={id} htmlFor={htmlFor}>{children}</Tag>
                {required && <span aria-hidden="true" className="text-red-500">*</span>}
                {suffix && <em className="text-gray-500">{suffix}</em>}
            </span>
            {info && <InfoTip label={children} above={infoAbove}>{info}</InfoTip>}
        </div>
    );
}

export function SpecTile({ image, label, className, ...props }: ComponentProps<"button"> & { image: string; label: string }) {
    return (
        <button type="button" {...props} className={cn(
            surfaceClass,
            "flex min-w-0 cursor-pointer flex-col items-center justify-center gap-2 px-1 py-2.5 text-xs text-gray-800 transition-colors enabled:hover:border-[#ff8a00]/60 aria-pressed:border-[#ff8a00] aria-pressed:bg-[#fffaf5] aria-pressed:text-[#ff8a00] aria-pressed:enabled:hover:border-[#ff8a00] disabled:cursor-not-allowed disabled:opacity-100!",
            className,
        )}>
            <img src={image} alt="" className="h-8 w-10 object-contain" />
            <span className="max-w-full truncate">{label}</span>
        </button>
    );
}

export function DimensionInput({ label, ...props }: ComponentProps<"input"> & { label: string }) {
    return (
        <label className={cn(fieldClass, "flex min-h-10.5 cursor-text flex-col-reverse justify-center gap-0.5 px-3 py-1.5 lg:flex-row lg:items-center lg:gap-2 lg:py-0")}>
            <input type="number" aria-label={label} className={cn(bareInput, "w-full text-gray-900 lg:flex-1")} {...props} />
            <span aria-hidden="true" className="shrink-0 text-[11px] text-gray-400 lg:text-sm">{label}</span>
        </label>
    );
}

export function QuantityInput(props: ComponentProps<"input">) {
    return (
        <span className={cn(fieldClass, "flex h-10.5 w-39 min-w-24 items-center rounded-lg px-3 has-placeholder-shown:bg-gray-50")}>
            <input type="number" className="w-full min-w-0 bg-transparent outline-none placeholder:text-gray-300" {...props} />
        </span>
    );
}

export type SpecOption<T extends string | number> = { value: T; label: string; image?: string; photo?: boolean };

function OptionIcon({ option }: { option: SpecOption<string | number> }) {
    if (!option.image) return null;
    return <img src={option.image} alt="" className={cn("size-5 shrink-0", option.photo ? "rounded-full border border-gray-200 object-cover" : "object-contain")} />;
}

export function SpecSelect<T extends string | number>({ labelledBy, value, options, onChange }: {
    labelledBy: string; value: T; options: SpecOption<T>[]; onChange: (value: T) => void;
}) {
    const id = useId();
    const root = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
    const [active, setActive] = useState(selectedIndex);
    const selected = options[selectedIndex];

    useEffect(() => {
        if (!open) return;
        const close = (e: PointerEvent) => {
            if (!root.current?.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener("pointerdown", close);
        return () => document.removeEventListener("pointerdown", close);
    }, [open]);

    const show = () => {
        setActive(selectedIndex);
        setOpen(true);
    };
    const choose = (index: number) => {
        onChange(options[index].value);
        setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
        const last = options.length - 1;
        if (e.key === "Tab") return setOpen(false);
        if (e.key === "Escape" && open) {
            e.preventDefault();
            return setOpen(false);
        }
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            return open ? choose(active) : show();
        }
        const next = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: last }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        if (open) setActive(Math.min(last, Math.max(0, next)));
        else show();
    };

    return (
        <div ref={root} className="relative">
            <button type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`}
                aria-labelledby={`${labelledBy} ${id}-value`} aria-activedescendant={open ? `${id}-${active}` : undefined}
                onClick={() => open ? setOpen(false) : show()} onKeyDown={onKeyDown}
                className={cn(surfaceClass, "flex h-13 w-full cursor-pointer items-center gap-2 px-2.5 text-left lg:gap-2.5 lg:px-3 text-sm text-gray-800 transition-colors hover:border-gray-300 aria-expanded:border-[#ff8a00]")}>
                <OptionIcon option={selected} />
                <span id={`${id}-value`} className="min-w-0 flex-1 truncate">{selected.label}</span>
                <ChevronDown className={cn("size-4 shrink-0 text-gray-500 transition-transform", open && "rotate-180")} />
            </button>
            <ul id={`${id}-list`} role="listbox" aria-labelledby={labelledBy} hidden={!open}
                className="absolute inset-x-0 top-full z-20 mt-1.5 rounded-[10px] border border-gray-200 bg-white p-1 shadow-lg">
                {options.map((option, index) => (
                    <li key={option.value} id={`${id}-${index}`} role="option" aria-selected={index === selectedIndex}
                        onPointerMove={() => setActive(index)} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(index)}
                        className={cn("flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-2 text-sm text-gray-800", index === active && "bg-orange-50")}>
                        <OptionIcon option={option} />
                        <span className="min-w-0 flex-1">{option.label}</span>
                        {index === selectedIndex && <Check className="size-4 shrink-0 text-[#ff8a00]" />}
                    </li>
                ))}
            </ul>
        </div>
    );
}
