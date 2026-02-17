import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useStore = create(
    persist(
        (set, get) => ({
            // Auth
            session: null,
            setSession: (session) => {
                set({ session });
                if (session) {
                    // Trigger immediate backend sync
                    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/me`, {
                        headers: { 'Authorization': `Bearer ${session.access_token}` }
                    }).catch(e => console.error("Failed to sync user profile", e));

                    // Fetch playlists
                    get().fetchPlaylists();
                }
            },

            // Global Search State
            searchQuery: '',
            setSearchQuery: (query) => set({ searchQuery: query }),

            // UI State
            isFullScreen: false,
            toggleFullScreen: (value) => set((state) => ({
                isFullScreen: typeof value === 'boolean' ? value : !state.isFullScreen
            })),

            // Player State
            currentSong: null,
            isPlaying: false,
            volume: 50,
            currentTime: 0,
            duration: 0,
            queue: [],

            // Player Controls
            setCurrentSong: async (song, source = 'manual') => {
                let playableSong = song;

                // Spotify ID resolution removed

                set({ currentSong: playableSong, currentTime: 0, isPlaying: true });

                // Log to history
                const session = get().session;
                if (session && playableSong.id) {
                    fetch(`${import.meta.env.VITE_BACKEND_URL}/api/history`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${session.access_token}`
                        },
                        body: JSON.stringify({
                            songId: playableSong.id,
                            title: playableSong.title,
                            artist: playableSong.author,
                            genre: playableSong.genre || 'Unknown', // Genre might need to be passed or inferred
                            album: playableSong.album || '',
                            thumb: playableSong.thumb || '',
                            duration: playableSong.duration
                        })
                    }).catch(e => console.error("Failed to save history", e));
                }

                get().logEvent('play', playableSong.id, { title: playableSong.title, artist: playableSong.author });

                // Fetch similar songs if played from Search
                if (source === 'search') {
                    get().fetchSimilarTracks(playableSong);
                }
            },

            fetchSimilarTracks: async (song) => {
                try {
                    console.log(`Fetching similar tracks for: ${song.title} by ${song.author}`);
                    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/browse/similar?artist=${encodeURIComponent(song.author)}&track=${encodeURIComponent(song.title)}&limit=5`);
                    const data = await response.json();

                    if (data.results && data.results.length > 0) {
                        set(state => ({
                            queue: [...state.queue, ...data.results]
                        }));
                        console.log(`Added ${data.results.length} similar tracks to queue.`);
                    }
                } catch (e) {
                    console.error("Failed to fetch similar tracks:", e);
                }
            },

            logEvent: async (type, songId, metadata) => {
                const session = get().session;
                if (!session || !songId) return;
                try {
                    await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/events`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${session.access_token}`
                        },
                        body: JSON.stringify({ type, songId, metadata })
                    });
                } catch (e) {
                    // Fail silently for analytics
                    console.error("Log Event Error", e);
                }
            },

            playSong: () => set({ isPlaying: true }),

            pauseSong: () => set({ isPlaying: false }),

            setVolume: (volume) => set({ volume }),

            setCurrentTime: (time) => set({ currentTime: time }),

            setDuration: (duration) => set({ duration }),

            addToQueue: (song, options = {}) => set((state) => {
                if (state.queue.some(s => s.id === song.id)) {
                    return { queue: state.queue }
                }
                if (options.top) {
                    return { queue: [song, ...state.queue] }
                }
                return { queue: [...state.queue, song] }
            }),

            removeFromQueue: (index) => set((state) => ({
                queue: state.queue.filter((_, i) => i !== index)
            })),

            reorderQueue: (fromIndex, toIndex) => set((state) => {
                const newQueue = [...state.queue];
                const [movedSong] = newQueue.splice(fromIndex, 1);
                newQueue.splice(toIndex, 0, movedSong);
                return { queue: newQueue };
            }),

            clearQueue: () => set({ queue: [] }),

            nextSong: async () => {
                const state = get()
                if (state.queue.length > 0) {
                    const nextSong = state.queue[0]
                    set({
                        currentSong: nextSong,
                        queue: state.queue.slice(1),
                        currentTime: 0,
                        isPlaying: true
                    })
                } else {
                    // Fetch recommendation if queue is empty
                    await get().fetchRecommendation()
                }
            },

            fetchRecommendation: async () => {
                const state = get()
                if (!state.currentSong) return

                try {
                    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/next/${state.currentSong.id}`)
                    const data = await response.json()

                    if (data && !data.error) {
                        set({
                            currentSong: data,
                            currentTime: 0,
                            isPlaying: true
                        })
                    }
                } catch (error) {
                    console.error('Failed to fetch recommendation:', error)
                }
            },

            previousSong: () => {
                const state = get()
                if (state.currentTime > 3) {
                    // If more than 3 seconds in, restart current song
                    set({ currentTime: 0 })
                }
                // Could implement previous song history here
            },

            // Playlists
            playlists: [],

            fetchPlaylists: async () => {
                const session = get().session;
                if (!session) return;
                try {
                    const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/playlists`, {
                        headers: { 'Authorization': `Bearer ${session.access_token}` }
                    });
                    const data = await res.json();
                    if (Array.isArray(data)) {
                        set({ playlists: data });
                    }
                } catch (e) {
                    console.error("Fetch Playlists Error", e);
                }
            },

            // recommendations: [],
            // fetchRecommendations: async () => {
            //     set({ recommendations: [] });
            // },



            createPlaylist: async (name) => {
                const session = get().session;
                if (!session) {
                    alert("Please login to create playlists");
                    return null;
                }

                try {
                    const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/playlists`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${session.access_token}`
                        },
                        body: JSON.stringify({ name }) // name can be empty string now
                    });

                    const newPlaylist = await res.json();
                    if (newPlaylist && !newPlaylist.error) {
                        set((state) => ({
                            playlists: [newPlaylist, ...state.playlists]
                        }));
                        return newPlaylist;
                    } else {
                        console.error(newPlaylist.error);
                        return null;
                    }
                } catch (e) {
                    console.error("Create Playlist Error", e);
                    return null;
                }
            },

            deletePlaylist: (id) => set((state) => ({
                playlists: state.playlists.filter(p => p.id !== id)
            })),

            addSongToPlaylist: (playlistId, song) => set((state) => ({
                playlists: state.playlists.map(p =>
                    p.id === playlistId
                        ? { ...p, songs: [...(p.songs || []), song] }
                        : p
                )
            })),

            removeSongFromPlaylist: (playlistId, songId) => set((state) => ({
                playlists: state.playlists.map(p =>
                    p.id === playlistId
                        ? { ...p, songs: p.songs.filter(s => s.id !== songId) }
                        : p
                )
            })),

            // Liked Songs
            likedSongs: [],

            toggleLike: (song) => set((state) => {
                const isLiked = state.likedSongs.some(s => s.id === song.id)
                return {
                    likedSongs: isLiked
                        ? state.likedSongs.filter(s => s.id !== song.id)
                        : [...state.likedSongs, song]
                }
            }),

            isLiked: (songId) => {
                return get().likedSongs.some(s => s.id === songId)
            },
        }),
        {
            name: 'lyra-storage',
            partialize: (state) => ({
                volume: state.volume,
                playlists: state.playlists,
                likedSongs: state.likedSongs,
            }),
        }
    )
)
