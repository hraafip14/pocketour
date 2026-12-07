import React, { useState, useMemo } from 'react';
import styles from './SalaryPage.module.css';
import { useSalary } from '../hooks/useSalary';
import { useProfile } from '../contexts/ProfileContext';
import { useToast } from '../contexts/ToastContext';
import MonthSelector from '../components/dashboard/MonthSelector';
import SalaryCard from '../components/salary/SalaryCard';
import PassiveIncomeCard from '../components/salary/PassiveIncomeCard';
import ConfirmModal from '../components/ui/ConfirmModal';
import EmptyState from '../components/ui/EmptyState';
import { Wallet, Info, Sparkles } from 'lucide-react';

export default function SalaryPage() {
  const { isEditor, roleLabel } = useProfile();
  const {
    salaries,
    loading,
    updateBaseSalary,
    updatePaydayDate,
    addIncentive,
    deleteIncentive,
    addPassiveIncome,
    deletePassiveIncome,
    calculateTotalSalary,
    calculatePassiveIncomeTotal,
  } = useSalary();

  const { success, error: toastError } = useToast();

  // State bulan terpilih
  const [selectedSalaryId, setSelectedSalaryId] = useState(null);

  // State modal konfirmasi hapus insentif
  const [targetToDelete, setTargetToDelete] = useState(null); // { salaryId, incentive }
  const [isDeleting, setIsDeleting] = useState(false);

  // State modal konfirmasi hapus passive income
  const [passiveToDelete, setPassiveToDelete] = useState(null); // { salaryId, item }
  const [isDeletingPassive, setIsDeletingPassive] = useState(false);

  // Gaji bulan terpilih
  const currentSalary = useMemo(() => {
    if (!salaries || salaries.length === 0) return null;
    if (selectedSalaryId) {
      const found = salaries.find((s) => s.id === selectedSalaryId);
      if (found) return found;
    }
    return salaries[0];
  }, [salaries, selectedSalaryId]);

  const handleUpdateBase = async (salaryId, newAmount) => {
    try {
      await updateBaseSalary(salaryId, newAmount);
      success('Gaji pokok berhasil diperbarui.');
    } catch (err) {
      toastError(err.message || 'Gagal memperbarui gaji pokok.');
    }
  };

  const handleUpdatePaydayDate = async (salaryId, newDate) => {
    try {
      await updatePaydayDate(salaryId, newDate);
      success(newDate ? 'Tanggal gajian berhasil diatur.' : 'Tanggal gajian telah dikosongkan.');
    } catch (err) {
      toastError(err.message || 'Gagal mengatur tanggal gajian.');
    }
  };

  const handleAddIncentive = async (salaryId, label, amount) => {
    try {
      await addIncentive(salaryId, label, amount);
      success(`Insentif "${label}" berhasil ditambahkan.`);
    } catch (err) {
      toastError(err.message || 'Gagal menambahkan insentif.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!targetToDelete) return;
    setIsDeleting(true);
    try {
      await deleteIncentive(targetToDelete.salaryId, targetToDelete.incentive.id);
      success(`Insentif "${targetToDelete.incentive.label}" berhasil dihapus.`);
      setTargetToDelete(null);
    } catch (err) {
      toastError(err.message || 'Gagal menghapus insentif.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddPassiveIncome = async (salaryId, label, amount, date, allocations) => {
    try {
      await addPassiveIncome(salaryId, label, amount, date, allocations);
      success(`Passive income "${label}" berhasil ditambahkan.`);
    } catch (err) {
      toastError(err.message || 'Gagal menambahkan passive income.');
    }
  };

  const handleConfirmDeletePassive = async () => {
    if (!passiveToDelete) return;
    setIsDeletingPassive(true);
    try {
      await deletePassiveIncome(passiveToDelete.salaryId, passiveToDelete.item.id);
      success(`Passive income "${passiveToDelete.item.label}" berhasil dihapus.`);
      setPassiveToDelete(null);
    } catch (err) {
      toastError(err.message || 'Gagal menghapus passive income.');
    } finally {
      setIsDeletingPassive(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Manajemen Gaji</h1>
          <p className={styles.subtitle}>
            Kelola gaji pokok dan daftar insentif/tunjangan per periode bulanan.
          </p>
        </div>

        {!isEditor && (
          <div className={styles.readOnlyBanner}>
            <Info size={16} />
            <span>Mode {roleLabel} (Hanya-baca): Anda tidak dapat mengubah data gaji ini.</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className={styles.loadingWrap}>
          <div className={styles.loadingSpinner} />
          <p>Memuat data gaji...</p>
        </div>
      ) : !currentSalary ? (
        <EmptyState
          icon={Wallet}
          title="Belum ada data gaji"
          description="Data gaji untuk profil ini belum dibuat."
        />
      ) : (
        <>
          <div className={styles.selectorSection}>
            <MonthSelector
              salaries={salaries}
              selectedSalaryId={currentSalary.id}
              onSelectSalary={(id) => setSelectedSalaryId(id)}
            />
          </div>

          <div className={styles.cardsGrid}>
            <div className={styles.incomeSection}>
              <SalaryCard
                key={currentSalary.id}
                salary={currentSalary}
                isEditor={isEditor}
                totalSalary={calculateTotalSalary(currentSalary)}
                onUpdateBaseSalary={handleUpdateBase}
                onUpdatePaydayDate={handleUpdatePaydayDate}
                onAddIncentive={handleAddIncentive}
                onDeleteIncentiveRequest={(inc) =>
                  setTargetToDelete({ salaryId: currentSalary.id, incentive: inc })
                }
              />
            </div>

            <div className={styles.incomeSection}>
              <PassiveIncomeCard
                key={`passive-${currentSalary.id}`}
                salary={currentSalary}
                isEditor={isEditor}
                totalPassiveIncome={calculatePassiveIncomeTotal(currentSalary)}
                onAddPassiveIncome={handleAddPassiveIncome}
                onDeletePassiveIncomeRequest={(item) =>
                  setPassiveToDelete({ salaryId: currentSalary.id, item })
                }
              />
            </div>
          </div>
        </>
      )}

      {/* Modal Konfirmasi Hapus Insentif */}
      <ConfirmModal
        isOpen={!!targetToDelete}
        title="Hapus Insentif"
        message={`Apakah Anda yakin ingin menghapus "${targetToDelete?.incentive?.label}" sebesar ${targetToDelete ? targetToDelete.incentive.amount : ''}?`}
        confirmText="Ya, Hapus"
        cancelText="Batal"
        isDanger={true}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTargetToDelete(null)}
      />

      {/* Modal Konfirmasi Hapus Passive Income */}
      <ConfirmModal
        isOpen={!!passiveToDelete}
        title="Hapus Passive Income"
        message={`Apakah Anda yakin ingin menghapus passive income "${passiveToDelete?.item?.label}"?`}
        confirmText="Ya, Hapus"
        cancelText="Batal"
        isDanger={true}
        isLoading={isDeletingPassive}
        onConfirm={handleConfirmDeletePassive}
        onCancel={() => setPassiveToDelete(null)}
      />
    </div>
  );
}
