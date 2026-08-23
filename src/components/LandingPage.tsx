import React from 'react';
import { StickyNote, ArrowRight, Check, Sun, Moon } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const features = [
    'Create beautiful sticky notes with Markdown support',
    'Upload and attach images to your notes',
    'Organize with a dynamic masonry layout',
    'Dark mode support for comfortable viewing',
    'Real-time collaboration features',
    'Secure cloud storage for your notes',
  ];

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/50 rounded-xl">
                <StickyNote className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <span className="font-bold text-lg text-slate-900 dark:text-zinc-100">Sticky Uploader</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? (
                  <Moon className="w-4 h-4" />
                ) : (
                  <Sun className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={() => navigate('/login')}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-colors text-sm shadow-sm"
              >
                Log In
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative overflow-hidden pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/50 rounded-3xl shadow-sm">
                <StickyNote className="w-14 h-14 text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6 text-slate-900 dark:text-white">
              Smarter Sticky Notes for Modern Ideas
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 dark:text-zinc-400 mb-8 max-w-2xl mx-auto leading-relaxed">
              Capture insights, attach images, and organize versioned articles with Markdown in a fast, privacy-first workspace.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/signup')}
                className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold transition-all shadow-md flex items-center justify-center gap-2 text-base transform active:scale-95"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('/home')}
                className="px-8 py-3.5 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 rounded-2xl hover:bg-slate-50 dark:hover:bg-zinc-700 border border-slate-200 dark:border-zinc-700 font-semibold transition-all text-base"
              >
                Browse Community Board
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="p-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mt-0.5">
                  <Check className="w-4 h-4" />
                </div>
                <p className="text-sm font-medium text-slate-800 dark:text-zinc-200 leading-relaxed">{feature}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <StickyNote className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span className="text-sm font-semibold text-slate-800 dark:text-zinc-200">Sticky Uploader</span>
            </div>
            <div className="flex gap-6 text-sm">
              <Link to="/about" className="text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100">About</Link>
              <Link to="/privacy" className="text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100">Privacy</Link>
              <Link to="/terms" className="text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100">Terms</Link>
              <Link to="/contact" className="text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100">Contact</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};