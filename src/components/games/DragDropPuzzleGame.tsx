'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PlayfulButton } from '../ui/PlayfulButton';
import { Confetti } from '../ui/Confetti';
import { useGameStore } from '../../store/useGameStore';
import { sounds } from '../../utils/audio';

interface PuzzlePiece {
  id: string;
  name: string;
  emoji: string;
  color: string;
  placed: boolean;
}

const PUZZLE_ITEMS = [
  { id: '1', name: 'Sun', emoji: '☀️', color: 'bg-amber-400 border-amber-300' },
  { id: '2', name: 'Cloud', emoji: '☁️', color: 'bg-sky-200 border-sky-300' },
  { id: '3', name: 'Tree', emoji: '🌳', color: 'bg-emerald-400 border-emerald-300' },
  { id: '4', name: 'Flower', emoji: '🌸', color: 'bg-rose-400 border-rose-300' }
];

export const DragDropPuzzleGame: React.FC = () => {
  const [pieces, setPieces] = useState<PuzzlePiece[]>([]);
  const [slots, setSlots] = useState<PuzzlePiece[]>([]);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [gameWon, setGameWon] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);

  const addXP = useGameStore((state) => state.addXP);
  const addCoins = useGameStore((state) => state.addCoins);
  const updateAchievementProgress = useGameStore((state) => state.updateAchievementProgress);

  const initGame = () => {
    // Shuffle pieces for left tray
    const shuffledPieces = PUZZLE_ITEMS.map((item) => ({ ...item, placed: false })).sort(
      () => Math.random() - 0.5
    );
    // Fixed slots on right target
    const fixedSlots = PUZZLE_ITEMS.map((item) => ({ ...item, placed: false }));

    setPieces(shuffledPieces);
    setSlots(fixedSlots);
    setGameWon(false);
    setConfettiActive(false);
  };

  useEffect(() => {
    initGame();
  }, []);

  const handleDragStart = (id: string) => {
    setDraggedId(id);
    sounds.playClick();
  };

  const handleDrop = (targetId: string) => {
    if (draggedId !== targetId) {
      sounds.playFail();
      setDraggedId(null);
      return;
    }

    sounds.playMatch();
    updateAchievementProgress('puzzle_master', 1);

    // Place the piece
    const updatedSlots = slots.map((s) => (s.id === targetId ? { ...s, placed: true } : s));
    const updatedPieces = pieces.map((p) => (p.id === targetId ? { ...p, placed: true } : p));

    setSlots(updatedSlots);
    setPieces(updatedPieces);
    setDraggedId(null);

    // Check Win
    if (updatedSlots.every((s) => s.placed)) {
      setTimeout(() => {
        setGameWon(true);
        setConfettiActive(true);
        sounds.playSuccess();
        addXP(120);
        addCoins(60);
      }, 500);
    }
  };

  return (
    <div className="flex flex-col items-center max-w-xl mx-auto p-4 bg-white/70 backdrop-blur-md rounded-3xl border-4 border-emerald-200 shadow-xl mt-6 relative overflow-hidden">
      <Confetti active={confettiActive} onComplete={() => setConfettiActive(false)} />

      <div className="w-full flex items-center justify-between px-4 pb-4 border-b-2 border-emerald-100 z-10">
        <h2 className="font-playful text-2xl text-emerald-600">🧩 Drag & Drop Puzzle</h2>
        <span className="bg-emerald-50 px-3 py-1.5 rounded-xl font-bold text-emerald-700 text-sm">
          Snap Pieces
        </span>
      </div>

      {gameWon ? (
        <div className="py-12 px-6 text-center flex flex-col items-center w-full">
          <span className="text-7xl mb-4 animate-bounce-slow">🧩</span>
          <h3 className="font-playful text-4xl text-amber-500 font-black mb-2">Awesome Work!</h3>
          <p className="text-slate-600 mb-6 font-medium text-lg">You placed all puzzle pieces correctly!</p>

          <div className="flex gap-4 justify-center mb-8">
            <div className="bg-amber-100 border-2 border-amber-300 rounded-2xl p-4 flex flex-col items-center min-w-[100px]">
              <span className="text-3xl">🪙</span>
              <span className="font-playful text-amber-600 font-black text-xl">+60 Coins</span>
            </div>
            <div className="bg-indigo-100 border-2 border-indigo-300 rounded-2xl p-4 flex flex-col items-center min-w-[100px]">
              <span className="text-3xl">✨</span>
              <span className="font-playful text-indigo-600 font-black text-xl">+120 XP</span>
            </div>
          </div>

          <PlayfulButton variant="yellow" size="lg" onClick={initGame}>
            Play Again! 🔄
          </PlayfulButton>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-8 w-full py-8 max-w-sm">
          
          {/* Left Tray: Unplaced Pieces */}
          <div className="flex flex-col gap-4 bg-emerald-50/50 p-4 rounded-2xl border-2 border-emerald-100/60 shadow-inner min-h-[250px] justify-center items-center">
            <span className="text-xs font-black text-emerald-500 uppercase tracking-widest block mb-2">Pieces</span>
            {pieces.map((p) => {
              if (p.placed) return <div key={p.id} className="w-16 h-16 opacity-0 pointer-events-none" />;
              
              return (
                <motion.div
                  key={p.id}
                  draggable
                  onDragStart={() => handleDragStart(p.id)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className={`w-16 h-16 rounded-2xl border-4 shadow-md flex items-center justify-center text-3xl cursor-grab active:cursor-grabbing ${p.color}`}
                >
                  {p.emoji}
                </motion.div>
              );
            })}
          </div>

          {/* Right Area: Targets */}
          <div className="flex flex-col gap-4 bg-slate-50 p-4 rounded-2xl border-2 border-slate-200/60 shadow-inner min-h-[250px] justify-center items-center">
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-2">Targets</span>
            {slots.map((s) => (
              <div
                key={s.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(s.id)}
                className={`w-16 h-16 rounded-2xl border-4 border-dashed flex items-center justify-center text-3xl transition-colors ${
                  s.placed
                    ? `${s.color} border-solid shadow-md`
                    : 'border-slate-300 bg-slate-100 hover:bg-slate-200'
                }`}
              >
                {s.placed ? s.emoji : <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">{s.name}</span>}
              </div>
            ))}
          </div>

        </div>
      )}

      <div className="w-full text-center mt-auto py-2 text-xs font-bold text-slate-400 uppercase tracking-widest border-t border-slate-100">
        Drag pieces to the matching target!
      </div>
    </div>
  );
};

export default DragDropPuzzleGame;
