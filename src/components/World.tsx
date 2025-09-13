import Exhibit1 from './exhibits/Exhibit1';
import Exhibit2 from './exhibits/Exhibit2';  
import Exhibit3 from './exhibits/Exhibit3';
import Exhibit4 from './exhibits/Exhibit4';
import Exhibit5 from './exhibits/Exhibit5';
import { Hallway } from './Layout';
import { RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { useThree, useFrame } from '@react-three/fiber';
import { useState, useRef, useEffect } from 'react';
import { Preload, Html } from '@react-three/drei';
import TextureManager from '@/lib/TextureManager';
import TransitionHallway from './TransitionaryHallway';
import { useAppStore } from '@/lib/store';
import { ExhibitDescription } from './SharedComponents';

type TransitionHelperProps = {
  progress: number;
  position: [number, number, number];
};

function TransitionHelper({ progress, position }: TransitionHelperProps) {
  return (
    <group position={position}>
      <Html center>
        <div style={{ 
          color: 'white', 
          fontSize: '1rem', 
          fontFamily: 'monospace',
          padding: '10px 15px',
          background: 'rgba(0,0,0,0.7)',
          borderRadius: '4px',
          width: '200px',
          textAlign: 'center'
        }}>
          <p style={{ margin: '0 0 8px 0' }}>Loading next exhibit</p>
          <div style={{ 
            height: '4px', 
            width: '100%', 
            background: 'rgba(255,255,255,0.2)',
            borderRadius: '2px',
            overflow: 'hidden'
          }}>
            <div style={{ 
              height: '100%', 
              width: `${progress}%`,
              background: 'white',
              transition: 'width 0.2s'
            }} />
          </div>
        </div>
      </Html>
    </group>
  );
}

type RampProps = {
  position: [number, number, number];
  rotation: [number, number, number];
};

function Ramp({ position, rotation }: RampProps) {
  return (
    <RigidBody type="fixed" colliders="trimesh" position={position} rotation={rotation}>
      <mesh receiveShadow castShadow>
        <planeGeometry args={[18, 6]} />
        <meshStandardMaterial color="#555555" roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
    </RigidBody>
  );
}

export default function World() {
  const { camera } = useThree();
  
  const [visibleExhibits, setVisibleExhibits] = useState({
    exhibit1: true,
    exhibit2: false,
    exhibit3: false,
    exhibit4: false,
    exhibit5: false
  });
  
  const [loadedExhibits, setLoadedExhibits] = useState({
    exhibit1: true,
    exhibit2: false,
    exhibit3: false,
    exhibit4: false,
    exhibit5: false
  });
  
  const [activeLoaders, setActiveLoaders] = useState({
    exhibit1: false,
    exhibit2: false,
    exhibit3: false,
    exhibit4: false,
    exhibit5: false
  });
  
  const [loadingProgress, setLoadingProgress] = useState({
    exhibit2: 0,
    exhibit3: 0,
    exhibit4: 0,
    exhibit5: 0
  });
  
  const [playerMovedFromStart, setPlayerMovedFromStart] = useState(false);
  const prevPlayerZ = useRef(camera.position.z);
  const loaderIntervals = useRef<Record<'exhibit1' | 'exhibit2' | 'exhibit3' | 'exhibit4' | 'exhibit5', NodeJS.Timeout | null>>({
    exhibit1: null,
    exhibit2: null,
    exhibit3: null,
    exhibit4: null,
    exhibit5: null
  });
  
  type ExhibitConfig = {
    position: number;
    visibleRange: number;
    loadRange: number;
    triggerDistance?: number;
    triggerPosition?: number;
  };

  const exhibitConfig: Record<'exhibit1' | 'exhibit2' | 'exhibit3' | 'exhibit4' | 'exhibit5', ExhibitConfig> = {
    exhibit1: { 
      position: 0, 
      visibleRange: 35,
      loadRange: 40,
    },
    exhibit2: { 
      position: -67, 
      visibleRange: 35,
      loadRange: 50,
      triggerDistance: 50,
      triggerPosition: -20,
    },
    exhibit3: { 
      position: -142, 
      visibleRange: 35,
      loadRange: 50,
      triggerDistance: 50,
      triggerPosition: -90,
    },
    exhibit4: { 
      position: -167, 
      visibleRange: 35,
      loadRange: 50,
      triggerDistance: 50,
      triggerPosition: -130,
    },
    exhibit5: { 
      position: -258, 
      visibleRange: 40,
      loadRange: 60,
      triggerDistance: 60,
      triggerPosition: -180,
    }
  };

  useEffect(() => {
    return () => {
      TextureManager.disposeAll();
      if (THREE.Cache && THREE.Cache.enabled) {
        THREE.Cache.clear();
      }
    };
  }, []);
  
  const handleExhibitLoaded = (exhibitId: keyof typeof loadedExhibits) => {
    setLoadedExhibits(prev => ({
      ...prev, 
      [exhibitId]: true
    }));
  };
  
  const startLoading = (exhibitId: keyof typeof loadedExhibits) => {
    if (loadedExhibits[exhibitId] || activeLoaders[exhibitId]) {
      return;
    }
    
    setActiveLoaders(prev => ({
      ...prev,
      [exhibitId]: true
    }));
    
    if (exhibitId !== 'exhibit1') {
      setLoadingProgress(prev => ({
        ...prev,
        [exhibitId]: 0
      }));
    }
    
    if (loaderIntervals.current[exhibitId]) {
      clearInterval(loaderIntervals.current[exhibitId]);
    }
    
    const interval = setInterval(() => {
      if (exhibitId === 'exhibit1') return; // Skip progress for exhibit1
      setLoadingProgress(prev => {
        const currentProgress = prev[exhibitId];
        const increment = 15;
        const newProgress = Math.min(currentProgress + increment, 100);
        
        if (newProgress >= 100) {
          handleExhibitLoaded(exhibitId);
          
          setActiveLoaders(prevActive => ({
            ...prevActive,
            [exhibitId]: false
          }));
          
          clearInterval(interval);
          loaderIntervals.current[exhibitId] = null;
        }
        
        return {
          ...prev,
          [exhibitId]: newProgress
        };
      });
    }, 80);
    
    loaderIntervals.current[exhibitId] = interval;
  };

  useFrame(() => {
    if (!playerMovedFromStart && Math.abs(camera.position.z - prevPlayerZ.current) > 1) {
      setPlayerMovedFromStart(true);
    }
    
    prevPlayerZ.current = camera.position.z;
    
    const newVisibility = {
      exhibit1: false,
      exhibit2: false,
      exhibit3: false,
      exhibit4: false,
      exhibit5: false
    };
    
    const exhibitBoundaries = {
      exhibit1: { start: 50, end: -33.5 },    
      exhibit2: { start: -33.5, end: -104.5 },   
      exhibit3: { start: -104.5, end: -154.5 },
      exhibit4: { start: -154.5, end: -212.5 },
      exhibit5: { start: -212.5, end: -300 }
    };
    
    // Determine which exhibit zone the player is currently in
    type ExhibitKey = 'exhibit1' | 'exhibit2' | 'exhibit3' | 'exhibit4' | 'exhibit5';
    let currentExhibitZone: ExhibitKey = 'exhibit1';
    const playerZ = camera.position.z;
    
    Object.entries(exhibitBoundaries).forEach(([exhibitId, boundary]) => {
      if (playerZ <= boundary.start && playerZ > boundary.end) {
        currentExhibitZone = exhibitId as ExhibitKey;
      }
    });
    
    console.log(`Player in zone: ${currentExhibitZone}, position: ${playerZ.toFixed(1)}`);
    
    const exhibitOrder: ExhibitKey[] = ['exhibit1', 'exhibit2', 'exhibit3', 'exhibit4', 'exhibit5'];
    const currentIndex = exhibitOrder.indexOf(currentExhibitZone);
    
    if (loadedExhibits[currentExhibitZone]) {
      newVisibility[currentExhibitZone] = true;
    }
    
    if (currentIndex < exhibitOrder.length - 1) {
      const nextExhibit = exhibitOrder[currentIndex + 1];
      if (loadedExhibits[nextExhibit]) {
        newVisibility[nextExhibit] = true;
      }
    }
    
    if (currentIndex > 0) {
      const prevExhibit = exhibitOrder[currentIndex - 1];
      if (loadedExhibits[prevExhibit]) {
        const currentBoundary = exhibitBoundaries[currentExhibitZone];
        const distanceFromStart = Math.abs(playerZ - currentBoundary.start);
        if (distanceFromStart < 25) {
          newVisibility[prevExhibit] = true;
        }
      }
    }
    
    // Trigger loading for upcoming exhibits
    Object.entries(exhibitConfig).forEach(([id, config]) => {
      const exhibitId = id as keyof typeof loadedExhibits;
      if (config.triggerDistance && !loadedExhibits[exhibitId] && !activeLoaders[exhibitId]) {
        const distance = Math.abs(playerZ - config.position);
        if (distance < config.triggerDistance) {
          startLoading(exhibitId);
        }
      }
    });
    
    // Only update if visibility changes
    const currentVisibilityString = JSON.stringify(visibleExhibits);
    const newVisibilityString = JSON.stringify(newVisibility);
    
    if (currentVisibilityString !== newVisibilityString) {
      console.log('Visibility update:', newVisibility);
      setVisibleExhibits(newVisibility);
    }
  });

  // Preload exhibits in sequence
  useEffect(() => {
    const loadExhibit = (id: keyof typeof loadedExhibits, delay: number) => {
      setTimeout(() => {
        if (!loadedExhibits[id] && !activeLoaders[id]) {
          startLoading(id);
        }
      }, delay);
    };
    
    loadExhibit('exhibit2', 2000);
    loadExhibit('exhibit3', 4000);
    loadExhibit('exhibit4', 6000);
    loadExhibit('exhibit5', 8000);
    
    return () => {
      Object.values(loaderIntervals.current).forEach(interval => {
        if (interval) clearInterval(interval);
      });
    };
  }, []);

  const { isGpuWallTriggered, isGpuWallFallen } = useAppStore();
  
  // Determine if hallway lights should be on
  const hallwayLightsOn = !isGpuWallTriggered || isGpuWallFallen;

  return (
    <>
      <Preload all />
      
      <RigidBody type="fixed" colliders="cuboid" position={[0, -1, 0]}>
        <mesh receiveShadow>
          <boxGeometry args={[100, 2, 80]} />
          <meshStandardMaterial 
            color="#2a2a3a" 
            roughness={0.8}
            metalness={0.1}
          />
        </mesh>
      </RigidBody>

      <RigidBody type="fixed" colliders="cuboid" position={[0, -1, -120]}>
        <mesh receiveShadow>
          <boxGeometry args={[100, 2, 160]} />
          <meshStandardMaterial 
            color="#2a2a3a" 
            roughness={0.8}
            metalness={0.1}
          />
        </mesh>
      </RigidBody>
      
      <RigidBody type="fixed" colliders="cuboid" position={[0, -1, -240]}>
        <mesh receiveShadow>
          <boxGeometry args={[100, 2, 120]} />
          <meshStandardMaterial 
            color="#2a2a3a" 
            roughness={0.8}
            metalness={0.1}
          />
        </mesh>
      </RigidBody>

      <group position={[0, 0, 0]} visible={visibleExhibits.exhibit1}>
        <Exhibit1 />
      </group>

      {/* HALLWAY 1->2 */}
      <Hallway position={[0, 2.5, -31.4]} width={12} length={38} height={5} />

      <TransitionHallway position={[0, 0, 0]} />
      
      {activeLoaders.exhibit2 && !loadedExhibits.exhibit2 && playerMovedFromStart && camera.position.z < -10 && (
        <TransitionHelper progress={loadingProgress.exhibit2} position={[0, 2, -35]} />
      )}

      {loadedExhibits.exhibit2 && (
        <group position={[0, 0, -73]} visible={visibleExhibits.exhibit2}>
          <Exhibit2 />
        </group>
      )}

      {/* HALLWAY 2->3 */}
      <Hallway 
        position={[0, 2.5, -107]} 
        width={16} 
        length={22} 
        height={5}
        lightsOn={hallwayLightsOn}
        lightIntensity={8}
      />

      <ExhibitDescription
        position={[-7.9, 2.5, -115]}
        rotation={[0, Math.PI / 2, 0]}
        title="The Crisis"
        content={`Sweeping U.S. export controls on advanced AI chips created an existential crisis for Chinese technology firms, threatening to halt the nation's AI progress and forcing a critical decision: wait for the storm to pass, or forge a new path entirely.`}
        maxWidth={2.5}
        fontSize={0.1}
        titleFontSize={0.15}
      />

      {activeLoaders.exhibit3 && !loadedExhibits.exhibit3 && (
        <TransitionHelper progress={loadingProgress.exhibit3} position={[0, 2, -101]} />
      )}
      
      {loadedExhibits.exhibit3 && (
        <group position={[0, 0, -148]} visible={visibleExhibits.exhibit3}>
          <Exhibit3 />
        </group>
      )}
      
      {/* HALLWAY 3->4 */}
      <Hallway position={[0, 2.5, -153]} width={18} length={10} height={5} />

      <ExhibitDescription
        position={[-7, 2.5, -157.5]}
        rotation={[0, 2 * Math.PI, 0]}
        title="The Adaptation"
        content={`Faced with hardware constraints, Chinese firms were forced to make a strategic pivot. They turned inward, transforming the ideals laid out in the 2017 plan into a powerful strategy for survival and self-reliance. This space showcases the three pillars of that adaptation: domestic hardware, software innovation, and collaborative ‘open-source’ ecosystems.`}
        maxWidth={2.5}
        fontSize={0.1}
        titleFontSize={0.15}
      />
      
      {activeLoaders.exhibit4 && !loadedExhibits.exhibit4 && (
        <TransitionHelper progress={loadingProgress.exhibit4} position={[0, 2, -142]} />
      )}

      {loadedExhibits.exhibit4 && (
        <group position={[0, 0, -173]} visible={visibleExhibits.exhibit4}>
          <Exhibit4 />
        </group>
      )}

      {/* HALLWAY 4->5 */}
      <Hallway position={[0, 2.5, -201]} width={18} length={26} height={5.5} />

      <ExhibitDescription
        position={[-8.9, 2.5, -208]}
        rotation={[0, Math.PI/2, 0]}
        title="The Harvest"
        content={`The result of ambition, crisis, and adaptation is a vibrant, internally competitive, and increasingly self-sufficient AI ecosystem. This garden represents the new landscape, where collaboration and shared domestic foundations have allowed countless innovations to sprout and thrive, shifting the narrative from survival to robust growth.`}
        maxWidth={2.5}
        fontSize={0.1}
        titleFontSize={0.15}
      />
      
      {activeLoaders.exhibit5 && !loadedExhibits.exhibit5 && (
        <TransitionHelper progress={loadingProgress.exhibit5} position={[0, 2, -195]} />
      )}

      <Ramp 
        position={[0, 0, -211.25]} 
        rotation={[Math.PI / 1.65, 0, 0]}
      />
      
      {loadedExhibits.exhibit5 && (
        <group position={[0, 0, -264]} visible={visibleExhibits.exhibit5}>
          <Exhibit5 />
        </group>
      )}
    </>
  );
}