"use client";

import { useEffect, useState } from "react";

export interface SubscriptionPackage {
  id: string;
  name: string;
  monthlyPrice: number;
  yearlyMonthlyPrice: number;
}

export interface InvoicePackage {
  nama: string;
  harga: number;
  durasi: "1 Bulan" | "1 Tahun";
}

export const DEFAULT_PACKAGES: SubscriptionPackage[] = [
  { id: "gratis", name: "Gratis", monthlyPrice: 0, yearlyMonthlyPrice: 0 },
  { id: "go", name: "Go", monthlyPrice: 99000, yearlyMonthlyPrice: 82500 },
  { id: "dasar", name: "Dasar", monthlyPrice: 299000, yearlyMonthlyPrice: 149167 },
  { id: "pinter", name: "Pinter", monthlyPrice: 499000, yearlyMonthlyPrice: 415850 },
  { id: "jenius", name: "Jenius", monthlyPrice: 999000, yearlyMonthlyPrice: 832500 },
  { id: "enterprise", name: "Enterprise", monthlyPrice: 2999000, yearlyMonthlyPrice: 2499200 },
];

const STORAGE_KEY = "datapinter-subscription-packages";

export function toInvoicePackages(packages: SubscriptionPackage[]): InvoicePackage[] {
  return [
    ...packages.map((item) => ({
      nama: `DataPinter - ${item.name} Monthly`,
      harga: item.monthlyPrice,
      durasi: "1 Bulan" as const,
    })),
    ...packages.map((item) => ({
      nama: `DataPinter - ${item.name} Yearly`,
      harga: Math.round(item.yearlyMonthlyPrice * 12),
      durasi: "1 Tahun" as const,
    })),
  ];
}

function readPackages() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_PACKAGES;

    const parsed = JSON.parse(saved) as SubscriptionPackage[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PACKAGES;
  } catch {
    return DEFAULT_PACKAGES;
  }
}

export function usePackages() {
  const [packages, setPackagesState] = useState<SubscriptionPackage[]>(DEFAULT_PACKAGES);

  useEffect(() => {
    // Membaca storage setelah hydration agar render server dan client tetap sama.
    queueMicrotask(() => setPackagesState(readPackages()));
  }, []);

  const savePackages = (nextPackages: SubscriptionPackage[]) => {
    setPackagesState(nextPackages);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPackages));
  };

  return { packages, savePackages };
}
