import type { TrayConfig } from "@/bento/features/tray/types/tray";
import { createLeaf } from "@/bento/geometry/compartments/partition";

export const CURRENT_CONFIG_VERSION = 1;

export function createDefaultTrayConfig(): TrayConfig {
  return {
    version: CURRENT_CONFIG_VERSION,
    dimensions: {
      width: 100,
      depth: 100,
      height: 20,
    },
    walls: {
      wallThickness: 2.0,
      floorThickness: 2.0,
      dividerThickness: 2.0,
      dividerHeight: 16,
    },
    corners: {
      outerCornerRadius: 2.0,
      internalCornerRadius: 2.0,
    },
    stacking: {
      enabled: false,
      lipHeight: 3.0,
      clearance: 0.25,
    },
    layout: createLeaf("cell-0-0"),
  };
}
