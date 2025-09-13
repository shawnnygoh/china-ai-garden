import { useMemo, useRef, useState, useEffect } from 'react';
import { RigidBody, CuboidCollider, RapierRigidBody } from '@react-three/rapier';
import { Text, Box, Html } from '@react-three/drei';
import { useAppStore } from '@/lib/store';
import { Ceiling, Floor, Wall, WallWithDoor } from '../Layout';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DataModule {
  id: string;
  position: [number, number, number];
  headline: string;
  description: string;
  isActive: boolean;
}

function FlickeringEmergencyLight() {
  const { isGpuWallTriggered, isGpuWallFallen } = useAppStore();
  const lightRef = useRef<THREE.PointLight | null>(null);
  
  useFrame((state) => {
    if (lightRef.current && isGpuWallTriggered && !isGpuWallFallen) {
      // Flickering effect
      const flicker = 0.5 + Math.sin(state.clock.elapsedTime * 15) * 0.3 + 
                     Math.sin(state.clock.elapsedTime * 23) * 0.2;
      lightRef.current.intensity = Math.max(0.1, flicker * 8);
    }
  });

  if (!isGpuWallTriggered || isGpuWallFallen) return null;

  return (
    <pointLight
      ref={lightRef}
      position={[-6, 4, 22]}
      intensity={8}
      color="#ff2222"
      distance={20}
      castShadow
    />
  );
}

function RealisticGpuCard({ position, wallState, index }: { 
  position: [number, number, number], 
  wallState: string,
  index: number
}) {
  const gpuRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (gpuRef.current && wallState === 'blocking') {
      // Subtle sparking animation
      const spark = Math.sin(state.clock.elapsedTime * 10 + index) * 0.1;
      gpuRef.current.position.y = position[1] + spark * 0.05;
    }
  });

  return (
    <group ref={gpuRef} position={position}>
      {/* Main GPU PCB (the green circuit board) */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[1.1, 0.45, 0.15]} />
        <meshStandardMaterial 
          color="#1a4a2e" 
          roughness={0.3}
          metalness={0.1}
        />
      </mesh>
      
      {/* GPU Cooler Shroud */}
      <mesh position={[0, 0, 0.1]} castShadow>
        <boxGeometry args={[1.05, 0.4, 0.2]} />
        <meshStandardMaterial 
          color="#2a2a2a" 
          roughness={0.2}
          metalness={0.8}
          emissive={wallState === 'blocking' ? "#444400" : "#000000"}
          emissiveIntensity={wallState === 'blocking' ? 0.3 : 0}
        />
      </mesh>

      {/* Cooling Fans (2 fans side by side) */}
      <mesh position={[-0.25, 0, 0.2]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.05, 8]} />
        <meshStandardMaterial 
          color="#333333" 
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0.25, 0, 0.2]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.05, 8]} />
        <meshStandardMaterial 
          color="#333333" 
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* Heat Pipes */}
      {Array.from({ length: 3 }).map((_, i) => (
        <mesh 
          key={`heatpipe-${i}`} 
          position={[0.3 - i * 0.3, -0.15, 0.08]} 
          castShadow
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.02, 0.02, 0.3]} />
          <meshStandardMaterial 
            color="#8a4f2b" 
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
      ))}

      {/* Power Connectors */}
      <mesh position={[0.4, 0.1, 0.05]} castShadow>
        <boxGeometry args={[0.1, 0.15, 0.08]} />
        <meshStandardMaterial 
          color="#1a1a1a" 
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>

      {/* Display Ports */}
      {Array.from({ length: 3 }).map((_, i) => (
        <mesh key={`port-${i}`} position={[-0.45, 0.1 - i * 0.08, 0.05]} castShadow>
          <boxGeometry args={[0.05, 0.06, 0.03]} />
          <meshStandardMaterial 
            color="#444444" 
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
      ))}

      {/* Status LEDs */}
      <mesh position={[0.3, 0.15, 0.25]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.01]} />
        <meshStandardMaterial 
          color={wallState === 'blocking' ? "#ff0000" : "#00ff00"}
          emissive={wallState === 'blocking' ? "#ff0000" : "#00ff00"}
          emissiveIntensity={1}
        />
      </mesh>

      {/* Backplate */}
      <mesh position={[0, 0, -0.1]} castShadow>
        <boxGeometry args={[1.1, 0.45, 0.05]} />
        <meshStandardMaterial 
          color="#1a1a1a" 
          roughness={0.4}
          metalness={0.7}
        />
      </mesh>
    </group>
  );
}

