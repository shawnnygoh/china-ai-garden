import { useMemo, useState, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Sparkles, Box } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '@/lib/store';
import { RigidBody, RapierRigidBody } from '@react-three/rapier';
import { Wall, WallWithDoor, Ceiling, Floor } from '../Layout';
import {  
  SpotlightWithTarget, 
  FloatingExclamation, 
  ActivationIndicator,
  ExhibitDescription,
  HoverPopup 
} from '../SharedComponents';
import TextureManager from '@/lib/TextureManager';

const boardStones: { pos: [number, number]; color: 'B' | 'W' }[] = [
  // Black stones
  { pos: [2, 3], color: 'B' }, { pos: [4, 3], color: 'B' }, { pos: [8, 2], color: 'B' },
  { pos: [13, 3], color: 'B' }, { pos: [15, 3], color: 'B' }, { pos: [16, 4], color: 'B' },
  { pos: [2, 13], color: 'B' }, { pos: [3, 14], color: 'B' }, { pos: [15, 14], color: 'B' },
  { pos: [1, 15], color: 'B' }, { pos: [2, 15], color: 'B' }, { pos: [9, 15], color: 'B' },
  { pos: [12, 15], color: 'B' }, { pos: [14, 15], color: 'B' }, { pos: [1, 16], color: 'B' },
  { pos: [3, 16], color: 'B' }, { pos: [13, 16], color: 'B' }, { pos: [3, 17], color: 'B' },
  
  // White stones
  { pos: [15, 5], color: 'W' }, { pos: [16, 5], color: 'W' }, { pos: [2, 6], color: 'W' },
  { pos: [15, 8], color: 'W' }, { pos: [3, 9], color: 'W' }, { pos: [2, 12], color: 'W' },
  { pos: [1, 13], color: 'W' }, { pos: [16, 13], color: 'W' }, { pos: [1, 14], color: 'W' },
  { pos: [2, 14], color: 'W' }, { pos: [16, 14], color: 'W' }, { pos: [3, 15], color: 'W' },
  { pos: [4, 15], color: 'W' }, { pos: [16, 15], color: 'W' }, { pos: [2, 16], color: 'W' },
  { pos: [5, 16], color: 'W' }, { pos: [14, 16], color: 'W' }, { pos: [15, 16], color: 'W' },
];

const MOVE_37_POS: [number, number] = [14, 9];

