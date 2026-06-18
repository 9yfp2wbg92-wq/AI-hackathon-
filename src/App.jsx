import { Routes, Route } from 'react-router-dom'
import SnowEffect from './components/SnowEffect'
import AudioToggle from './components/AudioToggle'
import { AudioProvider } from './context/AudioProvider'
import IdleScreen from './pages/IdleScreen'
import WelcomeFlow from './pages/WelcomeFlow'
import FarewellFlow from './pages/FarewellFlow'
import ShareCard from './pages/ShareCard'

export default function App() {
  return (
    <AudioProvider>
    <div className="h-screen flex flex-col overflow-hidden bg-palace-ink">
      <SnowEffect />
      <AudioToggle />
      <main className="flex-1 min-h-0 overflow-hidden">
        <div className="h-full w-full">
          <Routes>
            <Route path="/" element={<IdleScreen />} />
            <Route path="/welcome" element={<WelcomeFlow />} />
            <Route path="/farewell" element={<FarewellFlow />} />
            <Route path="/share/:id" element={<ShareCard />} />
          </Routes>
        </div>
      </main>
    </div>
    </AudioProvider>
  )
}
