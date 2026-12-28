import React from 'react';
import styles from './PocketBreakdown.module.css';
import { formatRupiah } from '../../utils/formatters';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import { ShoppingBag, Coffee, TrendingUp, Wallet } from 'lucide-react';

const POCKET_ICONS = {
  Kebutuhan: ShoppingBag,
  Jajan: Coffee,
  Investasi: TrendingUp,
};

// Subtle harmonious colors (Anti AI-slop: clean, soft, distinct)
const POCKET_COLORS = {
  Kebutuhan: '#00D2FF',
  Jajan: '#C94472',
  Investasi: '#22945B',
};

function computePocketBreakdown(pockets = [], activeSalary = 0, passiveIncomes = []) {
  const safeActiveSalary = Number(activeSalary) || 0;

  // 1. Hitung alokasi active income per kantong & koreksi selisih pembulatan (±Rp 1)
  const activeLimits = pockets.map((pkt) =>
    Math.round(((Number(pkt.percentage) || 0) / 100) * safeActiveSalary)
  );
  const activePctSum = pockets.reduce((s, p) => s + (Number(p.percentage) || 0), 0);

  if (pockets.length > 0 && Math.round(activePctSum) === 100) {
    const activeSum = activeLimits.reduce((s, v) => s + v, 0);
    const activeDiff = Math.round(safeActiveSalary) - activeSum;
    if (activeDiff !== 0) {
      // Tambahkan selisih pembulatan ke kantong dengan persentase terbesar
      let targetIdx = 0;
      pockets.forEach((pkt, idx) => {
        if ((Number(pkt.percentage) || 0) > (Number(pockets[targetIdx].percentage) || 0)) {
          targetIdx = idx;
        }
      });
      activeLimits[targetIdx] += activeDiff;
    }
  }

  // 2. Hitung alokasi passive income per kantong & sisa yang belum dialokasikan
  const passiveLimits = pockets.map(() => 0);
  let unallocatedPassive = 0;

  (passiveIncomes || []).forEach((pi) => {
    const piAmount = Number(pi.amount) || 0;
    let allocatedFromPi = 0;
    let allocPctSum = 0;
    let lastMatchedIdx = -1;

    pockets.forEach((pkt, idx) => {
      const match = (pi.allocations || []).find(
        (a) => a.pocket_name?.toLowerCase() === pkt.name?.toLowerCase()
      );
      if (match && Number(match.percentage) > 0) {
        const pct = Number(match.percentage);
        const add = Math.round((pct / 100) * piAmount);
        passiveLimits[idx] += add;
        allocatedFromPi += add;
        allocPctSum += pct;
        lastMatchedIdx = idx;
      }
    });

    if (Math.round(allocPctSum) === 100 && lastMatchedIdx >= 0) {
      // Koreksi selisih pembulatan jika 100% passive income dialokasikan
      const piDiff = Math.round(piAmount) - allocatedFromPi;
      if (piDiff !== 0) {
        passiveLimits[lastMatchedIdx] += piDiff;
        allocatedFromPi += piDiff;
      }
    }

    const leftover = Math.round(piAmount) - allocatedFromPi;
    if (leftover > 0) {
      unallocatedPassive += leftover;
    }
  });

  const limitsByIndex = pockets.map((_, idx) => activeLimits[idx] + passiveLimits[idx]);

  return {
    limitsByIndex,
    unallocatedPassive,
  };
}