function InstancedGpuBlocks() {
  const { isGpuWallTriggered, isGpuWallFallen } = useAppStore();
  const wallRef = useRef<RapierRigidBody | null>(null);
  const [wallState, setWallState] = useState('hidden');

  const gpuBlocks = useMemo(() => {
    const blocks = [];
    const rows = 6;
    const cols = 22;
    const blockWidth = 1.3;
    const blockHeight = 0.7;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        blocks.push({
          position: [
            (col - cols/2 + 0.5) * blockWidth,
            (row - rows/2 + 0.5) * blockHeight,
            0
          ] as [number, number, number]
        });
      }
    }
    return blocks;
  }, []);

  useFrame((state, delta) => {
    if (!wallRef.current) return;
    const currentPos = wallRef.current.translation();

    if (isGpuWallTriggered && wallState === 'hidden') {
      setWallState('slamming');
    }

    if (wallState === 'slamming') {
      const targetY = 2.5;
      const newY = THREE.MathUtils.lerp(currentPos.y, targetY, delta * 8);
      wallRef.current.setNextKinematicTranslation({
        x: currentPos.x, y: newY, z: currentPos.z
      });
      if (Math.abs(newY - targetY) < 0.1) setWallState('blocking');
    }

    if (isGpuWallFallen && wallState === 'blocking') {
      setWallState('crumbling');
    }

    if (wallState === 'crumbling') {
      const targetY = -5;
      const newY = THREE.MathUtils.lerp(currentPos.y, targetY, delta * 3);
      wallRef.current.setNextKinematicTranslation({
        x: currentPos.x, y: newY, z: currentPos.z
      });
    }
  });

  const initialY = wallState === 'hidden' ? 15 : 2.5;

  return (
    <RigidBody 
      ref={wallRef}
      type="kinematicPosition" 
      colliders="cuboid"
      position={[0, initialY, 15]}
    >
      <CuboidCollider args={[5, 2, 0.3]} />
      {gpuBlocks.map((block, index) => (
        <RealisticGpuCard
          key={index}
          position={block.position}
          wallState={wallState}
          index={index}
        />
      ))}
    </RigidBody>
  );
}

function RedTriggerLine({ onCross }: { onCross: () => void }) {
  const [hasTriggered, setHasTriggered] = useState(false);
  
  return (
    <group>
      {/* Visual red line */}
      <mesh position={[0, 0.05, 30]}>
        <boxGeometry args={[16, 0.02, 0.1]} />
        <meshStandardMaterial 
          color="#ff0000"
          emissive="#ff0000"
          emissiveIntensity={1}
          transparent
          opacity={0.8}
        />
      </mesh>
      
      {/* Invisible trigger collider */}
      {!hasTriggered && (
        <CuboidCollider
          args={[8, 3, 0.5]}
          position={[0, 2, 25]}
          sensor
          onIntersectionEnter={() => {
            if (!hasTriggered) {
              setHasTriggered(true);
              onCross();
            }
          }}
        />
      )}
    </group>
  );
}

