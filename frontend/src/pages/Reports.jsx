import { FileText, Trash2, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { medicalAPI } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function Reports() {
  const { user } = useAuth()
  const [reports, setReports] = useState([])
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState(null)

  const load = () => medicalAPI.reports().then((r) => setReports(r.data))
  useEffect(() => { load() }, [])

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file || !title) return
    setLoading(true)
    const fd = new FormData()
    fd.append('title', title)
    fd.append('file', file)
    try {
      await medicalAPI.uploadReport(fd)
      setTitle('')
      setFile(null)
      load()
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    await medicalAPI.deleteReport(id)
    load()
    if (selected?.id === id) setSelected(null)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Medical Reports</h1>
      <p className="text-slate-500 mb-8">Upload reports for OCR extraction and AI summarization</p>

      {user?.role === 'patient' && (
        <form onSubmit={handleUpload} className="card mb-8">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Upload className="w-5 h-5 text-primary-600" />
            Upload Report
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Report Title</label>
              <input className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div>
              <label className="label">File (PDF, PNG, JPG)</label>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                className="input-field"
                onChange={(e) => setFile(e.target.files[0])}
                required
              />
            </div>
          </div>
          <button type="submit" className="btn-primary mt-4" disabled={loading}>
            {loading ? 'Processing OCR & AI...' : 'Upload & Analyze'}
          </button>
        </form>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          {reports.map((r) => (
            <div
              key={r.id}
              onClick={() => setSelected(r)}
              className={`card cursor-pointer hover:border-primary-200 transition ${
                selected?.id === r.id ? 'border-primary-400 ring-2 ring-primary-100' : ''
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex gap-3">
                  <FileText className="w-8 h-8 text-primary-600 shrink-0" />
                  <div>
                    <h3 className="font-semibold">{r.title}</h3>
                    <p className="text-xs text-slate-500">
                      {r.patient_name && `${r.patient_name} · `}
                      {new Date(r.uploaded_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {user?.role === 'patient' && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(r.id) }}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
          {reports.length === 0 && <p className="text-slate-500">No reports yet.</p>}
        </div>
        {selected && (
          <div className="card space-y-4">
            <h2 className="font-semibold text-lg">{selected.title}</h2>
            <div>
              <h3 className="text-sm font-medium text-primary-600 mb-2">OCR Extracted Text</h3>
              <pre className="text-xs bg-slate-50 p-4 rounded-lg overflow-auto max-h-48 whitespace-pre-wrap">
                {selected.extracted_text || 'No text extracted'}
              </pre>
            </div>
            <div>
              <h3 className="text-sm font-medium text-primary-600 mb-2">AI Summary</h3>
              <div className="text-sm bg-primary-50 p-4 rounded-lg whitespace-pre-wrap">
                {selected.ai_summary || 'No summary available'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
