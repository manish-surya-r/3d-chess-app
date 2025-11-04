// FIX: Added a triple-slash directive to include type definitions for @react-three/fiber. This resolves a TypeScript error caused by the unrecognized <group> JSX element.
/// <reference types="@react-three/fiber" />
import React from 'react';
import { BoardState, GameStatus, PlayerColor } from '../types';
import ChessPiece from './ChessPiece';

interface ChessPiecesProps {
  board: BoardState;
  gameStatus: GameStatus;
  currentPlayer: PlayerColor;
}

const TILE_SIZE = 1.2;
const HALF_BOARD = (8 * TILE_SIZE) / 2 - TILE_SIZE / 2;

export default function ChessPieces({ board, gameStatus, currentPlayer }: ChessPiecesProps) {
  return (
    <group>
      {board.flatMap((row, r) =>
        row.map((piece, c) =>
          piece ? (
            <ChessPiece
              key={piece.id}
              piece={piece}
              position={[c * TILE_SIZE - HALF_BOARD, 0.1, r * TILE_SIZE - HALF_BOARD]}
              gameStatus={gameStatus}
              currentPlayer={currentPlayer}
            />
          ) : null
        )
      )}
    </group>
  );
}
