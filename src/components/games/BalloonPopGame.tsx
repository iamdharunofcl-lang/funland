'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlayfulButton } from '../ui/PlayfulButton';
import { Confetti } from '../ui/Confetti';
import { useGameStore } from '../../store/useGameStore';
import { sounds } from '../../utils/audio';

interface Balloon {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  speed: number;
  emoji: string;
}

const BALLOON_COLORS = [
  'bg-rose-400 border-rose-300',
  'bg-sky-400 border-sky-300',
  'bg-amber-400 border-amber-300',
  'bg-purple-400 border-purple-300',
  'bg-emerald-400 border-emerald-300',
  'bg-orange-400 border-orange-300'
];

const EMOJIS = ['🎈', '🥳', '🌟', '🦄', '🐳', '🍭'];

export const BalloonPopGame: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [gameEnded, setGameEnded] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const addXP = useGameStore((state) => state.addXP);
  const addCoins = useGameStore((state) => state.addCoins);
  const updateAchievementProgress = useGameStore((state) => state.updateAchievementProgress);

  const startGame = () => {
    setIsPlaying(true);
    setScore(0);
    setTimeLeft(30);
    setBalloons([]);
    setGameEnded(false);
    setConfettiActive(false);
    sounds.playSuccess();
  };

  // Timer countdown
  useEffect(() => {
    if (!isPlaying || timeLeft <= 0) {
      if (isPlaying && timeLeft === 0) {
        setIsPlaying(false);
        setGameEnded(true);
        setConfettiActive(true);
        sounds.playSuccess();
        addXP(score * 5);
        addCoins(Math.floor(score / 2));
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying, timeLeft, score]);

  // Balloon spawn and animate Loop
  useEffect(() => {
    if (!isPlaying) return;

    // Spawn loop
    const spawnTimer = setInterval(() => {
      const id = Math.random();
      const width = containerRef.current?.clientWidth || 400;
      const x = Math.random() * (width - 60) + 10;
      const color = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
      const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
      const size = Math.random() * 20 + 60; // 60px to 80px
      const speed = Math.random() * 2.5 + 2; // base speed

      setBalloons((prev) => [...prev, { id, x, y: 550, color, size, speed, emoji }]);
    }, 850);

    // Physics/Animation loop
    const animTimer = setInterval(() => {
      setBalloons((prev) =>
        prev
          .map((b) => ({ ...b, y: b.y - b.speed }))
          .filter((b) => b.y > -100) // remove off-screen balloons
      );
    }, 30);

    return () => {
      clearInterval(spawnTimer);
      clearInterval(animTimer);
    };
  }, [isPlaying]);

  const handlePop = (id: number) => {
    sounds.playPop();
    setScore((prev) => {
      const nextScore = prev + 1;
      updateAchievementProgress('pop_master', 1);
      return nextScore;
    });
    setBalloons((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <div
      ref={containerRef}
      className="w-full max-w-xl mx-auto h-[600px] bg-sky-50 rounded-3xl border-4 border-amber-300 shadow-xl overflow-hidden relative flex flex-col justify-between p-4"
    >
      <Confetti active={confettiActive} onComplete={() => setConfettiActive(false)} />

      {/* Header HUD */}
      <div className="flex justify-between items-center bg-white/70 backdrop-blur-md rounded-2xl p-3 border-2 border-amber-100 z-10">
        <h3 className="font-playful text-xl text-amber-500 flex items-center gap-1">🎈 Balloon Pop</h3>
        <div className="flex gap-4">
          <div className="bg-amber-100 px-3 py-1 rounded-xl text-amber-800 font-extrabold text-sm flex flex-col items-center">
            <span className="text-[10px] text-amber-600 uppercase tracking-widest">Score</span>
            <span className="text-xl font-playful font-black">{score}</span>
          </div>
          <div className="bg-rose-100 px-3 py-1 rounded-xl text-rose-800 font-extrabold text-sm flex flex-col items-center">
            <span className="text-[10px] text-rose-600 uppercase tracking-widest">Time</span>
            <span className="text-xl font-playful font-black">{timeLeft}s</span>
          </div>
        </div>
      </div>

      {/* Playfield Area */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence>
          {isPlaying &&
            balloons.map((b) => (
              <motion.button
                key={b.id}
                initial={{ scale: 0.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.3, opacity: 0, transition: { duration: 0.1 } }}
                style={{ left: b.x, top: b.y, width: b.size, height: b.size * 1.2 }}
                onClick={() => handlePop(b.id)}
                className={`absolute rounded-full border-4 flex flex-col items-center justify-center shadow-lg active:scale-95 transition-transform ${b.color}`}
              >
                <span className="text-2xl select-none">{b.emoji}</span>
                {/* Balloon knot tail */}
                <div className="w-1.5 h-3 bg-slate-400/30 absolute bottom-[-10px] rounded-sm" />
              </motion.button>
            ))}
        </AnimatePresence>
      </div>

      {/* Play/End Overlays */}
      {!isPlaying && !gameEnded && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-6 text-center">
          <motion.span animate={{ y: [0, -10, 0] }} transition={{ duration: 2, repeat: Infinity }} className="text-8xl mb-4">
            🎈
          </motion.span>
          <h2 className="font-playful text-4xl text-amber-500 mb-2">Balloon Pop!</h2>
          <p className="text-slate-500 mb-8 max-w-xs font-semibold leading-relaxed">
            Tap the colorful balloons before they fly away! You have 30 seconds! Ready?
          </p>
          <PlayfulButton variant="yellow" size="lg" onClick={startGame}>
            Start Game! 🚀
          </PlayfulButton>
        </div>
      )}

      {gameEnded && (
        <div className="absolute inset-0 bg-white/90 backdrop-blur-md z-20 flex flex-col items-center justify-center p-6 text-center">
          <span className="text-7xl mb-4">🎉</span>
          <h2 className="font-playful text-4xl text-emerald-500 mb-2">Great Popping!</h2>
          <p className="text-slate-500 mb-6 font-semibold">
            You popped <span className="text-emerald-500 text-2xl font-black">{score}</span> balloons!
          </p>

          <div className="flex gap-4 justify-center mb-8">
            <div className="bg-amber-100 border-2 border-amber-300 rounded-2xl p-3 flex flex-col items-center min-w-[90px]">
              <span className="text-2xl">🪙</span>
              <span className="font-playful text-amber-600 font-black text-sm">+{Math.floor(score / 2)} Coins</span>
            </div>
            <div className="bg-indigo-100 border-2 border-indigo-300 rounded-2xl p-3 flex flex-col items-center min-w-[90px]">
              <span className="text-2xl">✨</span>
              <span className="font-playful text-indigo-600 font-black text-sm">+{score * 5} XP</span>
            </div>
          </div>

          <div className="flex gap-3">
            <PlayfulButton variant="green" size="md" onClick={startGame}>
              Play Again 🔄
            </PlayfulButton>
          </div>
        </div>
      )}

      {/* Bottom instructions */}
      <div className="w-full text-center py-2 text-xs font-bold text-slate-400 uppercase tracking-wider bg-white/50 backdrop-blur-sm border-t border-slate-100 z-10 rounded-2xl">
        Tap, click or touch to pop balloons!
      </div>
    </div>
  );
};

export default BalloonPopGame;
