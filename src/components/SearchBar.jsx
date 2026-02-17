import { Search, X, Loader2 } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function SearchBar({ onSearch, loading = false }) {
    const [query, setQuery] = useState('')

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (query.trim()) {
                onSearch(query.trim())
            }
        }, 500) // 500ms debounce

        return () => clearTimeout(timeoutId)
    }, [query, onSearch])

    const handleSubmit = (e) => {
        e.preventDefault()
        if (query.trim()) {
            onSearch(query.trim())
        }
    }

    const handleClear = () => {
        setQuery('')
    }

    return (
        <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
            <div className="relative group">
                {/* Search Icon */}
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-purple-400 transition-colors" />

                {/* Input */}
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search for songs, artists, albums..."
                    className="w-full pl-12 pr-12 py-4 glass rounded-2xl text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none"
                />

                {/* Clear/Loading Button */}
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    {loading ? (
                        <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />
                    ) : query ? (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="w-6 h-6 rounded-full bg-gray-700 hover:bg-gray-600 flex items-center justify-center transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    ) : null}
                </div>

                {/* Glow Effect on Focus */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-glow opacity-0 group-focus-within:opacity-20 blur-xl transition-opacity pointer-events-none" />
            </div>
        </form>
    )
}
