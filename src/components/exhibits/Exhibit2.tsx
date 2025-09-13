import { useState, useMemo, useRef, useLayoutEffect } from 'react';
import { Text, Html, Box, Sparkles } from '@react-three/drei';
import { RigidBody } from '@react-three/rapier';
import { useAppStore } from '@/lib/store';
import { Wall, WallWithDoor } from '../Layout';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

interface CityZone {
  id: string;
  name: string;
  position: [number, number, number];
  color: string;
  description: string;
  companies: string[];
  icon: string;
  type: 'baidu' | 'rocktiger' | 'tencent' | 'alibaba';
}

interface CaseStudy {
  id: string;
  title: string;
  company: string;
  description: string[];
  details: string[];
  position: [number, number, number];
}

interface BuildingData {
  height: number;
  xOffset: number;
  zOffset: number;
  width: number;
  depth: number;
  key: string;
}

function InstancedBuildings({ buildings, color, isSelected, isPowered, position }: { buildings: BuildingData[]; color: string; isSelected: boolean; isPowered: boolean; position: [number, number, number]; }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  useLayoutEffect(() => {
    if (!meshRef.current || !buildings.length) return;
    const tempObject = new THREE.Object3D();
    
    buildings.forEach((building, i) => {
      tempObject.position.set(building.xOffset, building.height/2, building.zOffset);
      tempObject.scale.set(building.width, building.height, building.depth);
      tempObject.updateMatrix();
      if (meshRef.current) {
        meshRef.current.setMatrixAt(i, tempObject.matrix);
      }
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [buildings, color, isSelected, isPowered]);

  if (!buildings.length) return null;

  return (
    <group position={position}>
      <instancedMesh ref={meshRef} args={[undefined, undefined, buildings.length]} castShadow>
        <boxGeometry />
        <meshStandardMaterial 
          color={isPowered ? color : "#333333"}
          emissive={color}
          emissiveIntensity={isPowered ? (isSelected ? 0.6 : 0.2) : 0}
          transparent
          opacity={0.8}
          roughness={0.1}
          metalness={0.9}
        />
      </instancedMesh>
    </group>
  );
}

function generateBuildingGrid(zoneType: string) {
  const buildings: BuildingData[] = [];
  const totalBuildings = 25;
  
  // Height ranges for different zone types
  const heightRanges = {
    'baidu': [4, 18], 
    'rocktiger': [3, 15], 
    'tencent': [2, 22], 
    'alibaba': [5, 16] 
  };
  
  const range = heightRanges[zoneType as keyof typeof heightRanges] || [4, 15];
  
  // Create some cluster centers for more natural grouping
  const clusterCenters = [
    { x: -4, z: -4, density: 0.4 },
    { x: 4, z: -4, density: 0.3 },
    { x: -4, z: 4, density: 0.3 },
    { x: 4, z: 4, density: 0.35 },
    { x: 0, z: 0, density: 0.25 }
  ];
  
  for (let i = 0; i < totalBuildings; i++) {
    // Choose a cluster center based on density
    const cluster = clusterCenters[Math.floor(Math.random() * clusterCenters.length)];
    const clusterInfluence = Math.random() < cluster.density;
    
    let finalX, finalZ;
    
    if (clusterInfluence) {
      // Position near cluster center with some spread
      finalX = cluster.x + (Math.random() - 0.5) * 3;
      finalZ = cluster.z + (Math.random() - 0.5) * 3;
    } else {
      // Random positioning across the area
      finalX = (Math.random() - 0.5) * 16;
      finalZ = (Math.random() - 0.5) * 16;
    }
    
    // Ensure buildings stay within reasonable bounds
    finalX = Math.max(-8, Math.min(8, finalX));
    finalZ = Math.max(-8, Math.min(8, finalZ));
    
    buildings.push({
      height: range[0] + Math.random() * (range[1] - range[0]),
      xOffset: finalX,
      zOffset: finalZ,
      width: 0.6 + Math.random() * 1.2,
      depth: 0.6 + Math.random() * 1.2,
      key: `${zoneType}_${i}`
    });
  }
  
  return buildings;
}

// Shared building data with individual sector positioning
const useSharedBuildingData = () => {
  return useMemo(() => {
    const cityZones = [
      { 
        id: 'baidu', 
        type: 'baidu', 
        position: [-12, 0, -8] as [number, number, number],
        offset: { x: -2, z: -4 }
      },
      { 
        id: 'rocktiger', 
        type: 'rocktiger', 
        position: [12, 0, -8] as [number, number, number],
        offset: { x: -2, z: -5 }
      },
      { 
        id: 'tencent', 
        type: 'tencent', 
        position: [-12, 0, 8] as [number, number, number],
        offset: { x: -2, z: 4 }
      },
      { 
        id: 'alibaba', 
        type: 'alibaba', 
        position: [12, 0, 8] as [number, number, number],
        offset: { x: 0, z: 5 }
      }
    ];

    const buildingDataByZone: Record<string, BuildingData[]> = {};
    
    cityZones.forEach(zone => {
      const buildings = generateBuildingGrid(zone.type);
      // Apply sector offset to each building
      buildingDataByZone[zone.id] = buildings.map(building => ({
        ...building,
        xOffset: building.xOffset + zone.offset.x,
        zOffset: building.zOffset + zone.offset.z
      }));
    });
    
    return buildingDataByZone;
  }, []);
};

function MiniatureCityTable({ 
  onZoneSelect, 
  selectedZone,
  showAIPillars,
  buildingData,
  setShowAIPillars
}: { 
  onZoneSelect: (zone: string, position: [number, number, number]) => void;
  selectedZone: string | null;
  showAIPillars: boolean;
  buildingData: Record<string, BuildingData[]>;
  setShowAIPillars: (show: boolean) => void;
}) {
  const tableRef = useRef(null);

  const cityZones: CityZone[] = [
    { 
      id: 'baidu', 
      name: 'Baidu Apollo', 
      position: [-12, 0, -8], 
      color: '#4a9eff',
      description: 'AI-powered autonomous vehicles and traffic optimization',
      companies: ['Baidu Apollo'],
      icon: '🚗',
      type: 'baidu'
    },
    { 
      id: 'rocktiger', 
      name: 'RockTiger Hill Robot Innovation Base', 
      position: [12, 0, -8], 
      color: '#ff4a9e',
      description: 'Embodied intelligence',
      companies: [],
      icon: '👁️',
      type: 'rocktiger'
    },
    { 
      id: 'tencent', 
      name: "Tencent", 
      position: [-12, 0, 8], 
      color: '#4aff9e',
      description: 'Technology for daily communication and life',
      companies: ['Tencent WeCity', 'Huawei CityIntelligence'],
      icon: '🛍️',
      type: 'tencent'
    },
    { 
      id: 'alibaba', 
      name: "Alibaba's DAMO Academy", 
      position: [12, 0, 8], 
      color: '#ff9e4a',
      description: 'Academy for Discovery, Adventure, Momentum, and Outlook',
      companies: ['Alibaba DAMO'],
      icon: '🏛️',
      type: 'alibaba'
    }
  ];

  return (
    <group position={[0, 0.6, 0]}>
      <RigidBody type="fixed" colliders="cuboid" ref={tableRef}>
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[4, 4, 0.3, 32]} />
          <meshStandardMaterial 
            color="#1a1a2e" 
            opacity={0.9}
            emissive="#2a2a4a"
            emissiveIntensity={0.3}
            roughness={0.1}
            metalness={0.8}
          />
        </mesh>
      </RigidBody>

      <group position={[0, 1.1, 0]}>
        <mesh>
          <boxGeometry args={[6, 0.02, 0.6]} />
          <meshStandardMaterial color="#333333" emissive="#555555" emissiveIntensity={0.2} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.6, 0.02, 4.5]} />
          <meshStandardMaterial color="#333333" emissive="#555555" emissiveIntensity={0.2} />
        </mesh>
        
        <mesh position={[0, 0.025, 0]}>
          <boxGeometry args={[6, 0.005, 0.04]} />
          <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, 0.025, 0]}>
          <boxGeometry args={[0.04, 0.005, 4.5]} />
          <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.5} />
        </mesh>

        {cityZones.map((zone) => (
          <group 
            key={zone.id}
            position={[zone.position[0] * 0.1, 0, zone.position[2] * 0.15]} 
            onClick={() => onZoneSelect(zone.id, zone.position)}
          >
            <MiniatureBuildingCluster 
              buildings={buildingData[zone.id] || []}
              color={zone.color}
              isSelected={selectedZone === zone.id}
              scale={0.1}
            />
            
            <Text 
              position={[0, 1.6, 0]}
              fontSize={0.1}
              color="#ffffff"
              textAlign="center"
            >
              {zone.icon}
            </Text>
          </group>
        ))}

        {selectedZone && (
          <Html position={[0, 1.5, 0]} center distanceFactor={8}>
            <div style={{
              backgroundColor: 'rgba(0, 20, 50, 0.95)',
              color: 'white',
              padding: '15px',
              borderRadius: '10px',
              border: `2px solid ${cityZones.find(z => z.id === selectedZone)?.color}`,
              width: '200px',
              textAlign: 'center',
              fontFamily: 'sans-serif'
            }}>
              <h4 style={{ margin: '0 0 8px 0', color: cityZones.find(z => z.id === selectedZone)?.color }}>
                {cityZones.find(z => z.id === selectedZone)?.name}
              </h4>
              <p style={{ margin: 0, fontSize: '0.9em' }}>
                {cityZones.find(z => z.id === selectedZone)?.description}
              </p>
            </div>
          </Html>
        )}
      </group>

      {showAIPillars && <AIPlanTextOverlays />}

      <Sparkles 
        count={50}
        scale={4} 
        size={3} 
        speed={0.4} 
        color="#4a4aff"
        opacity={0.6}
        position={[0, 1.5, 0]}
      />

      <mesh 
        position={[0, 1.1, 2.5]}
        onClick={() => setShowAIPillars(!showAIPillars)}
      >
        <cylinderGeometry args={[0.25, 0.25, 0.1, 8]} />
        <meshStandardMaterial color="#4a9eff" emissive="#4a9eff" emissiveIntensity={0.6} />
      </mesh>
      <Text position={[0, 1.3, 2.5]} fontSize={0.15} color="#ffffff" textAlign="center">
        AI Plan
      </Text>
    </group>
  );
}

