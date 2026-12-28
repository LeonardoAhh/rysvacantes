import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const badgeVariants = cva(
  "group/badge inline-flex min-h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-xs border px-2 py-1 text-sm leading-none font-semibold whitespace-nowrap transition-colors aria-invalid:border-destructive [&>svg]:pointer-events-none [&>svg]:size-(--size-icon-sm)",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        brand: "border-primary bg-(--color-brand-tint) text-primary",
        secondary: "border-(--color-hairline) bg-muted text-foreground",
        outline: "border-border bg-background text-foreground",
        success:
          "border-transparent bg-(--color-success-tint) text-(--color-success)",
        warning:
          "border-transparent bg-(--color-warning-tint) text-(--color-warning)",
        destructive:
          "border-transparent bg-(--color-error-tint) text-(--color-error)",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
