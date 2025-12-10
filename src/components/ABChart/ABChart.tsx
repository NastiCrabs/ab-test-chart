import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  AreaChart,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Area,
} from 'recharts';

import { ReactComponent as ResetZoomIcon } from '../../assets/technicalrefresh.svg';
import { ReactComponent as ExportPngIcon } from '../../assets/interactunselect.svg';

import styles from './ABChart.module.scss';
import { Controls } from '../Controls/Controls';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle';
import dataJson from '../../data/data.json';
import exportPng from '../../assets/interactunselect.svg';
import calendarIcon from '../../assets/generalcalendar.svg';
import winnerIcon from '../../assets/generalbest.svg';

import { VariationRaw, Variation, DayRaw } from './types';
import { prepareDaily, aggregateWeek } from './utils';
import ShadowLine from './ShadowLine';
import CustomTooltip from './CustomTooltip';

type LineStyle = 'curve-cardinal' | 'straight-linear' | 'area' | 'shadow';

const PALETTE: string[] = ['#46464F', '#3838E7', '#FF8346', '#DF57BC'];
const rawVariations: VariationRaw[] = dataJson.variations;
const variations: Variation[] = rawVariations.map((v, idx) => ({
  id: v.id ? String(v.id) : '0',
  name: v.name,
  color: PALETTE[idx % PALETTE.length],
}));
const rawDays: DayRaw[] = dataJson.data;

