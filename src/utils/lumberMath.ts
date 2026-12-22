import type { FurnitureComponent } from '../types/lumber';

const CUBIC_INCHES_PER_CUBIC_FOOT = 1728;
const BOARD_FEET_PER_CUBIC_FOOT = 12;

export interface ComponentVolumeMetrics {
  blankCuFtEach: number;
  blankCuFtTotal: number;
  netCuFtTotal: number;
  roughCuFtWithWaste: number;
  boardFeetWithWaste: number;
}

export interface TotalLumberSummary {
  netCuFtPerUnit: number;
  blankCuFtPerUnit: number;
  roughCuFtPerUnit: number;
  boardFeetPerUnit: number;
  netCuFtTotal: number;
  roughCuFtTotal: number;
  boardFeetTotal: number;
  cubicMetersTotal: number;
  estimatedWeightLbs: number;
  includedPartsCount: number;
  excludedPartsCount: number;
}

export function computeComponentVolume(
  component: FurnitureComponent,
  wastePercent: number
): ComponentVolumeMetrics {
  if (!component.included || component.materialType === 'non_wood') {
    return {
      blankCuFtEach: 0,
      blankCuFtTotal: 0,
      netCuFtTotal: 0,
      roughCuFtWithWaste: 0,
      boardFeetWithWaste: 0,
    };
  }

  const qty = Math.max(0, Number.isFinite(component.quantity) ? component.quantity : 0);
  const l = Math.max(0, Number.isFinite(component.lengthIn) ? component.lengthIn : 0);
  const w = Math.max(0, Number.isFinite(component.widthIn) ? component.widthIn : 0);
  const t = Math.max(0, Number.isFinite(component.thicknessIn) ? component.thicknessIn : 0);
  const factor = Math.min(1, Math.max(0.1, Number.isFinite(component.shapeFactor) ? component.shapeFactor : 1));
  const wasteMultiplier = 1 + Math.max(0, wastePercent) / 100;

  const blankCuFtEach = (l * w * t) / CUBIC_INCHES_PER_CUBIC_FOOT;
  const blankCuFtTotal = blankCuFtEach * qty;
  const netCuFtTotal = blankCuFtTotal * factor;
  const roughCuFtWithWaste = blankCuFtTotal * wasteMultiplier;
  const boardFeetWithWaste = roughCuFtWithWaste * BOARD_FEET_PER_CUBIC_FOOT;

  return {
    blankCuFtEach,
    blankCuFtTotal,
    netCuFtTotal,
    roughCuFtWithWaste,
    boardFeetWithWaste,
  };
}

export function computeLumberSummary(
  components: FurnitureComponent[],
  wastePercent: number,
  unitCount: number,
  densityLbsPerCuFt: number
): TotalLumberSummary {
  let netCuFtPerUnit = 0;
  let blankCuFtPerUnit = 0;
  let roughCuFtPerUnit = 0;
  let includedPartsCount = 0;
  let excludedPartsCount = 0;

  for (const item of components) {
    if (item.included && item.materialType !== 'non_wood') {
      includedPartsCount += item.quantity;
      const m = computeComponentVolume(item, wastePercent);
      netCuFtPerUnit += m.netCuFtTotal;
      blankCuFtPerUnit += m.blankCuFtTotal;
      roughCuFtPerUnit += m.roughCuFtWithWaste;
    } else {
      excludedPartsCount += item.quantity;
    }
  }

  const safeUnits = Math.max(1, unitCount);
  const boardFeetPerUnit = roughCuFtPerUnit * BOARD_FEET_PER_CUBIC_FOOT;
  const netCuFtTotal = netCuFtPerUnit * safeUnits;
  const roughCuFtTotal = roughCuFtPerUnit * safeUnits;
  const boardFeetTotal = roughCuFtTotal * BOARD_FEET_PER_CUBIC_FOOT;
  const cubicMetersTotal = roughCuFtTotal * 0.0283168466;
  const safeDensity = densityLbsPerCuFt > 0 ? densityLbsPerCuFt : 42;
  const estimatedWeightLbs = netCuFtTotal * safeDensity;

  return {
    netCuFtPerUnit,
    blankCuFtPerUnit,
    roughCuFtPerUnit,
    boardFeetPerUnit,
    netCuFtTotal,
    roughCuFtTotal,
    boardFeetTotal,
    cubicMetersTotal,
    estimatedWeightLbs,
    includedPartsCount,
    excludedPartsCount,
  };
}

export function formatCuFt(val: number): string {
  if (val < 0.01 && val > 0) return val.toFixed(4);
  if (val < 1) return val.toFixed(3);
  return val.toFixed(2);
}

export function formatNumber(val: number, decimals = 2): string {
  return val.toFixed(decimals);
}

export function buildCsvReport(
  furnitureType: string,
  species: string,
  components: FurnitureComponent[],
  wastePercent: number,
  unitCount: number
): string {
  const header = [
    'Component',
    'Material Type',
    'Included',
    'Qty (per unit)',
    'Total Qty',
    'Length (in)',
    'Width (in)',
    'Thickness (in)',
    'Shape Factor',
    'Net Volume (cu ft)',
    `Rough Lumber +${wastePercent}% Waste (cu ft)`,
    `Board Feet +${wastePercent}% Waste (bd ft)`,
    'Notes',
  ];

  const rows = components.map((c) => {
    const m = computeComponentVolume(c, wastePercent);
    const totalQty = c.quantity * unitCount;
    return [
      `"${c.name.replace(/"/g, '""')}"`,
      c.materialType,
      c.included ? 'Yes' : 'No',
      c.quantity.toString(),
      totalQty.toString(),
      c.lengthIn.toFixed(2),
      c.widthIn.toFixed(2),
      c.thicknessIn.toFixed(2),
      c.shapeFactor.toFixed(2),
      (m.netCuFtTotal * unitCount).toFixed(4),
      (m.roughCuFtWithWaste * unitCount).toFixed(4),
      (m.boardFeetWithWaste * unitCount).toFixed(2),
      `"${(c.notes || '').replace(/"/g, '""')}"`,
    ].join(',');
  });

  const meta = [
    `"Furniture","${furnitureType.replace(/"/g, '""')}"`,
    `"Estimated Species","${species.replace(/"/g, '""')}"`,
    `"Quantity of Units","${unitCount}"`,
    `"Waste Allowance","${wastePercent}%"`,
    '',
  ];

  return [...meta, header.join(','), ...rows].join('\n');
}
