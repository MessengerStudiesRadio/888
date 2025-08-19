
import React from 'react';
import { useTheme } from '../context/ThemeContext';
import XIcon from '../components/icons/XIcon';

interface UserSettingsProps {
  onClose: () => void;
}

const UserSettings: React.FC<UserSettingsProps> = ({ onClose }) => {
  const { theme, setTheme } = useTheme();

  return (
    <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-settings-title"
    >
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md border border-gray-200 dark:border-gray-700 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 id="user-settings-title" className="text-lg font-semibold text-primary-400 dark:text-primary-300">Appearance Settings</h3>
            <div className="relative group">
                <button onClick={onClose} className="p-1 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-100 dark:bg-gray-800 rounded-full" aria-label="Close">
                    <XIcon className="w-5 h-5" />
                </button>
                <span className="absolute bottom-full right-0 mb-2 whitespace-nowrap px-2 py-1 bg-gray-700 text-white text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">Close</span>
            </div>
        </div>
        <div className="p-6">
            <div className="flex items-center justify-between">
                <label htmlFor="themeToggle" className="font-medium text-gray-700 dark:text-gray-300">Theme</label>
                <div className="flex items-center">
                    <span className="text-sm text-gray-500">Light</span>
                    <label className="relative inline-flex items-center cursor-pointer mx-3">
                        <input type="checkbox" id="themeToggle" className="sr-only peer" checked={theme.themeMode === 'dark'} onChange={e => setTheme(prev => ({...prev, themeMode: e.target.checked ? 'dark' : 'light'}))} />
                        <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-500 dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-500"></div>
                    </label>
                    <span className="text-sm text-gray-500">Dark</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default UserSettings;