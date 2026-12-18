"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useGeometryStore } from "@/bento/stores/geometry-store";
import { useViewportStore } from "@/bento/stores/viewport-store";

export function TrayMesh() {
  const meshData = useGeometryStore((s) => s.meshData);
  const showWireframe = useViewportStore((s) => s.showWireframe);
  const meshRef = useRef<THREE.Mesh>(null);

  const geometry = useMemo(() => new THREE.BufferGeometry(), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    if (!meshData) return;

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(meshData.positions, 3)
    );
    geometry.setAttribute(
      "normal",
      new THREE.BufferAttribute(meshData.normals, 3)
    );
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  }, [geometry, meshData]);

  if (!meshData) return null;

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color="#3674d9"
        roughness={0.72}
        metalness={0}
        wireframe={showWireframe}
      />
    </mesh>
  );
}