function DetailedServerRack({ onModuleInteract }: { onModuleInteract: (moduleId: string) => void }) {
  const { isGpuWallTriggered, touchedModules } = useAppStore();
  const rackRef = useRef<RapierRigidBody | null>(null);

  const modules: DataModule[] = [
    {
      id: 'module1',
      position: [0, 1.5, 0.3],
      headline: "US Bans Advanced AI Chips",
      description: "October 2022: Export controls prohibit NVIDIA A100/H100 GPU exports to China",
      isActive: touchedModules?.includes('module1') || false
    },
    {
      id: 'module2', 
      position: [0, 0.3, 0.3],
      headline: "Restrictions Tighten Further", 
      description: "October 2023: Ban extended to A800/H800 chips which were developed for China",
      isActive: touchedModules?.includes('module2') || false
    },
    {
      id: 'module3',
      position: [0, -0.9, 0.3], 
      headline: "Efforts to Circumvent Export Controls",
      description: "China seeks alternative avenues to acquire AI chips amid U.S. export bans, including reexports and gray markets",
      isActive: touchedModules?.includes('module3') || false
    }
  ];

  return (
    <group position={[-6, 2.5, 22]}>
      {/* Main server rack frame */}
      <RigidBody type="fixed" colliders="cuboid" ref={rackRef}>
        <Box args={[1.5, 5, 0.8]} castShadow>
          <meshStandardMaterial 
            color="#0a0a0a" 
            roughness={0.3}
            metalness={0.9}
            emissive="#444400"
            emissiveIntensity={0}
          />
        </Box>
      </RigidBody>

      {/* Server rack details */}
      {/* Ventilation grilles */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={`vent-${i}`} position={[0.6, 1.5 - i * 0.4, 0.1]}>
          <boxGeometry args={[0.3, 0.05, 0.02]} />
          <meshStandardMaterial color="#333333" metalness={0.8} />
        </mesh>
      ))}

      {/* Power indicators */}
      {Array.from({ length: 3 }).map((_, i) => (
        <mesh key={`power-${i}`} position={[0.5, 1.8 - i * 1.2, 0.41]}>
          <cylinderGeometry args={[0.02, 0.02, 0.01]} />
          <meshStandardMaterial 
            color={isGpuWallTriggered ? "#ff0000" : "#00ff00"}
            emissive={isGpuWallTriggered ? "#ff0000" : "#00ff00"}
            emissiveIntensity={1}
          />
        </mesh>
      ))}

      {/* Cable management */}
      {Array.from({ length: 4 }).map((_, i) => (
        <mesh key={`cable-${i}`} position={[-0.6, 1.5 - i * 0.6, -0.3]}>
          <cylinderGeometry args={[0.02, 0.02, 0.4]} />
          <meshStandardMaterial color="#222222" />
        </mesh>
      ))}

      {/* Rack rails */}
      <mesh position={[0.75, 0, -0.35]}>
        <boxGeometry args={[0.05, 4, 0.1]} />
        <meshStandardMaterial color="#666666" metalness={0.9} />
      </mesh>
      <mesh position={[-0.75, 0, -0.35]}>
        <boxGeometry args={[0.05, 4, 0.1]} />
        <meshStandardMaterial color="#666666" metalness={0.9} />
      </mesh>

      {/* Data modules */}
      {modules.map((module) => (
        <DataModuleComponent
          key={module.id}
          module={module}
          isRackActive={isGpuWallTriggered}
          onClick={() => onModuleInteract(module.id)}
        />
      ))}
    </group>
  );
}

function DataModuleComponent({ 
  module, 
  isRackActive, 
  onClick 
}: { 
  module: DataModule; 
  isRackActive: boolean; 
  onClick: () => void; 
}) {
  const moduleRef = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isRetracted, setIsRetracted] = useState(false);

  useFrame((state, delta) => {
    if (moduleRef.current) {
      if (isRetracted) {
        const currentZ = moduleRef.current.position.z;
        const targetZ = -0.2;
        const newZ = THREE.MathUtils.lerp(currentZ, targetZ, delta * 5);
        moduleRef.current.position.z = newZ;
      }
    }
  });

  useEffect(() => {
    if (module.isActive) {
      setIsRetracted(true);
    }
  }, [module.isActive]);

  const handleClick = () => {
    if (isRackActive && !isRetracted) {
      onClick();
    }
  };

  return (
    <group position={module.position}>
      <mesh
        ref={moduleRef}
        onClick={handleClick}
        onPointerOver={() => setIsHovered(true)}
        onPointerOut={() => setIsHovered(false)}
      >
        <boxGeometry args={[1.2, 0.4, 0.3]} />
        <meshStandardMaterial
          color={isRetracted ? "#222222" : "#0066ff"}
          emissive={isRetracted ? "#000000" : "#0066ff"}
          emissiveIntensity={
            isRetracted ? 0 : 
            !isRackActive ? 0 :
            isHovered ? 1.5 : 0.8
          }
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>

      {/* Module text display */}
      {isRackActive && !isRetracted && (
        <Html
          position={[0, 0, 0.2]}
          center
          distanceFactor={6}
        >
          <div style={{
            backgroundColor: 'rgba(0, 20, 50, 0.9)',
            color: '#00ccff',
            padding: '8px 12px',
            borderRadius: '8px',
            border: '1px solid #0066ff',
            width: '200px',
            textAlign: 'center',
            fontSize: '16px',
            fontFamily: 'monospace'
          }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>
              {module.headline}
            </div>
            <div style={{ fontSize: '14px', color: '#88ccff' }}>
              {module.description}
            </div>
            {!isRetracted && <div style={{ fontSize: '12px', marginTop: '4px', color: '#ffaa00' }}>
              Click to process data
            </div>}
          </div>
        </Html>
      )}
    </group>
  );
}

