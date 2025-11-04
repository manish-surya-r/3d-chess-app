import { Piece, PieceType, PlayerColor, BoardState, Move, AILevel } from '../types';

const PIECE_ORDER: PieceType[] = [
  PieceType.Rook, PieceType.Knight, PieceType.Bishop, PieceType.Queen,
  PieceType.King, PieceType.Bishop, PieceType.Knight, PieceType.Rook
];

export const getInitialBoard = (): BoardState => {
  const board: BoardState = Array(8).fill(null).map(() => Array(8).fill(null));

  for (let i = 0; i < 8; i++) {
    board[1][i] = { id: `bp-${i}`, type: PieceType.Pawn, color: 'black', hasMoved: false };
    board[6][i] = { id: `wp-${i}`, type: PieceType.Pawn, color: 'white', hasMoved: false };
    board[0][i] = { id: `b-${PIECE_ORDER[i]}-${i}`, type: PIECE_ORDER[i], color: 'black', hasMoved: false };
    board[7][i] = { id: `w-${PIECE_ORDER[i]}-${i}`, type: PIECE_ORDER[i], color: 'white', hasMoved: false };
  }

  return board;
};

const isOutOfBounds = (row: number, col: number) => row < 0 || row >= 8 || col < 0 || col >= 8;

const getPawnMoves = (row: number, col: number, piece: Piece, board: BoardState): [number, number][] => {
  const moves: [number, number][] = [];
  const direction = piece.color === 'white' ? -1 : 1;
  const startRow = piece.color === 'white' ? 6 : 1;

  if (!isOutOfBounds(row + direction, col) && !board[row + direction][col]) {
    moves.push([row + direction, col]);
  }

  if (row === startRow && !board[row + direction][col] && !board[row + 2 * direction][col]) {
    moves.push([row + 2 * direction, col]);
  }

  const captureCols = [col - 1, col + 1];
  for (const c of captureCols) {
    if (!isOutOfBounds(row + direction, c) && board[row + direction][c] && board[row + direction][c]?.color !== piece.color) {
      moves.push([row + direction, c]);
    }
  }

  return moves;
};

const getRookMoves = (row: number, col: number, piece: Piece, board: BoardState): [number, number][] => {
  const moves: [number, number][] = [];
  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  for (const [dr, dc] of directions) {
    for (let i = 1; i < 8; i++) {
      const newRow = row + i * dr;
      const newCol = col + i * dc;
      if (isOutOfBounds(newRow, newCol)) break;
      if (board[newRow][newCol]) {
        if (board[newRow][newCol]?.color !== piece.color) moves.push([newRow, newCol]);
        break;
      }
      moves.push([newRow, newCol]);
    }
  }
  return moves;
};

const getKnightMoves = (row: number, col: number, piece: Piece, board: BoardState): [number, number][] => {
  const moves: [number, number][] = [];
  const directions = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];

  for (const [dr, dc] of directions) {
    const newRow = row + dr;
    const newCol = col + dc;
    if (!isOutOfBounds(newRow, newCol) && (!board[newRow][newCol] || board[newRow][newCol]?.color !== piece.color)) {
      moves.push([newRow, newCol]);
    }
  }
  return moves;
};

const getBishopMoves = (row: number, col: number, piece: Piece, board: BoardState): [number, number][] => {
    const moves: [number, number][] = [];
    const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

    for (const [dr, dc] of directions) {
        for (let i = 1; i < 8; i++) {
            const newRow = row + i * dr;
            const newCol = col + i * dc;
            if (isOutOfBounds(newRow, newCol)) break;
            if (board[newRow][newCol]) {
                if (board[newRow][newCol]?.color !== piece.color) moves.push([newRow, newCol]);
                break;
            }
            moves.push([newRow, newCol]);
        }
    }
    return moves;
};

const getQueenMoves = (row: number, col: number, piece: Piece, board: BoardState): [number, number][] => {
  return [...getRookMoves(row, col, piece, board), ...getBishopMoves(row, col, piece, board)];
};

const getKingMoves = (row: number, col: number, piece: Piece, board: BoardState): [number, number][] => {
  const moves: [number, number][] = [];
  const directions = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

  for (const [dr, dc] of directions) {
    const newRow = row + dr;
    const newCol = col + dc;
    if (!isOutOfBounds(newRow, newCol) && (!board[newRow][newCol] || board[newRow][newCol]?.color !== piece.color)) {
      moves.push([newRow, newCol]);
    }
  }
  return moves;
};

const getRawMovesUnsafe = (row: number, col: number, piece: Piece, board: BoardState): [number, number][] => {
  switch (piece.type) {
    case PieceType.Pawn:
        const moves: [number, number][] = [];
        const direction = piece.color === 'white' ? -1 : 1;
        const captureCols = [col - 1, col + 1];
        for (const c of captureCols) {
            if (!isOutOfBounds(row + direction, c)) moves.push([row + direction, c]);
        }
        return moves;
    case PieceType.Rook:   return getRookMoves(row, col, piece, board);
    case PieceType.Knight: return getKnightMoves(row, col, piece, board);
    case PieceType.Bishop: return getBishopMoves(row, col, piece, board);
    case PieceType.Queen:  return getQueenMoves(row, col, piece, board);
    case PieceType.King:   return getKingMoves(row, col, piece, board);
    default: return [];
  }
}

