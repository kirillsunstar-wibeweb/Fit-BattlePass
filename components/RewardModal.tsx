import React from 'react';

interface RewardModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onClose: () => void;
  isSuperReward: boolean;
}

export const RewardModal: React.FC<RewardModalProps> = ({
  isOpen,
  title,
  message,
  onClose,
  isSuperReward,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div 
        className={`w-full max-w-md p-1 rounded-2xl bg-gradient-to-b ${
          isSuperReward ? "from-amber-300 via-yellow-500 to-amber-700" : "from-emerald-300 via-emerald-500 to-teal-700"
        } shadow-[0_0_50px_rgba(255,215,0,0.3)]`}
      >
        <div className="bg-slate-900 rounded-xl p-6 text-center">
          
          <div className="mb-6 flex justify-center">
             {isSuperReward ? (
                <div className="w-24 h-24 bg-amber-500/20 rounded-full flex items-center justify-center animate-bounce">
                  <span className="text-6xl">👑</span>
                </div>
             ) : (
                <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center animate-pulse">
                  <span className="text-5xl">🎁</span>
                </div>
             )}
          </div>

          <h2 className={`text-2xl font-black mb-4 uppercase tracking-wider ${
            isSuperReward ? "text-amber-400" : "text-emerald-400"
          }`}>
            {title}
          </h2>

          <p className="text-slate-300 text-lg leading-relaxed mb-8">
            {message}
          </p>

          <button
            onClick={onClose}
            className={`w-full py-4 rounded-xl font-bold text-lg uppercase tracking-widest transition-transform active:scale-95 ${
              isSuperReward 
                ? "bg-amber-500 hover:bg-amber-400 text-slate-900"
                : "bg-emerald-600 hover:bg-emerald-500 text-white"
            }`}
          >
            Забрать награду
          </button>
        </div>
      </div>
    </div>
  );
};
