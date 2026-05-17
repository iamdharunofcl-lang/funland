'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { sounds } from '../../utils/audio';
import { useGameStore } from '../../store/useGameStore';

interface PlayfulButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onDrag' | 'onDragStart' | 'onDragEnd' | 'onDragTransition' | 'onAnimationStart'> {
  children: React.ReactNode;
  variant?: 'pink' | 'purple' | 'blue' | 'yellow' | 'green' | 'orange';
  size?: 'sm' | 'md' | 'lg';
  animateWiggle?: boolean;
}

export const PlayfulButton: React.FC<PlayfulButtonProps> = ({
  children,
  variant = 'blue',
  size = 'md',
  animateWiggle = false,
  className = '',
  onClick,
  ...props
}) => {
  const soundMuted = useGameStore((state) => state.soundMuted);

  const colors = {
    pink: 'bg-[#ff6b8b] hover:bg-[#ff5277] text-white border-[#d84a6b]',
    purple: 'bg-[#9d4edd] hover:bg-[#8a3ecb] text-white border-[#7c30c0]',
    blue: 'bg-[#4cc9f0] hover:bg-[#32bde8] text-white border-[#2ca9d8]',
    yellow: 'bg-[#ffb703] hover:bg-[#e0a102] text-slate-900 border-[#c68e02]',
    green: 'bg-[#4ade80] hover:bg-[#3cce72] text-slate-900 border-[#32b260]',
    orange: 'bg-[#fb923c] hover:bg-[#ea7e25] text-white border-[#cc6b18]'
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm rounded-xl border-b-4',
    md: 'px-6 py-3 text-lg rounded-2xl border-b-6',
    lg: 'px-8 py-4 text-2xl rounded-3xl border-b-8'
  };

  const handlePress = (e: React.MouseEvent<HTMLButtonElement>) => {
    sounds.setMute(soundMuted);
    sounds.playClick();
    if (onClick) onClick(e);
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      animate={animateWiggle ? {
        rotate: [0, -2, 2, -2, 2, 0],
        transition: { repeat: Infinity, duration: 2, repeatDelay: 1 }
      } : {}}
      onClick={handlePress}
      className={`btn-playful font-playful font-bold uppercase tracking-wider select-none shadow-md ${colors[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default PlayfulButton;
