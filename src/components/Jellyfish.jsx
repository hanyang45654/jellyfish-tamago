import { useState, useEffect, useRef, useCallback } from 'react'
import { useMood } from '../context/MoodContext.jsx'
import jellyfishImg from '../assets/jellyfish.png'
import './Jellyfish.css'

const moodConfig = {
  idle:    { glowColor: 'rgba(138, 43, 226, 0.6)',  scale: 1 },
  happy:   { glowColor: 'rgba(255, 182, 193, 0.7)', scale: 1.1 },
  thinking:{ glowColor: 'rgba(100, 180, 255, 0.7)', scale: 0.95 },
  calm:    { glowColor: 'rgba(96, 210, 180, 0.6)',  scale: 1.02 },
}

const statusTexts = [
  '我在思考...', '有点困了...', '咕噜咕噜...',
  '想和你说话', '今天天气不错呢', '发个呆～',
  '飘着真舒服', '听首歌吧', '好安静啊',
]

function Jellyfish({ static: isStatic = false }) {
  const { mood, setMood } = useMood()
  const config = moodConfig[mood] ?? moodConfig.idle

  const [status, setStatus] = useState(null)
  const [floatY, setFloatY] = useState(-12)
  const [floatDur, setFloatDur] = useState(3)
  const [pulsing, setPulsing] = useState(false)
  const [wiggling, setWiggling] = useState(false)
  const [avoidX, setAvoidX] = useState(0)
  const [avoidY, setAvoidY] = useState(0)

  const containerRef = useRef(null)
  const timerRef = useRef(null)
  const moodRef = useRef(mood)
  moodRef.current = mood

  // ---- autonomous idle behaviors ----
  useEffect(() => {
    if (isStatic) return
    const schedule = () => {
      const delay = 10000 + Math.random() * 10000
      timerRef.current = setTimeout(() => {
        // vary float animation
        setFloatY(-8 - Math.random() * 14)
        setFloatDur(2.5 + Math.random() * 2)

        // occasional glow pulse
        if (Math.random() > 0.55) {
          setPulsing(true)
          setTimeout(() => setPulsing(false), 2000)
        }

        // occasional wiggle
        if (Math.random() > 0.65) {
          setWiggling(true)
          setTimeout(() => setWiggling(false), 1400)
        }

        // mood flicker — only when idle, don't interrupt active states
        if (moodRef.current === 'idle' && Math.random() > 0.45) {
          const flicker = Math.random() > 0.5 ? 'thinking' : 'happy'
          setMood(flicker)
          setTimeout(() => setMood('idle'), 1500 + Math.random() * 1000)
        }

        // status bubble
        if (Math.random() > 0.5) {
          const text = statusTexts[Math.floor(Math.random() * statusTexts.length)]
          setStatus(text)
          setTimeout(() => setStatus(null), 3500 + Math.random() * 2000)
        }

        schedule()
      }, delay)
    }
    schedule()
    return () => clearTimeout(timerRef.current)
  }, [setMood, isStatic])

  // ---- mouse avoidance ----
  const handleMouseMove = useCallback((e) => {
    if (isStatic || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = e.clientX - cx
    const dy = e.clientY - cy
    const dist = Math.sqrt(dx * dx + dy * dy)
    const maxDist = 180
    if (dist < maxDist) {
      const strength = (1 - dist / maxDist) * 35
      setAvoidX((-dx / dist) * strength)
      setAvoidY((-dy / dist) * strength)
    } else {
      setAvoidX(0)
      setAvoidY(0)
    }
  }, [isStatic])

  const handleMouseLeave = useCallback(() => {
    setAvoidX(0)
    setAvoidY(0)
  }, [])

  return (
    <div
      ref={containerRef}
      className={`jellyfish jellyfish--${mood}${pulsing ? ' jellyfish--pulse' : ''}${wiggling ? ' jellyfish--wiggle' : ''}`}
      style={{
        '--glow-color': config.glowColor,
        '--mood-scale': config.scale,
        '--float-y': `${floatY}px`,
        '--float-duration': `${floatDur}s`,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="jellyfish-avoid"
        style={{ transform: `translate(${avoidX}px, ${avoidY}px)` }}
      >
        <div className="jellyfish-float">
          <img
            className="jellyfish-img"
            src={jellyfishImg}
            alt="jellyfish"
            draggable={false}
          />
        </div>
      </div>

      {status && (
        <span className="jellyfish-status" key={status}>{status}</span>
      )}
    </div>
  )
}

export default Jellyfish
