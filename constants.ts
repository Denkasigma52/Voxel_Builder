
import { TextureLoader, NearestFilter, Texture } from 'three';
import type { BlockType, ToolType } from './types';

// Texture URLs with a Minecraft-like aesthetic
const dirtTextureUrl = 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/block/dirt.png';
const grassSideTextureUrl = 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/block/grass_block_side.png';
const grassTopTextureUrl = 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/block/grass_block_top.png';
const stoneTextureUrl = 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/block/stone.png';
const woodTextureUrl = 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/block/oak_planks.png';
const logTopTextureUrl = 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/block/oak_log_top.png';
const logSideTextureUrl = 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/block/oak_log.png';
const glassTextureUrl = 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/block/glass.png';
const leafTextureUrl = 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/block/oak_leaves.png';
const sandTextureUrl = 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/block/sand.png';


export const loader = new TextureLoader();

const loadTexture = (url: string) => {
    const texture = loader.load(url);
    // Use NearestFilter for a crisp, pixelated look, preventing blurriness.
    texture.magFilter = NearestFilter;
    texture.minFilter = NearestFilter;
    return texture;
};

export const dirtTexture = loadTexture(dirtTextureUrl);
export const grassSideTexture = loadTexture(grassSideTextureUrl);
export const grassTopTexture = loadTexture(grassTopTextureUrl);
export const stoneTexture = loadTexture(stoneTextureUrl);
export const woodTexture = loadTexture(woodTextureUrl);
export const logTopTexture = loadTexture(logTopTextureUrl);
export const logSideTexture = loadTexture(logSideTextureUrl);
export const glassTexture = loadTexture(glassTextureUrl);
export const leafTexture = loadTexture(leafTextureUrl);
export const sandTexture = loadTexture(sandTextureUrl);


export const textures: Record<BlockType, { all?: any, top?: any, side?: any, bottom?: any }> = {
    dirt: { all: dirtTexture },
    grass: { top: grassTopTexture, side: grassSideTexture, bottom: dirtTexture },
    stone: { all: stoneTexture },
    wood: { all: woodTexture },
    log: { top: logTopTexture, side: logSideTexture, bottom: logTopTexture },
    glass: { all: glassTexture },
    leaf: { all: leafTexture },
    sand: { all: sandTexture }
};

export const textureUrls: Record<BlockType, string> = {
    dirt: dirtTextureUrl,
    grass: grassTopTextureUrl,
    stone: stoneTextureUrl,
    wood: woodTextureUrl,
    log: logSideTextureUrl, // Use the side texture for the icon as it's more representative
    glass: glassTextureUrl,
    leaf: leafTextureUrl,
    sand: sandTextureUrl,
};

export const blockTypes: BlockType[] = ['grass', 'dirt', 'stone', 'wood', 'log', 'glass', 'leaf', 'sand'];


// TOOLS
export const toolTypes: ToolType[] = ['hand', 'pickaxe', 'axe', 'shovel', 'sword', 'hoe'];

export const toolTextureUrls: Record<ToolType, string> = {
    hand: 'https://i.imgur.com/y3vRMAe.png',
    pickaxe: 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/item/diamond_pickaxe.png',
    axe: 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/item/diamond_axe.png',
    shovel: 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/item/diamond_shovel.png',
    sword: 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/item/diamond_sword.png',
    hoe: 'https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/item/diamond_hoe.png'
};

export const toolRecipes: Partial<Record<ToolType, Partial<Record<BlockType, number>>>> = {
    pickaxe: { stone: 3, wood: 2 },
    axe: { wood: 3, log: 2 },
    shovel: { stone: 1, wood: 2 },
    sword: { stone: 2, wood: 1 },
    hoe: { stone: 2, wood: 2 },
};


// GAME MECHANICS
export const CHUNK_SIZE = 16;

export const blockHardness: Record<BlockType, number> = {
    stone: 3000,
    dirt: 800,
    grass: 800,
    wood: 2500,
    log: 2500,
    leaf: 400,
    glass: 400,
    sand: 800,
};

export const toolEffectiveness: Partial<Record<ToolType, Partial<Record<BlockType, number>>>> = {
    pickaxe: { stone: 6 },
    axe: { wood: 6, log: 6 },
    shovel: { dirt: 6, grass: 6, sand: 6 },
};

// VISUALS
const loadCrackTexture = (stage: number): Texture => {
    return loadTexture(`https://cdn.jsdelivr.net/gh/InventivetalentDev/minecraft-assets@1.19.4/assets/minecraft/textures/block/destroy_stage_${stage}.png`);
};

export const crackTextures = Array.from({ length: 10 }, (_, i) => loadCrackTexture(i));