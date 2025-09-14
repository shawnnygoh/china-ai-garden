'use client';
import { Canvas } from '@react-three/fiber';
import { PointerLockControls, SoftShadows, Stats } from '@react-three/drei';
import { Suspense } from 'react';
import { Physics } from '@react-three/rapier';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import World from '../components/World';
import Player from '../components/Player';
import { useState, useEffect } from 'react';

function ImprovedLoader({ progress = 0, message = "Loading exhibition..." }) {
  return (
    <div style={{ 
      position: 'fixed',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'black',
      zIndex: 1000,
      color: 'white',
      fontFamily: 'monospace',
      padding: '0 20px'
    }}>
      <h1 style={{ 
        fontSize: 'clamp(1.2rem, 4vw, 2rem)',
        fontWeight: 'bold',
        marginBottom: '1.5rem',
        textAlign: 'center',
        maxWidth: '800px',
        lineHeight: 1.3
      }}>
        Breaking Walls and Nurturing a Garden:<br />
        Charting China&apos;s Path to a Self-Reliant AI Ecosystem
      </h1>
      
      <div style={{ 
        width: 'min(16rem, 80vw)', 
        height: '0.75rem', 
        background: 'rgba(75,75,75,0.5)', 
        borderRadius: '9999px',
        marginBottom: '1rem',
        overflow: 'hidden'
      }}>
        <div style={{ 
          height: '100%', 
          width: `${progress}%`,
          background: 'linear-gradient(90deg, #4a4aff, #8a8aff)',
          borderRadius: '9999px',
          transition: 'width 0.3s'
        }} />
      </div>
      
      <p style={{ 
        fontSize: '0.875rem',
        color: 'rgb(209, 213, 219)',
        textAlign: 'center'
      }}>
        {message} {Math.floor(progress)}%
      </p>
    </div>
  );
}

function UI() {
  return (
    <>
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: '4px',
        height: '4px',
        backgroundColor: 'white',
        borderRadius: '50%',
        transform: 'translate(-50%, -50%)',
        mixBlendMode: 'difference',
        pointerEvents: 'none',
        zIndex: 1000,
      }} />
      
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        color: 'white',
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: '10px 20px',
        borderRadius: '10px',
        fontFamily: 'sans-serif',
        textAlign: 'center',
        pointerEvents: 'none',
        border: '1px solid rgba(74, 74, 255, 0.4)',
        boxShadow: '0 0 20px rgba(74, 74, 255, 0.2)'
      }}>
        <h1 style={{ fontSize: '1.5em', margin: 0, fontWeight: 'bold' }}>
          Breaking Walls & Nurturing a Garden
        </h1>
        <p style={{ margin: '5px 0 0 0' }}>
          Right click to interact | WASD: Move | Mouse: Look | Shift: Sprint
        </p>
      </div>
    </>
  );
}

export default function Home() {
  // Simplified loading state
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState("Initializing experience");
  
  // Simple sequential loading implementation
  useEffect(() => {
    // Master timeout to ensure loading completes no matter what
    const masterTimeout = setTimeout(() => {
      setIsLoading(false);
    }, 15000);
    
    // Phase 1: 0-100% loading animation
    const interval = setInterval(() => {
      setLoadingProgress(prev => {
        // Speed up as we get closer to 100%
        const increment = prev < 50 ? 2 : prev < 80 ? 1 : 0.5;
        const nextValue = prev + increment;
        
        // Update messages at specific thresholds
        if (prev < 30 && nextValue >= 30) {
          setLoadingMessage("Preparing 3D environment");
        } else if (prev < 70 && nextValue >= 70) {
          setLoadingMessage("Loading assets");
        } else if (prev < 90 && nextValue >= 90) {
          setLoadingMessage("Almost ready");
        }
        
        // Complete loading when we reach 100%
        if (nextValue >= 100) {
          clearInterval(interval);
          setTimeout(() => setIsLoading(false), 500);
          return 100;
        }
        
        return nextValue;
      });
    }, 100);
    
    return () => {
      clearInterval(interval);
      clearTimeout(masterTimeout);
    };
  }, []);
  
  return (
    <main className="h-screen w-screen bg-black">
      {/* Show loader until isLoading is false */}
      {isLoading && <ImprovedLoader progress={loadingProgress} message={loadingMessage} />}
      
      {/* Always render the Canvas but hide it visually while loading */}
      <div style={{ visibility: isLoading ? 'hidden' : 'visible', height: '100%', width: '100%' }}>
        <Canvas 
          shadows
          camera={{ 
            fov: 75, 
            position: [0, 2, 10],
            near: 0.1,
            far: 500
          }}
          gl={{ 
            antialias: false,
            powerPreference: "high-performance",
            alpha: false,
            stencil: false,
            toneMapping: 2,
          }}
          performance={{ min: 0.3 }}
          dpr={[0.8, 1.2]} // Reduced DPR for better performance
        >
          <Suspense fallback={null}>
            <color attach="background" args={['#0f0f1a']} />
            <fog attach="fog" args={['#0f0f1a', 25, 200]} />
            
            <ambientLight intensity={0.4} color="#ffffff" />
            <directionalLight
              position={[30, 30, 20]}
              intensity={1}
              castShadow
              shadow-mapSize={[512, 512]}
              shadow-camera-far={60}
              shadow-camera-left={-30}
              shadow-camera-right={30}
              shadow-camera-top={30}
              shadow-camera-bottom={-30}
            />
            
            <SoftShadows size={10} focus={0} samples={3} />

            <Physics gravity={[0, -30, 0]} timeStep={1/60}>
              <World />
              <Player />
            </Physics>
          </Suspense>
          
          <PointerLockControls />
          
          <EffectComposer enableNormalPass={false}>
            <Bloom 
              luminanceThreshold={1.0} 
              intensity={0.3} 
              levels={6} 
              mipmapBlur 
            />
          </EffectComposer>
        </Canvas>
      </div>
      <UI />
      <Stats />
    </main>
  );
}