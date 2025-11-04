import React, { useState } from 'react';
import { GameMode, GameStatus, PlayerColor, AILevel, TimeLimit } from '../types';

interface UIProps {
  gameMode: GameMode;
  gameStatus: GameStatus;
  currentPlayer: PlayerColor;
  playerColor: PlayerColor | null;
  onGameModeSelect: (mode: 'pvc' | 'pvp') => void;
  onStartGame: (options: { playerColor: PlayerColor; aiLevel: AILevel; timeLimit: TimeLimit }) => void;
  onUndo: () => void;
  onRestart: () => void;
  onGoHome: () => void;
  historyCount: number;
  whiteTime: number;
  blackTime: number;
  // FIX: Added timeLimit to props to control timer visibility.
  timeLimit: TimeLimit;
}

const formatTime = (seconds: number) => {
  if (seconds <= 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const Timer = ({ time, isTurn }: { time: number; isTurn: boolean }) => (
  <div className={`px-4 py-2 rounded-md transition ${isTurn ? 'bg-sky-500/80 text-white' : 'bg-slate-900/50 text-slate-300'}`}>
    <span className="text-2xl font-mono font-bold">{formatTime(time)}</span>
  </div>
);

const GameStatusDisplay = ({ status, player, playerColor, gameMode, whiteTime, blackTime }: { status: GameStatus, player: PlayerColor, playerColor: PlayerColor | null, gameMode: GameMode, whiteTime: number, blackTime: number }) => {
  if (status === 'inactive') return null;
  let message = '';
  
  const getWinner = () => {
    if (status === 'checkmate') return player === 'white' ? 'black' : 'white';
    if (status === 'timeout') return whiteTime === 0 ? 'black' : 'white';
    return null;
  }
  
  const winner = getWinner();

  switch (status) {
    case 'playing': message = `${player.charAt(0).toUpperCase() + player.slice(1)}'s Turn`; break;
    case 'check': message = `${player.charAt(0).toUpperCase() + player.slice(1)} is in Check!`; break;
    case 'checkmate':
    case 'timeout':
        const reason = status === 'checkmate' ? 'Checkmate!' : "Time's Up!";
        if (gameMode === 'pvc' && playerColor) {
            message = winner === playerColor ? `${reason} You Won!` : `${reason} You Lost.`;
        } else {
            message = `${reason} ${winner!.charAt(0).toUpperCase() + winner!.slice(1)} Wins!`;
        }
        break;
    case 'stalemate': message = 'Stalemate! Game is a Draw.'; break;
  }

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900/50 backdrop-blur-sm text-white px-6 py-2 rounded-lg shadow-lg text-center" aria-live="polite">
      <p className="text-xl font-bold">{message}</p>
    </div>
  );
};

const GameSetup = ({ onStartGame, mode }: { onStartGame: UIProps['onStartGame'], mode: GameMode }) => {
    const [color, setColor] = useState<PlayerColor>('white');
    const [level, setLevel] = useState<AILevel>(2);
    const [timeLimit, setTimeLimit] = useState<TimeLimit>(15);
    const timeOptions: TimeLimit[] = [0, 15, 30, 45, 60];

    return (
        <div className="absolute inset-0 bg-black/70 flex flex-col justify-center items-center text-white z-10 animate-fade-in">
            <h2 className="text-4xl font-bold mb-8">{mode === 'pvc' ? 'Computer vs. You' : 'Friend vs. Friend'} Setup</h2>
            
            {mode === 'pvc' && (
              <>
              <div className="mb-6">
                  <p className="text-lg font-semibold mb-3 text-center">Choose your color:</p>
                  <div className="flex gap-4">
                      <button onClick={() => setColor('white')} className={`px-6 py-3 rounded-lg font-bold transition ${color === 'white' ? 'bg-sky-500 scale-110 shadow-lg' : 'bg-slate-700 hover:bg-slate-600'}`}>Play as White</button>
                      <button onClick={() => setColor('black')} className={`px-6 py-3 rounded-lg font-bold transition ${color === 'black' ? 'bg-sky-500 scale-110 shadow-lg' : 'bg-slate-700 hover:bg-slate-600'}`}>Play as Black</button>
                  </div>
              </div>
              <div className="mb-8">
                  <p className="text-lg font-semibold mb-3 text-center">Choose AI difficulty:</p>
                  <div className="flex gap-4">
                      {(['Easy', 'Medium', 'Hard'] as const).map((levelName, index) => (
                          <button key={levelName} onClick={() => setLevel((index + 1) as AILevel)} className={`px-6 py-3 rounded-lg font-bold transition ${level === (index + 1) ? 'bg-purple-500 scale-110 shadow-lg' : 'bg-slate-700 hover:bg-slate-600'}`}>
                              {levelName}
                          </button>
                      ))}
                  </div>
              </div>
              </>
            )}
            
            <div className="mb-8">
                <p className="text-lg font-semibold mb-3 text-center">Set time limit:</p>
                <div className="flex gap-4">
                    {timeOptions.map(time => (
                        <button key={time} onClick={() => setTimeLimit(time)} className={`px-6 py-3 rounded-lg font-bold transition ${timeLimit === time ? 'bg-amber-500 scale-110 shadow-lg' : 'bg-slate-700 hover:bg-slate-600'}`}>
                            {time === 0 ? 'None' : `${time} min`}
                        </button>
                    ))}
                </div>
            </div>
            
            <button
                onClick={() => onStartGame({ playerColor: color, aiLevel: level, timeLimit })}
                className="px-10 py-4 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-lg shadow-lg transition-transform transform hover:scale-105"
            >
                Start Game
            </button>
        </div>
    );
};

export default function UI({ gameMode, gameStatus, currentPlayer, playerColor, onGameModeSelect, onStartGame, onUndo, onRestart, onGoHome, historyCount, whiteTime, blackTime, timeLimit }: UIProps) {
  if (!gameMode) {
    return (
      <div className="absolute inset-0 bg-black/70 flex flex-col justify-center items-center text-white z-10">
        <h1 className="text-6xl font-bold mb-2 tracking-wider">GEMINI CHESS</h1>
        <p className="text-xl text-slate-300 mb-12">Select a game mode</p>
        <div className="flex gap-6">
          <button
            onClick={() => onGameModeSelect('pvc')}
            className="px-8 py-4 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-lg shadow-lg transition-transform transform hover:scale-105"
          >
            You vs. Computer
          </button>
          <button
            onClick={() => onGameModeSelect('pvp')}
            className="px-8 py-4 bg-purple-500 hover:bg-purple-400 text-white font-bold rounded-lg shadow-lg transition-transform transform hover:scale-105"
          >
            You vs. Your Friend
          </button>
        </div>
      </div>
    );
  }
  
  if (gameStatus === 'inactive' && gameMode) {
      return <GameSetup onStartGame={onStartGame} mode={gameMode} />;
  }

  return (
    <>
      <GameStatusDisplay status={gameStatus} player={currentPlayer} playerColor={playerColor} gameMode={gameMode} whiteTime={whiteTime} blackTime={blackTime} />
      
      {timeLimit > 0 &&
        <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
            <Timer time={blackTime} isTurn={currentPlayer === 'black'} />
            <Timer time={whiteTime} isTurn={currentPlayer === 'white'} />
        </div>
      }

      <div className="absolute bottom-4 left-4 flex gap-4 z-10">
        <button
            onClick={onGoHome}
            className="px-6 py-2 bg-slate-700/50 backdrop-blur-sm text-white font-semibold rounded-md hover:bg-slate-600/50"
          >
            Home
        </button>
        <button
          onClick={onUndo}
          disabled={historyCount === 0 || gameStatus === 'checkmate' || gameStatus === 'stalemate' || gameStatus === 'timeout'}
          className="px-6 py-2 bg-slate-700/50 backdrop-blur-sm text-white font-semibold rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-600/50"
          aria-label="Undo last move"
        >
          Undo
        </button>
        <button
          onClick={onRestart}
          className="px-6 py-2 bg-slate-700/50 backdrop-blur-sm text-white font-semibold rounded-md hover:bg-slate-600/50"
        >
          Restart
        </button>
      </div>
    </>
  );
}
