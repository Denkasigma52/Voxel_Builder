
import React, { useMemo } from 'react';
import { useGameStore } from '../hooks/useGameStore';
import { CHUNK_SIZE } from '../constants';
import { Chunk } from './Chunk';
import type { Cube } from '../types';

export const World = React.memo(() => {
    const cubes = useGameStore(state => state.cubes);

    const chunks = useMemo(() => {
        const chunkMap = new Map<string, Cube[]>();
        cubes.forEach(cube => {
            const [x, , z] = cube.pos;
            const chunkX = Math.floor(x / CHUNK_SIZE);
            const chunkZ = Math.floor(z / CHUNK_SIZE);
            const chunkKey = `${chunkX},${chunkZ}`;

            if (!chunkMap.has(chunkKey)) {
                chunkMap.set(chunkKey, []);
            }
            chunkMap.get(chunkKey)!.push(cube);
        });
        return chunkMap;
    }, [cubes]);

    return (
        <>
            {Array.from(chunks.entries()).map(([key, chunkCubes]) => (
                <Chunk key={key} cubes={chunkCubes} />
            ))}
        </>
    );
});
