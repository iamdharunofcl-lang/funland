'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PlayfulButton } from '../ui/PlayfulButton';
import { Confetti } from '../ui/Confetti';
import { useGameStore } from '../../store/useGameStore';
import { sounds } from '../../utils/audio';

const CARD_ITEMS = ['🍎', '🍌', '🍉', '🍇', '🍒', '🍓', '🍊', '🍍'];

interface Card {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export const MemoryGame: React.FC = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  const addXP = useGameStore((state) => state.addXP);
  const addCoins = useGameStore((state) => state.addCoins);
  const updateAchievementProgress = useGameStore((state) => state.updateAchievementProgress);

  const initGame = () => {
    const doubled = [...CARD_ITEMS, ...CARD_ITEMS];
    // Shuffle
    const shuffled = doubled
      .map((item, idx) => ({ id: idx, emoji: item, isFlipped: false, isMatched: false }))
      .sort(() => Math.random() - 0.5);

    setCards(shuffled);
    setSelected([]);
    setMoves(0);
    setMatches(0);
    setGameWon(false);
    setConfettiActive(false);
  };

  useEffect(() => {
    initGame();
  }, []);

  const handleCardClick = (id: number) => {
    if (selected.length === 2 || cards[id].isFlipped || cards[id].isMatched || gameWon) return;

    sounds.playClick();
    const updated = [...cards];
    updated[id].isFlipped = true;
    setCards(updated);

    const nextSelected = [...selected, id];
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      setMoves((prev) => prev + 1);
      const [firstIdx, secondIdx] = nextSelected;

      if (cards[firstIdx].emoji === cards[secondIdx].emoji) {
        // Match!
        setTimeout(() => {
          sounds.playMatch();
          updateAchievementProgress('first_flip', 1);
          const matchedCards = cards.map((c, i) => {
            if (i === firstIdx || i === secondIdx) {
              return { ...c, isMatched: true };
            }
            return c;
          });
          setCards(matchedCards);
          setSelected([]);
          setMatches((prev) => {
            const newMatches = prev + 1;
            if (newMatches === CARD_ITEMS.length) {
              // Game Won!
              setGameWon(true);
              setConfettiActive(true);
              sounds.playSuccess();
              addXP(100);
              addCoins(50);
            }
            return newMatches;
          });
        }, 500);
      } else {
        // No match
        setTimeout(() => {
          sounds.playFail();
          const resetCards = cards.map((c, i) => {
            if (i === firstIdx || i === secondIdx) {
              return { ...c, isFlipped: false };
            }
            return c;
          });
          setCards(resetCards);
          setSelected([]);
        }, 1000);
      }
    }
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto p-4 bg-white/70 backdrop-blur-md rounded-3xl border-4 border-sky-200 shadow-xl mt-6 relative overflow-hidden">
      <Confetti active={confettiActive} onComplete={() => setConfettiActive(false)} />
      
      <div className="w-full flex items-center justify-between px-4 pb-4 border-b-2 border-sky-100">
        <h2 className="font-playful text-2xl sm:text-3xl text-sky-600">🧠 Brain Flip</h2>
        <div className="flex gap-4">
          <div className="bg-sky-50 px-3 py-1.5 rounded-xl border border-sky-100 font-bold text-sky-700 text-sm">
            Moves: <span className="font-playful font-black text-lg">{moves}</span>
          </div>
          <div className="bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100 font-bold text-emerald-700 text-sm">
            Matches: <span className="font-playful font-black text-lg">{matches}/{CARD_ITEMS.length}</span>
          </div>
        </div>
      </div>

      {gameWon ? (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="py-12 px-6 text-center flex flex-col items-center"
        >
          <span className="text-7xl mb-4 animate-bounce-slow">🏆</span>
          <h3 className="font-playful text-4xl text-amber-500 font-black mb-2">Awesome Job!</h3>
          <p className="text-slate-600 mb-6 font-medium text-lg">You cleared the memory grid in only {moves} moves!</p>
          
          <div className="flex gap-4 justify-center mb-8">
            <div className="bg-amber-100 border-2 border-amber-300 rounded-2xl p-4 flex flex-col items-center min-w-[100px]">
              <span className="text-3xl">🪙</span>
              <span className="font-playful text-amber-600 font-black text-xl">+50 Coins</span>
            </div>
            <div className="bg-indigo-100 border-2 border-indigo-300 rounded-2xl p-4 flex flex-col items-center min-w-[100px]">
              <span className="text-3xl">✨</span>
              <span className="font-playful text-indigo-600 font-black text-xl">+100 XP</span>
            </div>
          </div>

          <PlayfulButton variant="yellow" size="lg" onClick={initGame}>
            Play Again! 🔄
          </PlayfulButton>
        </motion.div>
      ) : (
        <div className="grid grid-cols-4 gap-3 sm:gap-4 mt-6 w-full max-w-lg aspect-square">
          {cards.map((card, idx) => (
            <button
              key={card.id}
              onClick={() => handleCardClick(idx)}
              className={`aspect-square rounded-2xl border-4 relative overflow-hidden transition-all duration-300 flex items-center justify-center text-4xl sm:text-5xl ${
                card.isFlipped || card.isMatched
                  ? 'bg-amber-100 border-amber-400 rotate-y-180 scale-100'
                  : 'bg-gradient-to-tr from-sky-400 to-indigo-500 border-sky-300 scale-100 shadow-md hover:scale-105 active:scale-95'
              }`}
            >
              {card.isFlipped || card.isMatched ? (
                <span>{card.emoji}</span>
              ) : (
                <span className="font-playful font-black text-white text-3xl">?</span>
              )}
            </button>
          ))}
        </div>
      )}

      <div className="mt-6 text-xs font-bold text-slate-400 uppercase tracking-widest">
        Find matches to unlock the first flip achievement!
      </div>
    </div>
  );
};

export default MemoryGame;
