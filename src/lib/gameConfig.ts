const CANVAS_WIDTH = 800;
const BRICK_COLS = 10;
const BRICK_PADDING = 8;
const BRICK_OFFSET_LEFT = 35;
const BRICK_ROWS = 5;

export const CONFIG = {
  canvasWidth: CANVAS_WIDTH,
  canvasHeight: 600,
  paddleWidth: 120,
  paddleHeight: 16,
  paddleSpeed: 12,
  corgiRadius: 18,
  corgiSpeed: 6,
  brickRows: BRICK_ROWS,
  brickCols: BRICK_COLS,
  brickPadding: BRICK_PADDING,
  brickOffsetTop: 60,
  brickOffsetLeft: BRICK_OFFSET_LEFT,
  maxLives: 3,
  particleCount: 15,
  brickWidth:
    (CANVAS_WIDTH - BRICK_OFFSET_LEFT * 2 - BRICK_PADDING * (BRICK_COLS - 1)) / BRICK_COLS,
  brickHeight: 25,
};

export const COLORS = {
  bg: '#1a1a2e',
  paddle: '#ff6b35',
  paddleGlow: 'rgba(255, 107, 53, 0.5)',
  corgiOrange: '#e8a951',
  corgiWhite: '#fff5e6',
  corgiNose: '#3d3d3d',
  brickColors: ['#4ecdc4', '#ff6b6b', '#ffe66d', '#95e1d3', '#f38181'],
  particle: '#ffe66d',
};

/**
 * Compute a unique semitone offset for a brick at (row, col).
 * Maps across a 2-octave range (-12 to +12 semitones).
 * Top-right = highest, bottom-left = lowest.
 */
export function brickSemitone(row: number, col: number): number {
  const totalBricks = CONFIG.brickRows * CONFIG.brickCols;
  const index = (CONFIG.brickRows - 1 - row) * CONFIG.brickCols + col;
  return (index / (totalBricks - 1)) * 24 - 12;
}
