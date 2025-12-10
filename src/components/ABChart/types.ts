export type VariationRaw = { id?: number; name: string };
export type Variation = { id: string; name: string; color: string };
export type VariationMapNum = Record<string, number | undefined>;
export type DayRaw = { date: string; visits: VariationMapNum; conversions: VariationMapNum };

export type Point = { date: string } & Record<string, number | null | string>;

export type TooltipPayloadItem = {
  dataKey: string;
  value: number | string | null;
  stroke?: string;
};

export type CustomTooltipProps = {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;

  variations: Variation[];
  winnerIconPath: string;
  calendarIconPath: string;
};
