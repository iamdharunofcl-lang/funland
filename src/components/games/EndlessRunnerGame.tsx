'use client';

import React, { useState, useEffect, useRef } from 'react';
import { PlayfulButton } from '../ui/PlayfulButton';
import { Confetti } from '../ui/Confetti';
import { useGameStore } from '../../store/useGameStore';
import { sounds } from '../../utils/audio';

export const EndlessRunnerGame: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const addXP = useGameStore((state) => state.addXP);
  const addCoins = useGameStore((state) => state.addCoins);
  const updateAchievementProgress = useGameStore((state) => state.updateAchievementProgress);

  const requestRef = useRef<number | null>(null);

  // Game physics/state variables
  const gameSpeed = 6;
  const gravity = 0.6;
  
  // Character settings
  const player = useRef({
    x: 50,
    y: 150,
    width: 40,
    height: 40,
    vy: 0,
    jumpForce: -12,
    isGrounded: false,
    color: '#10b981', // Cute emerald dino blob
    draw(ctx: CanvasRenderingContext2D) {
      ctx.fillStyle = this.color;
      // Draw cute rounded dinosaur shape
      ctx.beginPath();
      ctx.roundRect(this.x, this.y, this.width, this.height, [15, 15, 5, 5]);
      ctx.fill();
      
      // Draw cute white eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(this.x + 28, this.y + 12, 6, 0, Math.PI * 2);
      ctx.fill();
      
      // Black pupil
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(this.x + 29, this.y + 12, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Obstacle list
  const obstacles = useRef<Array<{
    x: number;
    y: number;
    width: number;
    height: number;
    color: string;
  }>>([]);

  const spawnTimer = useRef(0);

  const startGame = () => {
    setIsPlaying(true);
    setScore(0);
    setGameOver(false);
    setConfettiActive(false);
    
    // Reset players & obstacles
    player.current.y = 150;
    player.current.vy = 0;
    player.current.isGrounded = false;
    obstacles.current = [];
    spawnTimer.current = 0;
    
    sounds.playSuccess();
  };

  const jump = () => {
    if (player.current.isGrounded && !gameOver) {
      player.current.vy = player.current.jumpForce;
      player.current.isGrounded = false;
      sounds.playClick();
    }
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (!isPlaying && !gameOver) {
          startGame();
        } else {
          jump();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, gameOver]);

  // Main Canvas game loops
  useEffect(() => {
    if (!isPlaying || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const groundY = canvas.height - 40;

    const gameLoop = () => {
      // Clear Canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw Ground
      ctx.fillStyle = '#8b5cf6'; // Playful purple ground
      ctx.fillRect(0, groundY, canvas.width, 40);
      
      // Green grass top layer on ground
      ctx.fillStyle = '#a78bfa';
      ctx.fillRect(0, groundY, canvas.width, 8);

      // 2. Physics & Player updates
      player.current.vy += gravity;
      player.current.y += player.current.vy;

      if (player.current.y + player.current.height >= groundY) {
        player.current.y = groundY - player.current.height;
        player.current.vy = 0;
        player.current.isGrounded = true;
      }

      // Draw Player
      player.current.draw(ctx);

      // 3. Spawns
      spawnTimer.current++;
      if (spawnTimer.current > 75) { // Spawn obstacle every 75 frames approx
        const height = Math.random() * 30 + 30; // 30px to 60px height
        obstacles.current.push({
          x: canvas.width,
          y: groundY - height,
          width: 25,
          height,
          color: '#fb923c' // Orange obstacle rock
        });
        spawnTimer.current = 0;
      }

      // 4. Update Obstacles & Check Collisions
      obstacles.current.forEach((obs, idx) => {
        obs.x -= gameSpeed;

        // Draw obstacle
        ctx.fillStyle = obs.color;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.width, obs.height, [8, 8, 0, 0]);
        ctx.fill();

        // Simple Box collision checking
        if (
          player.current.x < obs.x + obs.width &&
          player.current.x + player.current.width > obs.x &&
          player.current.y < obs.y + obs.height &&
          player.current.y + player.current.height > obs.y
        ) {
          // Crash!
          sounds.playFail();
          setIsPlaying(false);
          setGameOver(true);
          
          // Trigger rewards
          addXP(score);
          addCoins(Math.floor(score / 5));
          updateAchievementProgress('speedy_runner', score);

          if (score > highScore) {
            setHighScore(score);
            setConfettiActive(true);
          }
        }
      });

      // Remove off-screen obstacles
      obstacles.current = obstacles.current.filter((obs) => obs.x > -obs.width);

      // 5. Update Score
      setScore((prev) => prev + 1);

      requestRef.current = requestAnimationFrame(gameLoop);
    };

    requestRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [isPlaying]);

  return (
    <div className="flex flex-col items-center max-w-xl mx-auto p-4 bg-white/70 backdrop-blur-md rounded-3xl border-4 border-purple-200 shadow-xl mt-6 relative overflow-hidden">
      <Confetti active={confettiActive} onComplete={() => setConfettiActive(false)} />

      <div className="w-full flex items-center justify-between px-4 pb-4 border-b-2 border-purple-100 z-10">
        <h2 className="font-playful text-2xl text-purple-600">🏃 Dino Runner</h2>
        <div className="flex gap-4">
          <div className="bg-purple-50 px-3 py-1 rounded-xl text-purple-700 font-bold text-sm">
            Meters: <span className="font-playful font-black text-lg">{score}</span>
          </div>
          <div className="bg-amber-50 px-3 py-1 rounded-xl text-amber-700 font-bold text-sm">
            Record: <span className="font-playful font-black text-lg">🏆 {highScore}</span>
          </div>
        </div>
      </div>

      <div className="relative mt-6 w-full max-w-md aspect-[4/3] bg-gradient-to-b from-sky-100 to-sky-50 rounded-2xl overflow-hidden border-4 border-purple-300 shadow-inner">
        {/* Playfield Canvas */}
        <canvas
          ref={canvasRef}
          width={450}
          height={300}
          onClick={jump}
          className="w-full h-full block cursor-pointer"
        />

        {/* Start Game Overlay */}
        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6">
            <span className="text-6xl mb-3 animate-bounce">🦖</span>
            <h3 className="font-playful text-3xl text-purple-600 mb-2">Dino Runner</h3>
            <p className="text-slate-500 mb-6 font-semibold max-w-[250px] leading-relaxed">
              Tap the screen or press spacebar to jump over obstacles! Run 100 meters to unlock badges.
            </p>
            <PlayfulButton variant="purple" size="md" onClick={startGame}>
              Run! 🚀
            </PlayfulButton>
          </div>
        )}

        {/* Game Over Overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6">
            <span className="text-5xl mb-2">💥</span>
            <h3 className="font-playful text-3xl text-rose-500 font-black mb-1">Dino Crash!</h3>
            <p className="text-slate-600 mb-4 font-semibold">
              You ran <span className="text-purple-600 text-xl font-bold">{score}</span> meters!
            </p>

            <div className="flex gap-3 justify-center mb-6">
              <div className="bg-amber-100 border border-amber-300 rounded-xl px-2.5 py-1.5 flex flex-col items-center min-w-[70px]">
                <span className="text-xl">🪙</span>
                <span className="font-playful text-amber-600 font-black text-xs">+{Math.floor(score / 5)} Coins</span>
              </div>
              <div className="bg-indigo-100 border border-indigo-300 rounded-xl px-2.5 py-1.5 flex flex-col items-center min-w-[70px]">
                <span className="text-xl">✨</span>
                <span className="font-playful text-indigo-600 font-black text-xs">+{score} XP</span>
              </div>
            </div>

            <PlayfulButton variant="purple" size="md" onClick={startGame}>
              Try Again! 🔄
            </PlayfulButton>
          </div>
        )}
      </div>

      <div className="w-full text-center mt-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
        Click or tap canvas to jump! Spacebar works too!
      </div>
    </div>
  );
};

export default EndlessRunnerGame;
