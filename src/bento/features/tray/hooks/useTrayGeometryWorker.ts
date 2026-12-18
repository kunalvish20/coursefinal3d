"use client";

import { useEffect, useRef } from "react";
import { useTrayStore } from "@/bento/stores/tray-store";
import { useGeometryStore } from "@/bento/stores/geometry-store";
import type {
  GeometryWorkerRequest,
  GeometryWorkerResponse,
} from "@/bento/geometry/workers/geometry.worker";

/**
 * Manages the background Web Worker that builds parametric Manifold solids.
 * Uses revision-based latest-wins coalescing and retains the last valid mesh
 * while a new configuration is being calculated.
 */
export function useTrayGeometryWorker(): void {
  const config = useTrayStore((s) => s.config);
  const revision = useTrayStore((s) => s.revision);
  const setGenerating = useGeometryStore((s) => s.setGenerating);
  const setMeshResult = useGeometryStore((s) => s.setMeshResult);
  const setError = useGeometryStore((s) => s.setError);

  const workerRef = useRef<Worker | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstMountRef = useRef(true);

  useEffect(() => {
    let worker: Worker | null = null;
    try {
      worker = new Worker(
        new URL("../../../geometry/workers/geometry.worker.ts", import.meta.url),
        { type: "module" }
      );
      worker.onmessage = (event: MessageEvent<GeometryWorkerResponse>) => {
        const msg = event.data;
        if (msg.type === "MESH_READY") {
          setMeshResult(msg.data);
        } else if (msg.type === "MESH_ERROR") {
          setError(msg.error);
        }
      };
      worker.onerror = (err) => {
        setError(err.message || "Geometry worker encountered an error.");
      };
      workerRef.current = worker;
    } catch {
      workerRef.current = null;
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      worker?.terminate();
      workerRef.current = null;
    };
  }, [setError, setMeshResult]);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const dispatchBuild = () => {
      setGenerating(true);
      const worker = workerRef.current;
      if (worker) {
        const req: GeometryWorkerRequest = {
          type: "BUILD_TRAY",
          revision,
          config,
        };
        worker.postMessage(req);
      } else {
        // Fallback to main-thread async execution if Worker is unavailable
        import("@/bento/geometry/engine/tray-builder")
          .then(({ buildTrayMesh }) => buildTrayMesh(config, revision))
          .then((data) => setMeshResult(data))
          .catch((err) =>
            setError(err instanceof Error ? err.message : "Geometry generation failed.")
          );
      }
    };

    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      dispatchBuild();
      return;
    }

    debounceTimerRef.current = setTimeout(dispatchBuild, 36);
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [config, revision, setError, setGenerating, setMeshResult]);
}
