'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

const RABT_API = 'https://rabt-api.onrender.com'

export default function LiveTracking() {
  const pathname = usePathname()

  useEffect(() => {
    if (typeof window === 'undefined') return
    let vid = localStorage.getItem('rabt_vid')
    if (!vid) {
      vid = Math.random().toString(36).slice(2)
      localStorage.setItem('rabt_vid', vid)
    }
    window.rabt_vid = vid

    function pingServer(action) {
      fetch(RABT_API + '/api/live/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorId: vid,
          page: window.location.pathname,
          action: action || 'browsing',
          source: document.referrer || 'direct'
        })
      }).catch(function() {})
    }

    window.rabtPing = pingServer
    pingServer('browsing')
    var interval = setInterval(function() { pingServer('browsing') }, 30000)
    return function() { clearInterval(interval) }
  }, [pathname])

  return null
}
