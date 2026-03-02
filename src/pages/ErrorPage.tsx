import { Link } from '@tanstack/react-router'

export function ErrorPage() {
  return (
    <div className="flex flex-1 items-center justify-center p-4">
      <div className="w-full max-w-2xl border-2 p-6 bg-dn-panel border-dn-border">
        <div className="text-center border-b pb-4 mb-4 border-dn-border">
          <div className="text-6xl font-bold mb-2 text-dn-accent">404</div>
          <div className="text-lg uppercase tracking-wider text-dn-accent">Not Found</div>
        </div>
        <div className="mb-6 text-center text-dn-accent-dim">
          <p className="mb-2">The requested page could not be found.</p>
          <p className="text-sm">The page you're looking for doesn't exist or has been moved.</p>
        </div>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link to="/" className="px-4 py-2 text-sm border hover:text-dn-amber transition-colors cursor-pointer border-dn-border hover:border-dn-accent">[GO HOME]</Link>
        </div>
        <div className="mt-6 pt-4 border-t text-center text-xs border-dn-border text-dn-accent-dim">Decent Notes v0.1.0 // ERROR</div>
      </div>
    </div>
  )
}
