
import React, { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import { RigidBody, CapsuleCollider } from '@react-three/rapier';
import { Vector3 } from 'three';
import { useKeyboard } from '../hooks/useKeyboard';
import { useGameStore } from '../hooks/useGameStore';
import { blockTypes } from '../constants';
import type { RapierRigidBody } from '@react-three/rapier';

const PLAYER_SPEED = 5;
const JUMP_FORCE = 4;

export const Player = () => {
    const { camera } = useThree();
    const { moveForward, moveBackward, moveLeft, moveRight, jump, ...selectActions } = useKeyboard();
    const setTexture = useGameStore(state => state.setTexture);
    const isInventoryOpen = useGameStore(state => state.isInventoryOpen);
    const isMenuOpen = useGameStore(state => state.isMenuOpen);
    const bodyRef = useRef<RapierRigidBody>(null);
    const cubesMap = useGameStore(state => state.cubes);
    const posSetRef = useRef(false);

    const isPaused = isInventoryOpen || isMenuOpen;

    // This effect runs when cubes are loaded, and sets initial position once.
    useEffect(() => {
        if (bodyRef.current && cubesMap.size > 0 && !posSetRef.current) {
            const cubes = Array.from(cubesMap.values());
            const centerCubes = cubes.filter(c => c.pos[0] >= -2 && c.pos[0] <= 2 && c.pos[2] >= -2 && c.pos[2] <= 2);
            const surfaceY = centerCubes.length > 0
                ? centerCubes.reduce((max, c) => Math.max(max, c.pos[1]), 0)
                : 25; // Fallback height if no ground at center
            
            const spawnY = surfaceY + 2;
            const spawnX = 0;
            const spawnZ = 5;

            bodyRef.current.setTranslation({ x: spawnX, y: spawnY, z: spawnZ }, true);
            camera.position.set(spawnX, spawnY + 0.7, spawnZ);
            posSetRef.current = true;
        }
    }, [cubesMap.size, camera]);

    useEffect(() => {
        const actionToType = [
            'selectGrass', 'selectDirt', 'selectStone',
            'selectWood', 'selectLog', 'selectGlass', 'selectLeaf', 'selectSand'
        ];
        
        for (let i = 0; i < actionToType.length; i++) {
            if (selectActions[actionToType[i] as keyof typeof selectActions]) {
                setTexture(blockTypes[i]);
            }
        }
    }, [selectActions, setTexture]);


    useFrame((state) => {
        if (!bodyRef.current) return;

        // If paused, stop all movement and exit frame loop.
        if (isPaused) {
            const velocity = bodyRef.current.linvel();
            bodyRef.current.setLinvel({ x: 0, y: velocity.y, z: 0 }, true);
            return;
        }

        // Update camera position to follow the player (first-person view)
        const playerPosition = bodyRef.current.translation();
        camera.position.set(playerPosition.x, playerPosition.y + 0.7, playerPosition.z);
        
        const velocity = bodyRef.current.linvel();
        const frontVector = new Vector3(0, 0, (moveBackward ? 1 : 0) - (moveForward ? 1 : 0));
        const sideVector = new Vector3((moveLeft ? 1 : 0) - (moveRight ? 1 : 0), 0, 0);

        const direction = new Vector3()
            .subVectors(frontVector, sideVector)
            .normalize()
            .multiplyScalar(PLAYER_SPEED)
            .applyEuler(camera.rotation);

        bodyRef.current.setLinvel({ x: direction.x, y: velocity.y, z: direction.z }, true);

        // Handle jumping by checking if the player is on the ground (approx.)
        if (jump && Math.abs(velocity.y) < 0.05) {
            bodyRef.current.setLinvel({ x: velocity.x, y: JUMP_FORCE, z: velocity.z }, true);
        }
    });

    return (
        <>
            <PointerLockControls />
            <RigidBody 
                ref={bodyRef} 
                colliders={false} 
                mass={1} 
                type="dynamic" 
                enabledRotations={[false, false, false]}
                name="player"
            >
                <CapsuleCollider args={[0.75, 0.5]} />
            </RigidBody>
        </>
    );
};