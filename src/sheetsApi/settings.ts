import {
  SETTINGS_FIRST_ROW,
  SETTINGS_LABEL_ROW,
  SETTINGS_ROW_LABELS,
  quoteSheetTitle,
  type AppSettings,
} from './schema';
import { valuesBatchUpdate, valuesGet, type SheetCellValue } from './restClient';

const parseOptionalNumber = (cell: SheetCellValue | undefined): number | undefined => {
  if (cell === '' || cell == null) return undefined;
  const parsed = Number(cell);
  return Number.isNaN(parsed) ? undefined : parsed;
};

const lastSettingsRow = SETTINGS_FIRST_ROW + SETTINGS_ROW_LABELS.length - 1;

export const getAppSettings = async (
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
): Promise<AppSettings> => {
  const quotedTitle = quoteSheetTitle(sheetTitle);
  const raw = await valuesGet(
    accessToken,
    spreadsheetId,
    `${quotedTitle}!E${SETTINGS_FIRST_ROW.toString()}:E${lastSettingsRow.toString()}`,
  );

  return {
    gaugeHighMin: parseOptionalNumber(raw[1]?.[0]),
    gaugeLowMax: parseOptionalNumber(raw[0]?.[0]),
  };
};

export const updateAppSettings = async (
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  settings: AppSettings,
): Promise<void> => {
  const quotedTitle = quoteSheetTitle(sheetTitle);
  const rows = SETTINGS_ROW_LABELS.map(({ key, label }) => [label, settings[key] ?? '']);

  await valuesBatchUpdate(accessToken, spreadsheetId, [
    { range: `${quotedTitle}!D${SETTINGS_LABEL_ROW.toString()}`, values: [['— Settings —']] },
    {
      range: `${quotedTitle}!D${SETTINGS_FIRST_ROW.toString()}:E${lastSettingsRow.toString()}`,
      values: rows,
    },
  ]);
};
