import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../hooks/useGameStore';
import { toolTextureUrls, toolTypes } from '../constants';

export const HeldTool = () => {
    const activeTool = useGameStore(state => state.activeTool);
    const isPaused = useGameStore(state => state.isInventoryOpen || state.isMenuOpen);
    const breaking = useGameStore(state => state.breaking);

    const [swing, setSwing] = useState(false);
    const lastBreakStartTime = useRef(0);

    const toolUrlArray = toolTypes.map(t => toolTextureUrls[t]);
    const textures = useTexture(toolUrlArray);

    useEffect(() => {
        textures.forEach(texture => {
            texture.magFilter = THREE.NearestFilter;
            texture.minFilter = THREE.NearestFilter;
        });
    }, [textures]);

    useEffect(() => {
        if (breaking && breaking.startTime !== lastBreakStartTime.current) {
            lastBreakStartTime.current = breaking.startTime;
            setSwing(true);
            const timer = setTimeout(() => setSwing(false), 250); // Swing duration
            return () => clearTimeout(timer);
        }
    }, [breaking]);

    if (activeTool === 'hand' || isPaused) {
        return null;
    }

    const activeToolIndex = toolTypes.indexOf(activeTool);
    const texture = textures[activeToolIndex];

    const groupRef = useRef<THREE.Group>(null!);
    const toolRef = useRef<THREE.Mesh>(null!);

    useFrame((state, delta) => {
        if (!groupRef.current || !toolRef.current) return;

        groupRef.current.position.copy(state.camera.position);
        groupRef.current.quaternion.copy(state.camera.quaternion);
        
        const time = state.clock.getElapsedTime();
        const bobY = Math.sin(time * 2.5) * 0.01;
        const bobX = Math.sin(time * 2.5) * 0.01;

        const swingTargetRotX = swing ? 1.2 : 0;
        const swingTargetPosY = swing ? -0.05 : 0;
        
        toolRef.current.rotation.x = THREE.MathUtils.damp(toolRef.current.rotation.x, swingTargetRotX, 12, delta);
        
        // Combine bobbing and swing motion
        toolRef.current.position.x = bobX + 0.35;
        toolRef.current.position.y = THREE.MathUtils.damp(toolRef.current.position.y, swingTargetPosY, 10, delta) + bobY - 0.2;
    });

    return (
        <group ref={groupRef} dispose={null}>
            <mesh ref={toolRef} position={[0.35, -0.2, -0.5]} rotation={[0, -0.2, 0]}>
                <planeGeometry args={[0.4, 0.4]} />
                <meshStandardMaterial
                    map={texture}
                    transparent
                    side={THREE.DoubleSide}
                    alphaTest={0.1}
                />
            </mesh>
        </group>
    );
};
