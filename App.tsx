import React from 'react';
import useGameLogic from './hooks/useGameLogic';
import ThreeScene from './components/ThreeScene';
import UI from './components/UI';

export default function App() {
  const {
    board,
    gameMode,
    gameStatus,
    currentPlayer,
    history,
    selectedPiece,
    validMoves,
    playerColor,
    capturedPieces,
    whiteTime,
    blackTime,
    // FIX: Destructured timeLimit to pass it down to the UI component.
    timeLimit,
    handleCellClick,
    handleGameModeSelect,
    handleStartGame,
    handleUndo,
    handleRestart,
    handleGoHome,
  } = useGameLogic();

  return (
    <main className="relative w-screen h-screen overflow-hidden">
      <ThreeScene
        board={board}
        onCellClick={handleCellClick}
        selectedPiece={selectedPiece}
        validMoves={validMoves}
        lastMove={history.length > 0 ? history[history.length - 1] : null}
        capturedPieces={capturedPieces}
        gameStatus={gameStatus}
        currentPlayer={currentPlayer}
      />
      <UI
        gameMode={gameMode}
        gameStatus={gameStatus}
        currentPlayer={currentPlayer}
        playerColor={playerColor}
        onGameModeSelect={handleGameModeSelect}
        onStartGame={handleStartGame}
        onUndo={handleUndo}
        onRestart={handleRestart}
        onGoHome={handleGoHome}
        historyCount={history.length}
        whiteTime={whiteTime}
        blackTime={blackTime}
        // FIX: Passed timeLimit prop to UI component.
        timeLimit={timeLimit}
      />
    </main>
  );
}
