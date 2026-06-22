/**
 * Fabric geometry utilities — handles tubular vs rectangular shapes.
 *
 * For TUBULAR fabric (flat-folded), the user enters the FLAT (folded) width.
 * The actual open width is DOUBLE the entered value.
 *
 * For RECTANGULAR fabric (open width), the entered width IS the effective width.
 */

export interface FabricDimensions {
  length: number;  // in meters
  width: number;   // in meters (flat width if tubular)
  shape: string;
}

export function getEffectiveWidth(dimensions: FabricDimensions): number {
  const isTubular =
    dimensions.shape === "tubular" ||
    dimensions.shape === "Tubular (Flat-folded)";
  return isTubular ? dimensions.width * 2 : dimensions.width;
}

export function getEffectiveArea(dimensions: FabricDimensions): number {
  return dimensions.length * getEffectiveWidth(dimensions);
}

export function calculateGSM(
  weightGrams: number,
  dimensions: FabricDimensions
): number {
  const area = getEffectiveArea(dimensions);
  return area > 0 ? weightGrams / area : 0;
}

export function calculateTotalWeight(
  gsm: number,
  dimensions: FabricDimensions
): number {
  return gsm * getEffectiveArea(dimensions);
}
