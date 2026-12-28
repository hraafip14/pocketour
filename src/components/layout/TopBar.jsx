import React from 'react';
import styles from './TopBar.module.css';
import { Menu, Users, ShieldCheck, Eye } from 'lucide-react';
import { useProfile } from '../../contexts/ProfileContext';
import { usePeriod } from '../../contexts/PeriodContext';
import { Link } from 'react-router-dom';
import ThemeToggle from '../ui/ThemeToggle';
import MonthSelector from '../dashboard/MonthSelector';

export default function TopBar({ onOpenSidebar, showPeriodSelector = false }) {
  const { activeProfile, isEditor, roleLabel } = useProfile();
  const { periodOptions, selectedSalaryId, setSelectedSalaryId } = usePeriod();

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        <button
          className={styles.menuBtn}
          onClick={onOpenSidebar}
          aria-label="Buka menu"
        >
          <Menu size={22} />
        </button>
        <span className={styles.brandTitleMobile}>Pocketour</span>

        {showPeriodSelector && periodOptions.length > 0 && (
          <div className={styles.periodSelectorDesktop}>
            <MonthSelector
              salaries={periodOptions}
              selectedSalaryId={selectedSalaryId}
              onSelectSalary={setSelectedSalaryId}
              variant="compact"
            />
          </div>
        )}
      </div>

      <div className={styles.right}>
        {activeProfile && (
          <div className={styles.profileBadge}>
            <div className={`${styles.roleIndicator} ${isEditor ? styles.editorDot : styles.viewerDot}`}>
              {isEditor ? <ShieldCheck size={13} /> : <Eye size={13} />}
              <span>{roleLabel}</span>
            </div>
            <span className={styles.profileNameDesktop}>
              {activeProfile.fullName}
            </span>
          </div>
        )}

        <Link to="/profiles" className={styles.switchProfileBtn} title="Ganti Profil">
          <Users size={16} />
          <span className={styles.switchText}>Ganti Profil</span>
        </Link>

        <ThemeToggle />
      </div>
    </header>
  );
}
