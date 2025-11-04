// FIX: Added a triple-slash directive to include type definitions for @react-three/fiber. This resolves TypeScript errors for unrecognized JSX elements like <mesh>, <boxGeometry>, and <group> used to build the chessboard.
/// <reference types="@react-three/fiber" />
import React from 'react';
import * as THREE from 'three';
import { Plane } from '@react-three/drei';
import { Move } from '../types';

const BOARD_SIZE = 8;
const TILE_SIZE = 1.2;
const HALF_BOARD = (BOARD_SIZE * TILE_SIZE) / 2 - TILE_SIZE / 2;

interface TileProps {
  position: [number, number, number];
  color: 'white' | 'black';
  onClick: () => void;
  isSelected: boolean;
  isValidMove: boolean;
  isLastMove: boolean;
}

const Tile = ({ position, color, onClick, isSelected, isValidMove, isLastMove }: TileProps) => {
  const baseColor = color === 'white' ? '#c2c2c2' : '#4a4a4a';
  const selectedColor = '#f59e0b'; // Amber-500
  const validMoveColor = '#34d399'; // Emerald-400
  const lastMoveColor = '#60a5fa'; // Blue-400

  let finalColor = baseColor;
  if (isLastMove) finalColor = lastMoveColor;
  if (isValidMove) finalColor = validMoveColor;
  if (isSelected) finalColor = selectedColor;
  
  return (
    <mesh position={position} onClick={onClick} onPointerOver={() => (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = 'auto')} receiveShadow>
      <boxGeometry args={[TILE_SIZE, 0.2, TILE_SIZE]} />
      <meshStandardMaterial color={finalColor} metalness={0.1} roughness={0.8} />
    </mesh>
  );
};

interface ChessBoardProps {
  onCellClick: (row: number, col: number) => void;
  selectedPiece: [number, number] | null;
  validMoves: [number, number][];
  lastMove: Move | null;
}

export default function ChessBoard({ onCellClick, selectedPiece, validMoves, lastMove }: ChessBoardProps) {
  const tiles = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      tiles.push(
        <Tile
          key={`${r}-${c}`}
          position={[c * TILE_SIZE - HALF_BOARD, 0, r * TILE_SIZE - HALF_BOARD]}
          color={(r + c) % 2 === 0 ? 'white' : 'black'}
          onClick={() => onCellClick(r, c)}
          isSelected={selectedPiece?.[0] === r && selectedPiece?.[1] === c}
          isValidMove={validMoves.some(m => m[0] === r && m[1] === c)}
          isLastMove={(lastMove?.from[0] === r && lastMove.from[1] === c) || (lastMove?.to[0] === r && lastMove.to[1] === c)}
        />
      );
    }
  }

  return (
    <group>
      {tiles}
      <Plane args={[BOARD_SIZE * TILE_SIZE + 2, BOARD_SIZE * TILE_SIZE + 2]} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow>
        <meshStandardMaterial color="#222" metalness={0.5} roughness={0.4} />
      </Plane>
    </group>
  );
}
