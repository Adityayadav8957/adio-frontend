import { useState, useCallback, useRef } from 'react'
import { Search as SearchIcon, Loader2, Music, Play, Heart } from 'lucide-react'
import SearchBar from '../components/SearchBar'
import SongCard from '../components/SongCard'
import { useStore } from '../store'

export default function SearchPage() {
    const [results, setResults] = useState([])
    const [loading, setLoading] = useState(false)
    const [searched, setSearched] = useState(false)
    const [error, setError] = useState(null)
    const abortControllerRef = useRef(null)

    const handleSearch = useCallback(async (query) => {
        // Cancel any previous in-flight search
        if (abortControllerRef.current) {
            abortControllerRef.current.abort()
        }
        const controller = new AbortController()
        abortControllerRef.current = controller

        setLoading(true)
        setError(null)
        setSearched(true)

        try {
            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/search?q=${encodeURIComponent(query)}&n=4`,
                { signal: controller.signal }
            )
            const data = await response.json()

            if (data.error) {
                setError(data.error)
                setResults([])
            } else {
                setResults(data.results || [])
            }
        } catch (err) {
            if (err.name === 'AbortError') return // Silently ignore cancelled requests
            setError('Failed to search. Please try again.')
            setResults([])
        } finally {
            setLoading(false)
        }
    }, [])

    const handlePlay = (song) => {
        useStore.getState().setCurrentSong(song)
        useStore.getState().playSong()
    }

    return (
        <div className="p-8 space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="space-y-6">
                <div className="text-center space-y-2">
                    <h1 className="text-4xl md:text-5xl font-bold gradient-text">
                        Search Music
                    </h1>
                    <p className="text-gray-400 text-lg">
                        Find millions of songs from YouTube
                    </p>
                </div>

                {/* Search Bar */}
                <SearchBar onSearch={handleSearch} loading={loading} />
            </div>

            {/* Error State */}
            {error && (
                <div className="glass-strong rounded-xl p-6 border border-red-500/30 animate-slideUp">
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                            <SearchIcon className="w-5 h-5 text-red-400" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-red-400 mb-1">Search Error</h3>
                            <p className="text-gray-300 text-sm">{error}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Loading State */}
            {loading && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {[...Array(10)].map((_, i) => (
                        <div key={i} className="space-y-3 animate-pulse">
                            <div className="aspect-square skeleton" />
                            <div className="h-4 skeleton w-3/4" />
                            <div className="h-3 skeleton w-1/2" />
                        </div>
                    ))}
                </div>
            )}

            {/* Results */}
            {!loading && results.length > 0 && (
                <div className="space-y-6">
                    {/* Filter Pills (Visual only for now matching screenshot) */}
                    <div className="flex gap-2">
                        {['All', 'Songs', 'Playlists', 'Albums', 'Artists'].map(filter => (
                            <button
                                key={filter}
                                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${filter === 'All'
                                    ? 'bg-white text-black'
                                    : 'bg-[#2a2a2a] text-white hover:bg-[#3af]'
                                    }`}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                        {/* Top Result */}
                        <div className="lg:col-span-2 space-y-4">
                            <h2 className="text-2xl font-bold text-white">Top result</h2>
                            <div
                                className="p-6 bg-[#181818] hover:bg-[#282828] rounded-md transition-colors group cursor-pointer relative"
                                onClick={() => handlePlay(results[0])}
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
                                        onClick={() => handlePlay(song)}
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
                </div>
            )}

            {/* Empty State */}
            {!loading && searched && results.length === 0 && !error && (
                <div className="glass rounded-2xl p-12 text-center space-y-4 animate-slideUp">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                        <SearchIcon className="w-10 h-10 text-gray-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-white">No results found</h3>
                    <p className="text-gray-400">
                        Try searching for a different song, artist, or album
                    </p>
                </div>
            )}

            {/* Initial State */}
            {!loading && !searched && (
                <div className="glass rounded-2xl p-12 text-center space-y-6 animate-slideUp">
                    <div className="w-24 h-24 mx-auto rounded-full bg-gradient-primary flex items-center justify-center animate-float">
                        <Music className="w-12 h-12 text-white" />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-2xl font-bold text-white">Start Searching</h3>
                        <p className="text-gray-400 max-w-md mx-auto">
                            Enter a song name, artist, or album in the search bar above to discover music
                        </p>
                    </div>

                    {/* Popular Searches */}
                    <div className="space-y-3">
                        <p className="text-sm text-gray-500 uppercase tracking-wide">Popular Searches</p>
                        <div className="flex flex-wrap justify-center gap-2">
                            {['Lofi Hip Hop', 'Chill Music', 'Study Music', 'Workout Mix', 'Jazz'].map((term) => (
                                <button
                                    key={term}
                                    onClick={() => handleSearch(term)}
                                    className="px-4 py-2 rounded-full glass hover:bg-white/10 transition-all text-sm"
                                >
                                    {term}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}