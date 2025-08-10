
import { create } from 'zustand';
import { createNoise2D, createNoise3D } from 'simplex-noise';
import type { Cube, BlockType, ToolType, WorldType, DroppedCube } from '../types';
import { generateTree } from '../utils/worldGeneration';
import { toolRecipes } from '../constants';

declare var window: any;

interface SavedState {
    cubes: Cube[];
    inventory: Partial<Record<BlockType, number>>;
    unlockedTools: ToolType[];
    activeTool: ToolType;
}

interface GameState {
  texture: BlockType;
  cubes: Map<string, Cube>;
  droppedCubes: DroppedCube[];
  inventory: Partial<Record<BlockType, number>>;
  unlockedTools: ToolType[];
  isInventoryOpen: boolean;
  isMenuOpen: boolean;
  activeTool: ToolType;
  breaking: { key: string; startTime: number } | null;
  breakingProgress: number;
  gameState: 'main_menu' | 'in_game';
  isGenerating: boolean;
  hasSavedGame: boolean;
  addCube: (x: number, y: number, z: number) => void;
  removeCube: (x: number, y: number, z: number) => void;
  collectDroppedCube: (id: string) => void;
  craftTool: (tool: ToolType) => void;
  setTexture: (texture: BlockType) => void;
  saveWorld: () => void;
  resetWorld: (worldType: WorldType) => void;
  toggleInventory: () => void;
  toggleMenu: () => void;
  setActiveTool: (tool: ToolType) => void;
  setBreaking: (key: string | null) => void;
  setBreakingProgress: (progress: number) => void;
  startGame: (loadFromSave: boolean, worldType?: WorldType) => void;
  returnToMainMenu: () => void;
}

const getSavedWorld = (): SavedState | null => {
    if (typeof window !== 'undefined' && window.localStorage) {
        const savedWorld = window.localStorage.getItem('voxel-world');
        if (savedWorld) {
            try {
                const data = JSON.parse(savedWorld);
                if (Array.isArray(data)) {
                    return {
                        cubes: data,
                        inventory: {},
                        unlockedTools: ['hand'],
                        activeTool: 'hand'
                    };
                }
                return {
                    cubes: data.cubes || [],
                    inventory: data.inventory || {},
                    unlockedTools: data.unlockedTools || ['hand'],
                    activeTool: data.activeTool || 'hand'
                };
            } catch (e) {
                console.error("Failed to parse saved world", e);
                return null;
            }
        }
    }
    return null;
};

const checkForSavedGame = (): boolean => {
    if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem('voxel-world') !== null;
    }
    return false;
};


const generateDefaultWorld = (world: Map<string, Cube>) => {
    const noise2D = createNoise2D();
    const worldSize = 60;
    const baseHeight = 10;
    const terrainScale = 80;
    const terrainAmplitude = 25;
    const mountainLevel = baseHeight + terrainAmplitude * 0.4;
    const treeDensity = 0.03;

    for (let x = -worldSize; x < worldSize; x++) {
        for (let z = -worldSize; z < worldSize; z++) {
            const noiseVal = noise2D(x / terrainScale, z / terrainScale);
            const height = Math.floor(noiseVal * terrainAmplitude) + baseHeight;

            for (let y = 0; y <= height; y++) {
                let type: BlockType = 'stone';
                if (y === height) {
                    if (y > mountainLevel) type = 'stone';
                    else if (y < baseHeight + 1) type = 'sand';
                    else type = 'grass';
                } else if (y >= height - 3) {
                    if (y < baseHeight + 1) type = 'sand';
                    else type = 'dirt';
                }
                const key = `${x},${y},${z}`;
                world.set(key, { key, pos: [x, y, z], type });
            }
        }
    }

    world.forEach((cube) => {
        if (cube.type === 'grass') {
            const [x, y, z] = cube.pos;
            const isFlatEnough = world.has(`${x+1},${y},${z}`) && world.has(`${x-1},${y},${z}`) && world.has(`${x},${y},${z+1}`) && world.has(`${x},${y},${z-1}`);
            if (Math.random() < treeDensity && isFlatEnough) {
                if (x * x + z * z < 36) return;
                const treeCubes = generateTree(x, y, z);
                treeCubes.forEach(treeCube => {
                    if (!world.has(treeCube.key) || world.get(treeCube.key)?.type === 'leaf') {
                         world.set(treeCube.key, treeCube);
                    }
                });
            }
        }
    });
};

