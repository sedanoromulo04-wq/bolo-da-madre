import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--color-background)' }}>
      <Sidebar />
      <main className="lg:ml-60 pt-14 lg:pt-0 animate-fade-in">
        <div className="mx-auto max-w-[1400px] p-4 sm:p-5 lg:p-7 xl:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
