import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { authAPI, medicalAPI } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function History() {
  const { user } = useAuth()
  const [records, setRecords] = useState([])
  const [patients, setPatients] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    patient: '',
    visit_date: '',
    diagnosis: '',
    treatment: '',
    medications: '',
    notes: '',
  })

  const load = (patientId) => {
    const params = patientId ? { patient_id: patientId } : {}
    medicalAPI.history(params).then((r) => setRecords(r.data))
  }

  useEffect(() => {
    load()
    if (user?.role !== 'patient') {
      authAPI.users().then((r) =>
        setPatients(r.data.filter((u) => u.role === 'patient')),
      )
    }
  }, [user])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = user?.role === 'patient'
      ? { ...form, patient: user.id }
      : form
    await medicalAPI.createHistory(payload)
    setShowForm(false)
    load()
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Medical History</h1>
          <p className="text-slate-500">Track diagnoses, treatments, and medications</p>
        </div>
        {(user?.role === 'doctor' || user?.role === 'patient') && (
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Record
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mb-8 space-y-4">
          {user?.role !== 'patient' && (
            <div>
              <label className="label">Patient</label>
              <select
                className="input-field"
                value={form.patient}
                onChange={(e) => setForm({ ...form, patient: e.target.value })}
                required
              >
                <option value="">Select patient</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>
                ))}
              </select>
            </div>
          )}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Visit Date</label>
              <input type="date" className="input-field" value={form.visit_date}
                onChange={(e) => setForm({ ...form, visit_date: e.target.value })} required />
            </div>
            <div>
              <label className="label">Diagnosis</label>
              <input className="input-field" value={form.diagnosis}
                onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="label">Treatment</label>
            <textarea className="input-field" value={form.treatment}
              onChange={(e) => setForm({ ...form, treatment: e.target.value })} />
          </div>
          <div>
            <label className="label">Medications</label>
            <input className="input-field" value={form.medications}
              onChange={(e) => setForm({ ...form, medications: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary">Save Record</button>
        </form>
      )}

      <div className="space-y-4">
        {records.map((r) => (
          <div key={r.id} className="card">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-slate-800">{r.diagnosis}</h3>
                <p className="text-sm text-slate-500">
                  {r.patient_name} · {r.visit_date}
                  {r.doctor_name && ` · Dr. ${r.doctor_name}`}
                </p>
              </div>
            </div>
            {r.treatment && <p className="mt-2 text-sm"><span className="font-medium">Treatment:</span> {r.treatment}</p>}
            {r.medications && <p className="mt-1 text-sm"><span className="font-medium">Medications:</span> {r.medications}</p>}
            {r.notes && <p className="mt-1 text-sm text-slate-500">{r.notes}</p>}
          </div>
        ))}
        {records.length === 0 && <p className="text-slate-500">No medical history records.</p>}
      </div>
    </div>
  )
}
