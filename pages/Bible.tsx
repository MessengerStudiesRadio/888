import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { BOOKS, loadBook } from '../data/bible';
import TextSizeIncreaseIcon from '../components/icons/TextSizeIncreaseIcon';
import TextSizeDecreaseIcon from '../components/icons/TextSizeDecreaseIcon';
import SearchIcon from '../components/icons/SearchIcon';
import XIcon from '../components/icons/XIcon';
import BackIcon from '../components/icons/BackIcon';
import SpinnerIcon from '../components/icons/SpinnerIcon';

const BIBLE_FONT_SIZE_KEY = 'msr_bible_font_size';
const MIN_FONT_SIZE = 80;
const MAX_FONT_SIZE = 200;
const FONT_STEP = 10;

type SearchResult = {
  book: string;
  chapter: number;
  verse: number;
  text: string;
};

const Bible: React.FC = () => {
  const [selectedBook, setSelectedBook] = useState<string>(BOOKS[0]);
  const [selectedChapter, setSelectedChapter] = useState<number>(0);
  const [currentBookData, setCurrentBookData] = useState<string[][] | null>(null);
  const [isBookLoading, setIsBookLoading] = useState(true);

  const [fontSize, setFontSize] = useState<number>(() => {
    try {
      const storedSize = localStorage.getItem(BIBLE_FONT_SIZE_KEY);
      return storedSize ? Number(storedSize) : 100; // Default to 100%
    } catch (error) {
      console.error("Could not read font size from localStorage", error);
      return 100;
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [scrollToVerse, setScrollToVerse] = useState<number | null>(null);

  useEffect(() => {
    try {
        localStorage.setItem(BIBLE_FONT_SIZE_KEY, String(fontSize));
    } catch (error) {
        console.error("Could not save font size to localStorage", error);
    }
  }, [fontSize]);

  const fetchBookData = useCallback(async (bookName: string) => {
    setIsBookLoading(true);
    try {
      const data = await loadBook(bookName);
      setCurrentBookData(data);
    } catch (error) {
      console.error(`Failed to load book: ${bookName}`, error);
      setCurrentBookData([]); // Set to empty to avoid errors
    } finally {
      setIsBookLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookData(selectedBook);
  }, [selectedBook, fetchBookData]);
  
  const handleSearch = useCallback(async () => {
    if (searchQuery.trim().length < 3) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    const results: SearchResult[] = [];
    const lowerCaseQuery = searchQuery.toLowerCase();

    try {
        const allBooksData = await Promise.all(BOOKS.map(async (bookName) => ({
            name: bookName,
            chapters: await loadBook(bookName)
        })));

        for (const book of allBooksData) {
            book.chapters.forEach((chapterContent, chapterIndex) => {
                chapterContent.forEach((verseText, verseIndex) => {
                if (verseText.toLowerCase().includes(lowerCaseQuery)) {
                    results.push({
                    book: book.name,
                    chapter: chapterIndex + 1,
                    verse: verseIndex + 1,
                    text: verseText,
                    });
                }
                });
            });
        }
    } catch (error) {
        console.error("Error during search:", error);
    }
    
    setSearchResults(results);
    setIsSearching(false);
  }, [searchQuery]);

  useEffect(() => {
    const handler = setTimeout(() => {
        handleSearch();
    }, 500); // Debounce search
    return () => clearTimeout(handler);
  }, [searchQuery, handleSearch]);

  const chapters = useMemo(() => currentBookData || [], [currentBookData]);
  const chapterContent = useMemo(() => chapters[selectedChapter] || [], [chapters, selectedChapter]);

  // Effect for scrolling to a specific verse
  useEffect(() => {
    if (scrollToVerse && !isBookLoading) {
      // Use a timeout to ensure the DOM has been updated with the new chapter content
      const timer = setTimeout(() => {
        const element = document.getElementById(`verse-${scrollToVerse}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          // Highlight the verse briefly for better UX
          element.classList.add('bg-primary-400/20', 'rounded-md', 'transition-all', 'duration-1000', 'p-1', '-m-1');
          setTimeout(() => {
             element.classList.remove('bg-primary-400/20', 'rounded-md', 'transition-all', 'duration-1000', 'p-1', '-m-1');
          }, 2500);
        }
        setScrollToVerse(null); // Reset after scrolling
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [scrollToVerse, isBookLoading]);

  // Effect for scrolling to top on chapter change
  useEffect(() => {
    if (!isBookLoading) {
        const mainContent = document.querySelector('main.overflow-y-auto');
        if (mainContent) {
            mainContent.scrollTop = 0;
        }
    }
  }, [chapterContent, isBookLoading]);

  const handleBookChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedBook(e.target.value);
    setSelectedChapter(0);
  };

  const handleChapterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedChapter(Number(e.target.value));
  };

  const handleIncreaseFontSize = () => setFontSize(prev => Math.min(prev + FONT_STEP, MAX_FONT_SIZE));
  const handleDecreaseFontSize = () => setFontSize(prev => Math.max(prev - FONT_STEP, MIN_FONT_SIZE));

  const currentBookIndex = BOOKS.indexOf(selectedBook);
  const isFirstChapterOfAll = currentBookIndex === 0 && selectedChapter === 0;
  const isLastChapterOfAll = currentBookIndex === BOOKS.length - 1 && selectedChapter === chapters.length - 1;

  const handlePrevChapter = async () => {
    if (selectedChapter > 0) {
      setSelectedChapter(c => c - 1);
    } else if (currentBookIndex > 0) {
      const prevBook = BOOKS[currentBookIndex - 1];
      setSelectedBook(prevBook);
      const prevBookData = await loadBook(prevBook);
      setSelectedChapter(prevBookData.length - 1);
    }
  };

  const handleNextChapter = () => {
    if (selectedChapter < chapters.length - 1) {
      setSelectedChapter(c => c + 1);
    } else if (currentBookIndex < BOOKS.length - 1) {
      const nextBook = BOOKS[currentBookIndex + 1];
      setSelectedBook(nextBook);
      setSelectedChapter(0);
    }
  };

  const highlightText = (text: string, highlight: string) => {
    if (!highlight.trim()) return <span>{text}</span>;
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
    return (
        <span>
            {parts.map((part, i) =>
                part.toLowerCase() === highlight.toLowerCase() ? (
                    <strong key={i} className="bg-primary-400/30 text-primary-500 dark:text-primary-200 rounded">{part}</strong>
                ) : ( part )
            )}
        </span>
    );
  };

  const handleGoToVerse = (book: string, chapter: number, verse: number) => {
    setSearchQuery(''); 
    setSearchResults([]);
    if (book !== selectedBook) {
        setSelectedBook(book);
    }
    setSelectedChapter(chapter - 1);
    setScrollToVerse(verse); 
  };

  const handleVerseJump = (verse: number) => {
     if (verse > 0) {
        setScrollToVerse(verse);
     }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800/50 rounded-lg shadow-xl p-4 sm:p-6 md:p-8">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-primary-400 mb-4">The MSV Scriptures</h1>
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-end">
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <div className="flex-1 min-w-[120px]">
              <label htmlFor="book-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Book</label>
              <select id="book-select" value={selectedBook} onChange={handleBookChange} className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors">
                {BOOKS.map(book => (<option key={book} value={book}>{book}</option>))}
              </select>
            </div>
            <div className="flex-1 min-w-[120px]">
              <label htmlFor="chapter-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Chapter</label>
              <select id="chapter-select" value={selectedChapter} onChange={handleChapterChange} disabled={isBookLoading} className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors">
                {chapters.map((_, index) => (<option key={index} value={index}>Chapter {index + 1}</option>))}
              </select>
            </div>
            <div className="flex-1 min-w-[120px]">
              <label htmlFor="verse-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Verse</label>
              <select id="verse-select" onChange={(e) => handleVerseJump(Number(e.target.value))} disabled={isBookLoading} className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors" value="">
                <option value="" disabled>Jump to...</option>
                {chapterContent.map((_, index) => (<option key={index} value={index + 1}>{index + 1}</option>))}
              </select>
            </div>
          </div>
          <div className="flex-shrink-0 w-full md:w-auto">
             <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 text-center md:text-left">Text Size</label>
             <div className="flex items-center justify-center space-x-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg p-1">
                <button onClick={handleDecreaseFontSize} disabled={fontSize <= MIN_FONT_SIZE} className="p-1 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed" aria-label="Decrease font size"><TextSizeDecreaseIcon className="w-5 h-5" /></button>
                <span className="w-12 text-center text-sm font-semibold text-gray-700 dark:text-gray-200" aria-live="polite">{fontSize}%</span>
                <button onClick={handleIncreaseFontSize} disabled={fontSize >= MAX_FONT_SIZE} className="p-1 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed" aria-label="Increase font size"><TextSizeIncreaseIcon className="w-5 h-5" /></button>
             </div>
          </div>
        </div>
        <div className="relative mt-6">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <SearchIcon className="w-5 h-5 text-gray-400" />
            </span>
            <input type="text" placeholder="Search the scriptures (3+ characters)..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-10 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-full text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"/>
            {searchQuery && (<button onClick={() => setSearchQuery('')} className="absolute inset-y-0 right-0 flex items-center pr-3 group" aria-label="Clear search"><XIcon className="w-5 h-5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-200" /></button>)}
        </div>
      </header>

      {searchQuery.trim().length > 2 ? (
        <section>
          <h2 className="text-xl md:text-2xl font-semibold border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">
            Search Results {isSearching ? <SpinnerIcon className="w-5 h-5 inline animate-spin ml-2" /> : `(${searchResults.length})`}
          </h2>
          {searchResults.length > 0 ? (
            <ul className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              {searchResults.map((result, index) => (
                <li key={index}>
                  <button onClick={() => handleGoToVerse(result.book, result.chapter, result.verse)} className="w-full text-left p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-400">
                    <p className="font-bold text-primary-500 dark:text-primary-300">{result.book} {result.chapter}:{result.verse}</p>
                    <blockquote className="mt-1 pl-4 border-l-4 border-primary-500/30 text-gray-700 dark:text-gray-300">
                      {highlightText(result.text, searchQuery)}
                    </blockquote>
                  </button>
                </li>
              ))}
            </ul>
          ) : !isSearching && (
            <p className="text-center text-gray-500 dark:text-gray-400 p-8">No results found for "{searchQuery}".</p>
          )}
        </section>
      ) : (
        <>
            {isBookLoading ? (
                <div className="flex justify-center items-center h-64">
                    <SpinnerIcon className="w-8 h-8 animate-spin text-primary-400" />
                </div>
            ) : (
            <>
                <article className="prose prose-lg dark:prose-invert max-w-none text-gray-800 dark:text-gray-200 transition-all duration-300" style={{ fontSize: `${fontSize}%` }}>
                    <h2 className="text-xl md:text-2xl font-semibold border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">
                    {selectedBook} {selectedChapter + 1}
                    </h2>
                    <div>
                    {chapterContent.map((verse, index) => (
                        <p key={index} id={`verse-${index + 1}`} className="mb-2 leading-relaxed scroll-mt-24">
                        <sup className="font-semibold text-primary-500 dark:text-primary-300 mr-1">{index + 1}</sup>
                        {verse}
                        </p>
                    ))}
                    </div>
                </article>
                <nav className="mt-8 flex justify-between items-center border-t border-gray-200 dark:border-gray-700 pt-4">
                    <button onClick={handlePrevChapter} disabled={isFirstChapterOfAll} className="flex items-center space-x-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        <BackIcon className="w-5 h-5" />
                        <span>Previous</span>
                    </button>
                    <button onClick={handleNextChapter} disabled={isLastChapterOfAll} className="flex items-center space-x-2 px-4 py-2 bg-primary-500 text-white dark:text-gray-900 font-bold rounded-lg hover:bg-primary-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        <span>Next</span>
                        <BackIcon className="w-5 h-5 transform rotate-180" />
                    </button>
                </nav>
            </>
            )}
        </>
      )}
      <footer className="text-center pt-8 mt-8 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-500">&copy; Messenger Studies 2025</p>
      </footer>
    </div>
  );
};

export default Bible;
