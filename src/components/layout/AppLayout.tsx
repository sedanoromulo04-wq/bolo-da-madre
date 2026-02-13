import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:ml-64 pt-14 lg:pt-0">
        <div className="p-3 sm:p-4 lg:p-6 xl:p-8 max-w-[1400px]">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
