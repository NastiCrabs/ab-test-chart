import React, { useEffect, useRef, useState } from 'react';
import styles from './Controls.module.scss';

import vectorIcon from '../../assets/Vector.svg';

type Variation = { id: string; name: string };

interface Props {
  side?: 'left' | 'right' | 'both';

  variations: Variation[];
  activeIds: string[];
  onToggleVariation: (id: string) => void;

  granularity: 'day' | 'week';
  onGranularity: (g: 'day' | 'week') => void;

  lineStyle: 'curve-cardinal' | 'straight-linear' | 'area' | 'shadow';
  onLineStyle: (s: Props['lineStyle']) => void;
}

export const Controls: React.FC<Props> = ({
  side = 'both',
  variations,
  activeIds,
  onToggleVariation,
  granularity,
  onGranularity,
  lineStyle,
  onLineStyle,
}) => {
  const [openVar, setOpenVar] = useState(false);
  const [openGran, setOpenGran] = useState(false);
  const [openLine, setOpenLine] = useState(false);
  const refVar = useRef<HTMLDivElement | null>(null);
  const refGran = useRef<HTMLDivElement | null>(null);
  const refLine = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (refVar.current && !refVar.current.contains(e.target as Node)) setOpenVar(false);
      if (refGran.current && !refGran.current.contains(e.target as Node)) setOpenGran(false);
      if (refLine.current && !refLine.current.contains(e.target as Node)) setOpenLine(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const Left = () => (
    <>
      <div className={styles.dropdown} ref={refVar}>
        <button
          className={styles.dropBtn}
          onClick={() => setOpenVar((o) => !o)}
          aria-expanded={openVar}
        >
          {activeIds.length === variations.length
            ? 'All variations selected'
            : `${activeIds.length} selected`}
          <img
            src={vectorIcon}
            className={`${styles.caret} ${openVar ? styles.caretOpen : ''} ${styles.invertOnDark}`}
            alt="VectorIcon"
          />
        </button>
        {openVar && (
          <div className={styles.menu}>
            {variations.map((v) => (
              <label key={v.id} className={styles.menuItem}>
                <input
                  type="checkbox"
                  checked={activeIds.includes(v.id)}
                  onChange={() => onToggleVariation(v.id)}
                />
                <span>{v.name}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className={styles.dropdown} ref={refGran}>
        <button
          className={styles.dropBtn}
          onClick={() => setOpenGran((o) => !o)}
          aria-expanded={openGran}
        >
          {granularity === 'day' ? 'Day' : 'Week'}
          <img
            src={vectorIcon}
            className={`${styles.caret} ${openGran ? styles.caretOpen : ''} ${styles.invertOnDark}`}
            alt="VectorIcon"
          />
        </button>
        {openGran && (
          <div className={styles.menu}>
            <div
              className={styles.menuItem}
              onClick={() => {
                onGranularity('day');
                setOpenGran(false);
              }}
            >
              Day
            </div>
            <div
              className={styles.menuItem}
              onClick={() => {
                onGranularity('week');
                setOpenGran(false);
              }}
            >
              Week
            </div>
          </div>
        )}
      </div>
    </>
  );

  const Right = () => (
    <>
      <div className={styles.dropdown} ref={refLine}>
        <button
          className={styles.dropBtn}
          onClick={() => setOpenLine((o) => !o)}
          aria-expanded={openLine}
        >
          Line style: {lineStyle}
          <img
            src={vectorIcon}
            className={`${styles.caret} ${openLine ? styles.caretOpen : ''} ${styles.invertOnDark}`}
            alt="VectorIcon"
          />
        </button>
        {openLine && (
          <div className={styles.menu}>
            <div
              className={styles.menuItem}
              onClick={() => {
                onLineStyle('curve-cardinal');
                setOpenLine(false);
              }}
            >
              Curve (cardinal)
            </div>
            <div
              className={styles.menuItem}
              onClick={() => {
                onLineStyle('straight-linear');
                setOpenLine(false);
              }}
            >
              Straight (linear)
            </div>
            <div
              className={styles.menuItem}
              onClick={() => {
                onLineStyle('area');
                setOpenLine(false);
              }}
            >
              Area (fill)
            </div>
            <div
              className={styles.menuItem}
              onClick={() => {
                onLineStyle('shadow');
                setOpenLine(false);
              }}
            >
              Shadow
            </div>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div className={styles.controlsWrapper}>
      {(side === 'left' || side === 'both') && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Left />
        </div>
      )}
      {(side === 'right' || side === 'both') && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Right />
        </div>
      )}
    </div>
  );
};
