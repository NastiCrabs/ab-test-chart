import React from 'react';
import styles from './ABChart.module.scss';
import { CustomTooltipProps, TooltipPayloadItem } from './types';
import winnerIcon from '../../assets/generalbest.svg';

export const CustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
  variations,
  winnerIconPath = winnerIcon,
  calendarIconPath,
}) => {
  if (!active || !payload || !payload.length) return null;

  const unique = Array.from(
    new Map(payload.map((p) => [String((p as TooltipPayloadItem).dataKey), p])).values(),
  ) as TooltipPayloadItem[];

  const decorated = unique.map((u) => {
    const num = typeof u.value === 'number' ? u.value : Number(u.value ?? 0);
    return { raw: u, num };
  });
  decorated.sort((a, b) => b.num - a.num);
  const max = decorated.length ? decorated[0].num : 0;

  const formatLabel = (lab?: string) => {
    if (!lab) return '';
    if (lab.includes('—')) {
      const parts = lab.split('—').map((s) => s.trim());
      const d1 = new Date(parts[0]);
      const d2 = new Date(parts[1]);
      if (!isNaN(d1.getTime()) && !isNaN(d2.getTime())) {
        return `${d1.toLocaleDateString('en-GB')} — ${d2.toLocaleDateString('en-GB')}`;
      }
      return lab;
    }
    const d = new Date(lab);
    if (!isNaN(d.getTime())) return d.toLocaleDateString('en-GB');
    return lab;
  };

  return (
    <div className={styles.customTooltip}>
      <div className={styles.tooltipHeader}>
        <img
          src={calendarIconPath}
          alt="calendar"
          className={styles.invertOnDark}
          style={{ width: 14, height: 14, marginRight: 8 }}
        />
        {formatLabel(label)}
      </div>

      {decorated.map(({ raw, num }) => {
        const variationName = variations.find((v) => v.id === raw.dataKey)?.name ?? raw.dataKey;
        const isWinner = num === max;
        return (
          <div key={raw.dataKey} className={styles.tooltipRow}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span
                style={{ width: 8, height: 8, background: raw.stroke ?? '#999', borderRadius: 6 }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {variationName}
                {isWinner && (
                  <img
                    src={winnerIconPath}
                    className={`${styles.tooltipWinner} ${styles.invertOnDark}`}
                    alt="winner"
                  />
                )}
              </div>
            </div>
            <div>{num.toFixed(2)}%</div>
          </div>
        );
      })}
    </div>
  );
};

export default CustomTooltip;
