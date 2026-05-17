'use client';

import React, { useState } from 'react';
import { Navbar } from '../../components/Navbar';
import { PlayfulButton } from '../../components/ui/PlayfulButton';
import { MemoryGame } from '../../components/games/MemoryGame';
import { BalloonPopGame } from '../../components/games/BalloonPopGame';
import { MathQuizGame } from '../../components/games/MathQuizGame';
import { EndlessRunnerGame } from '../../components/games/EndlessRunnerGame';
import { PhaserCatchGame } from '../../components/games/PhaserCatchGame';
import { Gamepad2, Brain, Sparkles, Pencil, Flame, ArrowLeft } from 'lucide-react';
import { sounds } from '../../utils/audio';

const AVAILABLE_GAMES = [
  {
    id: 'memory',
    title: 'Brain Flip',
    description: 'Test your brain match power and uncover matches!',
    emoji: '🧠',
    category: 'Brain',
    color: 'from-sky-400 to-indigo-500 border-sky-300 shadow-sky-100',
    component: MemoryGame
  },
  {
    id: 'balloon',
    title: 'Balloon Pop',
    description: 'Pop balloons as fast as you can before they escape!',
    emoji: '🎈',
    category: 'Action',
    color: 'from-rose-400 to-orange-400 border-rose-300 shadow-rose-100',
    component: BalloonPopGame
  },
  {
    id: 'math',
    title: 'Math Quiz',
    description: 'Friendly additions & subtractions for young genius brains!',
    emoji: '✏️',
    category: 'Math',
    color: 'from-amber-400 to-yellow-500 border-amber-300 shadow-amber-100',
    component: MathQuizGame
  },
  {
    id: 'runner',
    title: 'Dino Runner',
    description: 'Dodge obstacles, jump over rock spikes, run record miles!',
    emoji: '🏃',
    category: 'Action',
    color: 'from-purple-400 to-indigo-500 border-purple-300 shadow-purple-100',
    component: EndlessRunnerGame
  },
  {
    id: 'phaser',
    title: 'Star Catcher',
    description: 'Dynamic coin catcher game backed by Phaser.js engine!',
    emoji: '🛡️',
    category: 'Retro',
    color: 'from-emerald-400 to-teal-500 border-emerald-300 shadow-emerald-100',
    component: PhaserCatchGame
  }
];

const CATEGORIES = ['All', 'Brain', 'Action', 'Math', 'Retro'];

export default function GamesDirectory() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeGameId, setActiveGameId] = useState<string | null>(null);

  const filteredGames = AVAILABLE_GAMES.filter(
    (g) => selectedCategory === 'All' || g.category === selectedCategory
  );

  const handleLaunchGame = (id: string) => {
    sounds.playSuccess();
    setActiveGameId(id);
  };

  const handleBackToDirectory = () => {
    sounds.playClick();
    setActiveGameId(null);
  };

  const ActiveGameComponent = AVAILABLE_GAMES.find((g) => g.id === activeGameId)?.component;

  return (
    <div className="min-h-screen bg-[#f0fdf4]">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Game play view */}
        {activeGameId && ActiveGameComponent ? (
          <div>
            <button
              onClick={handleBackToDirectory}
              className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-800 font-bold mb-6 transition-colors bg-white px-4 py-2 rounded-xl shadow-sm border border-emerald-100"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Arcade</span>
            </button>
            <div className="py-2">
              <ActiveGameComponent />
            </div>
          </div>
        ) : (
          <div>
            {/* Category directory Header */}
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h1 className="font-playful text-5xl text-emerald-600 tracking-wide mb-3 animate-wiggle inline-block">
                Fun Arcade 🕹️
              </h1>
              <p className="text-slate-500 font-semibold text-lg">
                Pick a card, start your challenge, claim coins, and top the leaderboard!
              </p>
            </div>

            {/* Categories filter tabs */}
            <div className="flex flex-wrap gap-3 justify-center mb-10">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    sounds.playClick();
                    setSelectedCategory(cat);
                  }}
                  className={`px-5 py-2.5 rounded-full font-playful font-black text-sm uppercase tracking-wider transition-all border-2 active:scale-95 shadow-sm ${
                    selectedCategory === cat
                      ? 'bg-emerald-500 border-emerald-600 text-white translate-y-[-2px]'
                      : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Games Grid layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {filteredGames.map((game) => (
                <div
                  key={game.id}
                  className="bg-white rounded-3xl border-4 border-slate-100 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between hover:scale-[1.03] group"
                >
                  {/* Colorful graphic splash card */}
                  <div className={`p-8 bg-gradient-to-br ${game.color} text-white flex flex-col items-center border-b-4 relative`}>
                    <span className="text-7xl mb-2 group-hover:scale-110 transition-transform">{game.emoji}</span>
                    <span className="absolute top-3 right-3 text-[10px] font-black uppercase bg-white/25 px-2.5 py-0.5 rounded-full tracking-widest">
                      {game.category}
                    </span>
                  </div>

                  {/* Body description */}
                  <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <h3 className="font-playful text-2xl text-slate-800 mb-2 group-hover:text-emerald-500 transition-colors">
                        {game.title}
                      </h3>
                      <p className="text-sm font-semibold text-slate-400 leading-relaxed">
                        {game.description}
                      </p>
                    </div>

                    <PlayfulButton
                      variant={game.id === 'balloon' ? 'pink' : game.id === 'math' ? 'purple' : 'green'}
                      size="md"
                      onClick={() => handleLaunchGame(game.id)}
                      className="w-full"
                    >
                      Play Game! 🎮
                    </PlayfulButton>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
