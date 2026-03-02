import { useServerHealth } from '@/api/hooks'

/**
 * Displays the server connection status in the header.
 *
 * Uses useServerHealth() which polls the /health endpoint every 15 seconds.
 * The polling interval and retry logic are configured in the hook — this
 * component just reads the cached result and renders it.
 */
export function ServerStatus() {
  const { data } = useServerHealth()
  const online = data?.online ?? false
  const lastCheck = data?.time ?? null

  return (
    <div className={`text-xs tracking-wider hidden sm:block ${online ? 'text-dn-accent' : 'text-red-400'}`}>
      {online
        ? `SERVER: ONLINE • ${lastCheck ? new Date(lastCheck).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}`
        : 'SERVER: OFFLINE'}
    </div>
  )
}
