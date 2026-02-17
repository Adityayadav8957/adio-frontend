import { Library, Plus, ArrowRight, Trash2 } from 'lucide-react'
import { useStore } from '../store'
import { useNavigate } from 'react-router-dom'

export default function Sidebar() {
    const playlists = useStore(state => state.playlists)
    const createPlaylist = useStore(state => state.createPlaylist)
    const deletePlaylist = useStore(state => state.deletePlaylist)
    const navigate = useNavigate()

    const handleCreatePlaylist = async () => {
        // Create with empty name to trigger backend auto-naming
        const newPlaylist = await createPlaylist("");
        if (newPlaylist && newPlaylist.id) {
            navigate(`/playlist/${newPlaylist.id}`);
        }
    }

    return (
        <aside className="hidden md:flex flex-col bg-[#121212] rounded-lg w-full h-full overflow-hidden">
            {/* Library Header */}
            <div className="px-4 py-3 shadow-md z-10">
                <div className="flex items-center justify-between text-[#b3b3b3] hover:text-white transition-colors cursor-pointer group">
                    <div className="flex items-center gap-3">
                        <Library className="w-6 h-6" />
                        <span className="font-bold text-base">Your Library</span>
                    </div>
                    <div className="flex items-center gap-1 opacity-100 transition-opacity">
                        <button
                            onClick={handleCreatePlaylist}
                            className="p-1 hover:bg-[#1f1f1f] rounded-full transition-colors"
                            title="Create playlist"
                        >
                            <Plus className="w-5 h-5" />
                        </button>
                        <button className="p-1 hover:bg-[#1f1f1f] rounded-full transition-colors" title="Show more">
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Filter Pills */}
                <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar">
                    <button className="px-3 py-1 bg-[#232323] hover:bg-[#2a2a2a] rounded-full text-sm font-medium whitespace-nowrap transition-colors">
                        Playlists
                    </button>
                    {/* <button className="px-3 py-1 bg-[#232323] hover:bg-[#2a2a2a] rounded-full text-sm font-medium whitespace-nowrap transition-colors">
                        Artists
                    </button>
                    <button className="px-3 py-1 bg-[#232323] hover:bg-[#2a2a2a] rounded-full text-sm font-medium whitespace-nowrap transition-colors">
                        Albums
                    </button> */}
                </div>
            </div>

            {/* Library Content */}
            <div className="flex-1 overflow-y-auto px-2 py-2 space-y-2 custom-scrollbar">
                {/* Playlists List */}
                {playlists && playlists.length > 0 ? (
                    <div className="space-y-1">
                        {/* Search in Library (Optional, visual only for now) */}
                        {/* <div className="px-2 mb-2">
                             <Search className="w-4 h-4 text-[#b3b3b3]" />
                        </div> */}

                        {playlists.map(playlist => (
                            <div
                                key={playlist.id}
                                onClick={() => navigate(`/playlist/${playlist.id}`)}
                                className="flex items-center gap-3 p-2 rounded-md hover:bg-[#1f1f1f] cursor-pointer group transition-colors relative"
                            >
                                <div className="w-12 h-12 bg-[#282828] rounded-md flex items-center justify-center group-hover:bg-[#3e3e3e] transition-colors">
                                    <Library className="w-6 h-6 text-[#b3b3b3] group-hover:text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-white font-medium truncate">{playlist.name}</h4>
                                    <p className="text-sm text-[#b3b3b3] truncate">Playlist • {playlist.owner || 'You'}</p>
                                </div>

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (confirm(`Delete playlist "${playlist.name}"?`)) {
                                            deletePlaylist(playlist.id);
                                        }
                                    }}
                                    className="absolute right-2 p-2 text-[#b3b3b3] hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                    title="Delete Playlist"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    /* Create Playlist CTA (Empty State) */
                    <div className="bg-[#1f1f1f] p-4 rounded-lg space-y-4">
                        <div className="space-y-1">
                            <h3 className="font-bold text-base text-white">Create your first playlist</h3>
                            <p className="text-sm text-white font-medium">It's easy, we'll help you</p>
                        </div>
                        <button
                            onClick={handleCreatePlaylist}
                            className="px-4 py-1.5 bg-white text-black font-bold rounded-full text-sm hover:scale-105 transition-transform"
                        >
                            Create playlist
                        </button>
                    </div>
                )}
            </div>
        </aside>
    )
}
