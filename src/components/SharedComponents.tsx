import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

// Visual guidance components
export function SpotlightWithTarget({ 
  position = [0, 5, 0] as [number, number, number], 
  target = [0, 0, 0] as [number, number, number],
  intensity = 10,
  angle = 0.3,
  color = '#ffffff'
}) {
  const spotlightRef = useRef<THREE.SpotLight>(null);
  
  useEffect(() => {
    if (spotlightRef.current) {
      spotlightRef.current.target.position.set(...(target as [number, number, number]));
      spotlightRef.current.target.updateMatrixWorld();
    }
  }, [target]);
  
  return (
    <>
      <spotLight
        ref={spotlightRef}
        position={position}
        intensity={intensity}
        angle={angle}
        penumbra={0.5}
        castShadow
        color={color}
      />
      
      {/* Physical spotlight fixture */}
      <group position={position}>
        {/* Spotlight housing */}
        <mesh castShadow>
          <cylinderGeometry args={[0.2, 0.3, 0.4, 16]} />
          <meshStandardMaterial color="#333333" metalness={0.8} roughness={0.2} />
        </mesh>
        
        {/* Spotlight lamp */}
        <mesh position={[0, -0.25, 0]} rotation={[Math.PI, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.25, 0.3, 16]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
        </mesh>
        
        {/* Power cable */}
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.5, 8]} />
          <meshStandardMaterial color="#111111" />
        </mesh>
      </group>
    </>
  );
}

export function FloatingExclamation({ position, isVisible }: { position: [number, number, number], isVisible: boolean }) {
  const exclamationRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (exclamationRef.current && isVisible) {
      exclamationRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      exclamationRef.current.rotation.y += 0.02;
    }
  });

  if (!isVisible) return null;

  return (
    <group ref={exclamationRef} position={position}>
      <mesh position={[0, 0.1, 0]}>
        <capsuleGeometry args={[0.05, 0.25, 4, 8]} />
        <meshStandardMaterial 
          color="#ffff00" 
          emissive="#ffff00" 
          emissiveIntensity={1}
        />
      </mesh>
      
      <mesh position={[0, -0.2, 0]}>
        <sphereGeometry args={[0.08]} />
        <meshStandardMaterial 
          color="#ffff00" 
          emissive="#ffff00" 
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  );
}

export function ActivationIndicator({ position, rotation = [0, 0, 0], isActive }: { position: [number, number, number], rotation?: [number, number, number], isActive: boolean }) {
  const indicatorRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (indicatorRef.current && isActive) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.3;
      indicatorRef.current.scale.setScalar(pulse);
    }
  });

  if (!isActive) return null;

  return (
    <group position={position} rotation={rotation}>
      <mesh ref={indicatorRef}>
        <ringGeometry args={[0.3, 0.5, 16]} />
        <meshStandardMaterial 
          color="#00ff44" 
          emissive="#00ff44" 
          emissiveIntensity={0.8}
          transparent
          opacity={0.7}
        />
      </mesh>
      <Text position={[0, 0, 0.1]} fontSize={0.2} color="#00ff44" textAlign="center">✓</Text>
    </group>
  );
}

export function SimpleGlowOutline({ 
  position, 
  scale, 
  geometry,
  isVisible, 
  color = "#00ff44" 
}: { 
  position: [number, number, number];
  scale: [number, number, number];
  geometry: React.ReactNode;
  isVisible: boolean; 
  color?: string;
}) {
  if (!isVisible) return null;

  return (
    <mesh position={position} scale={scale}>
      {geometry}
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.8}
        transparent
        opacity={0.3}
        side={THREE.BackSide}
      />
    </mesh>
  );
}

export function ExhibitDescription({ 
  position, 
  rotation = [0, 0, 0], 
  title = "Exhibit Description",
  content,
  maxWidth = 5,
  height = 3,
  fontSize = 0.1,
  titleFontSize = 0.15,
  textColor = "#000000",
  backgroundColor = "#f8f8f8",
  borderColor = "#e0e0e0"
}: { 
  position: [number, number, number];
  rotation?: [number, number, number];
  title?: string;
  content: string;
  maxWidth?: number;
  height?: number;
  fontSize?: number;
  titleFontSize?: number;
  textColor?: string;
  backgroundColor?: string;
  borderColor?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Background panel */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[maxWidth + 0.5, height]} />
        <meshStandardMaterial 
          color={backgroundColor}
          transparent 
          opacity={0.9}
          roughness={0.1}
          metalness={0.05}
        />
      </mesh>
      
      {/* Border frame */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[maxWidth + 0.7, height + 0.2]} />
        <meshStandardMaterial 
          color={borderColor}
          transparent 
          opacity={0.95}
        />
      </mesh>
      
      {/* Title */}
      <Text 
        position={[0, height/2 - 0.3, 0]} 
        fontSize={titleFontSize} 
        color={textColor}
        textAlign="center"
        fontWeight="bold"
        maxWidth={maxWidth}
      >
        {title}
      </Text>
      
      {/* Content */}
      <Text 
        position={[0, 0, 0]} 
        fontSize={fontSize} 
        color={textColor}
        textAlign="justify"
        maxWidth={maxWidth}
        lineHeight={1.4}
      >
        {content}
      </Text>
    </group>
  );
}

export function HoverPopup({ 
  position, 
  content, 
  isVisible 
}: { 
  position: [number, number, number];
  content: string;
  isVisible: boolean;
}) {
  if (!isVisible) return null;

  return (
    <group position={position}>
      {/* Popup background */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[1.5, 1]} />
        <meshStandardMaterial 
          color="#1a1a2e" 
          transparent 
          opacity={0.95}
        />
      </mesh>
      
      {/* Border */}
      <mesh position={[0, 0, -0.005]}>
        <planeGeometry args={[1.6, 1.1]} />
        <meshStandardMaterial 
          color="#4a4aff" 
          transparent 
          opacity={0.8}
        />
      </mesh>
      
      {/* Popup text */}
      <Text 
        position={[0, 0, 0]} 
        fontSize={0.08} 
        color="#ffffff"
        textAlign="center"
        maxWidth={1.2}
        lineHeight={1.2}
      >
        {content}
      </Text>
      
      {/* Small pointer pointing down */}
      <mesh position={[0, -0.7, 0]}>
        <coneGeometry args={[0.08, 0.15, 3]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>
    </group>
  );
}