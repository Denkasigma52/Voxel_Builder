
import React from 'react';
import { useGameStore } from '../hooks/useGameStore';
import { DroppedItem } from './DroppedItem';

export const DroppedItems = () => {
    const droppedCubes = useGameStore(state => state.droppedCubes);

    return (
        <>
            {droppedCubes.map(({ id, pos, type }) => (
                <DroppedItem 
                    key={id}
                    id={id}
                    position={pos}
                    type={type}
                />
            ))}
        </>
    );
};
