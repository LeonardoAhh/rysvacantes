import * as React from "react"
import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "rounded-md bg-(--color-hairline) animate-in fade-in-0 duration-(--duration-base) motion-reduce:animate-none",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
