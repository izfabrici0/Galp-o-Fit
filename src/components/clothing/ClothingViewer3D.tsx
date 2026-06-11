'use client';

import React, { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  Environment, 
  useTexture, 
  RoundedBox
} from '@react-three/drei';
import * as THREE from 'three';
import { Loader2, Shirt } from 'lucide-react';
import { PerspectiveCard } from '@/components/shared/PerspectiveCard';
import Image from 'next/image';

// Error Boundary for WebGL/Canvas failures
class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any) {
    console.warn('Canvas Error Boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// 3D Card Object inside the Canvas
function CardMesh({ imageUrl }: { imageUrl: string }) {
  const cardGroupRef = useRef<THREE.Group>(null);
  const reflectionLightRef = useRef<THREE.PointLight>(null);

  // Load texture dynamically
  const texture = useTexture(imageUrl);
  if (texture) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }

  useFrame((state) => {
    if (!cardGroupRef.current) return;

    // Calculate target rotations based on mouse coordinates (normalized from -1 to 1)
    const targetX = -state.pointer.y * 0.35;
    const targetY = state.pointer.x * 0.35;

    // Smooth transition (lerp)
    cardGroupRef.current.rotation.x = THREE.MathUtils.lerp(cardGroupRef.current.rotation.x, targetX, 0.1);
    cardGroupRef.current.rotation.y = THREE.MathUtils.lerp(cardGroupRef.current.rotation.y, targetY, 0.1);

    // Dynamic light moves with the mouse to generate reflection shines
    if (reflectionLightRef.current) {
      reflectionLightRef.current.position.x = THREE.MathUtils.lerp(reflectionLightRef.current.position.x, state.pointer.x * 3, 0.1);
      reflectionLightRef.current.position.y = THREE.MathUtils.lerp(reflectionLightRef.current.position.y, state.pointer.y * 3, 0.1);
    }
  });

  return (
    <>
      {/* Glare spotlight following mouse cursor */}
      <pointLight 
        ref={reflectionLightRef} 
        position={[0, 0, 2]} 
        intensity={3} 
        color="#ffffff" 
        distance={6} 
        decay={1.8} 
      />

      <group ref={cardGroupRef}>
        {/* Outer 3D Card Plate (Sleek Dark Glassmorphism) */}
        <RoundedBox args={[2.2, 3.0, 0.12]} radius={0.12} smoothness={4} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#14161f"
            roughness={0.2}
            metalness={0.7}
            clearcoat={1.0}
            clearcoatRoughness={0.15}
            transmission={0.4}
            thickness={0.4}
            ior={1.5}
          />
        </RoundedBox>

        {/* Clothing Image plane (Slightly raised for depth/parallax) */}
        {texture && (
          <mesh position={[0, 0, 0.065]}>
            <planeGeometry args={[2.04, 2.84]} />
            <meshStandardMaterial 
              map={texture} 
              roughness={0.5}
              metalness={0.1}
            />
          </mesh>
        )}

        {/* Holographic reflection shield (Top-most transparent plane) */}
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[2.04, 2.84]} />
          <meshPhysicalMaterial
            transparent
            opacity={0.18}
            roughness={0.02}
            clearcoat={1.0}
            clearcoatRoughness={0.0}
            transmission={0.9}
            ior={1.7}
            color="#a5b4fc"
          />
        </mesh>
      </group>
    </>
  );
}

interface ClothingViewer3DProps {
  imageUrl: string | null;
  name: string;
  category: string;
  className?: string;
}

export default function ClothingViewer3D({
  imageUrl,
  name,
  category,
  className = '',
}: ClothingViewer3DProps) {
  const [webglSupported, setWebGLSupported] = useState(true);

  // Check WebGL availability on mount
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const support = !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
      setWebGLSupported(support);
    } catch {
      setWebGLSupported(false);
    }
  }, []);

  // Premium CSS 3D Parallax Card Fallback
  const cssFallback = (
    <div className="flex items-center justify-center p-6 w-full h-full min-h-[350px] bg-graphite-light/20 rounded-2xl border border-glass-border">
      <PerspectiveCard className="w-[240px] h-[320px] rounded-2xl overflow-hidden group shadow-premium bg-graphite border border-glass-border">
        {imageUrl ? (
          <div className="relative w-full h-full">
            <Image 
              src={imageUrl} 
              alt={name} 
              fill 
              className="object-cover group-hover:scale-105 transition-transform duration-500" 
              unoptimized
            />
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-graphite-light/40">
            <Shirt className="w-16 h-16 text-ice-muted/20 mb-3" />
            <span className="text-xs text-ice-muted">{category}</span>
          </div>
        )}
      </PerspectiveCard>
    </div>
  );

  // If there's no image, just render the CSS placeholder
  if (!imageUrl) {
    return <div className={className}>{cssFallback}</div>;
  }

  // Render WebGL Card if supported, otherwise fallback to CSS 3D Card
  return (
    <div className={`relative w-full h-full min-h-[350px] rounded-2xl overflow-hidden bg-graphite ${className}`}>
      {/* Dynamic Glow Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.08)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 dot-pattern opacity-10 pointer-events-none" />

      {webglSupported ? (
        <CanvasErrorBoundary fallback={cssFallback}>
          <Canvas
            camera={{ position: [0, 0, 4.2], fov: 50 }}
            gl={{ 
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.1,
            }}
            style={{ background: 'transparent' }}
          >
            <ambientLight intensity={0.6} />
            <directionalLight position={[3, 5, 4]} intensity={0.8} />
            <directionalLight position={[-3, 2, -2]} intensity={0.3} color="#60A5FA" />
            
            <Suspense fallback={null}>
              <CardMesh imageUrl={imageUrl} />
              <Environment preset="city" />
            </Suspense>
          </Canvas>
        </CanvasErrorBoundary>
      ) : (
        cssFallback
      )}

      {/* Floating 3D Badge */}
      <div className="absolute top-3 right-3 px-2 py-1 rounded-md glass text-[9px] text-electric-blue font-bold uppercase tracking-widest border border-electric-blue/20">
        3D View
      </div>
    </div>
  );
}
