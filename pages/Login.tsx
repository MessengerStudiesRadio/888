import React, { useState, useEffect, useCallback } from 'react';
import UserIcon from '../components/icons/UserIcon';
import LockIcon from '../components/icons/LockIcon';
import Captcha from '../components/Captcha';
import type { User } from '../types';
import LogoIcon from '../components/icons/LogoIcon';
import { useTheme } from '../context/ThemeContext';

interface LoginProps {
  onLogin: (credentials: Pick<User, 'username'> & { password_plain: string }) => Promise<{ success: boolean, message?: string }>;
  onNavigateToSignup: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onNavigateToSignup }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaText, setCaptchaText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();

  const generateCaptcha = useCallback(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let captcha = '';
    for (let i = 0; i < 6; i++) {
      captcha += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaText(captcha);
  }, []);

  useEffect(() => {
    generateCaptcha();
  }, [generateCaptcha]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!username || !password) {
      setError('Username and password are required.');
      setLoading(false);
      return;
    }
    if (captchaInput.toLowerCase() !== captchaText.toLowerCase()) {
      setError('CAPTCHA does not match. Please try again.');
      generateCaptcha();
      setCaptchaInput('');
      setLoading(false);
      return;
    }

    const result = await onLogin({ username, password_plain: password });
    if (!result.success) {
      setError(result.message || 'An unknown error occurred.');
      generateCaptcha();
      setCaptchaInput('');
    }
    setLoading(false);
  };

  return (
    <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-xl shadow-2xl p-8 border border-gray-200 dark:border-gray-700">
      <a href="https://www.messengerstudies.com" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center mb-8 group">
         {theme.customLogoUrl ? (
            <img src={theme.customLogoUrl} alt="MSR LA'SHIR Logo" className="w-96 h-auto max-h-48 object-contain transition-transform group-hover:scale-105" />
          ) : (
            <LogoIcon className="w-96 h-auto transition-transform group-hover:scale-105" />
          )}
      </a>
      <h2 className="text-2xl md:text-3xl font-bold text-center text-primary-400 mb-2 font-yeseva">Welcome Back to La'Shir</h2>
      <p className="text-center text-gray-500 dark:text-gray-400 mb-8 text-sm md:text-base">Log in to your account</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <UserIcon className="w-5 h-5 text-gray-400" />
          </span>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full pl-10 pr-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            aria-label="Username"
          />
        </div>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <LockIcon className="w-5 h-5 text-gray-400" />
          </span>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-10 pr-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            aria-label="Password"
          />
        </div>
        
        <div className="space-y-2">
            <label className="text-sm text-gray-500 dark:text-gray-400">Please enter the text below to verify you're human.</label>
            <div className="flex flex-col gap-2">
                <Captcha captchaText={captchaText} onRefresh={generateCaptcha} />
                <input
                    type="text"
                    placeholder="Enter CAPTCHA"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    className="w-full pl-3 pr-3 py-2 bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                    aria-label="CAPTCHA Input"
                />
            </div>
        </div>

        {error && <p className="text-red-500 dark:text-red-400 text-sm text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-primary-500 text-white dark:text-gray-900 font-bold rounded-lg hover:bg-primary-400 transition-colors duration-300 shadow-lg mt-2 disabled:bg-gray-500 dark:disabled:bg-gray-600 disabled:cursor-not-allowed"
        >
          {loading ? 'Logging In...' : 'Log In'}
        </button>
      </form>

      <p className="text-center text-gray-500 dark:text-gray-400 mt-6">
        Don't have an account?{' '}
        <button onClick={onNavigateToSignup} className="font-medium text-primary-500 dark:text-primary-400 hover:underline">
          Sign Up
        </button>
      </p>
      <p className="text-center text-xs text-gray-500 mt-8">&copy; Messenger Studies 2025</p>
    </div>
  );
};

export default Login;