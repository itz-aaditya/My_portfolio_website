import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import ScrollToHash from './ScrollToHash'
import { SectionVisibilityProvider } from '../../context/SectionVisibilityContext'

export default function PublicLayout() {
  return (
    <SectionVisibilityProvider>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <ScrollToHash />
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
    </SectionVisibilityProvider>
  )
}
