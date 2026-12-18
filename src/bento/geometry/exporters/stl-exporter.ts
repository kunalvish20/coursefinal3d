import type { MeshTransferData } from "@/bento/features/tray/types/tray";
import { validateMeshData } from "@/bento/geometry/validation/mesh-validator";

/**
 * Generates a Binary STL buffer in millimeter coordinates (Z-up, resting on Z = 0).
 * Binary STL layout:
 * - 80 bytes: ASCII header
 * - 4 bytes: uint32 little-endian triangle count
 * - N * 50 bytes: [normal(3xf32), v1(3xf32), v2(3xf32), v3(3xf32), attr(u16)]
 */
export function generateBinarySTL(mesh: MeshTransferData): Uint8Array {
  const validation = validateMeshData(mesh);
  if (!validation.valid) {
    throw new Error(`Cannot export invalid STL: ${validation.errors.join(" ")}`);
  }

  const triangleCount = mesh.triangleCount;
  const totalBytes = 84 + triangleCount * 50;
  const buffer = new ArrayBuffer(totalBytes);
  const view = new DataView(buffer);

  // 80-byte header
  const headerText = "Bento3D Parametric Tray (units: mm, Z-up)";
  for (let i = 0; i < Math.min(headerText.length, 80); i++) {
    view.setUint8(i, headerText.charCodeAt(i));
  }

  view.setUint32(80, triangleCount, true);

  const { positions, normals } = mesh;
  let offset = 84;

  for (let t = 0; t < triangleCount; t++) {
    const base = t * 9;

    // Normal
    view.setFloat32(offset, normals[base], true);
    view.setFloat32(offset + 4, normals[base + 1], true);
    view.setFloat32(offset + 8, normals[base + 2], true);

    // Vertex 1
    view.setFloat32(offset + 12, positions[base], true);
    view.setFloat32(offset + 16, positions[base + 1], true);
    view.setFloat32(offset + 20, positions[base + 2], true);

    // Vertex 2
    view.setFloat32(offset + 24, positions[base + 3], true);
    view.setFloat32(offset + 28, positions[base + 4], true);
    view.setFloat32(offset + 32, positions[base + 5], true);

    // Vertex 3
    view.setFloat32(offset + 36, positions[base + 6], true);
    view.setFloat32(offset + 40, positions[base + 7], true);
    view.setFloat32(offset + 44, positions[base + 8], true);

    // Attribute byte count
    view.setUint16(offset + 48, 0, true);
    offset += 50;
  }

  return new Uint8Array(buffer);
}
