import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useEffect, useState } from 'react'
import { medicalAPI } from '../api/client'

const COLORS = ['#0d9488', '#14b8a6', '#2dd4bf', '#5eead4', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6']

export default function Analytics() {
  const [data, setData] = useState(null)

  useEffect(() => {
    medicalAPI.analytics().then((r) => setData(r.data))
  }, [])

  if (!data) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  const priorityData = Object.entries(data.priority_distribution || {}).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }))

  const monthlyData = Object.entries(data.monthly_symptoms || {}).map(([month, count]) => ({
    month,
    count,
  }))

  const diseaseData = Object.entries(data.disease_predictions || {}).map(([name, value]) => ({
    name: name.length > 20 ? name.slice(0, 18) + '…' : name,
    value,
  }))

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Health Analytics</h1>
      <p className="text-slate-500 mb-8">Insights from symptoms, appointments, and diagnoses</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Symptom Analyses', value: data.total_symptoms },
          { label: 'Appointments', value: data.total_appointments },
          { label: 'History Records', value: data.total_histories },
        ].map(({ label, value }) => (
          <div key={label} className="card text-center">
            <p className="text-3xl font-bold text-primary-600">{value}</p>
            <p className="text-sm text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold mb-4">Appointment Priority Distribution</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={priorityData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {priorityData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h2 className="font-semibold mb-4">Monthly Symptom Checks</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#0d9488" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card lg:col-span-2">
          <h2 className="font-semibold mb-4">Top Predicted Conditions</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={diseaseData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#14b8a6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
