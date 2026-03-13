import { useRef, useEffect, useCallback } from 'react';
import { CONFIG, COLORS, brickSemitone } from '../lib/gameConfig';
import { soundSystem } from '../lib/soundSystem';
import {
  drawBackground,
  drawTrails,
  drawBricks,
  drawPaddle,
  drawCorgi,
  drawParticles,
} from '../lib/renderer';
import type { Brick, Corgi, Paddle, Particle, Trail, GameState } from '../lib/types';

interface GameCanvasProps {
  gameState: GameState;
  onScoreChange: (score: number) => void;
  onLevelChange: (level: number) => void;
  onLivesChange: (lives: number) => void;
  onGameOver: (won: boolean) => void;
  onGameStateChange: (state: GameState) => void;
}

interface GameData {
  corgi: Corgi;
  paddle: Paddle;
  bricks: Brick[];
  particles: Particle[];
  trails: Trail[];
  screenShake: number;
  score: number;
  level: number;
  lives: number;
  corgiSpeed: number;
  gameState: GameState;
}

function createBricks(corgiSpeed?: number): Brick[] {
  const bricks: Brick[] = [];
  const speed = corgiSpeed ?? CONFIG.corgiSpeed;
  void speed; // bricks don't depend on speed, just on layout
  for (let row = 0; row < CONFIG.brickRows; row++) {
    for (let col = 0; col < CONFIG.brickCols; col++) {
      bricks.push({
        x: CONFIG.brickOffsetLeft + col * (CONFIG.brickWidth + CONFIG.brickPadding),
        y: CONFIG.brickOffsetTop + row * (CONFIG.brickHeight + CONFIG.brickPadding),
        width: CONFIG.brickWidth,
        height: CONFIG.brickHeight,
        color: COLORS.brickColors[row % COLORS.brickColors.length],
        alive: true,
        points: (CONFIG.brickRows - row) * 10,
        row,
        col,
        semitone: brickSemitone(row, col),
      });
    }
  }
  return bricks;
}

function createInitialGameData(): GameData {
  return {
    paddle: {
      x: CONFIG.canvasWidth / 2 - CONFIG.paddleWidth / 2,
      y: CONFIG.canvasHeight - 40,
      width: CONFIG.paddleWidth,
      height: CONFIG.paddleHeight,
    },
    corgi: {
      x: CONFIG.canvasWidth / 2,
      y: CONFIG.canvasHeight - 80,
      vx: CONFIG.corgiSpeed * (Math.random() > 0.5 ? 1 : -1),
      vy: -CONFIG.corgiSpeed,
      radius: CONFIG.corgiRadius,
      rotation: 0,
      wobble: 0,
    },
    bricks: createBricks(),
    particles: [],
    trails: [],
    screenShake: 0,
    score: 0,
    level: 1,
    lives: CONFIG.maxLives,
    corgiSpeed: CONFIG.corgiSpeed,
    gameState: 'start',
  };
}

function createParticles(x: number, y: number, color: string, count: number): Particle[] {
  const ps: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 4 + 2;
    ps.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color,
      size: Math.random() * 6 + 3,
      life: 1,
    });
  }
  return ps;
}

