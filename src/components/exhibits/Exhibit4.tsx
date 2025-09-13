import { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, Box, Html, Sparkles } from '@react-three/drei';
import { RigidBody, RapierRigidBody } from '@react-three/rapier';
import { Ceiling, Floor, Wall, WallWithDoor } from '../Layout';
import { useAppStore } from '@/lib/store';
import * as THREE from 'three';
import {  
  FloatingExclamation, 
  ActivationIndicator, 
  SimpleGlowOutline,
  ExhibitDescription
} from '../SharedComponents';
import TextureManager from '@/lib/TextureManager';

function useZoneVisibility(exhibitBounds: { min: [number, number, number], max: [number, number, number] }) {
  const { camera } = useThree();
  const [isInZone, setIsInZone] = useState(true);

  useFrame(() => {
    const pos = camera.position;
    const inZone = pos.x >= exhibitBounds.min[0] && pos.x <= exhibitBounds.max[0] &&
                   pos.y >= exhibitBounds.min[1] && pos.y <= exhibitBounds.max[1] &&
                   pos.z >= exhibitBounds.min[2] && pos.z <= exhibitBounds.max[2];
    setIsInZone(inZone);
  });

  return isInZone;
}

// Centralized texture and material management for Exhibit 4
const useExhibit4Materials = () => {
  return useMemo(() => {
    return {
      concreteTexture: TextureManager.loadTexture('/textures/concrete_color.jpg', {
        wrapS: THREE.RepeatWrapping,
        wrapT: THREE.RepeatWrapping,
        repeat: [8, 8]
      }),
      brickTexture: TextureManager.loadTexture('/textures/brick_color.jpg', {
        wrapS: THREE.RepeatWrapping,
        wrapT: THREE.RepeatWrapping,
        repeat: [6, 2]
      }),
      metalTexture: TextureManager.loadTexture('/textures/metalv2_color.jpg', {
        wrapS: THREE.RepeatWrapping,
        wrapT: THREE.RepeatWrapping,
        repeat: [8, 8]
      }),
      whiteboardTexture: TextureManager.loadTexture('/images/deepseek-architecture.png')
    };
  }, []);
};

type Exhibit4Textures = {
  concreteTexture: THREE.Texture;
  brickTexture: THREE.Texture;
  metalTexture: THREE.Texture;
  whiteboardTexture: THREE.Texture;
};

function GarageEnvironment({ textures }: { textures: Exhibit4Textures }) {
  return (
    <group>
      <Floor 
        position={[0, -0.1, 0]} 
        size={[30, 0.4, 30]}
        customMaterial={
          <meshStandardMaterial 
            map={textures.concreteTexture}
            roughness={0.7}
            metalness={0.15}
            color="#c0c0c0"
          />
        }
      />
      
      {/* All brick walls */}
      <Wall 
        position={[-15, 2.5, 0]} 
        args={[0.4, 5, 30]} 
        customMaterial={
          <meshStandardMaterial 
            map={textures.brickTexture}
            roughness={0.85}
            metalness={0.05}
            color="#f5f5f5"
          />
        }
      />
      
      <Wall 
        position={[15, 2.5, 0]} 
        args={[0.4, 5, 30]} 
        customMaterial={
          <meshStandardMaterial 
            map={textures.brickTexture}
            roughness={0.85}
            metalness={0.05}
            color="#f5f5f5"
          />
        }
      />
      
      <Wall 
        position={[10, 0, 15]} 
        args={[10, 10, 0.4]} 
        customMaterial={
          <meshStandardMaterial 
            map={textures.brickTexture}
            roughness={0.85}
            metalness={0.05}
            color="#f5f5f5"
          />
        }
      />
      
      <Wall 
        position={[-10, 0, 15]} 
        args={[10, 10, 0.4]} 
        customMaterial={
          <meshStandardMaterial 
            map={textures.brickTexture}
            roughness={0.85}
            metalness={0.05}
            color="#f5f5f5"
          />
        }
      />
      
      <WallWithDoor 
        position={[0, 2.5, -15]} 
        args={[30, 5, 0.4]}
        doorPosition={[0, 0, 0]}
        doorSize={[6, 5, 0.4]}
        customMaterial={
          <meshStandardMaterial 
            map={textures.brickTexture}
            roughness={0.85}
            metalness={0.05}
            color="#f5f5f5"
          />
        }
      />
      
      {/* Ceiling */}
      <Ceiling 
        position={[0, 5, 0]}
        size={[30, 0.4, 30]}
        customMaterial={
          <meshStandardMaterial 
            map={textures.metalTexture}
            roughness={0.5}
            metalness={0.6}
            color="#b0b0b0"
          />
        }
      />
      
      <mesh position={[0, 4.7, 0]} rotation={[Math.PI/2, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 28, 8]} />
        <meshStandardMaterial color="#999999" roughness={0.6} metalness={0.5} />
      </mesh>
      
      <mesh position={[8, 4.7, 0]} rotation={[Math.PI/2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 28, 8]} />
        <meshStandardMaterial color="#999999" roughness={0.6} metalness={0.5} />
      </mesh>
      
      <mesh position={[-8, 4.7, 0]} rotation={[Math.PI/2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 28, 8]} />
        <meshStandardMaterial color="#999999" roughness={0.6} metalness={0.5} />
      </mesh>
      
      {/* Industrial lights */}
      {[-10, 0, 10].map((x, i) => (
        <group key={i} position={[x, 4.9, 0]}>
          <spotLight 
            position={[0, 0, 0]}
            angle={Math.PI/3}
            penumbra={0.3}
            intensity={4}
            color="#fffaee" 
            distance={12}
            castShadow={false}
            decay={2}
          />
          <mesh>
            <cylinderGeometry args={[0.3, 0.4, 0.2, 8]} />
            <meshStandardMaterial color="#777777" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.2, 8]} />
            <meshStandardMaterial 
              color="#ffffee" 
              emissive="#ffffee"
              emissiveIntensity={0.5}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Furniture and equipment components
function CoffeeTable({ position, rotation }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Table top */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[1.8, 0.08, 1.2]} position={[0, 1, 0]} castShadow>
          <meshStandardMaterial color="#8B4513" roughness={0.6} />
        </Box>
      </RigidBody>
      
      {/* Table legs */}
      {[[-0.8, 0.5, -0.5], [0.8, 0.5, -0.5], [-0.8, 0.5, 0.5], [0.8, 0.5, 0.5]].map((pos, i) => (
        <RigidBody key={i} type="fixed" colliders="cuboid">
          <Box args={[0.08, 1, 0.08]} position={pos as [number, number, number]} castShadow>
            <meshStandardMaterial color="#654321" />
          </Box>
        </RigidBody>
      ))}
    </group>
  );
}

function CoffeeMachine({ position, rotation }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Main body */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[0.6, 1.2, 0.8]} position={[0, 0.6, 0]} castShadow>
          <meshStandardMaterial color="#2a2a2a" />
        </Box>
      </RigidBody>
      
      {/* Bean container on top */}
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.4, 12]} />
        <meshStandardMaterial color="#8B4513" transparent opacity={0.8} />
      </mesh>
      
      {/* Bean container lid */}
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.04, 12]} />
        <meshStandardMaterial color="#654321" />
      </mesh>
      
      {/* Coffee beans visible inside */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[
          (Math.random() - 0.5) * 0.3,
          1.3 + Math.random() * 0.2,
          (Math.random() - 0.5) * 0.3
        ]}>
          <sphereGeometry args={[0.02]} />
          <meshStandardMaterial color="#8B4513" />
        </mesh>
      ))}
      
      {/* Control panel */}
      <mesh position={[0, 0.8, 0.41]}>
        <planeGeometry args={[0.4, 0.2]} />
        <meshStandardMaterial color="#111111" emissive="#ff4400" emissiveIntensity={0.3} />
      </mesh>
      
      {/* Drip tray */}
      <mesh position={[0, 0.1, 0.35]}>
        <boxGeometry args={[0.5, 0.02, 0.3]} />
        <meshStandardMaterial color="#555555" />
      </mesh>
    </group>
  );
}

