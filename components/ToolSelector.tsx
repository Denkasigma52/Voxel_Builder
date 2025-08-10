
import React from 'react';
import { useGameStore } from '../hooks/useGameStore';
import { toolTextureUrls } from '../constants';
import type { ToolType } from '../types';

export const ToolSelector = () => {
    const activeTool = useGameStore(state => state.activeTool);
    const setActiveTool = useGameStore(state => state.setActiveTool);
    const unlockedTools = useGameStore(state => state.unlockedTools);

    return (
        <div className="flex space-x-2 bg-black/50 p-2 rounded-lg">
            {unlockedTools.map(type => {
                const imageUrl = toolTextureUrls[type];
                const isActive = type === activeTool;

                return (
                    <button
                        key={type}
                        onClick={() => setActiveTool(type)}
                        className={`w-16 h-16 border-4 ${isActive ? 'border-white' : 'border-gray-500'} transition-all duration-200 hover:scale-110 flex items-center justify-center bg-zinc-700 rounded-md`}
                        style={{ imageRendering: 'pixelated' }}
                    >
                        <div className="w-10 h-10 bg-contain bg-no-repeat bg-center" style={{ backgroundImage: `url(${imageUrl})` }}></div>
                    </button>
                );
            })}
        </div>
    );
};
