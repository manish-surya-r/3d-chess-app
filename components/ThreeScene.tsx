// FIX: Added a triple-slash directive to include type definitions for @react-three/fiber. This resolves TypeScript errors for unrecognized JSX elements like <ambientLight> and <directionalLight>, which are essential for 3D rendering.
/// <reference types="@react-three/fiber" />
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Stars, Environment } from '@react-three/drei';
import ChessBoard from './ChessBoard';
import ChessPieces from './ChessPieces';
import CapturedPiecesDisplay from './CapturedPiecesDisplay';
import { BoardState, Move, CapturedPieces, GameStatus, PlayerColor } from '../types';

interface ThreeSceneProps {
  board: BoardState;
  onCellClick: (row: number, col: number) => void;
  selectedPiece: [number, number] | null;
  validMoves: [number, number][];
  lastMove: Move | null;
  capturedPieces: CapturedPieces;
  gameStatus: GameStatus;
  currentPlayer: PlayerColor;
}

export default function ThreeScene({ board, onCellClick, selectedPiece, validMoves, lastMove, capturedPieces, gameStatus, currentPlayer }: ThreeSceneProps) {
  return (
    <Canvas shadows>
      <PerspectiveCamera makeDefault position={[0, 9, 12]} fov={50} />
      <OrbitControls
        enablePan={false}
        minDistance={6}
        maxDistance={20}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.2}
        target={[0, 0, 0]}
      />
      
      <ambientLight intensity={1.5} />
      <directionalLight 
        position={[5, 10, 7]} 
        intensity={2.5} 
        castShadow 
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />

      <Suspense fallback={null}>
        <ChessBoard
          onCellClick={onCellClick}
          selectedPiece={selectedPiece}
          validMoves={validMoves}
          lastMove={lastMove}
        />
        <ChessPieces board={board} gameStatus={gameStatus} currentPlayer={currentPlayer} />
        {/* FIX: Pass gameStatus and currentPlayer to CapturedPiecesDisplay to fix missing props error on ChessPiece. */}
        <CapturedPiecesDisplay capturedPieces={capturedPieces} gameStatus={gameStatus} currentPlayer={currentPlayer} />
        <Environment preset="city" />
      </Suspense>

      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
    </Canvas>
  );
}
