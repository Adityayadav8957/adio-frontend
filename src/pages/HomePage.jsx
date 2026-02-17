import { useState, useCallback, useEffect } from 'react'
import { useStore } from '../store'
import { Music, Play, Heart } from 'lucide-react'
import SongCard from '../components/SongCard'
import { useNavigate } from 'react-router-dom'

export default function HomePage() {
    const session = useStore(state => state.session)
    const searchQuery = useStore(state => state.searchQuery)
    const setSearchQuery = useStore(state => state.setSearchQuery)
    const playlists = useStore(state => state.playlists)
    const navigate = useNavigate()
    const userName = session?.user?.email?.split('@')[0] || 'there'

    const [results, setResults] = useState([])
    const [loading, setLoading] = useState(false)
    const [searched, setSearched] = useState(false)
    const [error, setError] = useState(null)

    const [bollywood, setBollywood] = useState([])
    const [punjabi, setPunjabi] = useState([])
    const [hindi, setHindi] = useState([])

    useEffect(() => {
        // fetchRecommendations() - Removed as per user request

        const fetchData = async () => {
            try {
                // Fetch in parallel: Bollywood, Punjabi, Hindi
                const [bollyRes, punjRes, hindiRes] = await Promise.all([
                    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/browse/genre/bollywood?limit=6`),
                    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/browse/genre/punjabi?limit=6`),
                    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/browse/genre/hindi?limit=6`)
                ]);

                const [bollyData, punjData, hindiData] = await Promise.all([
                    bollyRes.json(), punjRes.json(), hindiRes.json()
                ]);

                setBollywood(bollyData.results || []);
                setPunjabi(punjData.results || []);
                setHindi(hindiData.results || []);
            } catch (e) {
                console.error("Failed to fetch home data", e);
            }
        };

        fetchData();
    }, [])

    const handlePlayPlaylist = (playlist) => {
        navigate(`/playlist/${playlist.id}`)
    }

    const handleAlbumClick = (album) => {
        // Search for the album
        setSearchQuery(`${album.name} ${album.artist} full album`);
        // performSearch will be triggered by useEffect on searchQuery change
    }

    const [activeFilter, setActiveFilter] = useState('All')
    const [topArtists, setTopArtists] = useState([])

    useEffect(() => {
        // fetchRecommendations() - Removed as per user request

        const fetchData = async () => {
            try {
                // Fetch in parallel: Bollywood, Punjabi, Hindi, and Top Artists
                const [bollyRes, punjRes, hindiRes, artistsRes] = await Promise.all([
                    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/browse/genre/bollywood?limit=6`),
                    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/browse/genre/punjabi?limit=6`),
                    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/browse/genre/hindi?limit=6`),
                    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/browse/artists?tag=bollywood&limit=6`)
                ]);

                const [bollyData, punjData, hindiData, artistsData] = await Promise.all([
                    bollyRes.json(), punjRes.json(), hindiRes.json(), artistsRes.json()
                ]);

                setBollywood(bollyData.results || []);
                setPunjabi(punjData.results || []);
                setHindi(hindiData.results || []);
                setTopArtists(artistsData.results || []);
            } catch (e) {
                console.error("Failed to fetch home data", e);
            }
        };

        fetchData();
    }, [])

    const performSearch = useCallback(async (query) => {
        if (!query) {
            setResults([])
            setSearched(false)
            return
        }

        setLoading(true)
        setError(null)
        setSearched(true)

        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/search?q=${encodeURIComponent(query)}&n=4`)
            const data = await response.json()

            if (data.error) {
                setError(data.error)
                setResults([])
            } else {
                const songs = Array.isArray(data) ? data : (data.results || [])
                setResults(songs)
            }
        } catch (err) {
            setError('Failed to search. Make sure the Node backend is running.')
            setResults([])
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchQuery.trim()) {
                performSearch(searchQuery.trim())
            } else {
                setResults([])
                setSearched(false)
            }
        }, 500)
        return () => clearTimeout(timeoutId)
    }, [searchQuery, performSearch])

    // Palette of background colours for the SVG fallback tiles
    const FALLBACK_COLORS = [
        ['#1a3a2a', '#1ed760'],
        ['#2a1a3a', '#b44fff'],
        ['#3a2a1a', '#ff9a1e'],
        ['#1a2a3a', '#1e90ff'],
        ['#3a1a2a', '#ff4f7b'],
        ['#1a3a3a', '#1effe4'],
    ]

    // Pure inline SVG data-URI — zero network request, never retries
    const makeFallbackSrc = (title, index) => {
        const [bg, fg] = FALLBACK_COLORS[index % FALLBACK_COLORS.length]
        const letter = (title || '?').charAt(0).toUpperCase()
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200" xmlns:v="https://vecta.io/nano">
  <rect width="200" height="200" fill="${bg}"/>
  <text x="100" y="120" font-family="system-ui,sans-serif" font-size="80" font-weight="700"
        text-anchor="middle" fill="${fg}">${letter}</text>
</svg>`
        return `data:image/svg+xml;base64,${btoa(svg)}`
    }

    // Reusable playlist card — index used only for fallback colour
    const PlaylistCard = ({ item, index = 0, onClick }) => (
        <div
            className="p-3 bg-[#181818] hover:bg-[#282828] rounded-md transition-colors duration-200 cursor-pointer group"
            onClick={onClick || (() => handlePlay(item))}
        >
            <div className="relative mb-3 shadow-lg rounded-md overflow-hidden aspect-square bg-[#282828]">
                <img
                    src={item.thumb}
                    alt={item.title || item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        e.target.onerror = null
                        e.target.src = makeFallbackSrc(item.title || item.name, index)
                    }}
                />
                <button className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-[#1ed760] flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:scale-105 hover:bg-[#3be477]">
                    <Play className="w-5 h-5 text-black fill-black ml-0.5" />
                </button>
            </div>
            <h3 className="font-bold text-white text-sm mb-1 truncate">{item.title || item.name}</h3>
            <p className="text-xs text-[#a7a7a7] line-clamp-2 leading-relaxed">{item.author || item.artist}</p>
        </div>
    )

    // Section wrapper with header
    const Section = ({ title, items, onAlbumClick }) => (
        <section>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white hover:underline cursor-pointer">{title}</h2>
                <span className="text-sm font-bold text-[#b3b3b3] hover:text-white hover:underline cursor-pointer transition-colors">Show all</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {items.map((item, index) => (
                    <PlaylistCard
                        key={item.id || index}
                        item={item}
                        index={index}
                        onClick={onAlbumClick ? () => onAlbumClick(item) : undefined}
                    />
                ))}
            </div>
        </section>
    )

    const handlePlay = (song, source = 'manual') => {
        useStore.getState().setCurrentSong(song, source)
        useStore.getState().playSong()
    }

    const ArtistCard = ({ artist }) => (
        <div className="flex flex-col items-center gap-3 cursor-pointer group" onClick={() => setSearchQuery(`${artist.name} songs`)}>
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden shadow-lg bg-[#282828] group-hover:scale-105 transition-transform duration-300">
                <img
                    src={artist.thumb || 'https://via.placeholder.com/150?text=?'}
                    alt={artist.name}
                    className="w-full h-full object-cover"
                />
            </div>
            <h3 className="font-bold text-white text-center group-hover:text-green-500 transition-colors">{artist.name}</h3>
        </div>
    )

    return (
        <div className="p-8 space-y-8 animate-fadeIn">
            {/* Search Results Mode */}
            {searched ? (
                // ... (Search Results rendering - unchanged)
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-white">Search Results</h2>
                        <button
                            onClick={() => { setSearchQuery(''); setSearched(false); setResults([]); }}
                            className="text-sm font-bold text-[#b3b3b3] hover:text-white"
                        >
                            Clear Search
                        </button>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
                        </div>
                    ) : results.length > 0 ? (
                        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                            {/* Top Result */}
                            <div className="lg:col-span-2 space-y-4">
                                <h2 className="text-2xl font-bold text-white">Top result</h2>
                                <div
                                    className="p-6 bg-[#181818] hover:bg-[#282828] rounded-md transition-colors group cursor-pointer relative"
                                    onClick={() => handlePlay(results[0], 'search')}
                                >
                                    <div className="aspect-square w-32 mb-4 rounded-md overflow-hidden shadow-lg">
                                        <img
                                            src={results[0].thumb}
                                            alt={results[0].title}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <h3 className="text-3xl font-bold text-white mb-2 line-clamp-1">{results[0].title}</h3>
                                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                                        <span className="text-white font-medium">Song</span>
                                        <span className="w-1 h-1 rounded-full bg-gray-400" />
                                        <span>{results[0].author}</span>
                                    </div>

                                    {/* Play Button for Top Result */}
                                    <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity shadow-xl translate-y-2 group-hover:translate-y-0 duration-300">
                                        <button className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center hover:scale-105 hover:bg-green-400 text-black">
                                            <Play className="w-6 h-6 fill-current ml-1" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Songs List */}
                            <div className="lg:col-span-3 space-y-4">
                                <h2 className="text-2xl font-bold text-white">Songs</h2>
                                <div className="space-y-0">
                                    {results.slice(0, 4).map((song) => (
                                        <div
                                            key={song.id}
                                            className="flex items-center gap-4 p-2 rounded-md hover:bg-[#2a2a2a] group cursor-pointer transition-colors"
                                            onClick={() => handlePlay(song, 'search')}
                                        >
                                            <div className="relative w-10 h-10 flex-shrink-0">
                                                <img
                                                    src={song.thumb}
                                                    alt={song.title}
                                                    className="w-full h-full object-cover rounded group-hover:opacity-50"
                                                />
                                                <Play className="absolute inset-0 m-auto w-4 h-4 text-white opacity-0 group-hover:opacity-100" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-medium text-white truncate group-hover:text-green-500 transition-colors">
                                                    {song.title}
                                                </h4>
                                                <p className="text-sm text-gray-400 truncate group-hover:text-white">
                                                    {song.author}
                                                </p>
                                            </div>
                                            <button className="text-gray-400 hover:text-white opacity-0 group-hover:opacity-100">
                                                <Heart className="w-5 h-5" />
                                            </button>
                                            <span className="text-sm text-gray-400 tabular-nums">
                                                {Math.floor(song.duration / 60)}:{(song.duration % 60).toString().padStart(2, '0')}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center text-gray-400 py-10">
                            No results found.
                        </div>
                    )}
                </div>
            ) : (
                <>
                    {/* Greeting (unchanged) */}
                    <div className="space-y-1">
                        <h1 className="text-4xl md:text-5xl font-bold text-[#1ed760]">
                            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}
                        </h1>
                        <p className="text-gray-400 text-lg">Detailed weekly mix for you</p>
                    </div>

                    {/* Quick Access / Your Playlists (Commented out) */}
                    {/* ... */}

                    {/* Top Artists Section */}
                    {topArtists.length > 0 && (
                        <section>
                            <h2 className="text-2xl font-bold text-white mb-6">Top Bollywood Artists</h2>
                            <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
                                {topArtists.map((artist, index) => (
                                    <ArtistCard key={index} artist={artist} />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Dynamic Sections */}
                    {activeFilter === 'All' && (
                        <>
                            {bollywood.length > 0 && <Section title="🇮🇳 Top Bollywood" items={bollywood} />}
                            {punjabi.length > 0 && <Section title="👳 Top Punjabi Hits" items={punjabi} />}
                            {hindi.length > 0 && <Section title="🎵 Top Hindi Pop" items={hindi} />}
                        </>
                    )}

                </>
            )}
        </div>
    )
}
