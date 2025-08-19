

import React from 'react';
import BackIcon from '../components/icons/BackIcon';
import { useTheme } from '../context/ThemeContext';
import LogoIcon from '../components/icons/LogoIcon';

interface SettingsProps {
  onBackToPlayer: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onBackToPlayer }) => {
  const { theme, setTheme, updateCustomLogo, removeCustomLogo } = useTheme();

  const handleLogoTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTheme(prevTheme => ({ ...prevTheme, logoText: e.target.value }));
  };
  
  const handleScriptureChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTheme(prevTheme => ({ ...prevTheme, dailyScripture: e.target.value }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          updateCustomLogo(file);
      }
      // Clear the input so the user can re-select the same file if needed.
      e.target.value = '';
  };

  const handleRemoveLogo = () => {
      removeCustomLogo();
  };

  const ToggleSwitch = ({ id, checked, onChange, label }: { id: string; checked: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; label: string }) => (
    <div className="flex items-center justify-between">
      <label htmlFor={id} className="font-medium text-gray-700 dark:text-gray-300 select-none">
        {label}
      </label>
      <label className="relative inline-flex items-center cursor-pointer">
        <input type="checkbox" id={id} className="sr-only peer" checked={checked} onChange={onChange} />
        <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-500 dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-500"></div>
      </label>
    </div>
  );

  return (
    <main className="flex-grow p-8 overflow-y-auto">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center mb-8">
          <button 
            onClick={onBackToPlayer}
            className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-primary-400 transition-colors duration-200 mr-4"
          >
            <BackIcon className="w-6 h-6" />
          </button>
          <h2 className="text-2xl md:text-3xl font-bold text-primary-400">Site Settings</h2>
        </div>

        <div className="space-y-8">
          {/* Header Customization */}
           <div className="bg-white dark:bg-gray-800/50 p-6 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg md:text-xl font-semibold mb-6 text-primary-400 dark:text-primary-300">Header Customization</h3>
            <div className="space-y-6">
              <ToggleSwitch id="showLogoTextToggle" checked={theme.showLogoText} onChange={e => setTheme(prev => ({ ...prev, showLogoText: e.target.checked }))} label="Show Logo Text" />
              <div>
                <label htmlFor="logoText" className={`block text-sm font-medium mb-1 transition-opacity ${!theme.showLogoText ? 'opacity-50' : 'text-gray-700 dark:text-gray-300'}`}>Logo Text</label>
                <input id="logoText" type="text" value={theme.logoText} onChange={handleLogoTextChange} disabled={!theme.showLogoText} className={`w-full px-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-opacity ${!theme.showLogoText ? 'opacity-50 cursor-not-allowed' : ''}`} />
              </div>
              <hr className="border-gray-200 dark:border-gray-700" />
              <ToggleSwitch id="showScriptureToggle" checked={theme.showDailyScripture} onChange={e => setTheme(prev => ({ ...prev, showDailyScripture: e.target.checked }))} label="Show Daily Scripture" />
              <div>
                <label htmlFor="dailyScripture" className={`block text-sm font-medium mb-1 transition-opacity ${!theme.showDailyScripture ? 'opacity-50' : 'text-gray-700 dark:text-gray-300'}`}>Daily Scripture</label>
                <textarea id="dailyScripture" rows={4} value={theme.dailyScripture} onChange={handleScriptureChange} disabled={!theme.showDailyScripture} className={`w-full px-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-opacity ${!theme.showDailyScripture ? 'opacity-50 cursor-not-allowed' : ''}`} />
              </div>
            </div>
          </div>
          
           {/* Appearance Settings */}
          <div className="bg-white dark:bg-gray-800/50 p-6 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg md:text-xl font-semibold mb-6 text-primary-400 dark:text-primary-300">Appearance Settings</h3>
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

          {/* Custom Logo Settings */}
          <div className="bg-white dark:bg-gray-800/50 p-6 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg md:text-xl font-semibold mb-4 text-primary-400 dark:text-primary-300">Custom Logo</h3>
            <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current Logo:</p>
                {theme.customLogoUrl ? (
                    <img src={theme.customLogoUrl} alt="Custom Logo" className="h-20 w-auto object-contain bg-gray-100 dark:bg-gray-900/50 p-2 rounded-lg" />
                ) : (
                    <LogoIcon className="h-20 w-auto" />
                )}
            </div>
            <div className="flex items-center gap-4">
                <label htmlFor="logo-upload" className="cursor-pointer px-4 py-2 bg-primary-500 text-white dark:text-gray-900 font-bold rounded-lg hover:bg-primary-400 transition-colors">
                    Upload Logo
                </label>
                <input id="logo-upload" type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                {theme.customLogoUrl && (
                    <button onClick={handleRemoveLogo} className="px-4 py-2 bg-red-500 text-white font-bold rounded-lg hover:bg-red-400 transition-colors">
                        Remove Logo
                    </button>
                )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">Upload an image to replace the default logo. Max size: 5MB.</p>
          </div>
        </div>
      </div>
      <footer className="text-center pt-8">
        <p className="text-xs text-gray-500">&copy; Messenger Studies 2025</p>
      </footer>
    </main>
  );
};

export default Settings;
