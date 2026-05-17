'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { PlayfulButton } from '../components/ui/PlayfulButton';
import { Mascot } from '../components/Mascot';
import { useGameStore } from '../store/useGameStore';
import { Gamepad2, Award, Sparkles, Flame, CheckCircle, Trophy, Users } from 'lucide-react';
import { sounds } from '../utils/audio';

const AVATARS = ['🦖', '🦄', '🦁', '🦊', '🦉', '🐼', '🐸', '🐙'];

const QUICK_GAMES = [
  { id: 'memory', title: 'Brain Flip', emoji: '🧠', bg: 'bg-sky-400 border-sky-300' },
  { id: 'balloon', title: 'Balloon Pop', emoji: '🎈', bg: 'bg-rose-400 border-rose-300' },
  { id: 'math', title: 'Math Quiz', emoji: '✏️', bg: 'bg-amber-400 border-amber-300' },
  { id: 'runner', title: 'Dino Runner', emoji: '🏃', bg: 'bg-purple-400 border-purple-300' },
  { id: 'phaser', title: 'Star Catcher', emoji: '🛡️', bg: 'bg-emerald-400 border-emerald-300' }
];

export default function Home() {
  const { user, initializeUser, achievements, selectedAvatar, setAvatar } = useGameStore();
  const [childName, setChildName] = useState('');
  const [activeAvatar, setActiveAvatar] = useState('🦖');

  const handleStartGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!childName.trim()) return;
    sounds.playSuccess();
    initializeUser(childName, activeAvatar);
  };

  const handleSelectAvatar = (av: string) => {
    sounds.playClick();
    setActiveAvatar(av);
  };

  return (
    <div className="min-h-screen bg-[#f0fdf4] text-slate-800 flex flex-col justify-between">
      
      {/* Dynamic Navbar rendering */}
      {user && <Navbar />}

      {/* Main Container Area */}
      <main className="flex-1 max-w-6xl mx-auto px-4 py-8 w-full">
        
        {!user ? (
          /* 1. Glorious Login Screen Gate */
          <div className="max-w-md mx-auto my-12 bg-white rounded-3xl border-4 border-emerald-200 shadow-xl overflow-hidden p-6 md:p-8 flex flex-col gap-6">
            
            {/* Header branding info */}
            <div className="text-center">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-7xl mb-2 inline-block select-none"
              >
                🦖
              </motion.div>
              <h1 className="font-playful text-4xl text-emerald-500 font-black">Welcome to FunLand!</h1>
              <p className="text-slate-400 font-semibold text-sm">Create your hero profile to start collecting coins!</p>
            </div>

            <form onSubmit={handleStartGame} className="flex flex-col gap-6">
              
              {/* Name box input */}
              <div className="flex flex-col gap-2">
                <label className="font-playful text-sm text-slate-500 uppercase tracking-widest">
                  Your Nickname
                </label>
                <input
                  type="text"
                  maxLength={15}
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="e.g. SuperDino"
                  required
                  className="px-4 py-3 rounded-2xl border-4 border-slate-100 bg-slate-50 font-playful text-xl font-bold text-slate-700 placeholder-slate-300 focus:outline-none focus:border-emerald-400 transition-all text-center"
                />
              </div>

              {/* Avatar collection */}
              <div className="flex flex-col gap-2">
                <label className="font-playful text-sm text-slate-500 uppercase tracking-widest text-center">
                  Select Your Hero Character
                </label>
                <div className="grid grid-cols-4 gap-2 bg-slate-50 p-3 rounded-2xl border-2 border-slate-100">
                  {AVATARS.map((av) => (
                    <button
                      type="button"
                      key={av}
                      onClick={() => handleSelectAvatar(av)}
                      className={`w-14 h-14 flex items-center justify-center text-3xl rounded-xl hover:bg-emerald-50 active:scale-95 transition-all ${
                        activeAvatar === av ? 'bg-emerald-100 border-4 border-emerald-400' : ''
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit trigger button */}
              <PlayfulButton type="submit" variant="green" size="lg" className="w-full mt-2">
                Enter FunLand! 🚀
              </PlayfulButton>

            </form>

            {/* Parent safety indicator */}
            <Link
              href="/parent"
              className="text-center font-bold text-xs text-purple-400 hover:text-purple-600 transition-colors uppercase tracking-widest flex items-center justify-center gap-1.5"
            >
              <Users className="w-4 h-4" />
              <span>Parent Access & Dashboard</span>
            </Link>

          </div>
        ) : (
          /* 2. Logged-in Child Dashboard View */
          <div className="flex flex-col gap-10">
            
            {/* Header Greeting HUD Panel */}
            <div className="bg-white rounded-3xl border-4 border-slate-100 shadow-md p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
              
              {/* Left-side Profile */}
              <div className="flex items-center gap-4 z-10">
                <span className="text-6xl p-3 bg-emerald-50 border-4 border-emerald-300 rounded-2xl select-none">
                  {user.avatar}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-playful text-3xl text-slate-800">Hi, {user.name}!</h2>
                    <span className="text-xl animate-bounce-slow">👋</span>
                  </div>
                  <p className="text-slate-400 font-semibold text-sm">Welcome back! Ready for a new brain matching challenge?</p>
                </div>
              </div>

              {/* Right-side quick statistics overview */}
              <div className="flex gap-4 z-10 flex-wrap">
                
                <div className="bg-amber-50 px-4 py-2.5 rounded-2xl border border-amber-200 shadow-inner flex items-center gap-2">
                  <span className="text-3xl">🪙</span>
                  <div>
                    <span className="text-[10px] text-amber-500 font-black uppercase tracking-widest block">Coins</span>
                    <span className="font-playful text-2xl font-black text-amber-600 leading-none">{user.coins}</span>
                  </div>
                </div>

                <div className="bg-rose-50 px-4 py-2.5 rounded-2xl border border-rose-200 shadow-inner flex items-center gap-2">
                  <span className="text-3xl">🔥</span>
                  <div>
                    <span className="text-[10px] text-rose-500 font-black uppercase tracking-widest block">Streak</span>
                    <span className="font-playful text-2xl font-black text-rose-600 leading-none">{user.streak}d</span>
                  </div>
                </div>

                <div className="bg-indigo-50 px-4 py-2.5 rounded-2xl border border-indigo-200 shadow-inner flex items-center gap-2">
                  <span className="text-3xl">✨</span>
                  <div>
                    <span className="text-[10px] text-indigo-500 font-black uppercase tracking-widest block">Level</span>
                    <span className="font-playful text-2xl font-black text-indigo-600 leading-none">{user.level}</span>
                  </div>
                </div>

              </div>

            </div>

            {/* Games Showcase Arcade Grid */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-playful text-3xl text-emerald-600">Quick Play Arcade 🕹️</h3>
                <Link href="/games">
                  <PlayfulButton variant="blue" size="sm">
                    View All Games ➡️
                  </PlayfulButton>
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {QUICK_GAMES.map((game) => (
                  <Link
                    href="/games"
                    key={game.id}
                    className="bg-white rounded-2xl border-4 border-slate-100 hover:border-emerald-200 shadow hover:shadow-md transition-all duration-150 p-4 flex flex-col items-center justify-center text-center gap-3 active:scale-95 group"
                  >
                    <div className={`w-16 h-16 rounded-full ${game.bg} border-4 flex items-center justify-center text-4xl shadow group-hover:scale-110 transition-transform`}>
                      {game.emoji}
                    </div>
                    <span className="font-playful font-black text-slate-700 text-sm group-hover:text-emerald-500 transition-colors">
                      {game.title}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Achievements Section */}
            <div className="bg-white rounded-3xl border-4 border-slate-100 shadow-md p-6">
              <div className="flex items-center gap-2 mb-6">
                <Trophy className="w-7 h-7 text-amber-500 fill-amber-400" />
                <h3 className="font-playful text-3xl text-slate-800">Your Trophies</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-4 transition-all ${
                      ach.isUnlocked
                        ? 'bg-amber-50/50 border-amber-200/60 shadow-sm'
                        : 'bg-slate-50 border-slate-200/50 opacity-70'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{ach.icon}</span>
                      <div>
                        <h4 className="font-playful font-bold text-slate-700 leading-tight">{ach.title}</h4>
                        <p className="text-xs text-slate-400 font-semibold mt-0.5">{ach.description}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      {ach.isUnlocked ? (
                        <div className="bg-amber-100 text-amber-700 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-amber-300">
                          Unlocked
                        </div>
                      ) : (
                        <div className="text-[10px] font-bold text-slate-400">
                          {ach.currentCount}/{ach.targetCount}
                        </div>
                      )}
                      <span className="text-[10px] text-emerald-600 font-black">+ {ach.coinsReward} 🪙</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Global floating mascot */}
        <Mascot />

      </main>

      {/* Safety Kid Footer */}
      <footer className="w-full py-6 text-center text-xs font-bold text-slate-400 uppercase tracking-widest border-t border-slate-100 bg-white/40 backdrop-blur-sm mt-12">
        🦖 FunLand is a safe space for children! No tracking, no ads!
      </footer>

    </div>
  );
}
