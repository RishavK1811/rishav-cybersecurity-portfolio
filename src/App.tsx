import { Analytics } from '@vercel/analytics/react'
import { MotionConfig } from 'framer-motion'
import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { CommandPalette } from './components/CommandPalette'
import { FloatingQuickConnect } from './components/FloatingQuickConnect'
import { Footer } from './components/Footer'
import { HashScrollRestorer } from './components/HashScrollRestorer'
import { Navigation } from './components/Navigation'
import { PageTransition } from './components/PageTransition'
import { ScrollProgress } from './components/ui/ScrollProgress'
import { ToastProvider } from './components/ui/Toast'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { ProjectDetail } from './pages/ProjectDetail'

function App() {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <PageTransition>
          {(renderedLocation) => {
            const isHome = renderedLocation.pathname === '/'

            return (
              <div className="site-shell">
                <a className="skip-link" href="#main-content">Skip to content</a>
                <ScrollProgress />
                <HashScrollRestorer location={renderedLocation} />
                <Navigation onOpenCommandPalette={() => setCommandPaletteOpen(true)} />
                <main id="main-content" tabIndex={-1}>
                  <Routes location={renderedLocation}>
                    <Route path="/" element={<Home />} />
                    <Route path="/projects/:slug" element={<ProjectDetail />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </main>
                <Footer
                  compact={!isHome}
                  onOpenCommandPalette={() => setCommandPaletteOpen(true)}
                />
                <FloatingQuickConnect
                  onOpenCommandPalette={() => setCommandPaletteOpen(true)}
                />
                <CommandPalette
                  open={commandPaletteOpen}
                  onOpenChange={setCommandPaletteOpen}
                />
                <Analytics />
              </div>
            )
          }}
        </PageTransition>
      </ToastProvider>
    </MotionConfig>
  )
}

export default App