function CoffeePot({ position, rotation }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Coffee pot */}
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.12, 0.15, 0.3, 12]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
      
      {/* Coffee pot handle */}
      <mesh position={[0.15, 0.12, 0]} rotation={[0, 0, Math.PI/2]}>
        <torusGeometry args={[0.08, 0.02, 8, 16]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
    </group>
  );
}

function CoffeeCups({ position, rotation }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Cup 1 */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.06, 0.05, 0.1, 12]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.06, 0.06, 0]} rotation={[0, 0, Math.PI/2]}>
        <torusGeometry args={[0.03, 0.01, 6, 12]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      
      {/* Cup 2 */}
      <mesh position={[0.3, 0.05, 0.2]} rotation={[0.1, 0.2, 0]}>
        <cylinderGeometry args={[0.06, 0.05, 0.1, 12]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.36, 0.06, 0.2]} rotation={[0.1, 0.2, Math.PI/2]}>
        <torusGeometry args={[0.03, 0.01, 6, 12]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

function FileDrawer({ position, rotation = [0, 0, 0] }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Main body */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[1, 2, 1.5]} position={[0, 1, 0]} castShadow>
          <meshStandardMaterial color="#666666" />
        </Box>
      </RigidBody>
      
      {/* Drawers */}
      {[0.4, 0.8, 1.2, 1.6].map((y, i) => (
        <group key={i}>
          {/* Drawer front */}
          <mesh position={[0.52, y, 0]}>
            <boxGeometry args={[0.04, 0.25, 1.35]} />
            <meshStandardMaterial color="#555555" />
          </mesh>
          
          {/* Horizontal handle */}
          <mesh position={[0.56, y, 0]} rotation={[0, Math.PI/2, Math.PI/2]}>
            <cylinderGeometry args={[0.015, 0.015, 0.28]} />
            <meshStandardMaterial color="#333333" metalness={0.8} />
          </mesh>
          
          {/* Handle mounts */}
          <mesh position={[0.55, y, -0.15]}>
            <cylinderGeometry args={[0.02, 0.02, 0.02]} />
            <meshStandardMaterial color="#333333" />
          </mesh>
          <mesh position={[0.55, y, 0.15]}>
            <cylinderGeometry args={[0.02, 0.02, 0.02]} />
            <meshStandardMaterial color="#333333" />
          </mesh>
          
          {/* Labels */}
          <mesh position={[0.54, y + 0.08, 0]}>
            <planeGeometry args={[0.02, 0.08]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          
          <Text position={[0.55, y + 0.08, 0]} fontSize={0.03} color="#000000" textAlign="center" rotation={[0, Math.PI/2, 0]}>
            {`FILE ${i + 1}`}
          </Text>
        </group>
      ))}
    </group>
  );
}

function ToolRack({ position, rotation = [0, 0, 0] }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Pegboard */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[2, 1.5, 0.1]} position={[0, 2, 0]} castShadow>
          <meshStandardMaterial color="#8B4513" />
        </Box>
      </RigidBody>
      
      {/* Pegs */}
      {Array.from({ length: 20 }).map((_, i) => (
        <mesh key={`peg-${i}`} position={[
          -0.8 + (i % 5) * 0.4,
          1.4 + Math.floor(i / 5) * 0.3,
          0.08
        ]} rotation={[Math.PI/2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.15]} />
          <meshStandardMaterial color="#333333" />
        </mesh>
      ))}
      
      {/* Screwdriver - flathead */}
      <group position={[-0.6, 1.7, 0.1]} rotation={[0, 0, Math.PI/4]}>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.3]} />
          <meshStandardMaterial color="#c0c0c0" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.25]} />
          <meshStandardMaterial color="#ff6600" />
        </mesh>
        <mesh position={[0, -0.21, 0]}>
          <boxGeometry args={[0.08, 0.005, 0.02]} />
          <meshStandardMaterial color="#888888" metalness={0.9} />
        </mesh>
      </group>
      
      {/* Screwdriver - Phillips */}
      <group position={[-0.2, 1.4, 0.1]} rotation={[0, 0, -Math.PI/6]}>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.3]} />
          <meshStandardMaterial color="#c0c0c0" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.25]} />
          <meshStandardMaterial color="#0066cc" />
        </mesh>
      </group>
      
      {/* Wrench */}
      <group position={[0.2, 2, 0.1]} rotation={[0, 0, Math.PI/3]}>
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.03, 0.4, 0.01]} />
          <meshStandardMaterial color="#666666" metalness={0.8} />
        </mesh>
        <mesh position={[0, -0.3, 0]}>
          <boxGeometry args={[0.08, 0.08, 0.015]} />
          <meshStandardMaterial color="#666666" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[0.06, 0.06, 0.015]} />
          <meshStandardMaterial color="#666666" metalness={0.8} />
        </mesh>
      </group>
      
      {/* Pliers */}
      <group position={[0.6, 1.6, 0.1]} rotation={[0, 0, Math.PI/4]}>
        <mesh position={[-0.1, -0.1, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.25]} />
          <meshStandardMaterial color="#444444" metalness={0.8} />
        </mesh>
        <mesh position={[0.1, -0.1, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.25]} />
          <meshStandardMaterial color="#444444" metalness={0.8} />
        </mesh>
        <mesh position={[-0.1, -0.25, 0]}>
          <boxGeometry args={[0.02, 0.08, 0.04]} />
          <meshStandardMaterial color="#333333" metalness={0.9} />
        </mesh>
        <mesh position={[0.1, -0.25, 0]}>
          <boxGeometry args={[0.02, 0.08, 0.04]} />
          <meshStandardMaterial color="#333333" metalness={0.9} />
        </mesh>
      </group>
      
      {/* Hex keys set */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={`hex-${i}`} position={[-0.8, 2.2 - i * 0.05, 0.1]} rotation={[0, 0, Math.PI/2]}>
          <cylinderGeometry args={[0.005 + i * 0.002, 0.005 + i * 0.002, 0.15]} />
          <meshStandardMaterial color="#888888" metalness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function ResearchPapers({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} position={[Math.random() * 0.5 - 0.25, i * 0.01, Math.random() * 0.5 - 0.25]} rotation={[0, Math.random() * 0.5, 0]}>
          <boxGeometry args={[0.6, 0.01, 0.8]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      ))}
    </group>
  );
}

