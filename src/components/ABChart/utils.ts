import { DayRaw, Point, Variation } from './types';

export function prepareDaily(days: DayRaw[], variations: Variation[]): Point[] {
  const lastKnown: Record<string, number | null | undefined> = {};
  variations.forEach((v) => (lastKnown[v.id] = undefined));

  return days.map((d) => {
    const p: Point = { date: d.date };
    variations.forEach((v) => {
      const visits = d.visits[v.id];
      const conv = d.conversions[v.id];

      if (typeof visits === 'number' && visits > 0) {
        const rate = +(((conv ?? 0) / visits) * 100).toFixed(2);
        p[v.id] = rate;
        lastKnown[v.id] = rate;
      } else {
        p[v.id] = lastKnown[v.id] ?? null;
      }
    });
    return p;
  });
}

export function aggregateWeek(days: DayRaw[], variations: Variation[]): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < days.length; i += 7) {
    const slice = days.slice(i, i + 7);
    if (!slice.length) continue;
    const aggregated: Point = { date: `${slice[0].date} — ${slice[slice.length - 1].date}` };
    variations.forEach((v) => {
      let sumConv = 0;
      let sumVisits = 0;
      slice.forEach((d) => {
        sumConv += d.conversions[v.id] ?? 0;
        sumVisits += d.visits[v.id] ?? 0;
      });
      aggregated[v.id] = sumVisits ? +((sumConv / sumVisits) * 100).toFixed(2) : null;
    });
    out.push(aggregated);
  }
  return out;
}
