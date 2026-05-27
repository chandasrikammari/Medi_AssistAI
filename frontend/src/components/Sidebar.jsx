import {
  Activity,
  BarChart3,
  Bot,
  Calendar,
  ClipboardList,
  FileText,
  HeartPulse,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Stethoscope,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['patient', 'doctor', 'admin'] },
  { to: '/reports', icon: FileText, label: 'Reports', roles: ['patient', 'doctor', 'admin'] },
  { to: '/symptoms', icon: Activity, label: 'Symptoms', roles: ['patient', 'doctor', 'admin'] },
  { to: '/chat', icon: Bot, label: 'AI Chat', roles: ['patient', 'doctor', 'admin'] },
  { to: '/appointments', icon: Calendar, label: 'Appointments', roles: ['patient', 'doctor', 'admin'] },
  { to: '/history', icon: History, label: 'Medical History', roles: ['patient', 'doctor', 'admin'] },
  { to: '/analytics', icon: BarChart3, label: 'Analytics', roles: ['patient', 'doctor', 'admin'] },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)

  const dashboardPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'doctor' ? '/doctor' : '/patient'

  const filtered = navItems.map((item) =>
    item.to === '/' ? { ...item, to: dashboardPath } : item,
  )

  const NavContent = () => (
    <>
      <div className="p-6 border-b border-primary-700/30">
        <Link to={dashboardPath} className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <HeartPulse className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-lg">MediAssistAI</h1>
            <p className="text-primary-200 text-xs">Intelligent Healthcare</p>
          </div>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {filtered.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/15 text-white'
                  : 'text-primary-100 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            {label}
          </NavLink>
        ))}
        {user?.role === 'admin' && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-white/15 text-white' : 'text-primary-100 hover:bg-white/10'
              }`
            }
          >
            <Users className="w-5 h-5" />
            Admin Panel
          </NavLink>
        )}
      </nav>
      <div className="p-4 border-t border-primary-700/30">
        <div className="px-4 py-3 mb-2">
          <p className="text-white font-medium text-sm truncate">
            {user?.first_name || user?.username}
          </p>
          <p className="text-primary-200 text-xs capitalize flex items-center gap-1">
            <Stethoscope className="w-3 h-3" />
            {user?.role}
          </p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-4 py-3 text-primary-100 hover:bg-white/10 rounded-lg text-sm"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </>
  )

  return (
    <>
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-primary-600 text-white rounded-lg"
        onClick={() => setOpen(true)}
      >
        <Menu className="w-6 h-6" />
      </button>
      {open && (
        <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setOpen(false)} />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-primary-700 to-primary-900 flex flex-col transform transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <button
          className="lg:hidden absolute top-4 right-4 text-white"
          onClick={() => setOpen(false)}
        >
          <X className="w-6 h-6" />
        </button>
        <NavContent />
      </aside>
    </>
  )
}
