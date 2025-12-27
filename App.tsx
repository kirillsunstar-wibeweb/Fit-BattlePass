import React, { useState, useEffect } from 'react';
import { EXERCISE_DATABASE, LEVEL_THRESHOLDS, BATTLE_PASS_LEVELS } from './constants';
import { Quest, UserState } from './types';
import { QuestCard } from './components/QuestCard';
import { RewardModal } from './components/RewardModal';
import { InstallPrompt } from './components/InstallPrompt';
import { generateRewardText } from './services/geminiService';

// Initial state creator
const getInitialState = (): UserState => ({
  level: 1,
  xp: 0,
  streak: 0,
  difficultyMultiplier: 1.0,
  lastCompletedDate: null,
  history: [],
  currentWeekPerfectDays: 0,
  daysSinceWeeklyReset: 0,
});

const QUEST_COUNT = 5;
const XP_PER_QUEST = 20;
const XP_BONUS_ALL = 100;

export default function App() {
  const [activeTab, setActiveTab] = useState<'quests' | 'pass'>('quests');
  const [userState, setUserState] = useState<UserState>(getInitialState);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Reward State
  const [rewardState, setRewardState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    isSuper: boolean;
  }>({ isOpen: false, title: '', message: '', isSuper: false });

  const [loadingReward, setLoadingReward] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('fitquest_state_v1');
    if (saved) {
      setUserState(JSON.parse(saved));
    }
    setLoading(false);
  }, []);

  // Initialize Daily Quests based on Date
  useEffect(() => {
    if (loading) return;

    const today = new Date().toLocaleDateString('ru-RU');
    const savedQuestsDate = localStorage.getItem('fitquest_date');
    const savedQuests = localStorage.getItem('fitquest_daily_quests');

    if (savedQuestsDate === today && savedQuests) {
      setQuests(JSON.parse(savedQuests));
    } else {
      // New day, reset quests
      const newQuests: Quest[] = EXERCISE_DATABASE.map((ex, idx) => ({
        id: `q_${today}_${idx}`,
        primary: ex.primary,
        alternative: ex.alternative,
        isCompleted: false
      }));
      setQuests(newQuests);
      localStorage.setItem('fitquest_date', today);
      localStorage.setItem('fitquest_daily_quests', JSON.stringify(newQuests));

      checkStreakBreak(userState);
    }
  }, [loading]);

  // Persist State
  useEffect(() => {
    if (!loading) {
      localStorage.setItem('fitquest_state_v1', JSON.stringify(userState));
    }
  }, [userState, loading]);

  // Persist Quests
  useEffect(() => {
    if (!loading && quests.length > 0) {
      localStorage.setItem('fitquest_daily_quests', JSON.stringify(quests));
    }
  }, [quests, loading]);

  const checkStreakBreak = (current: UserState) => {
    if (!current.lastCompletedDate) return;
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    const yStr = yesterday.toISOString().split('T')[0];
    const tStr = new Date().toISOString().split('T')[0];
    const lStr = current.lastCompletedDate;

    if (lStr && lStr !== tStr && lStr !== yStr) {
       setUserState(prev => ({ ...prev, streak: 0, currentWeekPerfectDays: 0, daysSinceWeeklyReset: 0 }));
    }
  };

  const handleQuestToggle = (index: number) => {
    const newQuests = [...quests];
    const quest = newQuests[index];
    
    quest.isCompleted = !quest.isCompleted;
    setQuests(newQuests);
    
    if (quest.isCompleted) {
       addXP(XP_PER_QUEST);
    } else {
       addXP(-XP_PER_QUEST);
    }
  };

  const addXP = (amount: number) => {
    setUserState(prev => {
      let newXP = prev.xp + amount;
      let newLevel = prev.level;
      
      const nextThreshold = LEVEL_THRESHOLDS[newLevel] || 999999;
      if (newXP >= nextThreshold) {
        newLevel++;
      }
      // Prevent level down if XP removed
      if (amount < 0 && prev.level > 1) {
          const prevThreshold = LEVEL_THRESHOLDS[prev.level - 1];
          if (newXP < prevThreshold) {
              newLevel--;
          }
      }

      return { ...prev, xp: newXP, level: newLevel };
    });
  };

  const handleClaimDay = async () => {
    setLoadingReward(true);
    const completedCount = quests.filter(q => q.isCompleted).length;
    const todayISO = new Date().toISOString().split('T')[0];

    const caloriesBurned = quests.reduce((acc, q) => {
       if(q.isCompleted) {
         return acc + (q.primary.baseReps * userState.difficultyMultiplier * q.primary.caloriesPerUnit);
       }
       return acc;
    }, 0);

    let newStreak = userState.streak;
    let newPerfectDays = userState.currentWeekPerfectDays;
    let newDifficulty = userState.difficultyMultiplier;
    let daysSinceReset = userState.daysSinceWeeklyReset + 1;
    let isSuperReward = false;

    if (completedCount >= 4) {
      newStreak += 1;
    } else {
      newStreak = 0; 
    }

    if (completedCount === 5) {
      newPerfectDays += 1;
    }

    if (daysSinceReset >= 7) {
      if (newPerfectDays >= 7) {
            newDifficulty = parseFloat((newDifficulty * 1.1).toFixed(2));
      }
      isSuperReward = true;
      daysSinceReset = 0; 
      newPerfectDays = 0;
    }

    const rewardText = await generateRewardText(
      Math.round(caloriesBurned), 
      isSuperReward, 
      newStreak
    );

    setUserState(prev => ({
      ...prev,
      streak: newStreak,
      difficultyMultiplier: newDifficulty,
      currentWeekPerfectDays: newPerfectDays,
      daysSinceWeeklyReset: daysSinceReset,
      lastCompletedDate: todayISO,
      xp: prev.xp + (completedCount === 5 ? XP_BONUS_ALL : 0)
    }));

    setRewardState({
      isOpen: true,
      title: rewardText.title,
      message: rewardText.message,
      isSuper: isSuperReward
    });
    
    setLoadingReward(false);
  };

  const completedCount = quests.filter(q => q.isCompleted).length;
  const isEligibleForReward = completedCount >= 4;
  const alreadyClaimedToday = userState.lastCompletedDate === new Date().toISOString().split('T')[0];

  const currentLevelXP = LEVEL_THRESHOLDS[userState.level - 1];
  const nextLevelXP = LEVEL_THRESHOLDS[userState.level];
  const xpProgress = Math.min(100, Math.max(0, ((userState.xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100));

  // Render Functions
  const renderQuests = () => (
    <div className="pb-32 animate-fade-in">
        <div className="mb-6 flex items-end justify-between px-2">
           <div>
            <h2 className="text-2xl font-black text-white italic">Ежедневные задания</h2>
            <p className="text-slate-400 text-sm">Выполняй, чтобы прокачать уровень</p>
           </div>
           <div className="text-right">
             <div className="text-emerald-400 font-mono font-bold text-xl">{completedCount}/{QUEST_COUNT}</div>
           </div>
        </div>

        <div className="space-y-4">
          {quests.map((quest, index) => (
            <QuestCard
              key={quest.id}
              index={index}
              primary={quest.primary}
              alternative={quest.alternative}
              difficultyMultiplier={userState.difficultyMultiplier}
              isCompleted={quest.isCompleted}
              onToggleComplete={() => !alreadyClaimedToday && handleQuestToggle(index)}
            />
          ))}
        </div>

        <div className="mt-8 text-center space-y-4 px-4">
          {alreadyClaimedToday ? (
             <div className="p-6 bg-emerald-900/20 border border-emerald-500/30 rounded-2xl glass-panel">
               <div className="text-4xl mb-2">✅</div>
               <p className="text-emerald-400 font-bold text-lg">День закрыт!</p>
               <p className="text-slate-400">Возвращайся завтра за новыми квестами.</p>
             </div>
          ) : (
             <div className="flex flex-col gap-2">
                 {completedCount === 5 && !isEligibleForReward && (
                     <div className="text-amber-400 font-bold text-sm bg-amber-900/20 p-2 rounded-lg">
                       Максимальный бонус XP доступен!
                     </div>
                 )}
             </div>
          )}
        </div>
    </div>
  );

  const renderBattlePass = () => (
    <div className="pb-40 animate-fade-in px-4">
        <div className="mb-10 text-center pt-4">
            <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-500 italic uppercase tracking-tighter drop-shadow-sm">
              Боевой<br/>Пропуск
            </h2>
            <div className="mt-2 inline-block px-4 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-400 uppercase tracking-widest font-bold">
              Сезон 1: Начало Пути
            </div>
        </div>

        <div className="relative space-y-12">
            {/* Central Line */}
            <div className="absolute left-1/2 top-4 bottom-4 w-1.5 bg-slate-800 -translate-x-1/2 rounded-full"></div>
            
            {/* Progress Line fill */}
            <div 
              className="absolute left-1/2 top-4 w-1.5 bg-gradient-to-b from-emerald-500 via-amber-500 to-slate-800 -translate-x-1/2 rounded-full transition-all duration-1000"
              style={{ height: `${(Math.min(userState.level, BATTLE_PASS_LEVELS.length) / BATTLE_PASS_LEVELS.length) * 100}%` }}
            ></div>

            {BATTLE_PASS_LEVELS.map((tier) => {
                const isUnlocked = userState.level >= tier.level;
                const isNext = userState.level === tier.level - 1;
                const isCurrent = userState.level === tier.level;

                return (
                    <div key={tier.level} className={`relative z-10 ${isUnlocked ? 'opacity-100' : 'opacity-60 grayscale'}`}>
                        {/* Level Badge - Center */}
                        <div className="absolute left-1/2 -top-4 -translate-x-1/2 z-20">
                           <div className={`w-14 h-8 flex items-center justify-center rounded-full border-4 font-black text-xs shadow-xl transition-all ${
                             isUnlocked ? 'bg-amber-500 border-amber-300 text-slate-900 scale-110' : 'bg-slate-800 border-slate-700 text-slate-500'
                           }`}>
                             LVL {tier.level}
                           </div>
                        </div>

                        {/* Card */}
                        <div className={`
                          mx-auto w-full max-w-[320px] p-6 rounded-3xl border-2 flex flex-col items-center text-center gap-3 transition-all duration-500 relative overflow-hidden
                          ${isUnlocked 
                            ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-amber-500/50 shadow-[0_0_30px_rgba(245,158,11,0.15)]' 
                            : 'bg-slate-900 border-slate-800'
                          }
                          ${isCurrent ? 'ring-4 ring-amber-500/30 scale-105' : ''}
                        `}>
                            {/* Card Shine effect if unlocked */}
                            {isUnlocked && <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>}

                            <div className={`text-6xl drop-shadow-2xl mb-2 transition-transform ${isUnlocked ? 'scale-110 animate-bounce-slow' : 'scale-90 opacity-50'}`}>
                                {tier.type === 'title' ? '👑' : tier.type === 'item' ? '🎒' : tier.type === 'consumable' ? '🎫' : '🎨'}
                            </div>
                            
                            <div className="relative z-10">
                                <div className={`text-xs font-bold uppercase tracking-widest mb-1 ${isUnlocked ? 'text-amber-500' : 'text-slate-600'}`}>
                                  Награда
                                </div>
                                <div className={`font-black text-2xl leading-none uppercase ${isUnlocked ? 'text-white' : 'text-slate-500'}`}>
                                  {tier.reward}
                                </div>
                            </div>

                            {isUnlocked && (
                              <div className="mt-2 text-emerald-400 text-xs font-bold uppercase flex items-center gap-1 bg-emerald-900/30 px-3 py-1 rounded-full border border-emerald-500/20">
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" /></svg>
                                Получено
                              </div>
                            )}
                            {!isUnlocked && isNext && (
                               <div className="mt-2 text-amber-400 text-xs font-bold uppercase animate-pulse">
                                 Следующая цель
                               </div>
                            )}
                        </div>
                    </div>
                );
            })}
             <div className="text-center pt-8 text-slate-600 font-medium italic">
                Больше наград в разработке...
            </div>
        </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30">
      <InstallPrompt />
      
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-xl border-b border-white/5 pt-safe pb-4">
        <div className="max-w-md mx-auto px-4 pt-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center text-xl font-black shadow-lg border-2 border-white/10">
                {userState.level}
              </div>
              <div>
                 <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Опыт (XP)</div>
                 <div className="h-2 w-28 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-700" style={{ width: `${xpProgress}%` }}></div>
                 </div>
              </div>
            </div>
            
            <div className="flex flex-col items-end">
               <div className="flex items-center gap-1.5 bg-slate-900/50 px-3 py-1 rounded-xl border border-white/5">
                 <span className="text-amber-500 text-lg animate-pulse">🔥</span>
                 <span className="text-xl font-black text-white leading-none">{userState.streak}</span>
               </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-md mx-auto pt-6 px-2">
        {activeTab === 'quests' ? renderQuests() : renderBattlePass()}
      </main>

      {/* Floating Action Button (Claim) - Only on Quests tab */}
      {activeTab === 'quests' && !alreadyClaimedToday && isEligibleForReward && (
        <div className="fixed bottom-24 left-0 right-0 px-6 flex justify-center z-30 pb-safe">
          <button
            onClick={handleClaimDay}
            disabled={loadingReward}
            className={`
              w-full max-w-sm py-4 rounded-2xl font-black text-xl shadow-[0_10px_40px_rgba(16,185,129,0.4)] tracking-widest uppercase transition-all transform
              ${loadingReward ? 'bg-slate-800 text-slate-400 scale-95 border-slate-700' : 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:scale-105 active:scale-95 border-t border-emerald-400/50'}
            `}
          >
            {loadingReward ? "Открываем..." : "ЗАБРАТЬ НАГРАДУ"}
          </button>
        </div>
      )}

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-950/90 backdrop-blur-xl border-t border-white/10 pb-safe z-40">
        <div className="max-w-md mx-auto flex justify-around items-center h-20">
            <button 
                onClick={() => setActiveTab('quests')}
                className={`flex flex-col items-center gap-1.5 transition-all p-2 rounded-xl active:bg-white/5 ${activeTab === 'quests' ? 'text-emerald-400' : 'text-slate-500'}`}
            >
                <div className={`transition-transform duration-300 ${activeTab === 'quests' ? 'scale-110' : 'scale-100'}`}>
                   <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={activeTab === 'quests' ? 2.5 : 2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                </div>
                <span className={`text-[10px] font-black uppercase tracking-wide ${activeTab === 'quests' ? 'opacity-100' : 'opacity-70'}`}>Квесты</span>
            </button>
            
            <div className="w-px h-8 bg-slate-800/50"></div>

            <button 
                onClick={() => setActiveTab('pass')}
                className={`flex flex-col items-center gap-1.5 transition-all p-2 rounded-xl active:bg-white/5 ${activeTab === 'pass' ? 'text-amber-400' : 'text-slate-500'}`}
            >
                <div className={`transition-transform duration-300 ${activeTab === 'pass' ? 'scale-110' : 'scale-100'}`}>
                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={activeTab === 'pass' ? 2.5 : 2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                <span className={`text-[10px] font-black uppercase tracking-wide ${activeTab === 'pass' ? 'opacity-100' : 'opacity-70'}`}>Пропуск</span>
            </button>
        </div>
      </nav>

      <RewardModal
        isOpen={rewardState.isOpen}
        title={rewardState.title}
        message={rewardState.message}
        isSuperReward={rewardState.isSuper}
        onClose={() => setRewardState(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}