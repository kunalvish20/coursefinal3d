import type { Manifold, ManifoldToplevel } from "manifold-3d";
import type {
  MeshTransferData,
  TrayConfig,
} from "@/bento/features/tray/types/tray";
import { normalizeTrayConfig } from "@/bento/features/tray/utilities/constraints";
import { computePartition } from "@/bento/geometry/compartments/partition";
import { getManifold } from "@/bento/geometry/engine/manifold-loader";
import { buildProductParts } from "@/bento/geometry/engine/product-parts";

/**
 * Generates a 2D rounded rectangle polygon centered at (cx, cy) in CCW order.
 */
function createRoundedRectPolygon(
  width: number,
  depth: number,
  radius: number,
  cx = 0,
  cy = 0,
  segmentsPerCorner = 12
): [number, number][] {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(Math.max(0, radius), hw - 0.01, hd - 0.01);

  if (r <= 0.05) {
    return [
      [cx - hw, cy - hd],
      [cx + hw, cy - hd],
      [cx + hw, cy + hd],
      [cx - hw, cy + hd],
    ];
  }

  const pts: [number, number][] = [];
  const corners: Array<{ x: number; y: number; startAngle: number }> = [
    { x: cx + hw - r, y: cy - hd + r, startAngle: -Math.PI / 2 },
    { x: cx + hw - r, y: cy + hd - r, startAngle: 0 },
    { x: cx - hw + r, y: cy + hd - r, startAngle: Math.PI / 2 },
    { x: cx - hw + r, y: cy - hd + r, startAngle: Math.PI },
  ];

  for (const corner of corners) {
    for (let i = 0; i <= segmentsPerCorner; i++) {
      const angle = corner.startAngle + (i / segmentsPerCorner) * (Math.PI / 2);
      pts.push([
        corner.x + Math.cos(angle) * r,
        corner.y + Math.sin(angle) * r,
      ]);
    }
  }
  return pts;
}

/**
 * Converts a Manifold solid into flat-shaded or indexed-exploded Float32Arrays
 * suitable for Three.js BufferGeometry, STL, and 3MF export.
 *
 * We produce non-indexed triangles with crisp per-face normals so CAD edges
 * render cleanly without Gouraud shading artifacts across 90-degree corners.
 */
function extractMeshData(
  manifold: Manifold,
  revision: number,
  startTimeMs: number
): MeshTransferData {
  const mesh = manifold.getMesh();
  const vertProps = mesh.vertProperties;
  const numProp = mesh.numProp;
  const triVerts = mesh.triVerts;
  const triangleCount = triVerts.length / 3;

  const positions = new Float32Array(triangleCount * 9);
  const normals = new Float32Array(triangleCount * 9);
  const indices = new Uint32Array(triangleCount * 3);

  for (let t = 0; t < triangleCount; t++) {
    const i0 = triVerts[t * 3] * numProp;
    const i1 = triVerts[t * 3 + 1] * numProp;
    const i2 = triVerts[t * 3 + 2] * numProp;

    const ax = vertProps[i0];
    const ay = vertProps[i0 + 1];
    const az = vertProps[i0 + 2];

    const bx = vertProps[i1];
    const by = vertProps[i1 + 1];
    const bz = vertProps[i1 + 2];

    const cx = vertProps[i2];
    const cy = vertProps[i2 + 1];
    const cz = vertProps[i2 + 2];

    const vBase = t * 9;
    positions[vBase] = ax;
    positions[vBase + 1] = ay;
    positions[vBase + 2] = az;
    positions[vBase + 3] = bx;
    positions[vBase + 4] = by;
    positions[vBase + 5] = bz;
    positions[vBase + 6] = cx;
    positions[vBase + 7] = cy;
    positions[vBase + 8] = cz;

    // Face normal = normalize((B - A) x (C - A))
    const ux = bx - ax;
    const uy = by - ay;
    const uz = bz - az;
    const vx = cx - ax;
    const vy = cy - ay;
    const vz = cz - az;

    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;

    normals[vBase] = nx;
    normals[vBase + 1] = ny;
    normals[vBase + 2] = nz;
    normals[vBase + 3] = nx;
    normals[vBase + 4] = ny;
    normals[vBase + 5] = nz;
    normals[vBase + 6] = nx;
    normals[vBase + 7] = ny;
    normals[vBase + 8] = nz;

    const idxBase = t * 3;
    indices[idxBase] = idxBase;
    indices[idxBase + 1] = idxBase + 1;
    indices[idxBase + 2] = idxBase + 2;
  }

  const bbox = manifold.boundingBox();
  const volumeMm3 = manifold.volume();
  const status = manifold.status();
  const isManifold = !manifold.isEmpty() && status === "NoError" && volumeMm3 > 0;

  return {
    revision,
    positions,
    normals,
    indices,
    bounds: {
      min: [bbox.min[0], bbox.min[1], bbox.min[2]],
      max: [bbox.max[0], bbox.max[1], bbox.max[2]],
      size: [
        bbox.max[0] - bbox.min[0],
        bbox.max[1] - bbox.min[1],
        bbox.max[2] - bbox.min[2],
      ],
    },
    volumeMm3,
    triangleCount,
    isManifold,
    generationTimeMs: performance.now() - startTimeMs,
  };
}

