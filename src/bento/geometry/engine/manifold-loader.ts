import Module, { type ManifoldToplevel } from "manifold-3d";

let wasmPromise: Promise<ManifoldToplevel> | null = null;

/**
 * Lazily initializes and caches the Manifold WASM module.
 * Works in Browser, Web Worker, and Node/Vitest environments.
 */
export async function getManifold(): Promise<ManifoldToplevel> {
  if (!wasmPromise) {
    // Emscripten needs an explicit URL in both Window and WebWorker contexts.
    // Checking `process` is unreliable in Next.js client bundles because it may
    // be shimmed, which previously sent the browser down Manifold's Node path.
    const isNode =
      typeof process !== "undefined" &&
      Boolean(process.versions?.node) &&
      typeof window === "undefined" &&
      typeof WorkerGlobalScope === "undefined";

    wasmPromise = Module(
      isNode
        ? undefined
        : { locateFile: () => new URL("/wasm/manifold.wasm", globalThis.location.origin).href }
    ).then((wasm) => {
      wasm.setup();
      return wasm;
    }).catch((error) => {
      // Permit a genuine retry after a transient asset/network failure.
      wasmPromise = null;
      throw error;
    });
  }
  return wasmPromise;
}
