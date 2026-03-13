export interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Corgi {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  wobble: number;
}

export interface Brick {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  alive: boolean;
  points: number;
  row: number;
  col: number;
  semitone: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

export interface Trail {
  x: number;
  y: number;
  life: number;
}

export type GameState = 'start' | 'playing' | 'gameover';
