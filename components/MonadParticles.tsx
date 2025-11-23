'use client';

import { useRef, useMemo, forwardRef, useImperativeHandle, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { calculateMonadTunnelPosition, calculateMarkerPosition } from '../utils/monadTunnelMath';
import MonadLogo3D from './MonadLogo3D';

export interface DataPoint {
    name: string;
    logo: string;
    type: string;
    tags: string[];
    socials: {
        x: string;
        web: string;
    };
    banner: string;
    description: string;
}

interface MonadParticlesProps {
    data: DataPoint[];
    onMarkerClick: (data: DataPoint) => void;
    onCoreClick?: () => void;
    isScanning?: boolean;
    isSearching?: boolean;
    isExpanded?: boolean;
}

const MonadParticles = forwardRef<THREE.Group, MonadParticlesProps>(({ data, onMarkerClick, onCoreClick, isScanning, isSearching }, ref) => {
    const particlesRef = useRef<THREE.Points>(null);
    const markersGroupRef = useRef<THREE.Group>(null);

    // Store original colors for restoration
    const originalColorsRef = useRef<Float32Array | null>(null);

    // Expose the markers group ref to the parent via the forwarded ref
    useImperativeHandle(ref, () => markersGroupRef.current!);

    // Create particle tunnel
    const [particles, setParticles] = useState<{ positions: Float32Array; colors: Float32Array } | null>(null);

    useEffect(() => {
        const count = 1500;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;

            // Use Monad tunnel shape instead of sphere
            const pos = calculateMonadTunnelPosition(i, count, 3.0, 0.8);

            positions[i3] = pos.x;
            positions[i3 + 1] = pos.y;
            positions[i3 + 2] = pos.z;

            const colorMix = Math.random();
            if (colorMix > 0.5) {
                // Deep Purple
                colors[i3] = 0.51; colors[i3 + 1] = 0.11; colors[i3 + 2] = 1.0;
            } else {
                // Lavender
                colors[i3] = 0.85; colors[i3 + 1] = 0.7; colors[i3 + 2] = 1.0;
            }
        }

        originalColorsRef.current = new Float32Array(colors);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setParticles({ positions, colors });
    }, []);

    // Create data markers on the tunnel
    const markers = useMemo(() => {
        return data.map((item, index) => {
            const pos = calculateMarkerPosition(index, data.length);
            return { position: [pos.x, pos.y, pos.z] as [number, number, number], data: item };
        });
    }, [data]);

    useFrame((state) => {
        const time = state.clock.elapsedTime;

        if (particlesRef.current && particles && originalColorsRef.current) {
            // Rotation
            particlesRef.current.rotation.y += isSearching ? 0.02 : 0.001;
            particlesRef.current.rotation.z += isSearching ? 0.01 : 0.0005;
            particlesRef.current.rotation.z += isSearching ? 0.01 : 0.0005;

            // Scanning Effect
            if (isScanning) {
                const geometry = particlesRef.current.geometry;
                const colors = geometry.attributes.color.array as Float32Array;
                const positions = geometry.attributes.position.array as Float32Array;
                const scanY = Math.sin(time * 3) * 7; // Sweep up and down

                for (let i = 0; i < 1500; i++) {
                    const i3 = i * 3;
                    const y = positions[i3 + 1];

                    // Check distance to scan plane
                    const dist = Math.abs(y - scanY);

                    if (dist < 1.0) {
                        // Highlight
                        const intensity = 1.0 - dist;
                        colors[i3] = 0.8 * intensity; // R
                        colors[i3 + 1] = 0.8 * intensity; // G
                        colors[i3 + 2] = 1.0 * intensity; // B
                    } else {
                        // Revert
                        colors[i3] = originalColorsRef.current[i3];
                        colors[i3 + 1] = originalColorsRef.current[i3 + 1];
                        colors[i3 + 2] = originalColorsRef.current[i3 + 2];
                    }
                }
                geometry.attributes.color.needsUpdate = true;
            } else if (!isScanning && originalColorsRef.current) {
                // Ensure reset when not scanning
                const geometry = particlesRef.current.geometry;
                const colors = geometry.attributes.color.array as Float32Array;
                for (let i = 0; i < 1500; i++) {
                    const i3 = i * 3;
                    colors[i3] = originalColorsRef.current[i3];
                    colors[i3 + 1] = originalColorsRef.current[i3 + 1];
                    colors[i3 + 2] = originalColorsRef.current[i3 + 2];
                }
                geometry.attributes.color.needsUpdate = true;
            }
        }

        // Auto-rotate markers
        if (markersGroupRef.current) {
            markersGroupRef.current.rotation.y -= isSearching ? 0.01 : 0.002;
        }
    });

    return (
        <group>
            <MonadLogo3D onClick={onCoreClick} isSearching={isSearching} />

            {particles && (
                <points ref={particlesRef}>
                    <bufferGeometry>
                        <bufferAttribute attach="attributes-position" args={[particles.positions, 3]} />
                        <bufferAttribute attach="attributes-color" args={[particles.colors, 3]} />
                    </bufferGeometry>
                    <pointsMaterial size={0.05} vertexColors transparent opacity={0.6} blending={THREE.AdditiveBlending} sizeAttenuation />
                </points>
            )}

            <group ref={markersGroupRef}>
                {markers.map((marker, index) => (
                    <mesh
                        key={index}
                        position={marker.position}
                        onClick={(e) => {
                            e.stopPropagation();
                            onMarkerClick(marker.data);
                        }}
                        onPointerOver={() => document.body.style.cursor = 'pointer'}
                        onPointerOut={() => document.body.style.cursor = 'auto'}
                    >
                        <sphereGeometry args={[0.2, 16, 16]} />
                        <meshBasicMaterial
                            color={isSearching ? new THREE.Color("#d8b4fe").multiplyScalar(2) : new THREE.Color("#831dff").multiplyScalar(5)}
                            toneMapped={false}
                        />
                    </mesh>
                ))}
            </group>
        </group>
    );
});

MonadParticles.displayName = 'MonadParticles';
export default MonadParticles;
