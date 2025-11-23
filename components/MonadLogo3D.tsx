'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface MonadLogoProps {
    position?: [number, number, number];
    onClick?: () => void;
    isSearching?: boolean;
}

// Helper function to create the rounded diamond shape with rotation
export function createMonadShape(size: number, radius: number, rotation: number) {
    const s = size / 2;

    const pts = [
        new THREE.Vector2(0, -s - radius),
        new THREE.Vector2(s + radius, 0),
        new THREE.Vector2(0, s + radius),
        new THREE.Vector2(-s - radius, 0),
    ];

    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    const rotatedPts = pts.map(p => new THREE.Vector2(
        p.x * cos - p.y * sin,
        p.x * sin + p.y * cos
    ));

    const curve = new THREE.CatmullRomCurve3(
        rotatedPts.map((p) => new THREE.Vector3(p.x, p.y, 0)),
        true,
        "centripetal"
    );

    const shape = new THREE.Shape();
    const sampled = curve.getPoints(100);

    shape.moveTo(sampled[0].x, sampled[0].y);
    sampled.forEach((p) => shape.lineTo(p.x, p.y));

    return shape;
}

export default function MonadLogo3D({ position = [0, 0, 0], onClick, isSearching }: MonadLogoProps) {
    const meshRef = useRef<THREE.Mesh>(null);
    const [hovered, setHover] = useState(false);

    const geometry = useMemo(() => {
        const outer = createMonadShape(0.8, 0.24, Math.PI / 8);
        const inner = createMonadShape(0.48, 0.16, Math.PI / 6);
        outer.holes.push(inner);

        const geo = new THREE.ExtrudeGeometry(outer, {
            depth: 0.15,
            bevelEnabled: true,
            bevelSegments: 16,
            bevelSize: 0.03,
            bevelThickness: 0.03,
            curveSegments: 64,
        });

        geo.center();
        return geo;
    }, []);

    useFrame((state, delta) => {
        if (meshRef.current) {
            // Rotation logic
            const baseSpeed = hovered ? 1.2 : 0.75;
            const speed = isSearching ? 3.0 : baseSpeed;

            meshRef.current.rotation.y += delta * speed;
            meshRef.current.rotation.x = Math.sin(Date.now() * 0.0005) * 0.15;

            // Pulse scale on hover or search (fixed at 0.8 base)
            const targetScale = (hovered || isSearching) ? 0.9 : 0.8;

            meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
        }
    });

    return (
        <group position={position}>
            {/* Hitbox for easier clicking */}
            <mesh
                onClick={(e) => {
                    e.stopPropagation();
                    onClick?.();
                }}
                onPointerOver={() => {
                    document.body.style.cursor = 'pointer';
                    setHover(true);
                }}
                onPointerOut={() => {
                    document.body.style.cursor = 'auto';
                    setHover(false);
                }}
            >
                <sphereGeometry args={[1.0, 16, 16]} />
                <meshBasicMaterial transparent opacity={0} />
            </mesh>

            <mesh
                ref={meshRef}
                geometry={geometry}
            >
                <meshStandardMaterial
                    color={hovered || isSearching ? "#d8b4fe" : "#831dff"}
                    metalness={0.8}
                    roughness={0.2}
                    emissive="#581c87"
                    emissiveIntensity={hovered || isSearching ? 2.0 : 0.5}
                />
            </mesh>
        </group>
    );
}
