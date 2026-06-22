/**
 * Shared unit conversion utilities for textile calculations.
 * All functions convert FROM the given unit TO SI base units (meters/grams).
 */

export function convertToMeters(value: number, unit: string): number {
  switch (unit) {
    case "cm": return value / 100;
    case "mm": return value / 1000;
    case "in": return value * 0.0254;
    case "ft": return value * 0.3048;
    case "yd": return value * 0.9144;
    case "m":
    default: return value;
  }
}

export function convertToGrams(value: number, unit: string): number {
  switch (unit) {
    case "kg": return value * 1000;
    case "mg": return value / 1000;
    case "lb": return value * 453.592;
    case "oz": return value * 28.3495;
    case "g":
    default: return value;
  }
}
