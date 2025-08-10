
import React, { useState, Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Player } from './components/Player';
import { Lighting } from './components/Lighting';
import { Inventory } from './components/Inventory';
import { useGameStore } from './hooks/useGameStore';
import { textureUrls, blockTypes } from './constants';
import type { BlockType, WorldType } from './types';
import { GameLogic } from './components/GameLogic';
import { ToolSelector } from './components/ToolSelector';
import { HeldTool } from './components/HeldTool';
import { DroppedItems } from './components/DroppedItems';
import { World } from './components/World';
import { BreakingCube } from './components/BreakingCube';

declare var window: any;
declare var document: any;

const TextureSelector = () => {
    const activeTexture = useGameStore(state => state.texture);
    const setTexture = useGameStore(state => state.setTexture);

    return (
        <div className="flex space-x-2 bg-black/50 p-2 rounded-lg">
            {blockTypes.map((type, index) => {
                const imageUrl = textureUrls[type];
                const isActive = type === activeTexture;

                return (
                    <button
                        key={type}
                        onClick={() => setTexture(type)}
                        className={`w-16 h-16 border-4 ${isActive ? 'border-white' : 'border-gray-500'} transition-all duration-200 hover:scale-110 relative group`}
                        style={{
                            backgroundImage: `url(${imageUrl})`,
                            backgroundSize: 'cover',
                            imageRendering: 'pixelated',
                        }}
                        aria-label={`Select ${type} block`}
                    >
                        <span className="absolute top-0 right-1 text-white font-bold text-sm bg-black/50 px-1 rounded-sm">{index + 1}</span>
                    </button>
                );
            })}
        </div>
    );
};

const PauseMenu = () => {
    const saveWorld = useGameStore(state => state.saveWorld);
    const resetWorld = useGameStore(state => state.resetWorld);
    const toggleMenu = useGameStore(state => state.toggleMenu);
    const returnToMainMenu = useGameStore(state => state.returnToMainMenu);

    const handleSave = () => {
        saveWorld();
        if (typeof window !== 'undefined') {
            window.alert('World Saved!');
        }
    };

    const handleReset = (worldType: WorldType) => {
        const worldName = worldType.replace('_', ' ');
        if (typeof window !== 'undefined' && window.confirm(`Are you sure you want to generate a new "${worldName}" world? This will replace your current world and cannot be undone.`)) {
            resetWorld(worldType);
        }
    };

    const handleReturnToMenu = () => {
        if (typeof window !== 'undefined' && window.confirm(`Are you sure you want to exit? Any unsaved progress will be lost.`)) {
            returnToMainMenu();
        }
    };
    
    return (
        <div className="absolute inset-0 bg-black/70 z-30 flex flex-col items-center justify-center text-white space-y-4 p-4">
            <div className="bg-zinc-800 p-8 rounded-lg shadow-xl text-center w-full max-w-sm">
                <h2 className="text-3xl font-bold mb-6">Game Menu</h2>
                <div className="space-y-4">
                    <button onClick={handleSave} className="w-full bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-md transition-colors">Save World</button>
                    <button onClick={toggleMenu} className="w-full bg-gray-600 hover:bg-gray-500 px-6 py-3 rounded-md transition-colors">Resume</button>
                    <button onClick={handleReturnToMenu} className="w-full bg-red-700 hover:bg-red-600 px-6 py-3 rounded-md transition-colors">Exit to Main Menu</button>
                </div>

                <div className="mt-6 pt-6 border-t border-zinc-700">
                    <h3 className="text-xl font-semibold mb-3 text-center">Generate New World</h3>
                    <p className="text-sm text-zinc-400 mb-4">Warning: This will replace your current world.</p>
                    <div className="space-y-3">
                        <button onClick={() => handleReset('default')} className="w-full bg-green-700 hover:bg-green-600 px-4 py-2 rounded-md transition-colors capitalize">Default</button>
                        <button onClick={() => handleReset('floating_islands')} className="w-full bg-sky-700 hover:bg-sky-600 px-4 py-2 rounded-md transition-colors capitalize">Floating Islands</button>
                        <button onClick={() => handleReset('desert_oasis')} className="w-full bg-amber-700 hover:bg-amber-600 px-4 py-2 rounded-md transition-colors capitalize">Desert Oasis</button>
                    </div>
                </div>

                <div className="mt-8 text-left bg-zinc-900 p-4 rounded-md">
                    <h3 className="text-xl font-semibold mb-2">Controls</h3>
                    <p><span className="font-bold w-24 inline-block">WASD:</span> Move</p>
                    <p><span className="font-bold w-24 inline-block">Space:</span> Jump</p>
                    <p><span className="font-bold w-24 inline-block">E:</span> Inventory</p>
                    <p><span className="font-bold w-24 inline-block">Esc:</span> Menu</p>
                    <p><span className="font-bold w-24 inline-block">Mouse:</span> Look</p>
                    <p><span className="font-bold w-24 inline-block">Left Click:</span> Destroy Block</p>
                    <p><span className="font-bold w-24 inline-block">Right Click:</span> Place Block</p>
                    <p><span className="font-bold w-24 inline-block">1-8:</span> Select Block</p>
                </div>
            </div>
        </div>
    );
};

