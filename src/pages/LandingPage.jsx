import React, { useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Canvas, useFrame, extend } from '@react-three/fiber';
import { OrbitControls, Effects } from '@react-three/drei';
import { UnrealBloomPass } from 'three-stdlib';
import * as THREE from 'three';

// Import your existing UI components
import Header from '../components/Header';
import Button from '../components/Button';
import Card from '../components/Card';

extend({ UnrealBloomPass });

const BackgroundParticles = () => {
  const meshRef = useRef();
  const count = 15000; // Slightly reduced for performance on a content-heavy page
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const pColor = useMemo(() => new THREE.Color(), []);
  
  const positions = useMemo(() => {
    const pos = [];
    for(let i=0; i<count; i++) pos.push(new THREE.Vector3((Math.random()-0.5)*150, (Math.random()-0.5)*150, (Math.random()-0.5)*150));
    return pos;
  }, []);

  const material = useMemo(() => new THREE.MeshBasicMaterial({ color: 0xffffff }), []);
  const geometry = useMemo(() => new THREE.TetrahedronGeometry(0.15), []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      // Golden spiral distribution to form a sphere
      const r = 40;
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi + time * 0.1; // Added time for slow rotation
      
      target.set(
        r * Math.cos(theta) * Math.sin(phi), 
        r * Math.sin(theta) * Math.sin(phi), 
        r * Math.cos(phi)
      );
      
      // Teal/Cyan health-tech vibe
      pColor.setHex(0x00ffcc); 

      positions[i].lerp(target, 0.05);
      dummy.position.copy(positions[i]);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, pColor);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} />;
};

const LandingPage = () => {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black">
      {/* 3D Background Layer */}
      <div className="fixed inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 100], fov: 60 }}>
          <BackgroundParticles />
          <OrbitControls enableZoom={false} autoRotate={true} autoRotateSpeed={0.5} />
          <Effects disableGamma>
            <unrealBloomPass threshold={0.1} strength={1.2} radius={0.5} />
          </Effects>
        </Canvas>
      </div>

      {/* Content Layer */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header className="bg-transparent" />
        
        <main className="container mx-auto px-4 py-12 grow flex flex-col justify-center">
          {/* Hero Section */}
          <section className="text-center max-w-4xl mx-auto mb-20">
            <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white drop-shadow-2xl">
              AI‑Powered <span className="text-teal-400">Health Assistant</span> 
            </h1>
            <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto backdrop-blur-sm bg-black/20 p-4 rounded-xl">
              AI-powered health guidance with meal planning, nutrition tracking, and symptom checking.
            </p>
          
          </section>

          {/* Features Grid */}
          <section className="mb-20">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="bg-black/40 backdrop-blur-md border border-white/10 text-white">
                <div className="text-center p-6">
                  <div className="w-16 h-16 bg-teal-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <span className="text-3xl">🤖</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3">AI Personalization</h3>
                  <p className="text-gray-400">Our algorithm considers your metrics to create the perfect plan.</p>
                </div>
              </Card>

              <Card className="bg-black/40 backdrop-blur-md border border-white/10 text-white">
                <div className="text-center p-6">
                  <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <span className="text-3xl">📊</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3">Nutrition Insights</h3>
                  <p className="text-gray-400">Detailed macronutrient breakdowns and calorie targets.</p>
                </div>
              </Card>

              <Card className="bg-black/40 backdrop-blur-md border border-white/10 text-white">
                <div className="text-center p-6">
                  <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <span className="text-3xl">📱</span>
                  </div>
                  <h3 className="text-xl font-bold mb-3">Seamless Experience</h3>
                  <p className="text-gray-400">Clean interface with smooth multi‑step forms.</p>
                </div>
              </Card>
            </div>
          </section>
        </main>

        <footer className="py-8 text-center text-gray-500 border-t border-white/10 backdrop-blur-md">
          <p>© {new Date().getFullYear()} AI Diet Planner. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
};

export default LandingPage;