function MiniatureBuildingCluster({ 
  buildings,
  color, 
  isSelected,
  scale = 1
}: { 
  buildings: BuildingData[];
  color: string; 
  isSelected: boolean;
  scale?: number;
}) {
  return (
    <group>
      {buildings.map((building) => (
        <mesh 
          key={building.key} 
          position={[
            building.xOffset * scale, 
            (building.height * scale) / 2, 
            building.zOffset * scale
          ]}
        >
          <boxGeometry args={[
            building.width * scale, 
            building.height * scale, 
            building.depth * scale
          ]} />
          <meshStandardMaterial 
            color={color}
            emissive={color}
            emissiveIntensity={isSelected ? 0.8 : 0.3}
            transparent
            opacity={0.8}
            roughness={0.1}
            metalness={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

function AIPlanTextOverlays() {
  const pillars = [
    {
      title: "Open Source & Openness",
      description: "Collaborative innovation across\nindustry, academia, research",
      icon: "🔗",
      position: [-3, 1.8, 0] as [number, number, number],
      color: "#4a9eff"
    },
    {
      title: "Talent Cultivation", 
      description: "Accelerating AI education and\nprofessional development",
      icon: "👥",
      position: [0, 2.5, 0] as [number, number, number],
      color: "#4aff9e"
    },
    {
      title: "Technology System",
      description: "Core algorithms, data, and hardware\nforming stable frameworks",
      icon: "⚡",
      position: [3, 1.8, 0] as [number, number, number],
      color: "#ff9e4a"
    }
  ];

  return (
    <group position={[0, 2.5, 0]}>
      {pillars.map((pillar, i) => (
        <group key={i} position={pillar.position}>
          {/* Background for better readability */}
          <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[2.5, 1.2]} />
            <meshStandardMaterial 
              color="#000033"
              transparent
              opacity={0.8}
            />
          </mesh>
          
          <Text 
            position={[0, 0.2, 0]} 
            fontSize={0.18}
            color={pillar.color} 
            textAlign="center"
            maxWidth={2.2}
            lineHeight={1.1}
          >
            {pillar.icon} {pillar.title}
          </Text>
          
          <Text 
            position={[0, -0.3, 0]} 
            fontSize={0.1}
            color="#ffffff" 
            textAlign="center"
            maxWidth={2.2}
            lineHeight={1.2}
          >
            {pillar.description}
          </Text>
        </group>
      ))}
    </group>
  );
}

function FullScaleCity({ 
  selectedZone, 
  isPowered,
  onCaseStudySelect,
  onZoneSelect,
  buildingData,
  caseStudyMapping
}: { 
  selectedZone: string | null; 
  isPowered: boolean;
  onCaseStudySelect: (caseStudy: CaseStudy) => void;
  onZoneSelect: (zone: string, position: [number, number, number]) => void;
  buildingData: Record<string, BuildingData[]>;
  caseStudyMapping: Record<string, CaseStudy>;
}) {
  return (
    <group>
      <CityRoadSystem isPowered={isPowered} />
      
      <CompanyDistrict 
        position={[-12, 0, -8]} 
        isActive={selectedZone === 'baidu'} 
        isPowered={isPowered}
        onCaseStudySelect={onCaseStudySelect}
        onZoneSelect={() => onZoneSelect('baidu', [-12, 0, -8])}
        buildings={buildingData['baidu'] || []}
        caseStudy={caseStudyMapping.baidu}
        color="#4a9eff"
      />
      
      <CompanyDistrict 
        position={[12, 0, -8]} 
        isActive={selectedZone === 'rocktiger'} 
        isPowered={isPowered}
        onCaseStudySelect={onCaseStudySelect}
        onZoneSelect={() => onZoneSelect('rocktiger', [12, 0, -8])}
        buildings={buildingData['rocktiger'] || []}
        caseStudy={caseStudyMapping.rocktiger}
        color="#ff4a9e"
      />
      
      <CompanyDistrict 
        position={[-12, 0, 8]} 
        isActive={selectedZone === 'tencent'} 
        isPowered={isPowered}
        onCaseStudySelect={onCaseStudySelect}
        onZoneSelect={() => onZoneSelect('tencent', [-12, 0, 8])}
        buildings={buildingData['tencent'] || []}
        caseStudy={caseStudyMapping.tencent}
        color="#4aff9e"
      />
      
      <CompanyDistrict 
        position={[12, 0, 8]} 
        isActive={selectedZone === 'alibaba'} 
        isPowered={isPowered}
        onCaseStudySelect={onCaseStudySelect}
        onZoneSelect={() => onZoneSelect('alibaba', [12, 0, 8])}
        buildings={buildingData['alibaba'] || []}
        caseStudy={caseStudyMapping.alibaba}
        color="#ff9e4a"
      />
      
      <AutonomousVehicleFleet isPowered={isPowered} />
    </group>
  );
}

function CityRoadSystem({ isPowered }: { isPowered: boolean }) {
  return (
    <group>
      <RigidBody type="fixed" colliders="cuboid" position={[0, 0.05, 0]}>
        <Box args={[46, 0.1, 6]}>
          <meshStandardMaterial 
            color="#2a2a2a" 
            roughness={0.8}
            emissive="#333333"
            emissiveIntensity={isPowered ? 0.2 : 0}
          />
        </Box>
      </RigidBody>
      
      <RigidBody type="fixed" colliders="cuboid" position={[0, 0.05, 0]}>
        <Box args={[6, 0.1, 40]}>
          <meshStandardMaterial 
            color="#2a2a2a" 
            roughness={0.8}
            emissive="#333333"
            emissiveIntensity={isPowered ? 0.2 : 0}
          />
        </Box>
      </RigidBody>

      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[46, 0.01, 0.2]} />
        <meshStandardMaterial 
          color="#ffff00"
          emissive="#ffff00"
          emissiveIntensity={isPowered ? 0.8 : 0}
        />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.2, 0.01, 40]} />
        <meshStandardMaterial 
          color="#ffff00"
          emissive="#ffff00"
          emissiveIntensity={isPowered ? 0.8 : 0}
        />
      </mesh>

      <CantileverTrafficLight 
        position={[-3.5, 0, -3.5]} 
        rotation={[0, 0, 0]}
        isPowered={isPowered}
      />
      <CantileverTrafficLight 
        position={[3.5, 0, 3.5]} 
        rotation={[0, Math.PI, 0]}
        isPowered={isPowered}
      />
      <CantileverTrafficLight 
        position={[-3.5, 0, 3.5]} 
        rotation={[0, Math.PI/2, 0]}
        isPowered={isPowered}
      />
      <CantileverTrafficLight 
        position={[3.5, 0, -3.5]} 
        rotation={[0, -Math.PI/2, 0]}
        isPowered={isPowered}
      />
    </group>
  );
}

function CantileverTrafficLight({ 
  position, 
  rotation = [0, 0, 0],
  isPowered 
}: { 
  position: [number, number, number]; 
  rotation?: [number, number, number];
  isPowered: boolean;
}) {
  const lightRef = useRef<THREE.Mesh>(null);
  const [currentLight, setCurrentLight] = useState<'red' | 'yellow' | 'green'>('red');

  const lastUpdate = useRef(0);
  useFrame((state) => {
    if (lightRef.current && isPowered && state.clock.elapsedTime - lastUpdate.current > 0.2) {
      lastUpdate.current = state.clock.elapsedTime;
      const time = state.clock.elapsedTime;
      const cycle = Math.floor(time * 0.5) % 3;
      const newLight = cycle === 0 ? 'red' : cycle === 1 ? 'yellow' : 'green';
      
      if (newLight !== currentLight) {
        setCurrentLight(newLight);
      }
    }
  });

  return (
    <group position={position} rotation={rotation}>
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[0.2, 8, 0.2]} position={[0, 4, 0]}>
          <meshStandardMaterial color="#666666" metalness={0.8} />
        </Box>
      </RigidBody>
      
      <RigidBody type="fixed" colliders="cuboid">
        <Box args={[4, 0.2, 0.3]} position={[2, 7.5, 0]}>
          <meshStandardMaterial color="#666666" metalness={0.8} />
        </Box>
      </RigidBody>
      
      <mesh position={[4, 7, 0]}>
        <boxGeometry args={[0.4, 1.2, 0.3]} />
        <meshStandardMaterial color="#333333" />
      </mesh>
      
      <mesh ref={lightRef} position={[4, 7.3, 0.16]}>
        <sphereGeometry args={[0.08]} />
        <meshStandardMaterial 
          color={isPowered ? (currentLight === 'red' ? '#ff0000' : '#333333') : '#333333'}
          emissive={isPowered ? (currentLight === 'red' ? '#ff0000' : '#000000') : '#000000'}
          emissiveIntensity={isPowered && currentLight === 'red' ? 1 : 0}
        />
      </mesh>
      <mesh position={[4, 7, 0.16]}>
        <sphereGeometry args={[0.08]} />
        <meshStandardMaterial 
          color={isPowered ? (currentLight === 'yellow' ? '#ffff00' : '#333333') : '#333333'}
          emissive={isPowered ? (currentLight === 'yellow' ? '#ffff00' : '#000000') : '#000000'}
          emissiveIntensity={isPowered && currentLight === 'yellow' ? 1 : 0}
        />
      </mesh>
      <mesh position={[4, 6.7, 0.16]}>
        <sphereGeometry args={[0.08]} />
        <meshStandardMaterial 
          color={isPowered ? (currentLight === 'green' ? '#00ff00' : '#333333') : '#333333'}
          emissive={isPowered ? (currentLight === 'green' ? '#00ff00' : '#000000') : '#000000'}
          emissiveIntensity={isPowered && currentLight === 'green' ? 1 : 0}
        />
      </mesh>

      {isPowered && (
        <mesh position={[4, 8, 0]}>
          <sphereGeometry args={[0.05]} />
          <meshStandardMaterial 
            color="#4a9eff" 
            emissive="#4a9eff"
            emissiveIntensity={1}
          />
        </mesh>
      )}
    </group>
  );
}

function CompanyDistrict({ 
  position, 
  isActive, 
  isPowered,
  onCaseStudySelect,
  onZoneSelect,
  buildings,
  caseStudy,
  color
}: { 
  position: [number, number, number]; 
  isActive: boolean; 
  isPowered: boolean;
  onCaseStudySelect: (caseStudy: CaseStudy) => void;
  onZoneSelect: () => void;
  buildings: BuildingData[];
  caseStudy: CaseStudy;
  color: string;
}) {
  const handleClick = () => {
    onCaseStudySelect(caseStudy);
    onZoneSelect();
  };

  return (
    <group position={position}>
      <group onClick={handleClick}>
        <InstancedBuildings 
          buildings={buildings}
          color={color}
          isSelected={isActive}
          isPowered={isPowered}
          position={[0, 0, 0]}
        />
      </group>
    </group>
  );
}

function Car({ position, rotation, isPowered }: { 
  position: [number, number, number]; 
  rotation: number;
  isPowered: boolean;
}) {
  const carRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<THREE.Mesh[]>([]);

  useFrame(() => {
    if (isPowered) {
      const wheelSpeed = 3;
      wheelRefs.current.forEach(wheel => {
        if (wheel) {
          wheel.rotation.x += wheelSpeed * 0.016;
        }
      });
    }
  });

  const wheelPositions: [number, number, number][] = [
    [-0.6, -0.3, -0.8],
    [0.6, -0.3, -0.8],
    [-0.6, -0.3, 0.8],
    [0.6, -0.3, 0.8]
  ];

  return (
    <group ref={carRef} position={position} rotation={[0, rotation, 0]}>
      {/* Main chassis */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.8, 0.4, 2.4]} />
        <meshStandardMaterial 
          color={isPowered ? "#4a9eff" : "#666666"}
          emissive="#4a9eff"
          emissiveIntensity={isPowered ? 0.3 : 0}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>
      
      {/* Car cabin */}
      <mesh position={[0, 0.3, -0.2]}>
        <boxGeometry args={[1.4, 0.6, 1.4]} />
        <meshStandardMaterial 
          color={isPowered ? "#2a5a8a" : "#444444"}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>
      
      {/* Windshield */}
      <mesh position={[0, 0.2, -0.8]}>
        <boxGeometry args={[1.2, 0.4, 0.1]} />
        <meshStandardMaterial 
          color="#87ceeb" 
          transparent 
          opacity={0.7}
          roughness={0.1}
        />
      </mesh>
      
      {/* Rear windshield */}
      <mesh position={[0, 0.2, 0.4]}>
        <boxGeometry args={[1.2, 0.4, 0.1]} />
        <meshStandardMaterial 
          color="#87ceeb" 
          transparent 
          opacity={0.7}
          roughness={0.1}
        />
      </mesh>
      
      {/* Headlights */}
      <mesh position={[-0.5, 0, -1.25]}>
        <sphereGeometry args={[0.1]} />
        <meshStandardMaterial 
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={isPowered ? 0.8 : 0}
        />
      </mesh>
      <mesh position={[0.5, 0, -1.25]}>
        <sphereGeometry args={[0.1]} />
        <meshStandardMaterial 
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={isPowered ? 0.8 : 0}
        />
      </mesh>
      
      {/* Tail lights */}
      <mesh position={[-0.5, 0, 1.25]}>
        <sphereGeometry args={[0.08]} />
        <meshStandardMaterial 
          color="#ff0000"
          emissive="#ff0000"
          emissiveIntensity={isPowered ? 0.5 : 0}
        />
      </mesh>
      <mesh position={[0.5, 0, 1.25]}>
        <sphereGeometry args={[0.08]} />
        <meshStandardMaterial 
          color="#ff0000"
          emissive="#ff0000"
          emissiveIntensity={isPowered ? 0.5 : 0}
        />
      </mesh>
      
      {/* LIDAR sensor for autonomous vehicle */}
      {/* Front LIDAR cone */}
      <mesh position={[0, 0, -2]} rotation={[0, Math.PI/2, Math.PI/2]}>
        <coneGeometry args={[1, 4, 8, 1, true]} />
        <meshStandardMaterial 
          color="#00ffff" 
          transparent 
          opacity={isPowered ? 0.15 : 0}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Rear LIDAR cone */}
      <mesh position={[0, 0, 2]} rotation={[0, -Math.PI/2, Math.PI/2]}>
        <coneGeometry args={[1, 4, 8, 1, true]} />
        <meshStandardMaterial 
          color="#00ffff" 
          transparent 
          opacity={isPowered ? 0.15 : 0}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Wheels with proper rotation */}
      {wheelPositions.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh 
            ref={(el) => {
              if (el) wheelRefs.current[i] = el;
            }}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.35, 0.35, 0.2, 16]} />
            <meshStandardMaterial 
              color="#111111" 
              roughness={0.8}
            />
          </mesh>
          
          <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.25, 0.25, 0.22, 16]} />
            <meshStandardMaterial color="#silver" metalness={0.9} roughness={0.1} />
          </mesh>
          
          <mesh position={[0, 0, i < 2 ? -0.08 : 0.08]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.2, 0.2, 0.02, 16]} />
            <meshStandardMaterial color="#444444" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function AutonomousVehicleFleet({ isPowered }: { isPowered: boolean }) {
  const vehicleData = useMemo(() => [
    { 
      id: 'car1',
      pathType: 'horizontal',
      speed: 0.10,
      offset: 2,
      range: 15
    },
    { 
      id: 'car2',
      pathType: 'vertical',
      speed: 0.10,
      offset: 2,
      range: 10
    }
  ], []);

  const [vehiclePositions, setVehiclePositions] = useState<Record<string, { position: [number, number, number]; rotation: number }>>({});

  useFrame((state) => {
    if (isPowered) {
      const newPositions: Record<string, { position: [number, number, number]; rotation: number }> = {};
      
      vehicleData.forEach((vehicle, i) => {
        const time = state.clock.elapsedTime + i * 2;
        
        if (vehicle.pathType === 'horizontal') {
          const x = Math.sin(time * vehicle.speed) * vehicle.range;
          const rotation = (Math.sin(time * vehicle.speed) > 0 ? 0 : Math.PI) + Math.PI/2;
          newPositions[vehicle.id] = {
            position: [x, 0.3, vehicle.offset],
            rotation
          };
        } else {
          const z = Math.cos(time * vehicle.speed) * vehicle.range;
          const rotation = (Math.cos(time * vehicle.speed) > 0 ? Math.PI/2 : -Math.PI/2) + Math.PI/2;
          newPositions[vehicle.id] = {
            position: [vehicle.offset, 0.3, z],
            rotation
          };
        }
      });
      
      setVehiclePositions(newPositions);
    }
  });

  return (
    <group>
      {vehicleData.map((vehicle) => {
        const vehicleState = vehiclePositions[vehicle.id];
        if (!vehicleState) return null;
        
        return (
          <Car 
            key={vehicle.id}
            position={vehicleState.position}
            rotation={vehicleState.rotation}
            isPowered={isPowered}
          />
        );
      })}
    </group>
  );
}

