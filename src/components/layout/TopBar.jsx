import React from 'react';
import styles from './TopBar.module.css';
import { Menu, Users, ShieldCheck, Eye } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useProfile } from '../../contexts/ProfileContext';
import { usePeriod } from '../../contexts/PeriodContext';
import { useToast } from '../../contexts/ToastContext';
import ThemeToggle from '../ui/ThemeToggle';
import MonthSelector from '../dashboard/MonthSelector';

export default function TopBar({ onOpenSidebar, showPeriodSelector = false }) {
  const { currentUser } = useAuth();
  const { profiles, activeProfile, selectProfile, isEditor, roleLabel } = useProfile();
  const { periodOptions, selectedSalaryId, setSelectedSalaryId } = usePeriod();
  const { success } = useToast();

  const handleQuickSwitchProfile = () => {
    if (!profiles || profiles.length < 2) return;

    const currentIndex = profiles.findIndex(
      (p) =>
        activeProfile &&
        (p.id === activeProfile.id ||
          p.email.toLowerCase() === activeProfile.email.toLowerCase())
    );
    const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % profiles.length : 0;
    const nextProfile = profiles[nextIndex];
    if (!nextProfile) return;

    const nextIsEditor = Boolean(
      currentUser &&
        currentUser.email.toLowerCase() === nextProfile.email.toLowerCase()
    );
    const nextRoleLabel = nextIsEditor ? 'Editor' : 'Pelihat';

    selectProfile(nextProfile);
    success(
      `Berhasil beralih ke profil ${nextProfile.fullName} (${nextRoleLabel}).`,
      'Profil Diganti'
    );
  };

  const nextProfile =
    profiles && profiles.length >= 2
      ? profiles[
          ((profiles.findIndex(
            (p) =>
              activeProfile &&
              (p.id === activeProfile.id ||
                p.email.toLowerCase() === activeProfile.email.toLowerCase())
          ) +
            1) %
            profiles.length +
            profiles.length) %
            profiles.length
        ]
      : null;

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

        <button
          type="button"
          onClick={handleQuickSwitchProfile}
          className={styles.switchProfileBtn}
          disabled={!nextProfile}
          title={nextProfile ? `Ganti ke ${nextProfile.fullName}` : 'Ganti Profil'}
        >
          <Users size={16} />
          <span className={styles.switchText}>Ganti Profil</span>
        </button>

        <ThemeToggle />
      </div>
    </header>
  );
}
