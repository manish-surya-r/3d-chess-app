import { useState, useEffect, useCallback } from 'react';
import { BoardState, PlayerColor, Move, GameMode, GameStatus, AILevel, TimeLimit, CapturedPieces, Piece } from '../types';
import * as chess from '../services/chessLogic';

const initialCaptured: CapturedPieces = { white: [], black: [] };
const initialBoard = chess.getInitialBoard();

export default function useGameLogic() {
  const [board, setBoard] = useState<BoardState>(initialBoard);
  const [gameMode, setGameMode] = useState<GameMode>(null);
  const [currentPlayer, setCurrentPlayer] = useState<PlayerColor>('white');
  const [gameStatus, setGameStatus] = useState<GameStatus>('inactive');
  const [history, setHistory] = useState<Move[]>([]);
  const [selectedPiece, setSelectedPiece] = useState<[number, number] | null>(null);
  const [validMoves, setValidMoves] = useState<[number, number][]>([]);
  const [aiLevel, setAiLevel] = useState<AILevel>(2);
  const [playerColor, setPlayerColor] = useState<PlayerColor | null>(null);
  const [timeLimit, setTimeLimit] = useState<TimeLimit>(0);
  const [whiteTime, setWhiteTime] = useState(0);
  const [blackTime, setBlackTime] = useState(0);
  const [capturedPieces, setCapturedPieces] = useState<CapturedPieces>(initialCaptured);

  const resetGameState = useCallback(() => {
    setBoard(initialBoard);
    setCurrentPlayer('white');
    setHistory([]);
    setSelectedPiece(null);
    setValidMoves([]);
    setCapturedPieces(initialCaptured);
     if (timeLimit > 0) {
      const timeInSeconds = timeLimit * 60;
      setWhiteTime(timeInSeconds);
      setBlackTime(timeInSeconds);
    } else {
      setWhiteTime(0);
      setBlackTime(0);
    }
  }, [timeLimit]);

  const handleRestart = useCallback(() => {
    resetGameState();
    setGameStatus(gameMode ? 'playing' : 'inactive');
  }, [gameMode, resetGameState]);
  
  const handleGoHome = () => {
    setGameMode(null);
    setGameStatus('inactive');
    resetGameState();
  };

  const handleGameModeSelect = (mode: GameMode) => {
    setGameMode(mode);
    setPlayerColor(null);
    setGameStatus('inactive');
  };
  
  const handleStartGame = (options: { playerColor: PlayerColor; aiLevel: AILevel; timeLimit: TimeLimit }) => {
    setPlayerColor(options.playerColor);
    setAiLevel(options.aiLevel);
    setTimeLimit(options.timeLimit);
    if (options.timeLimit > 0) {
      const timeInSeconds = options.timeLimit * 60;
      setWhiteTime(timeInSeconds);
      setBlackTime(timeInSeconds);
    } else {
      setWhiteTime(0);
      setBlackTime(0);
    }
    setGameStatus('playing');
    // a manual reset is needed here to apply time settings
    setBoard(chess.getInitialBoard());
    setCurrentPlayer('white');
    setHistory([]);
    setSelectedPiece(null);
    setValidMoves([]);
    setCapturedPieces(initialCaptured);
  };

  const makeMove = useCallback((move: Omit<Move, 'piece' | 'capturedPiece'>) => {
    const piece = board[move.from[0]][move.from[1]];
    if (!piece) return;

    const { newBoard, capturedPiece } = chess.applyMove(board, move);
    
    const moveWithDetails: Move = { ...move, piece, capturedPiece };
    setHistory(prev => [...prev, moveWithDetails]);

    if (capturedPiece) {
      setCapturedPieces(prev => ({
        ...prev,
        [capturedPiece.color]: [...prev[capturedPiece.color], capturedPiece]
      }));
    }

    setBoard(newBoard);
    setSelectedPiece(null);
    setValidMoves([]);
    
    const nextPlayer = currentPlayer === 'white' ? 'black' : 'white';
    setCurrentPlayer(nextPlayer);

    const newStatus = chess.getGameStatus(nextPlayer, newBoard);
    setGameStatus(newStatus);
  }, [board, currentPlayer]);
  
  useEffect(() => {
      if (gameStatus !== 'playing' && gameStatus !== 'check') return;
      if (timeLimit === 0) return;

      const interval = setInterval(() => {
          if (currentPlayer === 'white') {
              setWhiteTime(t => Math.max(0, t - 1));
          } else {
              setBlackTime(t => Math.max(0, t - 1));
          }
      }, 1000);
      return () => clearInterval(interval);
  }, [currentPlayer, gameStatus, timeLimit]);

  useEffect(() => {
      if (timeLimit > 0 && (whiteTime === 0 || blackTime === 0)) {
        if(gameStatus === 'playing' || gameStatus === 'check') {
            setGameStatus('timeout');
        }
      }
  }, [whiteTime, blackTime, timeLimit, gameStatus]);

  useEffect(() => {
    const aiColor = playerColor === 'white' ? 'black' : 'white';
    if (
      gameMode === 'pvc' &&
      currentPlayer === aiColor &&
      (gameStatus === 'playing' || gameStatus === 'check')
    ) {
      const timer = setTimeout(() => {
        const aiMove = chess.getAIMove(board, aiColor, aiLevel);
        if (aiMove) makeMove(aiMove);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [currentPlayer, gameMode, board, makeMove, gameStatus, playerColor, aiLevel]);


  const handleCellClick = (row: number, col: number) => {
    if (gameStatus !== 'playing' && gameStatus !== 'check') return;
    if (gameMode === 'pvc' && currentPlayer !== playerColor) return;

    if (selectedPiece && validMoves.some(m => m[0] === row && m[1] === col)) {
      makeMove({ from: selectedPiece, to: [row, col] });
    } else {
      const piece = board[row][col];
      if (piece && piece.color === currentPlayer) {
        setSelectedPiece([row, col]);
        setValidMoves(chess.getValidMoves(row, col, board));
      } else {
        setSelectedPiece(null);
        setValidMoves([]);
      }
    }
  };

  const handleUndo = () => {
    const numToUndo = gameMode === 'pvc' && history.length >= 2 ? 2 : 1;
    if (history.length < numToUndo) return;

    let currentBoard = board;
    const newHistory = history.slice(0, history.length - numToUndo);
    
    // Revert the moves
    const movesToUndo = history.slice(history.length - numToUndo).reverse();
    
    for (const move of movesToUndo) {
        let revertedBoard = currentBoard.map(r => [...r]);
        revertedBoard[move.from[0]][move.from[1]] = move.piece;
        revertedBoard[move.to[0]][move.to[1]] = move.capturedPiece;
        currentBoard = revertedBoard;
        if(move.capturedPiece){
            setCapturedPieces(prev => {
                const newCaptured = [...prev[move.capturedPiece!.color]];
                newCaptured.pop();
                return {...prev, [move.capturedPiece!.color]: newCaptured };
            });
        }
    }

    setBoard(currentBoard);
    setHistory(newHistory);

    const lastPlayer = movesToUndo[movesToUndo.length - 1].piece.color;
    setCurrentPlayer(lastPlayer);
    setGameStatus(chess.getGameStatus(lastPlayer, currentBoard));
    setSelectedPiece(null);
    setValidMoves([]);
  };

  // FIX: Added timeLimit to the returned hook values so it can be passed to the UI component.
  return { board, gameMode, gameStatus, currentPlayer, history, selectedPiece, validMoves, playerColor, capturedPieces, whiteTime, blackTime, timeLimit, handleCellClick, handleGameModeSelect, handleStartGame, handleUndo, handleRestart, handleGoHome };
}
