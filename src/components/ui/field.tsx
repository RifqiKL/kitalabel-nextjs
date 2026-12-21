import type { ComponentProps, ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "cn"

type FieldProps = Omit<ComponentProps<"input">, "id"> & {
  label: string
  id?: string
  error?: string
  icon?: LucideIcon
  trailing?: ReactNode
}

function Field({ label, id, error, icon: Icon, trailing, className, name, ...props }: FieldProps) {
  const fieldId = id ?? name
  const errorId = error && fieldId ? `${fieldId}-error` : undefined

  return (
    <div className="grid gap-1.5">
      <label htmlFor={fieldId} className="text-[13px] font-medium">
        {label}
      </label>
      <span className="group relative flex">
        {Icon && (
          <Icon
            aria-hidden="true"
            strokeWidth={1.8}
            className="pointer-events-none absolute top-[17px] left-4 size-[18px] text-[#8A8F99] group-focus-within:text-black"
          />
        )}
        <input
          name={name}
          className={cn(
            "h-[52px] w-full rounded-[14px] border border-[#D9DCE1] bg-white text-sm text-black outline-none placeholder:text-[#8A8F99] focus:border-[#FF8A00] focus:shadow-[0_0_0_3px_rgba(255,138,0,0.22)] aria-invalid:border-[#C8102E]",
            Icon ? "pl-[46px]" : "pl-4",
            trailing ? "pr-[52px]" : "pr-4",
            className,
          )}
          {...props}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
        />
        {trailing}
      </span>
      {error && (
        <p id={errorId} className="text-xs leading-[18px] font-medium text-[#A50D26]">
          {error}
        </p>
      )}
    </div>
  )
}

export { Field }
export type { FieldProps }
