import React, { useEffect, useState } from 'react';

export const InstallPrompt = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // 1. Check if user is on iOS
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    
    // 2. Check if app is NOT in standalone mode (meaning it is running in Safari browser)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;

    // Show only on iOS browser (not installed yet)
    if (isIOS && !isStandalone) {
      setShow(true);
    }
  }, []);

  if (!show) return null;

  return (
    <div className="fixed bottom-6 left-4 right-4 z-[60] animate-fade-in pb-safe">
       <div className="bg-slate-900/95 backdrop-blur-xl border border-amber-500/50 p-5 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] relative">
          <button 
            onClick={() => setShow(false)} 
            className="absolute top-3 right-3 text-slate-400 p-2 hover:text-white"
          >
            ✕
          </button>
          
          <div className="flex items-start gap-4">
             <div className="text-3xl bg-amber-500/10 p-2 rounded-xl">📲</div>
             <div>
               <p className="text-white font-black mb-2 text-lg">Установи как приложение</p>
               <ol className="text-sm text-slate-300 space-y-2.5">
                 <li className="flex items-center gap-2">
                   <span className="bg-slate-800 w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold">1</span>
                   Нажми кнопку <span className="font-bold text-sky-400">Поделиться</span> внизу
                 </li>
                 <li className="flex items-center gap-2">
                   <span className="bg-slate-800 w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold">2</span>
                   Выберите <span className="font-bold text-white bg-slate-700 px-1.5 py-0.5 rounded text-xs">На экран «Домой»</span>
                 </li>
               </ol>
             </div>
          </div>
          
          {/* Arrow pointing down towards Safari toolbar */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-900 border-b border-r border-amber-500/50 rotate-45"></div>
       </div>
    </div>
  );
};