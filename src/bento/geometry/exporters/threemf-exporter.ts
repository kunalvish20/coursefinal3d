import JSZip from "jszip";
import type { MeshTransferData } from "@/bento/features/tray/types/tray";
import { validateMeshData } from "@/bento/geometry/validation/mesh-validator";

const CONTENT_TYPES_XML = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml" />
  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml" />
</Types>`;

const RELS_XML = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel" />
</Relationships>`;

/**
 * Generates a standards-compliant 3MF OPC ZIP package with explicit millimeter units.
 * Deduplicates vertices so the exported 3MF mesh preserves clean manifold topology.
 */
export async function generateThreeMF(
  mesh: MeshTransferData,
  modelName = "Bento3D Tray"
): Promise<Uint8Array> {
  const validation = validateMeshData(mesh);
  if (!validation.valid) {
    throw new Error(`Cannot export invalid 3MF: ${validation.errors.join(" ")}`);
  }

  const { positions, triangleCount } = mesh;
  const vertexMap = new Map<string, number>();
  const uniqueVertices: Array<[number, number, number]> = [];
  const triangles: Array<[number, number, number]> = [];

  const getVertexIndex = (x: number, y: number, z: number): number => {
    const rx = Math.round(x * 10000) / 10000;
    const ry = Math.round(y * 10000) / 10000;
    const rz = Math.round(z * 10000) / 10000;
    const key = `${rx},${ry},${rz}`;
    const existing = vertexMap.get(key);
    if (existing !== undefined) return existing;
    const idx = uniqueVertices.length;
    vertexMap.set(key, idx);
    uniqueVertices.push([rx, ry, rz]);
    return idx;
  };

  for (let t = 0; t < triangleCount; t++) {
    const base = t * 9;
    const v1 = getVertexIndex(positions[base], positions[base + 1], positions[base + 2]);
    const v2 = getVertexIndex(positions[base + 3], positions[base + 4], positions[base + 5]);
    const v3 = getVertexIndex(positions[base + 6], positions[base + 7], positions[base + 8]);
    triangles.push([v1, v2, v3]);
  }

  const vertexLines = uniqueVertices
    .map(([x, y, z]) => `          <vertex x="${x}" y="${y}" z="${z}" />`)
    .join("\n");

  const triangleLines = triangles
    .map(([v1, v2, v3]) => `          <triangle v1="${v1}" v2="${v2}" v3="${v3}" />`)
    .join("\n");

  const safeTitle = modelName.replace(/[<>&"']/g, "");

  const modelXml = `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">
  <metadata name="Title">${safeTitle}</metadata>
  <metadata name="Application">Bento3D Parametric Tray Designer</metadata>
  <resources>
    <object id="1" type="model" name="${safeTitle}">
      <mesh>
        <vertices>
${vertexLines}
        </vertices>
        <triangles>
${triangleLines}
        </triangles>
      </mesh>
    </object>
  </resources>
  <build>
    <item objectid="1" />
  </build>
</model>`;

  const zip = new JSZip();
  zip.file("[Content_Types].xml", CONTENT_TYPES_XML);
  zip.folder("_rels")?.file(".rels", RELS_XML);
  zip.folder("3D")?.file("3dmodel.model", modelXml);

  return zip.generateAsync({
    type: "uint8array",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });
}
