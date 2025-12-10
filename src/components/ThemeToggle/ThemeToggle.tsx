import React from 'react';
import styles from './ThemeToggle.module.scss';

export const ThemeToggle: React.FC<{ dark: boolean; onToggle: () => void }> = ({
  dark,
  onToggle,
}) => {
  return (
    <button className={styles.toggle} onClick={onToggle}>
      {dark ? 'Light' : 'Dark'}
    </button>
  );
};
