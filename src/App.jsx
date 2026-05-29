import { Routes, Route } from 'react-router-dom'
import { MoodProvider } from './context/MoodContext.jsx'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Chat from './pages/Chat.jsx'
import Diary from './pages/Diary.jsx'

function App() {
  return (
    <MoodProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route element={<Layout />}>
          <Route path="/chat" element={<Chat />} />
          <Route path="/diary" element={<Diary />} />
        </Route>
      </Routes>
    </MoodProvider>
  )
}

export default App
