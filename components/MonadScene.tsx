'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import MonadParticles, { DataPoint } from './MonadParticles';
import { Suspense, useRef, forwardRef, useImperativeHandle } from 'react';
import * as THREE from 'three';

interface MonadSceneProps {
    data: DataPoint[];
    onMarkerClick: (data: DataPoint) => void;
    onCoreClick?: () => void;
    isSearchMode: boolean;
    isScanning: boolean;
    isExpanded: boolean;
    hasResult: boolean;
}

export type MonadSceneRef = {
    rotateTo: (x: number, y: number) => void;
    resetRotation: () => void;
};

// Separate component to handle R3F hooks and ref forwarding
const SceneContent = forwardRef<MonadSceneRef, { data: DataPoint[], onMarkerClick: (data: DataPoint) => void, onCoreClick?: () => void, isScanning: boolean, isSearchMode: boolean, isExpanded: boolean, hasResult: boolean }>(({ data, onMarkerClick, onCoreClick, isScanning, isSearchMode, isExpanded, hasResult }, ref) => {
    const groupRef = useRef<THREE.Group>(null);
    const particlesRef = useRef<THREE.Group>(null);

    useImperativeHandle(ref, () => ({
        rotateTo: (x, y) => {
            if (groupRef.current) {
                groupRef.current.rotation.y += x * 0.01;
                groupRef.current.rotation.x += y * 0.01;
            }
        },
        resetRotation: () => {
            if (groupRef.current) {
                groupRef.current.rotation.set(0, 0, 0);
            }
        }
    }));

    useFrame((state) => {
        if (groupRef.current) {
            // Smoothly move to left if hasResult, else center
            const targetX = hasResult ? -2 : 0;
            groupRef.current.position.x += (targetX - groupRef.current.position.x) * 0.1;

            // Add slight floating motion
            groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
        }
    });

    return (
        <group ref={groupRef}>
            <MonadParticles
                ref={particlesRef}
                data={data}
                onMarkerClick={onMarkerClick}
                onCoreClick={onCoreClick}
                isScanning={isScanning}
                isSearching={isSearchMode}
                isExpanded={isExpanded}
            />
        </group>
    );
});
SceneContent.displayName = 'SceneContent';

const MonadScene = forwardRef<MonadSceneRef, MonadSceneProps>((props, ref) => {
    return (
        <div className="w-full h-full absolute top-0 left-0 z-0 bg-black">
            <Canvas camera={{ position: [0, 0, 6], fov: 50 }} gl={{ antialias: true, alpha: false }}>
                <color attach="background" args={['#050505']} />
                <fog attach="fog" args={['#050505', 5, 15]} />

                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} color="#831dff" />
                <pointLight position={[-10, -10, -10]} intensity={0.5} color="#00ffff" />

                <Suspense fallback={null}>
                    <SceneContent ref={ref} {...props} />
                </Suspense>

                <EffectComposer>
                    <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} height={300} intensity={1.5} />
                </EffectComposer>

                <OrbitControls makeDefault enableZoom={true} enablePan={false} enableRotate={true} />
            </Canvas>
        </div>
    );
});

MonadScene.displayName = 'MonadScene';
export default MonadScene;