const generateFloatingIslands = (world: Map<string, Cube>) => {
    const noise3D = createNoise3D();
    const worldSize = 50;
    const terrainScale = 40;
    const verticalScale = 30;
    const densityThreshold = 0.55;

    for (let x = -worldSize; x < worldSize; x++) {
        for (let z = -worldSize; z < worldSize; z++) {
            for (let y = 30; y < 80; y++) {
                const noiseVal = noise3D(x / terrainScale, y / verticalScale, z / terrainScale);
                if (noiseVal > densityThreshold) {
                    const key = `${x},${y},${z}`;
                    world.set(key, { key, pos: [x, y, z], type: 'stone' });
                }
            }
        }
    }

    world.forEach((cube) => {
        const [x, y, z] = cube.pos;
        if (!world.has(`${x},${y+1},${z}`)) {
            world.set(cube.key, { ...cube, type: 'grass' });
            if (world.has(`${x},${y-1},${z}`)) {
                const dirtKey = `${x},${y-1},${z}`;
                world.set(dirtKey, { key: dirtKey, pos: [x, y - 1, z], type: 'dirt' });
            }
            if (Math.random() < 0.02) {
                const treeCubes = generateTree(x, y, z);
                treeCubes.forEach(treeCube => {
                    if (!world.has(treeCube.key) || world.get(treeCube.key)?.type === 'leaf') {
                         world.set(treeCube.key, treeCube);
                    }
                });
            }
        }
    });
    
    // Ensure a starting platform at the center for the player
    const startY = 45;
    for (let x = -2; x <= 2; x++) {
        for (let z = -2; z <= 2; z++) {
            world.set(`${x},${startY},${z}`, { key: `${x},${startY},${z}`, pos: [x, startY, z], type: 'grass' });
            world.set(`${x},${startY-1},${z}`, { key: `${x},${startY-1},${z}`, pos: [x, startY-1, z], type: 'dirt' });
        }
    }
};

const generateDesertOasis = (world: Map<string, Cube>) => {
    const noise2D = createNoise2D();
    const worldSize = 60;
    const baseHeight = 15;
    const terrainScale = 100;
    const terrainAmplitude = 10;
    const oasisRadius = 18;
    const waterRadius = 12;

    const surfaceMap = new Map<string, number>();

    for (let x = -worldSize; x < worldSize; x++) {
        for (let z = -worldSize; z < worldSize; z++) {
            const noiseVal = noise2D(x / terrainScale, z / terrainScale);
            const height = Math.floor(noiseVal * terrainAmplitude) + baseHeight;
            surfaceMap.set(`${x},${z}`, height);
            for (let y = 0; y <= height; y++) {
                const distFromCenter = Math.sqrt(x*x + z*z);
                let type: BlockType = 'sand';
                if (y === height) {
                    if (distFromCenter <= waterRadius) type = 'sand'; // Will be replaced
                    else if (distFromCenter <= oasisRadius) type = 'grass';
                }
                const key = `${x},${y},${z}`;
                world.set(key, { key, pos: [x, y, z], type });
            }
             if (Math.sqrt(x*x + z*z) <= waterRadius) {
                 const waterHeight = baseHeight - 2;
                  for (let y = waterHeight; y < baseHeight; y++) {
                     world.set(`${x},${y},${z}`, { key: `${x},${y},${z}`, pos: [x, y, z], type: 'glass' });
                  }
                 for (let y = baseHeight; y <= height; y++) {
                     world.delete(`${x},${y},${z}`);
                 }
             }
        }
    }

    surfaceMap.forEach((y, key) => {
        const [x, z] = key.split(',').map(Number);
        const worldKey = `${x},${y},${z}`;
        const surfaceBlock = world.get(worldKey);
        const distFromCenter = Math.sqrt(x*x + z*z);
        if (surfaceBlock?.type === 'sand' && distFromCenter > oasisRadius + 5) {
            if (Math.random() < 0.003) {
                const height = 2 + Math.floor(Math.random() * 2);
                for (let i = 1; i <= height; i++) {
                    const cactusKey = `${x},${y + i},${z}`;
                    if (!world.has(cactusKey)) {
                         world.set(cactusKey, { key: cactusKey, pos: [x, y + i, z], type: 'log' });
                    }
                }
            }
        }
    });
};

const getInitialCubes = (worldType: WorldType = 'default'): Map<string, Cube> => {
    const world = new Map<string, Cube>();
    switch(worldType) {
        case 'floating_islands':
            generateFloatingIslands(world);
            break;
        case 'desert_oasis':
            generateDesertOasis(world);
            break;
        case 'default':
        default:
            generateDefaultWorld(world);
            break;
    }
    return world;
};

const arrayToCubeMap = (cubes: Cube[]): Map<string, Cube> => {
    const map = new Map<string, Cube>();
    for (const cube of cubes) {
        map.set(cube.key, cube);
    }
    return map;
};

