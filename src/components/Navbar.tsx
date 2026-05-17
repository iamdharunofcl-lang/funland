'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { Volume2, VolumeX, Flame, Award, Users, Home, Gamepad2, Settings } from 'lucide-react';
import { sounds } from '../utils/audio';

export const Navbar: React.FC = () => {
  const { user, soundMuted, toggleSound, selectedAvatar, setAvatar } = useGameStore();
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);

  const avatars = ['🦖', '🦄', '🦁', '🦊', '🦉', '🐼', '🐸', '🐙'];

  const handleToggleSound = () => {
    toggleSound();
    // Temporary override to test click sound directly after toggling
    setTimeout(() => {
      sounds.setMute(!soundMuted);
      sounds.playClick();
    }, 50);
  };

  const handleSelectAvatar = (av: string) => {
    setAvatar(av);
    setShowAvatarSelector(false);
    sounds.playSuccess();
  };

  return (
    <nav className="sticky top-0 z-40 w-full px-4 py-3 bg-white/80 backdrop-blur-md border-b-4 border-emerald-100 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <motion.div
            whileHover={{ rotate: [0, -10, 10, -10, 0] }}
            transition={{ duration: 0.5 }}
            className="text-4xl"
          >
            🦖
          </motion.div>
          <span className="font-playful text-3xl font-black tracking-wide bg-gradient-to-r from-emerald-500 via-sky-500 to-amber-500 bg-clip-text text-transparent group-hover:scale-105 transition-transform">
            FunLand
          </span>
        </Link>

        {/* Dynamic User Stats HUD for Kids */}
        {user ? (
          <div className="hidden md:flex items-center gap-6 glass-panel py-1.5 px-4 rounded-2xl border-2">
            
            {/* Level & XP */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-playful font-black text-white text-sm shadow-md border-2 border-indigo-200">
                {user.level}
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Level Progress</span>
                <div className="w-28 h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <motion.div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${(user.xp / user.xpNeeded) * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
            </div>

            {/* Coins */}
            <div className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200 shadow-inner">
              <span className="text-xl">🪙</span>
              <span className="font-playful font-extrabold text-amber-600">{user.coins}</span>
            </div>

            {/* Streak */}
            <div className="flex items-center gap-1.5 bg-rose-50 px-2.5 py-1 rounded-xl border border-rose-200 shadow-inner group">
              <Flame className="w-5 h-5 text-rose-500 fill-rose-500 group-hover:animate-bounce" />
              <span className="font-playful font-extrabold text-rose-600">{user.streak}d</span>
            </div>
            
          </div>
        ) : null}

        {/* Navigation Actions */}
        <div className="flex items-center gap-3">
          
          {/* Main Links */}
          <Link href="/" className="p-2 hover:bg-emerald-50 rounded-xl transition-colors text-slate-600 hover:text-emerald-500" title="Home">
            <Home className="w-6 h-6" />
          </Link>
          
          <Link href="/games" className="p-2 hover:bg-sky-50 rounded-xl transition-colors text-slate-600 hover:text-sky-500" title="Play Games">
            <Gamepad2 className="w-6 h-6" />
          </Link>

          <Link href="/parent" className="flex items-center gap-1 px-3 py-2 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl text-purple-600 transition-colors" title="Parent Dashboard">
            <Users className="w-5 h-5" />
            <span className="hidden sm:inline font-playful font-bold text-xs uppercase tracking-wider">Parents</span>
          </Link>

          {/* Sound Toggle */}
          <button
            onClick={handleToggleSound}
            className={`p-2.5 rounded-xl border-2 transition-all ${
              soundMuted
                ? 'bg-rose-50 border-rose-200 text-rose-500'
                : 'bg-emerald-50 border-emerald-200 text-emerald-600'
            }`}
            title={soundMuted ? "Unmute Sounds" : "Mute Sounds"}
          >
            {soundMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          {/* Avatar / Profile Selector */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => {
                  sounds.playClick();
                  setShowAvatarSelector(!showAvatarSelector);
                }}
                className="w-10 h-10 flex items-center justify-center text-2xl rounded-full bg-slate-100 hover:bg-amber-100 border-2 border-slate-200 hover:border-amber-400 transition-colors shadow-sm"
              >
                {selectedAvatar}
              </button>
              
              <AnimatePresence>
                {showAvatarSelector && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 10 }}
                    className="absolute right-0 mt-3 p-3 w-48 bg-white rounded-2xl border-4 border-amber-200 shadow-xl grid grid-cols-4 gap-2"
                  >
                    <div className="col-span-4 text-center font-playful text-xs text-amber-700 font-bold uppercase pb-1 border-b border-amber-100">
                      Choose Hero
                    </div>
                    {avatars.map((av) => (
                      <button
                        key={av}
                        onClick={() => handleSelectAvatar(av)}
                        className={`w-9 h-9 flex items-center justify-center text-xl rounded-lg hover:bg-amber-50 active:scale-95 transition-all ${
                          selectedAvatar === av ? 'bg-amber-100 border-2 border-amber-400' : ''
                        }`}
                      >
                        {av}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              href="/"
              className="px-4 py-2 bg-amber-400 hover:bg-amber-500 text-slate-900 border-b-4 border-amber-600 hover:border-amber-700 font-playful font-black rounded-xl transition-all text-sm uppercase tracking-wider"
            >
              Join Us
            </Link>
          )}

        </div>
      </div>
    </nav>
  );
};

export default Navbar;
