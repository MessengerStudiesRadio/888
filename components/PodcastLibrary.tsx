
import React from 'react';
import type { Podcast } from '../types';
import PlusIcon from './icons/PlusIcon';
import PlayIcon from './icons/PlayIcon';
import PauseIcon from './icons/PauseIcon';
import VolumeUpIcon from './icons/VolumeUpIcon';
import QueuePlusIcon from './icons/QueuePlusIcon';

interface PodcastLibraryProps {
  podcasts: Podcast[];
  onPlay: (podcast: Podcast, queue: Podcast[]) => void;
  onSelectPodcastToAdd: (podcast: Podcast) => void;
  onViewDetails: (podcast: Podcast) => void;
  onAddToQueue: (podcast: Podcast) => void;
  currentPodcastId?: number;
  isPlaying: boolean;
  searchQuery: string;
}

const SEVEN_DAYS_IN_MS = 7 * 24 * 60 * 60 * 1000;

const PodcastLibrary: React.FC<PodcastLibraryProps> = ({ podcasts, onPlay, onSelectPodcastToAdd, onViewDetails, onAddToQueue, currentPodcastId, isPlaying, searchQuery }) => {
  const now = Date.now();

  const filteredPodcasts = podcasts.filter(podcast => {
    const query = searchQuery.toLowerCase();
    return (
        podcast.title.toLowerCase().includes(query) ||
        podcast.showName.toLowerCase().includes(query) ||
        (podcast.description && podcast.description.toLowerCase().includes(query))
    );
  });

  const newReleases = filteredPodcasts
    .filter(podcast => now - podcast.dateAdded < SEVEN_DAYS_IN_MS)
    .sort((a, b) => b.dateAdded - a.dateAdded);

  return (
    <div className="bg-white dark:bg-gray-800/50 rounded-lg shadow-xl h-full flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg md:text-xl font-semibold text-primary-400 dark:text-primary-300">Podcast Library</h2>
      </div>

      <div className="overflow-y-auto flex-grow">
        {/* New Releases Section */}
        {newReleases.length > 0 && (
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-base md:text-lg font-semibold mb-3 text-gray-700 dark:text-gray-300">New Releases</h3>
            <div className="flex overflow-x-auto space-x-4 pb-4 -mb-4">
              {newReleases.map(podcast => (
                <div key={podcast.id} className="flex-shrink-0 w-32 group relative">
                  <img
                    src={podcast.coverArtUrl}
                    alt={podcast.title}
                    className="w-32 h-32 rounded-lg object-cover shadow-lg cursor-pointer transition-transform duration-300 group-hover:scale-105"
                    onClick={() => onViewDetails(podcast)}
                  />
                  <div className="absolute inset-0 bg-black/50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-3">
                    <button
                      onClick={() => onPlay(podcast, filteredPodcasts)}
                      className="p-2 rounded-full bg-white/20 hover:bg-white/40 text-white"
                      aria-label="Play"
                    >
                      {currentPodcastId === podcast.id && isPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
                    </button>
                    <button
                      onClick={() => onSelectPodcastToAdd(podcast)}
                      className="p-2 rounded-full bg-white/20 hover:bg-white/40 text-white"
                      aria-label="Add to playlist"
                    >
                      <PlusIcon className="w-6 h-6" />
                    </button>
                    <button
                        onClick={() => onAddToQueue(podcast)}
                        className="p-2 rounded-full bg-white/20 hover:bg-white/40 text-white"
                        aria-label="Add to queue"
                    >
                        <QueuePlusIcon className="w-6 h-6" />
                    </button>
                  </div>
                  <div className="mt-2 text-center cursor-pointer" onClick={() => onViewDetails(podcast)}>
                    <p className="font-semibold text-sm truncate text-gray-800 dark:text-gray-100 group-hover:text-primary-400">{podcast.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{podcast.showName}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Episodes Section */}
        <div className="p-4">
            <h3 className="text-base md:text-lg font-semibold mb-3 text-gray-700 dark:text-gray-300">All Episodes</h3>
        </div>

        {filteredPodcasts.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center px-4 pb-4">No podcasts found{searchQuery && ` for "${searchQuery}"`}.</p>
        ) : (
            <ul>
            {filteredPodcasts.map(podcast => {
                const isCurrentlyPlaying = currentPodcastId === podcast.id && isPlaying;
                const isCurrentPodcast = currentPodcastId === podcast.id;
                const isNew = now - podcast.dateAdded < SEVEN_DAYS_IN_MS;

                return (
                <li
                    key={podcast.id}
                    className={`flex items-center p-3 border-b border-gray-200/50 dark:border-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors duration-200 ${isCurrentPodcast ? 'bg-primary-500/10' : ''}`}
                >
                    <img src={podcast.coverArtUrl} alt={podcast.title} className="w-10 h-10 rounded-md mr-4 object-cover flex-shrink-0" />
                    <div onClick={() => onViewDetails(podcast)} className="flex-grow min-w-0 cursor-pointer group">
                    <div className="flex items-center space-x-2">
                        <p className={`font-semibold truncate group-hover:underline text-base ${isCurrentPodcast ? 'text-primary-400' : 'text-gray-800 dark:text-gray-100'}`}>{podcast.title}</p>
                        {isNew && <span className="text-xs font-bold bg-primary-400 text-white px-2 py-0.5 rounded-full">NEW</span>}
                    </div>
                    <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 truncate">{podcast.showName}</p>
                    </div>
                    {isCurrentPodcast && <VolumeUpIcon className="w-5 h-5 text-primary-400 mr-4 animate-pulse" />}
                    <div className="flex items-center space-x-2">
                        <div className="relative group">
                        <button
                            onClick={() => onPlay(podcast, filteredPodcasts)}
                            className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-primary-500 text-gray-700 dark:text-gray-200 hover:text-white transition-all duration-200"
                            aria-label={isCurrentlyPlaying ? 'Pause' : 'Play'}
                        >
                            {isCurrentlyPlaying ? <PauseIcon className="w-5 h-5" /> : <PlayIcon className="w-5 h-5" />}
                        </button>
                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                            {isCurrentlyPlaying ? 'Pause' : 'Play'}
                        </span>
                        </div>
                        <div className="relative group">
                            <button
                                onClick={() => onAddToQueue(podcast)}
                                className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-green-500 text-gray-700 dark:text-gray-200 hover:text-white transition-all duration-200"
                                aria-label="Add to queue"
                            >
                                <QueuePlusIcon className="w-5 h-5" />
                            </button>
                            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                                Add to Queue
                            </span>
                        </div>
                        <div className="relative group">
                        <button
                            onClick={() => onSelectPodcastToAdd(podcast)}
                            className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-blue-500 text-gray-700 dark:text-gray-200 hover:text-white transition-all duration-200"
                            aria-label="Add to playlist"
                        >
                            <PlusIcon className="w-5 h-5" />
                        </button>
                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                            Add to playlist
                        </span>
                        </div>
                    </div>
                </li>
                );
            })}
            </ul>
        )}
      </div>
    </div>
  );
};

export default PodcastLibrary;
