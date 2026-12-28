import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border bg-clip-padding text-base font-semibold whitespace-nowrap transition-[color,background-color,border-color,transform] duration-(--duration-instant) select-none active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--size-icon-sm)",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-(--color-brand-hover) active:bg-(--color-brand-active)",
        // Elevation 2: a tone step with a hairline; the label carries the contrast (14.5:1).
        outline:
          "border-(--elevation-2-border) bg-(--elevation-2-bg) text-foreground hover:bg-(--color-hairline) active:bg-(--color-hairline) aria-expanded:bg-(--color-hairline) aria-expanded:text-foreground",
        brandOutline:
          "border-primary bg-background text-primary hover:bg-(--color-brand-tint) active:bg-(--color-brand-tint)",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-(--color-brand-tint) active:bg-(--color-brand-tint) aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "border-transparent hover:bg-muted hover:text-foreground active:bg-muted aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive:
          "border-transparent bg-(--color-error-tint) text-(--color-error) hover:border-destructive",
        link: "border-transparent px-0 text-primary underline underline-offset-4 hover:text-(--color-brand-hover)",
      },
      size: {
        default:
          "min-h-12 gap-2 px-6 has-data-[icon=inline-end]:pe-4 has-data-[icon=inline-start]:ps-4",
        lg: "min-h-12 gap-2 px-6",
        // Icon buttons take the field radius (sm), like tabs and inputs.
        icon: "size-12 rounded-sm",
        "icon-lg": "size-12 rounded-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