function disposeAll(items: Array<{ delete: () => void } | null | undefined>): void {
  for (const item of items) {
    try {
      item?.delete();
    } catch {
      // Ignore already-deleted WASM handles
    }
  }
}

/**
 * Builds a watertight, 3D-printable parametric tray solid using Manifold CSG.
 * Coordinate system: Z-up in millimeters, centered in X/Y, resting on Z = 0.
 */
export async function buildTrayMesh(
  rawConfig: TrayConfig,
  revision = 1
): Promise<MeshTransferData> {
  const startTime = performance.now();
  const wasm: ManifoldToplevel = await getManifold();
  const { Manifold, CrossSection } = wasm;

  const config = normalizeTrayConfig(rawConfig);
  const { width, depth, height } = config.dimensions;
  const { wallThickness, floorThickness, dividerThickness, dividerHeight } =
    config.walls;
  const { outerCornerRadius, internalCornerRadius } = config.corners;
  const { enabled: stackingEnabled, lipHeight, clearance } = config.stacking;

  const innerWidth = width - 2 * wallThickness;
  const innerDepth = depth - 2 * wallThickness;
  const innerHeight = height - floorThickness;

  const disposables: Array<{ delete: () => void }> = [];

  try {
    // 1. Outer tray solid (with optional bottom stacking step)
    const outerPoly = createRoundedRectPolygon(width, depth, outerCornerRadius, 0, 0, 14);
    const outerCross = new CrossSection([outerPoly]);
    disposables.push(outerCross);

    let outerSolid: Manifold;

    if (stackingEnabled && lipHeight > 0 && wallThickness >= 1.0) {
      // Bottom stacking foot inset so it nests cleanly into the top rim of another tray.
      // Preserves overall outer width/depth/height semantics.
      const footInset = wallThickness / 2 + clearance;
      const footWidth = Math.max(10, width - 2 * footInset);
      const footDepth = Math.max(10, depth - 2 * footInset);
      const footRadius = Math.max(0, outerCornerRadius - footInset);

      const footPoly = createRoundedRectPolygon(footWidth, footDepth, footRadius, 0, 0, 12);
      const footCross = new CrossSection([footPoly]);
      disposables.push(footCross);

      const footSolid = footCross.extrude(lipHeight + 0.1);
      const mainBody = outerCross
        .extrude(height - lipHeight)
        .translate([0, 0, lipHeight]);
      disposables.push(footSolid, mainBody);

      outerSolid = Manifold.union([footSolid, mainBody]);
    } else {
      outerSolid = outerCross.extrude(height);
    }
    disposables.push(outerSolid);

    // 2. Compute compartment cavities from canonical BSP partition
    const { compartments, dividers } = computePartition(
      config.layout,
      innerWidth,
      innerDepth,
      dividerThickness
    );

    const cavities: Manifold[] = [];
    const effectiveDividerH = Math.min(dividerHeight, innerHeight);
    const hasRecessedDividers = effectiveDividerH < innerHeight - 0.05;

    // 2a. Individual compartment cavities from floorThickness up to divider top (or tray top)
    const cavityTopZ = hasRecessedDividers
      ? floorThickness + effectiveDividerH + 0.2
      : height + 1.0;
    const cavityExtrudeH = cavityTopZ - floorThickness;

    for (const comp of compartments) {
      if (comp.width <= 0.5 || comp.depth <= 0.5) continue;
      // Convert inner-origin (0..innerWidth, 0..innerDepth) to centered XY
      const cx = comp.x + comp.width / 2 - innerWidth / 2;
      const cy = comp.y + comp.depth / 2 - innerDepth / 2;

      const compPoly = createRoundedRectPolygon(
        comp.width,
        comp.depth,
        internalCornerRadius,
        cx,
        cy,
        8
      );
      const compCross = new CrossSection([compPoly]);
      const compSolid = compCross
        .extrude(cavityExtrudeH)
        .translate([0, 0, floorThickness]);
      disposables.push(compCross, compSolid);
      cavities.push(compSolid);
    }

    // 2b. If dividers are shorter than the outer walls, subtract the upper open cavity
    if (hasRecessedDividers) {
      const upperZ = floorThickness + effectiveDividerH;
      const upperH = height + 1.0 - upperZ;
      const innerBoundaryRadius = Math.max(
        internalCornerRadius,
        outerCornerRadius - wallThickness
      );
      const upperPoly = createRoundedRectPolygon(
        innerWidth,
        innerDepth,
        innerBoundaryRadius,
        0,
        0,
        12
      );
      const upperCross = new CrossSection([upperPoly]);
      const upperSolid = upperCross.extrude(upperH).translate([0, 0, upperZ]);
      disposables.push(upperCross, upperSolid);
      cavities.push(upperSolid);
    }

    // 3. Boolean subtraction: outerSolid - union(cavities)
    let finalSolid: Manifold;
    if (cavities.length > 0) {
      const allCavities =
        cavities.length === 1 ? cavities[0] : Manifold.union(cavities);
      if (cavities.length > 1) {
        disposables.push(allCavities);
      }
      finalSolid = outerSolid.subtract(allCavities);
    } else {
      finalSolid = outerSolid;
    }

    if (finalSolid !== outerSolid) {
      disposables.push(finalSolid);
    }

    if (config.product === "Wall Tray") {
      const radius = Math.min(2.25, innerHeight / 4);
      for (const x of [-innerWidth / 4, innerWidth / 4]) {
        const cylinder = Manifold.cylinder(wallThickness + 2, radius, radius, 32);
        const sideways = cylinder.rotate([-90, 0, 0]);
        const hole = sideways.translate([x, depth / 2 - wallThickness - 1, floorThickness + innerHeight / 2]);
        finalSolid = finalSolid.subtract(hole);
        disposables.push(cylinder, sideways, hole, finalSolid);
      }
    }

    if (config.product === "Carrying Tray") {
      // The first BSP divider spans the tray. Its position and orientation are
      // the same ones used to cut the compartment cavities.
      const spine = dividers[0];
      const alongDepth = spine?.axis === "vertical";
      const length = spine ? Math.min(82, alongDepth ? spine.depth : spine.width) : width - wallThickness / 2;
      const gripWidth = Math.max(6, spine ? dividerThickness : 0);
      const attachmentZ = spine ? floorThickness + effectiveDividerH : height;
      const localGrip = Manifold.cube([length, gripWidth, 28], true);
      const opening = Manifold.cube([Math.min(length * 0.68, 62), gripWidth + 2, 17], true);
      const raisedOpening = opening.translate([0, 0, 1]);
      const cutGrip = localGrip.subtract(raisedOpening);
      const orientedGrip = cutGrip.rotate([0, 0, alongDepth ? 90 : 0]);
      const x = spine ? spine.x + spine.width / 2 - innerWidth / 2 : 0;
      const y = spine ? spine.y + spine.depth / 2 - innerDepth / 2 : 0;
      const grip = orientedGrip.translate([x, y, attachmentZ + 12]);
      finalSolid = finalSolid.add(grip);
      disposables.push(localGrip, opening, raisedOpening, cutGrip, orientedGrip, grip, finalSolid);
    }

    if (config.product === "Gridfinity") {
      const feet: Manifold[] = [];
      const body = finalSolid.translate([0, 0, 4.75]);
      disposables.push(body);
      const lower = new CrossSection([createRoundedRectPolygon(35.6, 35.6, 0.8)]);
      const middle = new CrossSection([createRoundedRectPolygon(37.2, 37.2, 1.6)]);
      const toe = lower.extrude(0.81, 0, 0, 37.22 / 35.6);
      const stem = middle.extrude(1.82);
      const flare = middle.extrude(2.17, 0, 0, 41.5 / 37.2);
      const raisedStem = stem.translate([0, 0, 0.8]);
      const raisedFlare = flare.translate([0, 0, 2.6]);
      const foot = Manifold.union([toe, raisedStem, raisedFlare]);
      disposables.push(lower, middle, toe, stem, flare, raisedStem, raisedFlare, foot);
      for (let x = 20.75 - width / 2; x < width / 2; x += 42) {
        for (let y = 20.75 - depth / 2; y < depth / 2; y += 42) {
          feet.push(foot.translate([x, y, 0]));
        }
      }
      disposables.push(...feet);
      finalSolid = Manifold.union([body, ...feet]);
      disposables.push(finalSolid);
    }

    finalSolid = buildProductParts(config, finalSolid, wasm, disposables);
    if (finalSolid.isEmpty()) {
      throw new Error("Generated tray geometry is empty. Check wall/corner dimensions.");
    }

    return extractMeshData(finalSolid, revision, startTime);
  } finally {
    disposeAll(disposables);
  }
}
