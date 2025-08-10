
import React from 'react';
import { RigidBody } from '@react-three/rapier';
import { RepeatWrapping } from 'three';
import { grassTopTexture } from '../constants';

export const Ground = () => {
  grassTopTexture.wrapS = RepeatWrapping;
  grassTopTexture.wrapT = RepeatWrapping;
  grassTopTexture.repeat.set(200, 200);

  return (
    <RigidBody type="fixed" colliders="cuboid" name="ground">
      <mesh receiveShadow position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial map={grassTopTexture} />
      </mesh>
    </RigidBody>
  );
};
