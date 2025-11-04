export type PlayerColor = 'white' | 'black';

export enum PieceType {
  Pawn = 'pawn',
  Rook = 'rook',
  Knight = 'knight',
  Bishop = 'bishop',
  Queen = 'queen',
  King = 'king',
}

export interface Piece {
  id: string;
  type: PieceType;
  color: PlayerColor;
  hasMoved: boolean;
}

export type BoardState = (Piece | null)[][];

export interface Move {
  from: [number, number];
  to: [number, number];
  piece: Piece;
  capturedPiece: Piece | null;
}

export type GameMode = 'pvc' | 'pvp' | null;
export type GameStatus = 'inactive' | 'playing' | 'check' | 'checkmate' | 'stalemate' | 'timeout';
export type AILevel = 1 | 2 | 3;
export type TimeLimit = 0 | 15 | 30 | 45 | 60; // in minutes, 0 is no limit

export interface CapturedPieces {
  white: Piece[];
  black: Piece[];
}