function SimplePositionedOverlay({ 
  caseStudy, 
  onClose,
  onNext,
  onPrev,
  currentSlide,
  totalSlides 
}: {
  caseStudy: CaseStudy;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  currentSlide: number;
  totalSlides: number;
}) {
  const { camera } = useThree();
  const overlayRef = useRef<THREE.Group | null>(null);
  
  useFrame(() => {
    if (overlayRef.current) {
      overlayRef.current.lookAt(camera.position);
      
      const distance = camera.position.distanceTo(new THREE.Vector3(...caseStudy.position));
      if (distance < 25) {
        const targetPosition = new THREE.Vector3(...caseStudy.position);
        targetPosition.y = 3;
        targetPosition.add(
          camera.position.clone()
            .sub(targetPosition)
            .normalize()
            .multiplyScalar(2)
        );
        overlayRef.current.position.lerp(targetPosition, 0.02);
      }
    }
  });

  return (
    <group ref={overlayRef} position={[caseStudy.position[0], 3, caseStudy.position[2]]}>
      <mesh>
        <planeGeometry args={[8, 5]} />
        <meshStandardMaterial 
          color="#000033"
          transparent
          opacity={0.9}
          emissive="#001166"
          emissiveIntensity={0.3}
        />
      </mesh>
      
      <Text 
        position={[0, 1.8, 0.01]} 
        fontSize={0.3} 
        color="#ffffff" 
        textAlign="center"
        maxWidth={6}
      >
        {caseStudy.title}
      </Text>
      
      <Text 
        position={[0, 0.9, 0.01]} 
        fontSize={0.2} 
        color="#ffffff" 
        textAlign="center"
        maxWidth={7}
        lineHeight={1.3}
      >
        {caseStudy.description[currentSlide] || caseStudy.description[0]}
      </Text>
      
      <Text 
        position={[0, -0.25, 0.01]} 
        fontSize={0.15} 
        color="#cccccc" 
        textAlign="justify"
        maxWidth={5}
        lineHeight={1.4}
      >
        {caseStudy.details[currentSlide] || caseStudy.details[0]}
      </Text>
      
      <mesh position={[-3, -1, 0.01]} onClick={onPrev}>
        <planeGeometry args={[0.6, 0.6]} />
        <meshStandardMaterial color="#4a9eff" emissive="#4a9eff" emissiveIntensity={0.5} />
      </mesh>
      <Text position={[-3, -1, 0.02]} fontSize={0.3} color="#ffffff" textAlign="center">←</Text>
      
      <mesh position={[3, -1, 0.01]} onClick={onNext}>
        <planeGeometry args={[0.6, 0.6]} />
        <meshStandardMaterial color="#4a9eff" emissive="#4a9eff" emissiveIntensity={0.5} />
      </mesh>
      <Text position={[3, -1, 0.02]} fontSize={0.3} color="#ffffff" textAlign="center">→</Text>
      
      <mesh position={[3.5, 2, 0.01]} onClick={onClose}>
        <planeGeometry args={[0.4, 0.4]} />
        <meshStandardMaterial color="#ff4444" emissive="#ff4444" emissiveIntensity={0.5} />
      </mesh>
      <Text position={[3.5, 2, 0.02]} fontSize={0.2} color="#ffffff" textAlign="center">×</Text>
      
      <Text 
        position={[0, -1.8, 0.01]} 
        fontSize={0.1} 
        color="#aaaaaa" 
        textAlign="center"
      >
        {currentSlide + 1} / {totalSlides}
      </Text>
    </group>
  );
}

