'use client';

import { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { 
  OrbitControls, 
  Environment, 
  useGLTF, 
  Float, 
  PresentationControls,
  Center 
} from '@react-three/drei';
import * as THREE from 'three';

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  
  return (
    <Center>
      <primitive 
        object={scene} 
        scale={1.5}
        rotation={[0, Math.PI / 4, 0]}
      />
    </Center>
  );
}

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1.5, 0.1]} />
      <meshStandardMaterial 
        color="#3B82F6" 
        transparent 
        opacity={0.3}
        wireframe
      />
    </mesh>
  );
}

interface ClothingViewer3DProps {
  modelUrl: string;
  className?: string;
}

export default function ClothingViewer3D({ modelUrl, className = '' }: ClothingViewer3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  return (
    <div className={`relative w-full h-full min-h-[300px] rounded-2xl overflow-hidden bg-graphite ${className}`}>
      {/* Subtle grid background */}
      <div className="absolute inset-0 dot-pattern opacity-10" />
      
      <Canvas
        ref={canvasRef}
        camera={{ position: [0, 0, 4], fov: 45 }}
        gl={{ 
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
        }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} />
        <directionalLight position={[-5, 3, -5]} intensity={0.3} color="#60A5FA" />
        
        <Suspense fallback={<LoadingFallback />}>
          <PresentationControls
            global

            snap={true}
            rotation={[0.1, 0.2, 0]}
            polar={[-Math.PI / 4, Math.PI / 4]}
            azimuth={[-Math.PI / 4, Math.PI / 4]}
          >
            <Float
              rotationIntensity={0.4}
              floatIntensity={0.6}
              speed={1.5}
            >
              <Model url={modelUrl} />
            </Float>
          </PresentationControls>
          
          <Environment preset="city" />
        </Suspense>
        
        <OrbitControls 
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.5}
        />
      </Canvas>

      {/* Subtle gradient overlay at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-graphite to-transparent pointer-events-none" />
      
      {/* 3D badge */}
      <div className="absolute top-3 right-3 px-2 py-1 rounded-md glass text-[10px] text-ice-muted font-medium uppercase tracking-wider">
        3D
      </div>
    </div>
  );
}
