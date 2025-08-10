
import { useCallback, useEffect, useState } from 'react';

declare var document: any;

const actionByKey = (key: string): string | null => {
    const keyActionMap: Record<string, string> = {
        KeyW: 'moveForward',
        KeyS: 'moveBackward',
        KeyA: 'moveLeft',
        KeyD: 'moveRight',
        Space: 'jump',
        Digit1: 'selectGrass',
        Digit2: 'selectDirt',
        Digit3: 'selectStone',
        Digit4: 'selectWood',
        Digit5: 'selectLog',
        Digit6: 'selectGlass',
        Digit7: 'selectLeaf',
        Digit8: 'selectSand',
    };
    return keyActionMap[key] || null;
}

export const useKeyboard = () => {
    const [actions, setActions] = useState<Record<string, boolean>>({
        moveForward: false,
        moveBackward: false,
        moveLeft: false,
        moveRight: false,
        jump: false,
        selectGrass: false,
        selectDirt: false,
        selectStone: false,
        selectWood: false,
        selectLog: false,
        selectGlass: false,
        selectLeaf: false,
        selectSand: false,
    });

    const handleKeyDown = useCallback((e: any) => {
        const action = actionByKey(e.code);
        if (action) {
            setActions((prev) => ({ ...prev, [action]: true }));
        }
    }, []);

    const handleKeyUp = useCallback((e: any) => {
        const action = actionByKey(e.code);
        if (action) {
            setActions((prev) => ({ ...prev, [action]: false }));
        }
    }, []);

    useEffect(() => {
        if (typeof document === 'undefined') return;
        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('keyup', handleKeyUp);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('keyup', handleKeyUp);
        };
    }, [handleKeyDown, handleKeyUp]);

    return actions;
};