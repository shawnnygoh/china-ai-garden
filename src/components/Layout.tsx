import { RigidBody } from '@react-three/rapier';
import { Box, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export function Wall({ position, args, color = "#1f1f29", customMaterial = null }: { 
  position: [number, number, number], 
  args: [number, number, number],
  color?: string,
  customMaterial?: React.ReactNode
}) {
  return (
    <RigidBody type="fixed" colliders="cuboid" position={position}>
      <Box args={args} castShadow receiveShadow>
        {customMaterial || 
          <meshStandardMaterial 
            color={color} 
            roughness={0.3} 
            metalness={0.4} 
          />
        }
      </Box>
    </RigidBody>
  );
}

export function WallWithDoor({ 
  position, 
  args, 
  doorSize,
  color = "#1f1f29",
  customMaterial = null
}: { 
  position: [number, number, number], 
  args: [number, number, number],
  doorPosition: [number, number, number],
  doorSize: [number, number, number],
  color?: string,
  customMaterial?: React.ReactNode
}) {
  const [wallWidth, wallHeight, wallDepth] = args;
  const [doorWidth, doorHeight] = doorSize;
  
  const sideWidth = (wallWidth - doorWidth) / 2;
  const topHeight = wallHeight - doorHeight;
  
  return (
    <group>
      {sideWidth > 0.1 && (
        <Wall 
          position={[position[0] - wallWidth/2 + sideWidth/2, position[1], position[2]]}
          args={[sideWidth, wallHeight, wallDepth]}
          color={color}
          customMaterial={customMaterial}
        />
      )}
      
      {sideWidth > 0.1 && (
        <Wall 
          position={[position[0] + wallWidth/2 - sideWidth/2, position[1], position[2]]}
          args={[sideWidth, wallHeight, wallDepth]}
          color={color}
          customMaterial={customMaterial}
        />
      )}
      
      {topHeight > 0.1 && (
        <Wall 
          position={[position[0], position[1] + wallHeight/2 - topHeight/2, position[2]]}
          args={[doorWidth, topHeight, wallDepth]}
          color={color}
          customMaterial={customMaterial}
        />
      )}
    </group>
  );
}

function FloorWithTexture({ 
  position, 
  size, 
  textureUrl,
  textureRepeat,
  color,
  customMaterial 
}: {
  position: [number, number, number], 
  size: [number, number, number],
  textureUrl: string,
  textureRepeat: [number, number],
  color: string,
  customMaterial: React.ReactNode | null
}) {
  const texture = useTexture(textureUrl);
  
  if (texture && textureRepeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(textureRepeat[0], textureRepeat[1]);
  }
  
  return (
    <RigidBody type="fixed" colliders="cuboid" position={position}>
      <Box args={size} receiveShadow>
        {customMaterial || 
          <meshStandardMaterial 
            color={color} 
            map={texture}
            roughness={0.8}
          />
        }
      </Box>
    </RigidBody>
  );
}

function FloorWithoutTexture({ 
  position, 
  size, 
  color,
  customMaterial 
}: {
  position: [number, number, number], 
  size: [number, number, number],
  color: string,
  customMaterial: React.ReactNode | null
}) {
  return (
    <RigidBody type="fixed" colliders="cuboid" position={position}>
      <Box args={size} receiveShadow>
        {customMaterial || 
          <meshStandardMaterial 
            color={color} 
            roughness={0.8}
          />
        }
      </Box>
    </RigidBody>
  );
}

export function Floor({ 
  position = [0, -0.1, 0], 
  size = [10, 0.2, 10], 
  textureUrl,
  textureRepeat = [1, 1],
  color = "#555555",
  customMaterial = null,
}: { 
  position?: [number, number, number], 
  size?: [number, number, number],
  textureUrl?: string,
  textureRepeat?: [number, number],
  color?: string,
  customMaterial?: React.ReactNode
}) {
  if (textureUrl) {
    return (
      <FloorWithTexture
        position={position}
        size={size}
        textureUrl={textureUrl}
        textureRepeat={textureRepeat}
        color={color}
        customMaterial={customMaterial}
      />
    );
  }
  
  return (
    <FloorWithoutTexture
      position={position}
      size={size}
      color={color}
      customMaterial={customMaterial}
    />
  );
}

export function Ceiling({
  position,
  size = [10, 0.4, 10],
  color = "#2a2a3a",
  customMaterial = null
}: {
  position: [number, number, number],
  size?: [number, number, number],
  color?: string,
  customMaterial?: React.ReactNode
}) {

  return (
    <group>
      {/* Ceiling */}
      <RigidBody type="fixed" colliders="cuboid" position={position}>
        <Box args={size} castShadow>
          {customMaterial || 
            <meshStandardMaterial 
              color={color} 
              metalness={0.3} 
              roughness={0.4} 
            />
          }
        </Box>
      </RigidBody>
    </group>
  );
}

export function Hallway({ 
  position, 
  width, 
  length, 
  height,
  floorTextureUrl,
  floorColor = "#1f1f29",
  lightsOn = true,
  lightIntensity = 8
}: { 
  position: [number, number, number], 
  width: number, 
  length: number, 
  height: number,
  floorTextureUrl?: string,
  floorColor?: string,
  lightsOn?: boolean,
  lightIntensity?: number
}) {
  const wallThickness = 0.5;
  const leftLightRef = useRef<THREE.PointLight>(null);
  const rightLightRef = useRef<THREE.PointLight>(null);
  const leftFixtureRef = useRef<THREE.Mesh>(null);
  const rightFixtureRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (leftLightRef.current && rightLightRef.current) {
      const targetIntensity = lightsOn ? lightIntensity : 0;
      leftLightRef.current.intensity = THREE.MathUtils.lerp(
        leftLightRef.current.intensity, 
        targetIntensity, 
        delta * 4
      );
      rightLightRef.current.intensity = THREE.MathUtils.lerp(
        rightLightRef.current.intensity, 
        targetIntensity, 
        delta * 4
      );
    }
    
    if (leftFixtureRef.current && rightFixtureRef.current) {
      const targetEmissive = lightsOn ? 0.5 : 0;
      const currentEmissive = (leftFixtureRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity;
      const newEmissive = THREE.MathUtils.lerp(currentEmissive, targetEmissive, delta * 4);
      
      (leftFixtureRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = newEmissive;
      (rightFixtureRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = newEmissive;
    }
  });
  
  return (
    <group position={position}>
      {/* Ceiling component */}
      <Ceiling 
        position={[0, height/2, 0]}
        size={[width + wallThickness*2, 0.4, length]}
      />

      {/* Multiple ceiling lights */}
      <pointLight 
        ref={leftLightRef}
        position={[-width/4, height - 0.5, -length/4]} 
        intensity={lightIntensity}
        color="#ffffff"
        distance={12}
        castShadow
      />
      <pointLight 
        ref={rightLightRef}
        position={[width/4, height - 0.5, length/4]} 
        intensity={lightIntensity}
        color="#ffffff"
        distance={12}
        castShadow
      />
      
      {/* Ceiling light fixtures */}
      <mesh ref={leftFixtureRef} position={[-width/4, height/2 - 0.3, -length/4]}>
        <cylinderGeometry args={[0.3, 0.3, 0.1, 8]} />
        <meshStandardMaterial 
          color="#ffffff" 
          emissive="#ffffff" 
          emissiveIntensity={lightsOn ? 0.5 : 0}
        />
      </mesh>
      <mesh ref={rightFixtureRef} position={[width/4, height/2 - 0.3, length/4]}>
        <cylinderGeometry args={[0.3, 0.3, 0.1, 8]} />
        <meshStandardMaterial 
          color="#ffffff" 
          emissive="#ffffff" 
          emissiveIntensity={lightsOn ? 0.5 : 0}
        />
      </mesh>
      
      {/* Floor component */}
      <Floor 
        position={[0, -height/2, 0]} 
        size={[width, 0.2, length]} 
        textureUrl={floorTextureUrl}
        textureRepeat={[width/2, length/2]}
        color={floorColor}
      />
      
      {/* Left Wall */}
      <Wall 
        position={[-width/2 - wallThickness/2, 0, 0]} 
        args={[wallThickness, height, length]}
      />
      
      {/* Right Wall */}
      <Wall 
        position={[width/2 + wallThickness/2, 0, 0]} 
        args={[wallThickness, height, length]}
      />
    </group>
  );
}