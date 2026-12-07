"use client";

import styles from "./filter-pills.module.css";

interface FilterPillOption {
  value: string;
  label: string;
  count: number;
}

interface FilterPillsProps {
  options: readonly FilterPillOption[];
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  controls: string;
  disabled?: boolean;
}

export function FilterPills({ options, value, onValueChange, label, controls, disabled = false }: FilterPillsProps) {
  return (
    <div role="group" aria-label={label} className={`${styles.group} font-mono`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          value={option.value}
          disabled={disabled}
          onClick={() => onValueChange(option.value)}
          aria-pressed={option.value === value}
          aria-controls={controls}
          className={styles.pill}
        >
          <span className={styles.label}>{option.label}</span>
          <span className={styles.count}>{option.count}</span>
        </button>
      ))}
    </div>
  );
}
