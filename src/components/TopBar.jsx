import { Search, Home, Bell, ArrowDownCircle, ExternalLink, User, LogOut } from 'lucide-react'
import { useStore } from '../store'
import { supabase } from '../supabaseClient'
import { useNavigate, useLocation } from 'react-router-dom'
import { useState, useRef, useEffect } from 'react'

export default function TopBar() {
    const searchQuery = useStore(state => state.searchQuery)
    const setSearchQuery = useStore(state => state.setSearchQuery)
    const session = useStore(state => state.session)
    const navigate = useNavigate()
    const location = useLocation()
    const [showProfileMenu, setShowProfileMenu] = useState(false)
    const menuRef = useRef(null)

    const userEmail = session?.user?.email || 'User'
    const userInitial = userEmail[0].toUpperCase()

    // Close menu when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setShowProfileMenu(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    const handleSearchChange = (e) => {
        const query = e.target.value
        setSearchQuery(query)
        if (query && location.pathname !== '/') {
            navigate('/')
        }
    }

    const handleHomeClick = () => {
        setSearchQuery('')
        navigate('/')
    }

    const handleLogout = async () => {
        await supabase.auth.signOut()
        window.location.reload() // Force reload to clear state/cache
    }

    return (
        <div className="h-[64px] bg-[#121212] flex items-center justify-between px-6 z-50 rounded-t-lg">
            {/* Left: Navigation Controls */}
            <div className="flex items-center gap-4">
                <button
                    onClick={handleHomeClick}
                    className="w-12 h-12 rounded-full bg-[#1f1f1f] flex items-center justify-center hover:scale-105 transition-transform"
                    title="Home"
                >
                    <Home className={`w-6 h-6 ${location.pathname === '/' && !searchQuery ? 'text-white' : 'text-[#b3b3b3]'}`} />
                </button>
            </div>

            {/* Center: Search Bar */}
            <div className="flex-1 max-w-[480px] mx-4">
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-[#b3b3b3] group-focus-within:text-white" />
                    </div>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={handleSearchChange}
                        className="block w-full pl-10 pr-3 py-3 rounded-full leading-5 bg-[#1f1f1f] text-white placeholder-[#b3b3b3] focus:outline-none focus:bg-[#2a2a2a] focus:ring-2 focus:ring-white border-none transition-colors"
                        placeholder="What do you want to play?"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center border-l border-[#2a2a2a] pl-3">
                        <div className="h-6 w-6 text-[#b3b3b3] flex items-center justify-center border border-[#b3b3b3] rounded px-1 text-xs">
                            /
                        </div>
                    </div>
                </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-4">

                <button className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0f0f0f] text-white font-medium hover:scale-105 transition-transform text-sm border border-[#727272]">
                    <ArrowDownCircle className="w-4 h-4" />
                    Install App
                </button>

                <button className="text-[#b3b3b3] hover:text-white transition-colors">
                    <Bell className="w-5 h-5" />
                </button>

                <div className="relative" ref={menuRef}>
                    <button
                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                        className="w-8 h-8 rounded-full bg-[#535353] flex items-center justify-center hover:scale-105 transition-transform border border-black p-1 top-bar-avatar cursor-pointer"
                    >
                        <div className="w-full h-full rounded-full bg-[#7cbb00] flex items-center justify-center text-black font-bold text-sm">
                            {userInitial}
                        </div>
                    </button>

                    {showProfileMenu && (
                        <div className="absolute right-0 mt-2 w-56 bg-[#282828] rounded-md shadow-xl py-1 z-50 animate-fadeIn border border-[#3e3e3e]">
                            <div className="px-4 py-2 border-b border-[#3e3e3e]">
                                <p className="text-sm font-bold text-white truncate">{userEmail}</p>
                                <p className="text-xs text-[#b3b3b3]">Free Account</p>
                            </div>

                            <a href="#" className="block px-4 py-2 text-sm text-white hover:bg-[#3e3e3e] flex items-center justify-between">
                                Account
                                <ExternalLink className="w-4 h-4 text-[#b3b3b3]" />
                            </a>
                            <a href="#" className="block px-4 py-2 text-sm text-white hover:bg-[#3e3e3e]">Profile</a>
                            <a href="#" className="block px-4 py-2 text-sm text-white hover:bg-[#3e3e3e] border-b border-[#3e3e3e]">Upgrade to Premium</a>

                            <button
                                onClick={handleLogout}
                                className="w-full text-left px-4 py-2 text-sm text-white hover:bg-[#3e3e3e] flex items-center gap-2"
                            >
                                <LogOut className="w-4 h-4" />
                                Log out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
