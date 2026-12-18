export type SplitAxis = "horizontal" | "vertical";

export interface CompartmentLeaf {
  type: "leaf";
  id: string;
  label?: string;
}

export interface CompartmentSplit {
  type: "split";
  id: string;
  axis: SplitAxis;
  /** Position of the divider as a fraction (0..1) of the parent's inner span along `axis`. */
  ratio: number;
  first: LayoutNode;
  second: LayoutNode;
}

export type LayoutNode = CompartmentLeaf | CompartmentSplit;

export interface ComputedCompartment {
  id: string;
  /** Center-relative or inner-origin X in mm (from left inner wall = 0). */
  x: number;
  /** Inner-origin Y in mm (from bottom/front inner wall = 0). */
  y: number;
  /** Inner width in mm. */
  width: number;
  /** Inner depth in mm. */
  depth: number;
}

export interface ComputedDivider {
  splitId: string;
  axis: SplitAxis;
  /** Bounding box of the divider in inner-origin mm coordinates. */
  x: number;
  y: number;
  width: number;
  depth: number;
  /** Parent region bounds for dragging calculations. */
  parentX: number;
  parentY: number;
  parentWidth: number;
  parentDepth: number;
  ratio: number;
}

export interface TrayDimensions {
  width: number;
  depth: number;
  height: number;
}

export interface TrayWallSettings {
  wallThickness: number;
  floorThickness: number;
  dividerThickness: number;
  dividerHeight: number;
}

export interface TrayCornerSettings {
  outerCornerRadius: number;
  internalCornerRadius: number;
}

export interface TrayStackingSettings {
  enabled: boolean;
  lipHeight: number;
  clearance: number;
}

export interface TrayConfig {
  product?: "Partition" | "Wall Tray" | "Carrying Tray" | "Gridfinity"
    | "Box" | "Box (No Hardware)" | "Slide Box" | "Folding Box" | "Folding Tray";
  version: number;
  dimensions: TrayDimensions;
  walls: TrayWallSettings;
  corners: TrayCornerSettings;
  stacking: TrayStackingSettings;
  layout: LayoutNode;
}

export interface ValidationIssue {
  field: string;
  message: string;
  severity: "error" | "warning";
}

export interface MeshTransferData {
  revision: number;
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  bounds: {
    min: [number, number, number];
    max: [number, number, number];
    size: [number, number, number];
  };
  volumeMm3: number;
  triangleCount: number;
  isManifold: boolean;
  generationTimeMs: number;
}
