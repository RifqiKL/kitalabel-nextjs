import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export const studioButton = cva(
    "inline-flex min-h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border px-2.5 py-1.5 text-xs/tight font-medium whitespace-nowrap",
    {
        variants: {
            variant: {
                default: "border-neutral-200 bg-white not-disabled:hover:bg-neutral-100",
                primary: "border-[#ff8a00] bg-[#ff8a00] text-white enabled:hover:bg-[#e67c00]",
            },
        },
        defaultVariants: { variant: "default" },
    },
);

export function StudioButton({ variant, className, type = "button", ...props }: ComponentProps<"button"> & VariantProps<typeof studioButton>) {
    return <button type={type} className={cn(studioButton({ variant }), className)} {...props} />;
}

const iconButton = cva(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md text-xs text-[#555] enabled:hover:bg-neutral-100 aria-pressed:bg-[#fff0dc] aria-pressed:text-[#d96f00]",
    {
        variants: {
            size: {
                default: "size-8 [&_svg]:size-4",
                sm: "h-7 w-6.25 [&_svg]:size-3.25",
            },
        },
        defaultVariants: { size: "default" },
    },
);

export function IconButton({ size, className, type = "button", ...props }: ComponentProps<"button"> & VariantProps<typeof iconButton>) {
    return <button type={type} className={cn(iconButton({ size }), className)} {...props} />;
}

const choiceButton = cva(
    "flex cursor-pointer items-center rounded-lg border border-neutral-200 aria-pressed:border-[#ff8a00] aria-pressed:bg-orange-50 aria-pressed:text-[#c96600]",
    {
        variants: {
            layout: {
                tile: "flex-col justify-center gap-1.25 bg-white px-1 py-2.5 text-[11px]",
                row: "min-h-12.5 w-full justify-between gap-3 px-4 py-1.5 text-left text-sm",
            },
        },
        defaultVariants: { layout: "tile" },
    },
);

export function ChoiceButton({ layout, className, type = "button", ...props }: ComponentProps<"button"> & VariantProps<typeof choiceButton>) {
    return <button type={type} className={cn(choiceButton({ layout }), className)} {...props} />;
}

const tileButton = cva(
    "cursor-pointer rounded-lg border border-neutral-200 hover:border-[#ff8a00] hover:bg-[#fffaf4]",
    {
        variants: {
            layout: {
                row: "block w-full p-3 text-left",
                tile: "flex min-h-17 flex-col items-center justify-center gap-1.5 px-1 py-2 text-[10px] text-[#555]",
            },
        },
        defaultVariants: { layout: "tile" },
    },
);

export function TileButton({ layout, className, type = "button", ...props }: ComponentProps<"button"> & VariantProps<typeof tileButton>) {
    return <button type={type} className={cn(tileButton({ layout }), className)} {...props} />;
}

const control = "min-h-8.5 w-full min-w-0 rounded-md border border-[#e0e0e0] bg-white px-2.25 py-1.5 text-xs text-[#222] outline-none focus:border-[#ff8a00] focus:ring-2 focus:ring-[#ff8a00]/15";

export function Field({ className, ...props }: ComponentProps<"label">) {
    return <label className={cn("flex min-w-0 flex-col gap-1.25 text-xs text-[#555]", className)} {...props} />;
}

export function Input({ className, ...props }: ComponentProps<"input">) {
    return <input className={cn(control, className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
    return <select className={cn(control, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
    return <textarea className={cn(control, className)} {...props} />;
}

export function ColorInput({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
    return <input type="color" className={cn("h-8.5 w-9 cursor-pointer rounded-md border border-neutral-200 bg-white p-0.5", className)} {...props} />;
}

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
    return (
        <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
            <Input className="pl-9" aria-label={placeholder} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
        </div>
    );
}

export function SectionTitle({ className, ...props }: ComponentProps<"h3">) {
    return <h3 className={cn("mb-2 pt-1 text-xs font-semibold text-[#333]", className)} {...props} />;
}

export function Legend({ className, ...props }: ComponentProps<"legend">) {
    return <legend className={cn("mb-2 block text-[13px] font-semibold", className)} {...props} />;
}

export function Description({ className, ...props }: ComponentProps<"p">) {
    return <p className={cn("text-xs/relaxed text-[#777]", className)} {...props} />;
}

export function EmptyState({ className, ...props }: ComponentProps<"p">) {
    return <p className={cn("py-4 text-center text-xs text-[#888]", className)} {...props} />;
}
