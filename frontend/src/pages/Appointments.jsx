import { useEffect, useState } from 'react'
import { medicalAPI } from '../api/client'
import { useAuth } from '../context/AuthContext'

const priorityColor = {
  critical: 'bg-rose-100 text-rose-700 border-rose-200',
  high: 'bg-orange-100 text-orange-700 border-orange-200',
  medium: 'bg-amber-100 text-amber-700 border-amber-200',
  normal: 'bg-green-100 text-green-700 border-green-200',
}

export default function Appointments() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [form, setForm] = useState({
    doctor: '',
    appointment_date: '',
    reason: '',
    symptoms_summary: '',
    urgency_score: 0,
  })

  const load = () => medicalAPI.appointments().then((r) => setAppointments(r.data))
  useEffect(() => {
    load()
    if (user?.role === 'patient') {
      medicalAPI.doctors().then((r) => setDoctors(r.data))
    }
  }, [user])

  const handleBook = async (e) => {
    e.preventDefault()
    await medicalAPI.createAppointment(form)
    setForm({ doctor: '', appointment_date: '', reason: '', symptoms_summary: '', urgency_score: 0 })
    load()
  }

  const updateStatus = async (id, status) => {
    await medicalAPI.updateAppointment(id, { status })
    load()
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Appointments</h1>
      <p className="text-slate-500 mb-8">Smart prioritization based on symptom urgency</p>

      {user?.role === 'patient' && (
        <form onSubmit={handleBook} className="card mb-8">
          <h2 className="font-semibold mb-4">Book Appointment</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Doctor</label>
              <select
                className="input-field"
                value={form.doctor}
                onChange={(e) => setForm({ ...form, doctor: e.target.value })}
                required
              >
                <option value="">Select doctor</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    Dr. {d.name} — {d.specialization}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Date & Time</label>
              <input
                type="datetime-local"
                className="input-field"
                value={form.appointment_date}
                onChange={(e) => setForm({ ...form, appointment_date: e.target.value })}
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">Reason</label>
              <input
                className="input-field"
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">Symptoms Summary</label>
              <textarea
                className="input-field"
                value={form.symptoms_summary}
                onChange={(e) => setForm({ ...form, symptoms_summary: e.target.value })}
                placeholder="Describe symptoms for priority scoring..."
              />
            </div>
          </div>
          <button type="submit" className="btn-primary mt-4">Book Appointment</button>
        </form>
      )}

      <div className="space-y-3">
        {appointments.map((a) => (
          <div key={a.id} className="card flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold">
                  {user?.role === 'patient' ? `Dr. ${a.doctor_name}` : a.patient_name}
                </h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${priorityColor[a.priority_level]}`}>
                  {a.priority_level} priority
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1">{a.reason}</p>
              <p className="text-xs text-slate-400 mt-1">
                {new Date(a.appointment_date).toLocaleString()} · Score: {a.priority_score}
              </p>
            </div>
            {(user?.role === 'doctor' || user?.role === 'admin') && (
              <select
                className="input-field w-auto"
                value={a.status}
                onChange={(e) => updateStatus(a.id, e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            )}
          </div>
        ))}
        {appointments.length === 0 && <p className="text-slate-500">No appointments found.</p>}
      </div>
    </div>
  )
}
