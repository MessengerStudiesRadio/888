import type { Song, Podcast } from './types';

// To demonstrate the "New Releases" feature, some songs are set as new, and others as old.
const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;
const now = Date.now();

export const INITIAL_SONG_CATALOG: Song[] = [
  {
    id: 1,
    title: "Morning Mood",
    artist: "Edvard Grieg",
    songwriter: "Henrik Ibsen",
    album: "Peer Gynt Suite No. 1",
    releaseYear: 1888,
    lyrics: "Instrumental",
    albumArtUrl: "https://picsum.photos/seed/1/300/300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    dateAdded: now - (2 * ONE_DAY_IN_MS), // 2 days ago
  },
  {
    id: 2,
    title: "The Blue Danube",
    artist: "Johann Strauss II",
    songwriter: "Johann Strauss II",
    album: "Greatest Hits",
    releaseYear: 1866,
    lyrics: "Instrumental",
    albumArtUrl: "https://picsum.photos/seed/2/300/300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    dateAdded: now - (1 * ONE_DAY_IN_MS), // 1 day ago
  },
  {
    id: 3,
    title: "Canon in D",
    artist: "Johann Pachelbel",
    songwriter: "Johann Pachelbel",
    album: "Classical Masterpieces",
    releaseYear: 1680,
    lyrics: "Instrumental",
    albumArtUrl: "https://picsum.photos/seed/3/300/300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    dateAdded: now - (10 * ONE_DAY_IN_MS), // 10 days ago
  },
  {
    id: 4,
    title: "Ride of the Valkyries",
    artist: "Richard Wagner",
    songwriter: "Richard Wagner",
    album: "Die Walküre",
    releaseYear: 1870,
    lyrics: "Instrumental",
    albumArtUrl: "https://picsum.photos/seed/4/300/300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    dateAdded: now, // Today
  },
  {
    id: 5,
    title: "Eine kleine Nachtmusik",
    artist: "Wolfgang Amadeus Mozart",
    songwriter: "Wolfgang Amadeus Mozart",
    album: "Serenade No. 13",
    releaseYear: 1787,
    lyrics: "Instrumental",
    albumArtUrl: "https://picsum.photos/seed/5/300/300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    dateAdded: now - (30 * ONE_DAY_IN_MS), // 30 days ago
  },
  {
    id: 6,
    title: "Für Elise",
    artist: "Ludwig van Beethoven",
    songwriter: "Ludwig van Beethoven",
    album: "Beethoven's Best",
    releaseYear: 1810,
    lyrics: "Instrumental",
    albumArtUrl: "https://picsum.photos/seed/6/300/300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
    dateAdded: now - (5 * ONE_DAY_IN_MS), // 5 days ago
  },
  {
    id: 7,
    title: "Symphony No. 5",
    artist: "Ludwig van Beethoven",
    songwriter: "Ludwig van Beethoven",
    album: "The 9 Symphonies",
    releaseYear: 1808,
    lyrics: "Instrumental",
    albumArtUrl: "https://picsum.photos/seed/7/300/300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    dateAdded: now - (14 * ONE_DAY_IN_MS), // 14 days ago
  },
  {
    id: 8,
    title: "William Tell Overture",
    artist: "Gioachino Rossini",
    songwriter: "Friedrich Schiller",
    album: "Famous Overtures",
    releaseYear: 1829,
    lyrics: "Instrumental",
    albumArtUrl: "https://picsum.photos/seed/8/300/300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    dateAdded: now - (90 * ONE_DAY_IN_MS), // 90 days ago
  },
];

export const INITIAL_PODCAST_CATALOG: Podcast[] = [
  {
    id: 101,
    title: "The Future of AI",
    showName: "Tech Forward",
    description: "Exploring the impact of artificial intelligence on society.",
    episodeNumber: 42,
    releaseDate: "2024-05-10",
    coverArtUrl: "https://picsum.photos/seed/101/300/300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    dateAdded: now - (3 * ONE_DAY_IN_MS), // 3 days ago
  },
  {
    id: 102,
    title: "Deep Dive into Ancient Rome",
    showName: "History Uncovered",
    description: "A journey back in time to the Roman Empire.",
    episodeNumber: 15,
    releaseDate: "2024-05-08",
    coverArtUrl: "https://picsum.photos/seed/102/300/300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
    dateAdded: now - (20 * ONE_DAY_IN_MS), // 20 days ago
  },
  {
    id: 103,
    title: "Mastering Mindfulness",
    showName: "The Wellness Guide",
    description: "Techniques for a calmer, more present life.",
    episodeNumber: 8,
    releaseDate: "2024-05-06",
    coverArtUrl: "https://picsum.photos/seed/103/300/300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3",
    dateAdded: now, // Today
  },
  {
    id: 104,
    title: "The Art of Storytelling",
    showName: "Creative Corner",
    description: "How to craft compelling narratives.",
    episodeNumber: 23,
    releaseDate: "2024-05-03",
    coverArtUrl: "https://picsum.photos/seed/104/300/300",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3",
    dateAdded: now - (6 * ONE_DAY_IN_MS), // 6 days ago
  },
];

export const SCRIPTURES: string[] = [
    "For Eloah so loved the world, that he gave his only Son, that whoever believes in him should not perish but have eternal life. - John 3:16",
    "Trust in Yahweh with all your heart, and do not lean on your own understanding. In all your ways acknowledge him, and he will make straight your paths. - Proverbs 3:5-6",
    "For I know the plans I have for you, declares Yahweh, plans for welfare and not for evil, to give you a future and a hope. - Jeremiah 29:11",
    "And we know that for those who love Eloah all things work together for good, for those who are called according to his purpose. - Romans 8:28",
    "But they who wait for Yahweh shall renew their strength; they shall mount up with wings like eagles; they shall run and not be weary; they shall walk and not faint. - Isaiah 40:31",
    "Yahshua said to him, 'I am the way, and the truth, and the life. No one comes to the Father except through me.' - John 14:6",
    "Hear, O Israel: Yahweh our Eloah, Yahweh is one. You shall love Yahweh your Eloah with all your heart and with all your soul and with all your might. - Deuteronomy 6:4-5",
    "Yahweh is my shepherd; I shall not want. - Psalm 23:1",
    "The steadfast love of Yahweh never ceases; his mercies never come to an end; they are new every morning; great is your faithfulness. - Lamentations 3:22-23",
    "Be strong and courageous. Do not be frightened, and do not be dismayed, for Yahweh your Eloah is with you wherever you go. - Joshua 1:9",
    "But the fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faithfulness, gentleness, self-control; against such things there is no law. - Galatians 5:22-23"
];