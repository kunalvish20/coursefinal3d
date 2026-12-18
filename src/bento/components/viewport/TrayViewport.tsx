"use client";

import React, { useEffect, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { GizmoHelper, GizmoViewport, Grid, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import {
  Crosshair,
  Grid3x3,
  Loader2,
  Maximize2,
  TriangleAlert,
  BoxSelect,
} from "lucide-react";
import { TrayMesh } from "@/bento/components/viewport/TrayMesh";
import { useGeometryStore } from "@/bento/stores/geometry-store";
import { useViewportStore } from "@/bento/stores/viewport-store";
import { useTrayStore } from "@/bento/stores/tray-store";

function CameraController() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const resetCameraNonce = useViewportStore((s) => s.resetCameraNonce);
  const fitCameraNonce = useViewportStore((s) => s.fitCameraNonce);
  const hasInitializedRef = useRef(false);
  const framedProduct = useRef<string | undefined>(undefined);
  const mesh = useGeometryStore((state) => state.meshData);
  const product = useTrayStore((state) => state.config.product ?? "Partition");

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera) || !size.height) return;
    camera.zoom = Math.min(1, (size.width / size.height) / 0.95);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  const fitToCurrentDimensions = (isReset: boolean) => {
    const { width, depth, height } = useTrayStore.getState().config.dimensions;
    const bounds = useGeometryStore.getState().meshData?.bounds;
    const maxDim = Math.max(...(bounds?.size ?? [width, depth, height]), 60);
    const dist = maxDim * 1.72;
    const target = bounds
      ? new THREE.Vector3((bounds.min[0] + bounds.max[0]) / 2, bounds.max[2] * 0.4, -(bounds.min[1] + bounds.max[1]) / 2)
      : new THREE.Vector3(0, height * 0.4, 0);

    if (isReset || !hasInitializedRef.current) {
      camera.position.set(dist * 0.78, dist * 0.72, dist * 0.85).add(target);
    } else {
      const dir = camera.position
        .clone()
        .sub(controlsRef.current?.target ?? target)
        .normalize();
      if (dir.lengthSq() < 0.001) {
        dir.set(0.6, 0.55, 0.65).normalize();
      }
      camera.position.copy(dir.multiplyScalar(dist).add(target));
    }

    if (controlsRef.current) {
      controlsRef.current.target.copy(target);
      controlsRef.current.update();
    }
  };

  useEffect(() => {
    if (mesh?.revision !== useTrayStore.getState().revision || framedProduct.current === product) return;
    framedProduct.current = product;
    fitToCurrentDimensions(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mesh, product]);

  useEffect(() => {
    if (!hasInitializedRef.current) {
      fitToCurrentDimensions(true);
      hasInitializedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (resetCameraNonce > 0) {
      fitToCurrentDimensions(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetCameraNonce]);

  useEffect(() => {
    if (fitCameraNonce > 0) {
      fitToCurrentDimensions(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitCameraNonce]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={30}
      maxDistance={2500}
      maxPolarAngle={Math.PI * 0.85}
    />
  );
}

export function TrayViewport() {
  const showGrid = useViewportStore((s) => s.showGrid);
  const showWireframe = useViewportStore((s) => s.showWireframe);
  const showBoundsOverlay = useViewportStore((s) => s.showBoundsOverlay);
  const webglError = useViewportStore((s) => s.webglError);
  const setShowGrid = useViewportStore((s) => s.setShowGrid);
  const setShowWireframe = useViewportStore((s) => s.setShowWireframe);
  const triggerResetCamera = useViewportStore((s) => s.triggerResetCamera);
  const triggerFitCamera = useViewportStore((s) => s.triggerFitCamera);
  const setWebglError = useViewportStore((s) => s.setWebglError);

  const meshData = useGeometryStore((s) => s.meshData);
  const isGenerating = useGeometryStore((s) => s.isGenerating);
  const geometryError = useGeometryStore((s) => s.error);

  return (
    <div className="tray-viewport relative w-full h-full bg-[var(--bg-viewport)] overflow-hidden select-none">
      {webglError ? (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
          <TriangleAlert className="h-8 w-8 text-[var(--status-error)] mb-2" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            3D Viewport Unavailable
          </p>
          <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">
            {webglError}
          </p>
        </div>
      ) : (
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 40, near: 1, far: 3000, position: [180, 160, 190] }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setWebglError("WebGL context was lost. Attempting recovery...");
            };
            const handleRestored = () => {
              setWebglError(null);
            };
            canvas.addEventListener("webglcontextlost", handleLost);
            canvas.addEventListener("webglcontextrestored", handleRestored);
          }}
          className="touch-none"
        >
          <color attach="background" args={["#d7d7d5"]} />

          {/* Studio CAD Lighting */}
          <ambientLight intensity={0.65} />
          <directionalLight
            position={[180, 280, 200]}
            intensity={1.15}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-near={10}
            shadow-camera-far={900}
            shadow-camera-left={-250}
            shadow-camera-right={250}
            shadow-camera-top={250}
            shadow-camera-bottom={-250}
            shadow-bias={-0.0004}
          />
          <directionalLight position={[-160, 120, -140]} intensity={0.45} />

          {/* Build Plate Grid */}
          {showGrid && (
            <Grid
              position={[0, -0.05, 0]}
              args={[420, 420]}
              cellSize={5}
              cellThickness={0.35}
              cellColor="#bfc0bd"
              sectionSize={25}
              sectionThickness={0.65}
              sectionColor="#aaaBA8"
              fadeDistance={550}
              fadeStrength={1.2}
              infiniteGrid
            />
          )}

          {/* Ground shadow receiver */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
            <planeGeometry args={[800, 800]} />
            <shadowMaterial transparent opacity={0.12} />
          </mesh>

          <TrayMesh />
          <CameraController />
          <GizmoHelper alignment="bottom-right" margin={[54, 58]}>
            <GizmoViewport
              axisColors={["#d95883", "#3f81ca", "#359574"]}
              labels={["X", "Z", "−Y"]}
              labelColor="#fff"
              axisHeadScale={0.9}
            />
          </GizmoHelper>
        </Canvas>
      )}

      <div className="viewport-tools flex items-center gap-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)]/92 backdrop-blur-xs p-1 shadow-xs">
        <button
          type="button"
          onClick={triggerResetCamera}
          title="Reset camera angle"
          aria-label="Reset camera angle"
          className="p-1.5 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors"
        >
          <Crosshair className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={triggerFitCamera}
          title="Fit model to view"
          aria-label="Fit model to view"
          className="p-1.5 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
        <div className="h-4 w-px bg-[var(--border-default)] mx-0.5" />
        <button
          type="button"
          onClick={() => setShowGrid(!showGrid)}
          title="Toggle build plate grid"
          aria-label="Toggle grid"
          aria-pressed={showGrid}
          className={`p-1.5 rounded-md transition-colors ${
            showGrid
              ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"
          }`}
        >
          <Grid3x3 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setShowWireframe(!showWireframe)}
          title="Toggle wireframe"
          aria-label="Toggle wireframe"
          aria-pressed={showWireframe}
          className={`p-1.5 rounded-md transition-colors ${
            showWireframe
              ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"
          }`}
        >
          <BoxSelect className="h-4 w-4" />
        </button>
      </div>

      {/* Bottom-Left Geometry Status & Bounds Readout */}
      {showBoundsOverlay && (
        <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-2">
          {meshData && (
            <div className="rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)]/92 backdrop-blur-xs px-2.5 py-1 text-[11px] font-mono-num text-[var(--text-secondary)] shadow-xs flex items-center gap-2.5">
              <span>
                {meshData.bounds.size[0].toFixed(1)} ×{" "}
                {meshData.bounds.size[1].toFixed(1)} ×{" "}
                {meshData.bounds.size[2].toFixed(1)} mm
              </span>
              <span className="text-[var(--border-strong)]">|</span>
              <span>{(meshData.volumeMm3 / 1000).toFixed(1)} cm³</span>
              <span className="hidden sm:inline text-[var(--border-strong)]">|</span>
              <span className="hidden sm:inline">
                {meshData.triangleCount.toLocaleString()} tris
              </span>
            </div>
          )}

          {isGenerating && (
            <div className="rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)]/92 backdrop-blur-xs px-2.5 py-1 text-[11px] font-medium text-[var(--accent-primary)] shadow-xs flex items-center gap-1.5">
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>Updating mesh…</span>
            </div>
          )}
        </div>
      )}

      {/* Non-disruptive Geometry Error Banner */}
      {geometryError && (
        <div
          role="alert"
          className="absolute top-3 left-3 max-w-xs rounded-md border border-red-200 bg-[var(--status-error-soft)] px-3 py-2 text-xs text-[var(--status-error)] shadow-xs flex items-start gap-2"
        >
          <TriangleAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{geometryError}</span>
        </div>
      )}
    </div>
  );
}
