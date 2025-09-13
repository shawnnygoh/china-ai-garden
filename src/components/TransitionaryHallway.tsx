import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { ExhibitDescription } from './SharedComponents';

interface PaperCurtain {
  id: string;
  position: [number, number, number];
  content: string;
  isHeader?: boolean;
}

function PaperSheet({ 
  position, 
  content,
  isHeader = false,
  index = 0
}: {
  position: [number, number, number];
  content: string;
  isHeader?: boolean;
  index?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const paperMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#f8f6f0',
      transparent: true,
      opacity: 0.95,
      roughness: 0.9,
      metalness: 0,
      side: THREE.DoubleSide,
    });
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.elapsedTime;
      meshRef.current.rotation.x = Math.sin(time * 0.3 + index) * 0.01;
    }
  });

  return (
    <group position={position}>
      <mesh 
        ref={meshRef} 
        material={paperMaterial} 
        castShadow 
        receiveShadow
      >
        <planeGeometry args={isHeader ? [3, 2] : [3.5, 4]} />
      </mesh>
      
      {/* Text content */}
      <group position={[0, 0, 0.02]}>
        <Text
          position={[0, 0, 0]}
          fontSize={isHeader ? 0.3 : 0.15}
          color="#1a1a2e"
          textAlign="justify"
          maxWidth={isHeader ? 2.5 : 2.8}
          lineHeight={1.3}
          fontWeight={isHeader ? "bold" : "normal"}
          anchorX="center"
          anchorY="middle"
        >
          {content}
        </Text>
      </group>

      {/* Hanging wires */}
      <mesh position={[-1.2, 1.5, -0.02]}>
        <cylinderGeometry args={[0.002, 0.002, 3, 4]} />
        <meshBasicMaterial color="#666666" />
      </mesh>
      <mesh position={[1.2, 1.5, -0.02]}>
        <cylinderGeometry args={[0.002, 0.002, 3, 4]} />
        <meshBasicMaterial color="#666666" />
      </mesh>
    </group>
  );
}

export default function TransitionHallway({ 
  position = [0, 0, 0] 
}: { 
  position?: [number, number, number] 
}) {
  const curtains: PaperCurtain[] = [
    {
      id: 'intro',
      position: [0, 2.5, -15.5],
      content: `In July 8th 2017, China's State Council released a document titled 新一代人工智能发展规划的通知, which briefly translates to "New-Generation AI Development Plan". This ambitious blueprint laid out the strategy for China to become the world's primary AI innovation centre by 2030.`
    },
    {
      id: 'goals-header',
      position: [0, 2.5, -19], 
      content: "Strategic Goals",
      isHeader: true
    },
    {
      id: 'goal-2020',
      position: [0, 2.5, -22.5],
      content: `By 2020: To be in step with the world's most advanced AI technology, with the core AI industry targeting to exceed 150 billion RMB, driving related industries to over 1 trillion RMB`
    },
    {
      id: 'goal-2025',
      position: [0, 2.5, -26],
      content: `By 2025: To achieve major breakthroughs in basic AI theories, with the core AI industry targeting to surpass 400 billion RMB, driving related industries to over 5 trillion RMB`
    },
    {
      id: 'goal-2030',
      position: [0, 2.5, -29.5],
      content: `By 2030: To become the world's primary AI innovation center, with the core AI industry projected to exceed 1 trillion RMB, driving related industries to over 10 trillion RMB`
    },
    {
      id: 'ideals-header',
      position: [0, 2.5, -33],
      content: "Guiding Ideals",
      isHeader: true
    },
    {
      id: 'ideal-opensource',
      position: [0, 2.5, -36.5],
      content: `Open Source and Openness: Advocating for the concept of open-source sharing to promote collaboration among innovation entities in industry, academia, research, and application`
    },
    {
      id: 'ideal-talent',
      position: [0, 2.5, -40],
      content: `Accelerating Talent Cultivation: Expediting the process of attracting, nurturing, and educating AI talent and professionals`
    },
    {
      id: 'ideal-tech',
      position: [0, 2.5, -43.5],
      content: `Establishing Key Common Technology System: Focusing on core algorithms, data, and hardware to form a mature and stable technical framework`
    }
  ];

  return (
    <group position={position}>
      <ambientLight intensity={0.6} color="#fff8e7" />
      <pointLight
        position={[0, 5, -24]}
        intensity={25}
        color="#fff5d6"
        distance={30}
        castShadow
      />

      <mesh position={[0, 4, -24]}>
        <cylinderGeometry args={[0.03, 0.03, 22, 8]} />
        <meshStandardMaterial color="#666666" metalness={0.7} roughness={0.3} />
      </mesh>

      {curtains.map((curtain, index) => (
        <PaperSheet
          key={curtain.id}
          position={curtain.position}
          content={curtain.content}
          isHeader={curtain.isHeader}
          index={index}
        />
      ))}

      <ExhibitDescription
        position={[-5.9, 2.5, -48]}
        rotation={[0, Math.PI / 2, 0]}
        title="The Blueprint in Action"
        content={`Fuelled by national ambition and the 2017 AI Plan, China entered a ‘golden age’ of investment. The core strategy was ‘AI Landing’: the aggressive, large-scale implementation of AI into every facet of commerce, infrastructure, and daily life. This exhibit explores how the industry translated the plan's blueprint into a tangible reality.`}
        maxWidth={2.5}
        fontSize={0.1}
        titleFontSize={0.15}
      />
    </group>
  );
}