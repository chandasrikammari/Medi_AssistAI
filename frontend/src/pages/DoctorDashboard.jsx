import { Calendar, ClipboardList, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { authAPI, medicalAPI } from '../api/client'
import StatCard from '../components/StatCard'

export default function DoctorDashboard() {
  const [stats, setStats] = useState({})
  const [appointments, setAppointments] = useState([])

  useEffect(() => {
    authAPI.dashboardStats().then((r) => setStats(r.data))
    medicalAPI.appointments().then((r) => setAppointments(r.data.slice(0, 5)))
  }, [])

  const priorityColor = {
    critical: 'bg-rose-100 text-rose-700',
    high: 'bg-orange-100 text-orange-700',
    medium: 'bg-amber-100 text-amber-700',
    normal: 'bg-green-100 text-green-700',
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Doctor Dashboard</h1>
        <p className="text-slate-500 mt-1">Manage patients and prioritized appointments</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard icon={Users} label="My Patients" value={stats.my_patients ?? 0} />
        <StatCard icon={Calendar} label="Appointments" value={stats.my_appointments ?? 0} color="blue" />
        <StatCard icon={ClipboardList} label="Pending (System)" value={stats.pending_appointments ?? 0} color="amber" />
      </div>
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Priority Appointments</h2>
          <Link to="/appointments" className="text-primary-600 text-sm hover:underline">View all</Link>
        </div>
        <div className="space-y-3">
          {appointments.length === 0 ? (
            <p className="text-slate-500 text-sm">No appointments scheduled.</p>
          ) : (
            appointments.map((a) => (
              <div key={a.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <p className="font-medium">{a.patient_name}</p>
                  <p className="text-sm text-slate-500">{a.reason}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${priorityColor[a.priority_level]}`}>
                  {a.priority_level}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
