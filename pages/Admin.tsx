import React, { useState } from 'react';
import type { Song, Podcast } from '../types';
import BackIcon from '../components/icons/BackIcon';
import TrashIcon from '../components/icons/TrashIcon';

interface AdminProps {
  currentSongCatalog: Song[];
  onAddSong: (newSong: Song) => void;
  onDeleteSong: (songId: number) => void;
  currentPodcastCatalog: Podcast[];
  onAddPodcast: (newPodcast: Podcast) => void;
  onDeletePodcast: (podcastId: number) => void;
  onBackToPlayer: () => void;
}

const Admin: React.FC<AdminProps> = ({ 
    currentSongCatalog, onAddSong, onDeleteSong, 
    currentPodcastCatalog, onAddPodcast, onDeletePodcast,
    onBackToPlayer 
}) => {
  const [adminView, setAdminView] = useState<'music' | 'podcasts'>('music');

  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [songwriter, setSongwriter] = useState('');
  const [albumArtFile, setAlbumArtFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [albumArtPreview, setAlbumArtPreview] = useState<string | null>(null);
  const [error, setError] = useState('');

  const [showName, setShowName] = useState('');
  const [description, setDescription] = useState('');
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setFile: React.Dispatch<React.SetStateAction<File | null>>, setPreview?: React.Dispatch<React.SetStateAction<string | null>>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFile(file);
      if (setPreview) {
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result as string);
        reader.readAsDataURL(file);
      }
    }
  };

  const resetForm = () => {
    setTitle(''); setArtist(''); setSongwriter(''); setShowName(''); setDescription('');
    setAlbumArtFile(null); setAudioFile(null); setAlbumArtPreview(null); setError('');
  };

  const handleSongSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !artist || !albumArtFile || !audioFile) {
      setError('All fields, including files, are required.');
      return;
    }
    onAddSong({
      id: Date.now(), title, artist, songwriter: songwriter || undefined,
      albumArtUrl: URL.createObjectURL(albumArtFile), audioUrl: URL.createObjectURL(audioFile),
      dateAdded: Date.now(),
    });
    resetForm();
  };

  const handlePodcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !showName || !albumArtFile || !audioFile) {
      setError('All fields, including files, are required.');
      return;
    }
    onAddPodcast({
        id: Date.now(), title, showName, description: description || undefined,
        coverArtUrl: URL.createObjectURL(albumArtFile), audioUrl: URL.createObjectURL(audioFile),
        dateAdded: Date.now(),
    });
    resetForm();
  };

  return (
    <main className="flex-grow p-4 lg:p-8 overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center mb-6">
          <div className="relative group">
            <button onClick={onBackToPlayer} className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-primary-400 transition-colors duration-200 mr-4" aria-label="Back to player">
                <BackIcon className="w-6 h-6" />
            </button>
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Back to Player</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-primary-400">Admin Panel</h2>
        </div>

        <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
            <nav className="flex space-x-4">
                <button onClick={() => setAdminView('music')} className={`py-2 px-4 font-medium transition-colors ${adminView === 'music' ? 'border-b-2 border-primary-400 text-primary-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>Manage Music</button>
                <button onClick={() => setAdminView('podcasts')} className={`py-2 px-4 font-medium transition-colors ${adminView === 'podcasts' ? 'border-b-2 border-primary-400 text-primary-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>Manage Podcasts</button>
            </nav>
        </div>

        {adminView === 'music' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-800/50 p-6 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg md:text-xl font-semibold mb-4 text-primary-400 dark:text-primary-300">Add New Song</h3>
              <form onSubmit={handleSongSubmit} className="space-y-4">
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
                <input type="text" value={artist} onChange={(e) => setArtist(e.target.value)} placeholder="Artist" className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
                <input type="text" value={songwriter} onChange={(e) => setSongwriter(e.target.value)} placeholder="Songwriter (Optional)" className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Album Art</label><input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setAlbumArtFile, setAlbumArtPreview)} className="w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-500/20 file:text-primary-300 hover:file:bg-primary-500/40" /></div>
                {albumArtPreview && <img src={albumArtPreview} alt="Preview" className="mt-2 w-24 h-24 rounded-md object-cover"/>}
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Audio File (MP3)</label><input type="file" accept="audio/mpeg" onChange={(e) => handleFileChange(e, setAudioFile)} className="w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-500/20 file:text-primary-300 hover:file:bg-primary-500/40" /></div>
                {error && <p className="text-red-500 dark:text-red-400 text-sm text-center">{error}</p>}
                <button type="submit" className="w-full py-2 bg-primary-500 text-white dark:text-gray-900 font-bold rounded-lg hover:bg-primary-400 transition-colors shadow-lg">Upload Song</button>
              </form>
            </div>
            <div className="bg-white dark:bg-gray-800/50 rounded-lg shadow-xl h-full flex flex-col border border-gray-200 dark:border-gray-700"><h3 className="text-lg md:text-xl font-semibold p-4 border-b border-gray-200 dark:border-gray-700 text-primary-400 dark:text-primary-300">Current Song Catalog</h3><div className="overflow-y-auto flex-grow"><ul>{currentSongCatalog.map(song => (<li key={song.id} className="flex items-center p-3 border-b border-gray-200/50 dark:border-gray-700/50"><img src={song.albumArtUrl} alt={song.title} className="w-10 h-10 rounded-md mr-4 object-cover" /><div className="flex-grow"><p className="font-semibold text-gray-800 dark:text-gray-100">{song.title}</p><p className="text-sm text-gray-500 dark:text-gray-400">{song.artist}</p></div><div className="relative group"><button onClick={() => onDeleteSong(song.id)} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Delete song"><TrashIcon className="w-5 h-5" /></button><span className="absolute bottom-full right-0 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Delete</span></div></li>))}</ul></div></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-800/50 p-6 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg md:text-xl font-semibold mb-4 text-primary-400 dark:text-primary-300">Add New Podcast Episode</h3>
              <form onSubmit={handlePodcastSubmit} className="space-y-4">
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Episode Title" className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
                <input type="text" value={showName} onChange={(e) => setShowName(e.target.value)} placeholder="Podcast/Show Name" className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
                <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description (Optional)" className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" />
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cover Art</label><input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setAlbumArtFile, setAlbumArtPreview)} className="w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-500/20 file:text-primary-300 hover:file:bg-primary-500/40" /></div>
                {albumArtPreview && <img src={albumArtPreview} alt="Preview" className="mt-2 w-24 h-24 rounded-md object-cover"/>}
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Audio File (MP3)</label><input type="file" accept="audio/mpeg" onChange={(e) => handleFileChange(e, setAudioFile)} className="w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-500/20 file:text-primary-300 hover:file:bg-primary-500/40" /></div>
                {error && <p className="text-red-500 dark:text-red-400 text-sm text-center">{error}</p>}
                <button type="submit" className="w-full py-2 bg-primary-500 text-white dark:text-gray-900 font-bold rounded-lg hover:bg-primary-400 transition-colors shadow-lg">Upload Podcast</button>
              </form>
            </div>
            <div className="bg-white dark:bg-gray-800/50 rounded-lg shadow-xl h-full flex flex-col border border-gray-200 dark:border-gray-700"><h3 className="text-lg md:text-xl font-semibold p-4 border-b border-gray-200 dark:border-gray-700 text-primary-400 dark:text-primary-300">Current Podcast Catalog</h3><div className="overflow-y-auto flex-grow"><ul>{currentPodcastCatalog.map(podcast => (<li key={podcast.id} className="flex items-center p-3 border-b border-gray-200/50 dark:border-gray-700/50"><img src={podcast.coverArtUrl} alt={podcast.title} className="w-10 h-10 rounded-md mr-4 object-cover" /><div className="flex-grow"><p className="font-semibold text-gray-800 dark:text-gray-100">{podcast.title}</p><p className="text-sm text-gray-500 dark:text-gray-400">{podcast.showName}</p></div><div className="relative group"><button onClick={() => onDeletePodcast(podcast.id)} className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Delete podcast"><TrashIcon className="w-5 h-5" /></button><span className="absolute bottom-full right-0 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Delete</span></div></li>))}</ul></div></div>
          </div>
        )}
      </div>
      <footer className="text-center pt-8">
        <p className="text-xs text-gray-500">&copy; Messenger Studies 2025</p>
      </footer>
    </main>
  );
};

export default Admin;