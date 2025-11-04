// FIX: Added a triple-slash directive to include @react-three/fiber type definitions. This resolves numerous TypeScript errors for unrecognized 3D components (e.g., <group>, <mesh>) and fixes a related type issue with @react-spring/three animated components.
/// <reference types="@react-three/fiber" />
import React, { useRef, useEffect } from 'react';
import { Piece, PieceType, PlayerColor, GameStatus } from '../types';
import { useSpring, a } from '@react-spring/three';
import * as THREE from 'three';

interface ChessPieceProps {
  piece: Piece;
  position: [number, number, number];
  gameStatus: GameStatus;
  currentPlayer: PlayerColor;
}

const PieceModel = ({ type, color, isInCheck }: { type: PieceType; color: PlayerColor; isInCheck: boolean }) => {
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  
  const baseMaterialColor = color === 'white' ? '#d1d5db' : '#1e293b';
  const emissiveColor = color === 'white' ? '#6b7280' : '#0f172a';

  const { emissiveIntensity, emissive } = useSpring({
    emissiveIntensity: isInCheck ? 1.5 : 0.4,
    emissive: isInCheck ? '#ff0000' : emissiveColor,
    config: { tension: 200, friction: 20, loop: isInCheck },
  });

  const material = (
    <a.meshStandardMaterial
      ref={materialRef}
      color={baseMaterialColor}
      metalness={0.3}
      roughness={0.5}
      emissive={emissive}
      emissiveIntensity={emissiveIntensity}
    />
  );

  switch (type) {
    case PieceType.Pawn:
      return (
        <group>
          <mesh castShadow position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.2, 0.3, 0.6, 16]} />
            {material}
          </mesh>
          <mesh castShadow position={[0, 0.75, 0]}>
            <sphereGeometry args={[0.22, 16, 16]} />
            {material}
          </mesh>
        </group>
      );
    case PieceType.Rook:
      return (
        <group>
          <mesh castShadow position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.4, 0.4, 0.3, 16]} />
            {material}
          </mesh>
          <mesh castShadow position={[0, 0.65, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.7, 16]} />
            {material}
          </mesh>
          <mesh castShadow position={[0, 1.1, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.2, 16]} />
            {material}
          </mesh>
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((rot) => (
            <mesh castShadow key={rot} rotation={[0, rot, 0]} position-y={1.1} position-z={0.35}>
              <boxGeometry args={[0.2, 0.2, 0.2]} />
              {material}
            </mesh>
          ))}
        </group>
      );
    case PieceType.Knight:
      return (
        <group rotation={[0, Math.PI/2, 0]}>
          <mesh castShadow position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.3, 0.2, 0.6, 16]} />
            {material}
          </mesh>
          <mesh castShadow position={[0.05, 0.9, 0]} rotation={[0, 0, 0.2]}>
            <boxGeometry args={[0.3, 0.6, 0.4]} />
            {material}
          </mesh>
          <mesh castShadow rotation={[0, 0, -0.7]} position={[-0.1, 1.0, 0]}>
            <boxGeometry args={[0.25, 0.5, 0.3]} />
            {material}
          </mesh>
        </group>
      );
    case PieceType.Bishop:
      return (
        <group>
          <mesh castShadow position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
            {material}
          </mesh>
          <mesh castShadow position={[0, 0.7, 0]}>
            <coneGeometry args={[0.3, 1.0, 16]} />
            {material}
          </mesh>
          <mesh castShadow position={[0, 1.35, 0]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            {material}
          </mesh>
        </group>
      );
    case PieceType.Queen:
      return (
        <group>
          <mesh castShadow position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.35, 0.25, 0.4, 16]} />
            {material}
          </mesh>
          <mesh castShadow position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.2, 0.35, 1.0, 16]} />
            {material}
          </mesh>
          <mesh castShadow position={[0, 1.5, 0]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            {material}
          </mesh>
        </group>
      );
    case PieceType.King:
      return (
        <group>
          <mesh castShadow position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.35, 0.3, 0.4, 16]} />
            {material}
          </mesh>
          <mesh castShadow position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 1.1, 16]} />
            {material}
          </mesh>
          <mesh castShadow position={[0, 1.6, 0]}>
            <boxGeometry args={[0.3, 0.1, 0.1]} />
            {material}
          </mesh>
          <mesh castShadow position={[0, 1.6, 0]}>
            <boxGeometry args={[0.1, 0.3, 0.1]} />
            {material}
          </mesh>
        </group>
      );
    default:
      return null;
  }
};


export default function ChessPiece({ piece, position, gameStatus, currentPlayer }: ChessPieceProps) {
  const { pos } = useSpring({
    to: { pos: position },
    config: { mass: 1, tension: 200, friction: 20 },
  });

  const isInCheck = gameStatus === 'check' && piece.type === PieceType.King && piece.color === currentPlayer;

  return (
    <a.group position={pos}>
        <PieceModel type={piece.type} color={piece.color} isInCheck={isInCheck} />
    </a.group>
  );
}
