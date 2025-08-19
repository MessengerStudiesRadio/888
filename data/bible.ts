
export const BOOKS: string[] = [
    'Genesis',
    'Exodus',
    'Psalms'
];

export const loadBook = async (bookName: string): Promise<string[][]> => {
  const lowerCaseBookName = bookName.toLowerCase();
  try {
    switch (lowerCaseBookName) {
      case 'genesis':
        return (await import('./bible/genesis')).genesis;
      case 'exodus':
        return (await import('./bible/exodus')).exodus;
      case 'psalms':
        return (await import('./bible/psalms')).psalms;
      default:
        console.error(`Book "${bookName}" not found.`);
        return [];
    }
  } catch (error) {
    console.error(`Failed to dynamically import book: ${bookName}`, error);
    return [];
  }
};
