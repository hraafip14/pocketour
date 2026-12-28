import React, { useState } from 'react';
import styles from './PassiveIncomeCard.module.css';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { formatRupiah, formatMonthYear } from '../../utils/formatters';
import { Plus, Trash2, TrendingUp, Calendar } from 'lucide-react';

const POCKET_OPTIONS = ['Kebutuhan', 'Jajan', 'Investasi'];

export default function PassiveIncomeCard({
  salary,
  isEditor,
  totalPassiveIncome,
  onAddPassiveIncome,
  onDeletePassiveIncomeRequest,
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [allocations, setAllocations] = useState({
    Kebutuhan: { checked: false, percentage: 0 },
    Jajan: { checked: false, percentage: 0 },
    Investasi: { checked: false, percentage: 0 },
  });
  const [submitting, setSubmitting] = useState(false);

  const monthYearLabel = formatMonthYear(salary.month, salary.year);
  const passiveList = salary.passive_incomes || [];

  const checkedPockets = POCKET_OPTIONS.filter((name) => allocations[name].checked);

  const totalAllocatedPct = checkedPockets.reduce((sum, name) => {
    return sum + (Number(allocations[name].percentage) || 0);
  }, 0);

  const hasAtLeastOnePocket = checkedPockets.length >= 1;
  const allCheckedPositive = checkedPockets.every(
    (name) => Number(allocations[name].percentage) > 0
  );
  const isPctTotalValid =
    checkedPockets.length > 1
      ? Math.round(totalAllocatedPct) === 100
      : totalAllocatedPct > 0 && totalAllocatedPct <= 100;

  const isAllocationValid =
    hasAtLeastOnePocket && allCheckedPositive && isPctTotalValid;

  let allocationErrorMsg = '';
  if (!hasAtLeastOnePocket) {
    allocationErrorMsg = 'Wajib memilih minimal 1 kantong untuk mengalokasikan passive income.';
  } else if (totalAllocatedPct > 100) {
    allocationErrorMsg = 'Total persentase alokasi tidak boleh melebihi 100%.';
  } else if (!allCheckedPositive) {
    allocationErrorMsg = 'Persentase pada setiap kantong yang dipilih harus lebih dari 0%.';
  } else if (checkedPockets.length > 1 && Math.round(totalAllocatedPct) !== 100) {
    allocationErrorMsg =
      'Total persentase alokasi wajib tepat 100% jika memilih lebih dari satu kantong.';
  }

  const THREE_POCKET_DEFAULTS = {
    Kebutuhan: 50,
    Jajan: 30,
    Investasi: 20,
  };

  const handleTogglePocket = (name) => {
    setAllocations((prev) => {
      const nextCheckedState = {
        ...prev,
        [name]: {
          ...prev[name],
          checked: !prev[name].checked,
        },
      };

      const activeNames = POCKET_OPTIONS.filter((opt) => nextCheckedState[opt].checked);
      const updated = { ...nextCheckedState };

      if (activeNames.length === 0) {
        POCKET_OPTIONS.forEach((opt) => {
          updated[opt] = { checked: false, percentage: 0 };
        });
      } else if (activeNames.length === 1) {
        POCKET_OPTIONS.forEach((opt) => {
          updated[opt] = {
            checked: opt === activeNames[0],
            percentage: opt === activeNames[0] ? 100 : 0,
          };
        });
      } else if (activeNames.length === 2) {
        POCKET_OPTIONS.forEach((opt) => {
          const isChecked = activeNames.includes(opt);
          updated[opt] = {
            checked: isChecked,
            percentage: isChecked ? 50 : 0,
          };
        });
      } else if (activeNames.length === 3) {
        POCKET_OPTIONS.forEach((opt) => {
          updated[opt] = {
            checked: true,
            percentage: THREE_POCKET_DEFAULTS[opt],
          };
        });
      }

      return updated;
    });
  };

  const handlePctChange = (name, val) => {
    const num = Math.max(0, Math.min(100, Number(val) || 0));
    setAllocations((prev) => ({
      ...prev,
      [name]: {
        ...prev[name],
        percentage: num,
      },
    }));
  };

  const resetForm = () => {
    setLabel('');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setAllocations({
      Kebutuhan: { checked: false, percentage: 0 },
      Jajan: { checked: false, percentage: 0 },
      Investasi: { checked: false, percentage: 0 },
    });
    setIsAdding(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!label.trim() || !amount || !isAllocationValid) return;

    const selectedAllocations = POCKET_OPTIONS.filter(
      (name) => allocations[name].checked && Number(allocations[name].percentage) > 0
    ).map((name) => ({
      pocket_name: name,
      percentage: Number(allocations[name].percentage),
    }));

    setSubmitting(true);
    try {
      await onAddPassiveIncome(salary.id, label, amount, date, selectedAllocations);
      resetForm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card
      header={
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <TrendingUp size={18} className={styles.headerIcon} />
            <div>
              <span className={styles.title}>Passive Income</span>
              <span className={styles.subtitle}> · {monthYearLabel}</span>
            </div>
          </div>
          {isEditor && !isAdding && (
            <Button
              size="sm"
              variant="outline"
              icon={Plus}
              onClick={() => setIsAdding(true)}
            >
              Tambah
            </Button>
          )}
        </div>
      }
      footer={
        <div className={styles.footer}>
          <div className={styles.footerLabel}>
            <span>Total Passive Income Periode Ini:</span>
          </div>
          <div className={styles.footerAmount}>
            {formatRupiah(totalPassiveIncome)}
          </div>
        </div>
      }
      className={styles.card}
    >
      {/* Form Tambah Passive Income */}
      {isAdding && isEditor && (
        <form onSubmit={handleSubmit} className={styles.addForm}>
          <div className={styles.formGrid}>
            <Input
              placeholder="Deskripsi (misal: Bonus Proyek, Dividen)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              required
            />
            <Input
              type="number"
              placeholder="Nominal (Rp)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className={styles.allocationBox}>
            <div className={styles.allocationHeader}>
              <span className={styles.allocationTitle}>
                Alokasikan ke Kantong (Wajib)
              </span>
              <span
                className={`${styles.allocationSum} ${
                  !isAllocationValid ? styles.allocationError : ''
                }`}
              >
                Total: {totalAllocatedPct}% / 100%
              </span>
            </div>

            <div className={styles.pocketCheckList}>
              {POCKET_OPTIONS.map((name) => {
                const item = allocations[name];
                return (
                  <div key={name} className={styles.pocketCheckRow}>
                    <label className={styles.checkboxLabel}>
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => handleTogglePocket(name)}
                        className={styles.checkbox}
                      />
                      <span>{name}</span>
                    </label>

                    {item.checked && (
                      <div className={styles.pctInputWrap}>
                        <input
                          type="number"
                          min="1"
                          max="100"
                          value={item.percentage}
                          onChange={(e) => handlePctChange(name, e.target.value)}
                          className={styles.pctInput}
                        />
                        <span className={styles.pctSymbol}>%</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!isAllocationValid && allocationErrorMsg && (
              <p className={styles.errorText}>{allocationErrorMsg}</p>
            )}
          </div>

          <div className={styles.formActions}>
            <Button
              type="submit"
              size="sm"
              variant="primary"
              loading={submitting}
              disabled={!isAllocationValid}
            >
              Simpan
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={resetForm}
            >
              Batal
            </Button>
          </div>
        </form>
      )}

      {/* Daftar Passive Income */}
      <div className={styles.list}>
        {passiveList.length > 0 ? (
          passiveList.map((item) => (
            <div key={item.id} className={styles.row}>
              <div className={styles.rowMain}>
                <div className={styles.rowInfo}>
                  <span className={styles.rowLabel}>{item.label}</span>
                  <span className={styles.rowDate}>
                    <Calendar size={12} />
                    {item.date || '-'}
                  </span>
                </div>
                <div className={styles.rowRight}>
                  <span className={styles.rowAmount}>{formatRupiah(item.amount)}</span>
                  {isEditor && (
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => onDeletePassiveIncomeRequest(item)}
                      title="Hapus passive income"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              {item.allocations && item.allocations.length > 0 && (
                <div className={styles.allocTags}>
                  {item.allocations.map((alloc, idx) => (
                    <span key={idx} className={styles.allocTag}>
                      {alloc.pocket_name}: {alloc.percentage}% (
                      {formatRupiah(
                        Math.round(((Number(alloc.percentage) || 0) / 100) * Number(item.amount))
                      )}
                      )
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        ) : (
          <p className={styles.emptyText}>
            Belum ada passive income (bonus/insentif tambahan) di periode ini.
          </p>
        )}
      </div>
    </Card>
  );
}
