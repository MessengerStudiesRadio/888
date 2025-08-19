
export interface Song {
  id: number;
  title: string;
  artist: string;
  songwriter?: string;
  album?: string;
  releaseYear?: number;
  lyrics?: string;
  albumArtUrl: string;
  audioUrl: string;
  dateAdded: number; // Unix timestamp
}

export interface Playlist {
  id: number;
  name: string;
  songs: Song[];
}

export interface Podcast {
  id: number;
  title: string;
  showName: string;
  description?: string;
  episodeNumber?: number;
  releaseDate?: string;
  coverArtUrl: string;
  audioUrl: string;
  dateAdded: number; // Unix timestamp
}

export interface PodcastPlaylist {
    id: number;
    name: string;
    podcasts: Podcast[];
}

export interface User {
  email: string;
  password: string;
  username: string;
  role: 'admin' | 'user';
  verified: boolean;
}