function WaterCooler({ position, rotation }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Base unit */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[0.8, 2.5, 0.8]} position={[0, 1.25, 0]} castShadow>
          <meshStandardMaterial color="#E0E0E0" />
        </Box>
      </RigidBody>
      
      {/* Large water bottle */}
      <mesh position={[0, 3.1, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 1.2, 16]} />
        <meshStandardMaterial color="#4488ff" transparent opacity={0.7} />
      </mesh>
      
      {/* Water bottle neck */}
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.3, 12]} />
        <meshStandardMaterial color="#4488ff" transparent opacity={0.7} />
      </mesh>
      
      {/* Bottle cap */}
      <mesh position={[0, 3.75, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.1, 12]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      
      {/* Water level inside bottle */}
      <mesh position={[0, 3.0, 0]}>
        <cylinderGeometry args={[0.43, 0.43, 1.0, 16]} />
        <meshStandardMaterial color="#88ccff" transparent opacity={0.8} />
      </mesh>
      
      {/* Cup holder bracket */}
      <mesh position={[0.5, 1.8, 0]}>
        <boxGeometry args={[0.15, 0.4, 0.6]} />
        <meshStandardMaterial color="#cccccc" transparent opacity={0.3} />
      </mesh>
      
      {/* Paper cups stack */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[0.5, 1.6 + i * 0.02, 0]}>
          <cylinderGeometry args={[0.08, 0.06, 0.12, 12]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.9} />
        </mesh>
      ))}
      
      {/* Dispensers */}
      <mesh position={[-0.15, 1.8, 0.41]} rotation={[Math.PI/2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.1]} />
        <meshStandardMaterial color="#4488ff" />
      </mesh>
      <mesh position={[0.15, 1.8, 0.41]} rotation={[Math.PI/2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.1]} />
        <meshStandardMaterial color="#ff4444" />
      </mesh>
      
      {/* Dispenser labels */}
      <Text position={[-0.15, 1.6, 0.42]} fontSize={0.08} color="#0066ff" textAlign="center">
        COLD
      </Text>
      <Text position={[0.15, 1.6, 0.42]} fontSize={0.08} color="#ff0000" textAlign="center">
        HOT
      </Text>
      
      {/* Control panel */}
      <mesh position={[0, 2.2, 0.41]}>
        <planeGeometry args={[0.5, 0.3]} />
        <meshStandardMaterial color="#111111" />
      </mesh>
    </group>
  );
}

function WorkTable({ position, rotation = [0, 0, 0] }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Table top */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[3, 0.1, 1.5]} position={[0, 1.5, 0]} castShadow>
          <meshStandardMaterial color="#8B4513" roughness={0.6} />
        </Box>
      </RigidBody>
      
      {/* Legs */}
      {[[-1.3, 0.75, -0.6], [1.3, 0.75, -0.6], [-1.3, 0.75, 0.6], [1.3, 0.75, 0.6]].map((pos, i) => (
        <RigidBody key={i} type="fixed" colliders="cuboid">
          <Box args={[0.1, 1.5, 0.1]} position={pos as [number, number, number]} castShadow>
            <meshStandardMaterial color="#654321" />
          </Box>
        </RigidBody>
      ))}
    </group>
  );
}

function OfficeChair({ position, rotation = [0, 0, 0] }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Seat */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[1, 0.2, 1]} position={[0, 1, 0]} castShadow>
          <meshStandardMaterial color="#333333" />
        </Box>
      </RigidBody>
      
      {/* Backrest */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[1, 1.5, 0.1]} position={[0, 1.75, -0.45]} castShadow>
          <meshStandardMaterial color="#444444" />
        </Box>
      </RigidBody>
      
      {/* Base */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[0.1, 1, 0.1]} position={[0, 0.5, 0]} castShadow>
          <meshStandardMaterial color="#222222" />
        </Box>
      </RigidBody>
    </group>
  );
}

