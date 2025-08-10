import type { Cube, BlockType } from '../types';

const createBlock = (x: number, y: number, z: number, type: BlockType): Cube => ({
    key: `${x},${y},${z}`,
    pos: [x, y, z],
    type,
});

export const generateTree = (x: number, y: number, z: number): Cube[] => {
    const cubes: Cube[] = [];
    const trunkHeight = 4 + Math.floor(Math.random() * 3); // 4 to 6 blocks high

    // Generate trunk
    for (let i = 1; i <= trunkHeight; i++) {
        cubes.push(createBlock(x, y + i, z, 'log'));
    }

    // Generate leaves
    const leafY = y + trunkHeight;

    // Layer 1: at trunk top level
    for (let lx = -2; lx <= 2; lx++) {
        for (let lz = -2; lz <= 2; lz++) {
            if (Math.abs(lx) === 2 && Math.abs(lz) === 2) continue; // remove corners for a more rounded look
            if (lx === 0 && lz === 0) continue; // space for the trunk
            cubes.push(createBlock(x + lx, leafY, z + lz, 'leaf'));
        }
    }
    
    // Layer 2: one level up
    for (let lx = -1; lx <= 1; lx++) {
        for (let lz = -1; lz <= 1; lz++) {
             cubes.push(createBlock(x + lx, leafY + 1, z + lz, 'leaf'));
        }
    }

    // Layer 3: smaller top layer
    for (let lx = -1; lx <= 1; lx++) {
        for (let lz = -1; lz <= 1; lz++) {
            if (Math.abs(lx) + Math.abs(lz) > 1) continue; // plus shape
            cubes.push(createBlock(x + lx, leafY + 2, z + lz, 'leaf'));
        }
    }

    return cubes;
};
