import React, { useState, useMemo } from 'react';
import styles from './ExpensePage.module.css';
import { useSalary } from '../hooks/useSalary';
import { useExpense } from '../hooks/useExpense';
import { useProfile } from '../contexts/ProfileContext';
import { useToast } from '../contexts/ToastContext';
import MonthSelector from '../components/dashboard/MonthSelector';
import ExpenseCard from '../components/expense/ExpenseCard';
import ConfirmModal from '../components/ui/ConfirmModal';
import EmptyState from '../components/ui/EmptyState';
import { Receipt, Info } from 'lucide-react';

export default function ExpensePage() {
  const { isEditor, roleLabel } = useProfile();
  const {
    salaries,
    loading: salaryLoading,
    calculateTotalSalary,
    calculatePassiveIncomeTotal,
  } = useSalary();
  const {
    expenseData,
    loading: expenseLoading,
    updatePocketPercentages,
    addExpense,
    deleteExpense,
  } = useExpense(salaries);

  const { success, error: toastError } = useToast();

  // State bulan terpilih
  const [selectedSalaryId, setSelectedSalaryId] = useState(null);

  // State modal konfirmasi hapus pengeluaran
  const [targetToDelete, setTargetToDelete] = useState(null); // { salaryId, pocketId, expense }
  const [isDeleting, setIsDeleting] = useState(false);

  // Gaji bulan terpilih
  const currentSalary = useMemo(() => {
    if (!salaries || salaries.length === 0) return null;
    if (selectedSalaryId) {
      const found = salaries.find((s) => s.id === selectedSalaryId);
      if (found) return found;
    }
    return salaries[0];
  }, [salaries, selectedSalaryId]);

  const handleUpdatePercentages = async (salaryId, updatedPockets) => {
    try {
      await updatePocketPercentages(salaryId, updatedPockets);
      success('Pembagian persentase kantong berhasil disimpan.');
    } catch (err) {
      toastError(err.message || 'Gagal mengubah persentase kantong.');
    }
  };

  const handleAddExpense = async (salaryId, pocketId, label, amount, date) => {
    try {
      await addExpense(salaryId, pocketId, label, amount, date);
      success(`Pengeluaran "${label}" berhasil dicatat.`);
    } catch (err) {
      toastError(err.message || 'Gagal mencatat pengeluaran.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!targetToDelete) return;
    setIsDeleting(true);
    try {
      await deleteExpense(
        targetToDelete.salaryId,
        targetToDelete.pocketId,
        targetToDelete.expense.id
      );
      success(`Pengeluaran "${targetToDelete.expense.label}" berhasil dihapus.`);
      setTargetToDelete(null);
    } catch (err) {
      toastError(err.message || 'Gagal menghapus pengeluaran.');
    } finally {
      setIsDeleting(false);
    }
  };

  const isLoading = salaryLoading || expenseLoading;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Pos & Kantong Pengeluaran</h1>
          <p className={styles.subtitle}>
            Alokasikan gaji ke dalam 3 kantong (Kebutuhan, Jajan, Investasi) dan catat setiap transaksi.
          </p>
        </div>

        {!isEditor && (
          <div className={styles.readOnlyBanner}>
            <Info size={16} />
            <span>Mode {roleLabel} (Hanya-baca): Anda tidak dapat menambah/mengubah data pengeluaran.</span>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className={styles.loadingWrap}>
          <div className={styles.loadingSpinner} />
          <p>Memuat kantong pengeluaran...</p>
        </div>
      ) : !currentSalary ? (
        <EmptyState
          icon={Receipt}
          title="Belum ada data gaji"
          description="Silakan isi data gaji terlebih dahulu di menu Gaji."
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
            <ExpenseCard
              key={currentSalary.id}
              salary={currentSalary}
              totalSalary={calculateTotalSalary(currentSalary)}
              totalIncome={
                calculateTotalSalary(currentSalary) +
                calculatePassiveIncomeTotal(currentSalary)
              }
              pockets={expenseData[currentSalary.id] || []}
              isEditor={isEditor}
              onUpdatePercentages={handleUpdatePercentages}
              onAddExpense={handleAddExpense}
              onDeleteExpenseRequest={(salaryId, pocketId, exp) =>
                setTargetToDelete({ salaryId, pocketId, expense: exp })
              }
            />
          </div>
        </>
      )}

      {/* Modal Konfirmasi Hapus Pengeluaran */}
      <ConfirmModal
        isOpen={!!targetToDelete}
        title="Hapus Catatan Pengeluaran"
        message={`Apakah Anda yakin ingin menghapus catatan "${targetToDelete?.expense?.label}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Ya, Hapus"
        cancelText="Batal"
        isDanger={true}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTargetToDelete(null)}
      />
    </div>
  );
}