export const ABChart: React.FC = () => {
  const [dark, setDark] = useState<boolean>(false);
  const [granularity, setGranularity] = useState<'day' | 'week'>('day');
  const [lineStyle, setLineStyle] = useState<LineStyle>('curve-cardinal');
  const [activeIds, setActiveIds] = useState<string[]>(variations.map((v) => v.id));
  const [visibleIndexRange, setVisibleIndexRange] = useState<{ start: number; end: number } | null>(
    null,
  );
  const [resetSpin, setResetSpin] = useState(false);
  const resetSpinTimeout = useRef<number | null>(null);

  const daily = useMemo(() => prepareDaily(rawDays, variations), []);
  const weekly = useMemo(() => aggregateWeek(rawDays, variations), []);
  const data = granularity === 'day' ? daily : weekly;

  useEffect(() => {
    setVisibleIndexRange({ start: 0, end: data.length - 1 });
  }, [data.length]);

  const visibleData = useMemo(() => {
    if (!visibleIndexRange) return data;
    return data.slice(visibleIndexRange.start, visibleIndexRange.end + 1);
  }, [data, visibleIndexRange]);

  const variationMap = useMemo(() => {
    const m: Record<string, string> = {};
    variations.forEach((v) => (m[v.id] = v.name));
    return m;
  }, []);

  const yDomain = useMemo<[number, number]>(() => {
    let min = Number.POSITIVE_INFINITY;
    let max = Number.NEGATIVE_INFINITY;
    visibleData.forEach((d) => {
      activeIds.forEach((id) => {
        const v = d[id] as number | null | undefined;
        if (typeof v === 'number') {
          if (v < min) min = v;
          if (v > max) max = v;
        }
      });
    });
    if (!isFinite(min)) min = 0;
    if (!isFinite(max)) max = 100;
    const pad = Math.max(2, (max - min) * 0.12);
    return [Math.max(0, Math.floor(min - pad)), Math.ceil(max + pad)];
  }, [visibleData, activeIds]);

  const toggleVariation = useCallback((id: string) => {
    setActiveIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((x) => x !== id);
      }
      return [...prev, id];
    });
  }, []);

  const zoomIn = useCallback(() => {
    if (!visibleIndexRange) return;
    const { start, end } = visibleIndexRange;
    const len = end - start + 1;
    if (len <= 3) return;
    const newLen = Math.max(3, Math.floor(len * 0.6));
    const mid = Math.floor((start + end) / 2);
    let ns = Math.max(0, mid - Math.floor(newLen / 2));
    const ne = Math.min(data.length - 1, ns + newLen - 1);
    if (ne - ns + 1 < newLen) ns = Math.max(0, ne - newLen + 1);
    setVisibleIndexRange({ start: ns, end: ne });
  }, [visibleIndexRange, data.length]);

  const zoomOut = useCallback(() => {
    if (!visibleIndexRange) return;
    const { start, end } = visibleIndexRange;
    const len = end - start + 1;
    const newLen = Math.min(
      data.length,
      Math.max(len + Math.ceil(len * 0.6), Math.floor(len / 0.6)),
    );
    const ns = Math.max(0, Math.floor(start - (newLen - len) / 2));
    const ne = Math.min(data.length - 1, ns + newLen - 1);
    setVisibleIndexRange({ start: ns, end: ne });
  }, [visibleIndexRange, data.length]);

  const resetZoom = useCallback(() => {
    setVisibleIndexRange({ start: 0, end: data.length - 1 });
  }, [data.length]);

  const exportPNG = useCallback(() => {
    const a = document.createElement('a');
    a.href = exportPng;
    a.download = 'export.png';
    a.click();
  }, []);

  useEffect(() => {
    if (dark) document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
  }, [dark]);

  const formatTick = useCallback(
    (value: string) => {
      if (granularity === 'day') {
        const d = new Date(value);
        if (!isNaN(d.getTime())) return String(d.getDate()).padStart(2, '0');
        return value;
      }
      if (typeof value === 'string' && value.includes('—')) {
        const parts = value.split('—').map((s) => s.trim());
        const d1 = new Date(parts[0]);
        const d2 = new Date(parts[1]);
        if (!isNaN(d1.getTime()) && !isNaN(d2.getTime())) {
          return `${String(d1.getDate()).padStart(2, '0')}-${String(d2.getDate()).padStart(2, '0')}`;
        }
        return value;
      }
      const d = new Date(value);
      if (!isNaN(d.getTime())) return String(d.getDate()).padStart(2, '0');
      return value;
    },
    [granularity],
  );

  const getType = useCallback((style: LineStyle) => {
    switch (style) {
      case 'curve-cardinal':
        return 'natural';
      case 'straight-linear':
        return 'linear';
      case 'area':
        return 'monotone';
      case 'shadow':
        return 'monotone';
      default:
        return 'monotone';
    }
  }, []);

  const colorMap = useMemo<Record<string, string>>(
    () => ({
      '0': dark ? '#c2c2ccff' : '#46464F',
      '10001': '#3838E7',
      '10002': '#FF8346',
      '10003': '#DF57BC',
    }),
    [dark],
  );

  const onResetClick = useCallback(() => {
    if (resetSpin) return;
    setResetSpin(true);
    resetZoom();
    if (resetSpinTimeout.current) {
      window.clearTimeout(resetSpinTimeout.current);
    }
    resetSpinTimeout.current = window.setTimeout(() => {
      setResetSpin(false);
      resetSpinTimeout.current = null;
    }, 500);
  }, [resetSpin, resetZoom]);

  useEffect(() => {
    return () => {
      if (resetSpinTimeout.current) window.clearTimeout(resetSpinTimeout.current);
    };
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Controls
              side="left"
              variations={variations.map((v) => ({ id: v.id, name: v.name }))}
              activeIds={activeIds}
              onToggleVariation={toggleVariation}
              granularity={granularity}
              onGranularity={(g) => {
                setGranularity(g);
                resetZoom();
              }}
              lineStyle={lineStyle}
              onLineStyle={(s) => setLineStyle(s)}
            />
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Controls
              side="right"
              variations={variations.map((v) => ({ id: v.id, name: v.name }))}
              activeIds={activeIds}
              onToggleVariation={toggleVariation}
              granularity={granularity}
              onGranularity={(g) => {
                setGranularity(g);
                resetZoom();
              }}
              lineStyle={lineStyle}
              onLineStyle={(s) => setLineStyle(s)}
            />

            <button
              className={`${styles.iconBtn} ${styles.exportBtn}`}
              onClick={exportPNG}
              title="Export PNG"
            >
              <ExportPngIcon
                style={{ color: dark ? '#c2c2ccff' : '#5E5D67' }}
                width={11}
                height={11}
              />
            </button>

            <div className={styles.zoomBlock}>
              <button
                className={`${styles.minus} ${styles.zoomBtn}`}
                onClick={zoomOut}
                aria-label="Zoom out"
              >
                −
              </button>
              <button
                className={`${styles.plus} ${styles.zoomBtn}`}
                onClick={zoomIn}
                aria-label="Zoom in"
              >
                +
              </button>
            </div>

            <button
              className={`${styles.iconBtn} ${styles.resetBtn} ${resetSpin ? styles.spin : ''}`}
              onClick={onResetClick}
              title="Reset zoom"
            >
              <ResetZoomIcon
                style={{ color: dark ? '#c2c2ccff' : '#5E5D67' }}
                width={11}
                height={11}
                className={`${resetSpin ? styles.spinningIcon : ''}`}
              />
            </button>

            <ThemeToggle dark={dark} onToggle={() => setDark((d) => !d)} />
          </div>
        </div>

        <div id="recharts-chart-wrapper" className={styles.chartWrap}>
          <ResponsiveContainer width="100%" height="100%">
            {lineStyle === 'area' ? (
              <AreaChart data={visibleData} margin={{ top: 12, right: 42, left: 12, bottom: 16 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={dark ? 'rgba(255,255,255,0.04)' : '#eceff5'}
                />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatTick}
                  tick={{ fill: dark ? '#9aa6c0' : '#6b7280' }}
                  interval="preserveStartEnd"
                  padding={{ left: 10, right: 10 }}
                />
                <YAxis
                  domain={yDomain}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: dark ? '#9aa6c0' : '#6b7280' }}
                  width={64}
                />
                <Tooltip
                  content={
                    <CustomTooltip
                      variations={variations}
                      winnerIconPath={winnerIcon}
                      calendarIconPath={calendarIcon}
                    />
                  }
                  cursor={{
                    stroke: dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
                    strokeWidth: 1,
                  }}
                />
                <Legend
                  formatter={(value: string) => variationMap[value] ?? value}
                  verticalAlign="top"
                  align="right"
                  wrapperStyle={{ color: dark ? '#cbd5e1' : '#111827' }}
                />

                {variations.map((v) =>
                  !activeIds.includes(v.id) ? null : (
                    <Area
                      key={v.id}
                      dataKey={v.id}
                      type="monotone"
                      stroke={colorMap[v.id] ?? v.color}
                      fill={colorMap[v.id] ?? v.color}
                      fillOpacity={0.1}
                      strokeWidth={1.25}
                      dot={false}
                      isAnimationActive
                      animationDuration={1500}
                      animationEasing="ease"
                      connectNulls
                    />
                  ),
                )}
              </AreaChart>
            ) : lineStyle === 'shadow' ? (
              <ComposedChart
                data={visibleData}
                margin={{ top: 12, right: 42, left: 12, bottom: 16 }}
              >
                <defs>
                  <linearGradient id="shadowFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="currentColor" stopOpacity={0.35} />
                    <stop offset="60%" stopColor="currentColor" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="currentColor" stopOpacity={0.02} />
                  </linearGradient>
                  <filter id="shadowBlur" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={dark ? 'rgba(255,255,255,0.04)' : '#eceff5'}
                />
                <XAxis dataKey="date" tickFormatter={formatTick} />
                <YAxis domain={yDomain} tickFormatter={(v) => `${v}%`} />
                <Tooltip
                  content={
                    <CustomTooltip
                      variations={variations}
                      winnerIconPath={winnerIcon}
                      calendarIconPath={calendarIcon}
                    />
                  }
                />
                <Legend
                  formatter={(v) => variationMap[v] ?? v}
                  verticalAlign="top"
                  align="right"
                  wrapperStyle={{ color: dark ? '#cbd5e1' : '#111827' }}
                />

                {variations.map((v) =>
                  !activeIds.includes(v.id) ? null : (
                    <ShadowLine key={v.id} dataKey={v.id} color={colorMap[v.id] ?? v.color} />
                  ),
                )}
              </ComposedChart>
            ) : (
              <LineChart data={visibleData} margin={{ top: 12, right: 42, left: 12, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={dark ? '#19191aff' : '#eceff5'} />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatTick}
                  tick={{ fill: dark ? '#9aa6c0' : '#806b70ff' }}
                  interval="preserveStartEnd"
                  padding={{ left: 10, right: 10 }}
                />
                <YAxis
                  domain={yDomain}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: dark ? '#9aa6c0' : '#806b6bff' }}
                  width={64}
                />
                <Tooltip
                  content={
                    <CustomTooltip
                      variations={variations}
                      winnerIconPath={winnerIcon}
                      calendarIconPath={calendarIcon}
                    />
                  }
                  cursor={{
                    stroke: dark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
                    strokeWidth: 1,
                  }}
                />
                <Legend
                  formatter={(value: string) => variationMap[value] ?? value}
                  layout="horizontal"
                  verticalAlign="top"
                  align="right"
                  wrapperStyle={{ color: dark ? '#e1cbcbff' : '#111827' }}
                />

                {variations.map((v) =>
                  !activeIds.includes(v.id) ? null : (
                    <Line
                      key={v.id}
                      dataKey={v.id}
                      stroke={colorMap[v.id] ?? v.color}
                      strokeWidth={1.25}
                      dot={false}
                      type={getType(lineStyle) as 'linear' | 'monotone' | 'natural'}
                      connectNulls
                    />
                  ),
                )}
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ABChart;