function FinalServerFlash({ isActive }: { isActive: boolean }) {
  const flashRef = useRef<THREE.PointLight>(null);
  
  useFrame((state) => {
    if (flashRef.current && isActive) {
      const intensity = 2 + Math.sin(state.clock.elapsedTime * 20) * 1.5;
      flashRef.current.intensity = intensity;
    }
  });

  if (!isActive) return null;

  return (
    <pointLight
      ref={flashRef}
      position={[-6, 3, 20]}
      intensity={30}
      color="#ffffff"
      distance={25}
    />
  );
}

export default function Exhibit3() {
  const { 
    isGpuWallTriggered, 
    setGpuWallTriggered,
    isGpuWallFallen,
    setGpuWallFallen,
    touchedModules = [],
    setTouchedModules
  } = useAppStore();

  const [showFinalFlash, setShowFinalFlash] = useState(false);

  const handleRedLineCross = () => {
    if (!isGpuWallTriggered) {
      console.log('Crisis triggered! GPU wall slamming down...');
      setGpuWallTriggered(true);
    }
  };

  const handleModuleInteract = (moduleId: string) => {
    if (!touchedModules.includes(moduleId)) {
      const newTouchedModules = [...touchedModules, moduleId];
      setTouchedModules(newTouchedModules);
      
      console.log(`Module ${moduleId} touched. Progress: ${newTouchedModules.length}/3`);
      
      // Check if all modules are touched
      if (newTouchedModules.length === 3) {
        console.log('All modules processed! Server overloading...');
        setShowFinalFlash(true);
        
        // Delay the wall crumbling
        setTimeout(() => {
          console.log('GPU wall crumbling!');
          setGpuWallFallen(true);
          setShowFinalFlash(false);
        }, 2000);
      }
    }
  };

  return (
    <group>
      {/* Exhibit ceiling */}
      <Ceiling 
        position={[0, 5.2, 15]}
        size={[30, 0.5, 30]}
        color="#000"
      />

      <Floor 
        position={[0, -0.1, 15]} 
        size={[30, 0.5, 30]} 
        color = "#000"
      />

      {/* Dramatic crisis lighting */}
      {isGpuWallTriggered && !isGpuWallFallen && (
        <>
          <ambientLight intensity={0.05} color="#ff0000" />
          <FlickeringEmergencyLight />
        </>
      )}
      
      {!isGpuWallTriggered && (
        <pointLight 
          position={[0, 8, 20]} 
          intensity={12} 
          color="#ffffff" 
          distance={25}
        />
      )}

      <Wall position={[-15, 2.5, 14.85]} args={[0.4, 5, 30]} color='#000' />
      <Wall position={[15, 2.5, 14.85]} args={[0.4, 5, 30]} color='#000' />

      <Wall position={[-11.75, 2.5, 30]} args={[6.5, 5, 0.3]} color='#000' />
      <Wall position={[11.75, 2.5, 30]} args={[6.5, 5, 0.3]} color='#000' />
      
      {/* Exit door - moved closer */}
      <WallWithDoor 
        position={[0, 2.5, 0]} 
        args={[30, 5, 0.4]}
        doorPosition={[0, 0, 0]}
        doorSize={[12, 5, 0.4]}
        color='#000'
      />

      {/* Title */}
      <Text position={[0, 4, 18]} fontSize={2.5} color="#ff4444">
        THE WALL
      </Text>

      {/* Red trigger line */}
      <RedTriggerLine onCross={handleRedLineCross} />

      {/* Server rack */}
      <DetailedServerRack onModuleInteract={handleModuleInteract} />
      
      {/* GPU wall */}
      <InstancedGpuBlocks />

      {/* Final server flash effect */}
      <FinalServerFlash isActive={showFinalFlash} />

      {/* Status text */}
      {isGpuWallTriggered && (
        <Text position={[0, 2, 18]} fontSize={0.6} color="#ffaa00" textAlign="center">
          {touchedModules.length === 3 
            ? "SYSTEM OVERLOAD - WALL COMPROMISED" 
            : `CRISIS DATA: ${touchedModules.length}/3 MODULES PROCESSED`}
        </Text>
      )}
    </group>
  );
}