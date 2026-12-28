import React from 'react';
import styles from './MonthSelector.module.css';
import { formatMonthYear } from '../../utils/formatters';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

export default function MonthSelector({
  salaries = [],
  selectedSalaryId,
  onSelectSalary,
  variant = 'default', // 'default' | 'compact' | 'mobileBar'
}) {
  if (!salaries.length) return null;

  const currentIndex = salaries.findIndex((s) => s.id === selectedSalaryId);
  const safeIndex = currentIndex >= 0 ? currentIndex : 0;
  const currentSalary = salaries[safeIndex];

  const handlePrev = () => {
    if (safeIndex < salaries.length - 1) {
      onSelectSalary(salaries[safeIndex + 1].id);
    }
  };

  const handleNext = () => {
    if (safeIndex > 0) {
      onSelectSalary(salaries[safeIndex - 1].id);
    }
  };

  const isCompact = variant === 'compact';
  const isMobileBar = variant === 'mobileBar';

  if (isCompact) {
    return (
      <div className={styles.compactContainer}>
        <button
          className={styles.compactNavBtn}
          onClick={handlePrev}
          disabled={safeIndex >= salaries.length - 1}
          title="Bulan Sebelumnya"
          aria-label="Bulan Sebelumnya"
        >
          <ChevronLeft size={16} />
        </button>

        <div className={styles.compactSelectWrap}>
          <Calendar size={15} className={styles.icon} />
          <select
            className={styles.compactDropdown}
            value={currentSalary.id}
            onChange={(e) => onSelectSalary(e.target.value)}
            aria-label="Pilih bulan"
          >
            {salaries.map((s) => (
              <option key={s.id} value={s.id}>
                {formatMonthYear(s.month, s.year)}
              </option>
            ))}
          </select>
        </div>

        <button
          className={styles.compactNavBtn}
          onClick={handleNext}
          disabled={safeIndex <= 0}
          title="Bulan Berikutnya"
          aria-label="Bulan Berikutnya"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className={`${styles.container} ${isMobileBar ? styles.mobileBarContainer : ''}`}>
      <div className={styles.navWrap}>
        <button
          className={styles.navBtn}
          onClick={handlePrev}
          disabled={safeIndex >= salaries.length - 1}
          title="Bulan Sebelumnya"
          aria-label="Bulan Sebelumnya"
        >
          <ChevronLeft size={18} />
        </button>

        <div className={styles.currentMonth}>
          <Calendar size={isMobileBar ? 16 : 18} className={styles.icon} />
          <span className={styles.monthText}>
            {formatMonthYear(currentSalary.month, currentSalary.year)}
          </span>
        </div>

        <button
          className={styles.navBtn}
          onClick={handleNext}
          disabled={safeIndex <= 0}
          title="Bulan Berikutnya"
          aria-label="Bulan Berikutnya"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {!isMobileBar && (
        <div className={styles.selectWrap}>
          <select
            className={styles.dropdown}
            value={currentSalary.id}
            onChange={(e) => onSelectSalary(e.target.value)}
          >
            {salaries.map((s) => (
              <option key={s.id} value={s.id}>
                {formatMonthYear(s.month, s.year)}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
