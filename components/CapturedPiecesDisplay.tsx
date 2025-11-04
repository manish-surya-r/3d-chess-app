// FIX: Added a triple-slash directive to include type definitions for @react-three/fiber, resolving the TypeScript error for the unrecognized <group> JSX element.
/// <reference types="@react-three/fiber" />
import React from 'react';
// FIX: Imported GameStatus and PlayerColor to use in props.
import { CapturedPieces, GameStatus, PlayerColor } from '../types';
import ChessPiece from './ChessPiece';

interface CapturedPiecesDisplayProps {
  capturedPieces: CapturedPieces;
  // FIX: Added gameStatus and currentPlayer to props. These are needed by the child ChessPiece component.
  gameStatus: GameStatus;
  currentPlayer: PlayerColor;
}

const TILE_SIZE = 1.2;
const BOARD_SIZE = 8;
const GRAVEYARD_OFFSET = (BOARD_SIZE * TILE_SIZE) / 2 + TILE_SIZE;

const CapturedPiecesDisplay = ({ capturedPieces, gameStatus, currentPlayer }: CapturedPiecesDisplayProps) => {
  return (
    <group>
      {/* White's captured pieces (taken by black) */}
      {capturedPieces.white.map((piece, index) => {
        const x = -GRAVEYARD_OFFSET - Math.floor(index / 8);
        const z = (index % 8) * TILE_SIZE - (BOARD_SIZE * TILE_SIZE) / 2 + TILE_SIZE / 2;
        // FIX: Passed missing gameStatus and currentPlayer props to ChessPiece.
        return <ChessPiece key={`cap-w-${piece.id}`} piece={piece} position={[x, 0.1, z]} gameStatus={gameStatus} currentPlayer={currentPlayer} />;
      })}
      {/* Black's captured pieces (taken by white) */}
      {capturedPieces.black.map((piece, index) => {
        const x = GRAVEYARD_OFFSET + Math.floor(index / 8);
        const z = (index % 8) * TILE_SIZE - (BOARD_SIZE * TILE_SIZE) / 2 + TILE_SIZE / 2;
        // FIX: Passed missing gameStatus and currentPlayer props to ChessPiece.
        return <ChessPiece key={`cap-b-${piece.id}`} piece={piece} position={[x, 0.1, z]} gameStatus={gameStatus} currentPlayer={currentPlayer} />;
      })}
    </group>
  );
};

export default CapturedPiecesDisplay;
