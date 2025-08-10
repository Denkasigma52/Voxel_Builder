import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import * as THREE from 'three';

export const Lighting = () => {
  const ambientRef = useRef<THREE.AmbientLight>(null!);
  const sunRef = useRef<THREE.DirectionalLight>(null!);
  const skyRef = useRef<any>(null!); // Sky has no exported ref type from drei

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const cycleSpeed = 0.05; // Adjust to make the day longer or shorter
    const angle = (time * cycleSpeed) % (2 * Math.PI);

    // Calculate sun position in a circular path
    const sunX = Math.cos(angle) * 100;
    const sunY = Math.sin(angle) * 100;

    const sunPosition = new THREE.Vector3(sunX, sunY, 50);

    // Update the light and skybox
    if (sunRef.current) {
      sunRef.current.position.copy(sunPosition);
    }
    if (skyRef.current) {
      skyRef.current.material.uniforms.sunPosition.value.copy(sunPosition);
    }

    // A factor from 0 (night) to 1 (day peak) based on sun's height
    const sunHeightFactor = (Math.sin(angle) + 1) / 2;

    if (ambientRef.current && sunRef.current) {
      // Animate ambient light intensity for softer transitions
      ambientRef.current.intensity = THREE.MathUtils.lerp(0.1, 0.7, sunHeightFactor);

      // Animate directional light intensity. It turns off when below the horizon.
      sunRef.current.intensity = sunY > 0 ? THREE.MathUtils.lerp(0, 1.5, sunHeightFactor) : 0;

      // Add warm colors for sunrise/sunset
      const isSunriseSunset = sunY > -10 && sunY < 20;
      if (isSunriseSunset) {
        sunRef.current.color.set(0xffa500); // Orange
      } else if (sunY >= 20) {
        sunRef.current.color.set(0xffffff); // White
      }
    }
  });

  return (
    <>
      <Sky ref={skyRef} distance={450000} sunPosition={[100, 20, 100]} />
      <ambientLight ref={ambientRef} intensity={1.0} />
      <directionalLight
        ref={sunRef}
        castShadow
        position={[100, 100, 50]}
        intensity={1.5}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
    </>
  );
};
