import type { Manifold, ManifoldToplevel } from "manifold-3d";
import type { TrayConfig } from "@/bento/features/tray/types/tray";

/** Parts share the build plate and are intentionally separate where assembly requires it. */
export function buildProductParts(
  config: TrayConfig,
  tray: Manifold,
  wasm: ManifoldToplevel,
  resources: Array<{ delete: () => void }>
): Manifold {
  const { product, dimensions: { width, depth, height }, walls } = config;
  const { Manifold } = wasm;
  const keep = (solid: Manifold) => { resources.push(solid); return solid; };
  const block = (w: number, d: number, h: number, x: number, y: number, z: number) =>
    keep(keep(Manifold.cube([w, d, h], true)).translate([x, y, z + h / 2]));

  if (product === "Folding Tray" || product === "Folding Box") {
    const panel = Math.min(2, walls.wallThickness);
    const hinge = Math.min(0.4, panel / 2);
    const gap = 1.2;
    const side = width / 2 + gap + height / 2;
    const end = depth / 2 + gap + height / 2;
    const parts = [block(width, depth, panel, 0, 0, 0)];
    for (const sign of [-1, 1]) {
      parts.push(block(height, depth, panel, sign * side, 0, 0));
      parts.push(block(gap + 0.4, depth - 2, hinge, sign * (width / 2 + gap / 2), 0, 0));
      parts.push(block(width, height, panel, 0, sign * end, 0));
      parts.push(block(width - 2, gap + 0.4, hinge, 0, sign * (depth / 2 + gap / 2), 0));
    }
    if (product === "Folding Box") {
      const farEdge = depth / 2 + gap + height;
      parts.push(block(width, depth, panel, 0, farEdge + gap + depth / 2, 0));
      parts.push(block(width - 2, gap + 0.4, hinge, 0, farEdge + gap / 2, 0));
    }
    return keep(Manifold.union(parts));
  }

  if (product === "Slide Box") {
    const rail = Math.min(walls.wallThickness, 2);
    const opening = width - 2 * walls.wallThickness;
    const ribs = [-1, 1].flatMap((sign) => [
      block(walls.wallThickness, depth, 2.6, sign * (width / 2 - walls.wallThickness / 2), 0, height - 0.2),
      block(walls.wallThickness + rail, depth, 1.8, sign * (width / 2 - (walls.wallThickness + rail) / 2), 0, height + 2.2),
    ]);
    const stop = block(width - 2 * rail, walls.wallThickness, 2.4, 0,
      depth / 2 - walls.wallThickness / 2, height - 0.2);
    const body = keep(Manifold.union([tray, stop, ...ribs]));
    const lid = block(opening - 0.5, depth - walls.wallThickness - 0.5, 1.9, width + 12, 0, 0);
    return keep(Manifold.union([body, lid]));
  }

  if (product === "Box (No Hardware)") {
    const x = width + 12;
    const cap = block(width + 1, depth + 1, 2, x, 0, 3);
    const skirt = block(width + 5, depth + 5, 5, x, 0, 0);
    const recess = block(width + 0.6, depth + 0.6, 3.5, x, 0, -0.5);
    return keep(Manifold.union([tray, cap, keep(skirt.subtract(recess))]));
  }

  if (product === "Box") {
    const lidX = width + 28;
    const lid = block(width, depth, 3, lidX, 0, 0);
    const bodyParts = [tray];
    const lidParts = [lid];
    const bores: Manifold[] = [];
    for (const sign of [-1, 1]) {
      const x = sign * (width / 2 + 3);
      bodyParts.push(block(8, 12, 5, x, 0, height - 5));
      lidParts.push(block(8, 12, 3, lidX + x, 0, 0));
      const pilot = keep(Manifold.cylinder(6, 1.25, 1.25, 32));
      const clearance = keep(Manifold.cylinder(5, 1.65, 1.65, 32));
      bores.push(keep(pilot.translate([x, 0, height - 5.5])));
      bores.push(keep(clearance.translate([lidX + x, 0, -1])));
    }
    return keep(keep(Manifold.union([...bodyParts, ...lidParts])).subtract(keep(Manifold.union(bores))));
  }

  return tray;
}
