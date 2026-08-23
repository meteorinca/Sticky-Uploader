import React from 'react';
import { Plus } from 'lucide-react';

export const UploadSticky: React.FC = () => {
  return (
    <div className="relative group transform transition-all duration-200 hover:-translate-y-1 cursor-pointer h-[340px]">
      <div className="p-6 rounded-2xl shadow-sm hover:shadow-md backdrop-blur-sm bg-white/60 dark:bg-zinc-900/60 h-full flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-zinc-700 hover:border-indigo-500 dark:hover:border-indigo-400 hover:bg-white/80 dark:hover:bg-zinc-900/80 transition-all">
        <div className="p-3.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 mb-3 transition-colors">
          <Plus className="w-8 h-8" />
        </div>
        <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">
          Create new sticky
        </p>
        <p className="text-xs text-slate-400 dark:text-zinc-500 mt-1">
          Click to add note or image
        </p>
      </div>
    </div>
  );
};