function Laptop({ position, rotation = [0, 0, 0] }: { position: [number, number, number], rotation?: [number, number, number] }) {
  const exhibitBounds = {
    min: [-20, -2, -212.5] as [number, number, number],
    max: [20, 7, -154.5] as [number, number, number]
  };
  
  const isInExhibit = useZoneVisibility(exhibitBounds);
  
  return (
    <group position={position} rotation={rotation}>
      {/* Base */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[1.2, 0.05, 0.8]} position={[0, 0, 0]} castShadow>
          <meshStandardMaterial color="#2a2a2a" />
        </Box>
      </RigidBody>
      
      {/* Screen */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[1.15, 0.7, 0.05]} position={[0, 0.35, -0.35]} rotation={[-0.3, 0, 0]} castShadow>
          <meshStandardMaterial color="#111111" />
        </Box>
      </RigidBody>
      
      {/* Screen content */}
      {isInExhibit && (
        <Html
          transform
          occlude="blending"
          position={[0, 0.35, -0.32]}
          rotation={[-0.3, 0, 0]}
          scale={0.096}
          zIndexRange={[100, 0]}
        >
          <div style={{
            width: '460px',
            height: '280px',
            backgroundColor: '#1a1a2e',
            color: '#00ff00',
            fontFamily: '"Courier New", monospace',
            fontSize: '12px',
            padding: '10px',
            overflow: 'hidden',
            border: '2px solid #333',
            borderRadius: '4px',
          }}>
            <div style={{ color: '#ffff00', marginBottom: '8px' }}>
              ✉️ incubator@chinaai.com - Inbox (3)
            </div>
            <hr style={{ border: '1px solid #333', margin: '8px 0' }} />
            <div style={{ marginBottom: '6px' }}>
              📧 <span style={{ color: '#88ff88' }}>Tencent Partnership</span> - Meeting scheduled...
            </div>
            <div style={{ marginBottom: '6px' }}>
              📧 <span style={{ color: '#88ff88' }}>DeepSeek Integration</span> - Code review ready...
            </div>
            <div style={{ marginBottom: '6px' }}>
              📧 <span style={{ color: '#88ff88' }}>Ascend Chip Update</span> - Production milestone...
            </div>
            <hr style={{ border: '1px solid #333', margin: '8px 0' }} />
            <div style={{ color: '#888', fontSize: '10px' }}>
              Press CTRL+R to refresh • AI Assistant Active
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

function Printer({ position, rotation = [0, 0, 0] }: { position: [number, number, number], rotation?: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Main body */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[1.5, 0.6, 1]} position={[0, 0.3, 0]} castShadow>
          <meshStandardMaterial color="#E5E5E5" roughness={0.3} />
        </Box>
      </RigidBody>
      
      {/* Top scanner */}
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[1.4, 0.1, 0.9]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
      
      {/* Paper tray */}
      <mesh position={[0, 0.75, 0.1]}>
        <boxGeometry args={[1.2, 0.05, 0.8]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      
      {/* Control panel */}
      <mesh position={[0.5, 0.5, 0.51]}>
        <planeGeometry args={[0.4, 0.3]} />
        <meshStandardMaterial color="#111111" emissive="#0044ff" emissiveIntensity={0.2} />
      </mesh>
      
      {/* Status lights */}
      <mesh position={[-0.5, 0.5, 0.51]}>
        <cylinderGeometry args={[0.02, 0.02, 0.01]} />
        <meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

function ServerRack({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[1, 4, 1.5]} position={[0, 2, 0]} castShadow>
          <meshStandardMaterial color="#1a1a1a" metalness={0.8} />
        </Box>
      </RigidBody>
      
      {/* Server units */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[0, 0.5 + i * 0.4, 0.76]}>
          <boxGeometry args={[0.9, 0.3, 0.02]} />
          <meshStandardMaterial 
            color="#333333" 
            emissive="#00ff00" 
            emissiveIntensity={Math.random() * 0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

function PowerCable({ 
    from, 
    to, 
    isActive,
    isPoweredDown = false
}: { 
    from: [number, number, number]; 
    to: [number, number, number]; 
    isActive: boolean;
    isPoweredDown?: boolean;
}) {
    // Create a dynamic curved path based on distance
    const curve = useMemo(() => {
        const start = new THREE.Vector3(...from);
        const end = new THREE.Vector3(...to);
        
        const distance = start.distanceTo(end);
        const mid = start.clone().lerp(end, 0.5);
        
        // Dynamic sag based on distance
        const sagFactor = Math.min(distance * 0.06, 1); 
        mid.y -= sagFactor;
        
        return new THREE.CatmullRomCurve3([start, mid, end]);
    }, [from, to]);

    return (
        <group>
            {/* Main cable */}
            <mesh>
                <tubeGeometry args={[curve, 50, 0.05, 8, false]} />
                <meshStandardMaterial 
                    color={isPoweredDown ? "#666666" : (isActive ? "#ffaa00" : "#333333")}
                    emissive={isPoweredDown ? "#000000" : (isActive ? "#ffaa00" : "#000000")}
                    emissiveIntensity={isPoweredDown ? 0 : (isActive ? 0.5 : 0)}
                    roughness={0.8}
                    transparent
                    opacity={isPoweredDown ? 0.3 : 1}
                />
            </mesh>
            
            {isActive && !isPoweredDown && (
                <>
                    {Array.from({ length: 8 }).map((_, i) => (
                        <EnergyParticle key={i} curve={curve} delay={i * 0.3} />
                    ))}
                </>
            )}
        </group>
    );
}

function EnergyParticle({ curve, delay }: { curve: THREE.CatmullRomCurve3; delay: number }) {
    const particleRef = useRef<THREE.Mesh>(null);
    
    useFrame((state) => {
        if (particleRef.current) {
            const t = (Math.sin(state.clock.elapsedTime * 2 + delay) + 1) / 2;
            const position = curve.getPoint(t);
            particleRef.current.position.copy(position);
            
            const intensity = Math.sin(state.clock.elapsedTime * 4 + delay) * 0.5 + 0.5;
            (particleRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity * 2;
        }
    });

    return (
        <mesh ref={particleRef}>
            <sphereGeometry args={[0.08]} />
            <meshStandardMaterial
                color="#ffffff"
                emissive="#ffff00"
                emissiveIntensity={1}
            />
        </mesh>
    );
}

function GarageDoor({ position }: { position: [number, number, number] }) {
    const { isGarageDoorOpen } = useAppStore();
    const doorRef = useRef<RapierRigidBody>(null);

    useFrame((state, delta) => {
        if (!doorRef.current) return;
        const currentPos = doorRef.current.translation();
        const targetY = isGarageDoorOpen ? 7 : 2.5;
        const newY = THREE.MathUtils.lerp(currentPos.y, targetY, delta * 2);
        doorRef.current.setNextKinematicTranslation({ x: currentPos.x, y: newY, z: currentPos.z });
    });

    return (
        <RigidBody ref={doorRef} type="kinematicPosition" colliders="cuboid" position={position}>
            <mesh>
                <boxGeometry args={[10, 5, 0.3]} />
                <meshStandardMaterial color="#bbb" roughness={0.8} />
            </mesh>
            {Array.from({ length: 5 }).map((_, i) => (
                <mesh key={i} position={[0, -2 + i * 1, 0.16]}>
                    <boxGeometry args={[10, 0.1, 0.1]} />
                    <meshStandardMaterial color="#888" />
                </mesh>
            ))}
        </RigidBody>
    );
}

function DoorButton() {
    const { isGarageDoorOpen, setGarageDoorOpen } = useAppStore();
    const [isHovered, setIsHovered] = useState(false);
    
    return (
        <group position={[6, 2.5, 15.25]}>
            <RigidBody type="fixed" colliders="cuboid">
                <Box args={[0.4, 1, 0.2]}>
                    <meshStandardMaterial color="#333" />
                </Box>
            </RigidBody>
            
            <mesh 
                position={[0, 0, 0.15]}
                onClick={() => setGarageDoorOpen(!isGarageDoorOpen)}
                onPointerOver={() => setIsHovered(true)}
                onPointerOut={() => setIsHovered(false)}
            >
                <Box args={[0.15, 0.15, 0.05]}>
                    <meshStandardMaterial 
                        color={isGarageDoorOpen ? "#00ff00" : "#ff0000"}
                        emissive={isGarageDoorOpen ? "#00ff00" : "#ff0000"}
                        emissiveIntensity={isHovered ? 0.8 : 0.5}
                    />
                </Box>
            </mesh>
            
            <Text position={[0, -0.8, 0]} fontSize={0.2} color="#ffffff" textAlign="center">
                {isGarageDoorOpen ? "DOOR OPEN\nClick to close" : "DOOR CLOSED\nClick to open"}
            </Text>
        </group>
    );
}

function CardboardBox({ position, scale=1 }: { position: [number, number, number], scale?: number }) {
    return (
        <RigidBody type="fixed" colliders="cuboid" position={position}>
            <Box args={[1*scale, 1*scale, 1*scale]} castShadow>
                <meshStandardMaterial color="#b58c64" roughness={0.9} />
            </Box>
        </RigidBody>
    );
}

function Shelf({ position, rotation }: { position: [number, number, number], rotation: [number, number, number] }) {
    return (
        <group position={position} rotation={rotation}>
            <RigidBody type="fixed" colliders="cuboid"><Box args={[0.1, 3, 0.1]} position={[-1, 1.5, -0.5]}><meshStandardMaterial color="#444" /></Box></RigidBody>
            <RigidBody type="fixed" colliders="cuboid"><Box args={[0.1, 3, 0.1]} position={[1, 1.5, -0.5]}><meshStandardMaterial color="#444" /></Box></RigidBody>
            <RigidBody type="fixed" colliders="cuboid"><Box args={[0.1, 3, 0.1]} position={[-1, 1.5, 0.5]}><meshStandardMaterial color="#444" /></Box></RigidBody>
            <RigidBody type="fixed" colliders="cuboid"><Box args={[0.1, 3, 0.1]} position={[1, 1.5, 0.5]}><meshStandardMaterial color="#444" /></Box></RigidBody>
            <RigidBody type="fixed" colliders="cuboid"><Box args={[2.2, 0.1, 1.2]} position={[0, 1, 0]}><meshStandardMaterial color="#555" /></Box></RigidBody>
            <RigidBody type="fixed" colliders="cuboid"><Box args={[2.2, 0.1, 1.2]} position={[0, 2, 0]}><meshStandardMaterial color="#555" /></Box></RigidBody>
        </group>
    );
}

function EnhancedRoboticArm({ 
  position, 
  rotation = [0, 0, 0],
  isActive, 
  onActivate 
}: { 
  position: [number, number, number];
  rotation?: [number, number, number];
  isActive: boolean; 
  onActivate: () => void;
}) {
  const armRef = useRef<THREE.Group>(null);
  const jointRef = useRef<THREE.Group>(null);
  const endEffectorRef = useRef<THREE.Group>(null);
  const chipRef = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);
  const waferRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (armRef.current && isActive) {
      // Subtle base rotation
      armRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
      
      // Joint articulation
      if (jointRef.current) {
        jointRef.current.rotation.x = -0.2 + Math.sin(state.clock.elapsedTime * 0.7) * 0.15;
      }
      
      // End effector precise movements
      if (endEffectorRef.current) {
        endEffectorRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 1.1) * 0.1;
        endEffectorRef.current.position.y = 0.05 * Math.sin(state.clock.elapsedTime * 0.9);
      }
    }

    if (waferRef.current && isActive) {
      waferRef.current.rotation.y += 0.01;
    }
    
    if (chipRef.current && isActive) {
      chipRef.current.rotation.y += 0.02;
      const intensity = 0.5 + Math.sin(state.clock.elapsedTime * 4) * 0.3;
      if (chipRef.current.material) {
        (chipRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity;
      }
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Base platform */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[4, 0.4, 3]} position={[0, 0.2, 0]}>
          <meshStandardMaterial color="#e0e0e0" metalness={0.1} roughness={0.9} />
        </Box>
        
        {/* Floor markings */}
        <mesh position={[0, 0.41, 0]} rotation={[-Math.PI/2, 0, 0]}>
          <planeGeometry args={[3.8, 2.8]} />
          <meshStandardMaterial 
            color="#f0f0f0" 
            roughness={0.8}
            metalness={0.1}
            transparent
            opacity={0.8}
          />
        </mesh>
        
        <mesh position={[0, 0.42, 0]}>
          <ringGeometry args={[1.2, 1.3, 32]} />
          <meshStandardMaterial color="#ffcc00" transparent opacity={0.7} />
        </mesh>
      </RigidBody>

      {/* Main equipment housing */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[2, 1, 1.5]} position={[0, 0.9, 0]}>
          <meshStandardMaterial color="#444444" metalness={0.8} roughness={0.2} />
        </Box>
      </RigidBody>
      
      {/* Status indicators */}
      <mesh position={[0.8, 1.2, 0.76]}>
        <boxGeometry args={[0.3, 0.1, 0.05]} />
        <meshStandardMaterial 
          color={isActive ? "#00ff44" : "#666666"} 
          emissive={isActive ? "#00ff44" : "#333333"}
          emissiveIntensity={isActive ? 0.8 : 0.2}
        />
      </mesh>
      
      <mesh position={[0.8, 1.0, 0.76]}>
        <boxGeometry args={[0.3, 0.1, 0.05]} />
        <meshStandardMaterial 
          color={isActive ? "#4488ff" : "#666666"} 
          emissive={isActive ? "#4488ff" : "#333333"}
          emissiveIntensity={isActive ? 0.8 : 0.2}
        />
      </mesh>

      {/* Robotic arm assembly */}
      <group 
        ref={armRef} 
        position={[0, 1.4, 0]}
        onClick={onActivate}
        onPointerOver={() => setIsHovered(true)}
        onPointerOut={() => setIsHovered(false)}
      >
        {/* Base rotation unit */}
        <mesh>
          <cylinderGeometry args={[0.4, 0.5, 0.2, 16]} />
          <meshStandardMaterial 
            color="#888888" 
            metalness={0.9} 
            roughness={0.2} 
            emissive={isHovered ? "#0066ff" : "#000000"}
            emissiveIntensity={isHovered ? 0.3 : 0}
          />
        </mesh>
        
        {/* Upper rotation bearing */}
        <mesh position={[0, 0.15, 0]}>
          <torusGeometry args={[0.4, 0.06, 16, 32]} />
          <meshStandardMaterial color="#444444" metalness={0.9} roughness={0.3} />
        </mesh>
        
        {/* First arm segment */}
        <group position={[0, 0.3, 0]}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.15, 0.8, 0.15]} />
            <meshStandardMaterial color="#aaaaaa" metalness={0.9} roughness={0.2} />
          </mesh>
          
          {/* Hydraulic piston 1 */}
          <mesh position={[0.2, 0.3, 0]} rotation={[0, 0, Math.PI/8]}>
            <cylinderGeometry args={[0.03, 0.03, 0.7, 8]} />
            <meshStandardMaterial color="#666666" metalness={0.9} roughness={0.1} />
          </mesh>
          
          {/* Hydraulic piston end caps */}
          <mesh position={[0.2, 0.6, 0]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#444444" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0.2, 0, 0]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#444444" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
        
        {/* Elbow joint with bearings */}
        <group ref={jointRef} position={[0, 0.9, 0]}>
          <mesh rotation={[Math.PI/2, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.15, 12]} />
            <meshStandardMaterial color="#444444" metalness={0.9} roughness={0.3} />
          </mesh>
          
          {/* Joint bearing */}
          <mesh rotation={[0, 0, Math.PI/2]}>
            <torusGeometry args={[0.12, 0.04, 12, 16]} />
            <meshStandardMaterial color="#555555" metalness={0.9} roughness={0.3} />
          </mesh>
          
          {/* Second arm segment */}
          <group position={[0, 0.5, 0.15]}>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.12, 0.9, 0.12]} />
              <meshStandardMaterial color="#aaaaaa" metalness={0.9} roughness={0.2} />
            </mesh>
            
            {/* Hydraulic piston 2 */}
            <mesh position={[0.15, 0, -0.15]} rotation={[0, Math.PI/4, Math.PI/2]}>
              <cylinderGeometry args={[0.025, 0.025, 0.6, 8]} />
              <meshStandardMaterial color="#666666" metalness={0.9} roughness={0.1} />
            </mesh>
          </group>
          
          {/* Precision end-effector (wafer/chip handler) */}
          <group ref={endEffectorRef} position={[0, 1.0, 0.15]}>
            {/* Wrist joint */}
            <mesh rotation={[Math.PI/2, 0, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.12, 12]} />
              <meshStandardMaterial color="#444444" metalness={0.9} roughness={0.3} />
            </mesh>
            
            {/* End effector mounting bracket */}
            <mesh position={[0, 0, 0.2]}>
              <boxGeometry args={[0.3, 0.05, 0.3]} />
              <meshStandardMaterial color="#888888" metalness={0.9} roughness={0.2} />
            </mesh>
            
            {/* Precision chip handling tool - vacuum suction */}
            <mesh position={[0, -0.03, 0.2]}>
              <cylinderGeometry args={[0.15, 0.15, 0.05, 16]} />
              <meshStandardMaterial 
                color={isActive ? "#00aaff" : "#666666"} 
                emissive={isActive ? "#00aaff" : "#000000"}
                emissiveIntensity={isActive ? 0.5 : 0}
                metalness={0.7} 
                roughness={0.3}
              />
            </mesh>
            
            {/* Precision positioning lasers */}
            {isActive && (
              <>
                <mesh position={[-0.13, 0, 0.2]} rotation={[0, 0, Math.PI/2]}>
                  <cylinderGeometry args={[0.005, 0.005, 0.1, 6]} />
                  <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={1} />
                </mesh>
                <mesh position={[0.13, 0, 0.2]} rotation={[0, 0, Math.PI/2]}>
                  <cylinderGeometry args={[0.005, 0.005, 0.1, 6]} />
                  <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={1} />
                </mesh>
              </>
            )}
          </group>
        </group>
      </group>

      {/* Chip wafer processing area */}
      <group position={[0, 1.41, 0.8]}>
        {/* Wafer processing surface */}
        <mesh>
          <cylinderGeometry args={[0.6, 0.6, 0.05, 32]} />
          <meshStandardMaterial color="#111111" metalness={0.5} roughness={0.9} />
        </mesh>
        
        {/* Silicon wafer with chips */}
        <mesh ref={waferRef} position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.01, 32]} />
          <meshStandardMaterial 
            color="#b0c4de" 
            metalness={0.9} 
            roughness={0.1}
            emissive="#4477aa"
            emissiveIntensity={isActive ? 0.2 : 0}
          />
        </mesh>

        {/* Individual chips being processed */}
        {[0.25, 0, -0.25].map((x, i) => (
          <mesh 
            key={i}
            ref={i === 1 ? chipRef : undefined}
            position={[x, 0.06, 0]}
          >
            <boxGeometry args={[0.12, 0.01, 0.12]} />
            <meshStandardMaterial 
              color="#1a472a"
              emissive="#00ff44"
              emissiveIntensity={isActive ? (0.6 + i * 0.2) : 0.2}
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>

      <Text position={[0, 3, 0]} fontSize={0.3} color="#ffffff" textAlign="center">
        Hardware Station
      </Text>
      <Text position={[0, 2.5, 0]} fontSize={0.15} color="#cccccc" textAlign="center">
        Huawei Ascend Chips
      </Text>
      
      {!isActive && (
        <Text position={[0, 2, 0]} fontSize={0.12} color="#ffaa00" textAlign="center">
          Click to activate manufacturing
        </Text>
      )}

      <spotLight
        position={[0, 4, 0]}
        angle={0.6}
        penumbra={0.5}
        intensity={isActive ? 20 : 10}
        color={isActive ? "#d6eaff" : "#ffffff"}
        castShadow
        shadow-bias={-0.001}
      />

      {/* Glow outline */}
      <SimpleGlowOutline
        position={[0, 1.4, 0]}
        scale={[1.08, 1.08, 1.08]}
        geometry={<cylinderGeometry args={[0.5, 0.5, 2, 16]} />}
        isVisible={isHovered && !isActive}
        color="#ffffff"
      />
    </group>
  );
}

function WhiteboardStation({ 
  position, 
  rotation = [0, 0, 0],
  isActive, 
  onActivate,
  textures,
}: { 
  position: [number, number, number]; 
  rotation?: [number, number, number];
  isActive: boolean; 
  onActivate: () => void;
  textures: Exhibit4Textures;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[4, 3, 0.1]} />
        <meshStandardMaterial color="#f8f8f8" />
      </mesh>

      <mesh position={[0, 1.5, -0.05]}>
        <boxGeometry args={[4.2, 3.2, 0.08]} />
        <meshStandardMaterial color="#333333" metalness={0.8} />
      </mesh>

      {/* Whiteboard with texture */}
      <mesh position={[0, 1.5, 0.06]}>
        <planeGeometry args={[3.8, 2.8]} />
        <meshStandardMaterial 
          map={textures.whiteboardTexture}
          emissive={isActive ? "#4466ff" : "#000000"}
          emissiveIntensity={isActive ? 0.3 : 0}
        />
      </mesh>

      <mesh
        position={[0, 1.5, 0.07]}
        onClick={onActivate}
        onPointerOver={() => setIsHovered(true)}
        onPointerOut={() => setIsHovered(false)}
      >
        <planeGeometry args={[3.8, 2.8]} />
        <meshBasicMaterial 
          transparent
          opacity={0.01}
        />
      </mesh>

      <Text position={[0, 3.5, 0]} fontSize={0.3} color="#ffffff" textAlign="center">
        Software Station
      </Text>
      <Text position={[0, 3.1, 0]} fontSize={0.15} color="#cccccc" textAlign="center">
        DeepSeek Architecture Innovation
      </Text>
      
      {!isActive && (
        <Text position={[0, 0.2, 0]} fontSize={0.12} color="#ffaa00" textAlign="center">
          Click whiteboard to analyze architecture
        </Text>
      )}

      <spotLight
        position={[2, 4, 2]}
        angle={0.5}
        penumbra={0.3}
        intensity={isActive ? 18 : 10}
        color={isActive ? "#66aaff" : "#ffffff"}
        castShadow
      />

      <SimpleGlowOutline
        position={[0, 1.5, 0.07]}
        scale={[1.05, 1.05, 1.05]}
        geometry={<boxGeometry args={[4, 3, 0.1]} />}
        isVisible={isHovered && !isActive}
        color="#ffffff"
      />
    </group>
  );
}

function OpenSourceStation({ 
  position, 
  isActive, 
  onActivate 
}: { 
  position: [number, number, number]; 
  isActive: boolean; 
  onActivate: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);

  const exhibitBounds = {
    min: [-20, -2, -212.5] as [number, number, number],
    max: [20, 7, -154.5] as [number, number, number]
  };
  
  const isInExhibit = useZoneVisibility(exhibitBounds);

  const codeLines = useMemo(() => [
    "// Alibaba Qwen-2.5-Coder Open Source Model",
    "import torch",
    "from transformers import AutoTokenizer, AutoModelForCausalLM",
    "",
    "class QwenForCausalLM(nn.Module):",
    "    def __init__(self, config):",
    "        super().__init__()",
    "        self.model = QwenModel(config)",
    "        self.lm_head = nn.Linear(config.hidden_size,",
    "                                config.vocab_size, bias=False)",
    "        ",
    "    def forward(self, input_ids, attention_mask=None):",
    "        outputs = self.model(input_ids, attention_mask)",
    "        hidden_states = outputs.last_hidden_state",
    "        logits = self.lm_head(hidden_states)",
    "        return CausalLMOutput(logits=logits)",
    "",
    "# Model instantiation - Open Source Release",
    "model_name = 'Qwen/Qwen2.5-Coder-7B-Instruct'",
    "tokenizer = AutoTokenizer.from_pretrained(model_name)",
    "model = AutoModelForCausalLM.from_pretrained(",
    "    model_name,",
    "    torch_dtype=torch.bfloat16,",
    "    device_map='auto'",
    ")",
    "",
    "# Inference example",
    "prompt = 'Write a function to reverse a string'",
    "inputs = tokenizer(prompt, return_tensors='pt')",
    "outputs = model.generate(**inputs, max_length=200)",
    "response = tokenizer.decode(outputs[0])",
    "print(response)",
    "",
    "# Licensed under Apache 2.0",
    "# Enabling global developer ecosystem collaboration",
    "",
    "# Restarting output...",
    ""
  ], []);

  const maxVisibleLines = 20;

  // Continuous typing effect
  useEffect(() => {
    const typeInterval = setInterval(() => {
      setCurrentCharIndex(prevChar => {
        const currentLine = codeLines[currentLineIndex];
        
        if (prevChar < currentLine.length) {
          return prevChar + 1;
        } else {
          // Move to next line
          setCurrentLineIndex(prevLine => (prevLine + 1) % codeLines.length);
          setDisplayedLines(prevLines => {
            const newLines = [...prevLines];
            newLines.push(currentLine);
            
            // Keep only the last maxVisibleLines for scrolling effect
            if (newLines.length > maxVisibleLines) {
              newLines.shift();
            }
            
            return newLines;
          });
          return 0;
        }
      });
    }, 80); // Adjust typing speed here

    return () => clearInterval(typeInterval);
  }, [currentLineIndex, codeLines]);

  // Reset when reaching end
  useEffect(() => {
    if (currentLineIndex === 0 && currentCharIndex === 0) {
      setDisplayedLines([]);
    }
  }, [currentLineIndex, currentCharIndex]);

  const currentLine = codeLines[currentLineIndex];
  const currentDisplayLine = currentLine.substring(0, currentCharIndex);

  return (
    <group position={position}>
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[2.5, 1.2, 1.5]} position={[0, 0.6, 0]}>
          <meshStandardMaterial color="#444444" metalness={0.8} roughness={0.2} />
        </Box>
      </RigidBody>

      {/* Computer monitor frame */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[2, 1.5, 0.1]} position={[0, 2, -0.6]}>
          <meshStandardMaterial color="#111111" />
        </Box>
      </RigidBody>

      {/* Screen bezel */}
      <mesh position={[0, 2, -0.55]}>
        <boxGeometry args={[1.9, 1.4, 0.05]} />
        <meshStandardMaterial color="#000000" />
      </mesh>

      {/* Actual screen surface */}
      <mesh 
        position={[0, 2, -0.52]}
        onClick={onActivate}
        onPointerOver={() => setIsHovered(true)}
        onPointerOut={() => setIsHovered(false)}
      >
        <planeGeometry args={[1.8, 1.3]} />
        <meshStandardMaterial 
          color="#001100"
          emissive="#002200"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Code display with continuous typing and scrolling */}
      {isInExhibit && (
        <Html
          transform
          occlude="blending"
          zIndexRange={[100, 0]}
          position={[0, 2, -0.51]}
          rotation={[0, 0, 0]}
          scale={0.2}
        >
          <div style={{
            width: '360px',
            height: '260px',
            backgroundColor: 'rgba(0, 30, 0, 0.98)',
            color: '#00ff88',
            fontFamily: '"Courier New", monospace',
            fontSize: '10px',
            padding: '8px',
            overflow: 'hidden',
            border: '1px solid #00ff88',
            borderRadius: '2px',
            lineHeight: '1.1',
            whiteSpace: 'pre',
            pointerEvents: 'none',
          }}>
            {displayedLines.map((line, index) => (
              <div key={index}>{line}</div>
            ))}
            <div>
              {currentDisplayLine}
              <span style={{ 
                color: '#ffff00', 
                animation: 'blink 1s infinite' 
              }}>█</span>
            </div>
            <style jsx>{`
              @keyframes blink {
                0%, 50% { opacity: 1; }
                51%, 100% { opacity: 0; }
              }
            `}</style>
          </div>
        </Html>
      )}

      <Text position={[0, 3.2, 0]} fontSize={0.3} color="#ffffff" textAlign="center">
        Open-Source Station
      </Text>
      <Text position={[0, 2.8, 0]} fontSize={0.15} color="#cccccc" textAlign="center">
        Alibaba Qwen Models
      </Text>
      
      {!isActive && (
        <Text position={[0, 0.2, 0]} fontSize={0.12} color="#ffaa00" textAlign="center">
          Click to access repository
        </Text>
      )}

      <spotLight
        position={[-2, 4, 0]}
        angle={0.6}
        penumbra={0.5}
        intensity={15}
        color="#00ff88"
        castShadow
      />

      {/* Glow outline for computer */}
      <SimpleGlowOutline
        position={[0, 2, -0.55]}
        scale={[1.05, 1.05, 1.05]}
        geometry={<boxGeometry args={[2, 1.5, 0.1]} />}
        isVisible={isHovered && !isActive}
        color="#ffffff"
      />
    </group>
  );
}

function EcosystemCore({ 
  position, 
  activatedStations, 
  onCollect 
}: { 
  position: [number, number, number]; 
  activatedStations: string[]; 
  onCollect: () => void;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  const [, setIsHovered] = useState(false);
  const { hasEcosystemCore, isGardenBloomed } = useAppStore();

  const progress = activatedStations.length / 3;
  const isFullyCharged = activatedStations.length === 3;
  
  const shouldShowCore = !hasEcosystemCore && !isGardenBloomed;

  useFrame((state) => {
    if (coreRef.current && shouldShowCore) {
      coreRef.current.rotation.y += 0.02;
      
      if (isFullyCharged) {
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.3;
        coreRef.current.scale.setScalar(pulse);
        
        const material = coreRef.current.material as THREE.MeshStandardMaterial;
        material.emissiveIntensity = 2 + Math.sin(state.clock.elapsedTime * 6) * 0.5;
      } else if (progress > 0) {
        const targetScale = 0.5 + (progress * 0.5);
        coreRef.current.scale.setScalar(targetScale);
      }
    }
  });

  return (
    <group position={position}>
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[2, 1.5, 2]} position={[0, 0.75, 0]}>
          <meshStandardMaterial color="#666666" metalness={0.9} roughness={0.1} />
        </Box>
      </RigidBody>

      {shouldShowCore && (
        <>
          <mesh 
            ref={coreRef}
            position={[0, 2, 0]}
            onClick={isFullyCharged ? onCollect : undefined}
            onPointerOver={() => setIsHovered(true)}
            onPointerOut={() => setIsHovered(false)}
          >
            <sphereGeometry args={[0.4, 32, 32]} />
            <meshStandardMaterial
              color={isFullyCharged ? "#ffffff" : "#444444"}
              emissive={isFullyCharged ? "#4488ff" : "#001122"}
              emissiveIntensity={isFullyCharged ? 2 : progress * 0.8}
              transparent
              opacity={0.3 + progress * 0.7}
              metalness={0.1}
              roughness={0.1}
            />
          </mesh>

          {isFullyCharged && (
            <Sparkles
              count={80}
              scale={3}
              size={6}
              speed={1}
              color="#4488ff"
              position={[0, 2, 0]}
            />
          )}
        </>
      )}

      {hasEcosystemCore && !isGardenBloomed && (
        <Text position={[0, 2, 0]} fontSize={0.4} color="#00ff44" textAlign="center">
          Core Collected!
        </Text>
      )}

      {isGardenBloomed && (
        <Text position={[0, 2, 0]} fontSize={0.4} color="#44ff44" textAlign="center">
          Core Planted!
          {'\n'}Garden Bloomed
        </Text>
      )}

      {activatedStations.map((station, i) => (
        <mesh key={station} position={[
          Math.cos((i / 3) * Math.PI * 2) * 1.5,
          2,
          Math.sin((i / 3) * Math.PI * 2) * 1.5
        ]}>
          <sphereGeometry args={[0.1]} />
          <meshStandardMaterial
            color={
              station === 'hardware' ? "#00ff44" :
              station === 'software' ? "#66aaff" : "#00ff88"
            }
            emissive={
              station === 'hardware' ? "#00ff44" :
              station === 'software' ? "#66aaff" : "#00ff88"
            }
            emissiveIntensity={1}
          />
        </mesh>
      ))}

      <Text position={[0, 3.5, 0]} fontSize={0.4} color="#ffffff" textAlign="center">
        Ecosystem Core
      </Text>
      <Text position={[0, 3, 0]} fontSize={0.2} color="#cccccc" textAlign="center">
        Progress: {activatedStations.length}/3
      </Text>
      
      {isFullyCharged && shouldShowCore && (
        <Text position={[0, 1, 0]} fontSize={0.15} color="#ffff00" textAlign="center">
          Click to collect the Core!
        </Text>
      )}

      <pointLight
        position={[0, 2, 0]}
        intensity={progress * 20}
        color={isFullyCharged ? "#4488ff" : "#ffffff"}
        distance={8}
      />
    </group>
  );
}

export default function Exhibit4() {
  const { 
    activatedStations = [], 
    setActivatedStations, 
    hasEcosystemCore,
    setHasEcosystemCore,
    isGardenBloomed
  } = useAppStore();

  const textures = useExhibit4Materials();

  const handleStationActivate = (stationId: string) => {
    if (!activatedStations.includes(stationId)) {
      setActivatedStations([...activatedStations, stationId]);
    }
  };

  const handleCoreCollect = () => {
    if (activatedStations.length === 3) {
      setHasEcosystemCore(true);
    }
  };

  return (
    <group>
      <ambientLight intensity={0.1} color="#ffaa44" />
      
      <pointLight position={[-5, 4, -5]} intensity={8} color="#ffcc66" distance={12} />
      <pointLight position={[5, 4, 5]} intensity={8} color="#ffcc66" distance={12} />
      <pointLight position={[0, 4, 0]} intensity={10} color="#ffffff" distance={15} />

      <Text position={[0, 4, 8]} fontSize={1.2} color="white">
        The Incubator Garage
      </Text>
      <Text position={[0, 3, 8]} fontSize={0.4} color="#cccccc" maxWidth={20} textAlign="center">
        Crisis sparks innovation. Adaptation emerges from necessity.
      </Text>

      <PowerCable 
        from={[-13.85, 1, -4]} 
        to={[0, 1, 0]} 
        isActive={activatedStations.includes('hardware')} 
        isPoweredDown={hasEcosystemCore || isGardenBloomed}
      />
      <PowerCable 
        from={[14.5, 1, 0]} 
        to={[0, 1, 0]} 
        isActive={activatedStations.includes('software')} 
        isPoweredDown={hasEcosystemCore || isGardenBloomed}
      />
      <PowerCable 
        from={[0, 1, -8]} 
        to={[0, 1, 0]} 
        isActive={activatedStations.includes('opensource')} 
        isPoweredDown={hasEcosystemCore || isGardenBloomed}
      />

      <EnhancedRoboticArm 
        position={[-13.85, 0, -4]} 
        rotation={[0, Math.PI/2, 0]}
        isActive={activatedStations.includes('hardware')}
        onActivate={() => handleStationActivate('hardware')}
      />
      
      <WhiteboardStation 
        position={[14.5, 1, 0]} 
        rotation={[0, -Math.PI/2, 0]}
        isActive={activatedStations.includes('software')}
        onActivate={() => handleStationActivate('software')}
        textures={textures}
      />
      
      <OpenSourceStation 
        position={[0, 0, -8]} 
        isActive={activatedStations.includes('opensource')}
        onActivate={() => handleStationActivate('opensource')}
      />

      <EcosystemCore 
        position={[0, 0, 0]}
        activatedStations={activatedStations}
        onCollect={handleCoreCollect}
      />

      {/* Room Structure */}
      <Ceiling 
        position={[0, 5, 0]}
        size={[30, 0.4, 30]}
        color="#ccc"
      />

      <Floor 
        position={[0, -0.1, 0]} 
        size={[30, 0.4, 30]} 
        color = "#ccc"
      />

      <GarageEnvironment textures={textures} />
                  
      <GarageDoor position={[0, 2.5, 15]} />
      <DoorButton />
      
      {/* Floating exclamation marks for inactive stations */}
      <FloatingExclamation 
        position={[-13.85, 4, -4]} 
        isVisible={!activatedStations.includes('hardware')} 
      />
      <FloatingExclamation 
        position={[14.3, 4, 0]} 
        isVisible={!activatedStations.includes('software')} 
      />
      <FloatingExclamation 
        position={[0, 4, -8]} 
        isVisible={!activatedStations.includes('opensource')} 
      />
      
      {/* Activation indicators for completed stations */}
      <ActivationIndicator 
        position={[-13.85, 4.5, -4]} 
        rotation={[0, Math.PI/2, 0]}
        isActive={activatedStations.includes('hardware')} 
      />
      <ActivationIndicator 
        position={[14.5, 4.5, 0]} 
        rotation={[0, -Math.PI/2, 0]}
        isActive={activatedStations.includes('software')} 
      />
      <ActivationIndicator 
        position={[0, 3.5, -8]} 
        isActive={activatedStations.includes('opensource')} 
      />
                  
      <CardboardBox position={[-10, 0.5, 14]} />
      <CardboardBox position={[-10.95, 0.4, 14]} scale={0.8} />
      <CardboardBox position={[-9.9, 1.3, 14]} scale={0.5} />

      <Shelf position={[14.1, 0, 10]} rotation={[0, Math.PI / 2, 0]}/>
      <CardboardBox position={[14.1, 2.3, 10]} scale={0.4} />

      <WorkTable position={[-10, 0, -10]} rotation={[0, Math.PI/4, 0]} />
      <OfficeChair position={[-9, 0, -9]} rotation={[0, Math.PI, 0]} />
      <Laptop position={[-10.5, 1.6, -9.5]} rotation={[0, Math.PI/4, 0]} />
      <ResearchPapers position={[-9.5, 1.6, -10.5]} />
      
      <WorkTable position={[-8, 0, 14]} />
      <Printer position={[-8, 1.6, 14]} rotation={[0, Math.PI, 0]}/>
      
      <WorkTable position={[10, 0, -12]} rotation={[0, -Math.PI/6, 0]} />
      <OfficeChair position={[9.5, 0, -11]} rotation={[0, Math.PI, 0]} />
      <Laptop position={[9.5, 1.6, -12]} rotation={[0, -Math.PI/6, 0]} />
      <ResearchPapers position={[11, 1.6, -11.5]} />

      <ServerRack position={[13, 0, -14]} />
      
      <WorkTable position={[5, 0, -14]} />
      <Printer position={[5, 1.6, -14]} />
      
      <WorkTable position={[-14, 0, 5]} rotation={[0, Math.PI/2, 0]} />
      <OfficeChair position={[-12, 0, 5]} rotation={[0, -Math.PI/2, 0]} />
      <Laptop position={[-14, 1.6, 5]} rotation={[0, Math.PI/2, 0]} />

      <CoffeeTable position={[-14, 0, 10]} rotation={[0, Math.PI/2, 0]} />
      <CoffeeMachine position={[-14, 1.04, 10.4]} rotation={[0, Math.PI/2, 0]} />
      <CoffeePot position={[-14, 1.08, 9.8]} rotation={[0, Math.PI/2, 0]} />
      <CoffeeCups position={[-13.8, 1.08, 9.6]} rotation={[0, Math.PI/2, 0]} />
      <WaterCooler position={[-14, 0, 12]} rotation={[0, Math.PI/2, 0]}/>

      <FileDrawer position={[14, 0, 12.2]} rotation={[0, Math.PI, 0]}/>
      <FileDrawer position={[14, 0, 14]} rotation={[0, Math.PI, 0]}/>
      <ToolRack position={[-14.5, 0, 0]} rotation={[0, Math.PI/2, 0]} />

      <ExhibitDescription
        position={[-14.5, 2.5, -8]}
        rotation={[0, Math.PI/2, 0]}
        title="Huawei's Ascend: Forging a Domestic Foundation"
        content="In the face of severed supply chains, Huawei embarked on a determined, long-term effort to achieve hardware self-sufficiency. The development of chips such as the Ascend 910B was pivotal, reportedly achieving performance comparable to restricted NVIDIA chips in key training tasks. More importantly, Huawei complemented its hardware with a robust software ecosystem: the CANN (Compute Architecture for Neural Networks) software stack and the MindSpore deep-learning framework. This full-stack approach, from silicon to software, created a viable domestic alternative, demonstrating a strategic choice to not just replace foreign hardware, but to build a truly independent and self-reliant AI platform."
        maxWidth={3}
        height={3.5}
        fontSize={0.1}
        titleFontSize={0.12}
        textColor="#000"
        backgroundColor="#fff"
        borderColor="#fff"
      />

      <ExhibitDescription
        position={[14.5, 2.5, 3.5]}
        rotation={[0, -Math.PI/2, 0]}
        title="DeepSeek: Doing More with Less"
        content="DeepSeek proved that progress was possible without relying solely on massive amounts of hardware. With the release of DeepSeek V3 in late 2024, they demonstrated a mastery of efficient model design, using advanced architectures like Mixture-of-Experts (MoE) and techniques like mixed precision training. This allowed their models to achieve top-tier performance while using fewer computational resources than their larger international rivals. By focusing on novel architectures and training methods, DeepSeek provided the Chinese AI ecosystem with powerful, open-source tools that were uniquely optimized for a hardware-constrained environment."
        maxWidth={2}
        height={3.2}
        fontSize={0.1}
        titleFontSize={0.12}
        textColor="#000"
        backgroundColor="#fff"
        borderColor="#fff"
      />

      <ExhibitDescription
        position={[-6, 3, -14.7]}
        title="Alibaba's Qwen: Open-Sourcing the Future"
        content="Alibaba's decision to open-source its Qwen (Tongyi Qianwen) family of models was a strategic initiative to cultivate a robust domestic developer community. They released a wide range of models, from small, device-native versions to the powerful Qwen3, and fostered a vibrant community through their ModelScope platform. This strategy was a resounding success, with Qwen models accumulating millions of downloads and becoming a foundational tool for startups, researchers, and even larger companies across China. This transformed open-source from a collaborative ideal into a strategic tool, accelerating domestic innovation by providing a shared, powerful, and accessible foundation for everyone to build upon."
        maxWidth={3}
        height={3.2}
        fontSize={0.1}
        titleFontSize={0.12}
        textColor="#000"
        backgroundColor="#fff"
        borderColor="#fff"
      />
    </group>
  );
}