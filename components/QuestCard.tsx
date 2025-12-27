import React, { useState } from 'react';
import { ExerciseBase } from '../types';

interface QuestCardProps {
  primary: ExerciseBase;
  alternative: ExerciseBase;
  difficultyMultiplier: number;
  isCompleted: boolean;
  onToggleComplete: () => void;
  index: number;
}

const MUSCLE_MAP: Record<string, string> = {
  'Core': 'Пресс/Кор',
  'Legs': 'Ноги',
  'Arms': 'Руки',
  'Chest': 'Грудь',
  'Cardio': 'Кардио'
};

const MUSCLE_COLORS: Record<string, string> = {
  'Core': 'bg-rose-500/20 text-rose-300 border-rose-500/20',
  'Legs': 'bg-orange-500/20 text-orange-300 border-orange-500/20',
  'Arms': 'bg-blue-500/20 text-blue-300 border-blue-500/20',
  'Chest': 'bg-purple-500/20 text-purple-300 border-purple-500/20',
  'Cardio': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/20'
};

const UNIT_MAP: Record<string, string> = {
  'reps': 'повт',
  'mins': 'мин',
  'km': 'км'
};

export const QuestCard: React.FC<QuestCardProps> = ({
  primary,
  alternative,
  difficultyMultiplier,
  isCompleted,
  onToggleComplete,
  index,
}) => {
  const [useAlternative, setUseAlternative] = useState(false);

  const activeExercise = useAlternative ? alternative : primary;
  const scaledReps = Math.ceil(activeExercise.baseReps * difficultyMultiplier);

  // Styling based on completion
  const cardBg = isCompleted 
    ? "bg-gradient-to-r from-emerald-900/40 to-emerald-900/20 border-emerald-500/20 opacity-75" 
    : "bg-slate-900/80 backdrop-blur-md border-slate-700/60 hover:border-slate-600 shadow-lg";
  
  return (
    <div className={`relative p-5 rounded-3xl border transition-all duration-300 ${cardBg} mb-3 group overflow-hidden`}>
      {/* Background decoration */}
      {!isCompleted && <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>}

      <div className="flex items-start justify-between relative z-10">
        
        {/* Checkbox Section */}
        <div className="flex items-center gap-5 flex-1">
          <button
            onClick={onToggleComplete}
            className={`w-14 h-14 rounded-2xl border-2 flex-shrink-0 flex items-center justify-center transition-all duration-300 shadow-inner ${
              isCompleted 
                ? "bg-emerald-500 border-emerald-500 scale-90" 
                : "border-slate-700 bg-slate-800/80 hover:border-emerald-500/50"
            }`}
          >
            {isCompleted && (
              <svg className="w-8 h-8 text-white drop-shadow-md" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>

          <div className="flex-1 min-w-0 py-1">
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md border border-opacity-30 ${
                MUSCLE_COLORS[activeExercise.muscleGroup] || 'bg-slate-700 text-slate-300'
              }`}>
                {MUSCLE_MAP[activeExercise.muscleGroup]}
              </span>
            </div>
            
            <h3 className={`font-bold text-lg leading-tight truncate mb-1 ${isCompleted ? 'text-slate-500 line-through decoration-slate-600 decoration-2' : 'text-white'}`}>
              {activeExercise.name}
            </h3>
            
            <div className="flex items-baseline gap-1.5">
              <span className={`text-3xl font-black font-mono tracking-tight ${isCompleted ? 'text-slate-600' : 'text-emerald-400 drop-shadow-sm'}`}>
                {scaledReps}
              </span>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">{UNIT_MAP[activeExercise.unit] || activeExercise.unit}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Toggle Logic */}
      {!isCompleted && (
        <div className="mt-4 pt-3 border-t border-white/5 flex justify-end">
          <button
            onClick={() => setUseAlternative(!useAlternative)}
            className="text-xs font-bold text-slate-500 hover:text-white transition-colors flex items-center gap-1.5 uppercase tracking-wide px-2 py-1 rounded hover:bg-white/5"
          >
            {useAlternative ? (
              <>
                <svg className="w-3.5 h-3.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                Вернуть оборудование
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                Нет оборудования?
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};