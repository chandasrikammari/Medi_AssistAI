import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

export default function Layout() {
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 md:p-8 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
