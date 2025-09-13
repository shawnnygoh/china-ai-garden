import { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { RigidBody, CapsuleCollider, RapierRigidBody } from '@react-three/rapier';
import { Sparkles } from '@react-three/drei';
import { useAppStore } from '@/lib/store';
import * as THREE from 'three';

function FPSCoreIndicator() {
  const { hasEcosystemCore } = useAppStore();
  const coreRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  useFrame((state) => {
    if (coreRef.current && hasEcosystemCore) {
      const cameraPosition = camera.position.clone();
      const cameraRotation = camera.rotation.clone();
      
      const offset = new THREE.Vector3(0.8, -0.7, -1.5);
      offset.applyEuler(cameraRotation);
      
      coreRef.current.position.copy(cameraPosition.add(offset));
      coreRef.current.rotation.copy(cameraRotation);
      
      const corePosition = coreRef.current.children[0] as THREE.Mesh;
      if (corePosition) {
        corePosition.rotation.y += 0.03;
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 6) * 0.15;
        corePosition.scale.setScalar(pulse);
      }
    }
  });

  if (!hasEcosystemCore) return null;

  return (
    <group ref={coreRef}>
      {/* The glowing core */}
      <mesh>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial
          color="#4488ff"
          emissive="#4488ff"
          emissiveIntensity={2}
          transparent
          opacity={0.9}
        />
      </mesh>
      
      {/* Hand holding it */}
      <mesh position={[0.1, -0.25, 0.1]} rotation={[0.2, -0.3, 0.1]}>
        <capsuleGeometry args={[0.1, 0.3, 4, 8]} />
        <meshStandardMaterial color="#d4a574" roughness={0.8} />
      </mesh>
      
      {/* Sparkle effect */}
      <Sparkles count={25} scale={0.3} size={1} speed={0.8} color="#4488ff" />
  
    </group>
  );
}

export default function Player() {
  const { camera } = useThree();
  const playerRef = useRef<RapierRigidBody>(null);
  
  const keys = useRef({
    w: false,
    a: false, 
    s: false,
    d: false,
    shift: false
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key in keys.current) {
        keys.current[key as keyof typeof keys.current] = true;
      }
      if (e.key === 'Shift') {
        keys.current.shift = true;
      }
    };
    
    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key in keys.current) {
        keys.current[key as keyof typeof keys.current] = false;
      }
      if (e.key === 'Shift') {
        keys.current.shift = false;
      }
    };
    
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useFrame(() => {
    if (!playerRef.current) return;

    const velocity = playerRef.current.linvel();
    const position = playerRef.current.translation();

    if (position.y < -5) {
      playerRef.current.setTranslation({ x: 0, y: 1, z: 5 }, true);
      playerRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    const baseSpeed = 6;
    const sprintMultiplier = keys.current.shift ? 2 : 1;
    const speed = baseSpeed * sprintMultiplier;
    
    const direction = new THREE.Vector3();
    
    if (keys.current.w) direction.z -= 1;
    if (keys.current.s) direction.z += 1;
    if (keys.current.a) direction.x -= 1;
    if (keys.current.d) direction.x += 1;
    
    if (direction.length() > 0) {
      direction.normalize();
      direction.applyEuler(camera.rotation);
    }

    playerRef.current.setLinvel({
      x: direction.x * speed,
      y: velocity.y,
      z: direction.z * speed
    }, true);

    const cameraHeight = keys.current.shift ? 1.4 : 1.6;
    const targetPos = new THREE.Vector3(position.x, position.y + cameraHeight, position.z);
    camera.position.lerp(targetPos, 0.1);
  });

  return (
    <>
      <RigidBody 
        ref={playerRef}
        type="dynamic"
        position={[0, 5, 5]}
        enabledRotations={[false, false, false]}
        colliders={false}
        lockRotations
        canSleep={false}
      >
        <CapsuleCollider args={[0.75, 0.5]} />
      </RigidBody>
      
      <FPSCoreIndicator />
    </>
  );
}