'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PlayfulButton } from '../ui/PlayfulButton';
import { Confetti } from '../ui/Confetti';
import { useGameStore } from '../../store/useGameStore';
import { sounds } from '../../utils/audio';

export const PhaserCatchGame: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);

  const containerId = 'phaser-catch-container';
  const gameRef = useRef<any>(null);
  const addXP = useGameStore((state) => state.addXP);
  const addCoins = useGameStore((state) => state.addCoins);

  const startPhaser = async () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setConfettiActive(false);

    // Dynamic import to avoid SSR issues
    const Phaser = (await import('phaser')).default;

    class CatchScene extends Phaser.Scene {
      private player!: Phaser.GameObjects.Rectangle & { body: Phaser.Physics.Arcade.Body };
      private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
      private items!: Phaser.Physics.Arcade.Group;
      private currentScore: number = 0;
      private timeLeft: number = 20; // 20-second rush
      private timeText!: Phaser.GameObjects.Text;
      private scoreText!: Phaser.GameObjects.Text;
      private gameTimer!: Phaser.Time.TimerEvent;

      constructor() {
        super('CatchScene');
      }

      preload() {
        // Procedural assets using shapes
      }

      create() {
        // Add visual background sky color
        this.cameras.main.setBackgroundColor('#bae6fd');

        // Score & Time UI
        this.scoreText = this.add.text(16, 16, 'Coins: 0', {
          fontSize: '24px',
          fontFamily: 'Fredoka',
          color: '#0369a1',
          fontStyle: 'bold'
        });

        this.timeText = this.add.text(320, 16, 'Time: 20s', {
          fontSize: '24px',
          fontFamily: 'Fredoka',
          color: '#be123c',
          fontStyle: 'bold'
        });

        // Player (Green Dinosaur Blob)
        this.player = this.add.rectangle(225, 270, 50, 30, 0x10b981) as any;
        this.physics.add.existing(this.player);
        this.player.body.setCollideWorldBounds(true);

        // Inputs
        if (this.input.keyboard) {
          this.cursors = this.input.keyboard.createCursorKeys();
        }

        // Falling Items Group
        this.items = this.physics.add.group();

        // Spawn timer
        this.time.addEvent({
          delay: 800,
          callback: this.spawnItem,
          callbackScope: this,
          loop: true
        });

        // Countdown timer
        this.gameTimer = this.time.addEvent({
          delay: 1000,
          callback: this.tickTime,
          callbackScope: this,
          loop: true
        });

        // Colliders
        this.physics.add.overlap(this.player, this.items, this.collectItem as any, undefined, this);
      }

      update() {
        if (!this.cursors) return;

        // Player movement
        if (this.cursors.left?.isDown) {
          this.player.body.setVelocityX(-260);
        } else if (this.cursors.right?.isDown) {
          this.player.body.setVelocityX(260);
        } else {
          this.player.body.setVelocityX(0);
        }

        // Pointer controls (touch/click support)
        if (this.input.activePointer.isDown) {
          const targetX = this.input.activePointer.x;
          if (targetX < 225) {
            this.player.body.setVelocityX(-260);
          } else {
            this.player.body.setVelocityX(260);
          }
        }
      }

      spawnItem() {
        const x = Phaser.Math.Between(20, 430);
        // Yellow Star Circle representing coin
        const coin = this.add.circle(x, 0, 12, 0xf59e0b);
        this.items.add(coin);
        
        const body = coin.body as Phaser.Physics.Arcade.Body;
        body.setVelocityY(Phaser.Math.Between(150, 220));
      }

      collectItem(player: any, item: any) {
        item.destroy();
        this.currentScore += 1;
        this.scoreText.setText(`Coins: ${this.currentScore}`);
        setScore(this.currentScore);
        
        sounds.playClick();
      }

      tickTime() {
        this.timeLeft -= 1;
        this.timeText.setText(`Time: ${this.timeLeft}s`);

        if (this.timeLeft <= 0) {
          this.endGame();
        }
      }

      endGame() {
        this.physics.pause();
        this.gameTimer.destroy();
        sounds.playSuccess();
        
        // Award rewards inside React state context
        addXP(this.currentScore * 10);
        addCoins(this.currentScore * 2);

        setIsPlaying(false);
        setGameOver(true);
        setConfettiActive(true);

        if (gameRef.current) {
          gameRef.current.destroy(true);
          gameRef.current = null;
        }
      }
    }

    const config = {
      type: Phaser.AUTO,
      width: 450,
      height: 320,
      parent: containerId,
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false
        }
      },
      scene: CatchScene
    };

    gameRef.current = new Phaser.Game(config);
  };

  useEffect(() => {
    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center max-w-xl mx-auto p-4 bg-white/70 backdrop-blur-md rounded-3xl border-4 border-sky-200 shadow-xl mt-6 relative overflow-hidden">
      <Confetti active={confettiActive} onComplete={() => setConfettiActive(false)} />

      <div className="w-full flex items-center justify-between px-4 pb-4 border-b-2 border-sky-100 z-10">
        <h2 className="font-playful text-2xl text-sky-600">🛡️ Star Catcher (Phaser)</h2>
        <div className="bg-sky-50 px-3 py-1.5 rounded-xl font-bold text-sky-700 text-sm">
          Coins Caught: <span className="font-playful font-black text-lg">{score}</span>
        </div>
      </div>

      <div className="relative mt-6 w-full max-w-md aspect-[45/32] bg-gradient-to-b from-sky-100 to-sky-50 rounded-2xl overflow-hidden border-4 border-sky-300 shadow-inner flex items-center justify-center">
        {/* Phaser Game DOM Hook */}
        <div id={containerId} className="w-full h-full block" />

        {/* Start Game Overlay */}
        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 z-20">
            <span className="text-6xl mb-3 animate-bounce">🪙</span>
            <h3 className="font-playful text-3xl text-sky-600 mb-2">Phaser Catch</h3>
            <p className="text-slate-500 mb-6 font-semibold max-w-[250px] leading-relaxed">
              Use your keyboard left/right arrow keys or tap/drag screen to catch falling coins!
            </p>
            <PlayfulButton variant="blue" size="md" onClick={startPhaser}>
              Play Game! 🚀
            </PlayfulButton>
          </div>
        )}

        {/* Game Over Overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 z-20">
            <span className="text-5xl mb-2">🎉</span>
            <h3 className="font-playful text-3xl text-emerald-500 font-black mb-1">Time's Up!</h3>
            <p className="text-slate-600 mb-4 font-semibold">
              You caught <span className="text-sky-600 text-xl font-bold">{score}</span> stars!
            </p>

            <div className="flex gap-3 justify-center mb-6">
              <div className="bg-amber-100 border border-amber-300 rounded-xl px-2.5 py-1.5 flex flex-col items-center min-w-[70px]">
                <span className="text-xl">🪙</span>
                <span className="font-playful text-amber-600 font-black text-xs">+{score * 2} Coins</span>
              </div>
              <div className="bg-indigo-100 border border-indigo-300 rounded-xl px-2.5 py-1.5 flex flex-col items-center min-w-[70px]">
                <span className="text-xl">✨</span>
                <span className="font-playful text-indigo-600 font-black text-xs">+{score * 10} XP</span>
              </div>
            </div>

            <PlayfulButton variant="blue" size="md" onClick={startPhaser}>
              Play Again! 🔄
            </PlayfulButton>
          </div>
        )}
      </div>

      <div className="w-full text-center mt-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
        Arrow Keys or Touch Left/Right side of screen to move player!
      </div>
    </div>
  );
};

export default PhaserCatchGame;
