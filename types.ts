





export type BlockType = 'grass' | 'dirt' | 'stone' | 'wood' | 'log' | 'glass' | 'leaf' | 'sand';

export type ToolType = 'hand' | 'pickaxe' | 'axe' | 'shovel' | 'sword' | 'hoe';

export interface Cube {
  key: string;
  pos: [number, number, number];
  type: BlockType;
}

export interface DroppedCube {
  id: string;
  pos: [number, number, number];
  type: BlockType;
}

export type WorldType = 'default' | 'floating_islands' | 'desert_oasis';