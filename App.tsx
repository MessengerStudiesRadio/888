

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { INITIAL_SONG_CATALOG, INITIAL_PODCAST_CATALOG } from './constants';
import type { Song, Playlist as PlaylistType, User, Podcast, PodcastPlaylist as PodcastPlaylistType } from './types';
import MusicLibrary from './components/MusicLibrary';
import Playlist from './components/Playlist';
import PodcastLibrary from './components/PodcastLibrary';
import PodcastPlaylist from './components/PodcastPlaylist';
import PlayerControls from './components/PlayerControls';
import QueueList from './components/QueueList';
import Signup from './pages/Signup';
import Login from './pages/Login';
import AwaitingVerification from './pages/AwaitingVerification';
import Admin from './pages/Admin';
import Settings from './pages/Settings';
import UserSettings from './pages/UserSettings';
import DetailPage from './pages/DetailPage';
import Bible from './pages/Bible';
import LogoutIcon from './components/icons/LogoutIcon';
import AdminIcon from './components/icons/AdminIcon';
import PaintBrushIcon from './components/icons/PaintBrushIcon';
import HeartIcon from './components/icons/HeartIcon';
import XIcon from './components/icons/XIcon';
import GearIcon from './components/icons/GearIcon';
import BookOpenIcon from './components/icons/BookOpenIcon';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import LogoIcon from './components/icons/LogoIcon';
import { hashPassword } from './utils/crypto';
import RssIcon from './components/icons/RssIcon';
import PlayIcon from './components/icons/PlayIcon';
import { GoogleGenAI, Type } from "@google/genai";
import SpinnerIcon from './components/icons/SpinnerIcon';
import SearchIcon from './components/icons/SearchIcon';
import PlusIcon from './components/icons/PlusIcon';

// Constants for localStorage keys
const USERS_STORAGE_KEY = 'msr_users';
const PLAYLISTS_STORAGE_KEY = 'msr_playlists';
const PODCAST_PLAYLISTS_STORAGE_KEY = 'msr_podcast_playlists';

const shuffleArray = <T,>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