function GoBoard({ onStoneClick }: { onStoneClick: () => void }) {
  const [isHovered, setIsHovered] = useState(false);
  const { isExhibit1DoorOpen } = useAppStore();

  const getPositionOnBoard = (gridX: number, gridZ: number) => {
    const boardSize = 5;
    const gridPoints = 19;
    const centerIndex = (gridPoints - 1) / 2;
    const step = boardSize / (gridPoints - 1);
    const x = (gridX - centerIndex) * step;
    const z = (gridZ - centerIndex) * step;
    return [x, 0.1, z] as [number, number, number];
  };

  const move37Position = getPositionOnBoard(MOVE_37_POS[0], MOVE_37_POS[1]);

  return (
    <group position={[0, 0.1, 0]}>
      <mesh receiveShadow>
        <boxGeometry args={[5.2, 0.1, 5.2]} />
        <meshStandardMaterial color="#c9a35e" roughness={0.3} metalness={0.2} />
      </mesh>
      {/* Grid lines */}
      {Array.from({ length: 19 }).map((_, i) => {
        const boardSize = 5;
        const gridSize = 18;
        const pos = (i / gridSize) * boardSize - boardSize / 2;
        return (
          <group key={i}>
            <mesh position={[pos, 0.055, 0]}>
              <boxGeometry args={[0.015, 0.005, boardSize]} />
              <meshBasicMaterial color="#000" />
            </mesh>
            <mesh position={[0, 0.055, pos]}>
              <boxGeometry args={[boardSize, 0.005, 0.015]} />
              <meshBasicMaterial color="#000" />
            </mesh>
          </group>
        );
      })}
      {/* Existing stones */}
      {boardStones.map(({ pos, color }, i) => (
        <mesh key={i} position={getPositionOnBoard(pos[0], pos[1])} castShadow>
          <sphereGeometry args={[0.11, 32, 32]} />
          <meshStandardMaterial color={color === 'B' ? '#111' : '#eee'} roughness={0.1} />
        </mesh>
      ))}
      
      <mesh 
        position={move37Position} 
        castShadow 
        onClick={onStoneClick} 
        onPointerOver={() => setIsHovered(true)} 
        onPointerOut={() => setIsHovered(false)}
      >
        <sphereGeometry args={[0.12, 32, 32]} />
        <meshStandardMaterial 
          color="black" 
          emissive={isHovered ? "#8a2be2" : "#000"} 
          emissiveIntensity={2} 
          toneMapped={false} 
        />
        <Sparkles 
          count={40} 
          scale={isHovered ? 0.8 : 0.5} 
          size={6} 
          speed={0.4} 
          color={isHovered ? "#f0abfc" : "white"}
        />
      </mesh>

      <FloatingExclamation 
        position={[move37Position[0], move37Position[1] + 1, move37Position[2]]} 
        isVisible={!isExhibit1DoorOpen}
      />
      
      <ActivationIndicator 
        position={[move37Position[0], move37Position[1] + 1, move37Position[2]]} 
        isActive={isExhibit1DoorOpen}
      />

      <HoverPopup
        position={[move37Position[0], move37Position[1] + 1.2, move37Position[2] + 0.2]}
        content={'"Move 37" from Game 2, a move so unconventional and brilliant that it demonstrated a level of creativity thought to be uniquely human, highlighting the power of the new AI paradigm.'}
        isVisible={isHovered}
      />
    </group>
  );
}

function VideoScreen({ onVideoClick }: { onVideoClick: () => void }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoTexture, setVideoTexture] = useState<THREE.VideoTexture | null>(null);

  useEffect(() => {
    const video = document.createElement('video');
    video.src = '/videos/alphago-move37.mp4';
    video.crossOrigin = 'anonymous';
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    
    const texture = new THREE.VideoTexture(video);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.format = THREE.RGBAFormat;
    
    videoRef.current = video;
    setVideoTexture(texture);
    
    return () => {
      video.pause();
      video.src = '';
    };
  }, []);

  const handleScreenClick = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        // Unmute when user clicks to play
        videoRef.current.muted = false;
        videoRef.current.play().catch(console.error);
        setIsPlaying(true);
      }
    }
    onVideoClick();
  };
  
  return (
    <group position={[-11.9, 2.8, -2]} rotation={[0, Math.PI / 2, 0]}>
      {/* Screen frame */}
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[6, 4, 0.1]} castShadow>
          <meshStandardMaterial color="#222222" />
        </Box>
      </RigidBody>
      
      {/* Video Screen */}
      <mesh 
        position={[0, 0, 0.06]}
        onClick={handleScreenClick}
        onPointerOver={() => setIsHovered(true)}
        onPointerOut={() => setIsHovered(false)}
      >
        <planeGeometry args={[5.6, 3.6]} />
        {videoTexture ? (
          <meshBasicMaterial map={videoTexture} />
        ) : (
          <meshStandardMaterial 
            color={isHovered ? "#444488" : "#000033"}
            emissive={isHovered ? "#223344" : "#001122"}
            emissiveIntensity={0.3}
          />
        )}
      </mesh>
      
      {/* Play/Pause indicator */}
      {!isPlaying && (
        <>
          <mesh position={[0, 0, 0.07]}>
            <circleGeometry args={[0.4, 32]} />
            <meshStandardMaterial 
              color="#ffffff"
              transparent
              opacity={isHovered ? 0.8 : 0.6}
            />
          </mesh>
          <mesh position={[0, 0, 0.1]}>
              <planeGeometry args={[0.4, 0.4]} />
              <meshBasicMaterial transparent opacity={0.8}>
                  <canvasTexture 
                  attach="map"
                  image={(() => {
                      const canvas = document.createElement('canvas');
                      canvas.width = 128;
                      canvas.height = 128;
                      const context = canvas.getContext('2d');
                      if (context) {
                      context.fillStyle = '#ffffff';
                      context.beginPath();
                      context.moveTo(35, 25);
                      context.lineTo(35, 105);
                      context.lineTo(105, 65);
                      context.closePath();
                      context.fill();
                      }
                      return canvas;
                  })()}
                  />
              </meshBasicMaterial>
          </mesh>
        </>
      )}
      
      {/* Screen label */}
      <Text position={[0, -2.3, 0.1]} fontSize={0.25} fontWeight={600} color="#000" textAlign="center">
        AlphaGo vs Lee Sedol - Game 2, Move 37
        {'\n'}{isPlaying ? 'Click to pause' : 'Click to play'}
      </Text>
    </group>
  );
}

