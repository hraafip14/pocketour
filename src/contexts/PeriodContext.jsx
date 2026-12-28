import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useProfile } from './ProfileContext';

const PeriodContext = createContext();

function getStorageKey(profileId) {
  return `pocketour_selected_period_${profileId}`;
}

export function PeriodProvider({ children }) {
  const { activeProfile } = useProfile();
  const [periodOptions, setPeriodOptions] = useState([]);
  const [selectedSalaryId, setSelectedSalaryIdState] = useState(null);

  const profileId = activeProfile?.id || null;

  // Muat daftar periode & restore pilihan bulan terakhir milik profil aktif
  useEffect(() => {
    if (!profileId) {
      setPeriodOptions([]);
      setSelectedSalaryIdState(null);
      return;
    }

    let cancelled = false;

    const loadPeriods = async () => {
      try {
        const { data, error } = await supabase
          .from('salaries')
          .select('id, month, year')
          .eq('profile_id', profileId)
          .order('year', { ascending: false })
          .order('month', { ascending: false });

        if (cancelled || error || !data) return;

        setPeriodOptions(data);

        const savedId = localStorage.getItem(getStorageKey(profileId));
        if (savedId && data.some((item) => item.id === savedId)) {
          setSelectedSalaryIdState(savedId);
        } else {
          setSelectedSalaryIdState(data[0]?.id || null);
        }
      } catch (err) {
        console.warn('Gagal memuat daftar periode:', err);
      }
    };

    loadPeriods();

    return () => {
      cancelled = true;
    };
  }, [profileId]);

  const setSelectedSalaryId = useCallback(
    (salaryId) => {
      setSelectedSalaryIdState(salaryId);
      if (profileId && salaryId) {
        localStorage.setItem(getStorageKey(profileId), salaryId);
      }
    },
    [profileId]
  );

  // Sinkronkan daftar periode ketika useSalary selesai fetch / auto-create bulan baru
  const syncPeriodOptions = useCallback(
    (salaryList = []) => {
      if (!profileId || !Array.isArray(salaryList) || salaryList.length === 0) return;

      const normalized = salaryList.map((s) => ({
        id: s.id,
        month: s.month,
        year: s.year,
      }));

      setPeriodOptions((prev) => {
        const isSame =
          prev.length === normalized.length &&
          prev.every((p, idx) => p.id === normalized[idx].id);
        return isSame ? prev : normalized;
      });

      setSelectedSalaryIdState((prev) => {
        if (prev && normalized.some((item) => item.id === prev)) {
          return prev;
        }
        const savedId = localStorage.getItem(getStorageKey(profileId));
        if (savedId && normalized.some((item) => item.id === savedId)) {
          return savedId;
        }
        return normalized[0]?.id || null;
      });
    },
    [profileId]
  );

  return (
    <PeriodContext.Provider
      value={{
        periodOptions,
        selectedSalaryId,
        setSelectedSalaryId,
        syncPeriodOptions,
      }}
    >
      {children}
    </PeriodContext.Provider>
  );
}

export function usePeriod() {
  const ctx = useContext(PeriodContext);
  if (!ctx) {
    throw new Error('usePeriod must be used within a PeriodProvider');
  }
  return ctx;
}
