import { CONFIG } from '../lib/gameConfig';
import { CorgiSVG } from './CorgiSVG';

interface HeaderProps {
  score: number;
  level: number;
  lives: number;
}

export function Header({ score, level, lives }: HeaderProps) {
  return (
    <div className="header">
      <h1 className="title">Corgi Breaker</h1>
      <div className="stats">
        <div className="stat">
          <span className="stat-label">Score</span>
          <span className="stat-value">{score}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Level</span>
          <span className="stat-value">{level}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Lives</span>
          <div className="lives-display">
            {Array.from({ length: CONFIG.maxLives }, (_, i) => (
              <div key={i} className={`life-icon${i >= lives ? ' lost' : ''}`}>
                <CorgiSVG />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
