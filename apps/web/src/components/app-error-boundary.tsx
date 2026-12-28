import { Component, type ErrorInfo, type ReactNode } from "react"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import { SiteHeader } from "@/components/site-header"
import { routes } from "@/lib/routes"

type AppErrorBoundaryProps = {
  children: ReactNode
}

type AppErrorBoundaryState = {
  hasError: boolean
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Error inesperado al renderizar la aplicación.", error, info)
  }

  private handleRetry = () => {
    this.setState({ hasError: false })
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="route-status-page">
        <SiteHeader />
        <main className="not-found-page page-container" tabIndex={-1}>
          <h1>No pudimos mostrar esta página</h1>
          <p>
            Ocurrió un problema inesperado. Puedes volver a intentarlo o ir al
            inicio.
          </p>
          <div className="route-status-actions">
            <Button onClick={this.handleRetry} size="lg" type="button">
              Reintentar
            </Button>
            <a
              className={buttonVariants({ size: "lg", variant: "outline" })}
              href={routes.vacancies}
            >
              Ver vacantes
            </a>
            <a
              className={buttonVariants({ size: "lg", variant: "link" })}
              href={routes.home}
            >
              Ir al inicio
            </a>
          </div>
        </main>
      </div>
    )
  }
}
