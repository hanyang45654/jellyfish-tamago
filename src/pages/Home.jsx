import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useMood } from '../context/MoodContext.jsx'
import Jellyfish from '../components/Jellyfish.jsx'
import PageTransition from '../components/PageTransition.jsx'
import './Home.css'

const ONBOARD_KEY = 'jellyfish-onboarded'

const greetings = [
  '你好呀！',
  '今天过得怎么样？',
  '欢迎来到深海～',
  '又见面了！',
  '嘿嘿，好痒～',
  '咕噜咕噜...',
  '有什么想聊的吗？',
]

const line1 = '你好，我是 Glow Jelly 🪼'
const line2 = '以后我会陪着你。'
const fullText = line1 + '\n' + line2
const chars = [...fullText]

function Home() {
  const { setMood } = useMood()
  const [greeting, setGreeting] = useState('')
  const [popping, setPopping] = useState(false)

  // ---- onboarding ----
  const [onboarding, setOnboarding] = useState(() => {
    return localStorage.getItem(ONBOARD_KEY) !== 'true'
  })
  const [jellyVisible, setJellyVisible] = useState(false)
  const [visibleCount, setVisibleCount] = useState(0)

  useEffect(() => {
    if (!onboarding) return

    const t1 = setTimeout(() => setJellyVisible(true), 800)

    const t2 = setTimeout(() => {
      let i = 0
      const iv = setInterval(() => {
        i++
        setVisibleCount(i)
        if (i >= chars.length) {
          clearInterval(iv)
          setTimeout(() => {
            localStorage.setItem(ONBOARD_KEY, 'true')
            setOnboarding(false)
          }, 3000)
        }
      }, 120)
      return () => clearInterval(iv)
    }, 3800)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [onboarding])

  // ---- normal Home (hooks must be before any early return) ----
  const handleClick = useCallback(() => {
    setMood('happy')
    setGreeting(greetings[Math.floor(Math.random() * greetings.length)])
    setPopping(true)
    setTimeout(() => setPopping(false), 400)
  }, [setMood])

  // ---- onboarding view ----
  if (onboarding) {
    const rendered = (() => {
      const out = []
      let left = visibleCount
      for (const line of [line1, line2]) {
        const lineChars = [...line]
        const n = Math.min(left, lineChars.length)
        out.push(lineChars.slice(0, n).join(''))
        left -= n
      }
      return out
    })()

    return (
      <PageTransition>
        <div style={styles.wrapper}>
          <div className={`jellyfish-onboard ${jellyVisible ? 'jellyfish-onboard--visible' : ''}`}>
            <Jellyfish static />
          </div>
          {jellyVisible && (
            <div className="onboard-text">
              <p className="onboard-line">{rendered[0]}</p>
              {visibleCount > [...line1].length && (
                <p className="onboard-line onboard-line--second">{rendered[1]}</p>
              )}
            </div>
          )}
        </div>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <div style={styles.wrapper}>
        <div className="home-drift">
          <div
            className={`home-hitbox ${popping ? 'home-hitbox--pop' : ''}`}
            onClick={handleClick}
          >
            <Jellyfish />
          </div>
        </div>

        {greeting && (
          <p className="home-greeting" key={greeting}>{greeting}</p>
        )}

        <nav className="home-nav">
          <Link to="/chat">Chat</Link>
          <Link to="/diary">Diary</Link>
        </nav>
      </div>
    </PageTransition>
  )
}

const styles = {
  wrapper: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    cursor: 'default',
    paddingTop: 'env(safe-area-inset-top, 0px)',
    paddingBottom: 'env(safe-area-inset-bottom, 0px)',
  },
}

export default Home
