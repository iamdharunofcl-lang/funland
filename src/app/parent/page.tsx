'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '../../components/Navbar';
import { PlayfulButton } from '../../components/ui/PlayfulButton';
import { useGameStore } from '../../store/useGameStore';
import { Clock, ShieldAlert, BarChart3, Star, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { sounds } from '../../utils/audio';

export default function ParentDashboard() {
  const user = useGameStore((state) => state.user);
  const achievements = useGameStore((state) => state.achievements);
  const [playTimeLimit, setPlayTimeLimit] = useState(60); // minutes
  const [safetyFilter, setSafetyFilter] = useState(true);

  const mockWeeklyStats = [
    { day: 'Mon', minutes: 25 },
    { day: 'Tue', minutes: 40 },
    { day: 'Wed', minutes: 15 },
    { day: 'Thu', minutes: 30 },
    { day: 'Fri', minutes: 50 },
    { day: 'Sat', minutes: 75 },
    { day: 'Sun', minutes: 60 }
  ];

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlayTimeLimit(Number(e.target.value));
    sounds.playClick();
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Back navigation */}
        <Link href="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 font-bold mb-6 transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span>Back to FunLand</span>
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-playful text-4xl text-slate-800">Family & Parent Center</h1>
            <p className="text-slate-500 font-medium">Monitor gameplay activities, manage limits, and customize safety locks.</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-4 h-4 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold text-emerald-800 text-sm">Parent Dashboard Active</span>
          </div>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Analytics Panels */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            
            {/* Playtime Tracker */}
            <div className="bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm">
              <h2 className="font-playful text-2xl text-slate-800 flex items-center gap-2 mb-6">
                <Clock className="w-6 h-6 text-indigo-500" />
                Playtime Analytics
              </h2>

              <div className="h-48 flex items-end justify-between gap-3 px-4 border-b border-slate-100 pb-4 mb-4">
                {mockWeeklyStats.map((stat) => (
                  <div key={stat.day} className="flex-1 flex flex-col items-center gap-2">
                    <div
                      style={{ height: `${(stat.minutes / 80) * 100}%` }}
                      className="w-full bg-gradient-to-t from-indigo-400 to-purple-400 rounded-t-lg shadow-sm"
                    />
                    <span className="text-xs font-bold text-slate-400">{stat.day}</span>
                    <span className="text-[10px] font-black text-slate-600 bg-slate-100 px-1 rounded">{stat.minutes}m</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-400 font-bold text-center">Average daily screen time: 42 minutes per session.</p>
            </div>

            {/* Achievement & Milestones */}
            <div className="bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm">
              <h2 className="font-playful text-2xl text-slate-800 flex items-center gap-2 mb-6">
                <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
                Educational Milestones
              </h2>

              <div className="flex flex-col gap-4">
                {achievements.map((ach) => (
                  <div key={ach.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{ach.icon}</span>
                      <div>
                        <h4 className="font-playful text-lg text-slate-700">{ach.title}</h4>
                        <p className="text-xs text-slate-400 font-semibold">{ach.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {ach.isUnlocked ? (
                        <div className="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-xl text-xs font-black border border-emerald-200">
                          <CheckCircle2 className="w-4 h-4 fill-emerald-50" />
                          Unlocked
                        </div>
                      ) : (
                        <div className="text-xs font-bold text-slate-400">
                          In Progress ({ach.currentCount}/{ach.targetCount})
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Sidebar Controls */}
          <div className="flex flex-col gap-8">
            
            {/* Screen Time Allocator */}
            <div className="bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm">
              <h3 className="font-playful text-xl text-slate-800 flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5 text-purple-500" />
                Screen Time Limits
              </h3>
              <p className="text-xs text-slate-400 font-semibold mb-6">Allocate maximum playtime allowance per 24 hours.</p>

              <div className="bg-purple-50 rounded-2xl p-4 border border-purple-100 mb-6 text-center">
                <span className="text-xs font-black text-purple-500 uppercase tracking-widest block mb-1">Max Allowance</span>
                <span className="font-playful text-3xl font-black text-purple-700">{playTimeLimit} Minutes</span>
              </div>

              <input
                type="range"
                min="15"
                max="120"
                step="15"
                value={playTimeLimit}
                onChange={handleSliderChange}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-500 mb-4"
              />
              <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-wide">
                <span>15 min</span>
                <span>120 min</span>
              </div>
            </div>

            {/* Safety Lock Configurations */}
            <div className="bg-white p-6 rounded-3xl border-2 border-slate-100 shadow-sm">
              <h3 className="font-playful text-xl text-slate-800 flex items-center gap-2 mb-4">
                <ShieldAlert className="w-5 h-5 text-rose-500" />
                Child Protection Locks
              </h3>
              
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 mb-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-700">Strict Safe Search</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Bypasses browser popups & ads</p>
                </div>
                <button
                  onClick={() => {
                    setSafetyFilter(!safetyFilter);
                    sounds.playClick();
                  }}
                  className={`w-12 h-6 rounded-full p-1 transition-colors ${safetyFilter ? 'bg-emerald-400' : 'bg-slate-300'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${safetyFilter ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-[11px] text-rose-700 font-semibold leading-relaxed">
                📢 FunLand runs inside a fully sandbox mode. No analytics, tracking or commercial ads are shown to children, satisfying FTC and COPPA rules completely.
              </div>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
}
