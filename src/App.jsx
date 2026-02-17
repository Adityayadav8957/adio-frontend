import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './supabaseClient'
import { useStore } from './store'

// Components
import AuthPage from './pages/AuthPage'
import HomePage from './pages/HomePage'
import SearchPage from './pages/SearchPage'
import LibraryPage from './pages/LibraryPage'
import PlaylistPage from './pages/PlaylistPage'
import PlayerBar from './components/PlayerBar'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import FullScreenPlayer from './components/FullScreenPlayer'

function Layout({ children }) {
    const isFullScreen = useStore(state => state.isFullScreen)

    return (
        <div className="h-screen w-screen bg-black text-white overflow-hidden flex flex-col">
            {isFullScreen && <FullScreenPlayer />}

            {/* Main area: sidebar + content, fills everything above the player bar */}
            <div className="flex flex-1 min-h-0 gap-2 p-2">
                {/* Sidebar — fixed width, never shrinks or grows */}
                <div className="w-[280px] shrink-0 hidden md:block overflow-hidden">
                    <Sidebar />
                </div>

                {/* Main content — takes remaining width, min-w-0 prevents grid blowout */}
                <main className="flex-1 min-w-0 bg-[#121212] rounded-lg overflow-hidden flex flex-col">
                    <TopBar />
                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {children}
                    </div>
                </main>
            </div>

            {/* Player bar — always at the bottom, full width */}
            <div className="w-full bg-black z-50 shrink-0">
                <PlayerBar />
            </div>
        </div>
    )
}

function ProtectedRoute({ children }) {
    const session = useStore(state => state.session)
    if (!session) return <Navigate to="/login" replace />
    return <Layout>{children}</Layout>
}

export default function App() {
    const setSession = useStore(state => state.setSession)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session)
            setLoading(false)
            if (session) {
                useStore.getState().fetchPlaylists() // Fetch playlists on initial load
            }
        })

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session)
            if (session) {
                useStore.getState().fetchPlaylists() // Fetch on login
            }
        })

        return () => subscription.unsubscribe()
    }, [setSession])

    if (loading) return (
        <div className="h-screen w-screen bg-black flex items-center justify-center text-white">
            Loading...
        </div>
    )

    return (
        <Router>
            <Routes>
                <Route path="/login" element={<AuthPage />} />
                <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
                <Route path="/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
                <Route path="/library" element={<ProtectedRoute><LibraryPage /></ProtectedRoute>} />
                <Route path="/playlist/:id" element={<ProtectedRoute><PlaylistPage /></ProtectedRoute>} />
            </Routes>
        </Router>
    )
}