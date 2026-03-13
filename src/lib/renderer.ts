import type { Brick, Corgi, Paddle, Particle, Trail } from './types';
import { COLORS } from './gameConfig';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
}

export function drawBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;
  for (let i = 0; i < w; i += 40) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, h);
    ctx.stroke();
  }
  for (let i = 0; i < h; i += 40) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(w, i);
    ctx.stroke();
  }
}

export function drawTrails(ctx: CanvasRenderingContext2D, trails: Trail[], corgiRadius: number) {
  for (const trail of trails) {
    ctx.beginPath();
    ctx.arc(trail.x, trail.y, corgiRadius * trail.life * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(232, 169, 81, ${trail.life * 0.3})`;
    ctx.fill();
  }
}

export function drawBricks(ctx: CanvasRenderingContext2D, bricks: Brick[]) {
  for (const brick of bricks) {
    if (!brick.alive) continue;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(brick.x + 3, brick.y + 3, brick.width, brick.height);

    // Main brick
    ctx.fillStyle = brick.color;
    ctx.beginPath();
    roundRect(ctx, brick.x, brick.y, brick.width, brick.height, 4);
    ctx.fill();

    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(brick.x + 2, brick.y + 2, brick.width - 4, 4);
  }
}

export function drawPaddle(ctx: CanvasRenderingContext2D, paddle: Paddle) {
  ctx.shadowColor = COLORS.paddleGlow;
  ctx.shadowBlur = 20;

  ctx.fillStyle = COLORS.paddle;
  ctx.beginPath();
  roundRect(ctx, paddle.x, paddle.y, paddle.width, paddle.height, 8);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.beginPath();
  roundRect(ctx, paddle.x + 4, paddle.y + 2, paddle.width - 8, 4, 2);
  ctx.fill();

  ctx.shadowBlur = 0;
}

export function drawCorgi(ctx: CanvasRenderingContext2D, corgi: Corgi) {
  ctx.save();
  ctx.translate(corgi.x, corgi.y);
  ctx.rotate(corgi.rotation);

  const w = Math.sin(corgi.wobble) * 2;

  // Body
  ctx.fillStyle = COLORS.corgiOrange;
  ctx.beginPath();
  ctx.ellipse(0, w, corgi.radius, corgi.radius * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // White belly
  ctx.fillStyle = COLORS.corgiWhite;
  ctx.beginPath();
  ctx.ellipse(0, 5 + w, corgi.radius * 0.6, corgi.radius * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  ctx.fillStyle = COLORS.corgiOrange;
  ctx.beginPath();
  ctx.ellipse(-10, -12 + w, 6, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10, -12 + w, 6, 10, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Inner ears
  ctx.fillStyle = COLORS.corgiWhite;
  ctx.beginPath();
  ctx.ellipse(-10, -10 + w, 3, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10, -10 + w, 3, 5, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#3d3d3d';
  ctx.beginPath();
  ctx.arc(-6, -3 + w, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(6, -3 + w, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Eye shine
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-7, -4 + w, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(5, -4 + w, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Nose
  ctx.fillStyle = '#3d3d3d';
  ctx.beginPath();
  ctx.ellipse(0, 4 + w, 4, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Nose shine
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.beginPath();
  ctx.arc(-1, 3 + w, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Mouth
  ctx.strokeStyle = '#3d3d3d';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 7 + w);
  ctx.lineTo(-4, 10 + w);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 7 + w);
  ctx.lineTo(4, 10 + w);
  ctx.stroke();

  // Blush
  ctx.fillStyle = 'rgba(255, 150, 150, 0.4)';
  ctx.beginPath();
  ctx.ellipse(-10, 2 + w, 4, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(10, 2 + w, 4, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  for (const p of particles) {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
