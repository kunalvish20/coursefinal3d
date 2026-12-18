import type { TrayConfig, ValidationIssue } from "@/bento/features/tray/types/tray";

export const TRAY_LIMITS = {
  width: { min: 30, max: 400, step: 1 },
  depth: { min: 30, max: 400, step: 1 },
  height: { min: 10, max: 200, step: 1 },
  wallThickness: { min: 0.8, max: 12, step: 0.2 },
  floorThickness: { min: 0.8, max: 12, step: 0.2 },
  dividerThickness: { min: 0.8, max: 10, step: 0.2 },
  dividerHeight: { min: 4, max: 200, step: 1 },
  outerCornerRadius: { min: 0, max: 40, step: 0.5 },
  internalCornerRadius: { min: 0, max: 20, step: 0.5 },
  stackingLipHeight: { min: 1.5, max: 10, step: 0.5 },
  stackingClearance: { min: 0.05, max: 1.0, step: 0.05 },
  minCompartmentSize: 8,
} as const;

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function roundToStep(value: number, step: number): number {
  const inv = 1 / step;
  return Math.round(value * inv) / inv;
}

/**
 * Normalizes a TrayConfig so all numeric parameters fall within geometrically valid bounds.
 */
export function normalizeTrayConfig(config: TrayConfig): TrayConfig {
  const gridfinity = config.product === "Gridfinity";
  const gridSize = (value: number) => 42 * clamp(Math.round(value / 42) || 1, 1, 9) - 0.5;
  const width = gridfinity ? gridSize(config.dimensions.width) : clamp(
    roundToStep(config.dimensions.width, 0.5),
    TRAY_LIMITS.width.min,
    TRAY_LIMITS.width.max
  );
  const depth = gridfinity ? gridSize(config.dimensions.depth) : clamp(
    roundToStep(config.dimensions.depth, 0.5),
    TRAY_LIMITS.depth.min,
    TRAY_LIMITS.depth.max
  );
  const height = clamp(
    roundToStep(config.dimensions.height, 0.5),
    TRAY_LIMITS.height.min,
    TRAY_LIMITS.height.max
  );

  const maxWall = Math.min(
    TRAY_LIMITS.wallThickness.max,
    Math.floor(((Math.min(width, depth) - TRAY_LIMITS.minCompartmentSize) / 2) * 10) / 10
  );
  const wallThickness = clamp(
    roundToStep(config.walls.wallThickness, 0.1),
    TRAY_LIMITS.wallThickness.min,
    Math.max(TRAY_LIMITS.wallThickness.min, maxWall)
  );

  const maxFloor = Math.min(
    TRAY_LIMITS.floorThickness.max,
    Math.floor((height - 4) * 10) / 10
  );
  const floorThickness = clamp(
    roundToStep(config.walls.floorThickness, 0.1),
    TRAY_LIMITS.floorThickness.min,
    Math.max(TRAY_LIMITS.floorThickness.min, maxFloor)
  );

  const dividerThickness = clamp(
    roundToStep(config.walls.dividerThickness, 0.1),
    TRAY_LIMITS.dividerThickness.min,
    TRAY_LIMITS.dividerThickness.max
  );

  const maxDividerHeight = Math.max(4, height - floorThickness);
  const dividerHeight = clamp(
    roundToStep(config.walls.dividerHeight, 0.5),
    TRAY_LIMITS.dividerHeight.min,
    maxDividerHeight
  );

  const maxOuterRadius = Math.min(
    TRAY_LIMITS.outerCornerRadius.max,
    Math.floor((Math.min(width, depth) / 2 - 0.5) * 10) / 10
  );
  const outerCornerRadius = clamp(
    roundToStep(config.corners.outerCornerRadius, 0.5),
    TRAY_LIMITS.outerCornerRadius.min,
    Math.max(0, maxOuterRadius)
  );

  const maxInternalRadius = Math.min(
    TRAY_LIMITS.internalCornerRadius.max,
    Math.floor((Math.min(width, depth) / 4) * 10) / 10
  );
  const internalCornerRadius = clamp(
    roundToStep(config.corners.internalCornerRadius, 0.5),
    TRAY_LIMITS.internalCornerRadius.min,
    Math.max(0, maxInternalRadius)
  );

  const lipHeight = clamp(
    roundToStep(config.stacking.lipHeight, 0.5),
    TRAY_LIMITS.stackingLipHeight.min,
    Math.min(TRAY_LIMITS.stackingLipHeight.max, Math.max(2, height - floorThickness - 2))
  );
  const clearance = clamp(
    roundToStep(config.stacking.clearance, 0.05),
    TRAY_LIMITS.stackingClearance.min,
    TRAY_LIMITS.stackingClearance.max
  );

  return {
    ...config,
    dimensions: { width, depth, height },
    walls: { wallThickness, floorThickness, dividerThickness, dividerHeight },
    corners: { outerCornerRadius, internalCornerRadius },
    stacking: {
      enabled: !gridfinity && Boolean(config.stacking.enabled),
      lipHeight,
      clearance,
    },
  };
}

/**
 * Validates a TrayConfig and returns actionable errors/warnings.
 */
export function validateTrayConfig(config: TrayConfig): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const { dimensions, walls, corners, stacking } = config;

  const innerWidth = dimensions.width - 2 * walls.wallThickness;
  const innerDepth = dimensions.depth - 2 * walls.wallThickness;
  const innerHeight = dimensions.height - walls.floorThickness;

  if (innerWidth < TRAY_LIMITS.minCompartmentSize) {
    issues.push({
      field: "dimensions.width",
      message: `Inner width (${innerWidth.toFixed(1)}mm) is below minimum ${TRAY_LIMITS.minCompartmentSize}mm.`,
      severity: "error",
    });
  }

  if (innerDepth < TRAY_LIMITS.minCompartmentSize) {
    issues.push({
      field: "dimensions.depth",
      message: `Inner depth (${innerDepth.toFixed(1)}mm) is below minimum ${TRAY_LIMITS.minCompartmentSize}mm.`,
      severity: "error",
    });
  }

  if (innerHeight < 3) {
    issues.push({
      field: "dimensions.height",
      message: `Inner cavity height (${innerHeight.toFixed(1)}mm) must be at least 3mm.`,
      severity: "error",
    });
  }

  if (corners.outerCornerRadius * 2 >= Math.min(dimensions.width, dimensions.depth)) {
    issues.push({
      field: "corners.outerCornerRadius",
      message: "Outer corner radius exceeds half of the smallest tray side.",
      severity: "error",
    });
  }

  if (stacking.enabled && walls.wallThickness < 1.2) {
    issues.push({
      field: "stacking.enabled",
      message: "Stacking lip works best with outer wall thickness >= 1.2mm.",
      severity: "warning",
    });
  }

  return issues;
}
