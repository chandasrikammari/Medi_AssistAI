import { AlertTriangle, Brain, Stethoscope } from 'lucide-react'
import { useEffect, useState } from 'react'
import { medicalAPI } from '../api/client'

export default function Symptoms() {
  const [symptomsText, setSymptomsText] = useState('')
  const [severity, setSeverity] = useState('moderate')
  const [durationDays, setDurationDays] = useState(3)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    medicalAPI.symptoms().then((r) => setHistory(r.data.slice(0, 5)))
  }, [])

  const handleAnalyze = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await medicalAPI.analyzeSymptoms({
        symptoms_text: symptomsText,
        severity,
        duration_days: durationDays,
      })
      setResult(data)
      setHistory((h) => [data, ...h.slice(0, 4)])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Symptom Analysis</h1>
      <p className="text-slate-500 mb-8">NLP-based analysis with disease prediction</p>

      <form onSubmit={handleAnalyze} className="card mb-8">
        <div className="mb-4">
          <label className="label">Describe your symptoms</label>
          <textarea
            className="input-field min-h-[120px]"
            placeholder="e.g. I have had fever, cough, and fatigue for 3 days..."
            value={symptomsText}
            onChange={(e) => setSymptomsText(e.target.value)}
            required
          />
        </div>
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="label">Severity</label>
            <select className="input-field" value={severity} onChange={(e) => setSeverity(e.target.value)}>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>
          </div>
          <div>
            <label className="label">Duration (days)</label>
            <input
              type="number"
              min={1}
              className="input-field"
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value))}
            />
          </div>
        </div>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Analyzing...' : 'Analyze Symptoms'}
        </button>
      </form>

      {result && (
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="card">
            <h2 className="font-semibold flex items-center gap-2 mb-4">
              <Brain className="w-5 h-5 text-primary-600" />
              NLP Analysis
            </h2>
            <div className="space-y-3 text-sm">
              <p><span className="font-medium">Categories:</span>{' '}
                {result.nlp_analysis?.detected_categories?.join(', ') || 'None'}
              </p>
              <p><span className="font-medium">Matched symptoms:</span>{' '}
                {result.nlp_analysis?.matched_symptoms?.join(', ') || 'None'}
              </p>
              <p><span className="font-medium">Urgency score:</span>{' '}
                <span className="text-primary-600 font-bold">{result.nlp_analysis?.urgency_score}</span>
              </p>
              <div className="p-3 bg-amber-50 rounded-lg flex gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <p>{result.nlp_analysis?.recommendation}</p>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="font-semibold flex items-center gap-2 mb-4">
              <Stethoscope className="w-5 h-5 text-primary-600" />
              Disease Predictions
            </h2>
            <div className="space-y-3">
              {(result.predicted_diseases || []).map((d, i) => (
                <div key={i} className="p-3 bg-slate-50 rounded-lg">
                  <div className="flex justify-between">
                    <span className="font-medium">{d.disease}</span>
                    <span className="text-primary-600 font-bold">{(d.confidence * 100).toFixed(0)}%</span>
                  </div>
                  <div className="mt-2 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full"
                      style={{ width: `${d.confidence * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="card">
          <h2 className="font-semibold mb-4">Recent Analyses</h2>
          <div className="space-y-2">
            {history.map((h) => (
              <div key={h.id} className="p-3 bg-slate-50 rounded-lg text-sm">
                <p className="truncate">{h.symptoms_text}</p>
                <p className="text-slate-500 text-xs mt-1">
                  {new Date(h.created_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