export default function Exhibit1() {
  const { isExhibit1DoorOpen, setExhibit1DoorOpen } = useAppStore();
  const doorLeftRef = useRef<RapierRigidBody>(null);
  const doorRightRef = useRef<RapierRigidBody>(null);
  
  const handleStoneClick = () => {
    console.log('Stone clicked! Current door state:', isExhibit1DoorOpen);
    if (!isExhibit1DoorOpen) {
      setExhibit1DoorOpen(true);
      console.log('Door should now open');
    }
  };

  const handleVideoClick = () => {
    console.log('Video screen clicked');
  };

  const sharedTextures = useMemo(() => {
    return {
      marbleTexture: TextureManager.loadTexture('/textures/marble_color.jpg', {
        wrapS: THREE.RepeatWrapping,
        wrapT: THREE.RepeatWrapping,
        repeat: [6, 2]
      }),
      marbleTileTexture: TextureManager.loadTexture('/textures/marble_tiles_color.jpg', {
        wrapS: THREE.RepeatWrapping,
        wrapT: THREE.RepeatWrapping,
        repeat: [8, 8]
      })
    };
  }, []);

  useFrame((state, delta) => {
    const doorSpeed = 3;
    
    if (isExhibit1DoorOpen) {
      // Left door moves left
      if(doorLeftRef.current) {
        const currentPos = doorLeftRef.current.translation();
        const targetX = -6;
        const newX = THREE.MathUtils.lerp(currentPos.x, targetX, delta * doorSpeed);
        doorLeftRef.current.setNextKinematicTranslation({ 
          x: newX, 
          y: currentPos.y, 
          z: currentPos.z 
        });
      }
      
      // Right door moves right
      if(doorRightRef.current) {
        const currentPos = doorRightRef.current.translation();
        const targetX = 6;
        const newX = THREE.MathUtils.lerp(currentPos.x, targetX, delta * doorSpeed);
        doorRightRef.current.setNextKinematicTranslation({ 
          x: newX, 
          y: currentPos.y, 
          z: currentPos.z 
        });
      }
    }
  });

  return (
    <>
      <spotLight position={[0, 10, 0]} angle={0.5} penumbra={0.5} intensity={8} castShadow />
      
      {/* Room Structure */}
      <Ceiling 
        position={[0, 5, 0]}
        size={[24, 0.2, 24]}
        color="#ccc"
      />

      <Floor 
        position={[0, 0, 0]} 
        size={[24, 0.2, 24]} 
        color = "#fff"
        customMaterial={
          <meshStandardMaterial 
            map={sharedTextures.marbleTileTexture}
            roughness={0.01}
            metalness={0.01}
          />
        }
      />

      <Wall 
        position={[0, 2.5, 12.2]} 
        args={[24, 5, 0.4]} 
        color='#fff'
        customMaterial={
          <meshStandardMaterial 
            map={sharedTextures.marbleTexture}
            roughness={0.01}
            metalness={0.01}
          />
        }
      />

      <Wall 
        position={[-12.2, 2.5, 0]} 
        args={[0.4, 5, 24]} 
        color='#fff'
        customMaterial={
          <meshStandardMaterial 
            map={sharedTextures.marbleTexture}
            roughness={0.01}
            metalness={0.01}
          />
        }
      />
      
      <Wall 
        position={[12.2, 2.5, 0]} 
        args={[0.4, 5, 24]} 
        color='#fff'
        customMaterial={
          <meshStandardMaterial 
            map={sharedTextures.marbleTexture}
            roughness={0.01}
            metalness={0.01}
          />
        }
      />
      
      {/* Back Wall with door */}
      <WallWithDoor 
        position={[0, 2.5, -12.2]} 
        args={[24, 5, 0.4]}
        doorPosition={[0, 0, 0]}
        doorSize={[12, 5, 0.4]}
        color='#fff'
        customMaterial={
          <meshStandardMaterial 
            map={sharedTextures.marbleTexture}
            roughness={0.01}
            metalness={0.01}
          />
        }
      />
      
      {/* Title */}
      <Text fontSize={1.2} position={[0, 4, -8]} color="#ffffff">
        China&apos;s &quot;Sputnik Moment&quot;
      </Text>
      <Text fontSize={0.6} position={[0, 3, -8]} color="#ccccff">
        March 2016
      </Text>
      
      {/* Go Board */}
      <SpotlightWithTarget 
        position={[0, 4, 0]} 
        target={[0, 0.1, 0]}
        intensity={20}
        angle={0.7}
        color="#ffffff"
      />

      <GoBoard onStoneClick={handleStoneClick} />
      
      <VideoScreen onVideoClick={handleVideoClick} />

      <ExhibitDescription
        position={[-11.9, 2.5, 3]}
        rotation={[0, Math.PI / 2, 0]}
        title="The Catalyst"
        content={`In March 2016, the world watched as Google DeepMind's AI, AlphaGo, defeated Lee Sedol, one of the greatest Go players in history. Go, a game of profound cultural and intellectual significance in China, had been mastered by a foreign technology. This event triggered a nationwide shockwave, creating an undeniable sense of urgency within the Chinese government and tech community.`}
        maxWidth={2.5}
        fontSize={0.1}
        titleFontSize={0.15}
      />
      
      {/* Quote on right wall */}
      <group position={[11, 2.5, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <Text maxWidth={8} textAlign="center" fontSize={0.3} position={[0, 0, 0]} fontWeight='bold' color="#000" lineHeight={1.5}>
          &quot;To people here, AlphaGo&apos;s victories were both a challenge and an inspiration.
          They turned into China&apos;s &lsquo;Sputnik Moment&rsquo; for artificial intelligence.&quot;
          {'\n\n'}- Dr. Kai-Fu Lee
        </Text>
      </group>
      
      {/* Sliding Doors */}
      <RigidBody 
        ref={doorLeftRef} 
        type="kinematicPosition" 
        colliders="cuboid" 
        position={[-3, 2.5, -12]}
      >
        <mesh>
          <boxGeometry args={[6, 5, 0.15]} />
          <meshStandardMaterial color="#0a0a0c" metalness={0.9} roughness={0.1} />
        </mesh>
      </RigidBody>
      
      <RigidBody 
        ref={doorRightRef} 
        type="kinematicPosition" 
        colliders="cuboid" 
        position={[3, 2.5, -12]}
      >
        <mesh>
          <boxGeometry args={[6, 5, 0.15]} />
          <meshStandardMaterial color="#0a0a0c" metalness={0.9} roughness={0.1} />
        </mesh>
      </RigidBody>
    </>
  );
}