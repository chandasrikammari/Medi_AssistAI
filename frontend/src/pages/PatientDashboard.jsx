import { Activity, Calendar, Download, FileText, MessageSquare } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { authAPI, medicalAPI } from '../api/client'
import StatCard from '../components/StatCard'
import { useAuth } from '../context/AuthContext'

export default function PatientDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({})

  useEffect(() => {
    authAPI.dashboardStats().then((r) => setStats(r.data)).catch(() => {})
  }, [])

  const downloadPDF = async () => {
    const { data } = await medicalAPI.pdfReport()
    const url = window.URL.createObjectURL(new Blob([data]))
    const a = document.createElement('a')
    a.href = url
    a.download = `mediassistai_${user.username}.pdf`
    a.click()
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
          Welcome, {user?.first_name || user?.username}
        </h1>
        <p className="text-slate-500 mt-1">Your personal health dashboard</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={FileText} label="My Reports" value={stats.my_reports ?? 0} />
        <StatCard icon={Calendar} label="Appointments" value={stats.my_appointments ?? 0} color="blue" />
        <StatCard icon={Activity} label="Symptom Checks" value={stats.my_symptoms ?? 0} color="amber" />
        <StatCard icon={MessageSquare} label="AI Assistant" value="Ready" color="violet" />
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { to: '/reports', icon: FileText, title: 'Upload Report', desc: 'OCR extraction & AI summary' },
          { to: '/symptoms', icon: Activity, title: 'Check Symptoms', desc: 'NLP analysis & disease prediction' },
          { to: '/chat', icon: MessageSquare, title: 'AI Chatbot', desc: 'Medical guidance assistant' },
          { to: '/appointments', icon: Calendar, title: 'Book Appointment', desc: 'Smart priority scheduling' },
        ].map(({ to, icon: Icon, title, desc }) => (
          <Link key={to} to={to} className="card hover:border-primary-200 hover:shadow-md transition group">
            <Icon className="w-8 h-8 text-primary-600 mb-3 group-hover:scale-110 transition" />
            <h3 className="font-semibold text-slate-800">{title}</h3>
            <p className="text-sm text-slate-500 mt-1">{desc}</p>
          </Link>
        ))}
        <button onClick={downloadPDF} className="card hover:border-primary-200 hover:shadow-md transition text-left">
          <Download className="w-8 h-8 text-primary-600 mb-3" />
          <h3 className="font-semibold text-slate-800">Download PDF Report</h3>
          <p className="text-sm text-slate-500 mt-1">Export your medical history</p>
        </button>
      </div>
    </div>
  )
}
