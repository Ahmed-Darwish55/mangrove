import React, { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  useGLTF,
  useAnimations,
  Html,
  useProgress,
} from "@react-three/drei";
import * as THREE from "three";

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div
        style={{
          padding: 12,
          background: "rgba(0,0,0,0.6)",
          color: "white",
          borderRadius: 8,
        }}
      >
        Loading {Math.round(progress)} %
      </div>
    </Html>
  );
}

function Model() {
  const { scene, animations } = useGLTF("/model.glb");
  const { actions } = useAnimations(animations, scene);
  const meshRef = useRef();

  // Play ALL animations in the model
  useEffect(() => {
    console.log("Model loaded, animations:", animations);
    console.log("Actions available:", actions);

    if (actions && Object.keys(actions).length > 0) {
      const animationNames = Object.keys(actions);
      console.log("Available animations:", animationNames);

      // Play ALL animations simultaneously
      animationNames.forEach((animationName, index) => {
        const action = actions[animationName];
        if (action) {
          action.reset();
          action.setLoop(THREE.LoopRepeat, Infinity);
          action.play();
          console.log(`Animation ${index + 1} started:`, animationName);
        }
      });

      console.log(`Total animations playing: ${animationNames.length}`);
    } else {
      console.log("No built-in animations found, will use manual rotation");
    }
  }, [actions, animations]);

  // Manual rotation animation as fallback (only if no built-in animations)
  useFrame((state, delta) => {
    if (meshRef.current && (!actions || Object.keys(actions).length === 0)) {
      // Only add manual rotation if no built-in animations are found
      meshRef.current.rotation.y += delta * 0.3; // Very slow rotation
    }
  });

  return (
    <primitive ref={meshRef} object={scene} scale={1} position={[0, 0, 0]} />
  );
}

export default function App() {
  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        background: "#0b1220",
        margin: 0,
        padding: 0,
        overflow: "hidden",
      }}
    >
      <Canvas camera={{ position: [0, 2, 6], fov: 50 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <React.Suspense fallback={<Loader />}>
          <Model />
        </React.Suspense>
        <OrbitControls />
      </Canvas>
    </div>
  );
}
