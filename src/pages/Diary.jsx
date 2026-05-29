import { useState, useEffect } from 'react'
import { useMood } from '../context/MoodContext.jsx'
import Jellyfish from '../components/Jellyfish.jsx'
import PageTransition from '../components/PageTransition.jsx'
import './Diary.css'

const STORAGE_KEY = 'jellyfish-diary-entries'

const emotions = [
  { key: 'happy', label: 'happy', color: '#c084fc' },
  { key: 'calm', label: 'calm', color: '#60a5fa' },
  { key: 'thinking', label: 'thinking', color: '#22d3bb' },
  { key: 'sad', label: 'sad', color: '#a78bfa' },
]

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* corrupted */ }
  return []
}

function Diary() {
  const [entries, setEntries] = useState(loadEntries)
  const [expanded, setExpanded] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [content, setContent] = useState('')
  const [emotion, setEmotion] = useState('calm')
  const [saving, setSaving] = useState(false)
  const { setMood } = useMood()

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  }, [entries])

  const handleSave = () => {
    const text = content.trim()
    if (!text) return

    setSaving(true)
    const entry = {
      id: Date.now(),
      content: text,
      emotion,
      createdAt: new Date().toISOString(),
    }
    setEntries([entry, ...entries])
    setContent('')
    setEmotion('calm')
    setShowForm(false)
    setMood('calm')
    setTimeout(() => {
      setSaving(false)
      setMood('idle')
    }, 2000)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      e.preventDefault()
      handleSave()
    }
  }

  const handleDelete = (e, id) => {
    e.stopPropagation()
    setEntries((prev) => prev.filter((entry) => entry.id !== id))
    if (expanded === id) setExpanded(null)
  }

  const toggleExpand = (id) => {
    setExpanded(expanded === id ? null : id)
  }

  const formatTime = (iso) => {
    const d = new Date(iso)
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  const emotionMeta = (key) => emotions.find((e) => e.key === key) ?? emotions[1]

  return (
    <PageTransition>
      <div className="diary">
        <header className="diary-header">
          <div className="diary-jellyfish">
            <Jellyfish />
          </div>
          <div className="diary-header-text">
            <h1 className="diary-title">Diary</h1>
            <span className="diary-subtitle">Emotional Log</span>
          </div>
        </header>

        <div className="diary-list">
          {entries.length === 0 && !showForm && (
            <div className="diary-empty">
              <p>还没有日记</p>
              <p>记录下此刻的心情吧</p>
            </div>
          )}

          {showForm && (
            <div className={`diary-card diary-card--new ${saving ? 'diary-card--saved' : ''}`}>
              <div className="diary-card-header">
                <span className="diary-card-time">{formatTime(new Date().toISOString())}</span>
                <div className="diary-emotions">
                  {emotions.map((em) => (
                    <button
                      key={em.key}
                      className={`diary-emotion ${emotion === em.key ? 'diary-emotion--active' : ''}`}
                      style={{ '--tag-color': em.color }}
                      onClick={() => setEmotion(em.key)}
                    >
                      {em.label}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                className="diary-textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="写点什么...（Ctrl+Enter 保存）"
                rows={4}
                autoFocus
              />
              <div className="diary-card-actions">
                <button className="diary-btn-cancel" onClick={() => setShowForm(false)}>
                  取消
                </button>
                <button
                  className="diary-btn-save"
                  onClick={handleSave}
                  disabled={!content.trim()}
                >
                  保存
                </button>
              </div>
            </div>
          )}

          {entries.map((entry) => {
            const meta = emotionMeta(entry.emotion)
            const isExpanded = expanded === entry.id
            const long = entry.content.length > 120
            const displayContent = isExpanded || !long
              ? entry.content
              : entry.content.slice(0, 120) + '...'

            return (
              <div
                key={entry.id}
                className={`diary-card ${isExpanded ? 'diary-card--expanded' : ''}`}
                style={{ '--card-glow': meta.color }}
                onClick={() => long && toggleExpand(entry.id)}
              >
                <div className="diary-card-header">
                  <span className="diary-card-time">{formatTime(entry.createdAt)}</span>
                  <div className="diary-card-header-right">
                    <span
                      className="diary-tag"
                      style={{ '--tag-color': meta.color }}
                    >
                      {meta.label}
                    </span>
                    <button
                      className="diary-btn-delete"
                      onClick={(e) => handleDelete(e, entry.id)}
                      title="删除"
                    >
                      ×
                    </button>
                  </div>
                </div>
                <p className="diary-card-content">{displayContent}</p>
                {long && (
                  <span className="diary-card-hint">
                    {isExpanded ? '点击收起' : '点击展开'}
                  </span>
                )}
              </div>
            )
          })}
        </div>

        {!showForm && (
          <div className="diary-fab">
            <button className="diary-btn-add" onClick={() => setShowForm(true)}>
              + 新增日记
            </button>
          </div>
        )}
      </div>
    </PageTransition>
  )
}

export default Diary
