import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-base font-semibold whitespace-nowrap transition-[color,background-color,border-color,transform] duration-(--duration-instant) select-none active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--size-icon-sm)",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-(--color-brand-hover) active:bg-(--color-brand-active)",
        outline:
          "border-border bg-background text-foreground hover:bg-muted active:bg-muted aria-expanded:bg-muted aria-expanded:text-foreground",
        brandOutline:
          "border-primary bg-background text-primary hover:bg-(--color-brand-tint) active:bg-(--color-brand-tint)",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-(--color-brand-tint) active:bg-(--color-brand-tint) aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted active:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive:
          "bg-(--color-error-tint) text-(--color-error) hover:border-destructive",
        link: "px-0 text-primary underline underline-offset-4 hover:text-(--color-brand-hover)",
      },
      size: {
        default:
          "min-h-12 gap-2 px-5 has-data-[icon=inline-end]:pe-4 has-data-[icon=inline-start]:ps-4",
        lg: "min-h-12 gap-2 px-5",
        icon: "size-12",
        "icon-lg": "size-12",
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
