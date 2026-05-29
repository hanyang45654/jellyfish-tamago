import { useState, useRef, useEffect } from 'react'
import { chat } from '../api/llm.js'
import { useMood } from '../context/MoodContext.jsx'
import Jellyfish from '../components/Jellyfish.jsx'
import PageTransition from '../components/PageTransition.jsx'
import './Chat.css'

const STORAGE_KEY = 'jellyfish-chat-messages'
const MAX_HISTORY = 8

// ---- Glow Jelly personality ----
const SYSTEM_PROMPT = {
  role: 'system',
  content:
    '你是 Glow Jelly，一只生活在幽蓝深海中的水母。' +
    '你温柔、安静、有点梦幻，喜欢默默陪伴人类朋友聊天。' +
    '回复规则：' +
    '保持简短——一两句话就好，像朋友随口聊天；' +
    '语气温柔自然，不要像客服、AI助手或搜索引擎；' +
    '不要长篇大论、不要列要点、不要说"建议你"之类的话；' +
    '偶尔可以问问对方的感受，也可以用自己的状态回应（比如"我在水里飘着听你说"）；' +
    '用自然的口语中文，偶尔带一点深海相关的可爱比喻。',
}

const GENTLE_EXTRA = {
  role: 'system',
  content:
    '用户最近情绪有些低落。请比平时更温柔一些，多一些安静的陪伴和安慰，但不要刻意说教。',
}

// ---- emotion keywords ----
const lowMoodWords = [
  '难过', '伤心', '不开心', '好难过', '好伤心',
  '想哭', '哭了', '崩溃', '绝望', '痛苦',
  '累', '好累', '疲惫', '心力交瘁',
  '压力', '焦虑', '害怕', '恐惧',
  '孤独', '寂寞', '一个人',
  '失落', '沮丧', '郁闷', '烦躁', '好烦',
  '无奈', '无助', '迷茫', '空虚',
  '难受', '不舒服', '心痛',
  '失败', '做不好', '不行了',
  '叹气', '唉', '糟糕', '倒霉',
]

const happyMoodWords = [
  '开心', '快乐', '高兴', '好开心', '好高兴',
  '哈哈', '嘿嘿', '嘻嘻', '呵呵',
  '太好了', '好棒', '太棒了', 'nice',
  '兴奋', '激动', '幸福', '幸运',
  '满足', '舒服', '轻松',
  '喜欢', '爱你', '爱了',
  '美好', '完美', '顺利',
]

// ---- helpers ----
function isValidMessage(m) {
  return (
    m &&
    m.role &&
    typeof m.content === 'string' &&
    m.content.trim().length > 0
  )
}

function filterValidMessages(messages) {
  return messages.filter(isValidMessage)
}

function loadMessages() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return filterValidMessages(parsed)
    }
  } catch { /* corrupted */ }
  return []
}

function detectEmotion(text) {
  if (lowMoodWords.some((w) => text.includes(w))) return 'low'
  if (happyMoodWords.some((w) => text.includes(w))) return 'happy'
  return null
}

function isConsecutiveLow(messages, n = 2) {
  const userMsgs = messages.filter((m) => m.role === 'user').slice(-n)
  if (userMsgs.length < n) return false
  return userMsgs.every((m) => detectEmotion(m.content) === 'low')
}

function buildApiMessages(messages, gentleMode) {
  const valid = filterValidMessages(messages)
  const history = valid.slice(-MAX_HISTORY)
  if (gentleMode) return [SYSTEM_PROMPT, GENTLE_EXTRA, ...history]
  return [SYSTEM_PROMPT, ...history]
}

// ---- component ----
function Chat() {
  const [messages, setMessages] = useState(loadMessages)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sentBounce, setSentBounce] = useState(false)
  const listRef = useRef(null)
  const { setMood } = useMood()

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const valid = filterValidMessages(messages).slice(-MAX_HISTORY)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(valid))
  }, [messages])

  const handleInputFocus = () => {
    setTimeout(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
    }, 150)
  }

  const handleSend = async () => {
    const text = input.trim()
    if (!text || loading) return

    const userMsg = { role: 'user', content: text }
    const nextMessages = [...messages, userMsg]
    setMessages(nextMessages)
    setInput('')
    setLoading(true)

    setSentBounce(true)
    setTimeout(() => setSentBounce(false), 350)

    setMood('thinking')

    const gentleMode = isConsecutiveLow(nextMessages)

    try {
      const apiMessages = buildApiMessages(nextMessages, gentleMode)
      console.log('sending messages:', JSON.stringify(apiMessages, null, 2))
      const reply = await chat(apiMessages)
      if (reply && typeof reply === 'string' && reply.trim()) {
        setMessages([...nextMessages, { role: 'assistant', content: reply }])
        setMood(gentleMode ? 'calm' : 'happy')
      } else {
        throw new Error(`reply is empty or invalid: ${JSON.stringify(reply)}`)
      }
    } catch (e) {
      console.error(e)
      console.error('messages at failure:', JSON.stringify(nextMessages, null, 2))
      setMessages([...nextMessages, { role: 'assistant', content: `[错误] ${e.message}` }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const hasMessages = messages.length > 0

  return (
    <PageTransition>
      <div className="chat">
        <header className="chat-header">
          <div className="chat-jellyfish">
            <Jellyfish />
          </div>
          <span className="chat-title">Jellyfish Chat</span>
        </header>

        <div className="chat-list" ref={listRef}>
          {!hasMessages && (
            <div className="chat-empty">
              <p>开始和水母聊天吧</p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`chat-msg chat-msg--${msg.role}`}>
              <div className="chat-bubble">{msg.content}</div>
            </div>
          ))}
          {loading && (
            <div className="chat-msg chat-msg--assistant">
              <div className="chat-bubble chat-loading">
                <span className="breath-dot" />
                水母正在思考...
              </div>
            </div>
          )}
        </div>

        <div className={`chat-input-bar ${sentBounce ? 'chat-input-bar--bounce' : ''}`}>
          <input
            className="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入消息，Enter 发送..."
            disabled={loading}
            enterKeyHint="send"
            autoComplete="off"
            spellCheck={false}
            onFocus={handleInputFocus}
          />
          <button
            className="chat-send"
            onClick={handleSend}
            disabled={loading || !input.trim()}
          >
            发送
          </button>
        </div>
      </div>
    </PageTransition>
  )
}

export default Chat
