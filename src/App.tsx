import { useState, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { Overlay } from './components/Overlay';
import { SoundToggle } from './components/SoundToggle';
import { GameCanvas } from './components/GameCanvas';
import { soundSystem } from './lib/soundSystem';
import type { GameState } from './lib/types';
import './App.css';

export default function App() {
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState<GameState>('start');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [gameOverWon, setGameOverWon] = useState(false);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  const handleToggleSound = useCallback(async () => {
    await soundSystem.init();
    const enabled = soundSystem.toggle();
    setSoundEnabled(enabled);
  }, []);

  const handleStart = useCallback(async () => {
    await soundSystem.init();
    soundSystem.playStartBark();
    const canvas = canvasContainerRef.current?.querySelector('canvas');
    canvas?.dispatchEvent(new Event('startgame'));
  }, []);

  const handleGameOver = useCallback((won: boolean) => {
    setGameOverWon(won);
  }, []);

  return (
    <>
      <SoundToggle enabled={soundEnabled} onToggle={handleToggleSound} />

      <div className="game-container">
        <Header score={score} level={level} lives={lives} />

        <div style={{ position: 'relative' }} ref={canvasContainerRef}>
          <GameCanvas
            gameState={gameState}
            onScoreChange={setScore}
            onLevelChange={setLevel}
            onLivesChange={setLives}
            onGameOver={handleGameOver}
            onGameStateChange={setGameState}
          />

          <Overlay
            visible={gameState === 'start'}
            title="Corgi Breaker"
            subtitle="Help the corgi break all the bricks!"
            buttonText="Start Game"
            onButtonClick={handleStart}
          />

          <Overlay
            visible={gameState === 'gameover'}
            title={gameOverWon ? 'You Won!' : 'Game Over'}
            subtitle={`Final Score: ${score}`}
            buttonText="Play Again"
            onButtonClick={handleStart}
          />
        </div>

        <div className="controls-hint">Move mouse or arrow keys to control paddle</div>
      </div>
    </>
  );
}