export const useGameStore = create<GameState>((set, get) => ({
  texture: 'grass',
  cubes: new Map(),
  droppedCubes: [],
  inventory: {},
  unlockedTools: ['hand'],
  isInventoryOpen: false,
  isMenuOpen: false,
  activeTool: 'hand',
  breaking: null,
  breakingProgress: 0,
  gameState: 'main_menu',
  isGenerating: false,
  hasSavedGame: checkForSavedGame(),
  addCube: (x, y, z) => {
    const { texture } = get();
    const key = `${x},${y},${z}`;
    
    set(state => {
        const newCubes = new Map(state.cubes);
        if (newCubes.has(key)) return {};
        newCubes.set(key, { key, pos: [x, y, z], type: texture });
        return { cubes: newCubes };
    });
  },
  removeCube: (x, y, z) => {
    const key = `${x},${y},${z}`;
    const cubeToRemove = get().cubes.get(key);
    if (!cubeToRemove) return;

    if (get().breaking?.key === key) {
        set({ breaking: null, breakingProgress: 0 });
    }
    
    const newDroppedCube: DroppedCube = {
        id: `${key}-${Date.now()}`,
        pos: [x, y, z],
        type: cubeToRemove.type,
    };

    set(state => {
        const newCubes = new Map(state.cubes);
        newCubes.delete(key);
        return {
            cubes: newCubes,
            droppedCubes: [...state.droppedCubes, newDroppedCube],
        };
    });
  },
  collectDroppedCube: (id) => {
    set(state => {
        const itemToCollect = state.droppedCubes.find(item => item.id === id);
        if (!itemToCollect) return {};

        const newInventory = { ...state.inventory };
        const currentAmount = newInventory[itemToCollect.type] || 0;
        newInventory[itemToCollect.type] = currentAmount + 1;

        return {
            inventory: newInventory,
            droppedCubes: state.droppedCubes.filter(item => item.id !== id),
        };
    });
  },
  craftTool: (tool) => {
    const { inventory, unlockedTools } = get();
    if (unlockedTools.includes(tool)) return;

    const recipe = toolRecipes[tool];
    if (!recipe) return;

    const canCraft = Object.entries(recipe).every(([resource, amount]) => {
        return (inventory[resource as BlockType] || 0) >= (amount || 0);
    });

    if (canCraft) {
        const newInventory = { ...inventory };
        Object.entries(recipe).forEach(([resource, amount]) => {
            newInventory[resource as BlockType] = (newInventory[resource as BlockType] || 0) - (amount || 0);
        });

        set({
            inventory: newInventory,
            unlockedTools: [...unlockedTools, tool]
        });
    } else {
        if (typeof window !== 'undefined') {
            window.alert('Not enough resources!');
        }
    }
  },
  setTexture: (texture) => {
    set({ texture });
  },
  saveWorld: () => {
    if (typeof window !== 'undefined' && window.localStorage) {
        const { cubes, inventory, unlockedTools, activeTool } = get();
        const worldState = { cubes: Array.from(cubes.values()), inventory, unlockedTools, activeTool };
        window.localStorage.setItem('voxel-world', JSON.stringify(worldState));
        set({ hasSavedGame: true });
    }
  },
  resetWorld: (worldType: WorldType) => {
    set({ isGenerating: true, isMenuOpen: false });
     setTimeout(() => {
        set({ 
            cubes: getInitialCubes(worldType), 
            droppedCubes: [],
            inventory: {},
            unlockedTools: ['hand'],
            activeTool: 'hand',
            isGenerating: false,
        });
     }, 50)
  },
  toggleInventory: () => {
      set(state => ({ isInventoryOpen: !state.isInventoryOpen }));
  },
  toggleMenu: () => {
      set(state => ({ isMenuOpen: !state.isMenuOpen }));
  },
  setActiveTool: (tool) => set({ activeTool: tool }),
  setBreaking: (key) => {
    set({
        breaking: key ? { key, startTime: Date.now() } : null,
        breakingProgress: 0
    });
  },
  setBreakingProgress: (progress) => set({ breakingProgress: progress }),
  startGame: (loadFromSave, worldType = 'default') => {
    set({
        gameState: 'in_game',
        isGenerating: true,
        cubes: new Map(),
        droppedCubes: [],
        inventory: {},
        unlockedTools: ['hand'],
        activeTool: 'hand'
    });
    
    setTimeout(() => {
        let initialState: SavedState;
        if (loadFromSave) {
            initialState = getSavedWorld() || { cubes: [], inventory: {}, unlockedTools: ['hand'], activeTool: 'hand' };
        } else {
            initialState = { cubes: Array.from(getInitialCubes(worldType).values()), inventory: {}, unlockedTools: ['hand'], activeTool: 'hand' };
        }
        
        set({
            cubes: arrayToCubeMap(initialState.cubes),
            inventory: initialState.inventory,
            unlockedTools: initialState.unlockedTools,
            activeTool: initialState.activeTool,
            isGenerating: false,
        });
    }, 50);
  },
  returnToMainMenu: () => {
    set({
        gameState: 'main_menu',
        cubes: new Map(),
        droppedCubes: [],
        isMenuOpen: false,
        isInventoryOpen: false,
        hasSavedGame: checkForSavedGame(),
        inventory: {},
        unlockedTools: ['hand'],
        activeTool: 'hand'
    });
  },
}));