import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { SCRIPTURES } from '../constants';

export interface Theme {
  logoText: string;
  dailyScripture: string;
  customLogoUrl: string;
  showDailyScripture: boolean;
  showLogoText: boolean;
  themeMode: 'light' | 'dark';
}

interface ThemeContextType {
  theme: Theme;
  setTheme: React.Dispatch<React.SetStateAction<Theme>>;
  updateCustomLogo: (file: File) => void;
  removeCustomLogo: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const APP_THEME_SETTINGS_KEY = 'app-theme-settings';
const APP_THEME_LOGO_KEY = 'app-theme-logo';
const MAX_LOGO_SIZE_MB = 5;
const MAX_LOGO_SIZE_BYTES = MAX_LOGO_SIZE_MB * 1024 * 1024;

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    const defaultTheme: Theme = { 
        logoText: "MSR LA'SHIR",
        dailyScripture: SCRIPTURES[Math.floor(Math.random() * SCRIPTURES.length)],
        customLogoUrl: "",
        showDailyScripture: true,
        showLogoText: true,
        themeMode: 'dark',
    };

    try {
      const storedSettings = localStorage.getItem(APP_THEME_SETTINGS_KEY);
      const storedLogo = localStorage.getItem(APP_THEME_LOGO_KEY);
      
      const combinedTheme = { ...defaultTheme };
      if (storedSettings) {
        Object.assign(combinedTheme, JSON.parse(storedSettings));
      }
      if (storedLogo) {
        combinedTheme.customLogoUrl = storedLogo;
      }
      
      // Always initialize with a fresh random scripture
      combinedTheme.dailyScripture = SCRIPTURES[Math.floor(Math.random() * SCRIPTURES.length)];

      return combinedTheme;
    } catch (error) {
      console.error('Could not parse stored theme:', error);
    }
    
    return defaultTheme;
  });

  // Effect to handle scripture rotation
  useEffect(() => {
    const scriptureInterval = setInterval(() => {
        setTheme(prevTheme => {
            let newScripture = prevTheme.dailyScripture;
            // Ensure we don't pick the same scripture twice in a row if possible
            if (SCRIPTURES.length > 1) {
                do {
                    const randomIndex = Math.floor(Math.random() * SCRIPTURES.length);
                    newScripture = SCRIPTURES[randomIndex];
                } while (newScripture === prevTheme.dailyScripture);
            }
            return { ...prevTheme, dailyScripture: newScripture };
        });
    }, 30000); // Change scripture every 30 seconds

    return () => clearInterval(scriptureInterval); // Cleanup on unmount
  }, []); // Empty dependency array ensures this runs only once on mount

  // Effect to handle dark/light mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme.themeMode === 'light') {
        root.classList.remove('dark');
    } else {
        root.classList.add('dark');
    }
  }, [theme.themeMode]);

  // Persist all theme settings EXCEPT the logo, which is handled separately.
  // This prevents re-saving the large logo data URL on every minor settings change.
  useEffect(() => {
    try {
      const { customLogoUrl, dailyScripture, ...settingsToSave } = theme;
      localStorage.setItem(APP_THEME_SETTINGS_KEY, JSON.stringify(settingsToSave));
    } catch (error) {
      console.error('Could not save theme settings to storage:', error);
    }
  }, [theme.logoText, theme.showDailyScripture, theme.showLogoText, theme.themeMode]);

  const updateCustomLogo = useCallback((file: File) => {
    if (file.size > MAX_LOGO_SIZE_BYTES) {
        alert(`The selected image is too large (${(file.size / 1024 / 1024).toFixed(2)}MB). Please choose a file smaller than ${MAX_LOGO_SIZE_MB}MB.`);
        return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
        const result = reader.result as string;
        try {
            // Save to storage first, then update state.
            localStorage.setItem(APP_THEME_LOGO_KEY, result);
            setTheme(prev => ({ ...prev, customLogoUrl: result }));
        } catch (e) {
            // This catch is a safeguard if storage is full for other reasons.
            if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
                alert(`Custom logo is too large to save. Please use a smaller image file (under ${MAX_LOGO_SIZE_MB}MB). The logo has been reset.`);
                localStorage.removeItem(APP_THEME_LOGO_KEY);
                setTheme(prev => ({...prev, customLogoUrl: ''}));
            } else {
                console.error('Could not save theme logo to storage:', e);
                alert('An unexpected error occurred while saving the logo.');
            }
        }
    };
    reader.onerror = () => {
        console.error("Error reading file.");
        alert("There was an error reading the selected file.");
    };
    reader.readAsDataURL(file);
  }, []);

  const removeCustomLogo = useCallback(() => {
    // Update storage first, then state.
    localStorage.removeItem(APP_THEME_LOGO_KEY);
    setTheme(prev => ({...prev, customLogoUrl: ''}));
  }, []);
  
  const value = useMemo(() => ({ theme, setTheme, updateCustomLogo, removeCustomLogo }), [theme, updateCustomLogo, removeCustomLogo]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