export default function PocketBreakdown({
  pockets = [],
  totalSalary,
  passiveIncomes = [],
}) {
  const { limitsByIndex, unallocatedPassive } = computePocketBreakdown(
    pockets,
    totalSalary,
    passiveIncomes
  );

  const chartData = pockets.map((pkt, idx) => {
    const limit = limitsByIndex[idx];
    const spent = (pkt.expenses || []).reduce(
      (sum, e) => sum + (Number(e.amount) || 0),
      0
    );
    const remaining = Math.max(0, limit - spent);

    return {
      name: pkt.name,
      limit,
      terpakai: spent,
      sisa: remaining,
      percentage: pkt.percentage,
    };
  });

  return (
    <div className={styles.container}>
      <div className={styles.chartSection}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>Visualisasi Batas vs Terpakai</h3>
          <span className={styles.sectionSub}>Komparasi nominal alokasi dan pengeluaran aktual</span>
        </div>

        <div className={styles.chartWrapper}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="name" stroke="var(--color-text-secondary)" fontSize={12} tickLine={false} />
              <YAxis
                stroke="var(--color-text-secondary)"
                fontSize={11}
                tickFormatter={(v) => `${(v / 1000000).toFixed(1)}jt`}
                tickLine={false}
              />
              <Tooltip
                formatter={(val) => [formatRupiah(val)]}
                contentStyle={{
                  backgroundColor: 'var(--color-bg-surface)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.82rem',
                  color: 'var(--color-text-primary)',
                  boxShadow: 'var(--shadow-md)',
                }}
                itemStyle={{
                  color: 'var(--color-text-primary)',
                }}
                labelStyle={{
                  color: 'var(--color-text-primary)',
                  fontWeight: 600,
                  marginBottom: '4px',
                }}
              />
              <Legend
                wrapperStyle={{
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  paddingTop: '12px',
                  color: 'var(--color-text-primary)',
                }}
                formatter={(value) => (
                  <span style={{ color: 'var(--color-text-primary)', fontWeight: 600, marginRight: 8 }}>
                    {value}
                  </span>
                )}
              />
              <Bar dataKey="limit" name="Batas Anggaran" fill="var(--color-border)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="terpakai" name="Aktual Terpakai" radius={[4, 4, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={POCKET_COLORS[entry.name] || 'var(--color-accent)'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className={styles.cardsSection}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>Rincian Kantong</h3>
          <span className={styles.sectionSub}>Status sisa saldo per kantong</span>
        </div>

        <div className={styles.pocketCardsList}>
          {pockets.map((pkt, idx) => {
            const Icon = POCKET_ICONS[pkt.name] || ShoppingBag;
            const limit = limitsByIndex[idx];
            const spent = (pkt.expenses || []).reduce(
              (sum, e) => sum + (Number(e.amount) || 0),
              0
            );
            const remaining = limit - spent;
            const isOverbudget = remaining < 0;

            return (
              <div key={pkt.name} className={styles.pocketItemCard}>
                <div className={styles.cardHeader}>
                  <div className={styles.pocketMeta}>
                    <div className={styles.iconBox}>
                      <Icon size={16} />
                    </div>
                    <div>
                      <div className={styles.pocketName}>{pkt.name}</div>
                      <div className={styles.pocketRatio}>
                        Alokasi: <span className={styles.ratioHighlight}>{pkt.percentage}%</span> · Batas: <span className={styles.limitHighlight}>{formatRupiah(limit)}</span>
                      </div>
                    </div>
                  </div>
                  <div className={`${styles.remainingBadge} ${isOverbudget ? styles.badgeOver : styles.badgeNormal}`}>
                    {isOverbudget ? 'Lebih ' : 'Sisa '}
                    {formatRupiah(Math.abs(remaining))}
                  </div>
                </div>

                <div className={styles.progressRow}>
                  <div className={styles.progressTrack}>
                    <div
                      className={`${styles.progressBar} ${isOverbudget ? styles.barOver : ''}`}
                      style={{
                        width: `${Math.min(100, limit > 0 ? (spent / limit) * 100 : 0)}%`,
                        backgroundColor: isOverbudget
                          ? 'var(--color-danger)'
                          : POCKET_COLORS[pkt.name] || 'var(--color-accent)',
                      }}
                    />
                  </div>
                  <div className={styles.comparisonRow}>
                    <span className={styles.spentLabel}>
                      Aktual Terpakai: <strong className={isOverbudget ? styles.spentOver : styles.spentValue}>{formatRupiah(spent)}</strong>
                    </span>
                    <span className={styles.percentText}>
                      {limit > 0 ? Math.round((spent / limit) * 100) : 0}% terpakai
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {unallocatedPassive > 0 && (
            <div className={`${styles.pocketItemCard} ${styles.unallocatedCard}`}>
              <div className={styles.cardHeader}>
                <div className={styles.pocketMeta}>
                  <div className={styles.iconBox}>
                    <Wallet size={16} />
                  </div>
                  <div>
                    <div className={styles.pocketName}>Belum Dialokasikan</div>
                    <div className={styles.pocketRatio}>
                      Sisa passive income belum masuk ke kantong
                    </div>
                  </div>
                </div>
                <div className={`${styles.remainingBadge} ${styles.badgeNormal}`}>
                  Sisa {formatRupiah(unallocatedPassive)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
