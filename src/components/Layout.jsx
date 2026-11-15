import { Footer } from './Footer'
import { Header } from './Header'

export function Layout({ children, toast }) {
  return (
    <div className="app-shell">
      <div className="studio-backdrop" aria-hidden="true" />
      <Header />
      <main className="page-main">{children}</main>
      <Footer />
      {toast && (
        <div className={`toast ${toast.type}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </div>
  )
}
