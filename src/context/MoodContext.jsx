import { createContext, useContext, useState } from 'react'

const MoodContext = createContext(null)

export function MoodProvider({ children }) {
  const [mood, setMood] = useState('idle')
  return (
    <MoodContext.Provider value={{ mood, setMood }}>
      {children}
    </MoodContext.Provider>
  )
}

export function useMood() {
  const ctx = useContext(MoodContext)
  if (!ctx) throw new Error('useMood must be used within MoodProvider')
  return ctx
}