const findKing = (color: PlayerColor, board: BoardState): [number, number] | null => {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece?.type === PieceType.King && piece.color === color) return [r, c];
        }
    }
    return null;
};

// FIX: Changed signature to accept a partial move object. This resolves type errors in multiple call sites (getValidMoves, useGameLogic) where a full Move object wasn't available or necessary.
export const applyMove = (board: BoardState, move: Pick<Move, 'from' | 'to'>): { newBoard: BoardState; capturedPiece: Piece | null; } => {
  const newBoard = board.map(r => [...r]);
  const piece = newBoard[move.from[0]][move.from[1]];
  const capturedPiece = newBoard[move.to[0]][move.to[1]];
  
  if (piece) {
    newBoard[move.to[0]][move.to[1]] = { ...piece, hasMoved: true };
    newBoard[move.from[0]][move.from[1]] = null;
  }
  return { newBoard, capturedPiece };
};

export const isKingInCheck = (kingColor: PlayerColor, board: BoardState): boolean => {
    const kingPos = findKing(kingColor, board);
    if (!kingPos) return false;

    const opponentColor = kingColor === 'white' ? 'black' : 'white';
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece?.color === opponentColor) {
                const moves = getRawMovesUnsafe(r, c, piece, board);
                if (moves.some(m => m[0] === kingPos[0] && m[1] === kingPos[1])) return true;
            }
        }
    }
    return false;
};

export const getValidMoves = (row: number, col: number, board: BoardState): [number, number][] => {
  const piece = board[row][col];
  if (!piece) return [];
  
  let moves: [number, number][] = [];
  switch (piece.type) {
    case PieceType.Pawn: moves = getPawnMoves(row, col, piece, board); break;
    case PieceType.Rook: moves = getRookMoves(row, col, piece, board); break;
    case PieceType.Knight: moves = getKnightMoves(row, col, piece, board); break;
    case PieceType.Bishop: moves = getBishopMoves(row, col, piece, board); break;
    case PieceType.Queen: moves = getQueenMoves(row, col, piece, board); break;
    case PieceType.King: moves = getKingMoves(row, col, piece, board); break;
  }

  return moves.filter(move => !isKingInCheck(piece.color, applyMove(board, { from: [row, col], to: move }).newBoard));
};


export const getGameStatus = (currentPlayer: PlayerColor, board: BoardState): 'playing' | 'check' | 'checkmate' | 'stalemate' => {
  const inCheck = isKingInCheck(currentPlayer, board);
  
  let hasValidMoves = false;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece?.color === currentPlayer && getValidMoves(r, c, board).length > 0) {
        hasValidMoves = true;
        break;
      }
    }
    if (hasValidMoves) break;
  }

  if (!hasValidMoves) return inCheck ? 'checkmate' : 'stalemate';
  return inCheck ? 'check' : 'playing';
};

const pieceValues = { [PieceType.Pawn]: 1, [PieceType.Knight]: 3, [PieceType.Bishop]: 3, [PieceType.Rook]: 5, [PieceType.Queen]: 9, [PieceType.King]: 0 };

const getAllPossibleMoves = (board: BoardState, color: PlayerColor): Move[] => {
    const moves: Move[] = [];
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece?.color === color) {
                const validMoves = getValidMoves(r, c, board);
                for (const to of validMoves) {
                    // FIX: Argument of type '{ from: [number, number]; to: [number, number]; }' is not assignable to parameter of type 'Move'.
                    moves.push({ from: [r, c], to, piece, capturedPiece: board[to[0]][to[1]] });
                }
            }
        }
    }
    return moves;
};

const evaluateBoard = (board: BoardState): number => {
    let score = 0;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece) {
                const value = pieceValues[piece.type];
                score += piece.color === 'white' ? value : -value;
            }
        }
    }
    return score;
};


export const getAIMove = (board: BoardState, aiColor: PlayerColor, level: AILevel): Move | null => {
    const possibleMoves = getAllPossibleMoves(board, aiColor);
    if (possibleMoves.length === 0) return null;

    if (level === 1) {
        return possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
    }

    if (level === 2) {
        const scoredMoves = possibleMoves.map(move => {
            let score = 0;
            const targetPiece = board[move.to[0]][move.to[1]];
            if (targetPiece) {
                score = pieceValues[targetPiece.type];
            }
            score += Math.random() * 0.1;
            return { move, score };
        }).sort((a, b) => b.score - a.score);
        
        return scoredMoves[0].move;
    }

    if (level === 3) {
        let bestMove: Move | null = null;
        let bestScore = aiColor === 'white' ? -Infinity : Infinity;

        for (const move of possibleMoves) {
            const { newBoard } = applyMove(board, move);
            const score = evaluateBoard(newBoard);

            if (aiColor === 'white') {
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = move;
                }
            } else {
                if (score < bestScore) {
                    bestScore = score;
                    bestMove = move;
                }
            }
        }
        
        const bestMoves = possibleMoves.filter(move => {
            const { newBoard } = applyMove(board, move);
            return evaluateBoard(newBoard) === bestScore;
        });

        return bestMoves[Math.floor(Math.random() * bestMoves.length)];
    }

    return null;
};
