
import React, { useMemo } from 'react';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { textures } from '../constants';
import type { Cube, BlockType } from '../types';

const faces = [
    { dir: [1, 0, 0], corners: [[0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [0.5, -0.5, -0.5]] }, // right
    { dir: [-1, 0, 0], corners: [[-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [-0.5, 0.5, 0.5], [-0.5, -0.5, 0.5]] }, // left
    { dir: [0, 1, 0], corners: [[-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]] }, // top
    { dir: [0, -1, 0], corners: [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]] }, // bottom
    { dir: [0, 0, 1], corners: [[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]] }, // front
    { dir: [0, 0, -1], corners: [[0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]] }, // back
];

const materialCache = new Map<string, THREE.MeshStandardMaterial>();
const getMaterial = (type: BlockType, dir: number[]): THREE.MeshStandardMaterial => {
    const blockTextures = textures[type];
    let texture;
    const isTransparent = type === 'glass' || type === 'leaf';
    
    if (blockTextures.all) texture = blockTextures.all;
    else if (dir[1] === 1) texture = blockTextures.top;
    else if (dir[1] === -1) texture = blockTextures.bottom;
    else texture = blockTextures.side;

    const key = `${texture.uuid}-${isTransparent}`;
    if (!materialCache.has(key)) {
        const material = new THREE.MeshStandardMaterial({ 
            map: texture, 
            transparent: isTransparent, 
            opacity: type === 'glass' ? 0.6 : 1.0,
            alphaTest: type === 'leaf' ? 0.1 : 0,
            side: type === 'leaf' ? THREE.DoubleSide : THREE.FrontSide,
        });
        materialCache.set(key, material);
    }
    return materialCache.get(key)!;
};

interface ChunkProps {
    cubes: Cube[];
}

export const Chunk = React.memo(({ cubes }: ChunkProps) => {
    const cubeMap = useMemo(() => new Map(cubes.map(cube => [cube.key, cube.type])), [cubes]);

    const { geometry, materials } = useMemo(() => {
        const geomGroups: { [key: string]: { positions: number[]; uvs: number[]; indices: number[]; material: THREE.Material; } } = {};

        for (const cube of cubes) {
            const { pos, type } = cube;
            for (const { dir, corners } of faces) {
                const neighborPos = [pos[0] + dir[0], pos[1] + dir[1], pos[2] + dir[2]];
                const neighborKey = `${neighborPos[0]},${neighborPos[1]},${neighborPos[2]}`;
                const neighborType = cubeMap.get(neighborKey);
                
                if ((neighborType && neighborType !== 'glass' && neighborType !== 'leaf') || (type === 'glass' && neighborType === 'glass')) {
                    continue;
                }

                const material = getMaterial(type, dir);
                const matKey = material.uuid;
                
                if (!geomGroups[matKey]) {
                    geomGroups[matKey] = { positions: [], uvs: [], indices: [], material };
                }

                const group = geomGroups[matKey];
                const ndx = group.positions.length / 3;
                
                corners.forEach(corner => {
                    group.positions.push(pos[0] + corner[0], pos[1] + corner[1], pos[2] + corner[2]);
                });
                group.uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
                group.indices.push(ndx, ndx + 1, ndx + 2, ndx, ndx + 2, ndx + 3);
            }
        }
        
        const finalGeometries: THREE.BufferGeometry[] = [];
        const finalMaterials: THREE.Material[] = [];
        
        Object.values(geomGroups).forEach(group => {
            const geom = new THREE.BufferGeometry();
            geom.setAttribute('position', new THREE.Float32BufferAttribute(group.positions, 3));
            geom.setAttribute('uv', new THREE.Float32BufferAttribute(group.uvs, 2));
            geom.setIndex(group.indices);
            geom.computeVertexNormals();
            finalGeometries.push(geom);
            finalMaterials.push(group.material);
        });
        
        return { geometry: finalGeometries, materials: finalMaterials };
    }, [cubes, cubeMap]);

    return (
        <>
            <RigidBody type="fixed" colliders={false} name="chunk">
                {cubes.map(cube => (
                    <CuboidCollider 
                        key={cube.key} 
                        args={[0.5, 0.5, 0.5]} 
                        position={cube.pos} 
                    />
                ))}
            </RigidBody>
            <group>
                {geometry.map((geom, index) => (
                    <mesh
                        key={index}
                        castShadow
                        receiveShadow
                        geometry={geom}
                        material={materials[index]}
                    />
                ))}
            </group>
        </>
    );
});