export default function Exhibit2() {
	const isPowered = !useAppStore((state) => state.isGpuWallTriggered);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<CaseStudy | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const { showAIPillars, setShowAIPillars } = useAppStore();
  
  const buildingData = useSharedBuildingData();

  const caseStudyMapping = {
    'baidu': {
      id: 'baidu',
      title: 'Baidu Apollo: Building the Future of Autonomous Driving',
      company: 'Baidu',
      description: [
        'Brief Context',
        'Core Technology',
        'Key Applications',
      ],
      details: [
        "Launched in April 2017, Baidu's Apollo Project serves as an open, comprehensive platform designed to accelerate autonomous driving development in China. Apollo's open-source approach enables partnerships with automakers and suppliers, positioning Baidu at the forefront of China's smart mobility drive.",
        
        "Apollo is a full-stack open-source platform for autonomous vehicles. Its technology suite includes: \
        \n • Perception: Using sensors like LiDAR and cameras to understand the environment. \
        \n • Planning & Control: AI algorithms that decide the vehicle's path and execute driving maneuvers. \
        \n • High-Definition Mapping: Creating detailed, real-time maps crucial for navigation.",

        "• Robotaxi Services: Deployment of Apollo Go, a public-facing autonomous ride-hailing service, in numerous Chinese cities including Beijing, Shanghai, and Tianjin. \
        \n • Autonomous Buses: Development and operation of 'Robobuses,' small autonomous buses used in parks, airports, and designated city zones. \
        \n • Vehicle-to-Everything (V2X): Creating smart infrastructure that enables communication between vehicles, traffic lights and roads to improve safety and efficiency.",
      ],
      position: [-12, 8, -2] as [number, number, number]
    },
    'rocktiger': {
      id: 'rocktiger',
      title: 'RockTiger Hill Robot Innovation Base: Embodied Intelligence',
      company: 'RockTiger',
      description: [
        'Brief Context',
        'Core Focus',
        'Key Applications',
      ],
      details: [
        "The RockTiger Hill Robot Innovation Base, led by Zhejiang University's College of Control Science and Engineering with support from government and industry partners, is a premier robotics research and innovation hub located in Hangzhou, China. It serves as a major incubator integrating academic research, startup incubation, and industrial collaboration. The base is recognized for fostering advancements in intelligent collaborative robots, medical and amphibious robotics, autonomous driving, and humanoid robotics.",
        
        "• Development of intelligent robotic systems with advanced perception, autonomous navigation, decision-making, and dexterous motor skills. \
        \n • Emphasis on embodied intelligence that integrates AI with physical robotic hardware to operate effectively in real-world, dynamic environments. \
        \n • Support for a diversified robotics ecosystem including humanoid robots, collaborative industrial robots, medical service robots, amphibious robots, and autonomous driving technologies.",
        
        "• Humanoid robots performing complex tasks such as autonomous 5v5 robot soccer, demonstrating advanced coordination, perception, resilience, and strategic autonomy. \
        \n •	Medical and service robotics employing dexterous manipulation and autonomous navigation in healthcare and public safety scenarios. \
        \n •	Participation and technology demonstration in international competitions like the 2025 World Humanoid Robot Games, highlighting practical innovation outcomes.",
      ],
      position: [12, 8, -2] as [number, number, number]
    },
    'tencent': {
      id: 'tencent',
      title: "WeChat: Weaving AI into the Social Fabric",
      company: 'Tencent',
      description: [
        'Brief Context',
        'Core Technology',
        'Key Applications',
      ],
      details: [
        "With over a billion users, WeChat is a prime example of AI technology integrated at a massive consumer scale. From 2017 through 2022, Tencent's strategy was not to create flashy standalone AI products, but to subtly and seamlessly integrate AI-powered features into its 'super-app', making the technology a useful and indispensable part of daily communication and life.",
        
        "Tencent's AI efforts, driven by its AI Lab and YouTu Lab, centered on: \
        \n • Natural Language Processing (NLP): powering features such as translation services, intelligent chatbots, and advanced text understanding. \
        \n • Computer Vision: underpinning QR code scanning, facial recognition payments, and enhancements in mini-program features. \
        \n • Speech Recognition: enabling accurate voice-to-text message transcription and voice command functionality.",
        
        "• WeChat Translate: An instantly accessible feature allowing users to translate text in chats and articles, used millions of times per day. \
        \n • Official Accounts & Mini Programs: Offering AI-as-a-service to millions of businesses and developers on its platform, including NLP for customer service bots. \
        \n • Content Recommendation: The 'Top Stories' feature uses AI to personalize content feeds for users, increasing engagement. \
        \n • WeChat Pay: Uses facial recognition for secure 'pay-with-face' transactions in retail stores across China."
      ],
      position: [-12, 8, 2] as [number, number, number]
    },
    'alibaba': {
      id: 'alibaba',
      title: "Alibaba's DAMO Academy: Seeding the Future of Foundational Tech",
      company: 'Alibaba',
      description: [
        'Brief Context',
        'Core Focus',
        'Key Applications',
      ],
      details: [
        "Launched in October 2017, just months after the state's AI plan was announced, the DAMO Academy (Academy for Discovery, Adventure, Momentum, and Outlook) was Alibaba's ambitious pledge to move beyond e-commerce and into the realm of deep, foundational scientific research. It represented a massive private-sector commitment to the national R&D agenda.",
        
        "The academy focuses on fundamental science and disruptive technologies. Its core research areas include: \
        \n • Artificial Intelligence: Machine learning, natural language processing (NLP), computer vision, and speech recognition. \
        \n • Data Intelligence: Large-scale data processing and analytics. \
        \n • Quantum Computing & IoT: Developing next-generation computing and connected devices. \
        \n • FinTech & Robotics: Innovations in financial services and automation. ",
        
        "• City Brain: An AI platform used in cities like Hangzhou to optimize urban traffic flow, emergency response, and public services by analyzing vast amounts of real-time data. \
        \n • E-commerce Optimization: AI algorithms developed at DAMO enhance Alibaba logistics (Cainiao), personalizing shopping experiences and powering the AliMe chatbot for customer service. \
        \n • Language Translation: Advanced NLP for real-time translation services on platforms like AliExpress, breaking down language barriers for global trade."
      ],
      position: [12, 8, 2] as [number, number, number]
    }
  };

  const handleZoneSelect = (zone: string) => {
    const isCurrentlySelected = selectedZone === zone;
    
    if (isCurrentlySelected) {
      // Toggle off - clear both
      setSelectedZone(null);
      setSelectedCaseStudy(null);
    } else {
      // Toggle on - set both
      setSelectedZone(zone);
      const caseStudy = caseStudyMapping[zone as keyof typeof caseStudyMapping];
      if (caseStudy) {
        setSelectedCaseStudy(caseStudy);
      }
    }
    
    setCurrentSlide(0);
  };

  const handleCaseStudySelect = (caseStudy: CaseStudy) => {
    const zoneForCaseStudy = Object.entries(caseStudyMapping).find(
      ([, mappedCaseStudy]) => mappedCaseStudy.id === caseStudy.id
    )?.[0];

    const isCurrentlySelected = selectedCaseStudy?.id === caseStudy.id;
    
    if (isCurrentlySelected) {
      // Toggle off - clear both
      setSelectedCaseStudy(null);
      setSelectedZone(null);
    } else {
      // Toggle on - set both
      setSelectedCaseStudy(caseStudy);
      if (zoneForCaseStudy) {
        setSelectedZone(zoneForCaseStudy);
      }
    }
    
    setCurrentSlide(0);
  };

  // Unified close handler that clears both states
  const handleCloseOverlays = () => {
    setSelectedCaseStudy(null);
    setSelectedZone(null);
    setCurrentSlide(0);
  };

  return (
    <group>
      <ambientLight intensity={isPowered ? 0.3 : 0.1} color="#4a4aff" />
      <pointLight 
        position={[0, 15, 0]} 
        intensity={isPowered ? 30 : 10} 
        color={isPowered ? '#ffffff' : '#666666'} 
        distance={60} 
        castShadow 
      />
      
      <WallWithDoor 
        position={[0, 2.5, 23]} 
        args={[46, 5, 0.4]}
        doorPosition={[0, 0, 0]}
        doorSize={[12, 5, 0.4]}
      />
      <Wall position={[-23.2, 2.5, 0]} args={[0.4, 5, 46]} />
      <Wall position={[23.2, 2.5, 0]} args={[0.4, 5, 46]} />

      <Wall position={[-15.75, 2.5, -23]} args={[15, 5, 0.4]} />
      <Wall position={[15.75, 2.5, -23]} args={[15, 5, 0.4]} />
      
      <Text position={[0, 8, 6]} fontSize={2} color="#ffffff" textAlign="center">
        AI Landing
      </Text>
      <Text position={[0, 6.5, 6]} fontSize={0.5} color="#ccccff" textAlign="center">
        From Blueprint to Smart City Reality
      </Text>
      
      <MiniatureCityTable 
        onZoneSelect={handleZoneSelect}
        selectedZone={selectedZone}
        showAIPillars={showAIPillars}
        buildingData={buildingData}
        setShowAIPillars={setShowAIPillars}
      />
      
      <Text 
        position={[0, 1, 8]} 
        fontSize={0.3} 
        color="#aaaaff"
        textAlign="center"
        maxWidth={16}
        lineHeight={1.3}
      >
        Navigate the smart city. Click on the map or buildings to discover.
      </Text>
      
      <FullScaleCity 
        selectedZone={selectedZone}
        isPowered={isPowered}
        onCaseStudySelect={handleCaseStudySelect}
        onZoneSelect={handleZoneSelect}
        buildingData={buildingData}
        caseStudyMapping={caseStudyMapping}
      />
      
      {selectedCaseStudy && (
        <SimplePositionedOverlay 
          caseStudy={selectedCaseStudy}
          onClose={handleCloseOverlays}
          onNext={() => setCurrentSlide((currentSlide + 1) % selectedCaseStudy.details.length)}
          onPrev={() => setCurrentSlide((currentSlide - 1 + selectedCaseStudy.details.length) % selectedCaseStudy.details.length)}
          currentSlide={currentSlide}
          totalSlides={selectedCaseStudy.details.length}
        />
      )}
      
      <Text 
        position={[0, 10, -18]} 
        fontSize={2} 
        color={isPowered ? "#4aff9e" : "#ff4444"}
        textAlign="center"
      >
        {isPowered ? "SYSTEMS ONLINE" : "SYSTEMS OFFLINE"}
      </Text>
    </group>
  );
}