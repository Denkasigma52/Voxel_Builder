
import React, { useState } from 'react';
import { useGameStore } from '../hooks/useGameStore';
import { textureUrls, blockTypes, toolRecipes, toolTextureUrls } from '../constants';
import type { BlockType, ToolType } from '../types';

const CraftingPanel = () => {
    const inventory = useGameStore(state => state.inventory);
    const unlockedTools = useGameStore(state => state.unlockedTools);
    const craftTool = useGameStore(state => state.craftTool);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[400px] overflow-y-auto p-1">
            {/* Craftable Tools List */}
            <div className="space-y-4">
                {Object.entries(toolRecipes).map(([tool, recipe]) => {
                    const currentTool = tool as ToolType;
                    const isUnlocked = unlockedTools.includes(currentTool);
                    const canCraft = recipe && Object.entries(recipe).every(
                        ([res, amount]) => (inventory[res as BlockType] || 0) >= (amount || 0)
                    );

                    return (
                        <div key={tool} className={`p-3 rounded-lg border ${isUnlocked ? 'bg-green-800/40 border-green-600' : 'bg-zinc-700/60 border-zinc-600'}`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-contain bg-no-repeat bg-center p-1 bg-zinc-800 rounded-md" style={{ backgroundImage: `url(${toolTextureUrls[currentTool]})` }} />
                                    <span className="text-lg capitalize font-bold">{tool}</span>
                                </div>
                                <button
                                    onClick={() => craftTool(currentTool)}
                                    disabled={isUnlocked || !canCraft}
                                    className="bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 disabled:opacity-70 disabled:cursor-not-allowed px-4 py-2 text-sm font-semibold rounded-md transition-colors"
                                >
                                    {isUnlocked ? 'Crafted' : 'Craft'}
                                </button>
                            </div>
                            {recipe && (
                                <div className="text-xs text-zinc-300 mt-2 pl-1 space-y-1">
                                    <p className="font-semibold text-zinc-400">Requires:</p>
                                    {Object.entries(recipe).map(([res, amount]) => {
                                        const have = inventory[res as BlockType] || 0;
                                        const hasEnough = have >= (amount || 0);
                                        return (
                                            <div key={res} className={`flex justify-between items-center text-sm ${hasEnough ? 'text-zinc-300' : 'text-red-400'}`}>
                                                <span>{`${amount} x ${res}`}</span>
                                                <span className="font-mono">({have}/{amount})</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Player's Resource Inventory */}
            <div className="bg-zinc-900/50 p-4 rounded-md self-start">
                <h3 className="text-xl font-bold mb-3 border-b border-zinc-700 pb-2">Your Resources</h3>
                <div className="space-y-2 max-h-[320px] overflow-y-auto">
                    {Object.entries(inventory).sort(([typeA], [typeB]) => typeA.localeCompare(typeB)).map(([type, count]) => {
                        if (count === 0) return null;
                        return (
                            <div key={type} className="flex items-center gap-3 bg-zinc-800/50 p-2 rounded-md">
                                <div className="w-8 h-8 bg-cover flex-shrink-0" style={{ backgroundImage: `url(${textureUrls[type as BlockType]})`, imageRendering: 'pixelated' }} />
                                <span className="capitalize font-semibold flex-grow">{type}</span>
                                <span className="font-bold text-lg">{count}</span>
                            </div>
                        )
                    })}
                     {Object.keys(inventory).length === 0 && (
                        <p className="text-zinc-400 text-center py-4">You have no resources. Break blocks to collect them!</p>
                     )}
                </div>
            </div>
        </div>
    );
};

const BlockPalette = () => {
    const setTexture = useGameStore(state => state.setTexture);
    const toggleInventory = useGameStore(state => state.toggleInventory);
    const activeTexture = useGameStore(state => state.texture);

    const handleBlockSelect = (type: BlockType) => {
        setTexture(type);
        toggleInventory(); // Close inventory on selection
    };

    return (
        <div className="grid grid-cols-5 sm:grid-cols-7 gap-4 bg-zinc-900/50 p-4 rounded-md h-[400px] overflow-y-auto">
            {blockTypes.map(type => {
                const isActive = type === activeTexture;
                return (
                    <button
                        key={type}
                        onClick={() => handleBlockSelect(type)}
                        className={`w-full aspect-square border-4 ${isActive ? 'border-white' : 'border-gray-500'} hover:border-white transition-all duration-200 relative group flex items-center justify-center bg-zinc-700`}
                        style={{
                            backgroundImage: `url(${textureUrls[type]})`,
                            backgroundSize: 'cover',
                            imageRendering: 'pixelated',
                        }}
                    >
                        <div className="absolute bottom-0 w-full bg-black/50 text-center text-xs p-1 capitalize opacity-0 group-hover:opacity-100 transition-opacity">
                            {type}
                        </div>
                    </button>
                )
            })}
        </div>
    );
};

export const Inventory = () => {
    const toggleInventory = useGameStore(state => state.toggleInventory);
    const [activeTab, setActiveTab] = useState('blocks');

    return (
        <div className="absolute inset-0 bg-black/70 z-30 flex items-center justify-center" onClick={toggleInventory}>
            <div className="bg-zinc-800 p-6 rounded-lg shadow-xl w-full max-w-4xl text-white" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4 border-b border-zinc-700 pb-2">
                    <div className="flex items-center gap-6">
                        <button onClick={() => setActiveTab('blocks')} className={`text-2xl font-bold transition-colors ${activeTab === 'blocks' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'}`}>Blocks</button>
                        <button onClick={() => setActiveTab('crafting')} className={`text-2xl font-bold transition-colors ${activeTab === 'crafting' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'}`}>Crafting</button>
                    </div>
                    <button onClick={toggleInventory} className="text-zinc-400 hover:text-white text-3xl font-bold">&times;</button>
                </div>
                {activeTab === 'blocks' ? <BlockPalette /> : <CraftingPanel />}
            </div>
        </div>
    );
};
