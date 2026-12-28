import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import styles from './AppLayout.module.css';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import MonthSelector from '../dashboard/MonthSelector';
import Toast from '../ui/Toast';
import ConfirmModal from '../ui/ConfirmModal';
import { useAuth } from '../../contexts/AuthContext';
import { usePeriod } from '../../contexts/PeriodContext';
import { useToast } from '../../contexts/ToastContext';

const PERIOD_ROUTES = ['/dashboard', '/salary', '/expense'];

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const { logout } = useAuth();
  const { periodOptions, selectedSalaryId, setSelectedSalaryId } = usePeriod();
  const { info } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const showPeriodSelector = PERIOD_ROUTES.includes(location.pathname);

  const handleConfirmLogout = async () => {
    setLogoutLoading(true);
    try {
      await logout();
      setShowLogoutConfirm(false);
      info('Anda telah keluar dari Pocketour.', 'Sampai Jumpa');
      navigate('/login');
    } finally {
      setLogoutLoading(false);
    }
  };

  return (
    <div className={styles.layoutWrapper}>
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onRequestLogout={() => setShowLogoutConfirm(true)}
      />

      <div className={styles.mainContainer}>
        <TopBar
          onOpenSidebar={() => setSidebarOpen(true)}
          showPeriodSelector={showPeriodSelector}
        />

        {showPeriodSelector && periodOptions.length > 0 && (
          <div className={styles.mobilePeriodBar}>
            <MonthSelector
              salaries={periodOptions}
              selectedSalaryId={selectedSalaryId}
              onSelectSalary={setSelectedSalaryId}
              variant="mobileBar"
            />
          </div>
        )}

        <main className={styles.contentArea}>
          <Outlet />
        </main>
      </div>

      {/* Toast Notifier */}
      <Toast />

      {/* Logout Confirmation Modal */}
      <ConfirmModal
        isOpen={showLogoutConfirm}
        title="Konfirmasi Keluar"
        message="Apakah Anda yakin ingin keluar dari akun Pocketour?"
        confirmText="Ya, Keluar"
        cancelText="Batal"
        isDanger={true}
        isLoading={logoutLoading}
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </div>
  );
}
