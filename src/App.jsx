import { useCallback, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { initLenis, scrollToTop } from './hooks/smooth'
import { useTheme } from './hooks/useTheme'
import Preloader from './components/Preloader'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollProgress from './components/ScrollProgress'
import CharacterBuddy from './components/CharacterBuddy'
import PageTransition from './components/PageTransition'
import Home from './pages/Home'
import Work from './pages/Work'
import ProjectDetail from './pages/ProjectDetail'
import About from './pages/About'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

const labels = { '/': 'Home', '/work': 'Work', '/about': 'About', '/contact': 'Contact' }

export default function App() {
  const location = useLocation()
  const { theme, toggle } = useTheme()
  const [loading, setLoading] = useState(() => {
    try { return !sessionStorage.getItem('seen-loader') } catch (e) { return true }
  })
  const [ready] = useState(() => { initLenis(); return true })

  const done = useCallback(() => {
    try { sessionStorage.setItem('seen-loader', '1') } catch (e) {}
    setLoading(false)
  }, [])

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  }, [])

  const label = labels[location.pathname] || (location.pathname.startsWith('/work/') ? 'Case study' : '404')

  return (
    <>
      {loading && <Preloader onDone={done} />}
      <ScrollProgress />
      <Navbar theme={theme} onToggleTheme={toggle} />
      {ready && !loading && <CharacterBuddy />}

      <AnimatePresence
        mode="wait"
        onExitComplete={() => {
          scrollToTop()
          requestAnimationFrame(() => ScrollTrigger.refresh())
        }}
      >
        <PageTransition key={location.pathname} label={label}>
          <Routes location={location}>
            <Route path="/" element={<Home intro={!loading} />} />
            <Route path="/work" element={<Work />} />
            <Route path="/work/:slug" element={<ProjectDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Footer />
        </PageTransition>
      </AnimatePresence>
    </>
  )
}
