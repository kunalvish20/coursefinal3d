import type { MeshTransferData } from "@/bento/features/tray/types/tray";

export interface MeshValidationReport {
  valid: boolean;
  errors: string[];
  triangleCount: number;
  volumeMm3: number;
  boundsSize: [number, number, number];
}

/**
 * Validates generated mesh data before rendering or exporting.
 */
export function validateMeshData(mesh: MeshTransferData | null): MeshValidationReport {
  if (!mesh) {
    return {
      valid: false,
      errors: ["No mesh data available."],
      triangleCount: 0,
      volumeMm3: 0,
      boundsSize: [0, 0, 0],
    };
  }

  const errors: string[] = [];

  if (!mesh.isManifold) {
    errors.push("Mesh is not a valid manifold solid.");
  }
  if (mesh.triangleCount <= 0 || mesh.positions.length < 9) {
    errors.push("Mesh contains no triangles.");
  }
  if (mesh.volumeMm3 <= 0 || !Number.isFinite(mesh.volumeMm3)) {
    errors.push("Mesh volume must be positive and finite.");
  }
  if (mesh.positions.length !== mesh.normals.length) {
    errors.push("Vertex position and normal buffer lengths do not match.");
  }

  for (let i = 0; i < mesh.positions.length; i++) {
    if (!Number.isFinite(mesh.positions[i])) {
      errors.push("Mesh contains non-finite vertex coordinates.");
      break;
    }
  }

  const [sx, sy, sz] = mesh.bounds.size;
  if (sx <= 0 || sy <= 0 || sz <= 0) {
    errors.push("Mesh bounding box has zero or negative extent.");
  }

  return {
    valid: errors.length === 0,
    errors,
    triangleCount: mesh.triangleCount,
    volumeMm3: mesh.volumeMm3,
    boundsSize: mesh.bounds.size,
  };
}
