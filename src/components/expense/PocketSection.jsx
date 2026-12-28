import React, { useState } from 'react';
import styles from './PocketSection.module.css';
import ExpenseRow from './ExpenseRow';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { formatRupiah } from '../../utils/formatters';
import { Plus, ShoppingBag, Coffee, TrendingUp, ChevronDown } from 'lucide-react';

const POCKET_ICONS = {
  Kebutuhan: ShoppingBag,
  Jajan: Coffee,
  Investasi: TrendingUp,
};

export default function PocketSection({
  pocket,
  totalSalary,
  passiveIncomes = [],
  isEditor,
  isOpen = false,
  onToggle,
  onAddExpense,
  onDeleteExpenseRequest,
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  const Icon = POCKET_ICONS[pocket.name] || ShoppingBag;

  // Hitung batas nominal dari persentase x total active income
  const activeLimit = Math.round(((Number(pocket.percentage) || 0) / 100) * totalSalary);

  // Hitung tambahan batas nominal & persentase dari passive income yang dialokasikan ke kantong ini
  const passiveAllocatedEntries = [];
  let passiveLimit = 0;
  (passiveIncomes || []).forEach((pi) => {
    const match = (pi.allocations || []).find(
      (a) => a.pocket_name?.toLowerCase() === pocket.name?.toLowerCase()
    );
    if (match && Number(match.percentage) > 0) {
      passiveAllocatedEntries.push({
        label: pi.label,
        percentage: Number(match.percentage),
      });
      passiveLimit += Math.round((Number(match.percentage) / 100) * (Number(pi.amount) || 0));
    }
  });

  const nominalLimit = activeLimit + passiveLimit;

  // Total terpakai di kantong ini
  const totalSpent = (pocket.expenses || []).reduce(
    (sum, exp) => sum + (Number(exp.amount) || 0),
    0
  );

  // Sisa nominal di kantong
  const remaining = nominalLimit - totalSpent;
  const isOverbudget = remaining < 0;
  const percentUsed = nominalLimit > 0 ? Math.min(100, Math.round((totalSpent / nominalLimit) * 100)) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!label.trim() || !amount) return;

    setLoading(true);
    try {
      await onAddExpense(pocket.id, label, amount, date);
      setLabel('');
      setAmount('');
      setIsAdding(false);
    } finally {
      setLoading(false);
    }
  };

  const handleHeaderKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggle?.();
    }
  };

  return (
    <div className={`${styles.section} ${isOpen ? styles.sectionOpen : ''}`}>
      <div
        className={styles.header}
        onClick={onToggle}
        onKeyDown={handleHeaderKeyDown}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
      >
        <div className={styles.titleWrap}>
          <div className={styles.iconBox}>
            <Icon size={16} />
          </div>
          <div>
            <div className={styles.nameRow}>
              <span className={styles.name}>{pocket.name}</span>
              <div
                className={styles.percentageWrap}
                onClick={(e) => {
                  if (passiveAllocatedEntries.length > 0) {
                    e.stopPropagation();
                  }
                }}
              >
                <span
                  className={`${styles.percentageBadge} ${
                    passiveAllocatedEntries.length > 0 ? styles.percentageInteractive : ''
                  }`}
                >
                  {pocket.percentage}% Active Income
                  {passiveAllocatedEntries.length > 0 ? '...' : ''}
                </span>

                {passiveAllocatedEntries.length > 0 && (
                  <div className={styles.percentageTooltip} role="tooltip">
                    <div className={styles.tooltipTitle}>Rincian Alokasi Kantong</div>
                    <ol className={styles.tooltipList}>
                      <li>
                        <span className={styles.tooltipPct}>{pocket.percentage}%</span>{' '}
                        <span className={styles.tooltipLabel}>Active Income</span>
                      </li>
                      {passiveAllocatedEntries.map((entry, idx) => (
                        <li key={idx}>
                          <span className={styles.tooltipPct}>{entry.percentage}%</span>{' '}
                          <span className={styles.tooltipLabel}>{entry.label}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </div>
            <div className={styles.limitInfo}>
              Batas: <strong>{formatRupiah(nominalLimit)}</strong>
            </div>
          </div>
        </div>

        <div className={styles.headerRight}>
          <div className={styles.statusWrap}>
            <div className={styles.spentMeta}>
              <span className={styles.spentLabel}>Terpakai:</span>
              <span className={styles.spentAmount}>{formatRupiah(totalSpent)}</span>
            </div>
            <div className={`${styles.remainingMeta} ${isOverbudget ? styles.overbudget : ''}`}>
              <span className={styles.remainingLabel}>Sisa:</span>
              <span className={styles.remainingAmount}>{formatRupiah(remaining)}</span>
            </div>
          </div>

          <span className={`${styles.chevronWrap} ${isOpen ? styles.chevronOpen : ''}`}>
            <ChevronDown size={18} />
          </span>
        </div>
      </div>

      {/* Accordion Detail Pocket */}
      <div className={`${styles.accordionBody} ${isOpen ? styles.accordionBodyOpen : ''}`}>
        <div className={styles.accordionInner}>
          <div className={styles.detailsContent}>
            {/* Progress Bar */}
            <div className={styles.progressContainer}>
              <div
                className={`${styles.progressBar} ${isOverbudget ? styles.progressOver : ''}`}
                style={{ width: `${percentUsed}%` }}
              />
            </div>

            {/* Action Add Button */}
            <div className={styles.actionRow}>
              <span className={styles.listLabel}>Daftar Pengeluaran ({pocket.expenses?.length || 0})</span>
              {isEditor && !isAdding && (
                <Button
                  size="sm"
                  variant="ghost"
                  icon={Plus}
                  onClick={() => setIsAdding(true)}
                >
                  Catat Pengeluaran
                </Button>
              )}
            </div>

            {/* Form Tambah Pengeluaran */}
            {isAdding && isEditor && (
              <form onSubmit={handleSubmit} className={styles.addForm}>
                <div className={styles.formGrid}>
                  <Input
                    placeholder="Deskripsi pengeluaran"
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
                <div className={styles.formActions}>
                  <Button type="submit" size="sm" variant="primary" loading={loading}>
                    Simpan
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setIsAdding(false)}
                  >
                    Batal
                  </Button>
                </div>
              </form>
            )}

            {/* List Item Pengeluaran (terbaru ke terlama) */}
            <div className={styles.expenseList}>
              {pocket.expenses && pocket.expenses.length > 0 ? (
                [...pocket.expenses]
                  .sort((a, b) => {
                    const dateDiff = new Date(b.date || 0) - new Date(a.date || 0);
                    if (dateDiff !== 0) return dateDiff;
                    if (a.created_at && b.created_at) {
                      return new Date(b.created_at) - new Date(a.created_at);
                    }
                    return 0;
                  })
                  .map((exp) => (
                    <ExpenseRow
                      key={exp.id}
                      expense={exp}
                      isEditor={isEditor}
                      onDeleteRequest={(targetExp) => onDeleteExpenseRequest(pocket.id, targetExp)}
                    />
                  ))
              ) : (
                <p className={styles.emptyText}>Belum ada pengeluaran di kantong ini.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
