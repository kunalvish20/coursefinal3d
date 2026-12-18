/// <reference lib="webworker" />

import type { MeshTransferData, TrayConfig } from "@/bento/features/tray/types/tray";
import { buildTrayMesh } from "@/bento/geometry/engine/tray-builder";

export type GeometryWorkerRequest = {
  type: "BUILD_TRAY";
  revision: number;
  config: TrayConfig;
};

export type GeometryWorkerResponse =
  | {
      type: "MESH_READY";
      data: MeshTransferData;
    }
  | {
      type: "MESH_ERROR";
      revision: number;
      error: string;
    };

let latestRequestedRevision = 0;

self.onmessage = async (event: MessageEvent<GeometryWorkerRequest>) => {
  const msg = event.data;
  if (msg.type !== "BUILD_TRAY") return;

  latestRequestedRevision = Math.max(latestRequestedRevision, msg.revision);

  try {
    const data = await buildTrayMesh(msg.config, msg.revision);

    // Discard stale results if a newer revision has already been queued
    if (msg.revision < latestRequestedRevision) {
      return;
    }

    const response: GeometryWorkerResponse = {
      type: "MESH_READY",
      data,
    };

    self.postMessage(response, [
      data.positions.buffer,
      data.normals.buffer,
      data.indices.buffer,
    ]);
  } catch (err) {
    const response: GeometryWorkerResponse = {
      type: "MESH_ERROR",
      revision: msg.revision,
      error: err instanceof Error ? err.message : "Failed to generate tray geometry.",
    };
    self.postMessage(response);
  }
};
