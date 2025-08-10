
import React from 'react';
import * as THREE from 'three';
import { useGameStore } from '../hooks/useGameStore';
import { crackTextures } from '../constants';

export const BreakingCube = () => {
    const breaking = useGameStore(state => state.breaking);
    const breakingProgress = useGameStore(state => state.breakingProgress);
    const cubes = useGameStore(state => state.cubes);

    if (!breaking) {
        return null;
    }

    const cube = cubes.get(breaking.key);
    if (!cube) {
        return null;
    }

    const crackIndex = Math.min(Math.floor(breakingProgress * 10), 9);
    const crackTexture = crackTextures[crackIndex];

    return (
        <mesh position={cube.pos} frustumCulled={false}>
            <boxGeometry args={[1.001, 1.001, 1.001]} />
            <meshStandardMaterial
                map={crackTexture}
                transparent
                opacity={0.9}
                side={THREE.DoubleSide}
                depthWrite={false}
            />
        </mesh>
    );
};