const AppContent: React.FC = () => {
  // --- AUTH & VIEW STATE ---
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authView, setAuthView] = useState<'signup' | 'login' | 'awaiting-verification'>('login');
  const [userAwaitingVerification, setUserAwaitingVerification] = useState<string | null>(null);
  const [view, setView] = useState<'player' | 'admin' | 'settings'>('player');
  const [activeMediaView, setActiveMediaView] = useState<'music' | 'podcasts' | 'bible'>('music');
  const [detailItem, setDetailItem] = useState<Song | Podcast | null>(null);
  const { theme } = useTheme();
  const [isQueueVisible, setIsQueueVisible] = useState(false);
  const [isUserSettingsOpen, setIsUserSettingsOpen] = useState(false);


  // --- MUSIC STATE ---
  const [songCatalog, setSongCatalog] = useState<Song[]>(INITIAL_SONG_CATALOG);
  const [allUserPlaylists, setAllUserPlaylists] = useState<Record<string, PlaylistType[]>>({});
  const [playlists, setPlaylists] = useState<PlaylistType[]>([]);
  const [currentQueue, setCurrentQueue] = useState<Song[]>([]);
  const [unshuffledQueue, setUnshuffledQueue] = useState<Song[]>([]);
  const [currentSongIndex, setCurrentSongIndex] = useState<number | null>(null);
  const [songToAdd, setSongToAdd] = useState<Song | null>(null);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  // --- PODCAST STATE ---
  const [podcastCatalog, setPodcastCatalog] = useState<Podcast[]>(INITIAL_PODCAST_CATALOG);
  const [allUserPodcastPlaylists, setAllUserPodcastPlaylists] = useState<Record<string, PodcastPlaylistType[]>>({});
  const [podcastPlaylists, setPodcastPlaylists] = useState<PodcastPlaylistType[]>([]);
  const [currentPodcastQueue, setCurrentPodcastQueue] = useState<Podcast[]>([]);
  const [unshuffledPodcastQueue, setUnshuffledPodcastQueue] = useState<Podcast[]>([]);
  const [currentPodcastIndex, setCurrentPodcastIndex] = useState<number | null>(null);
  const [podcastToAdd, setPodcastToAdd] = useState<Podcast | null>(null);
  const [newPodcastPlaylistName, setNewPodcastPlaylistName] = useState('');
  
  // --- AI SUGGESTION STATE ---
  const [isSuggestionModalOpen, setIsSuggestionModalOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<{ songTitle: string, artist: string }[] | null>(null);
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [suggestionError, setSuggestionError] = useState<string | null>(null);

  // --- SEARCH STATE ---
  const [searchQuery, setSearchQuery] = useState('');


  // --- SHARED PLAYER STATE ---
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'none' | 'one' | 'all'>('none');
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentSong = currentSongIndex !== null ? currentQueue[currentSongIndex] : null;
  const currentPodcast = currentPodcastIndex !== null ? currentPodcastQueue[currentPodcastIndex] : null;
  const currentItem = currentSong || currentPodcast;

  // --- DATA PERSISTENCE ---
  useEffect(() => {
    const initializeApp = async () => {
      // Load users
      const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);
      if (storedUsers) {
        setUsers(JSON.parse(storedUsers));
      } else {
        const adminPasswordHash = await hashPassword('Db@060172');
        const adminUser: User = { email: 'info@messengerstudies.com', password: adminPasswordHash, username: 'Admin', role: 'admin', verified: true };
        setUsers([adminUser]);
      }
      // Load music playlists
      const storedPlaylists = localStorage.getItem(PLAYLISTS_STORAGE_KEY);
      if (storedPlaylists) setAllUserPlaylists(JSON.parse(storedPlaylists));
      
      // Load podcast playlists
      const storedPodcastPlaylists = localStorage.getItem(PODCAST_PLAYLISTS_STORAGE_KEY);
      if (storedPodcastPlaylists) setAllUserPodcastPlaylists(JSON.parse(storedPodcastPlaylists));
    };
    initializeApp();
  }, []);

  useEffect(() => { if (users.length > 0) localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem(PLAYLISTS_STORAGE_KEY, JSON.stringify(allUserPlaylists)); }, [allUserPlaylists]);
  useEffect(() => { localStorage.setItem(PODCAST_PLAYLISTS_STORAGE_KEY, JSON.stringify(allUserPodcastPlaylists)); }, [allUserPodcastPlaylists]);

  useEffect(() => {
    if (currentUser) {
      setPlaylists(allUserPlaylists[currentUser.username] || []);
      setPodcastPlaylists(allUserPodcastPlaylists[currentUser.username] || []);
    } else {
      setPlaylists([]);
      setPodcastPlaylists([]);
    }
  }, [currentUser, allUserPlaylists, allUserPodcastPlaylists]);
  
  const handleNext = useCallback(() => {
    if (currentSongIndex !== null) {
        if (currentSongIndex === currentQueue.length - 1 && repeatMode !== 'all') {
            setIsPlaying(false);
            return;
        }
        const nextIndex = (currentSongIndex + 1) % currentQueue.length;
        setCurrentSongIndex(nextIndex);
        setIsPlaying(true);
    } else if (currentPodcastIndex !== null) {
        if (currentPodcastIndex === currentPodcastQueue.length - 1 && repeatMode !== 'all') {
            setIsPlaying(false);
            return;
        }
        const nextIndex = (currentPodcastIndex + 1) % currentPodcastQueue.length;
        setCurrentPodcastIndex(nextIndex);
        setIsPlaying(true);
    }
  }, [currentSongIndex, currentQueue, repeatMode, currentPodcastIndex, currentPodcastQueue]);


  // --- AUDIO & MEDIA SESSION EFFECT ---
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => {
        if (repeatMode === 'one') {
            audio.currentTime = 0;
            audio.play();
        } else {
            handleNext();
        }
    };
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentItem, handleNext, repeatMode]);

    useEffect(() => {
        const audio = audioRef.current;
        if (audio && currentItem) {
            const isNewSrc = audio.src !== currentItem.audioUrl;
            if (isNewSrc) {
                audio.src = currentItem.audioUrl;
                audio.load();
            }
            if (isPlaying) {
                audio.play().catch(e => {
                    console.error("Error playing audio:", e);
                    setIsPlaying(false);
                });
            } else {
                audio.pause();
                if (isNewSrc) audio.currentTime = 0;
            }
        } else if (audio && !currentItem) {
            audio.pause();
            audio.src = '';
        }
    }, [isPlaying, currentItem]);
  
  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume; }, [volume]);

  const handlePlaySong = useCallback((song: Song, queue: Song[]) => {
    const isSameContext = JSON.stringify(queue) === JSON.stringify(unshuffledQueue);
    if (currentSong?.id === song.id && isSameContext) {
        setIsPlaying(prev => !prev);
        return;
    }
    setCurrentPodcastIndex(null);
    setUnshuffledQueue(queue);
    const queueForPlayback = isShuffle ? shuffleArray(queue) : queue;
    const songIndex = queueForPlayback.findIndex(s => s.id === song.id);

    if (songIndex !== -1) {
        setCurrentQueue(queueForPlayback);
        setCurrentSongIndex(songIndex);
        setIsPlaying(true);
    }
  }, [currentSong, isShuffle, unshuffledQueue]);

  const handlePlayPodcast = useCallback((podcast: Podcast, queue: Podcast[]) => {
    const isSameContext = JSON.stringify(queue) === JSON.stringify(unshuffledPodcastQueue);
    if (currentPodcast?.id === podcast.id && isSameContext) {
        setIsPlaying(prev => !prev);
        return;
    }
    setCurrentSongIndex(null);
    setUnshuffledPodcastQueue(queue);
    const queueForPlayback = isShuffle ? shuffleArray(queue) : queue;
    const podcastIndex = queueForPlayback.findIndex(p => p.id === podcast.id);
    if (podcastIndex !== -1) {
        setCurrentPodcastQueue(queueForPlayback);
        setCurrentPodcastIndex(podcastIndex);
        setIsPlaying(true);
    }
  }, [currentPodcast, isShuffle, unshuffledPodcastQueue]);

  const handlePlayPause = useCallback(() => {
    if (currentItem) setIsPlaying(!isPlaying);
  }, [currentItem, isPlaying]);

  const handlePrev = useCallback(() => {
    if (currentSongIndex !== null) {
      const prevIndex = (currentSongIndex - 1 + currentQueue.length) % currentQueue.length;
      setCurrentSongIndex(prevIndex);
      setIsPlaying(true);
    } else if (currentPodcastIndex !== null) {
      const prevIndex = (currentPodcastIndex - 1 + currentPodcastQueue.length) % currentPodcastQueue.length;
      setCurrentPodcastIndex(prevIndex);
      setIsPlaying(true);
    }
  }, [currentSongIndex, currentQueue.length, currentPodcastIndex, currentPodcastQueue.length]);

    const handleToggleShuffle = useCallback(() => {
        const newShuffleState = !isShuffle;
        setIsShuffle(newShuffleState);

        if (currentSongIndex !== null) {
            if (newShuffleState) {
                const currentSong = currentQueue[currentSongIndex];
                const shuffled = shuffleArray(unshuffledQueue.filter(s => s.id !== currentSong.id));
                setCurrentQueue([currentSong, ...shuffled]);
                setCurrentSongIndex(0);
            } else {
                setCurrentQueue(unshuffledQueue);
                setCurrentSongIndex(unshuffledQueue.findIndex(s => s.id === currentSong?.id));
            }
        } else if (currentPodcastIndex !== null) {
             if (newShuffleState) {
                const currentPodcast = currentPodcastQueue[currentPodcastIndex];
                const shuffled = shuffleArray(unshuffledPodcastQueue.filter(p => p.id !== currentPodcast.id));
                setCurrentPodcastQueue([currentPodcast, ...shuffled]);
                setCurrentPodcastIndex(0);
            } else {
                setCurrentPodcastQueue(unshuffledPodcastQueue);
                setCurrentPodcastIndex(unshuffledPodcastQueue.findIndex(p => p.id === currentPodcast?.id));
            }
        }
    }, [isShuffle, currentSongIndex, currentPodcastIndex, currentQueue, currentPodcastQueue, unshuffledQueue, unshuffledPodcastQueue, currentSong, currentPodcast]);

    const handleCycleRepeatMode = useCallback(() => {
        setRepeatMode(prev => {
            if (prev === 'none') return 'all';
            if (prev === 'all') return 'one';
            return 'none';
        });
    }, []);

  useEffect(() => {
    if ('mediaSession' in navigator) {
      if (currentItem) {
        const metadata = new MediaMetadata({
          title: currentItem.title,
          artist: 'artist' in currentItem ? currentItem.artist : currentItem.showName,
          album: 'album' in currentItem ? currentItem.album : "MSR LA'SHIR",
          artwork: [{ src: 'albumArtUrl' in currentItem ? currentItem.albumArtUrl : currentItem.coverArtUrl, sizes: '300x300', type: 'image/jpeg' }]
        });
        navigator.mediaSession.metadata = metadata;
        navigator.mediaSession.setActionHandler('play', handlePlayPause);
        navigator.mediaSession.setActionHandler('pause', handlePlayPause);
        navigator.mediaSession.setActionHandler('previoustrack', handlePrev);
        navigator.mediaSession.setActionHandler('nexttrack', handleNext);
      } else {
        navigator.mediaSession.metadata = null;
      }
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    }
  }, [currentItem, isPlaying, handlePlayPause, handlePrev, handleNext]);

  const handleSeek = useCallback((time: number) => { if (audioRef.current) audioRef.current.currentTime = time; }, []);
  const handleVolumeChange = useCallback((vol: number) => setVolume(vol), []);
  
  // --- MUSIC PLAYLIST HANDLERS ---
  const updateCurrentUserPlaylists = (newPlaylists: PlaylistType[]) => {
    if (!currentUser) return;
    setPlaylists(newPlaylists);
    setAllUserPlaylists(prev => ({...prev, [currentUser.username]: newPlaylists }));
  };
  const handleAddToPlaylist = (playlistId: number, song: Song) => {
    updateCurrentUserPlaylists(playlists.map(p => p.id === playlistId && !p.songs.some(s => s.id === song.id) ? { ...p, songs: [...p.songs, song] } : p));
    setSongToAdd(null);
  }
  const handleRemoveFromPlaylist = (playlistId: number, songId: number) => updateCurrentUserPlaylists(playlists.map(p => p.id === playlistId ? { ...p, songs: p.songs.filter(s => s.id !== songId) } : p));
  const handleCreatePlaylist = (name: string) => updateCurrentUserPlaylists([...playlists, { id: Date.now(), name, songs: [] }]);
  const handleDeletePlaylist = (playlistId: number) => updateCurrentUserPlaylists(playlists.filter(p => p.id !== playlistId));
  const handleCreatePlaylistAndAddSong = (name: string, song: Song) => {
    updateCurrentUserPlaylists([...playlists, { id: Date.now(), name, songs: [song] }]);
    setSongToAdd(null); setNewPlaylistName('');
  };

  // --- PODCAST PLAYLIST HANDLERS ---
  const updateCurrentUserPodcastPlaylists = (newPlaylists: PodcastPlaylistType[]) => {
      if (!currentUser) return;
      setPodcastPlaylists(newPlaylists);
      setAllUserPodcastPlaylists(prev => ({...prev, [currentUser.username]: newPlaylists }));
  };
  const handleAddToPodcastPlaylist = (playlistId: number, podcast: Podcast) => {
    updateCurrentUserPodcastPlaylists(podcastPlaylists.map(p => p.id === playlistId && !p.podcasts.some(s => s.id === podcast.id) ? { ...p, podcasts: [...p.podcasts, podcast] } : p));
    setPodcastToAdd(null);
  }
  const handleRemoveFromPodcastPlaylist = (playlistId: number, podcastId: number) => updateCurrentUserPodcastPlaylists(podcastPlaylists.map(p => p.id === playlistId ? { ...p, podcasts: p.podcasts.filter(s => s.id !== podcastId) } : p));
  const handleCreatePodcastPlaylist = (name: string) => updateCurrentUserPodcastPlaylists([...podcastPlaylists, { id: Date.now(), name, podcasts: [] }]);
  const handleDeletePodcastPlaylist = (playlistId: number) => updateCurrentUserPodcastPlaylists(podcastPlaylists.filter(p => p.id !== playlistId));
  const handleCreatePodcastPlaylistAndAdd = (name: string, podcast: Podcast) => {
    updateCurrentUserPodcastPlaylists([...podcastPlaylists, { id: Date.now(), name, podcasts: [podcast] }]);
    setPodcastToAdd(null); setNewPodcastPlaylistName('');
  };
  
  // --- ADMIN & CATALOG HANDLERS ---
  const handleAddSong = (newSong: Song) => { setSongCatalog(prev => [...prev, newSong]); setView('player'); };
  const handleDeleteSong = (songId: number) => {
    if (currentSong?.id === songId) {
        if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ''; }
        setIsPlaying(false);
        setCurrentSongIndex(null);
        setCurrentQueue([]);
    }
    
    // Also check unshuffled queue if it's different
    const deletedIndexInQueue = currentQueue.findIndex(s => s.id === songId);
    if (deletedIndexInQueue > -1) {
        if (deletedIndexInQueue < (currentSongIndex ?? 0)) setCurrentSongIndex(prev => prev! - 1);
        setCurrentQueue(prev => prev.filter(s => s.id !== songId));
    }
    const deletedIndexInUnshuffled = unshuffledQueue.findIndex(s => s.id === songId);
    if (deletedIndexInUnshuffled > -1) {
        setUnshuffledQueue(prev => prev.filter(s => s.id !== songId));
    }

    setSongCatalog(prev => prev.filter(song => song.id !== songId));
    setAllUserPlaylists(prevAll => {
        const newAllPlaylists = { ...prevAll };
        Object.keys(newAllPlaylists).forEach(userEmail => {
            newAllPlaylists[userEmail] = newAllPlaylists[userEmail].map(playlist => ({
                ...playlist,
                songs: playlist.songs.filter(song => song.id !== songId),
            }));
        });
        return newAllPlaylists;
    });
  };
  const handleAddPodcast = (newPodcast: Podcast) => { setPodcastCatalog(prev => [...prev, newPodcast]); setView('player'); };
  const handleDeletePodcast = (podcastId: number) => {
    if (currentPodcast?.id === podcastId) {
        if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ''; }
        setIsPlaying(false);
        setCurrentPodcastIndex(null);
        setCurrentPodcastQueue([]);
    } else if (currentPodcastIndex !== null) {
        const deletedIndex = currentPodcastQueue.findIndex(p => p.id === podcastId);
        if (deletedIndex > -1) {
            if (deletedIndex < currentPodcastIndex) setCurrentPodcastIndex(prev => prev! - 1);
            setCurrentPodcastQueue(prev => prev.filter(p => p.id !== podcastId));
        }
    }
    setPodcastCatalog(prev => prev.filter(p => p.id !== podcastId));
    setAllUserPodcastPlaylists(prevAll => {
        const newAllPlaylists = { ...prevAll };
        Object.keys(newAllPlaylists).forEach(userEmail => {
            newAllPlaylists[userEmail] = newAllPlaylists[userEmail].map(playlist => ({
                ...playlist,
                podcasts: playlist.podcasts.filter(p => p.id !== podcastId),
            }));
        });
        return newAllPlaylists;
    });
  };
  
  // --- AUTH HANDLERS ---
  const handleSignup = async (newUser: Omit<User, 'role' | 'password' | 'verified'> & { password_plain: string }): Promise<{ success: boolean, message?: string }> => {
    if (users.some(user => user.username.toLowerCase() === newUser.username.toLowerCase())) return { success: false, message: 'An account with this username already exists.' };
    if (users.some(user => user.email.toLowerCase() === newUser.email.toLowerCase())) return { success: false, message: 'An account with this email already exists.' };
    
    const user: User = { 
      username: newUser.username, 
      email: newUser.email, 
      password: await hashPassword(newUser.password_plain), 
      role: 'user', 
      verified: false 
    };
    
    setUsers(prev => [...prev, user]);
    setUserAwaitingVerification(user.username);
    setAuthView('awaiting-verification');
    return { success: true };
  };

  const handleLogin = async (credentials: Pick<User, 'username'> & { password_plain: string }): Promise<{ success: boolean, message?: string }> => {
    const user = users.find(u => u.username.toLowerCase() === credentials.username.toLowerCase());
    if (user && await hashPassword(credentials.password_plain) === user.password) {
      if (!user.verified) {
        setUserAwaitingVerification(user.username);
        setAuthView('awaiting-verification');
        return { success: false, message: 'Your account is not verified. Please check your email.' };
      }
      setCurrentUser(user);
      return { success: true };
    }
    return { success: false, message: 'Invalid username or password.' };
  };

  const handleVerifyEmail = (username: string) => {
    setUsers(prevUsers => {
        const newUsers = prevUsers.map(u => u.username === username ? { ...u, verified: true } : u);
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(newUsers)); // Ensure immediate persistence
        return newUsers;
    });
    setUserAwaitingVerification(null);
    setAuthView('login');
  };

  const handleStop = () => {
    setIsPlaying(false);
    if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        setCurrentTime(0);
        setDuration(0);
    }
    setCurrentSongIndex(null);
    setCurrentPodcastIndex(null);
    setCurrentQueue([]);
    setUnshuffledQueue([]);
    setCurrentPodcastQueue([]);
    setUnshuffledPodcastQueue([]);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsPlaying(false);
    setCurrentSongIndex(null);
    setCurrentPodcastIndex(null);
    setDetailItem(null);
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ''; }
  };

    const handleGetSuggestions = async () => {
        setIsSuggestionModalOpen(true);
        setSuggestionLoading(true);
        setSuggestions(null);
        setSuggestionError(null);

        try {
            const allSongs = playlists.flatMap(p => p.songs);
            if (allSongs.length === 0) {
                setSuggestionError("You need some songs in your playlists first to get suggestions.");
                return;
            }

            const songList = allSongs.map(s => `${s.artist} - ${s.title}`).slice(0, 20).join(', '); // Limit to avoid overly long prompts
            const prompt = `Based on the following songs in my playlist, suggest 5 new songs that I might like. The songs are: ${songList}. You are a music expert. Please provide your response as a JSON array where each object has "songTitle" and "artist" keys.`;

            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                songTitle: { type: Type.STRING },
                                artist: { type: Type.STRING }
                            },
                            required: ["songTitle", "artist"]
                        }
                    }
                }
            });

            const suggestionsJson = JSON.parse(response.text);
            setSuggestions(suggestionsJson);

        } catch (error) {
            console.error("Error getting suggestions:", error);
            setSuggestionError("Sorry, I couldn't get suggestions at this time. Please try again later.");
        } finally {
            setSuggestionLoading(false);
        }
    };

    const handleAddSuggestionToPlaylist = (suggestion: { songTitle: string; artist: string }) => {
        const newSong: Song = {
            id: Date.now() + Math.random(), // A unique ID for this session
            title: suggestion.songTitle,
            artist: suggestion.artist,
            albumArtUrl: `https://picsum.photos/seed/${encodeURIComponent(suggestion.songTitle)}/300/300`, // A generic but consistent placeholder
            audioUrl: '', // This song is not playable as it's just a suggestion
            dateAdded: Date.now(),
            songwriter: 'AI Suggestion', // To indicate its origin
        };
        setIsSuggestionModalOpen(false); // Close suggestion modal
        setSongToAdd(newSong); // Open the "add to playlist" modal with the new song
    };
    
    // --- QUEUE HANDLERS ---
    const handleAddToQueue = (item: Song | Podcast) => {
        const isSong = 'artist' in item;

        if (isSong) {
            if (currentPodcastIndex !== null) { // A podcast is active, switch to song queue
                handleStop();
                setCurrentQueue([item]);
                setUnshuffledQueue([item]);
                setCurrentSongIndex(0);
                setIsPlaying(true);
                return;
            }
            if (currentSongIndex === null) { // No song queue active, start new one
                setCurrentQueue([item]);
                setUnshuffledQueue([item]);
                setCurrentSongIndex(0);
                setIsPlaying(true);
            } else { // Add to existing song queue
                setCurrentQueue(prev => [...prev, item]);
                setUnshuffledQueue(prev => [...prev, item]);
            }
        } else { // It's a podcast
            if (currentSongIndex !== null) { // A song is active, switch to podcast queue
                handleStop();
                setCurrentPodcastQueue([item]);
                setUnshuffledPodcastQueue([item]);
                setCurrentPodcastIndex(0);
                setIsPlaying(true);
                return;
            }
            if (currentPodcastIndex === null) { // No podcast queue active, start new one
                setCurrentPodcastQueue([item]);
                setUnshuffledPodcastQueue([item]);
                setCurrentPodcastIndex(0);
                setIsPlaying(true);
            } else { // Add to existing podcast queue
                setCurrentPodcastQueue(prev => [...prev, item]);
                setUnshuffledPodcastQueue(prev => [...prev, item]);
            }
        }
    };
    
    const handleRemoveFromQueue = (indexToRemove: number) => {
        if (currentSongIndex !== null) {
            if (indexToRemove === currentSongIndex) return; // Prevent removing the currently playing item for simplicity
            const songToRemove = currentQueue[indexToRemove];
            setCurrentQueue(prev => prev.filter((_, i) => i !== indexToRemove));
            setUnshuffledQueue(prev => prev.filter(s => s.id !== songToRemove.id));
            if (indexToRemove < currentSongIndex) setCurrentSongIndex(prev => prev! - 1);
        } else if (currentPodcastIndex !== null) {
            if (indexToRemove === currentPodcastIndex) return;
            const podcastToRemove = currentPodcastQueue[indexToRemove];
            setCurrentPodcastQueue(prev => prev.filter((_, i) => i !== indexToRemove));
            setUnshuffledPodcastQueue(prev => prev.filter(p => p.id !== podcastToRemove.id));
            if (indexToRemove < currentPodcastIndex) setCurrentPodcastIndex(prev => prev! - 1);
        }
    };

    const handlePlayFromQueue = (indexToPlay: number) => {
        if (currentSongIndex !== null) {
            setCurrentSongIndex(indexToPlay);
        } else if (currentPodcastIndex !== null) {
            setCurrentPodcastIndex(indexToPlay);
        }
        setIsPlaying(true);
    };

    const handleClearQueue = () => {
        if (currentSongIndex !== null) {
            const current = currentQueue[currentSongIndex];
            setCurrentQueue([current]);
            setUnshuffledQueue([current]);
            setCurrentSongIndex(0);
        } else if (currentPodcastIndex !== null) {
            const current = currentPodcastQueue[currentPodcastIndex];
            setCurrentPodcastQueue([current]);
            setUnshuffledPodcastQueue([current]);
            setCurrentPodcastIndex(0);
        }
    };


  if (!currentUser) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-gray-100 dark:bg-gray-900 font-sans p-4">
        {authView === 'signup' && <Signup onSignup={handleSignup} onNavigateToLogin={() => setAuthView('login')} />}
        {authView === 'login' && <Login onLogin={handleLogin} onNavigateToSignup={() => setAuthView('signup')} />}
        {authView === 'awaiting-verification' && userAwaitingVerification && (
          <AwaitingVerification 
            username={userAwaitingVerification} 
            onVerify={handleVerifyEmail}
            onNavigateToLogin={() => setAuthView('login')}
          />
        )}
      </div>
    );
  }

  const handleBackToPlayer = () => {
    setView('player');
    setDetailItem(null);
  };
  
  const renderPlayerView = () => {
    if (view === 'admin' && currentUser.role !== 'admin') { setView('player'); return null; }
    switch(view) {
      case 'admin': return <Admin currentSongCatalog={songCatalog} onAddSong={handleAddSong} onDeleteSong={handleDeleteSong} currentPodcastCatalog={podcastCatalog} onAddPodcast={handleAddPodcast} onDeletePodcast={handleDeletePodcast} onBackToPlayer={handleBackToPlayer} />;
      case 'settings': return <Settings onBackToPlayer={handleBackToPlayer} />;
      case 'player': default:
        return (
            <>
                <div className="px-4 lg:px-8 pt-4">
                    <div className="flex space-x-2 border-b border-gray-200 dark:border-gray-700">
                        <button onClick={() => setActiveMediaView('music')} className={`flex items-center space-x-2 py-2 px-4 text-sm font-medium transition-colors ${activeMediaView === 'music' ? 'border-b-2 border-primary-400 text-primary-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}><PlayIcon className="w-5 h-5" /><span>Music</span></button>
                        <button onClick={() => setActiveMediaView('podcasts')} className={`flex items-center space-x-2 py-2 px-4 text-sm font-medium transition-colors ${activeMediaView === 'podcasts' ? 'border-b-2 border-primary-400 text-primary-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}><RssIcon className="w-5 h-5" /><span>Podcasts</span></button>
                         <button onClick={() => setActiveMediaView('bible')} className={`flex items-center space-x-2 py-2 px-4 text-sm font-medium transition-colors ${activeMediaView === 'bible' ? 'border-b-2 border-primary-400 text-primary-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}><BookOpenIcon className="w-5 h-5" /><span>Bible</span></button>
                    </div>
                </div>
                {activeMediaView === 'bible' ? (
                     <main className="flex-grow p-4 lg:p-8 overflow-y-auto" style={{ paddingBottom: currentItem ? '160px' : '0' }}>
                        <Bible />
                    </main>
                ) : (
                    <main className="flex-grow flex flex-col lg:flex-row gap-4 lg:gap-8 p-4 lg:p-8 overflow-y-auto" style={{ paddingBottom: '160px' }}>
                        {activeMediaView === 'music' ? (
                            <>
                                <div className="flex-1 lg:w-1/2"><MusicLibrary songs={songCatalog} onPlay={handlePlaySong} onSelectSongToAdd={setSongToAdd} onViewDetails={setDetailItem} onAddToQueue={handleAddToQueue} currentSongId={currentSong?.id} isPlaying={isPlaying} searchQuery={searchQuery} /></div>
                                <div className="flex-1 lg:w-1/2"><Playlist playlists={playlists} onPlay={handlePlaySong} onRemoveFromPlaylist={handleRemoveFromPlaylist} onCreatePlaylist={handleCreatePlaylist} onDeletePlaylist={handleDeletePlaylist} onViewDetails={setDetailItem} onAddToQueue={handleAddToQueue} currentSongId={currentSong?.id} isPlaying={isPlaying} onGetSuggestions={handleGetSuggestions} searchQuery={searchQuery} /></div>
                            </>
                        ) : (
                            <>
                                <div className="flex-1 lg:w-1/2"><PodcastLibrary podcasts={podcastCatalog} onPlay={handlePlayPodcast} onSelectPodcastToAdd={setPodcastToAdd} onViewDetails={setDetailItem} onAddToQueue={handleAddToQueue} currentPodcastId={currentPodcast?.id} isPlaying={isPlaying} searchQuery={searchQuery} /></div>
                                <div className="flex-1 lg:w-1/2"><PodcastPlaylist playlists={podcastPlaylists} onPlay={handlePlayPodcast} onRemoveFromPlaylist={handleRemoveFromPodcastPlaylist} onCreatePlaylist={handleCreatePodcastPlaylist} onDeletePlaylist={handleDeletePodcastPlaylist} onViewDetails={setDetailItem} onAddToQueue={handleAddToQueue} currentPodcastId={currentPodcast?.id} isPlaying={isPlaying} searchQuery={searchQuery} /></div>
                            </>
                        )}
                    </main>
                )}
            </>
        );
    }
  }

  return (
    <div className="h-full w-full flex flex-col bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
      <header className="relative p-4 bg-white/80 dark:bg-gray-800/50 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 shadow-lg flex items-center justify-between gap-4">
        <a href="https://www.messengerstudies.com" target="_blank" rel="noopener noreferrer" className="flex items-center group flex-shrink-0">
          {theme.customLogoUrl ? (
             <img src={theme.customLogoUrl} alt="MSR LA'SHIR Logo" className="h-20 w-auto object-contain transition-transform group-hover:scale-105" />
          ) : (
            <LogoIcon className="h-20 w-auto transition-transform group-hover:scale-105" />
          )}
          {theme.showLogoText && (
            <span className="hidden sm:inline-block text-xl font-bold ml-4 font-yeseva text-gray-800 dark:text-gray-200">
                {theme.logoText}
            </span>
          )}
        </a>

        {view === 'player' && activeMediaView !== 'bible' && (
            <div className="relative w-full max-w-sm lg:max-w-md xl:max-w-lg">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <SearchIcon className="w-5 h-5 text-gray-400" />
                </span>
                <input
                    type="text"
                    placeholder="Search songs or podcasts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-10 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-full text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
                {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="absolute inset-y-0 right-0 flex items-center pr-3 group" aria-label="Clear search">
                        <XIcon className="w-5 h-5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-200" />
                    </button>
                )}
            </div>
        )}
        
        <div className="flex items-center space-x-2 flex-shrink-0">
            {view === 'player' && currentUser.role === 'admin' && (
                <div className="flex items-center space-x-1">
                    <div className="relative group">
                        <button onClick={() => setView('admin')} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:text-primary-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Admin Page"><AdminIcon className="w-5 h-5" /></button>
                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Admin Panel</span>
                    </div>
                    <div className="relative group">
                        <button onClick={() => setView('settings')} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:text-primary-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Site Settings Page"><PaintBrushIcon className="w-5 h-5" /></button>
                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Site Settings</span>
                    </div>
                </div>
            )}
            <div className="relative group">
                <button onClick={() => setIsUserSettingsOpen(true)} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:text-primary-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="User Settings">
                    <GearIcon className="w-5 h-5" />
                </button>
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Appearance</span>
            </div>
           <div className="relative group">
                <a href="https://www.paypal.com/donate/?hosted_button_id=6SRUNMNB3YLS8" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-100/50 dark:hover:bg-gray-700/50 transition-colors flex flex-col items-center" aria-label="Donate">
                  <HeartIcon className="w-5 h-5" />
                  <span className="text-[10px] font-bold mt-0.5">Donate</span>
                </a>
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Support Us</span>
            </div>
          <div className="relative group">
            <button onClick={handleLogout} className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors p-2 rounded-lg hover:bg-red-100/50 dark:hover:bg-gray-700/50" aria-label="Logout">
                <LogoutIcon className="w-5 h-5" /><span className="text-sm font-medium">Logout</span>
            </button>
            <span className="absolute bottom-full right-0 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Logout</span>
          </div>
        </div>
      </header>
      
      {theme.showDailyScripture && theme.dailyScripture && (
        <div className="p-2 text-center text-sm md:text-base lg:text-lg bg-primary-500/10 dark:bg-gray-900/50 text-primary-500 dark:text-primary-200 border-b border-primary-500/20 dark:border-gray-700 shadow-md">
            <p className="italic whitespace-pre-wrap">{theme.dailyScripture}</p>
        </div>
      )}

      {detailItem ? (
        <DetailPage
          item={detailItem}
          onBack={() => setDetailItem(null)}
          onPlay={item => 'artist' in item ? handlePlaySong(item, [item]) : handlePlayPodcast(item, [item])}
          onAddToPlaylist={item => 'artist' in item ? setSongToAdd(item) : setPodcastToAdd(item)}
          onAddToQueue={handleAddToQueue}
          isPlaying={currentItem?.id === detailItem.id && isPlaying}
        />
      ) : (
         renderPlayerView()
      )}
      
      {/* This audio element is persistent and outside conditional rendering to not interrupt playback */}
      <audio ref={audioRef} />

      {!detailItem && currentItem && (
        <footer className="fixed bottom-0 left-0 right-0 z-10">
            <PlayerControls 
                currentItem={currentItem} 
                isPlaying={isPlaying} 
                onPlayPause={handlePlayPause} 
                onNext={handleNext} 
                onPrev={handlePrev} 
                currentTime={currentTime} 
                duration={duration} 
                onSeek={handleSeek} 
                volume={volume} 
                onVolumeChange={handleVolumeChange}
                isShuffle={isShuffle}
                onToggleShuffle={handleToggleShuffle}
                repeatMode={repeatMode}
                onCycleRepeatMode={handleCycleRepeatMode}
                onStop={handleStop}
                onToggleQueueVisibility={() => setIsQueueVisible(!isQueueVisible)}
            />
        </footer>
      )}

      {/* Add to Playlist Modals */}
      {songToAdd && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700 relative">
            <div className="relative group">
                <button onClick={() => setSongToAdd(null)} className="absolute -top-3 -right-3 p-1 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-100 dark:bg-gray-800 rounded-full" aria-label="Close">
                    <XIcon className="w-5 h-5" />
                </button>
                <span className="absolute bottom-full right-0 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Close</span>
            </div>
            <h3 className="text-lg font-semibold text-primary-400 dark:text-primary-300 mb-4">Add "{songToAdd.title}" to...</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-2">{playlists.map(p => (<button key={p.id} onClick={() => handleAddToPlaylist(p.id, songToAdd)} className="w-full text-left p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">{p.name}</button>))}</div>
            <div className="border-t border-gray-200 dark:border-gray-700 mt-4 pt-4"><form onSubmit={(e) => { e.preventDefault(); if (newPlaylistName.trim()) handleCreatePlaylistAndAddSong(newPlaylistName.trim(), songToAdd); }}><input type="text" value={newPlaylistName} onChange={e => setNewPlaylistName(e.target.value)} placeholder="Or create new playlist..." className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" /><button type="submit" className="w-full mt-2 py-2 bg-primary-500 text-white dark:text-gray-900 font-bold rounded-lg hover:bg-primary-400 transition-colors">Create & Add</button></form></div>
          </div>
        </div>
      )}
      {podcastToAdd && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700 relative">
            <div className="relative group">
                <button onClick={() => setPodcastToAdd(null)} className="absolute -top-3 -right-3 p-1 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-100 dark:bg-gray-800 rounded-full" aria-label="Close">
                    <XIcon className="w-5 h-5" />
                </button>
                 <span className="absolute bottom-full right-0 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Close</span>
            </div>
            <h3 className="text-lg font-semibold text-primary-400 dark:text-primary-300 mb-4">Add "{podcastToAdd.title}" to...</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-2">{podcastPlaylists.map(p => (<button key={p.id} onClick={() => handleAddToPodcastPlaylist(p.id, podcastToAdd)} className="w-full text-left p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">{p.name}</button>))}</div>
            <div className="border-t border-gray-200 dark:border-gray-700 mt-4 pt-4"><form onSubmit={(e) => { e.preventDefault(); if (newPodcastPlaylistName.trim()) handleCreatePodcastPlaylistAndAdd(newPodcastPlaylistName.trim(), podcastToAdd); }}><input type="text" value={newPodcastPlaylistName} onChange={e => setNewPodcastPlaylistName(e.target.value)} placeholder="Or create new playlist..." className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" /><button type="submit" className="w-full mt-2 py-2 bg-primary-500 text-white dark:text-gray-900 font-bold rounded-lg hover:bg-primary-400 transition-colors">Create & Add</button></form></div>
          </div>
        </div>
      )}
      
      {/* AI Suggestions Modal */}
      {isSuggestionModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700 relative">
            <div className="relative group">
                <button onClick={() => setIsSuggestionModalOpen(false)} className="absolute -top-3 -right-3 p-1 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-100 dark:bg-gray-800 rounded-full" aria-label="Close">
                    <XIcon className="w-5 h-5" />
                </button>
                <span className="absolute bottom-full right-0 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Close</span>
            </div>
            <h3 className="text-lg font-semibold text-primary-400 dark:text-primary-300 mb-4">AI Music Suggestions</h3>
            {suggestionLoading && (
                <div className="flex flex-col justify-center items-center h-32">
                    <SpinnerIcon className="w-8 h-8 animate-spin text-primary-400" />
                    <p className="mt-3 text-gray-500 dark:text-gray-400">Asking the AI for suggestions...</p>
                </div>
            )}
            {suggestionError && (
                <p className="text-red-500 dark:text-red-400 text-center py-8">{suggestionError}</p>
            )}
            {suggestions && (
                <ul className="space-y-2 max-h-64 overflow-y-auto pr-2">
                    {suggestions.map((s, i) => (
                        <li key={i} className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-700/50 rounded-lg">
                            <div>
                                <p className="font-semibold text-gray-800 dark:text-gray-100">{s.songTitle}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{s.artist}</p>
                            </div>
                            <div className="relative group">
                                <button 
                                    onClick={() => handleAddSuggestionToPlaylist(s)} 
                                    className="p-2 rounded-full hover:bg-primary-500/20 text-primary-400"
                                    aria-label={`Add ${s.songTitle} to a playlist`}
                                >
                                    <PlusIcon className="w-5 h-5" />
                                </button>
                                <span className="absolute bottom-full right-0 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Add to Playlist</span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
          </div>
        </div>
      )}

      {/* User Settings Modal */}
      {isUserSettingsOpen && (
        <UserSettings onClose={() => setIsUserSettingsOpen(false)} />
      )}

      {/* Playback Queue */}
      <QueueList
        isOpen={isQueueVisible}
        onClose={() => setIsQueueVisible(false)}
        queue={currentSongIndex !== null ? currentQueue : currentPodcastQueue}
        currentItemId={currentItem?.id}
        onPlayFromQueue={handlePlayFromQueue}
        onRemoveFromQueue={handleRemoveFromQueue}
        onClearQueue={handleClearQueue}
        isPlaying={isPlaying}
      />
    </div>
  );
};

const App: React.FC = () => (
  <ThemeProvider>
    <AppContent />
  </ThemeProvider>
);

export default App;