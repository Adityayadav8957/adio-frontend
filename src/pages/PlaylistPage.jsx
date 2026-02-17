import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { Music, Play, Clock, Search, List, Trash2 } from 'lucide-react'
import SongCard from '../components/SongCard' // We might reuse or create a list row component

export default function PlaylistPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { playlists, currentSong, playSong, setCurrentSong, deletePlaylist, removeSongFromPlaylist } = useStore()
    const [playlist, setPlaylist] = useState(null)
    const [searchQuery, setSearchQuery] = useState('')

    useEffect(() => {
        const found = playlists.find(p => p.id === id) || playlists.find(p => p.id === parseInt(id))
        setPlaylist(found)
    }, [id, playlists])

    if (!playlist) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <p>Playlist not found.</p>
                <button onClick={() => navigate('/')} className="mt-4 text-white hover:underline">
                    Go Home
                </button>
            </div>
        )
    }

    const handleDelete = () => {
        if (confirm(`Are you sure you want to delete "${playlist.name}"?`)) {
            deletePlaylist(playlist.id)
            navigate('/')
        }
    }

    const handlePlay = () => {
        if (playlist.songs && playlist.songs.length > 0) {
            setCurrentSong(playlist.songs[0])
            playSong()
            // TODO: Queue the rest of the playlist
        }
    }

    return (
        <div className="min-h-full bg-gradient-to-b from-[#404040] to-[#121212] flex flex-col">
            {/* Header */}
            <div className="p-8 flex items-end gap-6 bg-gradient-to-b from-transparent to-black/20">
                <div className="w-52 h-52 bg-[#282828] shadow-2xl flex items-center justify-center rounded-md">
                    <Music className="w-20 h-20 text-[#7f7f7f]" />
                </div>
                <div className="flex flex-col gap-2">
                    <span className="text-sm font-bold uppercase">Public Playlist</span>
                    <h1 className="text-7xl font-black text-white leading-none tracking-tight">
                        {playlist.name}
                    </h1>
                    <div className="flex items-center gap-2 text-sm font-medium text-white/70 mt-4">
                        <span className="text-white">Aditya Yadav</span>
                        <span>•</span>
                        <span>{playlist.songs?.length || 0} songs</span>
                    </div>
                </div>
            </div>

            {/* Actions Bar */}
            <div className="px-8 py-6 bg-black/20 backdrop-blur-sm sticky top-0 z-30 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <button
                        onClick={handlePlay}
                        className="w-14 h-14 rounded-full bg-[#1ed760] hover:bg-[#3be477] flex items-center justify-center shadow-lg hover:scale-105 transition-all text-black"
                    >
                        <Play className="w-6 h-6 ml-1 fill-current" />
                    </button>
                    <div className="flex gap-4 text-gray-400">
                        <button className="hover:text-white" title="Download"><span className="text-2xl">↓</span></button>
                        <button className="hover:text-white" title="Collaborate"><span className="text-xl">user+</span></button>
                        <button className="hover:text-white" title="More options">•••</button>
                        <button className="hover:text-red-500 transition-colors" title="Delete Playlist" onClick={handleDelete}>
                            <Trash2 className="w-6 h-6" />
                        </button>
                    </div>
                </div>
                <div className="flex items-center gap-2 text-gray-400 hover:text-white cursor-pointer">
                    <span className="text-sm font-medium">List</span>
                    <List className="w-5 h-5" />
                </div>
            </div>

            {/* Content or Empty State */}
            <div className="bg-[#121212]/50 flex-1 px-8 pb-10">
                {(!playlist.songs || playlist.songs.length === 0) ? (
                    <div className="mt-10 space-y-6">
                        <div className="border-t border-white/10 pt-8">
                            <h2 className="text-2xl font-bold text-white mb-4">Let's find something for your playlist</h2>
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Search for songs or episodes"
                                    className="w-full md:w-96 bg-[#2a2a2a] text-white pl-12 pr-4 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-white/20 transition-all font-medium placeholder:text-gray-400"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="grid grid-cols-[16px_4fr_3fr_minmax(120px,1fr)] gap-4 text-gray-400 text-sm border-b border-white/10 pb-2 uppercase font-medium">
                            <span>#</span>
                            <span>Title</span>
                            <span>Album</span>
                            <span className="flex justify-end"><Clock className="w-4 h-4" /></span>
                        </div>
                        {playlist.songs.map((song, i) => (
                            <div key={song.id} className="grid grid-cols-[16px_4fr_3fr_minmax(120px,1fr)] gap-4 text-gray-400 hover:bg-white/10 p-2 rounded-md group items-center transition-colors">
                                <span className="group-hover:text-white">{i + 1}</span>
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <img src={song.thumb} alt="" className="w-10 h-10 rounded shadow-sm bg-gray-800" />
                                    <div className="flex flex-col overflow-hidden">
                                        <span className="text-white font-medium truncate">{song.title}</span>
                                        <span className="text-sm truncate">{song.author}</span>
                                    </div>
                                </div>
                                <span className="truncate group-hover:text-white">Example Album</span>
                                <span className="flex justify-end font-mono">
                                    {Math.floor(song.duration / 60)}:{(song.duration % 60).toString().padStart(2, '0')}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
