import { Bot, Send, Trash2, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { medicalAPI } from '../api/client'

export default function Chat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    medicalAPI.chatHistory().then((r) => setMessages(r.data))
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return
    const msg = input
    setInput('')
    setMessages((m) => [...m, { role: 'user', content: msg, id: Date.now() }])
    setLoading(true)
    try {
      const { data } = await medicalAPI.chat(msg)
      setMessages((m) => [
        ...m.filter((x) => x.id !== Date.now() || x.role !== 'user'),
        data.user_message,
        data.assistant_message,
      ])
      medicalAPI.chatHistory().then((r) => setMessages(r.data))
    } finally {
      setLoading(false)
    }
  }

  const clear = async () => {
    await medicalAPI.clearChat()
    setMessages([])
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">AI Medical Chatbot</h1>
          <p className="text-slate-500 text-sm">General health guidance — not a substitute for professional care</p>
        </div>
        <button onClick={clear} className="btn-secondary flex items-center gap-2 text-sm">
          <Trash2 className="w-4 h-4" /> Clear
        </button>
      </div>
      <div className="card flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              <Bot className="w-12 h-12 mx-auto mb-3 text-primary-300" />
              <p>Ask about symptoms, reports, or appointments</p>
            </div>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-primary-600" />
                </div>
              )}
              <div
                className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm ${
                  m.role === 'user'
                    ? 'bg-primary-600 text-white rounded-br-md'
                    : 'bg-slate-100 text-slate-800 rounded-bl-md'
                }`}
              >
                {m.content}
              </div>
              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-slate-600" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-2 items-center text-slate-400 text-sm">
              <div className="animate-pulse">MediAssistAI is typing...</div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        <form onSubmit={send} className="p-4 border-t border-slate-100 flex gap-2">
          <input
            className="input-field flex-1"
            placeholder="Type your health question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="btn-primary px-4" disabled={loading}>
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  )
}
