import * as React from "react"
import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "animate-in rounded-xs bg-(--color-hairline) duration-(--duration-base) fade-in-0 motion-reduce:animate-none",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
