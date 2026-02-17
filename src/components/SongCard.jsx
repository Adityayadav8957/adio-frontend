import { Play, Plus, Clock, ArrowUpToLine } from 'lucide-react'
import { useStore } from '../store'

export default function SongCard({ song }) {
    const { setCurrentSong, playSong, addToQueue } = useStore()

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const handlePlay = () => {
        setCurrentSong(song)
        playSong()
    }

    const handleAddToQueue = (e) => {
        e.stopPropagation()
        addToQueue(song)
    }

    const handlePlayNext = (e) => {
        e.stopPropagation()
        addToQueue(song, { top: true })
    }

    return (
        <div className="card group cursor-pointer relative overflow-hidden">
            {/* Album Art */}
            <div className="relative aspect-square mb-4 overflow-hidden rounded-lg">
                <img
                    src={song.thumb || 'https://via.placeholder.com/300x300/1a1a24/8b5cf6?text=No+Image'}
                    alt={song.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />

                {/* Gradient Overlay on Hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Play Button */}
                <button
                    onClick={handlePlay}
                    className="absolute bottom-3 right-3 w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 hover:scale-110 shadow-lg hover-glow"
                >
                    <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                </button>

                {/* Duration Badge */}
                <div className="absolute top-3 right-3 px-2 py-1 rounded-md glass text-xs font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDuration(song.duration)}
                </div>
            </div>

            {/* Song Info */}
            <div className="space-y-1">
                <h3 className="font-semibold text-white truncate-1 group-hover:text-purple-400 transition-colors">
                    {song.title}
                </h3>
                <p className="text-sm text-gray-400 truncate-1">
                    {song.author}
                </p>
            </div>

            {/* Add to Queue Button */}
            <div className="absolute top-3 left-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                <button
                    onClick={handlePlayNext}
                    className="w-8 h-8 rounded-full glass flex items-center justify-center hover:bg-white/20"
                    title="Play Next"
                >
                    <ArrowUpToLine className="w-4 h-4" />
                </button>
                <button
                    onClick={handleAddToQueue}
                    className="w-8 h-8 rounded-full glass flex items-center justify-center hover:bg-white/20"
                    title="Add to Queue"
                >
                    <Plus className="w-4 h-4" />
                </button>
            </div>
        </div>
    )
}
