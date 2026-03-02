import { Component, type ReactNode, type ErrorInfo } from 'react'

interface Props { children: ReactNode }
interface State { hasError: boolean; error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  copyToClipboard = () => {
    const { error } = this.state
    if (!error) return
    navigator.clipboard.writeText(
      `Error Report\n============\nDate: ${new Date().toISOString()}\nURL: ${window.location.href}\n\nError Message:\n${error.message}\n\nStack Trace:\n${error.stack || 'No stack trace available'}\n`
    )
  }

  render() {
    const { hasError, error } = this.state
    if (!hasError || !error) return this.props.children

    return (
      <div className="flex flex-1 items-center justify-center p-4 min-h-screen">
        <div className="w-full max-w-2xl border-2 p-6 bg-dn-panel border-dn-border">
          <div className="text-center border-b pb-4 mb-4 border-dn-border">
            <div className="text-6xl font-bold mb-2 text-dn-accent">500</div>
            <div className="text-lg uppercase tracking-wider text-dn-accent">Application Error</div>
          </div>
          <div className="mb-6 text-center text-dn-accent-dim">
            <p className="mb-2">An unexpected error occurred in the application.</p>
            <p className="text-sm">{error.message}</p>
          </div>
          {error.stack && (
            <div className="mb-6 text-dn-accent-dim">
              <div className="text-xs uppercase tracking-wider mb-2 text-dn-accent">Stack Trace</div>
              <pre className="p-3 text-xs overflow-x-auto border max-h-48 overflow-y-auto border-dn-border bg-dn-accent/5">{error.stack}</pre>
            </div>
          )}
          <div className="flex flex-wrap gap-3 justify-center">
            <button onClick={this.copyToClipboard} className="px-4 py-2 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent">[COPY ERROR]</button>
            <button onClick={() => window.location.href = '/'} className="px-4 py-2 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent">[GO HOME]</button>
            <button onClick={() => this.setState({ hasError: false, error: null })} className="px-4 py-2 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent">[TRY AGAIN]</button>
          </div>
          <div className="mt-6 pt-4 border-t text-center text-xs border-dn-border text-dn-accent-dim">Decent Notes v0.1.0 // ERROR</div>
        </div>
      </div>
    )
  }
}
