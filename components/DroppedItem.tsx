
import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, extend, Object3DNode } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { useTexture, shaderMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../hooks/useGameStore';
import { textureUrls } from '../constants';
import type { BlockType } from '../types';
import type { RapierRigidBody, CollisionPayload } from '@react-three/rapier';

// Define the custom shader material for performance-optimized animation
const ItemMaterial = shaderMaterial(
  // Uniforms: values passed from JS to the shader
  {
    uTime: 0,
    uTexture: new THREE.Texture(),
    uOffset: 0,
  },
  // Vertex Shader: runs for each vertex, calculates final position
  `
    uniform float uTime;
    uniform float uOffset;
    varying vec2 vUv;

    void main() {
      vUv = uv;
      vec3 pos = position;

      // Bobbing animation on the Y-axis, offset by a random value
      pos.y += sin(uTime * 2.5 + uOffset) * 0.075;

      // Spinning animation around the Y-axis
      float angle = uTime * 1.2;
      mat2 rotation = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
      pos.xz = rotation * pos.xz;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  // Fragment Shader: runs for each pixel, calculates final color
  `
    uniform sampler2D uTexture;
    varying vec2 vUv;

    void main() {
      vec4 color = texture2D(uTexture, vUv);
      // Alpha test: discard transparent pixels to avoid rendering issues
      if (color.a < 0.1) discard;
      gl_FragColor = color;
    }
  `
);

// Add types to R3F namespace
declare module '@react-three/fiber' {
    interface ThreeElements {
      itemMaterial: Object3DNode<InstanceType<typeof ItemMaterial>, typeof ItemMaterial>
    }
}

// Extend R3F to use the custom material in JSX
extend({ ItemMaterial });

interface DroppedItemProps {
    id: string;
    position: [number, number, number];
    type: BlockType;
}

export const DroppedItem = ({ id, position, type }: DroppedItemProps) => {
    const collectDroppedCube = useGameStore(state => state.collectDroppedCube);
    const texture = useTexture(textureUrls[type]);
    
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;

    const bodyRef = useRef<RapierRigidBody>(null);
    const materialRef = useRef<any>(null);
    
    // Generate a random offset once to ensure items don't animate in perfect sync
    const randomOffset = useMemo(() => Math.random() * 10, []);

    useEffect(() => {
        const body = bodyRef.current;
        if (!body) return;

        // 1. Apply a small, random impulse on spawn.
        // This makes items "pop" out and prevents physics glitches from stacking.
        const impulseStrength = 0.15;
        body.applyImpulse(
            {
                x: (Math.random() - 0.5) * impulseStrength,
                y: Math.random() * impulseStrength,
                z: (Math.random() - 0.5) * impulseStrength,
            },
            true
        );

        // 2. After a delay, "freeze" the item by making its physics body static.
        // This is the key performance optimization. The item stops being simulated
        // by the physics engine, drastically reducing CPU load when many items exist.
        const timer = setTimeout(() => {
            if (bodyRef.current) {
                bodyRef.current.setBodyType(1, true); // 1 = Fixed
            }
        }, 6000 + Math.random() * 4000); // Settle after 6-10 seconds

        return () => clearTimeout(timer);
    }, []);

    // This single useFrame updates the time uniform for the GPU animation
    useFrame((state) => {
        if (materialRef.current) {
            materialRef.current.uTime = state.clock.getElapsedTime();
        }
    });

    const handleCollision = (payload: CollisionPayload) => {
        if (payload.other.rigidBodyObject?.name === 'player') {
            collectDroppedCube(id);
        }
    };

    return (
        <RigidBody
            ref={bodyRef}
            position={position}
            colliders={false}
            type="dynamic"
            canSleep={true}
            gravityScale={1.5} // Slightly higher gravity to feel weightier
            friction={0.8}
            restitution={0.1} // Less bouncy
            name="dropped_item"
        >
            <CuboidCollider args={[0.12, 0.12, 0.12]} mass={0.1} />
            <CuboidCollider
                args={[0.4, 0.4, 0.4]}
                sensor
                onIntersectionEnter={handleCollision}
            />
            <mesh>
                <planeGeometry args={[0.3, 0.3]} />
                <itemMaterial
                    ref={materialRef}
                    uTexture={texture}
                    uOffset={randomOffset}
                    side={THREE.DoubleSide}
                    transparent={true}
                />
            </mesh>
        </RigidBody>
    );
};