const MainMenu = () => {
    const startGame = useGameStore(state => state.startGame);
    const hasSavedGame = useGameStore(state => state.hasSavedGame);
    const [showNewGameOptions, setShowNewGameOptions] = useState(false);

    const handleNewGameClick = (worldType: WorldType) => {
        startGame(false, worldType);
    }

    return (
        <div className="absolute inset-0 bg-zinc-900 flex flex-col items-center justify-center text-white p-4">
            <div className="text-center">
                <h1 className="text-6xl font-bold mb-4" style={{ fontFamily: `'Lucida Console', 'Courier New', monospace` }}>Voxel Builder</h1>
                <p className="text-zinc-400 mb-12">Build your world, one block at a time.</p>
            </div>

            <div className="bg-zinc-800 p-8 rounded-lg shadow-xl w-full max-w-sm flex flex-col space-y-4">
                <button 
                    onClick={() => startGame(true)}
                    disabled={!hasSavedGame}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-md transition-colors text-xl font-semibold"
                >
                    Continue
                </button>

                {!showNewGameOptions && (
                    <button onClick={() => setShowNewGameOptions(true)} className="w-full bg-green-700 hover:bg-green-600 px-6 py-3 rounded-md transition-colors text-xl font-semibold">
                        New Game
                    </button>
                )}

                {showNewGameOptions && (
                    <div className="bg-zinc-700 p-4 rounded-md flex flex-col space-y-3">
                        <h3 className="text-lg font-semibold text-center mb-2">Select World Type</h3>
                        <button onClick={() => handleNewGameClick('default')} className="w-full bg-green-700 hover:bg-green-600 px-4 py-2 rounded-md transition-colors capitalize">Default</button>
                        <button onClick={() => handleNewGameClick('floating_islands')} className="w-full bg-sky-700 hover:bg-sky-600 px-4 py-2 rounded-md transition-colors capitalize">Floating Islands</button>
                        <button onClick={() => handleNewGameClick('desert_oasis')} className="w-full bg-amber-700 hover:bg-amber-600 px-4 py-2 rounded-md transition-colors capitalize">Desert Oasis</button>
                        <button onClick={() => setShowNewGameOptions(false)} className="w-full bg-gray-600 hover:bg-gray-500 px-4 py-2 rounded-md transition-colors mt-2">Back</button>
                    </div>
                )}
            </div>
        </div>
    )
};

const Game = () => {
  const isInventoryOpen = useGameStore(state => state.isInventoryOpen);
  const toggleInventory = useGameStore(state => state.toggleInventory);
  const isMenuOpen = useGameStore(state => state.isMenuOpen);
  const toggleMenu = useGameStore(state => state.toggleMenu);

  const isPaused = isInventoryOpen || isMenuOpen;

  useEffect(() => {
    const handleKeyDown = (e: any) => {
      if (e.key === 'Escape') {
        if (isInventoryOpen) {
            toggleInventory();
        } else {
            toggleMenu();
        }
      }
      if (e.key.toLowerCase() === 'e') {
        if (!isMenuOpen) {
            toggleInventory();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [toggleInventory, isMenuOpen, toggleMenu, isInventoryOpen]);

  // Handle pointer lock when game is paused/resumed
  useEffect(() => {
    if (isPaused && document.pointerLockElement) {
        document.exitPointerLock();
    }
  }, [isPaused]);

  return (
    <div className="h-screen w-screen" style={{ cursor: isPaused ? 'auto' : 'none' }}>
      {!isPaused && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white text-4xl pointer-events-none z-10" aria-hidden="true">
            +
        </div>
      )}
      <Canvas shadows onContextMenu={(e) => e.preventDefault()}>
        <Suspense fallback={null}>
          <Lighting />
          <Physics gravity={[0, -9.8, 0]}>
            <Player />
            <World />
            <DroppedItems />
            <GameLogic />
            <BreakingCube />
          </Physics>
          <HeldTool />
        </Suspense>
      </Canvas>

      {!isPaused && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center space-x-4 z-20">
            <ToolSelector />
            <div className="w-px h-16 bg-gray-500"></div>
            <TextureSelector />
        </div>
      )}

      {isInventoryOpen && <Inventory />}
      {isMenuOpen && <PauseMenu />}
      {!isPaused && (
        <button onClick={toggleMenu} className="absolute top-4 left-4 z-20 bg-zinc-800/50 text-white px-3 py-1 rounded-md hover:bg-zinc-700/70 transition-colors text-sm">
            Menu (Esc)
        </button>
      )}
    </div>
  );
};


export default function App() {
  const gameState = useGameStore(state => state.gameState);
  const isGenerating = useGameStore(state => state.isGenerating);

  if (gameState === 'in_game' && isGenerating) {
      return (
          <>
              <Canvas>
                  <Suspense fallback={null}>
                    <Lighting />
                  </Suspense>
              </Canvas>
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white">
                  <div className="text-center">
                      <h2 className="text-4xl font-bold animate-pulse">Generating World...</h2>
                  </div>
              </div>
          </>
      );
  }

  switch (gameState) {
      case 'main_menu':
          return <MainMenu />;
      case 'in_game':
          return <Game />;
      default:
          return <MainMenu />;
  }
}
