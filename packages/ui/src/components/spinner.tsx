import { cn } from "cn"
import { Loader2Icon } from "lucide-react"

function Spinner({
  className,
  "aria-hidden": ariaHidden,
  ...props
}: React.ComponentProps<"svg">) {
  const decorative = ariaHidden === true || ariaHidden === "true"
  return (
    <Loader2Icon
      aria-hidden={ariaHidden}
      aria-label={decorative ? undefined : "Cargando"}
      data-slot="spinner"
      role={decorative ? undefined : "status"}
      className={cn(
        "size-(--size-icon-sm) animate-spin motion-reduce:animate-none",
        className
      )}
      {...props}
    />
  )
}

export { Spinner }
