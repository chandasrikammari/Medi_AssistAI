import { Calendar, FileText, Stethoscope, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { authAPI, medicalAPI } from '../api/client'
import StatCard from '../components/StatCard'

export default function AdminDashboard() {
  const [stats, setStats] = useState({})
  const [overview, setOverview] = useState({})

  useEffect(() => {
    authAPI.dashboardStats().then((r) => setStats(r.data))
    medicalAPI.adminOverview().then((r) => setOverview(r.data)).catch(() => {})
  }, [])

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Admin Dashboard</h1>
        <p className="text-slate-500 mt-1">System-wide overview and management</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Users} label="Total Patients" value={stats.total_patients ?? 0} />
        <StatCard icon={Stethoscope} label="Total Doctors" value={stats.total_doctors ?? 0} color="blue" />
        <StatCard icon={FileText} label="Medical Reports" value={stats.total_reports ?? 0} color="amber" />
        <StatCard icon={Calendar} label="Appointments" value={stats.total_appointments ?? 0} color="violet" />
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Users by Role</h2>
          <div className="space-y-3">
            {Object.entries(overview.users_by_role || {}).map(([role, count]) => (
              <div key={role} className="flex justify-between items-center">
                <span className="capitalize text-slate-600">{role}</span>
                <span className="font-bold text-primary-600">{count}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Appointments by Priority</h2>
          <div className="space-y-3">
            {Object.entries(overview.appointments_by_priority || {}).map(([level, count]) => (
              <div key={level} className="flex justify-between items-center">
                <span className="capitalize text-slate-600">{level}</span>
                <span className="font-bold">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
