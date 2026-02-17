import { useStore } from '../store'
import { Minimize2, Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Volume2, VolumeX, List, MoreHorizontal, Mic2, Tv, Maximize2 } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function FullScreenPlayer() {
    const {
        currentSong,
        isPlaying,
        toggleFullScreen,
        volume,
        setVolume,
        nextSong,
        previousSong,
        playSong,
        pauseSong,
        currentTime,
        duration,
        setCurrentTime
    } = useStore()

    // Determine background color based on song (mocking adaptive color for now)
    // In a real implementation, we'd use a library like 'colorthief' to extract color from album art
    const [bgColor, setBgColor] = useState('#535353')
    const { toggleLike, likedSongs } = useStore() // Add toggleLike
    const isLiked = likedSongs.some(s => s.id === currentSong?.id)

    useEffect(() => {
        // Random dark muted color for vibe match
        const colors = ['#5b4e3e', '#3e5b52', '#3e4a5b', '#5b3e4a', '#4a3e5b', '#5b543e']
        const randomColor = colors[Math.floor(Math.random() * colors.length)]
        setBgColor(randomColor)
    }, [currentSong?.id])

    if (!currentSong) return null

    const formatTime = (seconds) => {
        if (!seconds || isNaN(seconds)) return '0:00'
        const mins = Math.floor(seconds / 60)
        const secs = Math.floor(seconds % 60)
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0

    const handleSeek = (e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const percent = (e.clientX - rect.left) / rect.width
        const newTime = percent * duration
        useStore.setState({ currentTime: newTime })
        const audio = document.querySelector('audio')
        if (audio) audio.currentTime = newTime
    }

    const handleVolumeChange = (e) => {
        setVolume(parseInt(e.target.value))
    }

    return (
        <div
            className="fixed inset-0 z-[100] flex flex-col animate-fadeIn"
            style={{
                background: `linear-gradient(to bottom, ${bgColor}, #121212)`,
            }}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-6 md:p-8">
                <div className="flex items-center gap-2 opacity-70">
                    <div className="w-2 h-2 rounded-full bg-white"></div>
                    <span className="font-bold text-sm tracking-widest uppercase">Now Playing</span>
                </div>
                <button
                    onClick={() => toggleFullScreen(false)}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                    title="Minimize"
                >
                    <Minimize2 className="w-8 h-8 text-white" />
                </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 px-8 pb-12 overflow-y-auto">
                {/* Album Art */}
                <div className="w-full max-w-md aspect-square shadow-2xl rounded-lg overflow-hidden relative group">
                    <img
                        src={currentSong.thumb?.replace('w120-h120', 'w800-h800') || currentSong.thumb}
                        alt={currentSong.title}
                        className="w-full h-full object-cover"
                    />
                </div>

                {/* Controls Section */}
                <div className="w-full max-w-md flex flex-col justify-end space-y-8">
                    {/* Song Info */}
                    <div className="flex items-end justify-between">
                        <div>
                            <h1 className="text-3xl md:text-5xl font-bold text-white mb-2 leading-tight">
                                {currentSong.title}
                            </h1>
                            <p className="text-lg text-gray-300 font-medium">
                                {currentSong.author}
                            </p>
                        </div>
                        <button
                            onClick={() => toggleLike(currentSong)}
                            className="p-2 hover:bg-white/10 rounded-full transition-colors"
                        >
                            <div className={`w-8 h-8 flex items-center justify-center`}>
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill={isLiked ? "#1ed760" : "none"}
                                    stroke={isLiked ? "#1ed760" : "white"}
                                    strokeWidth="2"
                                    className="w-8 h-8 transition-colors"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                                </svg>
                            </div>
                        </button>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                        <div
                            onClick={handleSeek}
                            className="group relative h-1.5 w-full bg-white/20 rounded-full cursor-pointer"
                        >
                            <div className="absolute inset-0 rounded-full hover:bg-white/30 transition-colors" />
                            <div
                                className="absolute h-full bg-[#1ed760] rounded-full pointer-events-none"
                                style={{ width: `${progress}%` }}
                            >
                                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                        </div>
                        <div className="flex justify-between text-xs font-medium text-gray-400">
                            <span>{formatTime(currentTime)}</span>
                            <span>{formatTime(duration)}</span>
                        </div>
                    </div>

                    {/* Playback Buttons */}
                    <div className="flex items-center justify-center gap-8">
                        <button onClick={previousSong} className="hover:scale-110 transition-transform">
                            <SkipBack className="w-10 h-10 fill-white text-white" />
                        </button>
                        <button
                            onClick={isPlaying ? pauseSong : playSong}
                            className="w-20 h-20 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform shadow-lg"
                        >
                            {isPlaying ? (
                                <Pause className="w-10 h-10 fill-black" />
                            ) : (
                                <Play className="w-10 h-10 fill-black ml-1" />
                            )}
                        </button>
                        <button onClick={nextSong} className="hover:scale-110 transition-transform">
                            <SkipForward className="w-10 h-10 fill-white text-white" />
                        </button>
                    </div>

                    {/* Volume Control */}
                    <div className="flex items-center gap-4 pt-4 justify-center">
                        <button onClick={() => setVolume(volume > 0 ? 0 : 50)}>
                            {volume === 0 ? <VolumeX className="w-6 h-6 text-gray-400" /> : <Volume2 className="w-6 h-6 text-gray-400" />}
                        </button>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={volume}
                            onChange={handleVolumeChange}
                            className="w-1/2 h-1.5 bg-gray-600 rounded-full appearance-none cursor-pointer"
                            style={{
                                background: `linear-gradient(to right, #1ed760 0%, #1ed760 ${volume}%, rgb(75, 85, 99) ${volume}%, rgb(75, 85, 99) 100%)`
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
