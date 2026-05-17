'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sounds } from '../utils/audio';

const MASCOT_PHRASES = [
  "Rawrr! Let's play some games today! 🦖",
  "Collect coins to level up! 🪙",
  "Did you practice your math quiz yet? ✏️",
  "You're doing awesome! High five! 👋",
  "Pop all the balloons as fast as you can! 🎈",
  "Memory match is super good for your brain! 🧠"
];

export const Mascot: React.FC = () => {
  const [bubbleText, setBubbleText] = useState(MASCOT_PHRASES[0]);
  const [showBubble, setShowBubble] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      const randomIdx = Math.floor(Math.random() * MASCOT_PHRASES.length);
      setShowBubble(false);
      
      setTimeout(() => {
        setBubbleText(MASCOT_PHRASES[randomIdx]);
        setShowBubble(true);
      }, 300);

    }, 12000); // Change phrase every 12s

    return () => clearInterval(interval);
  }, []);

  const handleMascotClick = () => {
    sounds.playSuccess();
    setShowBubble(false);
    setTimeout(() => {
      setBubbleText("Woooo! That tickles! Let's play! 🎉");
      setShowBubble(true);
    }, 200);
  };

  return (
    <div className="fixed bottom-6 right-6 z-30 flex flex-col items-end pointer-events-none">
      
      {/* Speech Bubble */}
      <AnimatePresence>
        {showBubble && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 15 }}
            className="mb-3 mr-4 p-3 max-w-[200px] bg-white rounded-2xl border-4 border-emerald-400 text-slate-800 font-playful font-black text-xs shadow-lg leading-relaxed relative pointer-events-auto cursor-pointer"
            onClick={handleMascotClick}
          >
            {/* Speach bubble tail */}
            <div className="absolute bottom-[-14px] right-6 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[10px] border-t-white z-10" />
            <div className="absolute bottom-[-18px] right-[22px] w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[12px] border-t-emerald-400" />
            {bubbleText}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Dinosaur Mascot */}
      <motion.div
        animate={{
          y: [0, -10, 0],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
        onClick={handleMascotClick}
        className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-tr from-emerald-400 to-green-500 rounded-full border-4 border-white flex items-center justify-center text-4xl sm:text-5xl shadow-xl cursor-pointer pointer-events-auto select-none"
      >
        🦖
      </motion.div>

    </div>
  );
};

export default Mascot;
