import type {
  CompartmentLeaf,
  CompartmentSplit,
  ComputedCompartment,
  ComputedDivider,
  LayoutNode,
  SplitAxis,
} from "@/bento/features/tray/types/tray";
import { TRAY_LIMITS, clamp } from "@/bento/features/tray/utilities/constraints";

let idCounter = 1;
export function nextNodeId(prefix = "node"): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

export function createLeaf(id?: string): CompartmentLeaf {
  return {
    type: "leaf",
    id: id ?? nextNodeId("cell"),
  };
}

/**
 * Builds a uniform rows x cols BSP layout tree with equal compartment proportions.
 */
export function createGridLayout(rows: number, cols: number): LayoutNode {
  const safeRows = Math.max(1, Math.min(12, Math.floor(rows)));
  const safeCols = Math.max(1, Math.min(12, Math.floor(cols)));

  const buildRow = (rowIdx: number, colStart: number, colCount: number): LayoutNode => {
    if (colCount === 1) {
      return createLeaf(`cell-${rowIdx}-${colStart}`);
    }
    const firstCount = Math.floor(colCount / 2);
    const ratio = firstCount / colCount;
    return {
      type: "split",
      id: `split-v-${rowIdx}-${colStart}-${colCount}`,
      axis: "vertical",
      ratio,
      first: buildRow(rowIdx, colStart, firstCount),
      second: buildRow(rowIdx, colStart + firstCount, colCount - firstCount),
    };
  };

  const buildRows = (rowStart: number, rowCount: number): LayoutNode => {
    if (rowCount === 1) {
      return buildRow(rowStart, 0, safeCols);
    }
    const firstCount = Math.floor(rowCount / 2);
    const ratio = firstCount / rowCount;
    return {
      type: "split",
      id: `split-h-${rowStart}-${rowCount}`,
      axis: "horizontal",
      ratio,
      first: buildRows(rowStart, firstCount),
      second: buildRows(rowStart + firstCount, rowCount - firstCount),
    };
  };

  return buildRows(0, safeRows);
}

export interface PartitionResult {
  compartments: ComputedCompartment[];
  dividers: ComputedDivider[];
  hasUndersizedCompartment: boolean;
}

/**
 * Computes exact millimeter coordinates for all compartments and physical divider segments.
 * Origin (0, 0) is the bottom-left inner corner of the tray cavity.
 */
export function computePartition(
  layout: LayoutNode,
  innerWidth: number,
  innerDepth: number,
  dividerThickness: number
): PartitionResult {
  const compartments: ComputedCompartment[] = [];
  const dividers: ComputedDivider[] = [];
  let hasUndersizedCompartment = false;

  function traverse(
    node: LayoutNode,
    x: number,
    y: number,
    width: number,
    depth: number
  ): void {
    if (node.type === "leaf") {
      if (
        width < TRAY_LIMITS.minCompartmentSize ||
        depth < TRAY_LIMITS.minCompartmentSize
      ) {
        hasUndersizedCompartment = true;
      }
      compartments.push({
        id: node.id,
        x,
        y,
        width: Math.max(0, width),
        depth: Math.max(0, depth),
      });
      return;
    }

    const ratio = clamp(node.ratio, 0.05, 0.95);

    if (node.axis === "vertical") {
      const usableWidth = Math.max(0, width - dividerThickness);
      const firstWidth = usableWidth * ratio;
      const secondWidth = usableWidth - firstWidth;

      dividers.push({
        splitId: node.id,
        axis: "vertical",
        x: x + firstWidth,
        y,
        width: dividerThickness,
        depth,
        parentX: x,
        parentY: y,
        parentWidth: width,
        parentDepth: depth,
        ratio,
      });

      traverse(node.first, x, y, firstWidth, depth);
      traverse(
        node.second,
        x + firstWidth + dividerThickness,
        y,
        secondWidth,
        depth
      );
    } else {
      const usableDepth = Math.max(0, depth - dividerThickness);
      const firstDepth = usableDepth * ratio;
      const secondDepth = usableDepth - firstDepth;

      dividers.push({
        splitId: node.id,
        axis: "horizontal",
        x,
        y: y + firstDepth,
        width,
        depth: dividerThickness,
        parentX: x,
        parentY: y,
        parentWidth: width,
        parentDepth: depth,
        ratio,
      });

      traverse(node.first, x, y, width, firstDepth);
      traverse(
        node.second,
        x,
        y + firstDepth + dividerThickness,
        width,
        secondDepth
      );
    }
  }

  traverse(layout, 0, 0, innerWidth, innerDepth);
  return { compartments, dividers, hasUndersizedCompartment };
}

/**
 * Splits a specific compartment leaf into two halves along the given axis.
 */
export function splitCompartment(
  layout: LayoutNode,
  targetId: string,
  axis: SplitAxis
): { nextLayout: LayoutNode; newLeafId: string | null } {
  let newLeafId: string | null = null;

  function visit(node: LayoutNode): LayoutNode {
    if (node.type === "leaf") {
      if (node.id === targetId) {
        const secondLeaf = createLeaf();
        newLeafId = secondLeaf.id;
        const splitNode: CompartmentSplit = {
          type: "split",
          id: nextNodeId("split"),
          axis,
          ratio: 0.5,
          first: node,
          second: secondLeaf,
        };
        return splitNode;
      }
      return node;
    }
    return {
      ...node,
      first: visit(node.first),
      second: visit(node.second),
    };
  }

  return { nextLayout: visit(layout), newLeafId };
}

/**
 * Removes a compartment leaf by collapsing its parent split node into its sibling.
 */
export function removeCompartment(
  layout: LayoutNode,
  targetId: string
): { nextLayout: LayoutNode; fallbackSelectedId: string | null } {
  if (layout.type === "leaf") {
    return { nextLayout: layout, fallbackSelectedId: layout.id };
  }

  let fallbackSelectedId: string | null = null;

  function firstLeafId(node: LayoutNode): string {
    return node.type === "leaf" ? node.id : firstLeafId(node.first);
  }

  function visit(node: LayoutNode): LayoutNode {
    if (node.type === "leaf") return node;

    if (node.first.type === "leaf" && node.first.id === targetId) {
      fallbackSelectedId = firstLeafId(node.second);
      return node.second;
    }
    if (node.second.type === "leaf" && node.second.id === targetId) {
      fallbackSelectedId = firstLeafId(node.first);
      return node.first;
    }

    return {
      ...node,
      first: visit(node.first),
      second: visit(node.second),
    };
  }

  return { nextLayout: visit(layout), fallbackSelectedId };
}

/**
 * Updates the split ratio for a specific divider split node, clamping to valid bounds.
 */
export function updateSplitRatio(
  layout: LayoutNode,
  splitId: string,
  ratio: number,
  minRatio = 0.08,
  maxRatio = 0.92
): LayoutNode {
  const clamped = clamp(ratio, minRatio, maxRatio);

  function visit(node: LayoutNode): LayoutNode {
    if (node.type === "leaf") return node;
    if (node.id === splitId) {
      return { ...node, ratio: clamped };
    }
    return {
      ...node,
      first: visit(node.first),
      second: visit(node.second),
    };
  }

  return visit(layout);
}

export function countCompartments(layout: LayoutNode): number {
  if (layout.type === "leaf") return 1;
  return countCompartments(layout.first) + countCompartments(layout.second);
}

export function collectLeafIds(layout: LayoutNode): string[] {
  if (layout.type === "leaf") return [layout.id];
  return [...collectLeafIds(layout.first), ...collectLeafIds(layout.second)];
}
