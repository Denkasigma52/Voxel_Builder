
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../hooks/useGameStore';
import { blockHardness, toolEffectiveness } from '../constants';

export const GameLogic = () => {
    const breaking = useGameStore(state => state.breaking);
    const setBreaking = useGameStore(state => state.setBreaking);
    const removeCube = useGameStore(state => state.removeCube);
    const setBreakingProgress = useGameStore(state => state.setBreakingProgress);
    const activeTool = useGameStore(state => state.activeTool);
    const cubes = useGameStore(state => state.cubes);

    useFrame(() => {
        if (!breaking) {
            return;
        }

        const cube = cubes.get(breaking.key);
        if (!cube) {
            setBreaking(null);
            return;
        }

        const hardness = blockHardness[cube.type];
        const effectiveness = toolEffectiveness[activeTool]?.[cube.type] ?? 1;
        const requiredTime = hardness / effectiveness;

        const elapsedTime = Date.now() - breaking.startTime;
        const progress = elapsedTime / requiredTime;

        setBreakingProgress(progress);

        if (progress >= 1) {
            const [x, y, z] = cube.pos;
            removeCube(x, y, z);
        }
    });

    return null; // This component does not render anything
};
