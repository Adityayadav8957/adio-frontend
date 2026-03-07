import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Loader2, List, Maximize2 } from 'lucide-react'
import { useStore } from '../store'
import { useEffect, useRef, useState } from 'react'

export default function PlayerBar() {
    const {
        currentSong,
        isPlaying,
        volume,
        currentTime,
        duration,
        playSong,
        pauseSong,
        setVolume,
        setCurrentTime,
        nextSong,
        previousSong,
        queue
    } = useStore()

    const audioRef = useRef(null)
    const [loading, setLoading] = useState(false)
    const [showQueue, setShowQueue] = useState(false)
    const [streamUrl, setStreamUrl] = useState(null)

    // Fetch stream URL when song changes
    useEffect(() => {
        if (!currentSong) return

        // Immediately stop whatever was playing before
        if (audioRef.current) {
            audioRef.current.pause()
            audioRef.current.src = ''
        }
        setStreamUrl(null)

        const controller = new AbortController()

        const fetchStream = async () => {
            setLoading(true)
            try {
                // Warm the server cache (fast — just metadata)
                await fetch(
                    `${import.meta.env.VITE_BACKEND_URL}/api/stream/${currentSong.id}`,
                    { signal: controller.signal }
                )
                // Use the proxy route as the audio src — YouTube CDN URLs are
                // IP-locked to the server, so the browser cannot play them directly.
                setStreamUrl(`${import.meta.env.VITE_BACKEND_URL}/api/proxy-audio/${currentSong.id}`)
            } catch (error) {
                if (error.name === 'AbortError') return
                console.error('Failed to fetch stream:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchStream()

        return () => controller.abort()
    }, [currentSong?.id])



    // Handle audio element
    useEffect(() => {
        if (!audioRef.current || !streamUrl) return

        if (isPlaying) {
            audioRef.current.play().catch(err => console.error('Playback error:', err))
        } else {
            audioRef.current.pause()
        }
    }, [isPlaying, streamUrl])

    // Update volume
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume / 100
        }
    }, [volume])

    const handleTimeUpdate = () => {
        if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime)
        }
    }

    const handleLoadedMetadata = () => {
        if (audioRef.current) {
            useStore.setState({ duration: audioRef.current.duration })
        }
    }

    const handleSeek = (e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const percent = (e.clientX - rect.left) / rect.width
        const newTime = percent * duration

        if (audioRef.current) {
            audioRef.current.currentTime = newTime
            setCurrentTime(newTime)
        }
    }

    const handleVolumeChange = (e) => {
        const newVolume = parseInt(e.target.value)
        setVolume(newVolume)
    }

    const formatTime = (seconds) => {
        if (!seconds || isNaN(seconds)) return '0:00'
        const mins = Math.floor(seconds / 60)
        const secs = Math.floor(seconds % 60)
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0

    if (!currentSong) {
        return (
            <div className="h-full flex items-center justify-center text-gray-500">
                {/* <p className="text-sm">No song playing</p> */}
            </div>
        )
    }

    return (
        <div className="h-full flex flex-col justify-center px-4 py-3 relative">
            {/* Audio Element */}
            {streamUrl && (
                <audio
                    ref={audioRef}
                    src={streamUrl}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={nextSong}
                />
            )}

            {/* Progress Bar */}
            <div className="mb-3">
                <div
                    onClick={handleSeek}
                    className="h-1.5 bg-gray-700 rounded-full cursor-pointer group relative overflow-hidden"
                >
                    {/* Background Gradient */}
                    <div className="absolute inset-0 bg-[#1ed760] opacity-20" />

                    {/* Progress */}
                    <div
                        className="h-full bg-[#1ed760] rounded-full relative transition-all duration-100"
                        style={{ width: `${progress}%` }}
                    >
                        {/* Glow Effect */}
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                </div>

                {/* Time Display */}
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                </div>
            </div>

            {/* Main Controls */}
            <div className="flex items-center justify-between gap-4">
                {/* Song Info */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 shadow-lg">
                        <img
                            src={currentSong.thumb || 'https://via.placeholder.com/56x56/1a1a24/8b5cf6?text=♪'}
                            alt={currentSong.title}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-white truncate-1 text-sm">
                            {currentSong.title}
                        </h4>
                        <p className="text-xs text-gray-400 truncate-1">
                            {currentSong.author}
                        </p>
                    </div>
                    <button
                        onClick={() => useStore.getState().toggleFullScreen(true)}
                        className="p-1 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors"
                        title="Expand"
                    >
                        <Maximize2 className="w-4 h-4" />
                    </button>
                </div>

                {/* Playback Controls */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={previousSong}
                        className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center transition-all hover:scale-110"
                        disabled={loading}
                    >
                        <SkipBack className="w-5 h-5" />
                    </button>

                    <button
                        onClick={isPlaying ? pauseSong : playSong}
                        disabled={loading}
                        className="w-12 h-12 rounded-full bg-[#1ed760] flex items-center justify-center hover:scale-110 transition-all shadow-lg hover-glow disabled:opacity-50"
                    >
                        {loading ? (
                            <Loader2 className="w-6 h-6 animate-spin text-black" />
                        ) : isPlaying ? (
                            <Pause className="w-6 h-6 fill-black text-black" />
                        ) : (
                            <Play className="w-6 h-6 fill-black text-black ml-0.5" />
                        )}
                    </button>

                    <button
                        onClick={nextSong}
                        className="w-9 h-9 rounded-full hover:bg-white/10 flex items-center justify-center transition-all hover:scale-110"
                        disabled={loading}
                    >
                        <SkipForward className="w-5 h-5" />
                    </button>
                </div>

                {/* Volume & Queue */}
                <div className="flex items-center gap-4 flex-1 justify-end">
                    {/* Volume Control */}
                    <div className="flex items-center gap-2 group">
                        <button
                            onClick={() => setVolume(volume > 0 ? 0 : 50)}
                            className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-all"
                        >
                            {volume === 0 ? (
                                <VolumeX className="w-5 h-5" />
                            ) : (
                                <Volume2 className="w-5 h-5" />
                            )}
                        </button>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={volume}
                            onChange={handleVolumeChange}
                            className="w-24 h-1.5 bg-gray-700 rounded-full appearance-none cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{
                                background: `linear-gradient(to right, #1ed760 0%, #1ed760 ${volume}%, rgb(55, 65, 81) ${volume}%, rgb(55, 65, 81) 100%)`
                            }}
                        />
                    </div>

                    {/* Queue Button */}
                    <button
                        onClick={() => setShowQueue(!showQueue)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all relative ${showQueue
                            ? 'bg-[#1ed760]/20 text-[#1ed760] border border-[#1ed760]/50 shadow-[0_0_15px_rgba(30,215,96,0.3)]'
                            : 'text-[#b3b3b3] hover:text-white hover:bg-white/10'
                            }`}
                    >
                        <List className="w-5 h-5" />
                        {queue.length > 0 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#1ed760] text-black font-bold rounded-full text-[10px] flex items-center justify-center shadow-sm">
                                {queue.length}
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {/* Queue Popup */}
            {showQueue && (
                <div className="absolute bottom-full right-4 mb-4 w-80 max-h-96 bg-[#121212]/90 backdrop-blur-xl border border-[#1ed760]/20 rounded-xl p-4 overflow-y-auto animate-slideUp shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
                    <h3 className="font-bold mb-4 flex items-center gap-2 text-white border-b border-[#2a2a2a] pb-2 sticky top-0 bg-[#121212]/95 backdrop-blur-md -mx-4 px-4 pt-1 z-10">
                        <List className="w-4 h-4 text-[#1ed760]" />
                        Queue <span className="text-[#1ed760] text-sm font-normal ml-auto">{queue.length} tracks</span>
                    </h3>
                    <div className="space-y-1">
                        {queue.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-8 text-[#b3b3b3] opacity-60">
                                <List className="w-12 h-12 mb-2 stroke-1" />
                                <p className="text-sm">Queue is empty</p>
                            </div>
                        ) : (
                            queue.map((song, index) => (
                                <div
                                    key={`${song.id}-${index}`}
                                    draggable
                                    onDragStart={(e) => {
                                        e.dataTransfer.setData('text/plain', index)
                                        e.dataTransfer.effectAllowed = 'move'
                                    }}
                                    onDragOver={(e) => {
                                        e.preventDefault()
                                        e.dataTransfer.dropEffect = 'move'
                                    }}
                                    onDrop={(e) => {
                                        e.preventDefault()
                                        const fromIndex = parseInt(e.dataTransfer.getData('text/plain'))
                                        if (fromIndex !== index) {
                                            useStore.getState().reorderQueue(fromIndex, index)
                                        }
                                    }}
                                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#1ed760]/10 group transition-colors cursor-move border border-transparent hover:border-[#1ed760]/20"
                                >
                                    <div className="w-10 h-10 rounded overflow-hidden flex-shrink-0 relative">
                                        <img
                                            src={song.thumb || 'https://via.placeholder.com/40x40/1a1a24/8b5cf6?text=♪'}
                                            alt={song.title}
                                            className="w-full h-full object-cover pointer-events-none"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                            <List className="w-4 h-4 text-white" />
                                        </div>
                                    </div>
                                    <div className="flex-1 min-w-0 pointer-events-none">
                                        <p className="text-sm font-medium truncate-1 text-white group-hover:text-[#1ed760] transition-colors">{song.title}</p>
                                        <p className="text-xs text-[#b3b3b3] truncate-1">{song.author}</p>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            useStore.getState().removeFromQueue(index);
                                        }}
                                        className="text-[#b3b3b3] hover:text-white p-2 hover:bg-white/10 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
