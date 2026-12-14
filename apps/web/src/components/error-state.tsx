import { AlertCircle } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@/lib/utils"
import "./error-state.css"

type ErrorStateProps = {
  message: string
  onRetry?: () => void
  secondaryHref?: string
  secondaryLabel?: string
  className?: string
}

export function ErrorState({
  message,
  onRetry,
  secondaryHref,
  secondaryLabel,
  className,
}: ErrorStateProps) {
  return (
    <div className={cn("error-state", className)} role="alert">
      <div className="error-state-header">
        <AlertCircle aria-hidden="true" />
        <p>{message}</p>
      </div>
      {(onRetry || (secondaryHref && secondaryLabel)) && (
        <div className="error-state-actions">
          {onRetry && (
            <Button onClick={onRetry} size="lg" type="button" variant="outline">
              Reintentar
            </Button>
          )}
          {secondaryHref && secondaryLabel && (
            <a className="public-text-link" href={secondaryHref}>
              {secondaryLabel}
            </a>
          )}
        </div>
      )}
    </div>
  )
}
