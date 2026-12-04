import { formatDateForSheet, parseSheetDate } from './sheetDate';
import type { FuelEntryValues, FuelLogRow } from '../sheetsApi';

export interface FuelEntry {
  date: string;
  liters: number;
  odometerKm: number;
  row: number;
  efficiencyKmPerLiter?: number;
  notes?: string;
  pricePerLiter?: number;
  totalPrice?: number;
}

export const toFuelEntryValues = (
  entry: Omit<FuelEntry, 'efficiencyKmPerLiter' | 'pricePerLiter' | 'row'>,
): FuelEntryValues => ({
  date: formatDateForSheet(entry.date),
  liters: entry.liters,
  notes: entry.notes,
  odometerKm: entry.odometerKm,
  totalPrice: entry.totalPrice,
});

// Sheets without the efficiency formula leave column F blank; derive km/L from the previous fill.
export const withDerivedEfficiency = (entries: FuelEntry[]): FuelEntry[] => {
  const byRow = [...entries].sort((a, b) => a.row - b.row);
  const derived = new Map<number, number>();
  for (let i = 1; i < byRow.length; i += 1) {
    const { efficiencyKmPerLiter, liters, odometerKm, row } = byRow[i];
    const distance = odometerKm - byRow[i - 1].odometerKm;
    if (efficiencyKmPerLiter === undefined && liters > 0 && distance > 0) {
      derived.set(row, distance / liters);
    }
  }
  return entries.map((entry) => {
    const efficiencyKmPerLiter = derived.get(entry.row);
    return efficiencyKmPerLiter === undefined ? entry : { ...entry, efficiencyKmPerLiter };
  });
};

export const fromFuelLogRow = ({ row, values }: FuelLogRow): FuelEntry => ({
  date: parseSheetDate(values.date),
  efficiencyKmPerLiter: values.efficiencyKmPerLiter,
  liters: values.liters,
  notes: values.notes,
  odometerKm: values.odometerKm,
  pricePerLiter: values.pricePerLiter,
  row,
  totalPrice: values.totalPrice,
});
