import { AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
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
    <Alert
      className={cn("error-state motion-surface", className)}
      variant="destructive"
    >
      <AlertCircle aria-hidden="true" />
      <AlertDescription className="error-state-message">
        {message}
      </AlertDescription>
      {(onRetry || (secondaryHref && secondaryLabel)) && (
        <div className="error-state-actions">
          {onRetry && (
            <Button onClick={onRetry} size="lg" type="button" variant="outline">
              Reintentar
            </Button>
          )}
          {secondaryHref && secondaryLabel && (
            <a className="text-link" href={secondaryHref}>
              {secondaryLabel}
            </a>
          )}
        </div>
      )}
    </Alert>
  )
}
