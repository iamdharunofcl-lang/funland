'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlayfulButton } from '../ui/PlayfulButton';
import { Confetti } from '../ui/Confetti';
import { useGameStore } from '../../store/useGameStore';
import { sounds } from '../../utils/audio';

interface Question {
  question: string;
  answer: number;
  options: number[];
}

export const MathQuizGame: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [questionNum, setQuestionNum] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [gameEnded, setGameEnded] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);

  const addXP = useGameStore((state) => state.addXP);
  const addCoins = useGameStore((state) => state.addCoins);
  const updateAchievementProgress = useGameStore((state) => state.updateAchievementProgress);

  const generateQuestion = () => {
    // Math logic for kids: sum of two numbers <= 20
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const isAddition = Math.random() > 0.5;

    const question = isAddition ? `${num1} + ${num2} = ?` : `${Math.max(num1, num2)} - ${Math.min(num1, num2)} = ?`;
    const answer = isAddition ? num1 + num2 : Math.max(num1, num2) - Math.min(num1, num2);

    // Generate option list with one correct and three incorrect
    const optionsSet = new Set<number>();
    optionsSet.add(answer);
    while (optionsSet.size < 4) {
      const wrongOpt = Math.max(0, answer + (Math.floor(Math.random() * 7) - 3));
      optionsSet.add(wrongOpt);
    }

    const options = Array.from(optionsSet).sort(() => Math.random() - 0.5);

    setCurrentQuestion({ question, answer, options });
    setIsAnswered(false);
    setSelectedOption(null);
  };

  const startGame = () => {
    setIsPlaying(true);
    setQuestionNum(1);
    setScore(0);
    setStreak(0);
    setGameEnded(false);
    setConfettiActive(false);
    generateQuestion();
    sounds.playSuccess();
  };

  const handleOptionSelect = (option: number) => {
    if (isAnswered) return;

    setSelectedOption(option);
    setIsAnswered(true);

    const isCorrect = option === currentQuestion?.answer;

    if (isCorrect) {
      sounds.playMatch();
      setScore((prev) => prev + 1);
      setStreak((prev) => {
        const nextStreak = prev + 1;
        updateAchievementProgress('math_whiz', 1);
        return nextStreak;
      });
    } else {
      sounds.playFail();
      setStreak(0);
    }

    // Move to next question after 1.5 seconds
    setTimeout(() => {
      if (questionNum < 10) {
        setQuestionNum((prev) => prev + 1);
        generateQuestion();
      } else {
        // End Game
        setIsPlaying(false);
        setGameEnded(true);
        setConfettiActive(true);
        sounds.playSuccess();
        
        // Calculate XP and coins bonus
        const coinsEarned = score * 10 + streak * 5;
        const xpEarned = score * 20;
        addXP(xpEarned);
        addCoins(coinsEarned);
      }
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center max-w-xl mx-auto p-4 bg-white/70 backdrop-blur-md rounded-3xl border-4 border-indigo-200 shadow-xl mt-6 relative overflow-hidden min-h-[500px]">
      <Confetti active={confettiActive} onComplete={() => setConfettiActive(false)} />

      {/* Progress Header */}
      <div className="w-full flex items-center justify-between px-4 pb-4 border-b-2 border-indigo-100 z-10">
        <h2 className="font-playful text-2xl text-indigo-600">✏️ Math Quiz</h2>
        <div className="flex gap-4">
          <div className="bg-indigo-50 px-3 py-1 rounded-xl text-indigo-700 font-bold text-sm">
            Streak: <span className="font-playful font-black text-lg text-rose-500">🔥 {streak}</span>
          </div>
          <div className="bg-emerald-50 px-3 py-1 rounded-xl text-emerald-700 font-bold text-sm">
            Q: <span className="font-playful font-black text-lg">{questionNum}/10</span>
          </div>
        </div>
      </div>

      {/* States */}
      {!isPlaying && !gameEnded && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <span className="text-7xl mb-4 animate-bounce-slow">✏️</span>
          <h3 className="font-playful text-3xl text-indigo-600 mb-2">Math Quiz Challenge</h3>
          <p className="text-slate-500 mb-8 max-w-xs font-semibold leading-relaxed">
            Answer 10 friendly questions! Get a streak of 5 to unlock the Math Whiz achievement!
          </p>
          <PlayfulButton variant="purple" size="lg" onClick={startGame}>
            Start Quiz! 🚀
          </PlayfulButton>
        </div>
      )}

      {isPlaying && currentQuestion && (
        <div className="w-full flex flex-col items-center py-8">
          <div className="bg-gradient-to-tr from-indigo-50 to-indigo-100/50 border-2 border-indigo-100 rounded-3xl p-8 mb-8 w-full max-w-sm text-center shadow-inner">
            <span className="text-sm font-black text-indigo-500 uppercase tracking-widest block mb-2">Solve this:</span>
            <span className="font-playful text-5xl font-black text-slate-800 tracking-wide">
              {currentQuestion.question}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
            {currentQuestion.options.map((opt) => {
              const isCorrectOpt = opt === currentQuestion.answer;
              const isSelected = opt === selectedOption;
              let btnStyle = 'bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-50';

              if (isAnswered) {
                if (isCorrectOpt) {
                  btnStyle = 'bg-emerald-400 border-emerald-500 text-white animate-pulse';
                } else if (isSelected) {
                  btnStyle = 'bg-rose-400 border-rose-500 text-white';
                }
              }

              return (
                <button
                  key={opt}
                  disabled={isAnswered}
                  onClick={() => handleOptionSelect(opt)}
                  className={`py-4 px-6 text-2xl font-playful font-black rounded-2xl border-4 shadow-md transition-all duration-150 active:scale-95 ${btnStyle}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {gameEnded && (
        <div className="py-12 px-6 text-center flex flex-col items-center w-full">
          <span className="text-7xl mb-4">🎖️</span>
          <h3 className="font-playful text-4xl text-emerald-500 font-black mb-2">Quiz Finished!</h3>
          <p className="text-slate-600 mb-6 font-medium text-lg">
            You scored <span className="font-playful font-black text-2xl text-emerald-500">{score}/10</span>!
          </p>

          <div className="flex gap-4 justify-center mb-8">
            <div className="bg-amber-100 border-2 border-amber-300 rounded-2xl p-4 flex flex-col items-center min-w-[100px]">
              <span className="text-3xl">🪙</span>
              <span className="font-playful text-amber-600 font-black text-xl">+{score * 10} Coins</span>
            </div>
            <div className="bg-indigo-100 border-2 border-indigo-300 rounded-2xl p-4 flex flex-col items-center min-w-[100px]">
              <span className="text-3xl">✨</span>
              <span className="font-playful text-indigo-600 font-black text-xl">+{score * 20} XP</span>
            </div>
          </div>

          <PlayfulButton variant="purple" size="lg" onClick={startGame}>
            Try Again! 🔄
          </PlayfulButton>
        </div>
      )}

      <div className="w-full text-center mt-auto py-2 text-xs font-bold text-slate-400 uppercase tracking-widest border-t border-slate-100">
        Improve math skills, get XP, and level up!
      </div>
    </div>
  );
};

export default MathQuizGame;
