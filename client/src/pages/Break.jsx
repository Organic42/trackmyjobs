import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { createGame, requestDirection, stepGame } from '../game/snake.js';

const BEST_KEY = 'trackmyjobs_snake_best';
const TICK_MS = 150;

function readBest() {
  const value = Number(localStorage.getItem(BEST_KEY) || 0);
  return Number.isFinite(value) ? value : 0;
}

export default function Break() {
  const { gamePaused } = useOutletContext();
  const [game, setGame] = useState(() => createGame());
  const [best, setBest] = useState(readBest);

  useEffect(() => {
    if (game.score <= best) return;
    localStorage.setItem(BEST_KEY, String(game.score));
    setBest(game.score);
  }, [game.score, best]);

  useEffect(() => {
    if (game.status !== 'running') return undefined;
    const timer = window.setInterval(() => {
      setGame((current) => stepGame(current));
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [game.status]);

  useEffect(() => {
    if (!gamePaused) return;
    setGame((current) =>
      current.status === 'running' ? { ...current, status: 'paused' } : current,
    );
  }, [gamePaused]);

  useEffect(() => {
    function onVisibilityChange() {
      if (document.hidden) {
        setGame((current) =>
          current.status === 'running' ? { ...current, status: 'paused' } : current,
        );
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      if (gamePaused) return;
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.target instanceof Element) {
        if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      }

      const key = event.key.toLowerCase();
      const directionByKey = {
        arrowup: 'up',
        w: 'up',
        arrowdown: 'down',
        s: 'down',
        arrowleft: 'left',
        a: 'left',
        arrowright: 'right',
        d: 'right',
      };
      const direction = directionByKey[key];
      if (!direction) return;
      if (game.status === 'running') event.preventDefault();
      setGame((current) =>
        current.status === 'running' ? requestDirection(current, direction) : current,
      );
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [game.status, gamePaused]);

  function start() {
    if (game.status === 'gameover') {
      setGame(createGame({ random: Math.random, status: 'running' }));
      return;
    }
    setGame((current) => ({ ...current, status: 'running' }));
  }

  function pause() {
    setGame((current) => ({
      ...current,
      status: current.status === 'running' ? 'paused' : 'running',
    }));
  }

  function restart() {
    setGame(createGame({ random: Math.random, status: 'running' }));
  }

  function changeDirection(direction) {
    setGame((current) =>
      current.status === 'running' ? requestDirection(current, direction) : current,
    );
  }

  const cells = [];
  for (let y = 0; y < game.height; y += 1) {
    for (let x = 0; x < game.width; x += 1) {
      const snakeIndex = game.snake.findIndex((cell) => cell.x === x && cell.y === y);
      const isReply = game.reply?.x === x && game.reply?.y === y;
      const isToken = game.followUpToken?.x === x && game.followUpToken?.y === y;
      cells.push(
        <span
          key={`${x}-${y}`}
          className={[
            'break-cell',
            snakeIndex === 0 ? 'is-snake-head' : '',
            snakeIndex > 0 ? 'is-snake' : '',
            isReply ? 'is-reply' : '',
            isToken ? 'is-follow-up' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        />,
      );
    }
  }

  return (
    <div className="break-page">
      <div className="break-head">
        <div>
          <p className="hint">Take a break</p>
          <h1>While replies are quiet</h1>
        </div>
        <div className="break-score">
          <span>
            Score <strong>{game.score}</strong>
          </span>
          <span>
            Best <strong>{best}</strong>
          </span>
        </div>
      </div>

      <div className="break-layout">
        <div className="break-board-wrap card">
          <div className="break-board" aria-label="Snake game board">
            {cells}
          </div>
        </div>

        <aside className="break-side card">
          <p className="break-status">
            {game.status === 'gameover'
              ? 'Game over'
              : game.status === 'paused'
                ? 'Paused'
                : game.status === 'running'
                  ? 'Playing'
                  : 'Ready when you are'}
          </p>
          <p className="hint">
            Every 3 replies, a follow-up token appears; it trims one segment (never below your
            starting length) and earns 25 bonus points.
          </p>
          <div className="break-actions">
            {game.status === 'ready' && (
              <button className="btn" onClick={start}>
                Start
              </button>
            )}
            {game.status === 'gameover' && (
              <button className="btn" onClick={start}>
                Play again
              </button>
            )}
            {game.status !== 'ready' && game.status !== 'gameover' && (
              <button className="btn btn-outline" onClick={pause}>
                {game.status === 'paused' ? 'Resume' : 'Pause'}
              </button>
            )}
            {(game.status === 'running' || game.status === 'paused') && (
              <button className="btn btn-outline" onClick={restart}>
                Restart
              </button>
            )}
          </div>

          <div className="break-controls" aria-label="Directional controls">
            <button
              className="break-control"
              aria-label="Move up"
              onClick={() => changeDirection('up')}
            >
              ↑
            </button>
            <button
              className="break-control"
              aria-label="Move left"
              onClick={() => changeDirection('left')}
            >
              ←
            </button>
            <button
              className="break-control"
              aria-label="Move down"
              onClick={() => changeDirection('down')}
            >
              ↓
            </button>
            <button
              className="break-control"
              aria-label="Move right"
              onClick={() => changeDirection('right')}
            >
              →
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