export function GameCanvas({
  gameState,
  onScoreChange,
  onLevelChange,
  onLivesChange,
  onGameOver,
  onGameStateChange,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameDataRef = useRef<GameData>(createInitialGameData());
  const animFrameRef = useRef<number>(0);

  // Sync gameState from parent into ref
  useEffect(() => {
    gameDataRef.current.gameState = gameState;
  }, [gameState]);

  const resetCorgi = useCallback((g: GameData) => {
    g.corgi = {
      x: CONFIG.canvasWidth / 2,
      y: CONFIG.canvasHeight - 80,
      vx: g.corgiSpeed * (Math.random() > 0.5 ? 1 : -1),
      vy: -g.corgiSpeed,
      radius: CONFIG.corgiRadius,
      rotation: 0,
      wobble: 0,
    };
  }, []);

  const startGame = useCallback(() => {
    const g = gameDataRef.current;
    g.score = 0;
    g.level = 1;
    g.lives = CONFIG.maxLives;
    g.corgiSpeed = CONFIG.corgiSpeed;
    g.particles = [];
    g.trails = [];
    g.screenShake = 0;
    g.bricks = createBricks();
    g.paddle = {
      x: CONFIG.canvasWidth / 2 - CONFIG.paddleWidth / 2,
      y: CONFIG.canvasHeight - 40,
      width: CONFIG.paddleWidth,
      height: CONFIG.paddleHeight,
    };
    resetCorgi(g);
    g.gameState = 'playing';

    onScoreChange(0);
    onLevelChange(1);
    onLivesChange(CONFIG.maxLives);
    onGameStateChange('playing');
  }, [onScoreChange, onLevelChange, onLivesChange, onGameStateChange, resetCorgi]);

  // Expose startGame to parent via a custom event on the canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handler = () => startGame();
    canvas.addEventListener('startgame', handler);
    return () => canvas.removeEventListener('startgame', handler);
  }, [startGame]);

  // Input handling
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const mouseX = (e.clientX - rect.left) * scaleX;
      const g = gameDataRef.current;
      g.paddle.x = Math.max(0, Math.min(canvas.width - g.paddle.width, mouseX - g.paddle.width / 2));
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const touchX = (e.touches[0].clientX - rect.left) * scaleX;
      const g = gameDataRef.current;
      g.paddle.x = Math.max(0, Math.min(canvas.width - g.paddle.width, touchX - g.paddle.width / 2));
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const g = gameDataRef.current;
      if (e.key === 'ArrowLeft') {
        g.paddle.x = Math.max(0, g.paddle.x - CONFIG.paddleSpeed);
      } else if (e.key === 'ArrowRight') {
        g.paddle.x = Math.min(CONFIG.canvasWidth - g.paddle.width, g.paddle.x + CONFIG.paddleSpeed);
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = CONFIG.canvasWidth;
    canvas.height = CONFIG.canvasHeight;

    const update = () => {
      const g = gameDataRef.current;
      if (g.gameState !== 'playing') return;

      const { corgi, paddle } = g;

      // Move corgi
      corgi.x += corgi.vx;
      corgi.y += corgi.vy;
      corgi.rotation += corgi.vx * 0.02;
      corgi.wobble += 0.15;

      // Wall collisions
      if (corgi.x - corgi.radius <= 0 || corgi.x + corgi.radius >= CONFIG.canvasWidth) {
        corgi.vx *= -1;
        corgi.x = Math.max(corgi.radius, Math.min(CONFIG.canvasWidth - corgi.radius, corgi.x));
        soundSystem.playYip();
        g.screenShake = Math.min(g.screenShake + 3, 15);
      }
      if (corgi.y - corgi.radius <= 0) {
        corgi.vy *= -1;
        corgi.y = corgi.radius;
        soundSystem.playYip();
        g.screenShake = Math.min(g.screenShake + 3, 15);
      }

      // Bottom - lose life
      if (corgi.y + corgi.radius >= CONFIG.canvasHeight) {
        g.lives--;
        onLivesChange(g.lives);
        soundSystem.playSadWhimper();
        g.screenShake = Math.min(g.screenShake + 10, 15);

        if (g.lives <= 0) {
          g.gameState = 'gameover';
          onGameOver(false);
          onGameStateChange('gameover');
          soundSystem.playGameOver();
          return;
        } else {
          corgi.x = paddle.x + paddle.width / 2;
          corgi.y = CONFIG.canvasHeight - 80;
          corgi.vx = g.corgiSpeed * (Math.random() > 0.5 ? 1 : -1);
          corgi.vy = -g.corgiSpeed;
        }
        return;
      }

      // Paddle collision
      if (
        corgi.vy > 0 &&
        corgi.y + corgi.radius >= paddle.y &&
        corgi.y - corgi.radius <= paddle.y + paddle.height &&
        corgi.x >= paddle.x &&
        corgi.x <= paddle.x + paddle.width
      ) {
        const hitPos = (corgi.x - paddle.x) / paddle.width;
        const angle = (hitPos - 0.5) * Math.PI * 0.7;
        const speed = Math.sqrt(corgi.vx * corgi.vx + corgi.vy * corgi.vy);

        corgi.vx = Math.sin(angle) * speed;
        corgi.vy = -Math.abs(Math.cos(angle) * speed);
        corgi.y = paddle.y - corgi.radius;

        soundSystem.playHappyBark();
        g.screenShake = Math.min(g.screenShake + 5, 15);
        g.particles.push(...createParticles(corgi.x, corgi.y, COLORS.paddle, 8));
      }

      // Brick collisions
      for (const brick of g.bricks) {
        if (!brick.alive) continue;

        if (
          corgi.x + corgi.radius > brick.x &&
          corgi.x - corgi.radius < brick.x + brick.width &&
          corgi.y + corgi.radius > brick.y &&
          corgi.y - corgi.radius < brick.y + brick.height
        ) {
          brick.alive = false;
          g.score += brick.points;
          onScoreChange(g.score);

          // Play this brick's unique semitone bark
          soundSystem.playBrickHit(brick.semitone);

          // Collision side
          const overlapLeft = corgi.x + corgi.radius - brick.x;
          const overlapRight = brick.x + brick.width - (corgi.x - corgi.radius);
          const overlapTop = corgi.y + corgi.radius - brick.y;
          const overlapBottom = brick.y + brick.height - (corgi.y - corgi.radius);

          const minOverlapX = Math.min(overlapLeft, overlapRight);
          const minOverlapY = Math.min(overlapTop, overlapBottom);

          if (minOverlapX < minOverlapY) {
            corgi.vx *= -1;
          } else {
            corgi.vy *= -1;
          }

          g.particles.push(
            ...createParticles(
              brick.x + brick.width / 2,
              brick.y + brick.height / 2,
              brick.color,
              CONFIG.particleCount,
            ),
          );
          g.screenShake = Math.min(g.screenShake + 4, 15);
          break;
        }
      }

      // Check win
      if (g.bricks.every((b) => !b.alive)) {
        g.level++;
        g.corgiSpeed += 0.5;
        onLevelChange(g.level);
        soundSystem.playCelebration();
        g.bricks = createBricks();
        resetCorgi(g);
      }

      // Update particles
      g.particles = g.particles.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15;
        p.life -= 0.02;
        return p.life > 0;
      });

      // Update trails
      g.trails.push({ x: corgi.x, y: corgi.y, life: 1 });
      g.trails = g.trails.filter((t) => {
        t.life -= 0.05;
        return t.life > 0;
      });

      // Decay screen shake
      g.screenShake *= 0.9;
    };

    const render = () => {
      const g = gameDataRef.current;

      ctx.save();

      if (g.screenShake > 0.5) {
        ctx.translate(
          (Math.random() - 0.5) * g.screenShake,
          (Math.random() - 0.5) * g.screenShake,
        );
      }

      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);

      drawBackground(ctx, CONFIG.canvasWidth, CONFIG.canvasHeight);
      drawTrails(ctx, g.trails, CONFIG.corgiRadius);
      drawBricks(ctx, g.bricks);
      drawParticles(ctx, g.particles);
      drawPaddle(ctx, g.paddle);

      if (g.gameState === 'playing') {
        drawCorgi(ctx, g.corgi);
      }

      ctx.restore();
    };

    const loop = () => {
      update();
      render();
      animFrameRef.current = requestAnimationFrame(loop);
    };

    // Initial render (for start screen background)
    render();

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [onScoreChange, onLevelChange, onLivesChange, onGameOver, onGameStateChange, resetCorgi]);

  return <canvas ref={canvasRef} />;
}
