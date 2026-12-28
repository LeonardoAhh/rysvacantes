import * as React from "react"
import { Search, X } from "lucide-react"
import { cn } from "cn"
import { Input } from "@workspace/ui/components/input"

type SearchInputProps = Omit<React.ComponentProps<typeof Input>, "type"> & {
  wrapperClassName?: string
  clearLabel?: string
  onClear?: () => void
}

function SearchInput({
  className,
  wrapperClassName,
  clearLabel = "Limpiar búsqueda",
  onClear,
  value,
  disabled,
  ref,
  ...props
}: SearchInputProps) {
  const innerRef = React.useRef<HTMLInputElement>(null)
  const hasValue = typeof value === "string" && value.length > 0

  function setRefs(node: HTMLInputElement | null) {
    innerRef.current = node
    if (typeof ref === "function") {
      ref(node)
    } else if (ref) {
      ref.current = node
    }
  }

  return (
    <div
      className={cn("relative flex min-w-0 items-center", wrapperClassName)}
      data-slot="search-input"
    >
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute start-3 size-(--size-icon-sm) text-muted-foreground"
      />
      <Input
        autoComplete="off"
        autoCorrect="off"
        className={cn(
          "ps-12",
          hasValue && onClear ? "pe-12" : "pe-4",
          className
        )}
        disabled={disabled}
        enterKeyHint="search"
        ref={setRefs}
        spellCheck={false}
        type="search"
        value={value}
        {...props}
      />
      {hasValue && onClear && !disabled && (
        <button
          aria-label={clearLabel}
          className="absolute end-0 inline-flex size-12 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground"
          onClick={() => {
            onClear()
            innerRef.current?.focus({ preventScroll: true })
          }}
          type="button"
        >
          <X aria-hidden="true" className="size-(--size-icon-sm)" />
        </button>
      )}
    </div>
  )
}

export { SearchInput }
