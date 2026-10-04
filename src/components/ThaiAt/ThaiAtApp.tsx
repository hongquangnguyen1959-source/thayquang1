import React from 'react';
import { ThaiAtTab } from '../ThaiAtTab';
import { Compass } from 'lucide-react';

export const ThaiAtApp: React.FC<any> = (props) => {
  return (
    <div className="w-full max-w-full overflow-x-hidden min-w-0 font-sans pb-16">
      {/* Top App Header */}
      <div className="bg-white/95 backdrop-blur-md border border-slate-200 sticky top-0 z-40 shadow-xs w-full rounded-2xl mb-4">
        <div className="max-w-full mx-auto px-3 sm:px-4">
          <div className="flex justify-between items-center h-14 sm:h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-amber-600 rounded-xl flex items-center justify-center shadow-md shadow-amber-600/20 text-white shrink-0">
                <Compass className="w-5 h-5 sm:w-6 sm:h-6 animate-spin-slow" />
              </div>
              <div>
                <h1 className="font-bold text-lg sm:text-xl text-slate-800 font-sans leading-none tracking-tight">Thái Ất Thần Kinh</h1>
                <span className="text-[10px] text-amber-600 font-bold uppercase tracking-widest leading-none block mt-1">Toàn Tập 16 Cung</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Render */}
      <main className="max-w-full mx-auto px-1 sm:px-3 py-2 sm:py-4 w-full min-w-0">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <ThaiAtTab {...props} />
        </div>
      </main>
    </div>
  );
};

export default ThaiAtApp;

