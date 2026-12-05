import { AlertTriangle, ArrowLeft, FolderGit2, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { setNotFoundSeo } from '../utils/seo'

export function NotFound() {
  const location = useLocation()
  const attemptedPath = location.pathname + location.search + location.hash
  const [timestamp, setTimestamp] = useState<string>('')

  useEffect(() => {
    setTimestamp(new Date().toISOString())
    return setNotFoundSeo()
  }, [])

  return (
    <main className="page-section container not-found-container" id="main-content">
      <div className="not-found-card" role="alert" aria-live="assertive">
        {/* Terminal Header */}
        <div className="not-found-titlebar">
          <div className="terminal-titlebar-left">
            <div className="terminal-titlebar-dots" aria-hidden="true">
              <span className="terminal-dot terminal-dot-red" />
              <span className="terminal-dot terminal-dot-yellow" />
              <span className="terminal-dot terminal-dot-green" />
            </div>
            <span className="terminal-titlebar-text">sys-diagnostics@soc-workstation: ~</span>
          </div>

          <div className="not-found-status-badge">
            <span className="not-found-status-dot" aria-hidden="true" />
            <span>ROUTE_FAILED // 404</span>
          </div>
        </div>

        {/* Diagnostic Screen Body */}
        <div className="not-found-body">
          {/* Cyber Alert Banner */}
          <div className="not-found-alert-banner">
            <AlertTriangle className="not-found-alert-icon" size={18} aria-hidden="true" />
            <span>[!] ERROR 404: PACKET_DROPPED // ROUTE_UNREACHABLE</span>
          </div>

          {/* Monospace Telemetry Diagnostic Log */}
          <div className="not-found-log-block" role="region" aria-label="Route diagnostic telemetry">
            <div className="not-found-log-line">
              <span className="not-found-log-key">TIMESTAMP   :</span>
              <span className="not-found-log-val">{timestamp || 'RECORDING_EVENT...'}</span>
            </div>
            <div className="not-found-log-line">
              <span className="not-found-log-key">CLIENT_IP   :</span>
              <span className="not-found-log-val">127.0.0.1 (LOCALHOST_INTERFACE)</span>
            </div>
            <div className="not-found-log-line not-found-log-target">
              <span className="not-found-log-key">TARGET_PATH :</span>
              <span className="not-found-log-val highlight-path">{attemptedPath || '/'}</span>
            </div>
            <div className="not-found-log-line">
              <span className="not-found-log-key">STATUS_CODE :</span>
              <span className="not-found-log-val status-dropped">404 (RESOURCE_NOT_FOUND)</span>
            </div>
            <div className="not-found-log-line">
              <span className="not-found-log-key">DIAGNOSIS   :</span>
              <span className="not-found-log-val">Requested URI route does not exist in portfolio routing table.</span>
            </div>
            <div className="not-found-log-line">
              <span className="not-found-log-key">FIREWALL_OP :</span>
              <span className="not-found-log-val status-secure">Inspection complete. Packet dropped cleanly; system operational.</span>
            </div>
          </div>

          {/* Primary Action Button & Quick-Jump Links */}
          <div className="not-found-actions-group">
            <div className="not-found-actions-row">
              <Link className="button not-found-primary-btn" to="/">
                <ArrowLeft aria-hidden="true" size={16} />
                <span>[ Return to Base (/) ]</span>
              </Link>
            </div>

            <div className="not-found-quick-links" aria-label="Quick navigation links">
              <span className="not-found-quick-label">QUICK RE-ROUTING:</span>
              <Link className="not-found-quick-chip" to="/#projects">
                <FolderGit2 aria-hidden="true" size={14} />
                <span>Browse Projects (#projects)</span>
              </Link>
              <Link className="not-found-quick-chip" to="/#contact">
                <Send aria-hidden="true" size={14} />
                <span>Security Contact (#contact)</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
