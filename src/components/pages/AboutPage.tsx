import React from 'react';
import { Link } from 'react-router-dom';
import { StickyNote, ArrowLeft } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline mb-8 text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <div className="text-center mb-12">
          <div className="inline-flex p-3 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/50 rounded-2xl mb-4">
            <StickyNote className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-3">About Sticky Uploader</h1>
          <p className="text-lg text-slate-600 dark:text-zinc-400">Your digital sticky note solution</p>
        </div>

        <div className="prose prose-lg dark:prose-invert mx-auto">

          <h2>Features</h2>
          <ul>
            <li>Create and customize digital sticky notes</li>
            <li>Organize ideas with our intuitive interface</li>
            <li>Access your notes from anywhere</li>
          </ul>
        </div>
      </div>
    </div>
  );
};