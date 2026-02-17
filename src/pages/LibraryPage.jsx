import { useStore } from '../store'
import { Music, Plus, Heart } from 'lucide-react'
import SongCard from '../components/SongCard'

export default function LibraryPage() {
    const { playlists, likedSongs, createPlaylist } = useStore()

    const handleCreatePlaylist = () => {
        const name = prompt('Enter playlist name:')
        if (name?.trim()) {
            createPlaylist(name.trim())
        }
    }

    return (
        <div className="p-8 space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-2">
                        Your Library
                    </h1>
                    <p className="text-gray-400 text-lg">
                        Your playlists and liked songs
                    </p>
                </div>
                <button
                    onClick={handleCreatePlaylist}
                    className="btn btn-primary"
                >
                    <Plus className="w-5 h-5" />
                    Create Playlist
                </button>
            </div>

            {/* Liked Songs */}
            {likedSongs && likedSongs.length > 0 && (
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                            <Heart className="w-6 h-6 text-white fill-white" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">Liked Songs</h2>
                            <p className="text-sm text-gray-400">{likedSongs.length} songs</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {likedSongs.slice(0, 10).map((song, index) => (
                            <div
                                key={song.id}
                                className="animate-slideUp"
                                style={{ animationDelay: `${index * 30}ms` }}
                            >
                                <SongCard song={song} />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Playlists */}
            {playlists && playlists.length > 0 ? (
                <div className="space-y-4">
                    <h2 className="text-2xl font-bold text-white">Your Playlists</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {playlists.map((playlist, index) => (
                            <div
                                key={playlist.id}
                                className="card group cursor-pointer animate-slideUp"
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                <div className="aspect-square mb-4 rounded-lg bg-gradient-to-br from-purple-600/30 to-pink-600/30 flex items-center justify-center relative overflow-hidden">
                                    <Music className="w-16 h-16 text-white/50 group-hover:scale-110 transition-transform" />
                                    <div className="absolute inset-0 bg-gradient-glow opacity-0 group-hover:opacity-20 transition-opacity" />
                                </div>
                                <h3 className="font-semibold text-white truncate-1 group-hover:text-purple-400 transition-colors">
                                    {playlist.name}
                                </h3>
                                <p className="text-sm text-gray-400">
                                    {playlist.songs?.length || 0} songs
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            ) : null}

            {/* Empty State */}
            {(!playlists || playlists.length === 0) && (!likedSongs || likedSongs.length === 0) && (
                <div className="glass rounded-2xl p-12 text-center space-y-4">
                    <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center animate-float">
                        <Music className="w-12 h-12 text-gray-400" />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-2xl font-bold text-white">Your library is empty</h3>
                        <p className="text-gray-400 max-w-md mx-auto">
                            Start by searching for music and creating playlists
                        </p>
                    </div>
                    <div className="flex gap-3 justify-center">
                        <a href="/search" className="btn btn-primary">
                            <Music className="w-5 h-5" />
                            Search Music
                        </a>
                        <button onClick={handleCreatePlaylist} className="btn btn-secondary">
                            <Plus className="w-5 h-5" />
                            Create Playlist
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
